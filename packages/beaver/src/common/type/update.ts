/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/**
 * 升级更新的跨进程载荷类型。
 *
 * 发起方是宿主 preload、受理方是 @beaver-im/app-updater 的主进程 handler，
 * 两侧都不能互引；与 UpdateCommand 同源放在 beaver/common，宿主与能力包共用一份。
 */

/** 下载/安装链路的状态。取消不再用 -1 魔数表达，统一走结构化状态。 */
export type UpdateDownloadState = 'downloading' | 'completed' | 'failed' | 'cancelled'

/** 下载进度与状态载荷。字节数单位 Byte，percent 为 0-100。 */
export interface IUpdateDownloadPayload {
  percent: number
  transferred: number
  total: number
  bytesPerSecond: number
  state: UpdateDownloadState
  /** 失败原因 / 状态说明，中文文案由主进程给出 */
  message?: string
}

/** 更新动作的回执。invoke 调用失败时返回 success=false，不抛异常到渲染进程。 */
export interface IUpdateActionResult {
  success: boolean
  message?: string
}
