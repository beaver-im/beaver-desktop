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

import type { QueueItem } from '../base/base'
import { BaseBusiness } from '../base/base'
import { NotificationChatCommand, NotificationModule } from 'commonModule/type/preload/notification'
import conversationBusiness from 'mainModule/business/chat/conversation'
import messageBusiness from 'mainModule/business/chat/message'
import userConversationBusiness from 'mainModule/business/chat/user-conversation'
import { sendMainNotification } from 'mainModule/ipc/main-to-render'

export interface ChatTableUpdate {
  table: string
  conversationId?: string
  userId?: string
  data?: Array<{ seq?: number, version?: number }>
}

interface ChatSyncItem extends QueueItem {
  conversationId: string
  userId?: string
  minSeq: number
  maxSeq: number
  minConversationVersion: number
  maxConversationVersion: number
  minUserConversationVersion: number
  maxUserConversationVersion: number
}

/**
 * 聊天数据同步协调器（唯一写入编排与唯一状态变更通知出口）。
 *
 * 主进程本地库是聊天状态的唯一真相源。所有 WS 表更新先按会话聚合，
 * 再按「messages → conversations → user_conversations」的依赖顺序串行落库，
 * 全部完成后只发一次 CHAT_STATE_CHANGED；渲染层据此从主进程 DB 读取一致快照。
 */
class ChatSyncCoordinator extends BaseBusiness<ChatSyncItem> {
  protected readonly businessName = 'ChatSyncCoordinator'

  private flushChain: Promise<void> = Promise.resolve()

  constructor() {
    super({ queueSizeLimit: 50, delayMs: 300 })
  }

  /**
   * WS 表更新的唯一入口。只做版本聚合与入队，不直接发渲染通知。
   */
  enqueue(tableUpdates: ChatTableUpdate[]): void {
    const merged = new Map<string, ChatSyncItem>()

    const ensureItem = (conversationId: string, userId?: string): ChatSyncItem => {
      let item = merged.get(conversationId)
      if (!item) {
        item = {
          key: conversationId,
          data: null,
          timestamp: Date.now(),
          conversationId,
          userId,
          minSeq: Number.MAX_SAFE_INTEGER,
          maxSeq: 0,
          minConversationVersion: Number.MAX_SAFE_INTEGER,
          maxConversationVersion: 0,
          minUserConversationVersion: Number.MAX_SAFE_INTEGER,
          maxUserConversationVersion: 0,
        }
        merged.set(conversationId, item)
      }
      if (userId)
        item.userId = userId
      return item
    }

    for (const update of tableUpdates) {
      if (!update.conversationId || !Array.isArray(update.data))
        continue

      for (const dataItem of update.data) {
        switch (update.table) {
          case 'messages': {
            const seq = Number(dataItem?.seq) || 0
            if (seq <= 0)
              break
            const item = ensureItem(update.conversationId, update.userId)
            item.minSeq = Math.min(item.minSeq, seq)
            item.maxSeq = Math.max(item.maxSeq, seq)
            break
          }
          case 'conversations': {
            const version = Number(dataItem?.version) || 0
            if (version <= 0)
              break
            const item = ensureItem(update.conversationId, update.userId)
            item.minConversationVersion = Math.min(item.minConversationVersion, version)
            item.maxConversationVersion = Math.max(item.maxConversationVersion, version)
            break
          }
          case 'user_conversations': {
            const version = Number(dataItem?.version) || 0
            if (version <= 0)
              break
            const item = ensureItem(update.conversationId, update.userId)
            item.minUserConversationVersion = Math.min(item.minUserConversationVersion, version)
            item.maxUserConversationVersion = Math.max(item.maxUserConversationVersion, version)
            break
          }
          default:
            break
        }
      }
    }

    for (const item of merged.values()) {
      if (item.minSeq === Number.MAX_SAFE_INTEGER)
        item.minSeq = 0
      if (item.minConversationVersion === Number.MAX_SAFE_INTEGER)
        item.minConversationVersion = 0
      if (item.minUserConversationVersion === Number.MAX_SAFE_INTEGER)
        item.minUserConversationVersion = 0
      this.addToQueue(item)
    }
  }

  /**
   * 主进程本地库已落库后的状态变更通知出口。
   * 通知只带会话 ID，渲染层从 DB 拉取一致快照。
   */
  notifyStateChanged(conversationIds: string[]): void {
    const ids = [...new Set(conversationIds.filter(Boolean))]
    if (ids.length === 0)
      return

    sendMainNotification('*', NotificationModule.DATABASE_CHAT, NotificationChatCommand.CHAT_STATE_CHANGED, {
      conversationIds: ids,
    })
  }

  protected async processBatchRequests(items: ChatSyncItem[]): Promise<void> {
    // 串行化落库批次，避免并发批次交叉写入导致半新半旧状态
    const task = this.flushChain.then(() => this.applyBatch(items))
    this.flushChain = task.catch(() => {})
    await task
  }

  private async applyBatch(items: ChatSyncItem[]): Promise<void> {
    const changed: string[] = []
    const logger = this.logger

    for (const item of items) {
      const { conversationId } = item
      try {
        // 1. 消息（按 seq 范围）
        if (item.maxSeq > 0) {
          await messageBusiness.syncMessagesByVersionRange(conversationId, item.minSeq, item.maxSeq)
        }

        // 2. 会话元数据（maxSeq / lastMessage / updatedAt）
        if (item.maxConversationVersion > 0) {
          await conversationBusiness.syncConversationsFromServer([conversationId])
        }

        // 3. 用户会话设置（userReadSeq / isPinned / isMuted / isHidden）
        if (item.maxUserConversationVersion > 0) {
          await userConversationBusiness.syncUserConversationByVersion(
            item.userId || '',
            conversationId,
            item.maxUserConversationVersion,
          )
        }

        changed.push(conversationId)
      }
      catch (error) {
        logger.error({
          text: '聊天状态同步失败',
          data: { conversationId, error: (error as Error)?.message },
        })
        changed.push(conversationId)
      }
    }

    this.notifyStateChanged(changed)
  }
}

export default new ChatSyncCoordinator()
