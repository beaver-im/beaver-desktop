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

import type {
  IGetUploadTokenRes,
  IFilePublicUploadRes,
  IUploadFileReq,
} from '@beaver-im/beaver'
import { getBaseUrl } from '../config'
import { ajax } from '../utils/request'

/**
 * @description: 主站 C 端代领 asset 上传能力票（account asset.api upload_token）
 */
export function getUploadTokenApi() {
  return ajax<IGetUploadTokenRes>({
    method: 'POST',
    url: `${getBaseUrl()}/beaver/api/account/asset/v1/upload_token`,
  })
}

/**
 * @description: 经网关直传 asset file_public（Bearer = uploadToken）
 */
export function uploadFileApi(data: IUploadFileReq, uploadToken: string) {
  const formData = new FormData()
  formData.append('file', data.file)
  formData.append('fileInfo', JSON.stringify(data.fileInfo))

  return ajax<IFilePublicUploadRes>({
    method: 'POST',
    url: `${getBaseUrl()}/beaver/api/asset/file_public/v1/upload`,
    data: formData,
    headers: {
      Authorization: `Bearer ${uploadToken}`,
    },
  })
}