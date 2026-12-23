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

/**
 * 升级载荷类型唯一定义在 @beaver-im/beaver/common（宿主 preload 与 app-updater handler 共用），
 * 此处只透传，不重复定义。本文件保留宿主独有的 IUpdateModule（描述 window.electron.update 的桥形状）。
 */
import type { IUpdateActionResult, IUpdateDownloadPayload } from '@beaver-im/beaver/common'

export type {
  IUpdateActionResult,
  IUpdateDownloadPayload,
  UpdateDownloadState,
} from '@beaver-im/beaver/common'

/** 主进程推送回调。形参带 Electron event 与服务端事件同签名，preload 才能原样透传、on/off 同引用。 */
export type UpdateDownloadHandler = (_event: unknown, payload: IUpdateDownloadPayload) => void

/**
 * 升级模块接口。
 *
 * 安装包地址、sha512 校验、缓存与差分下载全部由主进程 electron-updater 管理，
 * 渲染侧只发业务意图并消费状态，不传文件路径或校验值。
 */
export interface IUpdateModule {
  /** 触发 electron-updater 检查 feed（服务端无更新返回 404） */
  checkUpdate(): Promise<IUpdateActionResult>
  /** 手动下载；内部复用最近一次 checkForUpdates 的结果 */
  downloadUpdate(): Promise<IUpdateActionResult>
  /** 取消进行中的下载 */
  cancelUpdate(): Promise<IUpdateActionResult>
  /** 仅在 update-downloaded 之后可用，否则返回失败回执 */
  startUpdate(): Promise<IUpdateActionResult>
  onDownloadProgress(handler: UpdateDownloadHandler): void
  offDownloadProgress(handler: UpdateDownloadHandler): void
  onDownloadState(handler: UpdateDownloadHandler): void
  offDownloadState(handler: UpdateDownloadHandler): void
}
