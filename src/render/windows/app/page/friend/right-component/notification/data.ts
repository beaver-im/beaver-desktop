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
 * 通知页的展示规则。
 *
 * 列表数据只来自 notification 域的最近通知接口；
 * 好友申请、入群申请作为提醒事件出现在流里，「同意/拒绝」直接调 relation 域接口，
 * 这里只负责把事件类型翻译成文案。
 */

import type { IInboxListItem } from 'commonModule/type/ajax/notification'

/** 本页展示的提醒分类；朋友圈互动走左侧「朋友圈」入口 */
export const NOTIFICATION_CATEGORIES = ['social', 'group']

/** 单页条数，滚到底部继续加载 */
export const NOTIFICATION_PAGE_SIZE = 20

/** 距底部多少像素开始加载下一页 */
export const SCROLL_LOAD_THRESHOLD = 50

/** 可处理的申请类提醒 */
const REQUEST_EVENT_TYPES = new Set(['friend_request', 'group_join_request'])

export function isRequestEvent(eventType: string): boolean {
  return REQUEST_EVENT_TYPES.has(eventType)
}

/** 事件 payload（后端投递时写入的自由结构，各事件类型字段不同） */
export interface INotificationPayload {
  /** 申请附言 */
  message?: string
  /** 好友验证记录ID */
  verifyId?: string
  /** 入群申请记录ID */
  requestId?: number
  /** 群ID */
  groupId?: string
  /** 群名称（投递时快照，本地群列表缺失时兜底展示） */
  groupName?: string
  /** 申请人/触发方 */
  userId?: string
  /** 处理结果 */
  status?: number
}

export interface IEventPresentation {
  /** 主文案 */
  title: string
  /** 副文案 */
  desc: string
}

export function parsePayload(raw?: string): INotificationPayload {
  if (!raw) {
    return {}
  }
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed as INotificationPayload : {}
  }
  catch {
    return {}
  }
}

/**
 * 事件类型 → 文案。
 * 未登记的类型统一给中性文案，保证列表永远能渲染，不会因为新事件白屏。
 */
export function presentEvent(
  row: Pick<IInboxListItem, 'eventType'>,
  payload: INotificationPayload,
  groupName?: string,
): IEventPresentation {
  const desc = payload.message || ''

  switch (row.eventType) {
    case 'friend_request':
      return { title: '请求加你为好友', desc }
    case 'friend_request_accept':
      return { title: '通过了你的好友申请', desc }
    case 'friend_request_reject':
      return { title: '拒绝了你的好友申请', desc }
    case 'group_join_request':
      return { title: groupName ? `申请加入群聊「${groupName}」` : '申请加入你管理的群聊', desc }
    case 'group_join_accept':
      return { title: groupName ? `同意了你的入群申请（${groupName}）` : '同意了你的入群申请', desc }
    case 'group_join_reject':
      return { title: groupName ? `拒绝了你的入群申请（${groupName}）` : '拒绝了你的入群申请', desc }
    case 'group_left':
      return { title: groupName ? `退出了群聊「${groupName}」` : '退出了群聊', desc }
    default:
      return { title: '你有一条新通知', desc }
  }
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

/** 列表时间：当天只显示时分，跨天显示月日 */
export function formatEventTime(timestamp: number): string {
  if (!timestamp) {
    return ''
  }
  const date = new Date(timestamp)
  const now = new Date()
  const isToday = date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate()

  if (isToday) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
  return `${date.getMonth() + 1}月${date.getDate()}日`
}
