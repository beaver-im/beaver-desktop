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
  <div class="reply-reference">
    <span class="reply-bar" />
    <span class="reply-preview">{{ reply.originPreview }}</span>
  </div>
</template>

<script lang="ts">
import type { IReplyRef } from 'commonModule/type/ws/message-types'
import { defineComponent, PropType } from 'vue'

export default defineComponent({
  name: 'ReplyReference',
  props: {
    reply: {
      type: Object as PropType<IReplyRef>,
      required: true,
    },
  },
})
</script>

<style lang="less" scoped>
.reply-reference {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(127, 127, 127, 0.12);
  font-size: 11px;
  color: inherit;
  opacity: 0.85;

  .reply-bar {
    width: 2px;
    height: 12px;
    background: currentColor;
    flex-shrink: 0;
  }

  .reply-preview {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
