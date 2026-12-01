/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import { BaseService, Logger } from '@beaver-im/beaver/main'
import type { IDBAiArtifact } from '../../../../common/type/database/db/ai'

const logger = new Logger('ai-artifact-db')

function mapRow(row: any): IDBAiArtifact {
  return {
    artifactId: String(row.artifact_id),
    chatId: String(row.chat_id),
    name: String(row.name || ''),
    type: row.type === 'html' ? 'html' : 'md',
    content: String(row.content || ''),
    path: String(row.path || ''),
    timestamp: Number(row.timestamp || 0),
    createdAt: row.created_at != null ? Number(row.created_at) : undefined,
  }
}

class AiArtifactService extends BaseService {
  private get sqlite() {
    return this.db.$client
  }

  async listByChat(chatId: string): Promise<IDBAiArtifact[]> {
    logger.info({ text: 'listByChat', data: { chatId } })
    const rows = this.sqlite.prepare(
      'SELECT * FROM ai_artifacts WHERE chat_id = ? ORDER BY timestamp ASC',
    ).all(chatId)
    return (rows || []).map(mapRow)
  }

  async upsertArtifact(item: IDBAiArtifact): Promise<void> {
    logger.info({ text: 'upsertArtifact', data: { artifactId: item.artifactId, chatId: item.chatId } })
    const now = Math.floor(Date.now() / 1000)
    this.sqlite.prepare(`
      INSERT INTO ai_artifacts (
        artifact_id, chat_id, name, type, content, path, timestamp, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(artifact_id) DO UPDATE SET
        chat_id = excluded.chat_id,
        name = excluded.name,
        type = excluded.type,
        content = excluded.content,
        path = excluded.path,
        timestamp = excluded.timestamp
    `).run(
      item.artifactId,
      item.chatId,
      item.name || '',
      item.type || 'md',
      item.content || '',
      item.path || '',
      item.timestamp || Date.now(),
      item.createdAt ?? now,
    )
  }

  async deleteArtifact(artifactId: string): Promise<void> {
    this.sqlite.prepare('DELETE FROM ai_artifacts WHERE artifact_id = ?').run(artifactId)
  }

  async deleteByChat(chatId: string): Promise<void> {
    this.sqlite.prepare('DELETE FROM ai_artifacts WHERE chat_id = ?').run(chatId)
  }
}

export default new AiArtifactService()
