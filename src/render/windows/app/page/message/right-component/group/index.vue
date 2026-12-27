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
  <Header @show-details="handleShowDetails" />
  <ChatContent />
  <Bottom />
  <Details :visible="showDetails" @close="showDetails = false" />
  <GroupAssistant />
</template>

<script lang="ts">
import ChatContent from './content/index.vue'
import Bottom from './bottom/index.vue'
import Details from './details/index.vue'
import GroupAssistant from './components/groupAssistant/index.vue'
import Header from './header/index.vue'
import { defineComponent, ref, watch } from 'vue'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'

export default defineComponent({
  name: 'GroupChat',
  components: {
    ChatContent,
    Bottom,
    Header,
    Details,
    GroupAssistant,
  },
  setup() {
    const messageViewStore = useMessageViewStore()
    const showDetails = ref(false)

    // 详情与 AI 面板互斥：打开详情时收起 AI 面板（原 message.vue 的 handleShowDetails 行为）
    const handleShowDetails = () => {
      showDetails.value = true
      messageViewStore.setAiAssistantShow(false)
    }

    // AI 面板打开时收起详情面板（原 message.vue 的 showAiAssistant watch 行为）
    watch(() => messageViewStore.showAiAssistant, (show) => {
      if (show)
        showDetails.value = false
    })

    // 切换会话时收起详情面板
    watch(() => messageViewStore.currentChatId, () => {
      showDetails.value = false
    })

    return {
      showDetails,
      handleShowDetails,
    }
  },
})
</script>
