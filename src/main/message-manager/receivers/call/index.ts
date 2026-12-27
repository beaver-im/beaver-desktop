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

import { NotificationModule, NotificationCallCommand } from 'commonModule/type/preload/notification'
import { sendMainNotification } from 'mainModule/ipc/main-to-render'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('CallMessageRouter')

/**
 * @description: 通话消息处理器 - 处理来自WebSocket的通话信令
 * 
 * 流程说明:
 * 1. 收到 RTC_INVITE -> 通知 app 窗口更新通话列表（不直接弹窗）
 * 2. 用户在 app 窗口点击某个来电 -> 打开 call-incoming 窗口
 * 3. 用户接听 -> 打开完整的 call 窗口
 */
class CallMessageRouter {
  /**
   * 处理通话相关消息
   * @param content 消息内容
   */
  processCallMessage(content: any) {
    logger.info({
      text: '收到通话信令内容',
      data: content,
    })

    const { data } = content
    if (!data) return

    let payload = data
    // 如果是 call_receive 类型，取 body 为实际负载
    if (data.type === 'call_receive' && data.body) {
      payload = { ...data.body, conversationId: data.conversationId }
    }

    switch (payload.type) {
      case 'RTC_INVITE':
        this.handleInvite(payload)
        break
      case 'RTC_MEMBER_INVITED':
        this.handleMemberInvited(payload)
        break
      case 'RTC_TIMEOUT':
        this.handleTimeout(payload)
        break
      case 'RTC_ACCEPTED':
        this.handleAccepted(payload)
        break
      case 'RTC_HANGUP':
        this.handleHangup(payload)
        break
      case 'RTC_CANCEL':
        this.handleCancel(payload)
        break
      case 'RTC_REJECT':
        this.handleRejected(payload)
        break
      default:
        logger.warn({ text: '未知的 RTC 信令类型', data: { type: payload.type, origin: data.type } })
    }
  }

  /**
   * 处理来电邀请 - 只通知 app 窗口更新列表，不直接弹窗
   */
  private handleInvite(data: any) {
    // 通知 app 窗口更新通话列表
    sendMainNotification('app', NotificationModule.CALL, NotificationCallCommand.CALL_INVITE, {
      roomInfo: {
        roomId: data.roomId,
      },
      callType: data.callType, // 1-私聊, 2-群聊
      callMode: data.callMode === 2 ? 'video' : 'audio',
      callerId: data.callerId,
      userId: data.userId, // [新增] 告知是谁被邀请了
      conversationId: data.conversationId || '',
      timestamp: data.timestamp
    })

    // [核心修复] 同时发给 call 窗口
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_INVITE, {
      roomInfo: { roomId: data.roomId },
      userId: data.userId,
      callMode: data.callMode === 2 ? 'video' : 'audio',
      status: data.status || 1
    })

    logger.info({ text: '已通知 app 窗口更新通话列表', data })
  }

  /**
   * 群聊已有成员收到「某人被邀请」状态，只同步通话窗口成员列表，不弹来电窗
   */
  private handleMemberInvited(data: any) {
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_INVITE, {
      roomInfo: { roomId: data.roomId },
      userId: data.userId,
      status: data.status || 1,
      callMode: data.callMode === 2 ? 'video' : 'audio',
    })
    logger.info({ text: '已通知通话窗口成员被邀请', data })
  }

  /**
   * 单个参与者振铃超时：同步通话窗口与来电窗（超时者收起来电窗，已入会成员更新状态）
   */
  private handleTimeout(data: any) {
    const payload = {
      ...data,
      roomInfo: { roomId: data.roomId },
    }
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_TIMEOUT, payload)
    sendMainNotification('call-incoming', NotificationModule.CALL, NotificationCallCommand.CALL_TIMEOUT, payload)
    logger.info({ text: '通话成员振铃超时', data })
  }

  /**
   * 处理对方接听
   */
  private handleAccepted(data: any) {
    const payload = {
      ...data,
      roomInfo: {
        roomId: data.roomId,
      }
    }
    // 转发给通话窗口
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_ACCEPTED, payload)
    sendMainNotification('call-incoming', NotificationModule.CALL, NotificationCallCommand.CALL_ACCEPTED, payload)
    logger.info({ text: '对方已接听', data })
  }

  /**
   * 处理挂断/取消
   */
  private handleHangup(data: any) {
    const payload = {
      ...data,
      roomInfo: {
        roomId: data.roomId,
      }
    }
    // 转发给通话窗口
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_HANGUP, payload)
    sendMainNotification('call-incoming', NotificationModule.CALL, NotificationCallCommand.CALL_HANGUP, payload)

    // 通知 app 窗口更新通话列表（移除该通话）
    sendMainNotification('app', NotificationModule.CALL, NotificationCallCommand.CALL_ENDED, {
      roomInfo: {
        roomId: data.roomId,
      }
    })

    logger.info({ text: '通话已挂断/取消', data })
  }

  /**
   * 处理呼叫取消 / 振铃超时（与挂断区分，便于窗口直接收起而不重复调用 hangup）
   */
  private handleCancel(data: any) {
    const payload = {
      ...data,
      roomInfo: { roomId: data.roomId },
    }
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_CANCELLED, payload)
    sendMainNotification('call-incoming', NotificationModule.CALL, NotificationCallCommand.CALL_CANCELLED, payload)
    sendMainNotification('app', NotificationModule.CALL, NotificationCallCommand.CALL_ENDED, {
      roomInfo: { roomId: data.roomId },
    })
    logger.info({ text: '通话已取消/超时', data })
  }

  /**
   * 处理对方拒绝
   */
  private handleRejected(data: any) {
    const payload = {
      ...data,
      roomInfo: {
        roomId: data.roomId,
      }
    }
    // 转发给通话窗口
    sendMainNotification('call', NotificationModule.CALL, NotificationCallCommand.CALL_REJECTED, payload)
    sendMainNotification('call-incoming', NotificationModule.CALL, NotificationCallCommand.CALL_REJECTED, payload)
    logger.info({ text: '对方已拒绝', data })
  }
}

export default new CallMessageRouter()
