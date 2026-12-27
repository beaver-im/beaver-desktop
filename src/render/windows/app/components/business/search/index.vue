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
  <div ref="searchRef" class="global-search">
    <div class="search-field" :class="{ active: panelVisible }">
      <img class="search-field-icon" src="renderModule/assets/images/friend/search.svg" alt="搜索">
      <input
        ref="inputRef"
        v-model="keyword"
        type="text"
        class="search-field-input"
        :placeholder="placeholder"
        @focus="handleFocus"
        @keydown="handleKeydown"
      >
      <span v-if="keyword" class="search-clear" @click="clearKeyword">×</span>
    </div>

    <Transition name="search-pop">
      <div v-if="panelVisible" class="search-panel">
        <div v-if="!normalizedKeyword" class="search-hint">
          输入关键词搜索会话、联系人、群聊、机器人
        </div>
        <template v-else>
          <ConversationResults
            :keyword="normalizedKeyword"
            :active-key="activeKey"
            @update:items="handleConversationItems"
            @select="openResult"
            @hover="handleHover"
          />
          <ContactResults
            :keyword="normalizedKeyword"
            :active-key="activeKey"
            @update:items="handleContactItems"
            @select="openResult"
            @hover="handleHover"
          />
          <GroupResults
            :keyword="normalizedKeyword"
            :active-key="activeKey"
            @update:items="handleGroupItems"
            @select="openResult"
            @hover="handleHover"
          />
          <BotResults
            :keyword="normalizedKeyword"
            :active-key="activeKey"
            @update:items="handleBotItems"
            @select="openResult"
            @hover="handleHover"
          />
          <div v-if="totalCount === 0" class="search-hint">
            没有找到相关结果
          </div>
        </template>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts">
import type { ISearchResultItem, SearchResultKind } from 'commonModule/type/view/search'
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { tryOpenConversation } from 'renderModule/utils/chat/openConversation'
import { useRouterHelper } from 'renderModule/utils/router'
import { computed, defineComponent, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import BotResults from './bots/index.vue'
import ContactResults from './contacts/index.vue'
import ConversationResults from './conversations/index.vue'
import GroupResults from './groups/index.vue'

export default defineComponent({
  name: 'GlobalSearch',
  components: {
    ConversationResults,
    ContactResults,
    GroupResults,
    BotResults,
  },
  props: {
    placeholder: {
      type: String,
      default: '搜索',
    },
  },
  setup() {
    const friendViewStore = useFriendViewStore()
    const messageViewStore = useMessageViewStore()
    const routerHelper = useRouterHelper()

    const searchRef = ref<HTMLElement | null>(null)
    const inputRef = ref<HTMLInputElement | null>(null)
    const keyword = ref('')
    const panelVisible = ref(false)
    const activeIndex = ref(-1)

    // 四个业务组各自过滤后上报，这里按固定顺序汇总成扁平列表，供跨组键盘导航使用
    const matched = reactive<Record<SearchResultKind, ISearchResultItem[]>>({
      conversation: [],
      friend: [],
      group: [],
      bot: [],
    })

    const flatResults = computed(() => [
      ...matched.conversation,
      ...matched.friend,
      ...matched.group,
      ...matched.bot,
    ])

    const totalCount = computed(() => flatResults.value.length)

    // 当前高亮项 key，传给各业务组用于跨组高亮
    const activeKey = computed(() => flatResults.value[activeIndex.value]?.key || '')

    const normalizedKeyword = computed(() => keyword.value.trim())

    const handleConversationItems = (items: ISearchResultItem[]) => {
      matched.conversation = items
    }
    const handleContactItems = (items: ISearchResultItem[]) => {
      matched.friend = items
    }
    const handleGroupItems = (items: ISearchResultItem[]) => {
      matched.group = items
    }
    const handleBotItems = (items: ISearchResultItem[]) => {
      matched.bot = items
    }

    const handleFocus = () => {
      panelVisible.value = true
    }

    const clearKeyword = () => {
      keyword.value = ''
      activeIndex.value = -1
      inputRef.value?.focus()
    }

    const handleHover = (item: ISearchResultItem) => {
      const index = flatResults.value.findIndex(entry => entry.key === item.key)
      if (index >= 0) {
        activeIndex.value = index
      }
    }

    const openResult = async (item: ISearchResultItem) => {
      panelVisible.value = false
      keyword.value = ''
      activeIndex.value = -1

      if (item.kind === 'conversation') {
        const canOpen = await tryOpenConversation(item.targetId)
        if (!canOpen) {
          return
        }
        messageViewStore.setCurrentChat(item.targetId)
        routerHelper.push('/message')
        return
      }

      if (item.kind === 'group') {
        friendViewStore.setCurrentTab('groups')
        friendViewStore.setSelectedConversationWithType(item.targetId, 'group')
        routerHelper.push('/friend')
        return
      }

      friendViewStore.setCurrentTab(item.kind === 'bot' ? 'bots' : 'friends')
      friendViewStore.setSelectedConversationWithType(item.targetId, item.kind === 'bot' ? 'bot' : 'friend')
      routerHelper.push('/friend')
    }

    const handleKeydown = (event: KeyboardEvent) => {
      if (!panelVisible.value) {
        return
      }

      if (event.key === 'Escape') {
        panelVisible.value = false
        inputRef.value?.blur()
        return
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const count = flatResults.value.length
        if (count === 0) {
          return
        }
        if (activeIndex.value < 0) {
          activeIndex.value = event.key === 'ArrowDown' ? 0 : count - 1
          return
        }
        const step = event.key === 'ArrowDown' ? 1 : -1
        activeIndex.value = (activeIndex.value + step + count) % count
        return
      }

      if (event.key === 'Enter' && activeIndex.value >= 0) {
        event.preventDefault()
        const item = flatResults.value[activeIndex.value]
        if (item) {
          void openResult(item)
        }
      }
    }

    // 关键词变化后原高亮位置失效，重置为未选中
    watch(normalizedKeyword, () => {
      activeIndex.value = -1
    })

    const handleDocumentClick = (event: MouseEvent) => {
      if (!panelVisible.value) {
        return
      }
      const target = event.target as Node
      if (searchRef.value && !searchRef.value.contains(target)) {
        panelVisible.value = false
        activeIndex.value = -1
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleDocumentClick)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleDocumentClick)
    })

    return {
      searchRef,
      inputRef,
      keyword,
      panelVisible,
      activeIndex,
      activeKey,
      normalizedKeyword,
      totalCount,
      handleConversationItems,
      handleContactItems,
      handleGroupItems,
      handleBotItems,
      handleFocus,
      handleKeydown,
      handleHover,
      clearKeyword,
      openResult,
    }
  },
})
</script>

<style lang="less" scoped>
.global-search {
  position: relative;
  width: 100%;
}

.search-field {
  display: flex;
  align-items: center;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #EBEEF5;
  background: #F9FAFB;
  padding: 0 10px;
  transition: all 0.2s cubic-bezier(0.33, 1, 0.68, 1);

  &.active {
    border-color: #FF7D45;
    box-shadow: 0 0 0 2px rgba(255, 125, 69, 0.1);
    background: #FFFFFF;
  }
}

.search-field-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin-right: 8px;
}

.search-field-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: #2D3436;

  &::placeholder {
    color: #B2BEC3;
  }
}

.search-clear {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  margin-left: 6px;
  border-radius: 50%;
  background: #E9ECEF;
  color: #636E72;
  font-size: 14px;
  line-height: 18px;
  text-align: center;
  cursor: pointer;

  &:hover {
    background: #DEE2E6;
    color: #2D3436;
  }
}

.search-panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  max-height: 460px;
  overflow-y: auto;
  background: #FFFFFF;
  border: 1px solid #EBEEF5;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  padding: 6px 0;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 2px;
  }
}

.search-hint {
  padding: 18px 16px;
  font-size: 13px;
  color: #B2BEC3;
  text-align: center;
}

.search-pop-enter-active,
.search-pop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.search-pop-enter-from,
.search-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
