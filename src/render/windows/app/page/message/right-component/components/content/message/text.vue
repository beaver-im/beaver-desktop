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
  <div class="text-message-wrapper">
    <div
      class="message-text selectable"
      v-html="formattedContent"
      @click="handleClick"
    />
    <PreviewDialog
      v-if="previewVisible"
      v-model="previewVisible"
      :card-type="previewCardType"
      :id="previewId"
      :expire-at="0"
      :invite-token="previewToken"
    />
  </div>
</template>

<script lang="ts">
import { CardType } from 'commonModule/type/ajax/chat'
import type { IMessageMsg } from 'commonModule/type/ws/message-types'
import Message from '@beaver-im/beaver-ui/message'
import PreviewDialog from './card/components/previewDialog.vue'
import { emojiMap } from 'renderModule/windows/app/utils/emoji'
import { useGroupMemberStore } from 'renderModule/windows/app/pinia/group/group-member'
import { useUserStore } from 'renderModule/windows/app/pinia/user/user'
import { computed, defineComponent, type PropType, ref, watch } from 'vue'
import Logger from 'renderModule/utils/logger'

const logger = new Logger('TextMessage')

// 已触发成员加载的群，避免同一批消息重复查询
const requestedGroups = new Set<string>()

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 在原始文本上按精确的 `@昵称` token 替换为高亮 span，非提及部分保持转义输出。
 * 匹配要求 token 后是空白或文本结尾（发送时胶囊渲染固定跟一个空格）。
 */
function renderMentions(text: string, targets: Map<string, string>, selfId: string) {
  const names = [...targets.keys()].sort((a, b) => b.length - a.length)
  if (!names.length)
    return escapeHtml(text)
  const pattern = new RegExp(`@(?:${names.map(escapeRegExp).join('|')})(?=\\s|$)`, 'g')
  let result = ''
  let lastIndex = 0
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    result += escapeHtml(text.slice(lastIndex, index))
    const name = match[0].slice(1)
    const target = targets.get(name)
    const isMe = target === '__all__' || target === selfId
    result += `<span class="message-mention${isMe ? ' is-me' : ''}">${escapeHtml(match[0])}</span>`
    lastIndex = index + match[0].length
  }
  return result + escapeHtml(text.slice(lastIndex))
}

function parseInviteToken(raw: string): { kind: 'circle' | 'group', token: string } | null {
  const value = raw.trim()
  if (!value)
    return null
  try {
    const uri = new URL(value)
    if (uri.protocol === 'beaver:' && uri.hostname === 'invite') {
      const parts = uri.pathname.split('/').filter(Boolean)
      if ((parts[0] === 'circle' || parts[0] === 'group') && parts[1])
        return { kind: parts[0], token: parts[1] }
    }
    const code = uri.searchParams.get('code')
    if (code) {
      if (/\/api\/circle\/v1\/circle\/invite_code/i.test(uri.pathname))
        return { kind: 'circle', token: code }
      if (/\/api\/group\/v1\/invite_code/i.test(uri.pathname))
        return { kind: 'group', token: code }
    }
  }
  catch (error) {
    logger.warn({ text: '解析邀请链接失败', data: { error: (error as Error)?.message } })
  }
  const circle = value.match(/\/api\/circle\/v1\/circle\/invite_code\?[^#]*code=([^&#]+)/i)
  if (circle)
    return { kind: 'circle', token: decodeURIComponent(circle[1]) }
  const group = value.match(/\/api\/group\/v1\/invite_code\?[^#]*code=([^&#]+)/i)
  if (group)
    return { kind: 'group', token: decodeURIComponent(group[1]) }
  const qqStyle = value.match(/\/q\/(c|g)\/([^/?#]+)/i)
  if (qqStyle)
    return { kind: qqStyle[1].toLowerCase() === 'c' ? 'circle' : 'group', token: qqStyle[2] }
  const legacy = value.match(/\/invite\/(circle|group)\/([^/?#]+)/)
  if (legacy)
    return { kind: legacy[1] as 'circle' | 'group', token: legacy[2] }
  return null
}

export default defineComponent({
  name: 'TextMessage',
  components: { PreviewDialog },
  props: {
    msg: {
      type: Object as PropType<IMessageMsg>,
      required: true,
    },
    /** 群聊时传入所在群 ID，用于按 atUserIds 反查成员昵称做 @ 高亮 */
    groupId: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const previewVisible = ref(false)
    const previewCardType = ref(0)
    const previewId = ref('')
    const previewToken = ref('')
    const groupMemberStore = useGroupMemberStore()
    const userStore = useUserStore()

    // 按需加载群成员（消息文本里的 @昵称 需要反查 atUserIds 对应昵称）
    watch(
      () => props.groupId,
      async (groupId) => {
        if (!groupId || requestedGroups.has(groupId))
          return
        if (groupMemberStore.getMembersByGroupId(groupId).length)
          return
        requestedGroups.add(groupId)
        await groupMemberStore.init(groupId)
        // 拉到空列表说明本次加载失败，放开重试（否则 @ 高亮永久缺失）
        if (!groupMemberStore.getMembersByGroupId(groupId).length)
          requestedGroups.delete(groupId)
      },
      { immediate: true },
    )

    // 昵称 -> 目标 ID（'__all__' 表示 @所有人），只信任消息自带的 atUserIds / atAll
    const mentionTargets = computed(() => {
      const targets = new Map<string, string>()
      const ids = props.msg?.atUserIds || []
      if (props.groupId && ids.length) {
        const members = groupMemberStore.getMembersByGroupId(props.groupId)
        const nickById = new Map(members.map(m => [m.userId, m.nickName || m.userId]))
        for (const id of ids) {
          const name = nickById.get(id)
          if (name)
            targets.set(name, id)
        }
      }
      if (props.msg?.atAll)
        targets.set('所有人', '__all__')
      return targets
    })

    const formattedContent = computed(() => {
      const text = props.msg?.textMsg?.content
      if (!text)
        return ''

      const withMentions = renderMentions(text, mentionTargets.value, userStore.getUserId)

      const withEmojiEscaped = withMentions.replace(/\[[^\]]+\]/g, (match) => {
        const emojiUrl = emojiMap(match)
        if (emojiUrl) {
          return `<img src="${emojiUrl}" alt="${match}" class="message-emoji" draggable="false" />`
        }
        return match
      })

      return withEmojiEscaped.replace(
        /(https?:\/\/[^\s<]+|beaver:\/\/[^\s<]+)/gi,
        url => `<a href="${url}" class="message-link" data-url="${url}">${url}</a>`,
      )
    })

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target || target.tagName !== 'A')
        return
      e.preventDefault()
      const url = target.getAttribute('data-url') || target.getAttribute('href') || ''
      const invite = parseInviteToken(url)
      if (invite) {
        previewCardType.value = invite.kind === 'circle' ? CardType.CIRCLE : CardType.GROUP
        previewToken.value = invite.token
        previewId.value = ''
        previewVisible.value = true
        return
      }
      if (/^https?:\/\//i.test(url)) {
        window.open(url, '_blank')
      }
      else {
        Message.info(url)
      }
    }

    return {
      formattedContent,
      handleClick,
      previewVisible,
      previewCardType,
      previewId,
      previewToken,
    }
  },
})
</script>

<style lang="less" scoped>
.text-message-wrapper {
  display: flex;
  flex-direction: column;
}

.message-text {
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
  color: inherit;
  padding: 5px;
  -webkit-user-select: text;
  user-select: text;
}

:deep(.message-emoji) {
  display: inline-block;
  width: 35px;
  height: 35px;
  vertical-align: middle;
  margin: 0 2px;
  user-select: none;
}

:deep(.message-link) {
  color: #576B95;
  text-decoration: underline;
  cursor: pointer;
  word-break: break-all;
}

:deep(.message-mention) {
  display: inline;
  padding: 1px 4px;
  margin: 0 1px;
  border-radius: 4px;
  color: #F0642D;
  background: #FFF0E8;
  font-weight: 500;
  white-space: nowrap;

  &.is-me {
    color: #FFFFFF;
    background: #FF7D45;
  }
}
</style>
