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

import { WsType } from 'commonModule/type/ws/command'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('ChatMessageRouter')
import conversationReceiver from './conversation-receiver'
import messageMediaReceiver from './message-media-receiver'
import messageReceiver from './message-receiver'
import streamReceiver from './stream-receiver'
import userConversationReceiver from './user-conversation-receiver'

/**
 * 聊天消息路由器
 * 根据消息类型路由到对应的接收器
 */
class ChatMessageRouter {
  private messageReceiver = messageReceiver
  private conversationReceiver = conversationReceiver
  private userConversationReceiver = userConversationReceiver
  private messageMediaReceiver = messageMediaReceiver

  /**
   * 处理聊天消息
   * @param wsMessage WebSocket 消息内容
   */
  async processChatMessage(wsMessage: any) {
    const { data } = wsMessage

    if (!data?.type) {
      logger.warn({ text: '聊天消息缺少 type 字段', data: { wsMessage } })
      return
    }

    switch (data.type) {
      // 消息发送相关的更新 - 聚合消息，包含所有表的更新，同时调用三个receiver
      case 'chat_conversation_message_receive':
        await this.messageReceiver.handleTableUpdates(wsMessage.data.body)
        break

      // 会话相关的更新 - 只调用会话receiver
      case 'chat_conversation_meta_receive':
        await this.conversationReceiver.handleTableUpdates(wsMessage.data.body)
        break

      // 用户会话相关的更新 - 只调用用户会话receiver
      case 'chat_user_conversation_receive':
        await this.userConversationReceiver.handleTableUpdates(wsMessage.data.body)
        break

      case 'chat_message_media_receive':
        await this.messageMediaReceiver.handleTableUpdates(wsMessage.data.body)
        break

      // 通话锚点状态原地更新（不占 seq、不产生未读）
      case 'chat_message_call_status_receive':
        await this.messageReceiver.applyCallAnchorPatch(wsMessage.conversationId || data.conversationId, data.body)
        break

      // 流式增量。不落库，转给窗口按 streamId 拼接。
      case WsType.CHAT_MESSAGE_STREAM_RECEIVE:
        streamReceiver.handle(data)
        break

      default:
        logger.warn({ text: '未知的聊天消息类型', data: { type: data.type } })
    }
  }
}

// 导出单例实例
export default new ChatMessageRouter()
