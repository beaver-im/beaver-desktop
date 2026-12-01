/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright © 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * beaver-desktop-header-v2
 */

import { Logger, sendMainNotification } from '@beaver-im/beaver/main'
import type { IAgentMessageItem } from '../../../common/type/ajax/agent'
import { AI_MODULE_WORKSPACE } from '../../../common/type/database/db/ai'
import { AI_NOTIFICATION_MODULE, NotificationAiCommand } from 'commonModule/type/preload/notification'
import { datasyncGetSyncAgentConversationsApi } from '../../api/datasync'
import {
  listAgentMessagesApi,
  listAgentTopicsApi,
} from '../../api/agent'
import aiChatService from '../../database/services/ai/chat'
import aiMessageService from '../../database/services/ai/message'
import aiSyncStatus from '../../database/services/ai/sync-status'

const logger = new Logger('AiSync')

function textFromServer(item: IAgentMessageItem): string {
  const fromParts = (item.parts || [])
    .filter(p => p.type === 'text' && p.text?.trim())
    .map(p => (p.text || '').trim())
    .join('\n')
    .trim()
  if (fromParts)
    return fromParts
  const text = item.msg?.textMsg?.content
  if (typeof text === 'string' && text.trim())
    return text.trim()
  if (item.preview?.trim())
    return item.preview.trim()
  return ''
}

/** 本地乐观消息 id，不算服务端 version 游标 */
function isLocalOptimisticMessageId(messageId: string): boolean {
  return /^(cmsg_|local_|tmp_|astream_|draft_)/i.test(messageId || '')
}

/** 仅用已落库的服务端消息 version 作 afterVersion */
async function resolveAfterVersion(chatId: string): Promise<number> {
  const localMsgs = await aiMessageService.listByChat(chatId)
  return localMsgs.reduce((max, m) => {
    if (isLocalOptimisticMessageId(m.messageId))
      return max
    return Math.max(max, m.timestamp || 0)
  }, 0)
}

/**
 * 清理「同一 conversationId 却多出一条 spaceId=null 的孤儿行」。
 * 历史同步 bug 会把空间会话复制进「会话」。
 */
async function removeCloudOrphanIfSpaceExists(conversationId: string, keepChatId: string) {
  const orphan = await aiChatService.getChat(conversationId)
  if (!orphan)
    return
  if (orphan.chatId === keepChatId)
    return
  if (orphan.spaceId != null)
    return
  if (orphan.conversationId !== conversationId)
    return
  await aiChatService.deleteChat(orphan.chatId)
  await aiMessageService.deleteByChat(orphan.chatId)
  logger.info({
    text: '已删除误入会话列表的 local 孤儿行',
    data: { conversationId, orphanChatId: orphan.chatId, keepChatId },
  })
}

class AiSync {
  async checkAndSync() {
    logger.info({ text: '开始同步 AI 会话' })
    try {
      const since = await aiSyncStatus.getVersion()
      const convRes = await datasyncGetSyncAgentConversationsApi({
        since,
        module: 'workspace',
        limit: 100,
      })
      if (convRes.code !== 0) {
        throw new Error(convRes.msg || 'getSyncAgentConversations failed')
      }

      const conversations = convRes.result?.conversationVersions || []
      let touched = 0

      for (const conv of conversations) {
        const conversationId = conv.conversationId
        if (!conversationId)
          continue
        const workspaceId = (conv.workspaceId || '').trim() || null
        let local = await aiChatService.getByConversationId(conversationId)

        if (workspaceId && local?.spaceId)
          await removeCloudOrphanIfSpaceExists(conversationId, local.chatId)

        const topicsRes = await listAgentTopicsApi({ conversationId })
        const topics = topicsRes.code === 0 ? (topicsRes.result?.list || []) : []
        // 已有本地 topic 优先，避免同步把上下文切到别的话题导致内容串了
        const topicId = local?.topicId
          || conv.latestTopicId
          || topics[0]?.topicId
          || ''

        const chatId = local?.chatId || conversationId
        const title = conv.title || local?.title || '会话'
        const timestamp = conv.updatedAt || conv.version || Date.now()
        await aiChatService.upsertChat({
          chatId,
          title,
          spaceId: workspaceId,
          conversationId,
          topicId: topicId || local?.topicId || '',
          skillId: local?.skillId || '',
          module: AI_MODULE_WORKSPACE,
          // 专家 / 专家团跟着会话走：以服务端会话上绑定的为准，本地只是缓存
          agentId: conv.agentId || '',
          roleId: conv.roleId || '',
          teamId: conv.teamId || '',
          timestamp,
        })
        local = await aiChatService.getChat(chatId)

        if (!topicId) {
          touched += 1
          continue
        }

        const afterVersion = await resolveAfterVersion(chatId)
        const msgRes = await listAgentMessagesApi({
          topicId,
          afterVersion: afterVersion > 0 ? afterVersion : undefined,
          limit: 200,
        })
        if (msgRes.code !== 0) {
          logger.warn({
            text: '拉话题消息失败',
            data: { topicId, msg: msgRes.msg },
          })
          continue
        }

        const list = msgRes.result?.list || []
        for (const item of list) {
          if (item.role !== 'user' && item.role !== 'assistant')
            continue
          const content = textFromServer(item)
          if (!content && item.role === 'assistant')
            continue
          await aiMessageService.upsertMessage({
            messageId: String(item.messageId),
            chatId,
            role: item.role,
            content,
            toolsJson: '[]',
            timestamp: item.version || item.createdAt || Date.now(),
          })
        }
        touched += 1
      }

      const serverVersion = convRes.result?.serverVersion || since
      await aiSyncStatus.upsert(serverVersion, Math.floor(Date.now() / 1000))

      if (touched > 0) {
        sendMainNotification('*', AI_NOTIFICATION_MODULE, NotificationAiCommand.AI_UPDATE, {
          changed: touched,
          serverVersion,
        })
      }

      logger.info({
        text: 'AI 会话同步完成',
        data: { since, changed: conversations.length, touched, serverVersion },
      })
    }
    catch (err) {
      logger.error({ text: 'AI 会话同步失败', data: { error: (err as Error)?.message } })
    }
  }
}

export default new AiSync()
