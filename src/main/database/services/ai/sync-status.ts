/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import { BaseService, Logger } from '@beaver-im/beaver/main'

const logger = new Logger('ai-sync-status')
const MODULE = 'workspace'

class AiSyncStatusService extends BaseService {
  private get sqlite() {
    return this.db.$client
  }

  /** version 存 since 游标（服务端 serverVersion 序列号） */
  async getVersion(): Promise<number> {
    try {
      const row = this.sqlite.prepare(
        'SELECT version FROM ai_sync_status WHERE module = ?',
      ).get(MODULE)
      return row ? Number(row.version || 0) : 0
    }
    catch (err) {
      logger.error({ text: '读取 AI 同步游标失败', data: { error: (err as Error)?.message } })
      return 0
    }
  }

  async upsert(version: number, updatedAt: number): Promise<void> {
    try {
      this.sqlite.prepare(`
        INSERT INTO ai_sync_status (module, version, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(module) DO UPDATE SET
          version = excluded.version,
          updated_at = excluded.updated_at
      `).run(MODULE, version, updatedAt)
    }
    catch (err) {
      logger.error({ text: '更新 AI 同步游标失败', data: { error: (err as Error)?.message } })
    }
  }
}

export default new AiSyncStatusService()
