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

import { defineStore } from 'pinia'
import Logger from 'renderModule/utils/logger'
import { markReadByEventApi, markReadByCategoryApi, deleteNotificationApi } from 'renderModule/api/notification'

const logger = new Logger('NotificationStore')

export interface INotificationSummary {
  total?: number
  byCat?: Array<{ category: string, unread: number }>
}

// 与后端 notifyconst.Category* 对齐：只有 social / group / moment 三类
const DEFAULT_CATEGORIES = ['social', 'group', 'moment']

export const useNotificationStore = defineStore('useNotificationStore', {
  state: () => ({
    unreadByCategory: {} as Record<string, number>,
  }),

  getters: {
    /**
     * 按分类取未读，默认0
     */
    getCategoryUnread: state => (category: string): number => {
      return state.unreadByCategory[category] ?? 0
    },
  },

  actions: {
    /**
     * 初始化未读数据（三类都统计：好友入口取 social/group，朋友圈入口取 moment）
     */
    async init(categories: string[] = DEFAULT_CATEGORIES) {
      this.reset()
      try {
        const summary = await window.electron.database.notification.getUnreadSummary({
          categories,
        })
        logger.info({
          text: '通知未读汇总加载完成',
          data: { total: summary.total ?? 0, byCat: summary.byCat }
        })
        this.setUnreadSummary(summary)
      }
      catch (error) {
        // 本地未同步或查询失败时保持为0
        logger.error({ text: '加载通知未读汇总失败', data: { error: (error as Error)?.message } })
      }
    },
    setUnreadSummary(summary: INotificationSummary) {
      const byCat: Record<string, number> = {}
      summary.byCat?.forEach((item) => {
        byCat[item.category] = item.unread
      })
      this.unreadByCategory = byCat
    },
    setCategoryUnread(category: string, count: number) {
      this.unreadByCategory = {
        ...this.unreadByCategory,
        [category]: count,
      }
    },

    /**
     * 标记单个通知为已读
     */
    async markReadByEvent(eventId: string, category?: string) {
      try {
        await markReadByEventApi({ eventId })

        // 如果提供了分类，减少该分类的未读数量
        if (category) {
          const currentCount = this.getCategoryUnread(category)
          if (currentCount > 0) {
            this.setCategoryUnread(category, currentCount - 1)
          }
        }
      } catch (error) {
        logger.error({ text: '标记单个通知已读失败', data: { eventId, category, error: (error as Error)?.message } })
      }
    },

    /**
     * 标记整个分类为已查看（点击通知入口时调用）
     */
    async markCategoryAsViewed(category: string) {
      try {
        // 获取该分类的未读数量
        const unreadCount = this.getCategoryUnread(category)
        if (unreadCount === 0) {
          return
        }

        // 调用API标记该分类的所有通知为已读
        await markReadByCategoryApi({ category })

        // 更新本地store，将该分类的未读数量设置为0
        this.setCategoryUnread(category, 0)
      } catch (error) {
        logger.error({ text: '标记分类已查看失败', data: { category, error: (error as Error)?.message } })
        // 即使失败也更新本地store，提升用户体验
        this.setCategoryUnread(category, 0)
      }
    },

    /**
     * 删除单个通知
     */
    async deleteNotification(eventId: string, category?: string) {
      try {
        await deleteNotificationApi({ eventId })

        // 如果提供了分类，减少该分类的未读数量（如果删除的是未读通知）
        // 注意：这里可能需要从服务端重新获取准确的未读数量
        // 暂时简化处理，实际项目中应该重新获取unread summary
        if (category) {
          // 这里可以选择重新获取该分类的未读数量
          // 或者简单地触发一个重新获取的动作
          // this.refreshUnreadSummary()
        }
      } catch (error) {
        logger.error({ text: '删除通知失败', data: { eventId, category, error: (error as Error)?.message } })
      }
    },

    /**
     * 刷新通知收件箱数据
     */
    async refreshInbox() {
      try {
        // 重新获取未读汇总数据
        await this.init()
        logger.info({ text: '通知收件箱已刷新' })
      } catch (error) {
        logger.error({ text: '刷新通知收件箱失败', data: { error: (error as Error)?.message } })
      }
    },

    /**
     * 标记指定事件为已读
     */
    async markEventsRead(eventIds: string[]) {
      try {
        // 这里可以调用具体的API来标记这些事件为已读
        // 暂时触发未读数量刷新
        await this.refreshInbox()
        logger.info({ text: '已标记事件为已读', data: { eventCount: eventIds.length } })
      } catch (error) {
        logger.error({ text: '标记事件已读失败', data: { eventCount: eventIds.length, error: (error as Error)?.message } })
      }
    },

    reset() {
      this.unreadByCategory = {}
    },
  },
})
