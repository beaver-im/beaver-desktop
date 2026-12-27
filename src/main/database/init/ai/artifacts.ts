/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

export const initAiArtifactsTable = (sqlite: any) => {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS ai_artifacts (
      artifact_id TEXT PRIMARY KEY NOT NULL,
      chat_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'md',
      content TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL DEFAULT '',
      timestamp INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_ai_artifacts_chat ON ai_artifacts(chat_id, timestamp ASC);
  `)
}
