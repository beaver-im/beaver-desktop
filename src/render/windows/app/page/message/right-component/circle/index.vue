<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: MIT
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html

  beaver-desktop-header-v2
-->

<template>
  <CircleRight
    ref="circleRightRef"
    :circle-id="circleId"
    @show-details="handleShowDetails"
    @show-post-detail="handleShowPostDetail"
  />
  <CircleDetails
    :visible="showDetails"
    :circle-id="circleId"
    @close="showDetails = false"
    @quit="handleCircleQuit"
  />
  <CirclePostDetail
    v-if="activePost"
    :post="activePost"
    @close="activePost = null"
    @commented="handlePostChanged"
    @liked="handlePostChanged"
  />
</template>

<script lang="ts">
import type { ICirclePostItem } from 'commonModule/type/ajax/circle'
import { CircleDetails, CirclePostDetail, CircleRight } from '@beaver-im/app-circle/renderer'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { defineComponent, ref, watch } from 'vue'

export default defineComponent({
  name: 'CircleChat',
  components: {
    CircleRight,
    CircleDetails,
    CirclePostDetail,
  },
  props: {
    circleId: {
      type: String,
      default: '',
    },
  },
  setup() {
    const messageViewStore = useMessageViewStore()
    const showDetails = ref(false)
    const activePost = ref<ICirclePostItem | null>(null)
    const circleRightRef = ref<{
      loadPosts: () => Promise<void>
      postList: ICirclePostItem[]
    } | null>(null)

    // 详情与 AI 面板互斥：打开圈子详情时收起 AI 面板（原 message.vue 的 handleShowDetails 行为）
    const handleShowDetails = () => {
      showDetails.value = true
      messageViewStore.setAiAssistantShow(false)
    }

    const handleShowPostDetail = (post: ICirclePostItem) => {
      activePost.value = post
    }

    const handlePostChanged = async () => {
      await circleRightRef.value?.loadPosts()
      if (activePost.value) {
        const latest = circleRightRef.value?.postList?.find(
          item => item.postId === activePost.value?.postId,
        )
        if (latest)
          activePost.value = latest
      }
    }

    const handleCircleQuit = () => {
      showDetails.value = false
      activePost.value = null
      if (messageViewStore.currentChatId)
        messageViewStore.setCurrentChat(null)
    }

    // AI 面板打开时收起详情面板（原 message.vue 的 showAiAssistant watch 行为）
    watch(() => messageViewStore.showAiAssistant, (show) => {
      if (show)
        showDetails.value = false
    })

    // 切换会话时收起所有浮层
    watch(() => messageViewStore.currentChatId, () => {
      showDetails.value = false
      activePost.value = null
    })

    return {
      showDetails,
      activePost,
      circleRightRef,
      handleShowDetails,
      handleShowPostDetail,
      handlePostChanged,
      handleCircleQuit,
    }
  },
})
</script>
