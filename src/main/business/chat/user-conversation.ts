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

import { getUserConversationSettingsListByIdsApi } from 'mainModule/api/chat'
import dbServiceChatUserConversation from 'mainModule/database/services/chat/user-conversation'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('UserConversationBusiness')

/**
 * 用户会话业务逻辑
 * 对应 chat_user_conversations 表
 * 纯数据服务，不自行广播通知；由 ChatSyncCoordinator 统一编排
 */
class UserConversationBusiness {
  /**
   * 通过版本同步特定用户会话数据
   * 直接同步指定的 conversationId，提高效率
   */
  async syncUserConversationByVersion(userId: string, conversationId: string, version: number) {
    try {
      // 获取指定会话的设置数据
      const response = await getUserConversationSettingsListByIdsApi({
        conversationIds: [conversationId],
      })

      if (response.result?.userConversationSettings && response.result.userConversationSettings.length > 0) {
        const userConversationData = response.result.userConversationSettings[0]

        // 更新或插入用户会话关系数据
        const userConversation = {
          userId: userConversationData.userId,
          conversationId: userConversationData.conversationId,
          isHidden: userConversationData.isHidden ? 1 : 0,
          isPinned: userConversationData.isPinned ? 1 : 0,
          isMuted: userConversationData.isMuted ? 1 : 0,
          userReadSeq: userConversationData.userReadSeq,
          atSeq: userConversationData.atSeq,
          version: userConversationData.version,
          createdAt: userConversationData.createdAt,
          updatedAt: userConversationData.updatedAt,
        }

        // 使用插入或更新的方式来同步单个用户会话
        await dbServiceChatUserConversation.batchCreate({ userConversations: [userConversation] })

        logger.info({ text: '用户会话同步成功', data: { userId, conversationId, version } })
      }
      else {
        logger.info({ text: '用户会话已同步', data: { userId, conversationId, version } })
      }
    }
    catch (error) {
      logger.error({ text: '通过版本同步特定用户会话失败', data: { userId, conversationId, version, error: (error as Error)?.message } })
    }
  }
}

// 导出单例实例
export default new UserConversationBusiness()
