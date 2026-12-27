/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IMainActivateContext } from '@beaver-im/beaver'
import { UpdateCommand } from '@beaver-im/beaver/common'
import { registerIpcHandler } from '@beaver-im/beaver/main'
import updaterHandler from './ipc/render-to-main/updater'

/**
 * 升级更新插件 activate：向平台注册自有 IPC 命令集合（update:check/download/cancel/install）。
 * 只应由宿主 activatePlugins 调用，禁止在模块顶层副作用注册。
 * 升级窗口为纯独立窗口，下载/安装由本包主进程 autoUpdater 服务代理 electron-updater。
 *
 * 只注册「渲染进程发起」的四条命令；DOWNLOAD_PROGRESS / DOWNLOAD_STATE 是主 → 渲染的事件通道，
 * 走 webContents.send，不进命令表，避免被 invoke 误路由。
 */
export async function activate(_ctx: IMainActivateContext): Promise<void> {
  registerIpcHandler(
    [
      UpdateCommand.CHECK_UPDATE,
      UpdateCommand.DOWNLOAD_UPDATE,
      UpdateCommand.CANCEL_UPDATE,
      UpdateCommand.START_UPDATE,
    ],
    (event, command, data) => updaterHandler.handle(event, command as UpdateCommand, data),
  )
}
