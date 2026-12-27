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
  <div
    class="result-item"
    :class="{ active: active }"
    @click="$emit('select')"
    @mouseenter="$emit('mouseenter')"
  >
    <div class="result-avatar">
      <BeaverImage :file-name="avatar" :alt="name" />
    </div>
    <div class="result-info">
      <div class="result-name-wrap">
        <span class="result-name">{{ name }}</span>
        <ChatTypeBadge v-if="chatType !== undefined" :chat-type="chatType" />
      </div>
      <div v-if="subText" class="result-sub">{{ subText }}</div>
    </div>
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'SearchResultItem',
  components: {
    BeaverImage,
    ChatTypeBadge,
  },
  props: {
    avatar: {
      type: String,
      default: '',
    },
    name: {
      type: String,
      default: '',
    },
    subText: {
      type: String,
      default: '',
    },
    active: {
      type: Boolean,
      default: false,
    },
    chatType: {
      type: Number,
      default: undefined,
    },
  },
  emits: ['select', 'mouseenter'],
})
</script>

<style lang="less" scoped>
.result-item {
  display: flex;
  align-items: center;
  padding: 8px 14px;
  cursor: pointer;
  transition: background 0.15s;

  &.active {
    background: #F3F4F6;
  }
}

.result-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  margin-right: 10px;
}

.result-info {
  flex: 1;
  min-width: 0;
}

.result-name-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.result-name {
  font-size: 13px;
  font-weight: 500;
  color: #2D3436;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-sub {
  margin-top: 2px;
  font-size: 12px;
  color: #B2BEC3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
