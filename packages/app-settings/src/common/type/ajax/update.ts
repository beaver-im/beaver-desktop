/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/** 获取最新版本请求 */
export interface IGetLatestVersionReq {
  appId: string // 客户端应用标识（对应 platform 服务的 appId）
  platformId: number
  archId: number
}

/** 获取最新版本响应 */
export interface IGetLatestVersionRes {
  hasUpdate: boolean
  forceUpdate?: boolean
  version?: string
  fileUrl: string
  size: number
  md5: string
  description?: string
  releaseNotes?: string
}
