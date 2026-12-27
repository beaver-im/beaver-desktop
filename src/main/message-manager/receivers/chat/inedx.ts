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
import chatSyncCoordinator from 'mainModule/business/chat/chat-sync-coordinator'
import messageBusiness from 'mainModule/business/chat/message'
import Logger from 'mainModule/utils/logger'
import messageMediaReceiver from './message-media-receiver'
import streamReceiver from './stream-receiver'

const logger = new Logger('ChatMessageRouter')

/**
 * 聊天消息路由器
 * 所有涉及本地库表更新的事件统一交给 ChatSyncCoordinator 原子编排。
 */
class ChatMessageRouter {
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
      // 聚合消息：messages / conversations / user_conversations 一次原子同步
      case 'chat_conversation_message_receive':
      // 单表更新消息：同样走统一协调器，保证一致快照
      case 'chat_conversation_meta_receive':
      case 'chat_user_conversation_receive':
        chatSyncCoordinator.enqueue(data.body?.tableUpdates || [])
        break

      case 'chat_message_media_receive':
        await messageMediaReceiver.handleTableUpdates(data.body)
        break

      // 通话锚点状态原地更新（不占 seq、不产生未读）
      case 'chat_message_call_status_receive':
        await messageBusiness.applyCallAnchorPatch(wsMessage.conversationId || data.conversationId, data.body)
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
