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
  <div class="call-message">
    <span class="call-icon">{{ displayText }}</span>
  </div>
</template>

<script lang="ts">
import { IMessageMsg } from 'commonModule/type/ws/message-types'
import { computed, defineComponent, PropType } from 'vue'

const CALL_STATUS_TEXT: Record<number, string> = {
  1: '进行中',
  2: '已结束',
  3: '未接通话',
  4: '已拒绝通话',
  5: '已取消通话',
}

function formatDuration(seconds: number): string {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export default defineComponent({
  name: 'CallMessage',
  props: {
    msg: {
      type: Object as PropType<IMessageMsg>,
      required: true,
    },
  },
  setup(props) {
    const displayText = computed(() => {
      const call = props.msg.callMsg
      const status = call?.status ?? 1
      const statusText = CALL_STATUS_TEXT[status] ?? '音视频通话'
      if (status >= 3)
        return statusText
      const mode = call?.callMode === 2 ? '视频' : '语音'
      const duration = status === 2 && call?.duration && call.duration > 0
        ? ` · ${formatDuration(call.duration)}`
        : ''
      return `${mode}通话 · ${statusText}${duration}`
    })

    return { displayText }
  },
})
</script>

<style lang="less" scoped>
.call-message {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #fff;

  .call-icon {
    padding: 4px;
  }
}
</style>
