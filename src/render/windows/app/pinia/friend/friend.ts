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
 *
 * beaver-desktop-header-v2
 */

import type { IFriendInfo } from 'commonModule/type/ajax/friend'
import { isHumanUser, isNonHumanUser } from 'commonModule/utils/user/userType'
import { defineStore } from 'pinia'
import Logger from 'renderModule/utils/logger'
import { getFriendInfoApi } from 'renderModule/api/friend'
import { useContactStore } from '../contact/contact'

import { useUserStore } from '../user/user'

const logger = new Logger('FriendStore')

/**
 * @description: 好友信息管理
 */
export const useFriendStore = defineStore('friendStore', {
  state: (): {
    friendList: IFriendInfo[]
  } => ({
    /**
     * @description: 好友列表
     */
    friendList: [],
  }),

  getters: {
    getFriendList(): IFriendInfo[] {
      return this.friendList.map((friend) => {
        const contactStore = useContactStore()
        const contactInfo = contactStore.getContact(friend.userId)
        if (contactInfo) {
          return {
            ...friend,
            nickName: contactInfo.nickName || friend.nickName,
            avatar: contactInfo.avatar || friend.avatar,
            // 账号类型也以联系人缓存为准：好友关系刚建立时本地 users 表可能还没
            // 这条记录，getFriendsList 只能按 1 兜底；等 users 落库后必须在这里
            // 纠正，否则机器人会一直留在「好友」tab，进不了「机器人」tab。
            userType: contactInfo.userType ?? friend.userType,
          }
        }

        return friend
      })
    },

    /**
     * @description: 人类好友（好友 tab 用，非人类账号不进这里）
     */
    getHumanFriends(): IFriendInfo[] {
      return this.getFriendList.filter(friend => isHumanUser(friend.userType))
    },

    /**
     * @description: 非人类账号好友（「机器人」tab 用，含机器人 / 数字伙伴）
     */
    getNonHumanFriends(): IFriendInfo[] {
      return this.getFriendList.filter(friend => isNonHumanUser(friend.userType))
    },

    /**
     * @description: 根据用户ID获取好友信息（包含联系人信息）
     * @param {string} userId - 用户ID
     * @returns {IFriendInfo | undefined} 返回好友信息
     */
    getFriendByUserId: (state) => {
      return (userId: string): IFriendInfo | undefined => {
        const friend = state.friendList.find(friend => friend.userId === userId)
        if (friend) {
          // 从contactStore获取最新的联系人信息
          const contactStore = useContactStore()
          const contactInfo = contactStore.getContact(userId)
          if (contactInfo) {
            // 返回增强后的好友信息
            return {
              ...friend,
              nickName: contactInfo.nickName || friend.nickName,
              avatar: contactInfo.avatar || friend.avatar,
            }
          }
        }
        return friend
      }
    },

    /**
     * @description: 根据会话ID获取好友信息（包含联系人信息）
     * @param {string} conversationId - 会话ID
     * @returns {IFriendInfo | undefined} 返回好友信息
     */
    getFriendByConversationId: (state) => {
      return (conversationId: string): IFriendInfo | undefined => {
        const friend = state.friendList.find(friend => friend.conversationId === conversationId)
        if (!friend) {
          logger.warn({ text: '好友信息未找到', data: { conversationId } })
          return undefined
        }

        // 从contactStore获取最新的联系人信息
        const contactStore = useContactStore()
        const contactInfo = contactStore.getContact(friend.userId)
        if (contactInfo) {
          // 返回增强后的好友信息
          return {
            ...friend,
            nickName: contactInfo.nickName || friend.nickName,
            avatar: contactInfo.avatar || friend.avatar,
          }
        }

        return friend
      }
    },

    /**
     * @description: 根据会话ID获取对方的用户ID (仅限私聊)
     * @param {string} conversationId - 会话ID
     * @returns {string} 返回对方的用户ID
     */
    getUserIdByConversationId: () => {
      return (conversationId: string): string => {
        if (!conversationId || !conversationId.startsWith('private_')) {
          return ''
        }

        // 从 conversationId (private_uid1_uid2) 中解析出对方 ID
        const parts = conversationId.split('_')
        if (parts.length >= 3) {
          const userId1 = parts[1]
          const userId2 = parts[2]

          const userStore = useUserStore()
          const currentUserId = userStore.getUserId

          if (currentUserId) {
            return userId1 === currentUserId ? userId2 : userId1
          }

          return ''
        }
        return ''
      }
    },
  },

  actions: {
    reset() {
      this.friendList = []
    },
    async updateFriendInfo(friendId: string) {
      const res = await getFriendInfoApi({ friendId })
      if (res.code === 0) {
        const friendInfo = res.result
        if (!friendInfo) {
          return
        }

        const index = this.friendList.findIndex(
          item => item.userId === friendId,
        )

        if (index !== -1) {
          this.friendList[index] = friendInfo
        }
        else {
          this.friendList.push(friendInfo)
        }

        return friendInfo
      }
    },

    async init() {
      const res = await electron.database.friend.getFriendsList({
        page: 1,
        limit: 1000,
      })
      this.friendList = res.list || []
    },

    /**
     * @description: 根据用户ID列表更新好友数据
     */
    async updateFriendsByUserIds(updatedFriends: Array<{ friendId: string, version: number }>) {
      if (updatedFriends.length === 0) {
        return
      }

      try {
        // 提取用户ID列表
        const friendIds = updatedFriends.map(f => f.friendId)
        // 使用好友关系ID列表查询获取最新的好友数据
        const result = await electron.database.friend.getFriendsByIds({
          friendIds,
        })

        // 更新friend store
        for (const friend of result.list) {
          const index = this.friendList.findIndex(f => f.userId === friend.userId)
          if (index !== -1) {
            this.friendList[index] = friend
          }
          else {
            this.friendList.push(friend)
          }
        }

        return result.list
      }
      catch (error) {
        logger.error({ text: '根据用户ID列表更新好友信息失败', data: { error: (error as Error)?.message } })
        throw error
      }
    },
  },
})
