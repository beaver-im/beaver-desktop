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

import type { IUpdateActionResult } from '@beaver-im/beaver/common'
import { UpdateCommand } from '@beaver-im/beaver/common'
import { Logger } from '@beaver-im/beaver/main'
import autoUpdaterService from '@packageMain/updater'

const logger = new Logger('UpdaterHandler')

class UpdaterHandler {
  /**
   * 统一的升级处理入口。只做参数校验与转发，下载/校验/安装都在 autoUpdater 服务里。
   */
  async handle(
    event: Electron.IpcMainEvent | Electron.IpcMainInvokeEvent,
    command: UpdateCommand,
    _data?: unknown,
  ): Promise<IUpdateActionResult> {
    logger.info({ text: '收到render-to-main-msg升级消息', data: { command } })
    autoUpdaterService.bindSender(event.sender)

    switch (command) {
      case UpdateCommand.CHECK_UPDATE:
        return autoUpdaterService.check()
      case UpdateCommand.DOWNLOAD_UPDATE:
        return autoUpdaterService.download()
      case UpdateCommand.CANCEL_UPDATE:
        return autoUpdaterService.cancel()
      case UpdateCommand.START_UPDATE:
        return autoUpdaterService.install()
      default:
        logger.warn({ text: '收到未知的升级命令', data: { command } })
        return { success: false, message: '未知的升级命令' }
    }
  }
}

export default new UpdaterHandler()
