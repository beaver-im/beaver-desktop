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
  <div class="editor-container">
    <div v-if="mentionOpen && mentionList.length" class="mention-panel">
      <div class="mention-panel-header">
        <span class="mention-panel-title">提及成员</span>
        <span class="mention-panel-hint">↑↓ 选择 · Enter 插入 · Esc 关闭</span>
      </div>
      <div class="mention-panel-list">
        <button
          v-for="(item, index) in mentionList"
          :key="item.key"
          type="button"
          class="mention-item"
          :class="{ active: index === mentionIndex }"
          @mousedown.prevent="pickMention(item)"
          @mouseenter="mentionIndex = index"
        >
          <span class="mention-avatar" :class="{ 'mention-avatar--all': item.atAll }">
            <span v-if="item.atAll" class="mention-all-icon">@</span>
            <BeaverImage
              v-else
              :file-name="item.avatar"
              :cache-type="CacheType.USER_AVATAR"
              :alt="item.name"
            />
          </span>
          <span class="mention-name">{{ item.name }}</span>
          <span v-if="item.tag" class="mention-tag" :class="`mention-tag--${item.tagType}`">{{ item.tag }}</span>
          <span v-if="index === mentionIndex" class="mention-enter">↵</span>
        </button>
      </div>
    </div>
    <div class="input-row">
      <div ref="inputRef" class="message-input" contenteditable="true" @input="onInput" @keydown="onKeydown"
        @focus="onFocus" @paste="onPaste" />
      <div v-show="!hasContent" class="placeholder">
        输入消息...
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, ref, watch } from 'vue'
import BeaverImage from '@beaver-im/beaver-ui/image/index.vue'
import { CacheType } from 'commonModule/type/cache/cache'
import { getFilesFromClipboardEvent } from 'renderModule/utils/clipboard'
import { uploadFile } from 'renderModule/utils/upload'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message/index'
import { useConversationStore } from 'renderModule/windows/app/pinia/conversation/conversation'
import { useGroupStore } from 'renderModule/windows/app/pinia/group/group'
import { useGroupMemberStore } from 'renderModule/windows/app/pinia/group/group-member'
import { useUserStore } from 'renderModule/windows/app/pinia/user/user'
import type { IGroupMember } from 'commonModule/type/ajax/group'
import { ChatCore } from 'renderModule/core/message/index'
import { MessageType } from 'commonModule/type/ajax/chat'
import { generateMessagePreview } from 'commonModule/utils/conversation/message'
import type { IMessageMsg } from 'commonModule/type/ws/message-types'
import { parseEditorDOM } from 'renderModule/utils/message/index'
import { requirePluginApi } from 'renderModule/utils/pluginApi'
import Logger from 'renderModule/utils/logger'

/** 宿主只描述自己用到的形状，不 import 任何业务包类型 */
interface ISettingsReader {
  get: () => Promise<{ keyboard: { sendMessage: string } }>
}

interface MentionCandidate {
  key: string
  name: string
  avatar: string
  tag: string
  tagType: 'owner' | 'admin' | 'bot'
  atAll: boolean
  userId?: string
}

interface MentionCaret {
  query: string
  node: Text
  start: number
  end: number
}

const logger = new Logger('ChatEditor')
const loadingGroups = new Set<string>()

function messageText(msg: IMessageMsg): string {
  return msg.textMsg?.content || ''
}

function isMediaNode(node: Node | null): node is HTMLImageElement {
  return node instanceof HTMLImageElement && node.classList.contains('editor-media-node')
}

function isMentionChip(node: Node | null): node is HTMLSpanElement {
  return node instanceof HTMLSpanElement && node.classList.contains('mention-chip')
}

function mentionQueryAtCaret(root: HTMLElement): MentionCaret | null {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !selection.isCollapsed)
    return null
  const range = selection.getRangeAt(0)
  if (!root.contains(range.startContainer))
    return null
  let node: Node = range.startContainer
  let offset = range.startOffset
  if (node.nodeType === Node.ELEMENT_NODE) {
    const prev = node.childNodes[offset - 1]
    if (!prev || prev.nodeType !== Node.TEXT_NODE)
      return null
    node = prev
    offset = (prev.textContent || '').length
  }
  if (node.nodeType !== Node.TEXT_NODE)
    return null
  const before = (node.textContent || '').slice(0, offset)
  const matched = before.match(/@([^\s@]*)$/)
  if (!matched || matched.index === undefined)
    return null
  return { query: matched[1], node: node as Text, start: matched.index, end: offset }
}

function formatKeyEvent(event: KeyboardEvent): string | null {
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) {
    return null
  }
  const parts: string[] = []
  if (event.ctrlKey) parts.push('Ctrl')
  if (event.altKey) parts.push('Alt')
  if (event.shiftKey) parts.push('Shift')
  if (event.metaKey) parts.push('Cmd')
  const key = event.key.length === 1 ? event.key.toUpperCase() : event.key
  parts.push(key)
  return parts.join('+')
}

function memberTag(member: IGroupMember): { tag: string, tagType: MentionCandidate['tagType'] } {
  if (member.userType === 3)
    return { tag: '数字伙伴', tagType: 'bot' }
  if (member.role === 2)
    return { tag: '群主', tagType: 'owner' }
  if (member.role === 1)
    return { tag: '管理员', tagType: 'admin' }
  return { tag: '', tagType: 'admin' }
}

export default defineComponent({
  name: 'ChatEditor',
  components: { BeaverImage },
  setup() {
    const messageViewStore = useMessageViewStore()
    const conversationStore = useConversationStore()
    const groupStore = useGroupStore()
    const groupMemberStore = useGroupMemberStore()
    const userStore = useUserStore()
    const inputRef = ref<HTMLDivElement | null>(null)
    const sendMessageKey = ref('')
    const mentionOpen = ref(false)
    const mentionQuery = ref('')
    const mentionIndex = ref(0)
    const mentionMembers = ref<IGroupMember[]>([])
    const canMentionAll = ref(false)
    let mentionCaret: MentionCaret | null = null

    const mentionList = computed<MentionCandidate[]>(() => {
      const keyword = mentionQuery.value.trim().toLowerCase()
      const selfId = userStore.getUserId
      const items: MentionCandidate[] = []

      if (canMentionAll.value && (!keyword || '所有人全体成员all'.includes(keyword))) {
        items.push({
          key: '__all__',
          name: '所有人',
          avatar: '',
          tag: '全体成员',
          tagType: 'owner',
          atAll: true,
        })
      }

      const members = mentionMembers.value
        .filter((member) => {
          if (member.status !== 1 || member.userId === selfId)
            return false
          if (!keyword)
            return true
          const name = (member.nickName || member.userId).toLowerCase()
          return name.includes(keyword) || member.userId.toLowerCase().includes(keyword)
        })
        .map((member) => {
          const name = member.nickName || member.userId
          const startsWith = keyword ? name.toLowerCase().startsWith(keyword) : false
          return { member, name, startsWith }
        })
        .sort((a, b) => {
          if (a.startsWith !== b.startsWith)
            return a.startsWith ? -1 : 1
          if (a.member.role !== b.member.role)
            return b.member.role - a.member.role
          return a.name.localeCompare(b.name, 'zh-CN')
        })
        .slice(0, 8)

      for (const { member, name } of members) {
        const { tag, tagType } = memberTag(member)
        items.push({
          key: member.userId,
          name,
          avatar: member.avatar || '',
          tag,
          tagType,
          atAll: false,
          userId: member.userId,
        })
      }
      return items
    })

    const hasContent = ref(false)

    const syncHasContent = () => {
      const root = inputRef.value
      if (!root) {
        hasContent.value = false
        return
      }
      hasContent.value = (root.textContent || '').trim().length > 0
        || !!root.querySelector('img.editor-media-node, span.mention-chip')
    }

    // 渲染占位图/加载实际图片
    const hydrateImages = async () => {
      if (!inputRef.value) return
      const images = inputRef.value.querySelectorAll('img.editor-media-node') as NodeListOf<HTMLImageElement>
      for (const img of images) {
        if (!img.src || img.src === window.location.href) {
          const fileUrl = img.getAttribute('data-file-url')
          const type = img.getAttribute('data-type')
          if (fileUrl) {
            const cacheType = type === 'emoji' ? CacheType.USER_AVATAR : CacheType.USER_IMAGE
            const localPath = await window.electron.cache.get(cacheType, fileUrl)
            if (localPath) {
              img.src = localPath
            }
          }
        }
      }
    }

    // 监听 Store 草稿变化并同步到 DOM
    watch(() => messageViewStore.getDraft(messageViewStore.currentChatId || '').html, async (newHtml) => {
      if (inputRef.value && inputRef.value.innerHTML !== newHtml) {
        inputRef.value.innerHTML = newHtml || ''
        syncHasContent()
        await nextTick()
        await hydrateImages()
      }
    })

    const closeMention = () => {
      mentionOpen.value = false
      mentionQuery.value = ''
      mentionIndex.value = 0
      mentionCaret = null
    }

    watch(() => messageViewStore.currentChatId, () => {
      closeMention()
    })

    const refreshMention = async () => {
      const conversationId = messageViewStore.currentChatId
      if (!conversationId || !inputRef.value) {
        closeMention()
        return
      }
      const conversationInfo = conversationStore.getConversationInfo(conversationId)
      if (conversationInfo?.chatType !== 2) {
        closeMention()
        return
      }
      const caret = mentionQueryAtCaret(inputRef.value)
      if (!caret) {
        closeMention()
        return
      }
      const groupId = groupStore.getGroupIdByConversationId(conversationId)
        || (conversationId.startsWith('group_') ? conversationId.slice(6) : '')
      if (!groupId) {
        closeMention()
        return
      }
      if (!groupMemberStore.getMembersByGroupId(groupId).length && !loadingGroups.has(groupId)) {
        loadingGroups.add(groupId)
        try {
          await groupMemberStore.init(groupId)
        }
        finally {
          loadingGroups.delete(groupId)
        }
      }
      mentionMembers.value = groupMemberStore.getMembersByGroupId(groupId)
      const self = mentionMembers.value.find(m => m.userId === userStore.getUserId)
      canMentionAll.value = self?.role === 1 || self?.role === 2
      mentionQuery.value = caret.query
      mentionIndex.value = 0
      mentionCaret = caret
      mentionOpen.value = true
    }

    const pickMention = (candidate: MentionCandidate) => {
      const root = inputRef.value
      const selection = window.getSelection()
      if (!root || !selection)
        return
      const caret = mentionQueryAtCaret(root) || mentionCaret
      if (!caret)
        return
      const parent = caret.node.parentNode
      if (!parent)
        return

      const chip = document.createElement('span')
      chip.className = 'mention-chip'
      chip.setAttribute('contenteditable', 'false')
      chip.setAttribute('data-mention-name', candidate.name)
      if (candidate.atAll)
        chip.setAttribute('data-mention-all', 'true')
      else if (candidate.userId)
        chip.setAttribute('data-mention-user-id', candidate.userId)
      chip.textContent = `@${candidate.name}`

      const full = caret.node.textContent || ''
      const before = full.slice(0, caret.start)
      const after = full.slice(caret.end)
      const needsSpace = !after || !/^\s/.test(after)
      const space = needsSpace ? document.createTextNode(' ') : null
      const afterNode = after ? document.createTextNode(after) : null
      const fragment = document.createDocumentFragment()
      if (before)
        fragment.appendChild(document.createTextNode(before))
      fragment.appendChild(chip)
      if (space)
        fragment.appendChild(space)
      if (afterNode)
        fragment.appendChild(afterNode)
      parent.replaceChild(fragment, caret.node)

      const next = document.createRange()
      if (space)
        next.setStart(space, 1)
      else if (afterNode)
        next.setStart(afterNode, 0)
      else
        next.setStart(parent, Array.from(parent.childNodes).indexOf(chip) + 1)
      next.collapse(true)
      selection.removeAllRanges()
      selection.addRange(next)
      closeMention()
      onInput()
    }

    const onInput = () => {
      if (!inputRef.value || !messageViewStore.currentChatId) return
      syncHasContent()
      messageViewStore.updateDraft(messageViewStore.currentChatId, {
        html: inputRef.value.innerHTML
      })
      void refreshMention()
    }

    const clear = () => {
      if (inputRef.value) inputRef.value.innerHTML = ''
      hasContent.value = false
      if (messageViewStore.currentChatId) {
        messageViewStore.clearDraft(messageViewStore.currentChatId)
      }
    }

    // 核心发送逻辑
    const sendMixedContent = async () => {
      if (!inputRef.value) return
      const conversationId = messageViewStore.currentChatId
      if (!conversationId) return

      const basicMessages = parseEditorDOM(inputRef.value)
      if (basicMessages.length === 0) return

      const conversationInfo = conversationStore.getConversationInfo(conversationId)
      const chatType = conversationInfo?.chatType === 2 ? 'group' : 'private'
      const replyTo = messageViewStore.replyingTo

      for (let i = 0; i < basicMessages.length; i++) {
        let msg = basicMessages[i]

        if (i === 0 && replyTo) {
          msg = {
            ...msg,
            reply: {
              originMsgId: replyTo.messageId,
              originSeq: replyTo.seq ?? 0,
              originPreview: generateMessagePreview(replyTo.msg),
            }
          }
        }

        await ChatCore.sendMessage(conversationId, msg, chatType)
      }

      if (replyTo) messageViewStore.setReplyingTo(null)
      clear()
    }

    // 统一处理键盘事件
    const onKeydown = async (e: KeyboardEvent) => {
      if (mentionOpen.value && mentionList.value.length) {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          mentionIndex.value = (mentionIndex.value + 1) % mentionList.value.length
          return
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault()
          mentionIndex.value = (mentionIndex.value - 1 + mentionList.value.length) % mentionList.value.length
          return
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault()
          pickMention(mentionList.value[mentionIndex.value])
          return
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          closeMention()
          return
        }
      }

      if (formatKeyEvent(e) === sendMessageKey.value) {
        e.preventDefault()
        if (hasContent.value) {
          await sendMixedContent()
        }
        return
      }

      // Backspace：一次删除 contenteditable=false 的图片或 @提及胶囊
      if (e.key === 'Backspace' && inputRef.value) {
        const sel = window.getSelection()
        if (!sel || sel.rangeCount === 0) return
        const range = sel.getRangeAt(0)
        if (!range.collapsed) return

        let target: Node | null = null
        if (range.startOffset === 0) {
          const prev = range.startContainer.previousSibling
          if (isMediaNode(prev) || isMentionChip(prev))
            target = prev
        }
        if (!target) {
          const node = range.startContainer.childNodes[range.startOffset - 1]
          if (isMediaNode(node) || isMentionChip(node))
            target = node
        }

        if (target) {
          e.preventDefault()
          const parent = target.parentNode
          const index = parent ? Array.from(parent.childNodes).indexOf(target) : 0
          const nextSibling = target.nextSibling
          parent?.removeChild(target)
          if (isMentionChip(target) && nextSibling?.nodeType === Node.TEXT_NODE && nextSibling.textContent === ' ') {
            parent?.removeChild(nextSibling)
          }
          if (parent) {
            const caret = document.createRange()
            const prev = parent.childNodes[index - 1]
            if (prev && prev.nodeType === Node.TEXT_NODE)
              caret.setStart(prev, prev.textContent?.length || 0)
            else
              caret.setStart(parent, Math.min(index, parent.childNodes.length))
            caret.collapse(true)
            sel.removeAllRanges()
            sel.addRange(caret)
          }
          if (messageViewStore.currentChatId) {
            messageViewStore.updateDraft(messageViewStore.currentChatId, {
              html: inputRef.value.innerHTML
            })
          }
          onInput()
        }
      }
    }

    const onPaste = async (e: ClipboardEvent) => {
      const files = getFilesFromClipboardEvent(e)
      if (files.length > 0) {
        e.preventDefault()
        try {
          const conversationId = messageViewStore.currentChatId
          if (!conversationId) return

          const conversationInfo = conversationStore.getConversationInfo(conversationId)
          const chatType = conversationInfo?.chatType === 2 ? 'group' : 'private'

          for (const file of files) {
            const res = await uploadFile(file)

            // 策略：只有图片进输入框，其他（视频、文件等）全部直接发送
            if (res.type === 'image') {
              messageViewStore.appendMediaToDraft({
                type: res.type,
                fileUrl: res.fileUrl,
                info: {
                  size: res.size,
                  width: res.style?.width,
                  height: res.style?.height,
                  thumbnailUrl: res.thumbnailUrl
                }
              })
            } else {
              const mediaUrl = res.fileUrl
              const msg: IMessageMsg = {
                type: res.type === 'video' ? MessageType.VIDEO
                  : (res.type === 'audio' ? MessageType.AUDIO_FILE : MessageType.FILE),
                videoMsg: res.type === 'video' ? {
                  fileUrl: mediaUrl,
                  width: res.style?.width || 0,
                  height: res.style?.height || 0,
                  duration: res.style?.duration || 0,
                  thumbnailUrl: res.thumbnailUrl
                } : null,
                fileMsg: res.type === 'file' ? {
                  fileUrl: mediaUrl,
                  fileName: res.originalName || 'file',
                  size: res.size || 0,
                  mimeType: ''
                } : null,
                audioFileMsg: res.type === 'audio' ? {
                  fileUrl: mediaUrl,
                  fileName: res.originalName || 'audio',
                  duration: res.style?.duration || 0,
                  size: res.size || 0
                } : null
              }
              await ChatCore.sendMessage(conversationId, msg, chatType)
            }
          }
        } catch (err) {
          logger.error({ text: '粘贴处理失败', data: { error: err } })
        }
      }
    }

    const onFocus = () => {
      messageViewStore.setEmojiShow(false)
    }

    const setContent = (text: string) => {
      if (messageViewStore.currentChatId) {
        messageViewStore.updateDraft(messageViewStore.currentChatId, { html: text })
      }
    }

    const focus = () => {
      inputRef.value?.focus()
    }

    onMounted(async () => {
      const settings = await requirePluginApi<ISettingsReader>('settings').get()
      sendMessageKey.value = settings.keyboard.sendMessage
      const draft = messageViewStore.getDraft(messageViewStore.currentChatId || '')
      if (inputRef.value) {
        inputRef.value.innerHTML = draft.html || ''
        syncHasContent()
        await nextTick()
        await hydrateImages()
      }
    })

    return {
      inputRef,
      hasContent,
      mentionOpen,
      mentionList,
      mentionIndex,
      pickMention,
      onInput,
      onKeydown,
      onFocus,
      onPaste,
      clear,
      focus,
      setContent,
      send: sendMixedContent,
      CacheType,
    }
  }
})
</script>

<style lang="less" scoped>
.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: visible;

  .mention-panel {
    position: absolute;
    left: 0;
    bottom: calc(100% + 8px);
    width: 320px;
    z-index: 120;
    background: #FFFFFF;
    border: 1px solid #EBEEF5;
    border-radius: 10px;
    box-shadow: 0 10px 32px rgba(31, 35, 41, 0.14);
    overflow: hidden;
    animation: mention-panel-in 0.12s ease-out;

    .mention-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px 8px;
      border-bottom: 1px solid #F2F4F7;

      .mention-panel-title {
        font-size: 12px;
        font-weight: 600;
        color: #636E72;
      }

      .mention-panel-hint {
        font-size: 11px;
        color: #B2BEC3;
      }
    }

    .mention-panel-list {
      max-height: 288px;
      overflow-y: auto;
      padding: 6px;

      &::-webkit-scrollbar {
        width: 5px;
      }

      &::-webkit-scrollbar-thumb {
        background: rgba(178, 190, 195, 0.5);
        border-radius: 3px;
      }
    }

    .mention-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 7px 10px;
      border: none;
      border-radius: 7px;
      background: transparent;
      cursor: pointer;
      text-align: left;
      transition: background 0.12s;

      &.active,
      &:hover {
        background: #FFF4EE;
      }
    }

    .mention-avatar {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
      background: #F5F7FA;

      :deep(img) {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      &--all {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #FF9A6B, #FF7D45);
        color: #FFFFFF;
      }
    }

    .mention-all-icon {
      font-size: 17px;
      font-weight: 700;
      line-height: 1;
    }

    .mention-name {
      flex: 1;
      min-width: 0;
      font-size: 13px;
      font-weight: 500;
      color: #2D3436;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .mention-tag {
      flex-shrink: 0;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      line-height: 1.3;

      &--owner {
        background: #FFF0E8;
        color: #F0642D;
      }

      &--admin {
        background: #EDF3FF;
        color: #4B7BE5;
      }

      &--bot {
        background: #F0EBFF;
        color: #7B5CE6;
      }
    }

    .mention-enter {
      flex-shrink: 0;
      font-size: 13px;
      color: #FF7D45;
      font-weight: 600;
    }
  }
}

@keyframes mention-panel-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.input-row {
  display: flex;
  align-items: center;
  flex: 1;
  position: relative;
  overflow: hidden;

  .message-input {
    resize: none;
    width: 100%;
    height: 100%;
    font-size: 14px;
    line-height: 1.6;
    border: none;
    color: #2D3436;
    border-radius: 6px;
    overflow-y: auto;
    display: block;
    word-wrap: break-word;
    word-break: break-word;
    white-space: pre-wrap;
    max-width: 100%;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background-color: rgba(178, 190, 195, 0.5);
      border-radius: 3px;

      &:hover {
        background-color: rgba(178, 190, 195, 0.8);
      }
    }

    &:focus {
      outline: none;
      background: #FFFFFF;
    }

    :deep(.mention-chip) {
      display: inline-block;
      padding: 0 5px;
      margin: 0 1px;
      border-radius: 4px;
      background: #FFF0E8;
      color: #F0642D;
      font-weight: 500;
      line-height: 1.45;
      vertical-align: baseline;
      user-select: none;
      cursor: default;
    }
  }

  .placeholder {
    position: absolute;
    left: 1px;
    top: 1px;
    color: #B2BEC3;
    pointer-events: none;
    font-size: 14px;
  }
}
</style>
