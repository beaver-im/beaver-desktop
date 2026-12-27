/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IFileInfo, IFileUploadRes } from '@beaver-im/beaver'
import { getUploadTokenApi, uploadFileApi } from '../../api/file'
import Logger from '../logger'
import {
  getAudioInfo,
  getFileInfo,
  getFileNameFromUrl,
  getFileType,
  getImageAttribute,
  getVideoInfo,
  getVideoThumbnail,
} from '../file'

const logger = new Logger('UploadUtils')

const TOKEN_SKEW_MS = 60_000

let cachedToken = ''
let cachedExpireAt = 0
let inflight: Promise<string> | null = null

async function ensureUploadToken(): Promise<string> {
  const now = Date.now()
  if (cachedToken && now < cachedExpireAt - TOKEN_SKEW_MS)
    return cachedToken
  if (inflight)
    return inflight

  inflight = getUploadTokenApi().then((tokenResponse) => {
    if (!tokenResponse || tokenResponse.code !== 0 || !tokenResponse.result?.uploadToken)
      return Promise.reject(tokenResponse?.msg || '获取上传凭证失败')

    const expiresIn = typeof tokenResponse.result.expiresIn === 'number' && tokenResponse.result.expiresIn > 0
      ? tokenResponse.result.expiresIn
      : 600
    cachedToken = tokenResponse.result.uploadToken
    cachedExpireAt = Date.now() + expiresIn * 1000
    return cachedToken
  })

  try {
    return await inflight
  }
  finally {
    inflight = null
  }
}

/** 单文件上传（代领票 + 直传），供业务层复用 */
export async function uploadSingleFile(file: File, _fileKey?: string): Promise<IFileUploadRes> {
  logger.info({ text: 'uploadSingleFile 开始' })

  const fileInfo = await getFileInfo(file) as IFileInfo
  const uploadToken = await ensureUploadToken()
  const result = await uploadFileApi({ file, fileInfo }, uploadToken)

  if (result.code !== 0)
    return Promise.reject(result.msg || '上传失败')

  const fileUrl = result.result?.fileUrl
  if (!fileUrl)
    return Promise.reject('上传响应缺少 fileUrl')

  return {
    fileUrl,
    fileInfo,
  }
}

export type UploadFileType = 'image' | 'video' | 'audio' | 'file'

export interface UploadStyle {
  width?: number
  height?: number
  duration?: number
}

export interface UploadResult {
  fileUrl: string
  style: UploadStyle
  type: UploadFileType
  originalName?: string
  size?: number
  thumbnailUrl?: string
}

const base64ToFile = (base64: string, filename: string): File => {
  const arr = base64.split(',')
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg'
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--)
    u8arr[n] = bstr.charCodeAt(n)
  return new File([u8arr], filename, { type: mime })
}

const getFileStyle = async (file: File, type: UploadFileType): Promise<UploadStyle> => {
  switch (type) {
    case 'image': {
      const imageInfo = await getImageAttribute(file)
      return { width: imageInfo.width, height: imageInfo.height }
    }
    case 'video': {
      const videoInfo = await getVideoInfo(file)
      return { width: videoInfo.width, height: videoInfo.height, duration: videoInfo.duration }
    }
    case 'audio': {
      const audioInfo = await getAudioInfo(file)
      return { duration: audioInfo.duration }
    }
    default:
      return {}
  }
}

const selectFile = (accept?: string, multiple: boolean = false): Promise<File[]> => {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = multiple
    if (accept)
      input.accept = accept

    input.onchange = (e) => {
      const target = e.target as HTMLInputElement
      resolve(target.files?.length ? Array.from(target.files) : [])
    }
    input.oncancel = () => resolve([])
    input.click()
  })
}

export const selectAndUploadFile = async (accept?: string, multiple: boolean = false): Promise<UploadResult[]> => {
  const files = await selectFile(accept, multiple)
  if (!files.length)
    return []
  return Promise.all(files.map(file => uploadFile(file)))
}

export const uploadFile = async (file: File): Promise<UploadResult> => {
  const detectedType = getFileType(file.type)
  const fileType: UploadFileType = detectedType === 'other' ? 'file' : detectedType as UploadFileType

  const uploadResult = await uploadSingleFile(file, file.name)
  const fileUrl = uploadResult.fileUrl
  if (!fileUrl)
    return Promise.reject('上传响应缺少 fileUrl')

  const style = await getFileStyle(file, fileType)
  let thumbnailUrl: string | undefined

  if (fileType === 'video') {
    try {
      const thumbnailBase64 = await getVideoThumbnail(file, 0)
      const baseName = getFileNameFromUrl(fileUrl).replace(/\.[^.]+$/, '') || `video_${Date.now()}`
      const thumbnailFile = base64ToFile(thumbnailBase64, `${baseName}_thumb.jpg`)
      const thumbnailUploadResult = await uploadSingleFile(thumbnailFile, `${baseName}_thumb.jpg`)
      thumbnailUrl = thumbnailUploadResult.fileUrl
    }
    catch (error) {
      logger.error({ text: '生成视频封面失败', data: { error: (error as Error)?.message } })
    }
  }

  return {
    fileUrl,
    style,
    type: fileType,
    originalName: uploadResult.originalName,
    size: file.size,
    thumbnailUrl,
  }
}

export const uploadFileFromBase64 = async (base64: string, filename?: string): Promise<UploadResult> => {
  const name = filename || `screenshot-${Date.now()}.png`
  const file = base64ToFile(`data:image/png;base64,${base64}`, name)
  return uploadFile(file)
}