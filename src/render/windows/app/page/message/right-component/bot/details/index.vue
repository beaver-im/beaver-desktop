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
  <BotDetails :visible="visible" @close="emit('close')" />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import BotDetails from '../../components/details/botDetails/index.vue'

export default defineComponent({
  // 不能与本地注册的 BotDetails 同名：Vue 的 resolveAsset 会优先返回组件自身，
  // 导致 <BotDetails> 无限递归挂载自身并触发栈溢出。
  name: 'BotDetailsPanel',
  components: { BotDetails },
  props: { visible: { type: Boolean, default: false } },
  emits: ['close'],
  setup(_props, { emit }) {
    return { emit }
  },
})
</script>
