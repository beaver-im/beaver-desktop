/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import { initAiArtifactsTable } from './artifacts'
import { initAiChatsTable } from './chats'
import { initAiMessagesTable } from './messages'
import { initAiSyncStatusTable } from './sync-status'

/** 登录后宿主 initTables 会调用；写入用户库 database.db */
export const initAiTables = (db: any) => {
  const sqlite = db.$client
  initAiChatsTable(sqlite)
  initAiMessagesTable(sqlite)
  initAiArtifactsTable(sqlite)
  initAiSyncStatusTable(sqlite)
}
