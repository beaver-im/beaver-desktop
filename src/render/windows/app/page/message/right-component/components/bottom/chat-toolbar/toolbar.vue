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
  <div class="toolbar">
    <div v-for="tool in visibleToolList" :key="tool.id" class="toolbar-btn" :title="tool.name"
      @click="handleToolClick(tool.value)">
      <img :src="tool.icon" :alt="tool.name">
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import { computed, defineComponent } from 'vue'
import { toolList } from '../data'
import { isGroupChatType } from 'commonModule/utils/conversation/chatType'
import { MessageType } from 'commonModule/type/ajax/chat'
import type { IMessageMsg } from 'commonModule/type/ws/message-types'
import { ChatCore } from 'renderModule/core/message/index'
import Logger from 'renderModule/utils/logger'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message/index'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { selectAndUploadFile, uploadFileFromBase64 } from 'renderModule/utils/upload'

const logger = new Logger('ChatToolbar')

interface ToolItem {
  id: number
  name: string
  value: string
  icon: string
}

export default defineComponent({
  name: 'Toolbar',
  props: {
    // 工具栏项由各场景自己声明，底座不再按 chatType 隐式判断
    tools: {
      type: Array as PropType<ToolItem[]>,
      default: () => toolList,
    },
  },
  setup(props) {
    const messageViewStore = useMessageViewStore()
    const conversationStore = useConversationStore()

    // 必须是 computed：模板 v-for 依赖响应式解包，普通函数不会被解包，
    // renderList 遍历函数会渲染为空，导致整个工具栏按钮（表情/截图等）消失。
    const visibleToolList = computed(() => props.tools)

    const handleToolClick = async (toolType: string) => {
      switch (toolType) {
        case 'emoji':
          messageViewStore.setEmojiShow(!messageViewStore.showEmoji)
          break
        case 'image':
        case 'file':
          await handleFileUpload(toolType)
          break
        case 'screenshot':
          await handleScreenshot()
          break
        case 'ai':
          messageViewStore.toggleAiAssistant()
          break
        default:
          break
      }
    }

    const handleFileUpload = async (toolType: 'image' | 'file') => {
      try {
        const conversationId = messageViewStore.currentChatId
        if (!conversationId) return

        const acceptMap: Record<'image' | 'file', string | undefined> = {
          image: 'image/*',
          file: undefined,
        }
        const uploadResults = await selectAndUploadFile(acceptMap[toolType], true)

        const conversationInfo = conversationStore.getConversationInfo(conversationId)
        const chatType = isGroupChatType(conversationInfo?.chatType) ? 'group' : 'private'

        for (const res of uploadResults) {
          const mediaUrl = res.fileUrl
          const msg: IMessageMsg = res.type === 'image'
            ? {
                type: MessageType.IMAGE,
                imageMsg: {
                  fileUrl: mediaUrl,
                  width: res.style?.width || 0,
                  height: res.style?.height || 0,
                },
              }
            : {
                type: MessageType.FILE,
                fileMsg: {
                  fileUrl: mediaUrl,
                  fileName: res.originalName || 'file',
                  size: res.size || 0,
                  mimeType: '',
                },
              }
          await ChatCore.sendMessage(conversationId, msg, chatType)
        }
      } catch (error) {
        logger.error({ text: '文件上传失败', data: { error } })
      }
    }

    const handleScreenshot = async () => {
      try {
        const conversationId = messageViewStore.currentChatId
        if (!conversationId) return

        const { base64 } = await window.electron.window.captureScreen()
        const uploadResult = await uploadFileFromBase64(base64)

        const conversationInfo = conversationStore.getConversationInfo(conversationId)
        const chatType = isGroupChatType(conversationInfo?.chatType) ? 'group' : 'private'

        const msg: IMessageMsg = {
          type: MessageType.IMAGE,
          imageMsg: {
            fileUrl: uploadResult.fileUrl,
            width: uploadResult.style?.width || 0,
            height: uploadResult.style?.height || 0
          }
        }
        await ChatCore.sendMessage(conversationId, msg, chatType)
      } catch (error) {
        logger.error({ text: '截屏失败', data: { error } })
      }
    }

    return {
      visibleToolList,
      handleToolClick
    }
  }
})
</script>

<style lang="less" scoped>
.toolbar {
  display: flex;
  align-items: center;

  .toolbar-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;
    color: #B2BEC3;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;

    img {
      width: 20px;
      height: 20px;
      transition: transform 0.2s ease;
    }

    &:hover {
      color: #FF7D45;
      background-color: rgba(255, 125, 69, 0.1);
      transform: translateY(-1px);

      img {
        transform: scale(1.1);
      }
    }

    &:active {
      transform: translateY(0);
      background-color: rgba(255, 125, 69, 0.2);
    }
  }
}
</style>
