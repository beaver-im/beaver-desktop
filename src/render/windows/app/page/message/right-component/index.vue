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
  <PrivateChat v-if="panelType === 'private'" />
  <GroupChat v-else-if="panelType === 'group'" />
  <DigitalChat v-else-if="panelType === 'digital'" />
  <BotChat v-else-if="panelType === 'bot'" />
  <CircleChat v-else-if="panelType === 'circle'" :circle-id="currentCircleId" />

  <!-- 跨场景浮层：由 store 驱动，不属于任何一种会话形态 -->
  <AiPanelComponent
    v-if="messageViewStore.showAiAssistant"
    :visible="messageViewStore.showAiAssistant"
    module="chat"
    :ref-id="currentChatId || ''"
    :subtitle="aiSubtitle"
    title="AI 助手"
    empty-title="和这个会话聊聊"
    empty-desc="我可以帮你总结内容、起草回复、梳理要点"
    @close="messageViewStore.setAiAssistantShow(false)"
  />
  <MergedForwardViewer />
</template>

<script lang="ts">
import AiPanelComponent from 'renderModule/components/business/aiPanel/index.vue'
import { ChatType } from 'commonModule/utils/conversation/chatType'
import { parseCircleId } from 'commonModule/utils/conversation/circle'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { computed, defineComponent, watch } from 'vue'
import BotChat from './bot/index.vue'
import MergedForwardViewer from './components/content/mergedForwardViewer/index.vue'
import CircleChat from './circle/index.vue'
import DigitalChat from './digital/index.vue'
import GroupChat from './group/index.vue'
import PrivateChat from './private/index.vue'

type PanelType = 'private' | 'group' | 'digital' | 'bot' | 'circle' | null

export default defineComponent({
  name: 'MessageRight',
  components: {
    PrivateChat,
    GroupChat,
    DigitalChat,
    BotChat,
    CircleChat,
    AiPanelComponent,
    MergedForwardViewer,
  },
  setup() {
    const messageViewStore = useMessageViewStore()
    const conversationStore = useConversationStore()

    const currentChatId = computed(() => messageViewStore.currentChatId)

    // 切换会话时收起 AI 面板（原 message.vue 的 hideDetails 行为）
    watch(currentChatId, () => {
      messageViewStore.setAiAssistantShow(false)
    })

    const currentCircleId = computed(() => {
      const id = currentChatId.value
      return id ? parseCircleId(id) : ''
    })

    // 右侧形态唯一真相源：会话元数据 chatType，不从会话 ID 前缀推断
    const panelType = computed<PanelType>(() => {
      const id = currentChatId.value
      if (!id)
        return null

      const info = conversationStore.getConversationInfo(id)
      switch (info?.chatType) {
        case ChatType.PRIVATE:
          return 'private'
        case ChatType.GROUP:
          return 'group'
        case ChatType.DIGITAL:
          return 'digital'
        case ChatType.BOT:
          return 'bot'
        case ChatType.CIRCLE:
          return 'circle'
        default:
          return 'private'
      }
    })

    const aiSubtitle = computed(() => {
      const id = currentChatId.value
      if (!id)
        return ''
      const info = conversationStore.getConversationInfo(id)
      return info?.nickName ? `就「${info.nickName}」提问` : ''
    })

    return {
      messageViewStore,
      currentChatId,
      currentCircleId,
      panelType,
      aiSubtitle,
    }
  },
})
</script>
