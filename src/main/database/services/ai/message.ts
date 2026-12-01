/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import { BaseService, Logger } from '@beaver-im/beaver/main'
import type { IDBAiMessage } from '../../../../common/type/database/db/ai'

const logger = new Logger('ai-message-db')

function mapRow(row: any): IDBAiMessage {
  return {
    messageId: String(row.message_id),
    chatId: String(row.chat_id),
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: String(row.content || ''),
    toolsJson: String(row.tools_json || '[]'),
    timestamp: Number(row.timestamp || 0),
    createdAt: row.created_at != null ? Number(row.created_at) : undefined,
  }
}

class AiMessageService extends BaseService {
  private get sqlite() {
    return this.db.$client
  }

  async listByChat(chatId: string): Promise<IDBAiMessage[]> {
    logger.info({ text: 'listByChat', data: { chatId } })
    const rows = this.sqlite.prepare(
      `SELECT * FROM ai_messages WHERE chat_id = ?
       ORDER BY timestamp ASC, CASE role WHEN 'user' THEN 0 ELSE 1 END, message_id ASC`,
    ).all(chatId)
    return (rows || []).map(mapRow)
  }

  async upsertMessage(msg: IDBAiMessage): Promise<void> {
    logger.info({ text: 'upsertMessage', data: { messageId: msg.messageId, chatId: msg.chatId } })
    const now = Math.floor(Date.now() / 1000)
    this.sqlite.prepare(`
      INSERT INTO ai_messages (
        message_id, chat_id, role, content, tools_json, timestamp, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(message_id) DO UPDATE SET
        chat_id = excluded.chat_id,
        role = excluded.role,
        content = excluded.content,
        tools_json = excluded.tools_json,
        timestamp = excluded.timestamp
    `).run(
      msg.messageId,
      msg.chatId,
      msg.role,
      msg.content || '',
      msg.toolsJson || '[]',
      msg.timestamp || Date.now(),
      msg.createdAt ?? now,
    )
  }

  async deleteByChat(chatId: string): Promise<void> {
    this.sqlite.prepare('DELETE FROM ai_messages WHERE chat_id = ?').run(chatId)
  }
}

export default new AiMessageService()
