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

import { defineStore } from 'pinia'

/**
 * @description: 好友视图状态管理
 */
export const useFriendViewStore = defineStore('useFriendViewStore', {
  state: () => ({
    /**
     * @description: 当前选中的项目ID
     */
    selectedId: null as string | null,
    /**
     * @description: 当前选中的类型（friend / group / bot / notification）
     */
    selectedType: null as 'friend' | 'group' | 'bot' | 'notification' | null,
    /**
     * @description: 当前选中的标签页（friends / groups / bots）
     */
    currentTab: 'friends' as string,
    /**
     * @description: 当前显示的弹窗类型
     */
    currentDialog: null as string | null,
    /**
     * @description: 通知入口点击计数，用于每次点击都重新拉取最新通知列表
     */
    notificationRefreshKey: 0,
  }),

  actions: {
    /**
     * @description: 设置当前选中的项目（包含类型）
     */
    setSelectedConversationWithType(id: string, type: 'friend' | 'group' | 'bot' | 'notification') {
      this.selectedId = id
      this.selectedType = type
    },

    /**
     * @description: 设置当前标签页
     */
    setCurrentTab(tab: string) {
      this.currentTab = tab
    },

    /**
     * @description: 显示/隐藏弹窗
     */
    showDialog(dialogType: string | null) {
      this.currentDialog = dialogType
    },

    /**
     * @description: 通知入口被点击，通知页据此重新拉取最新列表
     */
    bumpNotificationRefreshKey() {
      this.notificationRefreshKey++
    },
  },
})
