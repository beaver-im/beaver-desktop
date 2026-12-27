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
  <div class="message-left">
    <!-- 应用状态显示 -->
    <AppStatusComponent />
    <!-- 来电列表 -->
    <IncomingCallList />

    <div class="search-container">
      <GlobalSearch placeholder="搜索" />
    </div>

    <!-- 置顶会话 -->
    <TopConversationsComponent />

    <!-- 会话列表 -->
    <Conversations />
  </div>
</template>

<script lang="ts">
import AppStatusComponent from 'renderModule/windows/app/components/business/status/index.vue'
import GlobalSearch from 'renderModule/windows/app/components/business/search/index.vue'
import { defineComponent } from 'vue'
import Conversations from './conversations/index.vue'
import TopConversationsComponent from './topConversations/index.vue'
import IncomingCallList from './incomingCallList/index.vue'

export default defineComponent({
  name: 'MessageLeft',
  components: {
    AppStatusComponent,
    GlobalSearch,
    TopConversationsComponent,
    IncomingCallList,
    Conversations,
  },
})
</script>

<style lang="less" scoped>
.message-left {
  width: 280px;
  height: 100%;
  background: #FFFFFF;
  border-right: 1px solid #EBEEF5;
  display: flex;
  flex-direction: column;

  .search-container {
    padding: 16px 16px 12px;
    border-bottom: 1px solid #EBEEF5;
    position: relative;
    z-index: 10;
  }
}

</style>
