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

// 文件信息（对应 asset file_public.api FileUploadFileInfo）
export interface IFileInfo {
  type: string
  imageFile?: IImageFile
  videoFile?: IVideoFile
  audioFile?: IAudioFile
}

export interface IImageFile {
  width: number
  height: number
}

export interface IVideoFile {
  width: number
  height: number
  duration: number
}

export interface IAudioFile {
  duration: number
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

// 浏览器 multipart 上传（客户端组装 FormData）
export interface IUploadFileReq {
  file: File
  fileInfo: IFileInfo
}

/** 编排层单文件上传成功结果 */
export interface IFileUploadRes {
  fileUrl: string
  originalName?: string
  fileInfo?: IFileInfo
}