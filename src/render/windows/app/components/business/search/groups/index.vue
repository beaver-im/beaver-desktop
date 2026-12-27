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
  <div v-if="items.length > 0" class="result-group">
    <div class="group-label">
      群聊
    </div>
    <ResultItem
      v-for="item in items"
      :key="item.key"
      :avatar="item.avatar"
      :name="item.name"
      :sub-text="item.subText"
      :chat-type="item.chatType"
      :active="item.key === activeKey"
      @select="$emit('select', item)"
      @mouseenter="$emit('hover', item)"
    />
  </div>
</template>

<script lang="ts">
import type { ISearchResultItem } from 'commonModule/type/view/search'
import { useGroupStore } from 'renderModule/windows/app/pinia/group/group'
import { computed, defineComponent, watch } from 'vue'
import ResultItem from '../components/resultItem/index.vue'

const MAX_ITEMS = 6

export default defineComponent({
  name: 'GroupResults',
  components: {
    ResultItem,
  },
  props: {
    keyword: {
      type: String,
      default: '',
    },
    activeKey: {
      type: String,
      default: '',
    },
  },
  emits: ['update:items', 'select', 'hover'],
  setup(props, { emit }) {
    const groupStore = useGroupStore()

    // 群聊只命中群名称
    const items = computed<ISearchResultItem[]>(() => {
      const keyword = props.keyword.trim().toLowerCase()
      if (!keyword) {
        return []
      }
      return groupStore.getGroupList
        .filter(group => group.title?.toLowerCase().includes(keyword))
        .slice(0, MAX_ITEMS)
        .map(group => ({
          key: `group_${group.conversationId}`,
          kind: 'group' as const,
          name: group.title,
          avatar: group.avatar,
          subText: '',
          targetId: group.conversationId,
        }))
    })

    watch(items, value => emit('update:items', value), { immediate: true })

    return {
      items,
    }
  },
})
</script>

<style lang="less" scoped>
.group-label {
  padding: 8px 14px 4px;
  font-size: 12px;
  font-weight: 500;
  color: #B2BEC3;
}
</style>
