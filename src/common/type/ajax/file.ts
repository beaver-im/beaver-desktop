/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

// 文件预览相关类型定义
// 根据后端 file_api.api 文件，只保留文件预览相关的类型

// 文件信息（对应后端 FileInfo）
export interface IFileInfo {
  type: string
  imageFile?: IImageFile
  videoFile?: IVideoFile
  audioFile?: IAudioFile
}

// 图片文件信息（对应后端 ImageFile）
export interface IImageFile {
  width: number
  height: number
}

// 视频文件信息（对应后端 VideoFile）
export interface IVideoFile {
  width: number
  height: number
  duration: number
}

// 音频文件信息（对应后端 AudioFile）
export interface IAudioFile {
  duration: number
}

// 文件上传请求（对应后端 FileReq）
export interface IFileReq {
  // 用户ID从请求头获取，这里不需要参数
}

// 文件上传响应（对应后端 FileRes）
export interface IFileRes {
  fileUrl: string
  originalName: string
  fileInfo?: IFileInfo
}

// 文件上传结果类型（用于内部 Promise 返回）
export interface IFileUploadRes {
  fileUrl: string
  originalName: string
  fileInfo?: IFileInfo
}

// 代领 asset 上传能力票（对应 account asset.api GetUploadTokenRes）
export interface IGetUploadTokenRes {
  uploadToken: string
  expiresIn: number
}

// file_public 上传响应（对应 asset file_public.api FileUploadRes）
export interface IFilePublicUploadRes {
  fileUrl: string
}

// 浏览器 multipart 上传（客户端组装 FormData，非后端 JSON body）
export interface IUploadFileReq {
  file: File
  fileInfo: IFileInfo
}
