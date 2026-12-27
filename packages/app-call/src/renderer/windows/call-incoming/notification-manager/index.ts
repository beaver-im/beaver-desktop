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

import { type INotificationPayload, NotificationModule, NotificationCallCommand } from '@beaver-im/beaver/common'
import { useIncomingStore } from '../pinia/incoming'
import { Logger } from '@beaver-im/beaver/renderer';
const logger = new Logger('call-incoming-notification')


/**
 * 来电通知窗口通知管理（中间层）
 *
 * 流程约定：仅在被叫场景存在；主叫不会打开本窗口。
 * - 被叫：先打开本窗口并收到 CALL_INVITE，展示来电；用户接听后再打开 call 窗口（CALL_JOIN）。
 * - 收到 ACCEPTED / REJECTED / HANGUP / CANCELLED 时关窗（接听则 call 窗口会打开，拒绝/挂断则结束）。
 */
class NotificationManager {
  init() {
    logger.info({ text: 'init 开始' })
    const incomingStore = useIncomingStore()
    const params = (electron as any)?.app?.params
    if (params) incomingStore.setCallInfo(params)
    electron.notification.on(NotificationModule.CALL, this.handleNotification)
  }

  handleNotification = (params: INotificationPayload<NotificationModule.CALL>) => {
    const { command, data } = params
    const roomId = data?.roomInfo?.roomId
    if (!roomId) return

    const incomingStore = useIncomingStore()

    switch (command) {
      case NotificationCallCommand.CALL_INVITE:
        // 允许更新为新的来电信息（同一窗口切换到来电者最新邀请）
        incomingStore.setCallInfo(data)
        break

      case NotificationCallCommand.CALL_CANCELLED:
      case NotificationCallCommand.CALL_TIMEOUT:
        // 会话取消/本人振铃超时：收起来电窗
        electron.window.closeWindow()
        break

      case NotificationCallCommand.CALL_ACCEPTED:
      case NotificationCallCommand.CALL_REJECTED:
      case NotificationCallCommand.CALL_HANGUP:
        // 群聊其他成员接听/拒绝/离开不影响本来电窗（群聊事件带 callType=2）
        if (data.callType === 2) break
        electron.window.closeWindow()
        break
    }
  }

  off() {
    logger.info({ text: 'off 开始' })
    electron.notification.off(NotificationModule.CALL, this.handleNotification)
  }
}

export default new NotificationManager()
