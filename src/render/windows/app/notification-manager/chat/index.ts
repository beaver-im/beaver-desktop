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

import type { INotificationPayload, NotificationModule } from 'commonModule/type/preload/notification'
import { NotificationChatCommand } from 'commonModule/type/preload/notification'
import Logger from 'renderModule/utils/logger'
import chatStateSync from './chat-state'
import messageMediaNotificationManager from './message-media'
import messageNotificationManager from './message'

const logger = new Logger('聊天模块通知路由器')

/**
 * @description: 聊天模块通知路由器
 */
class ChatNotificationRouter {
  /**
   * 处理聊天模块的所有通知
   */
  async handleNotification(params: INotificationPayload<NotificationModule.DATABASE_CHAT>) {
    logger.info({
      text: '收到聊天模块通知',
      data: params,
    })

    switch (params.command) {
      case NotificationChatCommand.CHAT_STATE_CHANGED:
        await chatStateSync.processChatStateChanged(params.data)
        break
      case NotificationChatCommand.MESSAGE_PATCH:
        messageNotificationManager.processMessagePatch(params.data)
        break
      case NotificationChatCommand.MESSAGE_MEDIA_UPDATE:
        await messageMediaNotificationManager.processMessageMediaUpdate(params.data)
        break
      case NotificationChatCommand.MESSAGE_STREAM:
        messageNotificationManager.processMessageStream(params.data)
        break
      default:
        logger.warn({ text: '未知的聊天通知命令', data: { command: params.command } })
    }
  }
}

export const chatNotificationRouter = new ChatNotificationRouter()
