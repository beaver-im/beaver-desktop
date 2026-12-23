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

/**
 * 通讯录「通知」列表的一行。
 * 数据来自好友验证、入群申请业务记录，同意/拒绝直接调 relation 域接口。
 */
export interface INotificationItem {
  /** 列表 key：friend:{verifyId} / group:{requestId} */
  id: string
  /** 业务类型 */
  eventType: 'friend_verify' | 'group_join_request'
  /** 触发方昵称 */
  name: string
  /** 触发方头像 */
  avatar?: string
  /** 主文案 */
  title: string
  /** 副文案 */
  desc: string
  /** 展示用时间 */
  time: string
  /** 排序用时间戳（秒） */
  createdAt: number
  /** 关联群ID，用于点击跳转会话 */
  groupId?: string
  /** 申请处理类型 */
  actionKind?: 'friend' | 'group'
  /** 业务记录ID */
  actionRefId?: string | number
  /** 申请处理状态：0待处理 1已同意 2已拒绝 */
  actionStatus?: number
}
