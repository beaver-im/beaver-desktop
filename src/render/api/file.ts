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

import type { IFileUploadRes } from 'commonModule/type/ajax/file'
import {
  getUploadTokenApi,
  uploadFileApi as uploadFilePublicApi,
  uploadSingleFile as uploadFileCore,
} from '@beaver-im/beaver/renderer'

export { getUploadTokenApi, uploadFilePublicApi }

export const uploadFileApi = async (file: File, fileKey?: string): Promise<IFileUploadRes> => {
  const res = await uploadFileCore(file, fileKey)
  return {
    fileUrl: res.fileUrl,
    originalName: res.originalName,
    fileInfo: res.fileInfo,
  }
}

/** @deprecated 使用 uploadFileApi */
export const uploadToLocalApi = uploadFileApi

/** @deprecated 使用 uploadFileApi */
export const uploadQiniuApi = uploadFileApi