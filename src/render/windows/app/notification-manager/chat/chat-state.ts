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

import Logger from 'renderModule/utils/logger'
import { useConversationStore } from '../../pinia/conversation/conversation'
import { useMessageStore } from '../../pinia/message/message'
import { useMessageViewStore } from '../../pinia/view/message'

const logger = new Logger('ChatStateSync')

/**
 * 聊天一致快照刷新器。
 *
 * 主进程本地库落库后发 CHAT_STATE_CHANGED，本处理器串行地从主进程 DB
 * 读取会话/未读快照并按本地库增量补齐消息，最后统一刷新徽章与已读状态。
 * 渲染层不再自行拼装未读数，避免多表通知顺序不定造成的半新半旧状态。
 */
class ChatStateSync {
  private syncChain: Promise<void> = Promise.resolve()

  async processChatStateChanged(data: { conversationIds?: string[] } = {}) {
    const conversationIds = [...new Set((data?.conversationIds || []).filter(Boolean))]
    const task = this.syncChain.then(() => this.apply(conversationIds))
    this.syncChain = task.catch(() => {})
    await task
  }

  private async apply(conversationIds: string[]) {
    if (conversationIds.length === 0)
      return

    const conversationStore = useConversationStore()
    const messageStore = useMessageStore()
    const messageViewStore = useMessageViewStore()

    // 1. 从主进程 DB 拉取一致会话快照（含 maxSeq / userReadSeq / unreadCount）
    const snapshots = await conversationStore.batchUpdateConversationsByIds(conversationIds)

    // 2. 仅为已缓存或当前激活的会话按权威 maxSeq 精确补齐消息
    for (const conversationId of conversationIds) {
      const isCurrent = messageViewStore.currentChatId === conversationId
      const hasCached = messageStore.chatHistory.has(conversationId)
      if (!hasCached && !isCurrent)
        continue

      const snapshot = snapshots.get(conversationId)
      if (!snapshot)
        continue

      const loadedMaxSeq = messageStore.getLoadedMaxSeq(conversationId)
      if (snapshot.maxSeq > loadedMaxSeq) {
        await messageStore.fetchMessagesBySeqRange(
          conversationId,
          loadedMaxSeq + 1,
          snapshot.maxSeq,
        )
      }
    }

    // 3. 统一刷新会话徽章与托盘
    conversationStore.updateTrayUnreadItems()

    // 4. 当前打开的会话自动已读：仅窗口在前台且页面可见时才执行，
    //    否则后台/最小化期间收到的消息（含 @我）会被静默标已读，丢失未读与 [有人@我]。
    if (currentChatId && conversationIds.includes(currentChatId)) {
      await this.markCurrentConversationRead()
    }
  }

  /** 窗口是否在前台且页面可见（后台/最小化不算已读） */
  private isWindowActive() {
    return document.visibilityState === 'visible' && document.hasFocus()
  }

  /**
   * 用户正在看的会话：未读清零。
   * 新消息到达时由 apply() 调用；窗口重新聚焦/恢复到前台时由 App 调用。
   */
  async markCurrentConversationRead() {
    if (!this.isWindowActive())
      return

    const conversationStore = useConversationStore()
    const messageViewStore = useMessageViewStore()
    if (!messageViewStore.chatViewActive)
      return
    const currentChatId = messageViewStore.currentChatId
    if (!currentChatId)
      return
    if ((conversationStore.getConversationInfo(currentChatId)?.unreadCount || 0) <= 0)
      return

    await conversationStore.markConversationAsRead(currentChatId)
    logger.info({ text: '当前会话已标记已读', data: { conversationId: currentChatId } })
  }
}

export default new ChatStateSync()
