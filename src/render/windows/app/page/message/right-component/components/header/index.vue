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
  <div class="chat-header">
    <div class="user-info">
      <div class="user-avatar">
        <BeaverImage :file-name="conversationInfo?.avatar" alt="用户头像" image-class="user-avatar-image" />
      </div>
      <div class="user-details">
        <div class="user-name-row">
          <span class="user-name">{{ conversationInfo?.nickName }}</span>
          <!-- 会话类型徽标读会话元数据 chatType，不从 conversationId 前缀推断 -->
          <ChatTypeBadge :chat-type="conversationInfo?.chatType ?? 0" />
        </div>
      </div>
    </div>
    <div class="header-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { computed, defineComponent } from 'vue'

export default defineComponent({
  name: 'ChatHeader',
  components: {
    BeaverImage,
    ChatTypeBadge,
  },
  setup() {
    const conversationStore = useConversationStore()
    const messageViewStore = useMessageViewStore()

    // 会话信息以会话元数据为准，不从 conversationId 前缀推断
    const conversationInfo = computed(() => {
      const currentId = messageViewStore.currentChatId
      return currentId ? conversationStore.getConversationInfo(currentId) || {} : {}
    })

    return {
      conversationInfo,
    }
  },
})
</script>

<style lang="less" scoped>
.chat-header {
  height: 64px;
  border-bottom: 1px solid #EBEEF5;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;

  .user-info {
    display: flex;
    align-items: center;

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      margin-right: 12px;
      position: relative;
      overflow: hidden;

      .user-avatar-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .user-details {
      display: flex;
      flex-direction: column;

      .user-name-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .user-name {
        font-size: 16px;
        font-weight: 500;
        color: #2D3436;
        margin-bottom: 2px;
      }
    }
  }

  .header-actions {
    display: flex;
    align-items: center;

    :deep(.action-btn) {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #2D3436;
      margin-left: 8px;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: #F9FAFB;
        color: #FF7D45;
      }

      img {
        width: 20px;
        height: 20px;
        stroke: currentColor;
      }
    }
  }
}
</style>
