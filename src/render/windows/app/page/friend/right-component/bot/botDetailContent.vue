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
  <div class="bot-detail-content">
    <div class="profile-section">
      <div class="avatar-section">
        <div class="avatar">
          <BeaverImage
            v-if="botInfo?.avatar"
            :file-name="botInfo.avatar"
            :alt="botInfo.nickName"
          />
        </div>
      </div>

      <div class="info-section">
        <div class="name-wrap">
          <h1 class="name">
            {{ botInfo?.nickName || '未命名机器人' }}
          </h1>
          <ChatTypeBadge :chat-type="chatType" />
        </div>
        <p v-if="botInfo?.notice" class="remark">
          {{ botInfo.notice }}
        </p>
      </div>
    </div>

    <!-- 账号信息 -->
    <div class="info-section">
      <div class="info-item">
        <span class="info-label">用户ID：</span>
        <span class="info-value">{{ botInfo?.userId || '未知' }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">类型：</span>
        <span class="info-value">{{ typeLabel }}</span>
      </div>
      <div v-if="botInfo?.abstract" class="info-item">
        <span class="info-label">简介：</span>
        <span class="info-value">{{ botInfo.abstract }}</span>
      </div>
    </div>

    <!-- 发送消息按钮 -->
    <div class="send-message-section">
      <button class="send-message-btn" @click="handleSendMessage">
        发消息
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'
import { chatTypeOfUserType, UserType } from 'commonModule/utils/user/userType'
import { useFriendStore } from 'renderModule/windows/app/pinia/friend/friend'
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { useRouterHelper } from 'renderModule/utils/router/index'
import { computed } from 'vue'
import Logger from 'renderModule/utils/logger'

const logger = new Logger('BotDetailContent')

export default {
  name: 'BotDetailContent',
  components: {
    BeaverImage,
    ChatTypeBadge,
  },
  setup() {
    const friendViewStore = useFriendViewStore()
    const friendStore = useFriendStore()
    const messageViewStore = useMessageViewStore()
    const routerHelper = useRouterHelper()

    // 当前选中的机器人 / 数字伙伴（都在非人类好友列表里）
    const botInfo = computed(() => {
      const selectedId = friendViewStore.selectedId
      if (!selectedId)
        return null

      return friendStore.getNonHumanFriends.find(friend => friend.userId === selectedId)
    })

    // 账号类型 → 会话类型标签（数字伙伴 / 机器人）
    const chatType = computed(() => chatTypeOfUserType(botInfo.value?.userType))
    const typeLabel = computed(() => botInfo.value?.userType === UserType.DIGITAL ? '数字伙伴' : '机器人')

    // 处理发消息（与好友详情一致：设当前会话后跳到消息页）
    const handleSendMessage = () => {
      if (botInfo.value?.conversationId) {
        logger.info({ text: '准备发送消息的非人类账号信息', data: { botInfo: botInfo.value } })
        messageViewStore.setCurrentChat(botInfo.value.conversationId)
        routerHelper.push('/message')
      }
    }

    return {
      botInfo,
      chatType,
      typeLabel,
      handleSendMessage,
    }
  },
}
</script>

<style lang="less" scoped>
.bot-detail-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #FFFFFF;
  padding: 24px;
}

.profile-section {
  padding: 32px 24px;
  text-align: center;
}

.avatar-section {
  margin-bottom: 24px;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  overflow: hidden;
  margin: 0 auto;
  background: #F9FAFB;
}

.info-section {
  margin-bottom: 32px;
}

.name-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.name {
  font-size: 16px;
  font-weight: 500;
  color: #2D3436;
  margin: 0;
  line-height: 1.3;
}

.remark {
  font-size: 13px;
  color: #636E72;
  margin: 0;
  line-height: 1.5;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #EBEEF5;

  &:last-child {
    border-bottom: none;
  }
}

.info-label {
  color: #636E72;
  font-size: 14px;
  flex-shrink: 0;
}

.info-value {
  color: #2D3436;
  font-size: 14px;
  font-weight: 500;
  margin-left: 16px;
  text-align: right;
  word-break: break-all;
}

.send-message-section {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.send-message-btn {
  padding: 10px 32px;
  background: #FF7D45;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #E86835;
  }
}
</style>
