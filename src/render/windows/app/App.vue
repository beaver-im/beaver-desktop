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
  <div class="app__container">
    <HeaderComponent />
    <Sidebar class="app__sidebar app__drag" />

    <div class="app__content">
      <router-view />
    </div>
    <GlobalComponent />
  </div>
</template>

<script lang="ts">
import GlobalComponent from 'renderModule/windows/app/components/global/index.vue'
import HeaderComponent from 'renderModule/windows/app/components/layout/header/header.vue'
import Sidebar from 'renderModule/windows/app/components/layout/sidebar/index.vue'
import { useAppStore } from 'renderModule/windows/app/pinia/app/app'
import chatStateSync from 'renderModule/windows/app/notification-manager/chat/chat-state'
import { defineComponent, onBeforeUnmount, onMounted } from 'vue'

export default defineComponent({
  components: {
    Sidebar,
    HeaderComponent,
    GlobalComponent,
  },
  setup() {
    const appStore = useAppStore()

    // 窗口回到前台时，把当前打开的会话补标已读（后台期间保留未读与 [有人@我]）
    const onWindowActive = () => {
      void chatStateSync.markCurrentConversationRead()
    }

    onMounted(() => {
      // 初始化应用数据（异步，不阻塞UI渲染）
      appStore.initApp()
      window.addEventListener('focus', onWindowActive)
      document.addEventListener('visibilitychange', onWindowActive)
      onWindowActive()
    })

    onBeforeUnmount(() => {
      window.removeEventListener('focus', onWindowActive)
      document.removeEventListener('visibilitychange', onWindowActive)
    })

    return {}
  },
})
</script>

<style lang="less" scoped>
.app__container {
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  .app__sidebar {
    position: absolute;
    left: 0;
    height: 100%;
    top: 0;
  }

  .app__content {
    flex: 1;
    margin-left: 66px;
    overflow: hidden;
  }
}
</style>
