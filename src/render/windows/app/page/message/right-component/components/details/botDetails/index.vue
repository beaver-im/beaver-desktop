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

  beaver-desktop-header-v2
-->

<template>
  <div>
    <div class="bot-details-sidebar" :class="{ active: isVisible }">
      <div class="sidebar-header">
        <h3>{{ typeLabel }}详情</h3>
        <button class="close-sidebar" @click="closeDetails">
          <img src="renderModule/assets/images/private/close.svg" alt="关闭">
        </button>
      </div>
      <div class="sidebar-content">
        <!-- 账号信息 -->
        <div class="account-info">
          <div class="account-avatar">
            <BeaverImage
              v-if="accountInfo?.avatar" :file-name="accountInfo.avatar" :alt="accountInfo.nickName"
              image-class="account-avatar-image"
            />
          </div>
          <div class="account-name-wrap">
            <div class="account-name">{{ accountInfo?.nickName || '未命名账号' }}</div>
            <ChatTypeBadge :chat-type="chatType" />
          </div>
          <p v-if="accountInfo?.notice" class="account-notice">{{ accountInfo.notice }}</p>
        </div>

        <div class="info-list">
          <div class="info-item">
            <span class="info-label">用户ID</span>
            <span class="info-value">{{ accountInfo?.userId || '未知' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">类型</span>
            <span class="info-value">{{ typeLabel }}</span>
          </div>
          <div v-if="accountInfo?.abstract" class="info-item">
            <span class="info-label">简介</span>
            <span class="info-value">{{ accountInfo.abstract }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 覆盖层 -->
    <div class="overlay" :class="{ active: isVisible }" @click="closeDetails" />
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'
import { chatTypeOfUserType, UserType } from 'commonModule/utils/user/userType'
import { useFriendStore } from 'renderModule/windows/app/pinia/friend/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { computed, defineComponent, ref, watch } from 'vue'

export default defineComponent({
  name: 'BotDetails',
  components: {
    BeaverImage,
    ChatTypeBadge,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close'],
  setup(props, { emit }) {
    const friendStore = useFriendStore()
    const messageViewStore = useMessageViewStore()

    const isVisible = ref(props.visible)
    watch(() => props.visible, (newVal) => {
      isVisible.value = newVal
    })

    // 从当前会话找账号信息（机器人 / 数字伙伴都在好友列表里）
    const accountInfo = computed(() => {
      const currentId = messageViewStore.currentChatId
      if (!currentId)
        return null
      return friendStore.getFriendByConversationId(currentId) as any
    })

    // 账号类型 → 会话类型标签（数字伙伴 / 机器人）
    const chatType = computed(() => chatTypeOfUserType(accountInfo.value?.userType))
    const typeLabel = computed(() => accountInfo.value?.userType === UserType.DIGITAL ? '数字伙伴' : '机器人')

    const closeDetails = () => {
      isVisible.value = false
      emit('close')
    }

    return {
      isVisible,
      accountInfo,
      chatType,
      typeLabel,
      closeDetails,
    }
  },
})
</script>

<style lang="less" scoped>
.bot-details-sidebar {
  position: fixed;
  top: 0;
  right: -360px;
  width: 360px;
  height: 100%;
  background-color: #FFFFFF;
  border-left: 1px solid #EBEEF5;
  z-index: 100;
  transition: right 0.3s cubic-bezier(0.33, 1, 0.68, 1);
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 16px rgba(0, 0, 0, 0.08);

  &.active {
    right: 0;
  }

  .sidebar-header {
    height: 64px;
    border-bottom: 1px solid #EBEEF5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;

    h3 {
      font-size: 16px;
      font-weight: 500;
      color: #2D3436;
    }

    .close-sidebar {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: transparent;
      border: none;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: rgba(0, 0, 0, 0.05);
      }

      img {
        width: 20px;
        height: 20px;
        fill: #636E72;
      }
    }
  }

  .sidebar-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px 16px;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background-color: rgba(178, 190, 195, 0.5);
      border-radius: 3px;

      &:hover {
        background-color: rgba(178, 190, 195, 0.8);
      }
    }
  }
}

.account-info {
  text-align: center;
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid #EBEEF5;

  .account-avatar {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    margin: 0 auto 16px;
    background-color: #FFE6D9;
    overflow: hidden;

    .account-avatar-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .account-name-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-bottom: 8px;

    .account-name {
      font-size: 20px;
      font-weight: 600;
      color: #2D3436;
    }
  }

  .account-notice {
    font-size: 13px;
    color: #636E72;
    line-height: 1.5;
    margin: 0;
  }
}

.info-list {
  .info-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 0;
    border-bottom: 1px solid #EBEEF5;

    &:last-child {
      border-bottom: none;
    }

    .info-label {
      font-size: 14px;
      color: #636E72;
    }

    .info-value {
      font-size: 14px;
      color: #2D3436;
      text-align: right;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 90;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s;

  &.active {
    opacity: 1;
    pointer-events: auto;
  }
}
</style>
