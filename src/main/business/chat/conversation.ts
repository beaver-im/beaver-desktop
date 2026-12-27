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

import type {
  IConversationInfoRes,
  IRecentChatReq,
  IRecentChatRes,
} from 'commonModule/type/ajax/chat'
import type { ICommonHeader } from 'commonModule/type/ajax/common'
import type { IConversationItem } from 'commonModule/type/pinia/conversation'
import { ChatType, isP2PChatType } from 'commonModule/utils/conversation/chatType'
import { parseCircleId } from 'commonModule/utils/conversation/circle'
import { getConversationsListByIdsApi, updateReadSeqApi } from 'mainModule/api/chat'
import dBServiceChatConversation from 'mainModule/database/services/chat/conversation'
import dbServiceChatUserConversation from 'mainModule/database/services/chat/user-conversation'
import dBServiceFriend from 'mainModule/database/services/friend/friend'
import dbServiceCircle from 'mainModule/database/services/circle/circle'
import dbServiceGroup from 'mainModule/database/services/group/group'
import dBServiceUser  from 'mainModule/database/services/user/user'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('ConversationBusiness')

/**
 * 会话业务逻辑
 * 对应 chat_conversations 表
 * 负责会话的创建、更新、查询等业务逻辑（纯数据服务，不自行广播通知）
 */
class ConversationBusiness {

  /**
   * 获取聚合后的最近聊天列表
   */
  async getAggregatedRecentChatList(header: ICommonHeader, params: IRecentChatReq): Promise<IRecentChatRes> {
    try {
      const { userId } = header
      const { page = 1, limit = 50 } = params

      // 1. 先获取用户会话设置，过滤掉隐藏的会话
      const userConversationsResult = await dbServiceChatUserConversation.getAllUserConversations({ userId })
      const userConversations = userConversationsResult.conversations
      const visibleUserConversations = userConversations.filter((uc: any) => uc.isHidden === 0)

      if (visibleUserConversations.length === 0) {
        return {
          count: 0,
          list: [],
        }
      }

      // 2. 根据会话ID获取会话元数据（以 conversation_metas 为主，排序时间来源）
      const conversationIds = visibleUserConversations.map((uc: any) => uc.conversationId)
      const conversationMetas = await dBServiceChatConversation.getConversationsByIds({
        conversationIds,
      })
      const metaMap = new Map()
      conversationMetas.forEach((meta: any) => {
        metaMap.set(meta.conversationId, meta)
      })

      // 3. 合并数据：合并用户设置和会话元数据
      const mergedConversations = visibleUserConversations
        .map((uc: any) => {
          const meta = metaMap.get(uc.conversationId)
          // 如果会话元数据不存在，跳过（会话可能已删除）
          if (!meta) {
            return null
          }
          return {
            ...meta, // 以 conversation_metas 为主，包含 updatedAt（消息时间）
            isPinned: uc.isPinned || 0,
            isMuted: uc.isMuted || 0,
            userReadSeq: uc.userReadSeq || 0,
            atSeq: uc.atSeq || 0,
            version: uc.version || 0,
          }
        })
        .filter((conv: any) => conv !== null) // 过滤掉已删除的会话

      // 4. 排序：置顶优先，然后按消息时间（conversation_metas.updatedAt）排序
      mergedConversations.sort((a: any, b: any) => {
        // 置顶优先
        if (a.isPinned !== b.isPinned) {
          return b.isPinned - a.isPinned
        }
        // 然后按消息时间倒序（conversation_metas.updatedAt）
        return (b.updatedAt || 0) - (a.updatedAt || 0)
      })

      // 5. 应用用户传入的分页参数
      const offset = (page - 1) * limit
      const paginatedConversations = mergedConversations.slice(offset, offset + limit)

      // 6. 获取好友信息（私聊需要）和群组信息（群聊需要）；其它类型走插件展示贡献
      const privateChatFriendIds: string[] = []
      const groupIds: string[] = []

      paginatedConversations.forEach((conv: any) => {
        if (isP2PChatType(conv.type)) { // 两人会话
          const parts = conv.conversationId.split('_')
          if (parts.length >= 3) {
            const userId1 = parts[1]
            const userId2 = parts[2]
            if (userId1 === userId) {
              privateChatFriendIds.push(userId2)
            }
            else if (userId2 === userId) {
              privateChatFriendIds.push(userId1)
            }
          }
        }
        else if (conv.type === ChatType.GROUP) { // 群聊
          // conversationId格式: group_${groupId}
          const parts = conv.conversationId.split('_')
          if (parts.length >= 2 && parts[0] === 'group') {
            groupIds.push(parts.slice(1).join('_')) // 支持groupId中包含下划线的情况
          }
        }
      })

      const friendRelations = await dBServiceFriend.getFriendDetails({ userId, friendIds: privateChatFriendIds })

      // 构建好友详细信息映射
      const friendDetailsMap = new Map<string, any>()
      if (friendRelations.length > 0) {
        // 收集需要查询的用户ID
        const userIds = new Set<string>()
        friendRelations.forEach((relation: any) => {
          if (relation.sendUserId === userId) {
            userIds.add(relation.revUserId)
          } else {
            userIds.add(relation.sendUserId)
          }
        })

        // 调用用户服务获取用户信息
        const userInfos = await dBServiceUser.getUsersBasicInfo({ userIds: Array.from(userIds) })

        // 构建用户映射
        const userMap = new Map<string, any>()
        userInfos.forEach((user: any) => {
          userMap.set(user.userId, user)
        })

        // 构建好友关系映射
        const friendRelationMap = new Map<string, any>()
        friendRelations.forEach((relation: any) => {
          if (relation.sendUserId === userId) {
            friendRelationMap.set(relation.revUserId, relation)
          } else {
            friendRelationMap.set(relation.sendUserId, relation)
          }
        })

        // 构建完整的返回值
        for (const friendId of privateChatFriendIds) {
          const userInfo = userMap.get(friendId)
          const friendRelation = friendRelationMap.get(friendId)

          if (userInfo && friendRelation) {
            // 确定备注信息
            const notice = friendRelation.sendUserId === userId
              ? friendRelation.revUserNotice || ''
              : friendRelation.sendUserNotice || ''

            friendDetailsMap.set(friendId, {
              userId: userInfo.userId,
              nickName: userInfo.nickName || '',
              avatar: userInfo.avatar || '',
              abstract: userInfo.abstract || '',
              email: userInfo.email || '',
              notice,
              friendAt: friendRelation.createdAt,
            })
          }
        }
      }
      const groupDetails = await dbServiceGroup.getGroupsByIds(groupIds)
      const groupDetailsMap = new Map()
      groupDetails.forEach((group: any) => {
        groupDetailsMap.set(group.groupId, group)
      })

      const circleIds = paginatedConversations
        .filter((conv: any) => conv.type === ChatType.CIRCLE)
        .map((conv: any) => parseCircleId(conv.conversationId))
        .filter((id: string | null): id is string => !!id)
      const circleDetails = await dbServiceCircle.getCirclesByIds(circleIds)
      const circleDetailsMap = new Map(circleDetails.map(circle => [circle.circleId, circle]))

      // 7. 业务逻辑处理：数据聚合、未读消息计算等
      const list = paginatedConversations.map((conv: any): IConversationInfoRes => {
        // 业务逻辑：计算未读消息数量
        const unreadCount = Math.max(0, (conv.maxSeq || 0) - (conv.userReadSeq || 0))

        // 业务逻辑：获取会话显示信息
        let avatar = ''
        let nickName = ''
        let notice = ''

        if (isP2PChatType(conv.type)) { // 两人会话：从好友信息获取显示数据
          const parts = conv.conversationId.split('_')
          if (parts.length >= 3) {
            const userId1 = parts[1]
            const userId2 = parts[2]
            const friendId = (userId1 === userId) ? userId2 : userId1

            const friendDetail = friendDetailsMap.get(friendId)
            if (friendDetail) {
              avatar = friendDetail?.avatar || ''
              nickName = friendDetail?.nickName || ''
              notice = friendDetail.notice || ''
            }
          }
        }
        else if (conv.type === ChatType.GROUP) { // 群聊：从群组信息获取显示数据
          const parts = conv.conversationId.split('_')
          if (parts.length >= 2 && parts[0] === 'group') {
            const groupId = parts.slice(1).join('_') // 支持groupId中包含下划线的情况
            const groupDetail = groupDetailsMap.get(groupId)
            if (groupDetail) {
              avatar = groupDetail.avatar || ''
              nickName = groupDetail.title || ''
              notice = groupDetail.notice || ''
            }
          }
        }
        else if (conv.type === ChatType.CIRCLE) { // 圈子：从圈子资料获取显示数据
          const circleId = parseCircleId(conv.conversationId)
          const circle = circleId ? circleDetailsMap.get(circleId) : undefined
          if (circle) {
            avatar = circle.avatar || ''
            nickName = circle.name || '圈子'
          }
        }

        return {
          conversationId: conv.conversationId,
          avatar,
          nickName,
          msgPreview: conv.lastMessage || '',
          updatedAt: conv.updatedAt, // 原始时间戳（秒级），前端负责格式化
          isTop: conv.isPinned === 1,
          chatType: conv.type || 1,
          notice,
          version: conv.version || 0,
          unreadCount,
          isMuted: conv.isMuted === 1,
          hasMention: (conv.atSeq || 0) > (conv.userReadSeq || 0),
        }
      })

      return {
        count: mergedConversations.length, // 返回排序后的总数
        list,
      }
    }
    catch (error) {
      logger.error({ text: '获取聚合后的最近聊天列表失败', data: { error: (error as Error)?.message } })
      throw error
    }
  }

  /**
   * 更新会话的最后消息
   */
  async updateLastMessage(conversationId: string, lastMessage: string, maxSeq?: number): Promise<void> {
    // 业务规则：消息不能为空
    if (!lastMessage?.trim()) {
      throw new Error('消息内容不能为空')
    }

    // 调用服务层
    await dBServiceChatConversation.updateLastMessage({ conversationId, lastMessage, maxSeq })
  }

  /**
   * 获取单个会话信息（包含用户设置和会话元数据）
   */
  async getConversationInfo(header: ICommonHeader, params: any): Promise<IConversationItem | null> {
    try {
    const { userId } = header
    const { conversationId } = params

    // 1. 获取用户会话设置
    const userConversationResult = await dbServiceChatUserConversation.getConversationInfo({ header, params })
    const userConversation = userConversationResult.conversationInfo
    if (!userConversation) {
      return null
    }

    // 2. 获取会话元数据
    const conversationMetas = await dBServiceChatConversation.getConversationsByIds({ conversationIds: [conversationId] })
    if (conversationMetas.length === 0) {
      return null
    }
    const meta = conversationMetas[0]

    // 3. 获取头像和昵称信息
    let avatar = ''
    let nickName = ''
    let notice = ''

    if (isP2PChatType(meta.type)) { // 两人会话：从好友信息获取显示数据
      const parts = conversationId.split('_')
      if (parts.length >= 3) {
        const userId1 = parts[1]
        const userId2 = parts[2]
        const friendId = (userId1 === userId) ? userId2 : userId1

        const friendRelations = await dBServiceFriend.getFriendDetails({ userId, friendIds: [friendId] })

        // 构建好友详细信息
        let friendDetail = null
        if (friendRelations.length > 0) {
          // 从好友关系中提取用户ID
          const userIds = new Set<string>()
          friendRelations.forEach((relation: any) => {
            if (relation.sendUserId === userId) {
              userIds.add(relation.revUserId)
            } else {
              userIds.add(relation.sendUserId)
            }
          })

          // 调用用户服务获取用户信息
          const userInfos = await dBServiceUser.getUsersBasicInfo({ userIds: Array.from(userIds) })

          // 构建用户映射
          const userMap = new Map<string, any>()
          userInfos.forEach((user: any) => {
            userMap.set(user.userId, user)
          })

          // 构建好友关系映射
          const friendRelationMap = new Map<string, any>()
          friendRelations.forEach((relation: any) => {
            if (relation.sendUserId === userId) {
              friendRelationMap.set(relation.revUserId, relation)
            } else {
              friendRelationMap.set(relation.sendUserId, relation)
            }
          })

          const userInfo = userMap.get(friendId)
          const friendRelation = friendRelationMap.get(friendId)

          if (userInfo && friendRelation) {
            // 确定备注信息
            const notice = friendRelation.sendUserId === userId
              ? friendRelation.revUserNotice || ''
              : friendRelation.sendUserNotice || ''

            friendDetail = {
              userId: userInfo.userId,
              nickName: userInfo.nickName || '',
              avatar: userInfo.avatar || '',
              abstract: userInfo.abstract || '',
              email: userInfo.email || '',
              notice,
              friendAt: friendRelation.createdAt,
            }
          }
        }

        if (friendDetail) {
          avatar = friendDetail?.avatar || ''
          nickName = friendDetail?.nickName || ''
          notice = friendDetail.notice || ''
        }
      }
    }
    else if (meta.type === ChatType.GROUP) { // 群聊：从群组信息获取显示数据
      const parts = conversationId.split('_')
      if (parts.length >= 2 && parts[0] === 'group') {
        const groupId = parts.slice(1).join('_') // 支持groupId中包含下划线的情况
        const groupDetails = await dbServiceGroup.getGroupsByIds([groupId])
        if (groupDetails.length > 0) {
          const groupDetail = groupDetails[0]
          avatar = groupDetail.avatar || ''
          nickName = groupDetail.title || ''
          notice = groupDetail.notice || ''
        }
      }
    }
    else if (meta.type === ChatType.CIRCLE) {
      const circleId = parseCircleId(conversationId)
      const circle = circleId ? (await dbServiceCircle.getCirclesByIds([circleId]))[0] : undefined
      if (circle) {
        avatar = circle.avatar || ''
        nickName = circle.name || '圈子'
      }
    }

    // 4. 计算未读数并合并数据
    const unreadCount = Math.max(0, (meta.maxSeq || 0) - (userConversation.userReadSeq || 0))

    const mergedConversation: IConversationItem = {
      conversationId: userConversation.conversationId,
      avatar,
      nickName,
      msgPreview: meta.lastMessage || '',
      updatedAt: meta.updatedAt || 0,
      isTop: userConversation.isPinned === 1,
      chatType: meta.type || 1,
      notice,
      version: userConversation.version || 0,
      maxSeq: meta.maxSeq || 0,
      unreadCount, // 使用计算出的未读数
      isMuted: userConversation.isMuted === 1,
      hasMention: (userConversation.atSeq || 0) > (userConversation.userReadSeq || 0),
    }

    return mergedConversation
    }
    catch (error) {
      logger.error({ text: '获取单个会话信息失败', data: { error: (error as Error)?.message } })
      throw error
    }
  }

  /**
   * 标记会话已读。
   * 以主进程本地库 conversation_metas.maxSeq 为唯一权威游标：先同步服务端成功，
   * 再提交本地 user_read_seq（只增不减）；游标无变化时直接返回，不产生多余通知。
   */
  async markConversationRead(userId: string, conversationId: string): Promise<{ success: boolean, changed: boolean }> {
    if (!conversationId)
      return { success: false, changed: false }

    const meta = (await dBServiceChatConversation.getConversationsByIds({ conversationIds: [conversationId] }))[0]
    const maxSeq = meta?.maxSeq || 0
    if (maxSeq <= 0)
      return { success: true, changed: false }

    const userConversationResult = await dbServiceChatUserConversation.getConversationInfo({
      header: { userId } as ICommonHeader,
      params: { conversationId },
    })
    const currentReadSeq = userConversationResult.conversationInfo?.userReadSeq || 0
    if (maxSeq <= currentReadSeq)
      return { success: true, changed: false }

    await updateReadSeqApi({ conversationId, readSeq: maxSeq })
    await dbServiceChatUserConversation.updateReadSeq({ userId, conversationId, readSeq: maxSeq })
    logger.info({ text: '已读游标已同步', data: { userId, conversationId, readSeq: maxSeq } })
    return { success: true, changed: true }
  }

  /**
   * 从服务端同步会话数据
   */
  async syncConversationsFromServer(conversationIds: string[]) {
    for (const conversationId of conversationIds) {
      await this.syncConversationsByVersionRange(conversationId, 0, Number.MAX_SAFE_INTEGER)
    }
  }

  /**
   * 通过版本区间从服务端同步会话数据
   * 直接使用WS推送的版本范围，不查询本地数据
   */
  async syncConversationsByVersionRange(conversationId: string, minVersion: number, maxVersion: number) {
    try {
      // 直接使用WS推送的版本范围
      // 如果需要同步特定版本范围的数据，这里可以根据版本号来获取

      // 调用现有的getConversationsListByIdsApi获取会话数据
      const response = await getConversationsListByIdsApi({
        conversationIds: [conversationId],
      })

      if (response.result?.conversations && response.result.conversations.length > 0) {
        const conversationData = response.result.conversations[0]

        // 更新本地数据库
        await dBServiceChatConversation.upsert(conversationData)

        logger.info({ text: '会话同步成功', data: { conversationId, minVersion, maxVersion } })
      }
      else {
        logger.warn({ text: '会话未找到', data: { conversationId, minVersion, maxVersion } })
      }
    }
    catch (error) {
      logger.error({ text: '通过版本区间同步会话失败', data: { conversationId, minVersion, maxVersion, error: (error as Error)?.message } })
    }
  }

}

// 导出单例实例
export default new ConversationBusiness()
