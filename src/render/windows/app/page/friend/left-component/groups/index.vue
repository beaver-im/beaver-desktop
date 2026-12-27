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
    <div class="section-title">
      我的群聊
    </div>
    <ListItem
      v-for="group in groupList"
      :key="group.conversationId"
      :avatar="group.avatar"
      :name="group.title"
      fallback-name="未命名群聊"
      :active="selectedId === group.conversationId"
      @select="$emit('select', group.conversationId)"
    />
  </div>
</template>

<script lang="ts">
import { useGroupStore } from 'renderModule/windows/app/pinia/group/group'
import { computed } from 'vue'
import ListItem from '../components/listItem/index.vue'

export default {
  name: 'GroupList',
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
    const groupStore = useGroupStore()

    return {
      groupList: computed(() => groupStore.getGroupList),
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
</style>
