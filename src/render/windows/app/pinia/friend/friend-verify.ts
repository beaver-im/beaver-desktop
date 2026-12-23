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

import type { IValidInfo } from 'commonModule/type/ajax/friend'
import { defineStore } from 'pinia'
import Logger from 'renderModule/utils/logger'
import { getValidListApi } from 'renderModule/api/friend'
import { useContactStore } from '../contact/contact'

const logger = new Logger('FriendVerifyStore')
/**
 * @description: 好友信息管理
 */
export const useFriendVerifyStore = defineStore('friendVerifyStore', {
  state: (): {
    friendVerifyList: IValidInfo[]
  } => ({
    /**
     * @description: 好友验证列表
     */
    friendVerifyList: [],
  }),

  getters: {
    // 获取验证列表. user基础信息从contact 获取

    /**
     * @description: 获取增强后的验证列表（包含联系人信息）
     */
    getVerifyList: (state) => {
      const contactStore = useContactStore()

      return state.friendVerifyList.map((item) => {
        // 从contactStore获取最新的联系人信息
        const contactInfo = contactStore.getContact(item.userId)
        if (contactInfo) {
          // 返回增强后的验证信息
          return {
            ...item,
            nickName: contactInfo.nickName || item.nickName,
            avatar: contactInfo.avatar || item.avatar,
          }
        }
        return item
      })
    },
  },

  actions: {

    async init() {
      const res = await getValidListApi({
        page: 1,
        limit: 1000,
      })
      this.friendVerifyList = res?.result?.list || []
    },

    /**
     * @description: 根据用户ID列表更新好友验证数据
     */
    async updateVerifiesByUserIds(updatedVerifies: Array<{ verifyId: string, version: number }>) {
      if (updatedVerifies.length === 0) {
        return
      }

      try {
        await this.init()
        return this.friendVerifyList
      }
      catch (error) {
        logger.error({ text: '根据用户ID列表更新好友验证信息失败', data: { error: (error as Error)?.message } })
        throw error
      }
    },
  },
})
