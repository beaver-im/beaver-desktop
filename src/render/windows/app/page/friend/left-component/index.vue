<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: MIT
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<template>
  <div class="friend-list-sidebar">
    <!-- 搜索和添加按钮区域 -->
    <div class="list-header">
      <div class="search-container">
        <GlobalSearch placeholder="搜索好友、群聊、机器人" />
      </div>

      <Dropdown
        :items="POPUP_MENU_CONFIG"
        placement="bottom-end"
        @command="handlePopupCommand"
      >
        <div class="add-button" tabindex="0">
          <img src="renderModule/assets/images/friend/add.svg" alt="添加">
        </div>
      </Dropdown>
    </div>

    <!-- 通知入口 -->
    <div class="notification-entries">
      <div
        v-for="item in notificationList"
        :key="item.key"
        class="notification-entry"
        @click="handleNotificationClick(item.key)"
      >
        <span class="entry-name">{{ item.text }}</span>
        <span class="entry-right">
          <span v-if="badgeCount(item) > 0" class="badge">{{ badgeCount(item) }}</span>
          <span class="entry-arrow">
            <img width="16" height="16" src="../../../../../assets/images/friend/entry-arrow.svg" alt="展开">
          </span>
        </span>
      </div>
    </div>

    <!-- 选项卡 -->
    <div class="tabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: currentTab === tab.key }"
        @click="handleTabChange(tab.key)"
      >
        {{ tab.name }}
      </div>
    </div>

    <!-- 列表内容区域：三个 tab 各自一个业务目录，按当前 tab 切换 -->
    <FriendList
      v-show="currentTab === 'friends'"
      :selected-id="selectedId"
      @select="handleItemClick"
    />
    <GroupList
      v-show="currentTab === 'groups'"
      :selected-id="selectedId"
      @select="handleItemClick"
    />
    <BotList
      v-show="currentTab === 'bots'"
      :selected-id="selectedId"
      @select="handleItemClick"
    />
  </div>
</template>

<script lang="ts">
import { useNotificationStore } from 'renderModule/windows/app/pinia/notification/notification'
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { computed, ref } from 'vue'
import Logger from 'renderModule/utils/logger'
import Dropdown from '@beaver-im/beaver-ui/dropdown/index.vue'
import GlobalSearch from 'renderModule/windows/app/components/business/search/index.vue'
import addFriendIcon from 'renderModule/assets/images/friend/user-plus.svg'
import createGroupIcon from 'renderModule/assets/images/friend/users.svg'
import BotList from './bots/index.vue'
import FriendList from './friends/index.vue'
import GroupList from './groups/index.vue'

const logger = new Logger('FriendLeft')

export default {
  name: 'FriendLeft',
  components: {
    FriendList,
    GroupList,
    BotList,
    Dropdown,
    GlobalSearch,
  },
  setup() {
    const friendViewStore = useFriendViewStore()
    const notificationStore = useNotificationStore()

    // 选项卡配置：tab 层是稳定的三个大类，新类型一律并进「机器人」列表靠行内标签区分，tab 不再增加
    const tabs = ref([
      { key: 'friends', name: '好友' },
      { key: 'groups', name: '群聊' },
      { key: 'bots', name: '机器人' },
    ])

    // 添加菜单配置（Dropdown 数据驱动：command 为点击指令，label 为显示文案）
    const POPUP_MENU_CONFIG = ref([
      {
        command: 'add-friend',
        label: '加好友/群',
        icon: addFriendIcon,
      },
      {
        command: 'create-group',
        label: '创建群聊',
        icon: createGroupIcon,
      },
    ])

    // 通知入口只管好友申请与群申请；朋友圈互动由左侧「朋友圈」入口自己的 moment 未读承载
    const notificationList = ref([{
      key: 'notification',
      text: '通知',
      badgeCategories: ['social', 'group'],
    }])

    // 当前选中的项目ID - 从 friend view store 获取
    const selectedId = computed(() => friendViewStore.selectedId || '')

    // 当前标签页 - 从 friend view store 获取
    const currentTab = computed(() => friendViewStore.currentTab)

    const handleTabChange = (tab: string) => {
      friendViewStore.setCurrentTab(tab)
    }

    const handleNotificationClick = async (value: string) => {
      // 点击通知入口：跳转到通知页面，并标记该分类为已读
      // 这符合用户习惯：点击查看通知后，红点消失
      const notificationItem = notificationList.value.find(item => item.key === value)
      if (notificationItem && notificationItem.badgeCategories) {
        // 标记相关分类为已读（调用后端API）
        for (const category of notificationItem.badgeCategories) {
          await notificationStore.markCategoryAsViewed(category)
        }
      }

      friendViewStore.setSelectedConversationWithType('', 'notification')
      // 每次点击通知入口都重新拉取最新通知列表（已停留在通知页时也能刷新）
      friendViewStore.bumpNotificationRefreshKey()
    }
    // 处理添加菜单指令（Dropdown 的 command 事件）
    const handlePopupCommand = async (command: string | number) => {
      if (command === 'add-friend') {
        try {
          // 打开独立的搜索窗口
          await electron.window.openWindow('search')
        }
        catch (error) {
          logger.error({ text: '处理添加菜单指令失败', data: { error } })
        }
      }
      else if (command === 'create-group') {
        // 显示创建群聊弹窗
        friendViewStore.showDialog('create-group')
      }
    }

    // 处理项目点击：三个 tab 分别对应群聊 / 好友 / 机器人的详情类型
    const handleItemClick = (id: string) => {
      const type = currentTab.value === 'groups' ? 'group' : currentTab.value === 'bots' ? 'bot' : 'friend'
      friendViewStore.setSelectedConversationWithType(id, type)
    }

    const badgeCount = (item: any) => {
      if (item.badgeCategories && Array.isArray(item.badgeCategories)) {
        return item.badgeCategories.reduce((sum: number, cat: string) => sum + notificationStore.getCategoryUnread(cat), 0)
      }
      if (item.badgeCategory) {
        return notificationStore.getCategoryUnread(item.badgeCategory)
      }
      return 0
    }

    return {
      currentTab,
      tabs,
      selectedId,
      notificationList,
      handleTabChange,
      handleItemClick,
      handleNotificationClick,
      badgeCount,
      friendViewStore,
      POPUP_MENU_CONFIG,
      handlePopupCommand,
    }
  },
}
</script>

<style lang="less" scoped>
.friend-list-sidebar {
  width: 280px;
  border-right: 1px solid #EBEEF5;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  height: 100%;
}

.list-header {
  height: 64px;
  border-bottom: 1px solid #EBEEF5;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  z-index: 10;
}

.search-container {
  position: relative;
  flex: 1;
  min-width: 0;
}

.add-button {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #F9FAFB;
  border: 1px solid #EBEEF5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #636E72;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.add-button:hover {
  color: #FF7D45;
  border-color: #FF7D45;
  background: rgba(255, 125, 69, 0.05);
}

.add-button img {
  width: 16px;
  height: 16px;
}

.notification-entries {
  background-color: #FFFFFF;
  border-bottom: 1px solid #EBEEF5;
}

.notification-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  border-bottom: 1px solid #F5F5F5;

  &:hover {
    background-color: #F9FAFB;
  }

  &:last-child {
    border-bottom: none;
  }
}

.entry-right {
  display: flex;
  align-items: center;
  gap: 8px;

  .badge {
    min-width: 18px;
    padding: 0 6px;
    height: 18px;
    border-radius: 9px;
    background: #FF5252;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 4px rgba(255, 82, 82, 0.15);
  }
}

.entry-name {
  font-size: 14px;
  font-weight: 500;
  color: #2D3436;
}

.entry-arrow {
  color: #B2BEC3;
  transition: transform 0.2s;
  display: flex;
  align-items: center;

  .notification-entry:hover & {
    transform: translateX(2px);
    color: #FF7D45;
  }
}

.tabs {
  display: flex;
  background-color: #FFFFFF;
  border-bottom: 1px solid #EBEEF5;
}

.tab {
  flex: 1;
  padding: 14px 0;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #636E72;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;

  &.active {
    color: #FF7D45;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background-color: #FF7D45;
    }
  }
}

</style>
