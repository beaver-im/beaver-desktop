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
  <div class="friend-detail-container">
    <FriendDetailContent v-if="selectedType === 'friend'" />
    <GroupDetailContent v-else-if="selectedType === 'group'" />
    <BotDetailContent v-else-if="selectedType === 'bot'" />
    <!-- 通知（好友申请 + 群申请 合并为一个入口） -->
    <NotificationContent v-else-if="selectedType === 'notification'" />
  </div>
</template>

<script lang="ts">
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { computed } from 'vue'
import BotDetailContent from './bot/botDetailContent.vue'
import GroupDetailContent from './group/groupDetailContent.vue'
import NotificationContent from './notification/index.vue'
import FriendDetailContent from './private/friendDetailContent.vue'

export default {
  name: 'FriendRightComponent',
  components: {
    FriendDetailContent,
    GroupDetailContent,
    BotDetailContent,
    NotificationContent,
  },
  setup() {
    const friendViewStore = useFriendViewStore()

    // 直接使用selectedType，更简洁
    const selectedType = computed(() => friendViewStore.selectedType)

    return {
      selectedType,
    }
  },
}
</script>

<style lang="less" scoped>
.friend-detail-container {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  border-left: 1px solid #EBEEF5;

  /* 移除header相关样式，内容直接显示 */

  .detail-content {
    flex: 1;
    padding: 32px;
    overflow-y: auto;
    background: #FAFBFC;

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #6C757D;

      .empty-icon {
        margin-bottom: 20px;
        opacity: 0.6;

        img {
          width: 80px;
          height: 80px;
          filter: grayscale(0.3);
        }
      }

      .empty-text {
        font-size: 15px;
        color: #6C757D;
        text-align: center;
        line-height: 1.5;
        max-width: 200px;
      }
    }
  }
}
</style>
