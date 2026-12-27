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
  <ChatHeader>
    <template #actions>
      <div class="action-btn" @click="handleCall('audio')">
        <img src="renderModule/assets/images/chat/phone.svg" alt="语音通话">
      </div>
      <div class="action-btn" @click="handleCall('video')">
        <img src="renderModule/assets/images/chat/video.svg" alt="视频通话">
      </div>
      <div class="action-btn" @click="$emit('showDetails')">
        <img src="renderModule/assets/images/chat/more.svg" alt="更多">
      </div>
    </template>
  </ChatHeader>
</template>

<script lang="ts">
import ChatHeader from '../../components/header/index.vue'
import { startCallApi } from 'renderModule/api/call'
import { useFriendStore } from 'renderModule/windows/app/pinia/friend/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { useUserStore } from 'renderModule/windows/app/pinia/user/user'
import { defineComponent } from 'vue'
import Logger from 'renderModule/utils/logger'

const logger = new Logger('PrivateHeader')

export default defineComponent({
  name: 'PrivateHeader',
  components: {
    ChatHeader,
  },
  emits: ['showDetails'],
  setup() {
    const messageViewStore = useMessageViewStore()
    const friendStore = useFriendStore()
    const userStore = useUserStore()

    const handleCall = async (type: 'audio' | 'video') => {
      const currentId = messageViewStore.currentChatId
      if (!currentId) return

      const targetUserId = friendStore.getUserIdByConversationId(currentId)
      const callerId = userStore.getUserId
      const res = await startCallApi({
        callType: 1,
        conversationId: currentId,
        callMode: type === 'audio' ? 1 : 2,
      })

      if (res.code !== 0) {
        logger.error({ text: '发起通话失败', data: { msg: res.msg } })
        return
      }

      const { ...roomInfo } = res.result
      electron?.window.openWindow('call', {
        params: {
          baseInfo: {
            callMode: type,
            targetId: [targetUserId],
            callerId,
            conversationId: currentId,
            callType: 'private',
            role: 'caller',
          },
          roomInfo,
          participants: [
            { userId: callerId, status: 'joined' },
            { userId: targetUserId, status: 'calling' },
          ],
        },
      })
    }

    return {
      handleCall,
    }
  },
})
</script>
