/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import { BaseService, Logger } from '@beaver-im/beaver/main'
import type { IDBAiChat } from '../../../../common/type/database/db/ai'

const logger = new Logger('ai-chat-db')

function mapRow(row: any): IDBAiChat {
  return {
    chatId: String(row.chat_id),
    title: String(row.title || ''),
    spaceId: row.space_id == null || row.space_id === '' ? null : String(row.space_id),
    conversationId: String(row.conversation_id || ''),
    topicId: String(row.topic_id || ''),
    skillId: String(row.skill_id || ''),
    module: (String(row.module || '') as IDBAiChat['module']),
    agentId: String(row.agent_id || ''),
    roleId: String(row.role_id || ''),
    teamId: String(row.team_id || ''),
    timestamp: Number(row.timestamp || 0),
    createdAt: row.created_at != null ? Number(row.created_at) : undefined,
    updatedAt: row.updated_at != null ? Number(row.updated_at) : undefined,
  }
}

class AiChatService extends BaseService {
  private get sqlite() {
    return this.db.$client
  }

  async listChats(): Promise<IDBAiChat[]> {
    logger.info({ text: 'listChats' })
    const rows = this.sqlite.prepare(
      'SELECT * FROM ai_chats ORDER BY timestamp DESC',
    ).all()
    return (rows || []).map(mapRow)
  }

  async getChat(chatId: string): Promise<IDBAiChat | undefined> {
    const row = this.sqlite.prepare(
      'SELECT * FROM ai_chats WHERE chat_id = ?',
    ).get(chatId)
    return row ? mapRow(row) : undefined
  }

  async getByConversationId(conversationId: string): Promise<IDBAiChat | undefined> {
    if (!conversationId)
      return undefined
    const row = this.sqlite.prepare(
      'SELECT * FROM ai_chats WHERE conversation_id = ? LIMIT 1',
    ).get(conversationId)
    return row ? mapRow(row) : undefined
  }

  async upsertChat(chat: IDBAiChat): Promise<void> {
    logger.info({ text: 'upsertChat', data: { chatId: chat.chatId } })
    const now = Math.floor(Date.now() / 1000)
    this.sqlite.prepare(`
      INSERT INTO ai_chats (
        chat_id, title, space_id, conversation_id, topic_id, skill_id, module, agent_id, role_id, team_id, timestamp, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(chat_id) DO UPDATE SET
        title = excluded.title,
        space_id = excluded.space_id,
        conversation_id = excluded.conversation_id,
        topic_id = excluded.topic_id,
        skill_id = excluded.skill_id,
        module = excluded.module,
        agent_id = excluded.agent_id,
        role_id = excluded.role_id,
        team_id = excluded.team_id,
        timestamp = excluded.timestamp,
        updated_at = excluded.updated_at
    `).run(
      chat.chatId,
      chat.title || '',
      chat.spaceId,
      chat.conversationId || '',
      chat.topicId || '',
      chat.skillId || '',
      chat.module || '',
      chat.agentId || '',
      chat.roleId || '',
      chat.teamId || '',
      chat.timestamp || Date.now(),
      chat.createdAt ?? now,
      now,
    )
  }

  async deleteChat(chatId: string): Promise<void> {
    logger.info({ text: 'deleteChat', data: { chatId } })
    this.sqlite.prepare('DELETE FROM ai_chats WHERE chat_id = ?').run(chatId)
  }
}

export default new AiChatService()
