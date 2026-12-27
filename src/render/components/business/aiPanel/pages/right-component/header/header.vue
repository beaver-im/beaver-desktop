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
  面板顶部品牌行：图标 + 标题 + 一行上下文说明 + 右侧动作。
  标题与副标题是场景文案，由使用方给；图标与额外按钮可被 slot 覆盖。
  新话题读面板 store 自己判断能不能点、自己建，建完只通知外壳清输入框。
-->
<template>
  <header class="ai-header">
    <div class="brand">
      <span class="brand-icon">
        <slot name="icon">
          <img src="renderModule/assets/images/leftBar/assistant-active.svg" alt="">
        </slot>
      </span>
      <div class="brand-text">
        <h3 class="brand-title">
          {{ title }}
        </h3>
        <span v-if="subtitle" class="brand-subtitle" :title="subtitle">
          {{ subtitle }}
        </span>
      </div>
    </div>

    <div class="actions">
      <slot name="actions" />
      <button
        v-if="showNewTopic"
        class="new-topic"
        type="button"
        title="开启新话题"
        :disabled="streaming"
        @click="onNewTopic"
      >
        <svg class="plus" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M6 1.75v8.5M1.75 6h8.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        新话题
      </button>
      <button class="close" type="button" title="关闭" @click="emit('close')">
        <img src="renderModule/assets/images/common/close.svg" alt="关闭">
      </button>
    </div>
  </header>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue'
import { useAiPanelStore } from '../../../store'

export default defineComponent({
  name: 'AiPanelHeader',
  props: {
    title: {
      type: String,
      default: 'AI 助手',
    },
    /** 一行上下文说明，如「就「张三」提问」；空则不渲染 */
    subtitle: {
      type: String,
      default: '',
    },
    /** 场景内绑定 ID：建话题需要它 */
    refId: {
      type: String,
      default: '',
    },
    showNewTopic: {
      type: Boolean,
      default: true,
    },
  },
  emits: ['close', 'newTopic'],
  setup(props, { emit }) {
    const aiStore = useAiPanelStore()

    /** 流式输出中不允许切新话题，避免两路回复打架 */
    const streaming = computed(() => aiStore.isStreaming(props.refId))

    const onNewTopic = () => {
      if (streaming.value || !props.refId)
        return
      aiStore.startNewTopic(props.refId)
      emit('newTopic')
    }

    return { streaming, onNewTopic, emit }
  },
})
</script>

<style lang="less" scoped>
.ai-header {
  flex-shrink: 0;
  height: 60px;
  padding: 0 14px 0 16px;
  border-bottom: 1px solid #F0F2F5;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .brand-icon {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border-radius: 11px;
    background: linear-gradient(145deg, #FFF3EC 0%, #FFE2D2 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 125, 69, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 18px;
      height: 18px;
    }
  }

  .brand-text {
    min-width: 0;
  }

  .brand-title {
    margin: 0 0 1px;
    font-size: 14.5px;
    font-weight: 600;
    line-height: 1.25;
    color: #2D3436;
  }

  .brand-subtitle {
    display: block;
    max-width: 220px;
    font-size: 12px;
    line-height: 1.35;
    color: #8A9196;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .new-topic {
    flex-shrink: 0;
    height: 30px;
    padding: 0 11px 0 9px;
    border: none;
    border-radius: 9px;
    background: #F5F7F9;
    color: #55606A;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: background 0.15s, color 0.15s;

    &:hover:not(:disabled) {
      background: #FFF0E8;
      color: #F0642D;
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .plus {
      flex-shrink: 0;
    }
  }

  .close {
    width: 30px;
    height: 30px;
    flex-shrink: 0;
    border: none;
    border-radius: 9px;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;

    &:hover {
      background: #F3F5F7;
    }

    img {
      width: 16px;
      height: 16px;
    }
  }
}
</style>
