<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<template>
  <div class="list-content">
    <template v-if="humanFriends.length > 0">
      <div class="section-title">
        联系人
      </div>
      <ListItem
        v-for="friend in humanFriends"
        :key="friend.userId"
        :avatar="friend.avatar"
        :name="friend.nickName"
        fallback-name="未知用户"
        :status="friend.notice || '暂无备注'"
        :active="selectedId === friend.userId"
        @select="$emit('select', friend.userId)"
      />
    </template>
    <div v-else class="empty-state">
      <div class="empty-text">
        暂无好友
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { useFriendStore } from 'renderModule/windows/app/pinia/friend/friend'
import { computed } from 'vue'
import ListItem from '../components/listItem/index.vue'

export default {
  name: 'FriendList',
  components: {
    ListItem,
  },
  props: {
    selectedId: {
      type: String,
      default: '',
    },
  },
  emits: ['select'],
  setup() {
    const friendStore = useFriendStore()

    // 好友 tab 只放人类账号，非人类账号统一进「机器人」tab
    return {
      humanFriends: computed(() => friendStore.getHumanFriends),
    }
  },
}
</script>

<style lang="less" scoped>
.list-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.1);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: rgba(0, 0, 0, 0.2);
  }
}

.section-title {
  padding: 0 16px;
  font-size: 12px;
  color: #B2BEC3;
  margin: 12px 0 4px;
  font-weight: 500;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #B2BEC3;
}

.empty-text {
  font-size: 14px;
}
</style>
