/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

export const initAiChatsTable = (sqlite: any): void => {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS ai_chats (
      chat_id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      space_id TEXT,
      conversation_id TEXT NOT NULL DEFAULT '',
      topic_id TEXT NOT NULL DEFAULT '',
      skill_id TEXT NOT NULL DEFAULT '',
      module TEXT NOT NULL DEFAULT '',
      agent_id TEXT NOT NULL DEFAULT '',
      role_id TEXT NOT NULL DEFAULT '',
      team_id TEXT NOT NULL DEFAULT '',
      timestamp INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_ai_chats_timestamp ON ai_chats(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_chats_space ON ai_chats(space_id);
  `)
  // 旧库补列：CREATE TABLE IF NOT EXISTS 跳过旧表，这里补上 module 列。
  // 索引必须在补列之后建，否则旧表还没有 module 列会报 no such column。
  const columns = sqlite.prepare('PRAGMA table_info(ai_chats)').all() as Array<{ name: string }>
  if (!columns.some(col => col.name === 'module'))
    sqlite.exec('ALTER TABLE ai_chats ADD COLUMN module TEXT NOT NULL DEFAULT \'\'')
  sqlite.exec('CREATE INDEX IF NOT EXISTS idx_ai_chats_module ON ai_chats(module)')
  // 会话级编排来源（专家 / 角色预设 / 专家团），只存 id
  for (const col of ['agent_id', 'role_id', 'team_id']) {
    if (!columns.some(item => item.name === col))
      sqlite.exec(`ALTER TABLE ai_chats ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`)
  }
}
