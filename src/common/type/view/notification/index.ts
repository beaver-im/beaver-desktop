/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

/**
 * 通知列表的一行。
 * 申请类事件（friend_request / group_join_request）直接由 relation 域接口处理。
 */
export interface INotificationItem {
  /** 事件ID，列表 key */
  id: string
  /** 事件类型，如 friend_request_accept / group_join_accept / group_left */
  eventType: string
  /** 事件分类：social / group / moment */
  category: string
  /** 触发方昵称，系统类事件为空 */
  name: string
  /** 触发方头像 */
  avatar?: string
  /** 主文案 */
  title: string
  /** 副文案 */
  desc: string
  /** 展示用时间 */
  time: string
  /** 关联群ID，用于点击跳转会话 */
  groupId?: string
  /** 申请类事件的处理类型（好友申请 / 入群申请） */
  actionKind?: 'friend' | 'group'
  /** 申请类事件对应的业务记录ID（verifyId / requestId） */
  actionRefId?: string | number
  /** 申请处理状态：0待处理 1已同意 2已拒绝 -1已处理 */
  actionStatus?: number
}
