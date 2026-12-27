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

import type { IDBNotificationReadCursor } from 'commonModule/type/database/db/notification'
import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// 通知已读游标：按用户+分类记录查看时间
export const notificationReads = sqliteTable('notification_reads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  category: text('category').notNull(),
  version: integer('version').default(0), // 游标版本
  lastReadAt: integer('last_read_at'),
  createdAt: integer('created_at').default(sql`(strftime('%s', 'now') * 1000)`),
  updatedAt: integer('updated_at').default(sql`(strftime('%s', 'now') * 1000)`),
}, table => ({
  cursorUserCategoryUniq: uniqueIndex('uniq_cursor_user_category').on(table.userId, table.category),
})) as unknown as IDBNotificationReadCursor
