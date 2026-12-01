/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

export const initAiSyncStatusTable = (sqlite: any) => {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS ai_sync_status (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module TEXT NOT NULL UNIQUE,
      version INTEGER DEFAULT 0,
      updated_at INTEGER NOT NULL
    );
  `)
}
