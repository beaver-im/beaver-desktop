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
  <div class="message__container">
    <div class="message__left">
      <MessageLeftComponent />
    </div>
    <div v-show="currentChatId" class="message__right">
      <MessageRightComponent />
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, onMounted } from 'vue'
import chatStateSync from '../../notification-manager/chat/chat-state'
import { useMessageViewStore } from '../../pinia/view/message'
import MessageLeftComponent from './left-components/index.vue'
import MessageRightComponent from './right-component/index.vue'

export default defineComponent({
  name: 'MessageView',
  components: {
    MessageLeftComponent,
    MessageRightComponent,
  },
  setup() {
    const messageViewStore = useMessageViewStore()
    const currentChatId = computed(() => messageViewStore.currentChatId)

    onMounted(() => {
      messageViewStore.setChatViewActive(true)
      void chatStateSync.markCurrentConversationRead()
    })

    onBeforeUnmount(() => {
      messageViewStore.setChatViewActive(false)
    })

    return {
      currentChatId,
    }
  },
})
</script>

<style lang="less" scoped>
.message__container {
  display: flex;
  height: 100%;
  overflow-y: hidden;

  .message__left {
    height: 100%;
    overflow-y: auto;
  }

  .message__right {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;
  }
}
</style>
