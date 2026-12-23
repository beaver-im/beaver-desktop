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

import type { IUpdateActionResult, IUpdateModule, UpdateDownloadHandler } from 'commonModule/type/preload/update'
import { UpdateCommand } from 'commonModule/type/ipc/command'
import { IEvent } from 'commonModule/type/ipc/event'
import ipcRenderManager from 'preloadModule/utils/ipcRender'

/**
 * 更新窗口的 preload 面。安装包地址、sha512 校验、缓存与差分下载全部由主进程
 * electron-updater 负责，渲染侧只发业务意图、消费状态，不传路径或校验值。
 *
 * 每条命名方法就是对一条 UpdateCommand 的映射，不在本层做异常收敛或回调包装：
 * 主进程 handler 始终回 IUpdateActionResult，on/off 透传同一个回调引用（形参含 Electron event），
 * 退订不会静默失效。
 */
export const updateModule: IUpdateModule = {
  checkUpdate: () =>
    ipcRenderManager.invoke<IUpdateActionResult>(IEvent.RenderToMainSyncMsg, UpdateCommand.CHECK_UPDATE, {}),
  downloadUpdate: () =>
    ipcRenderManager.invoke<IUpdateActionResult>(IEvent.RenderToMainSyncMsg, UpdateCommand.DOWNLOAD_UPDATE, {}),
  cancelUpdate: () =>
    ipcRenderManager.invoke<IUpdateActionResult>(IEvent.RenderToMainSyncMsg, UpdateCommand.CANCEL_UPDATE, {}),
  startUpdate: () =>
    ipcRenderManager.invoke<IUpdateActionResult>(IEvent.RenderToMainSyncMsg, UpdateCommand.START_UPDATE, {}),
  onDownloadProgress: (handler: UpdateDownloadHandler) =>
    ipcRenderManager.on(UpdateCommand.DOWNLOAD_PROGRESS, handler),
  offDownloadProgress: (handler: UpdateDownloadHandler) =>
    ipcRenderManager.removeListener(UpdateCommand.DOWNLOAD_PROGRESS, handler),
  onDownloadState: (handler: UpdateDownloadHandler) =>
    ipcRenderManager.on(UpdateCommand.DOWNLOAD_STATE, handler),
  offDownloadState: (handler: UpdateDownloadHandler) =>
    ipcRenderManager.removeListener(UpdateCommand.DOWNLOAD_STATE, handler),
}
