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
  <div class="chat-list">
    <div
      v-for="chat in chatList"
      :key="chat.conversationId"
      class="chat-item"
      :class="{ active: currentConversationId === chat.conversationId }"
      @click="handleChatClick(chat)"
    >
      <div class="chat-avatar">
        <BeaverImage
          :file-name="chat.avatar"
          :cache-type="CacheType.USER_AVATAR"
          :alt="chat.nickName"
        />
      </div>

      <div class="chat-info">
        <div class="chat-header">
          <div class="chat-name-wrap">
            <div class="chat-name">
              {{ chat.nickName }}
            </div>
            <ChatTypeBadge :chat-type="chat.chatType || 0" />
          </div>
          <div class="chat-time">
            {{ chat.updatedAtStr }}
          </div>
        </div>
        <div class="chat-preview">
          <span v-if="chat.hasMention" class="mention-badge">[有人@我]</span>
          <span class="preview-text">{{ chat.msgPreview }}</span>
          <div class="chat-indicators">
            <div v-if="chat.unreadCount && !chat.isMuted" class="unread-badge">
              {{ chat.unreadCount }}
            </div>
            <div v-if="chat.isMuted" class="mute-indicator">
              <img src="renderModule/assets/images/chat/mute.svg" alt="muted">
              <div v-if="chat.unreadCount" class="red-point" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'
import { CacheType } from 'commonModule/type/cache/cache'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { tryOpenConversation } from 'renderModule/utils/chat/openConversation'
import Logger from 'renderModule/utils/logger'
import { computed, defineComponent } from 'vue'

const logger = new Logger('Conversations')

export default defineComponent({
  name: 'Conversations',
  components: {
    BeaverImage,
    ChatTypeBadge,
  },
  setup() {
    const conversationStore = useConversationStore()
    const messageViewStore = useMessageViewStore()

    // 获取非置顶的聊天列表（置顶的在单独组件中显示）
    const chatList = computed(() => conversationStore.getConversations.filter(chat => !chat.isTop))

    // 当前选中的会话
    const currentConversationId = computed(() => messageViewStore.currentChatId)

    // 处理聊天项点击
    const handleChatClick = async (chat: any) => {
      logger.info({ text: '点击会话列表项', data: { conversationId: chat.conversationId } })
      const canOpen = await tryOpenConversation(chat.conversationId)
      if (!canOpen) {
        return
      }
      messageViewStore.setCurrentChat(chat.conversationId)
    }

    return {
      chatList,
      currentConversationId,
      handleChatClick,
      CacheType,
    }
  },
})
</script>

<style lang="less" scoped>
.chat-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.1);
    border-radius: 2px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  .chat-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #F9FAFB;
    }

    &.active {
      background: #FFE6D9;
    }

    .chat-avatar {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      margin-right: 12px;
      position: relative;
      flex-shrink: 0;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .chat-info {
      flex: 1;
      min-width: 0;

      .chat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;

        .chat-name-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;
          flex: 1;
        }

        .chat-name {
          font-size: 14px;
          font-weight: 500;
          color: #2D3436;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }

        .chat-time {
          font-size: 11px;
          color: #B2BEC3;
          flex-shrink: 0;
          margin-left: 8px;
        }
      }

      .chat-preview {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .mention-badge {
          flex-shrink: 0;
          margin-right: 4px;
          font-size: 11px;
          font-weight: 600;
          color: #FF7D45;
        }

        .preview-text {
          flex: 1;
          min-width: 0;
          font-size: 12px;
          color: #B2BEC3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-indicators {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-left: 8px;
          flex-shrink: 0;

          .unread-badge {
            min-width: 18px;
            height: 18px;
            border-radius: 9px;
            background: #FF5252;
            color: white;
            font-size: 11px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 5px;
          }

          .mute-indicator {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;

            img {
              width: 14px;
              height: 14px;
            }

            .red-point {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              margin-left: 4px;
              background: #FF5252;
              border: 1px solid white;
            }
          }
        }
      }
    }
  }
}
</style>
