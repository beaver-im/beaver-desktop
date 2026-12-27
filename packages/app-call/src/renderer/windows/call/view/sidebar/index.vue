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
  <div class="call-sidebar">
    <div class="sidebar-header">
      <span>参会成员 ({{ memberCount }})</span>
    </div>
    <div class="member-list">
      <div v-for="member in members" :key="member.userId" class="member-item">
        <div class="member-info">
          <BeaverImage :file-name="member.avatar" image-class="member-avatar" :cache-type="CacheType.USER_AVATAR" />
          <span class="member-name">{{ member.nickName }}</span>
        </div>
        <div class="member-status">
          <span v-if="member.isMuted" class="icon-svg">
            <img src="../../../../assets/image/call/member-muted.svg" alt="已静音">
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { usecallStore } from '../../pinia/call'
import { CacheType } from '../../../../../common/type/cache/cache'
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'

export default defineComponent({
  name: 'CallSidebar',
  components: {
    BeaverImage
  },
  setup() {
    const callStore = usecallStore()
    const members = computed(() => callStore.members)
    const memberCount = computed(() => members.value.length)

    return {
      members,
      memberCount,
      CacheType
    }
  }
})
</script>

<style lang="less" scoped>
.call-sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;

  .sidebar-header {
    height: 48px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #ebedf0;
    font-size: 14px;
    font-weight: 500;
  }

  .member-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px 0;

    .member-item {
      height: 48px;
      padding: 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      &:hover {
        background: #f5f5f5;
      }

      .member-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .member-avatar {
          width: 32px;
          height: 32px;
          border-radius: 4px;
        }

        .member-name {
          font-size: 13px;
          color: #333;
        }
      }

      .member-status {
        .icon-img {
          width: 14px;
          height: 14px;
          color: #ff5252;
          display: flex;
          align-items: center;
        }
      }
    }
  }
}
</style>
