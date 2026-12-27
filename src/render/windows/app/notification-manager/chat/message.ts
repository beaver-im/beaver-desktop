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

import { aiPanelNotificationRouter } from 'renderModule/components/business/aiPanel/notification-manager'
import Logger from 'renderModule/utils/logger'
import { useMessageStore } from '../../pinia/message/message'

const logger = new Logger('DatabaseChatMessageEventManager')

class DatabaseChatMessageEventManager {
  /**
   * 仅更新消息内存态（本地发送中 / 超时失败 / 通话锚点原地更新）。
   * 不改会话与未读数；未读数只由 ChatStateSync 的一致快照驱动。
   */
  processMessagePatch(data: any) {
    const { conversationId, message, messageId, sendStatus } = data
    const messageStore = useMessageStore()

    if (message) {
      messageStore.addMessage(conversationId, message)
    }
    else if (messageId && sendStatus !== undefined) {
      messageStore.addMessage(conversationId, { messageId, sendStatus } as any)
    }
  }

  /**
   * 流式增量只改内存草稿，不拉库、不加未读。
   */
  processMessageStream(data: {
    conversationId?: string
    streamId?: string
    senderId?: string
    delta?: string
    seq?: number
    done?: boolean
    event?: string
    dataJson?: string
  }) {
    const conversationId = data?.conversationId || ''
    const streamId = data?.streamId || ''
    if (!conversationId || !streamId)
      return

    logger.info({
      text: '收到流式增量',
      data: { conversationId, streamId, seq: data.seq, done: data.done, event: data.event },
    })

    // 会话 AI 侧栏 pending 优先（conversationId 已与 IM 会话 ID 对齐）
    const aiHandled = aiPanelNotificationRouter.handleStream({
      conversationId,
      streamId,
      delta: data.delta || '',
      done: Boolean(data.done),
      event: data.event || '',
      dataJson: data.dataJson || '',
    })
    if (aiHandled)
      return

    // 工具调用等成帧不进气泡。delta / done / error 要留在当前会话里，
    // 数字伙伴没有侧栏任务时，回复只能从这里显示。
    const event = data.event || ''
    if (event && event !== 'delta' && event !== 'done' && event !== 'error')
      return

    const messageStore = useMessageStore()
    messageStore.applyStream({
      conversationId,
      streamId,
      senderId: data.senderId || '',
      delta: event === 'done' ? '' : (data.delta || ''),
      seq: Number(data.seq) || 0,
      done: Boolean(data.done) || event === 'done',
    })
  }
}

export default new DatabaseChatMessageEventManager()
