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

<!--
  一条文本消息：按 role 决定左右与配色，流式中在气泡尾部挂打字点。
  和 IM 的 message/text.vue 同定位 —— 一类消息一个文件，加图片/卡片时在旁边新建即可。
-->
<template>
  <div class="msg" :class="msg.role === 'user' ? 'is-user' : 'is-assistant'">
    <span v-if="msg.role === 'assistant'" class="avatar">
      <img src="renderModule/assets/images/leftBar/assistant-active.svg" alt="">
    </span>
    <div class="bubble">
      <span class="text">{{ msg.content || (msg.streaming ? '' : '—') }}</span>
      <AiTyping v-if="msg.streaming" />
    </div>
  </div>
</template>

<script lang="ts">
import type { IAiChatMessage } from 'commonModule/type/ajax/agent'
import { defineComponent } from 'vue'
import AiTyping from './typing.vue'

export default defineComponent({
  name: 'AiMessageText',
  components: { AiTyping },
  props: {
    msg: {
      type: Object as () => IAiChatMessage,
      required: true,
    },
  },
})
</script>

<style lang="less" scoped>
.msg {
  display: flex;
  gap: 8px;
  align-items: flex-start;

  &.is-user {
    justify-content: flex-end;

    .bubble {
      background: linear-gradient(135deg, #FF8A55 0%, #F0672E 100%);
      color: #fff;
      border-radius: 16px 5px 16px 16px;
      box-shadow: 0 4px 12px rgba(240, 103, 46, 0.22);
    }
  }

  &.is-assistant {
    .bubble {
      background: #fff;
      color: #2D3436;
      border: 1px solid #EEF1F4;
      border-radius: 5px 16px 16px 16px;
      box-shadow: 0 1px 3px rgba(16, 24, 40, 0.04);
    }
  }

  .avatar {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    margin-top: 1px;
    border-radius: 9px;
    background: linear-gradient(145deg, #FFF3EC 0%, #FFE2D2 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 125, 69, 0.10);
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 16px;
      height: 16px;
    }
  }

  .bubble {
    max-width: calc(100% - 40px);
    padding: 9px 13px;
    font-size: 13.5px;
    line-height: 1.7;

    .text {
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
}
</style>
