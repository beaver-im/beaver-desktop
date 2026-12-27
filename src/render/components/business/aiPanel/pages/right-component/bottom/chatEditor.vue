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
  输入区：自增高文本域 + 发送按钮（对标 IM 的 chat-editor/Editor.vue）。
  发送是「本地先落两条消息（用户 + 助手占位）→ 请求服务端 → 回执回填话题」，
  之后的内容由 ws 增量拼进占位气泡（notification-manager/stream.ts）。
  请求失败就地收尾，不留一个永远转圈的气泡。
-->
<template>
  <footer class="ai-editor">
    <div class="input-wrap" :class="{ 'is-focused': focused }">
      <textarea
        ref="inputRef"
        v-model="draft"
        class="input"
        rows="1"
        :placeholder="placeholder"
        :disabled="streaming"
        @keydown="onKeydown"
        @focus="focused = true"
        @blur="focused = false"
        @input="autoResize"
      />
      <button
        class="send"
        type="button"
        :class="{ 'is-ready': canSend }"
        :disabled="!canSend"
        title="发送"
        @click="submit"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 13V3M8 3L3.8 7.2M8 3l4.2 4.2" stroke="currentColor" stroke-width="1.9"
            stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  </footer>
</template>

<script lang="ts">
import { sendAgentMessageApi } from 'renderModule/api/agent'
import Logger from 'renderModule/utils/logger'
import { computed, defineComponent, nextTick, ref, watch } from 'vue'
import { useAiPanelStore } from '../../../store'

const logger = new Logger('AiPanelEditor')

export default defineComponent({
  name: 'AiPanelChatEditor',
  props: {
    /** 场景内绑定 ID：发给哪个上下文 */
    refId: {
      type: String,
      default: '',
    },
    /** 场景标识，服务端据此归类对话 */
    module: {
      type: String,
      default: 'chat',
    },
    placeholder: {
      type: String,
      default: '问点什么…',
    },
    /** 面板展开时自动聚焦，省一次点击 */
    visible: {
      type: Boolean,
      default: false,
    },
  },
  setup(props) {
    const aiStore = useAiPanelStore()
    const draft = ref('')
    const focused = ref(false)
    const inputRef = ref<HTMLTextAreaElement | null>(null)

    /** 生成中：禁止输入与发送，避免两路请求打架 */
    const streaming = computed(() => aiStore.isStreaming(props.refId))
    const canSend = computed(() => !!draft.value.trim() && !streaming.value)

    const autoResize = () => {
      const el = inputRef.value
      if (!el)
        return
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    }

    const reset = () => {
      draft.value = ''
      nextTick(autoResize)
    }

    const focus = () => {
      nextTick(() => inputRef.value?.focus())
    }

    const submit = async () => {
      const text = draft.value.trim()
      if (!text || streaming.value || !props.refId)
        return
      const refId = props.refId
      reset()

      // 先落本地：用户气泡 + 助手占位，用户立刻看到「在想了」
      aiStore.addUserMessage(refId, text)
      aiStore.beginAssistantMessage(refId)

      try {
        const res = await sendAgentMessageApi({
          parts: [{ type: 'text', text }],
          module: props.module,
          refId,
          topicId: aiStore.activeTopicIdOf(refId) || undefined,
          clientMsgId: `cmsg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          interactMode: 'ask',
        })
        if (res.code !== 0 || !res.result)
          throw new Error((res as any).msg || (res as any).message || '发送失败')
        // 新话题由服务端建：把 topicId 回填，后续消息才知道发往哪
        aiStore.applySendReceipt(refId, res.result.topicId || '', text.slice(0, 40))
      }
      catch (err) {
        logger.error({ text: 'AI 发送失败', data: { refId, error: (err as Error).message } })
        aiStore.endAssistantStream(refId, '发送失败')
      }
    }

    const onKeydown = (e: KeyboardEvent) => {
      // 输入法组词中的 Enter 属于选词，不能当发送
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault()
        void submit()
      }
    }

    // 被禁用（如生成中）时收起残留的输入法候选
    watch(streaming, (v) => {
      if (v)
        inputRef.value?.blur()
    })

    watch(() => props.visible, (v) => {
      if (v)
        focus()
    })

    return { draft, focused, inputRef, streaming, canSend, autoResize, submit, onKeydown, reset, focus }
  },
})
</script>

<style lang="less" scoped>
.ai-editor {
  flex-shrink: 0;
  padding: 10px 14px 14px;
  border-top: 1px solid #F0F2F5;
  background: #FFFFFF;

  .input-wrap {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 8px 9px 8px 14px;
    border: 1px solid #E7EBEF;
    border-radius: 16px;
    background: #FFFFFF;
    box-shadow: 0 2px 6px rgba(16, 24, 40, 0.04);
    transition: border-color 0.16s, box-shadow 0.16s;

    &.is-focused {
      border-color: #FFAE8A;
      box-shadow:
        0 0 0 3px rgba(255, 125, 69, 0.12),
        0 4px 12px rgba(16, 24, 40, 0.06);
    }

    .input {
      flex: 1;
      min-width: 0;
      min-height: 22px;
      max-height: 120px;
      padding: 6px 0;
      border: none;
      outline: none;
      resize: none;
      background: transparent;
      color: #2D3436;
      font-family: inherit;
      font-size: 13.5px;
      line-height: 22px;

      &::placeholder {
        color: #B2BEC3;
      }
    }

    .send {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border: none;
      border-radius: 50%;
      background: #F1F3F5;
      color: #B2BEC3;
      cursor: not-allowed;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.16s, color 0.16s, box-shadow 0.16s, transform 0.12s;

      &.is-ready {
        background: linear-gradient(135deg, #FF8A55 0%, #F0672E 100%);
        color: #fff;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(240, 103, 46, 0.28);

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(240, 103, 46, 0.32);
        }

        &:active {
          transform: translateY(0);
        }
      }
    }
  }
}
</style>
