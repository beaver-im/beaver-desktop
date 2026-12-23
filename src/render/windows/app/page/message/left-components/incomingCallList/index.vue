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
  <div v-if="displayCalls.length > 0" class="incoming-call-list">
    <div v-for="call in displayCalls" :key="call.roomId" class="call-item" :class="call.status"
      @click="handleItemClick(call)">
      <div class="call-info">
        {{ getName(call) }} 正在通话中
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { useCallListStore, type ICallItem } from 'renderModule/windows/app/pinia/call-list'
import { useActiveCallStore } from 'renderModule/windows/app/pinia/active-call'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { useUserStore } from 'renderModule/windows/app/pinia/user/user'
import { getCallTokenApi } from 'renderModule/api/call'
import Logger from 'renderModule/utils/logger'

const logger = new Logger('IncomingCallList')

export default defineComponent({
  name: 'IncomingCallList',
  setup() {
    const callListStore = useCallListStore()
    const activeCallStore = useActiveCallStore()
    const conversationStore = useConversationStore()
    const userStore = useUserStore()

    // 获取需要显示的通话列表
    const displayCalls = computed(() => {
      // 显示所有来电和活跃通话
      return [...callListStore.incomingCalls, ...callListStore.activeCalls]
    })

    // 获取名称（群名或人名）
    const getName = (call: ICallItem) => {
      if (call.callType === 'group' && call.conversationId) {
        const conv = conversationStore.getConversationInfo(call.conversationId)
        if (conv && conv.nickName) return conv.nickName
        return '群组通话'
      }
      return call.callerName || '未知用户'
    }

    // 点击列表项：来电打开确认窗口；已接通通话重新取令牌后进入通话窗口
    const handleItemClick = async (call: ICallItem) => {
      logger.info({ text: '点击通话列表项', data: { call } })
      const { isInCall, currentRoomId } = activeCallStore

      if (call.status === 'incoming') {
        electron?.window.openWindow('call-incoming', {
          width: 360,
          height: 180,
          params: {
            roomInfo: { roomId: call.roomId },
            callType: call.callType,
            callerId: call.callerId,
            conversationId: call.conversationId,
            callMode: call.callMode,
            role: 'callee',
            autoAccept: false,
            hasActiveCall: isInCall,
            activeCallRoomId: currentRoomId
          }
        })
        return
      }

      try {
        const res = await getCallTokenApi({ roomId: call.roomId })
        if (res.code !== 0) {
          logger.error({ text: '重新进入通话失败', data: { roomId: call.roomId, msg: res.msg } })
          return
        }
        const { roomToken, liveKitUrl, participants } = res.result
        const callerId = call.callerId || userStore.getUserId
        electron?.window.openWindow('call', {
          width: 1000,
          height: 640,
          params: {
            roomInfo: { roomId: call.roomId, roomToken, liveKitUrl },
            baseInfo: {
              callMode: call.callMode,
              callerId,
              conversationId: call.conversationId,
              callType: call.callType,
              role: userStore.getUserId === callerId ? 'caller' : 'callee'
            },
            participants: participants || []
          }
        })
      } catch (error) {
        logger.error({ text: '重新进入通话异常', data: { roomId: call.roomId, error } })
      }
    }

    return {
      displayCalls,
      getName,
      handleItemClick
    }
  }
})
</script>

<style lang="less" scoped>
.incoming-call-list {
  display: flex;
  flex-direction: column;
  background: #E8F5E9;
  border-bottom: 1px solid #C8E6C9;

  .call-item {
    padding: 8px 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #C8E6C9;
    }

    .call-info {
      font-size: 13px;
      color: #2E7D32;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: center;
      width: 100%;
    }
  }
}
</style>
