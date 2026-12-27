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
    class="friend-item"
    :class="{ active: active }"
    @click="$emit('select')"
  >
    <div class="friend-avatar">
      <BeaverImage
        :file-name="avatar"
        :alt="name || fallbackName"
      />
    </div>
    <div class="friend-info">
      <div v-if="chatType !== undefined" class="friend-name-wrap">
        <span class="friend-name">{{ name || fallbackName }}</span>
        <ChatTypeBadge :chat-type="chatType" />
      </div>
      <div v-else class="friend-name">
        {{ name || fallbackName }}
      </div>
      <div v-if="status" class="friend-status">
        {{ status }}
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import ChatTypeBadge from 'renderModule/components/business/chatTypeBadge/index.vue'

export default {
  name: 'ListItem',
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
    fallbackName: {
      type: String,
      default: '未知用户',
    },
    status: {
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
  emits: ['select'],
}
</script>

<style lang="less" scoped>
.friend-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  cursor: pointer;
  position: relative;
  border-radius: 8px;
  margin: 0 0px 4px;
  transition: all 0.2s;
}

.friend-item:hover {
  background: #F9FAFB;
}

.friend-item.active {
  background: rgba(255, 125, 69, 0.1);
}

.friend-avatar {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  margin-right: 12px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}

.friend-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.friend-info {
  flex: 1;
  min-width: 0;
}

.friend-name-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  margin-bottom: 4px;
}

.friend-name {
  font-size: 14px;
  font-weight: 500;
  color: #2D3436;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 机器人列表行里名字和类型标签同行，去掉名字自带外边距并允许收缩 */
.friend-name-wrap .friend-name {
  margin-bottom: 0;
  min-width: 0;
}

.friend-status {
  font-size: 12px;
  color: #B2BEC3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
