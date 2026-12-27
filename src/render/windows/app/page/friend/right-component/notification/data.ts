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
 * 通讯录「通知」页的展示规则。
 * 列表只拼好友验证和入群申请，文案由业务字段翻译。
 */

import type { IValidInfo } from 'commonModule/type/ajax/friend'
import type { IGroupJoinRequestItem } from 'commonModule/type/ajax/group'
import type { INotificationItem } from 'commonModule/type/view/notification'

/** 业务列表一次拉齐；申请是低频数据 */
export const APPLY_LIST_LIMIT = 1000

export function presentFriendVerify(row: IValidInfo): INotificationItem {
  const pendingReceive = row.flag === 'receive' && row.status === 0
  let title = '请求加你为好友'
  if (row.flag === 'send') {
    if (row.status === 1) {
      title = '对方通过了你的好友申请'
    }
    else if (row.status === 2) {
      title = '对方拒绝了你的好友申请'
    }
    else {
      title = '等待对方验证'
    }
  }
  else if (row.status === 1) {
    title = '你已同意该好友申请'
  }
  else if (row.status === 2) {
    title = '你已拒绝该好友申请'
  }

  return {
    id: `friend:${row.verifyId}`,
    eventType: 'friend_verify',
    name: row.nickName || '',
    avatar: row.avatar || '',
    title,
    desc: row.message || '',
    time: formatEventTime(row.createdAt || 0),
    createdAt: row.createdAt || 0,
    actionKind: pendingReceive ? 'friend' : undefined,
    actionRefId: pendingReceive ? row.verifyId : undefined,
    actionStatus: pendingReceive || row.status !== 0 ? row.status : undefined,
  }
}

export function presentGroupJoinRequest(row: IGroupJoinRequestItem, currentUserId: string): INotificationItem {
  const isApplicant = row.applicantId === currentUserId
  const pendingHandle = !isApplicant && row.status === 0
  const groupName = row.groupName || ''
  let title = groupName ? `申请加入群聊「${groupName}」` : '申请加入你管理的群聊'
  if (isApplicant) {
    if (row.status === 1) {
      title = groupName ? `入群申请已通过（${groupName}）` : '入群申请已通过'
    }
    else if (row.status === 2) {
      title = groupName ? `入群申请已拒绝（${groupName}）` : '入群申请已拒绝'
    }
    else {
      title = groupName ? `等待「${groupName}」审核` : '等待群管理员审核'
    }
  }
  else if (row.status === 1) {
    title = groupName ? `已同意加入「${groupName}」` : '已同意该入群申请'
  }
  else if (row.status === 2) {
    title = groupName ? `已拒绝加入「${groupName}」` : '已拒绝该入群申请'
  }

  return {
    id: `group:${row.requestId}`,
    eventType: 'group_join_request',
    name: isApplicant ? (groupName || '群聊') : (row.applicantName || ''),
    avatar: isApplicant ? '' : (row.applicantAvatar || ''),
    title,
    desc: row.message || '',
    time: formatEventTime(row.createdAt || 0),
    createdAt: row.createdAt || 0,
    groupId: row.groupId,
    actionKind: pendingHandle ? 'group' : undefined,
    actionRefId: pendingHandle ? row.requestId : undefined,
    actionStatus: pendingHandle || row.status !== 0 ? row.status : undefined,
  }
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/** 列表时间：当天只显示时分，跨天显示月日。入参为秒或毫秒时间戳。 */
export function formatEventTime(timestamp: number): string {
  if (!timestamp) {
    return ''
  }
  const ms = timestamp < 1e12 ? timestamp * 1000 : timestamp
  const date = new Date(ms)
  const now = new Date()
  const isToday = date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate()

  if (isToday) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
  return `${date.getMonth() + 1}月${date.getDate()}日`
}
