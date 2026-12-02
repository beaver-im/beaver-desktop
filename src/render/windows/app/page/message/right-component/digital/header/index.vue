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

  beaver-desktop-header-v2
-->

<template>
  <ChatHeader>
    <template #actions>
      <!-- 一个会话下可开多个话题，每个话题是独立的 AI 上下文边界 -->
      <div class="action-btn" title="新话题" @click="handleNewTopic">
        <img src="renderModule/assets/images/common/add.svg" alt="新话题">
      </div>
      <div class="action-btn" @click="$emit('showDetails')">
        <img src="renderModule/assets/images/chat/more.svg" alt="更多">
      </div>
    </template>
  </ChatHeader>
</template>

<script lang="ts">
import ChatHeader from '../../components/chatHeader/index.vue'
import { newChatTopicApi } from 'renderModule/api/chat'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { defineComponent } from 'vue'
import Logger from 'renderModule/utils/logger'

const logger = new Logger('DigitalHeader')

export default defineComponent({
  name: 'DigitalHeader',
  components: {
    ChatHeader,
  },
  emits: ['showDetails'],
  setup() {
    const messageViewStore = useMessageViewStore()

    const handleNewTopic = async () => {
      const currentId = messageViewStore.currentChatId
      if (!currentId) return
      try {
        const res = await newChatTopicApi({ conversationId: currentId })
        if (res.code !== 0)
          throw new Error(res.msg || '开启新话题失败')
      }
      catch (err) {
        logger.error({ text: '开启新话题失败', data: { error: err } })
      }
    }

    return {
      handleNewTopic,
    }
  },
})
</script>
