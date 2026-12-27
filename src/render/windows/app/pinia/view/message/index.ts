/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import type { IChatHistory } from 'commonModule/type/ajax/chat'
import { CacheType } from 'commonModule/type/cache/cache'
import { ChatType } from 'commonModule/utils/conversation/chatType'
import { defineStore } from 'pinia'
import { AudioPlayer } from 'renderModule/core/media/audio'
import { calculateImageSize } from 'renderModule/utils/image/index'
import Logger from 'renderModule/utils/logger'
import { useConversationStore } from '../../conversation/conversation'
import { useGroupStore } from '../../group/group'
import { useGroupMemberStore } from '../../group/group-member'
import { useMessageStore } from '../../message/message'

const logger = new Logger('pinia-view-message')


/**
 * @description: 消息视图状态管理
 * 负责当前会话切换及对应会话数据（元数据、历史消息、群成员、已读状态）的统一编排
 */
export const useMessageViewStore = defineStore('useMessageViewStore', {
  state: () => ({
    /**
     * @description: 当前选中的会话ID
     */
    currentChatId: null as string | null,
    /**
     * @description: 消息页是否处于激活状态（路由离开后为 false，此时不做自动已读）
     */
    chatViewActive: false,
    /**
     * @description: 当前正在引用/回复的消息，null 表示无引用
     */
    replyingTo: null as IChatHistory | null,
    /**
     * @description: 是否处于多选模式
     */
    isMultiSelectMode: false,
    /**
     * @description: 多选模式下已选中的消息ID列表，最多 99 条
     */
    selectedMessageIds: [] as string[],
    /**
     * @description: 是否显示表情面板
     */
    showEmoji: false,
    /**
     * @description: 是否显示当前会话 AI 助手侧栏
     */
    showAiAssistant: false,
    /**
     * @description: 聊天输入框高度
     */
    inputHeight: 151,
    /**
     * @description: 各个会话的草稿内容 (HTML + 回复状态)
     */
    drafts: new Map<string, {
      html: string
      replyingTo: IChatHistory | null
    }>(),
  }),

  actions: {
    /**
     * @description: 获取指定会话的草稿
     */
    getDraft(conversationId: string) {
    logger.info({ text: 'getDraft 开始' })
      return this.drafts.get(conversationId) || { html: '', replyingTo: null }
    },

    /**
     * @description: 更新当前会话的草稿 (由编辑器静默调用)
     */
    updateDraft(conversationId: string, content: { html?: string, replyingTo?: IChatHistory | null }) {
    logger.info({ text: 'updateDraft 开始' })
      const current = this.getDraft(conversationId)
      this.drafts.set(conversationId, {
        html: content.html !== undefined ? content.html : current.html,
        replyingTo: content.replyingTo !== undefined ? content.replyingTo : current.replyingTo,
      })

      // 同时更新当前显示的回复状态 (如果就是当前会话)
      if (conversationId === this.currentChatId) {
        if (content.replyingTo !== undefined)
          this.replyingTo = content.replyingTo
      }
    },

    /**
     * @description: 向当前草稿追加媒体内容 (供外部组件直接调用)
     */
    async appendMediaToDraft(data: { type: string, fileUrl: string, info: any }) {
    logger.info({ text: 'appendMediaToDraft 开始' })
      if (!this.currentChatId) return

      const src = await window.electron.cache.get(CacheType.USER_IMAGE, data.fileUrl) || ''

      const { width, height } = (data.info?.width && data.info?.height)
        ? calculateImageSize(data.info.width, data.info.height)
        : { width: 200, height: 200 }

      const imgHtml = `<img src="${src}" data-file-url="${data.fileUrl}" data-type="${data.type}" data-info='${JSON.stringify(data.info)}' class="editor-media-node" style="width:${Math.round(width)}px;height:${Math.round(height)}px;" contenteditable="false">`

      this.updateDraft(this.currentChatId, {
        html: this.getDraft(this.currentChatId).html + imgHtml
      })
    },

    /**
     * @description: 向当前草稿追加文本 (供外部组件调用)
     */
    appendTextToDraft(text: string) {
    logger.info({ text: 'appendTextToDraft 开始' })
      if (!this.currentChatId) return
      this.updateDraft(this.currentChatId, {
        html: this.getDraft(this.currentChatId).html + text
      })
    },

    /**
     * @description: 清除当前会话的草稿
     */
    clearDraft(conversationId: string) {
    logger.info({ text: 'clearDraft 开始' })
      this.drafts.delete(conversationId)
      if (conversationId === this.currentChatId) {
        this.replyingTo = null
      }
    },

    /**
     * @description: 设置表情面板显示状态
     */
    setEmojiShow(show: boolean) {
    logger.info({ text: 'setEmojiShow 开始' })
      this.showEmoji = show
    },

    /**
     * @description: 打开/关闭当前会话 AI 助手侧栏
     */
    setAiAssistantShow(show: boolean) {
      logger.info({ text: 'setAiAssistantShow 开始', data: { show } })
      this.showAiAssistant = show
      if (show)
        this.showEmoji = false
    },

    toggleAiAssistant() {
      this.setAiAssistantShow(!this.showAiAssistant)
    },

    /** 消息页挂载/卸载时切换；只有页面可见且窗口激活时当前会话才算已读 */
    setChatViewActive(active: boolean) {
      this.chatViewActive = active
    },

    /**
     * @description: 设置输入框高度
     */
    setInputHeight(height: number) {
    logger.info({ text: 'setInputHeight 开始' })
      this.inputHeight = height
    },

    /**
     * @description: 设置引用消息（同步更新草稿）
     */
    setReplyingTo(message: IChatHistory | null) {
    logger.info({ text: 'setReplyingTo 开始' })
      this.replyingTo = message
      if (this.currentChatId) {
        this.updateDraft(this.currentChatId, { replyingTo: message })
      }
    },

    /**
     * @description: 进入多选模式，可选择预先选中一条消息
     */
    enterMultiSelect(firstMessageId?: string) {
    logger.info({ text: 'enterMultiSelect 开始' })
      this.isMultiSelectMode = true
      this.selectedMessageIds = firstMessageId ? [firstMessageId] : []
    },

    /**
     * @description: 退出多选模式，清空选中状态
     */
    exitMultiSelect() {
    logger.info({ text: 'exitMultiSelect 开始' })
      this.isMultiSelectMode = false
      this.selectedMessageIds = []
    },

    /**
     * @description: 切换某条消息的选中状态，超出 99 条上限时忽略
     */
    toggleMessageSelect(messageId: string) {
    logger.info({ text: 'toggleMessageSelect 开始' })
      const idx = this.selectedMessageIds.indexOf(messageId)
      if (idx >= 0) {
        this.selectedMessageIds.splice(idx, 1)
        if (this.selectedMessageIds.length === 0)
          this.exitMultiSelect()
      }
      else if (this.selectedMessageIds.length < 99) {
        this.selectedMessageIds.push(messageId)
      }
    },

    /**
     * @description: 设置当前会话，统一完成视图复位、草稿恢复与会话数据加载
     */
    async setCurrentChat(conversationId: string | null) {
      const targetId = conversationId || null
      logger.info({ text: 'setCurrentChat 开始', data: { conversationId: targetId } })
      if (this.currentChatId === targetId)
        return

      AudioPlayer.stop()
      this.exitMultiSelect()
      this.setAiAssistantShow(false)

      if (!targetId) {
        this.currentChatId = null
        this.replyingTo = null
        return
      }

      const draft = this.getDraft(targetId)
      this.currentChatId = targetId
      this.replyingTo = draft.replyingTo

      const conversationStore = useConversationStore()
      const messageStore = useMessageStore()
      const groupStore = useGroupStore()
      const groupMemberStore = useGroupMemberStore()

      let conversation = conversationStore.getConversationInfo(targetId) || null
      if (!conversation) {
        try {
          conversation = await conversationStore.initConversationById(targetId)
        }
        catch (error) {
          logger.error({ text: '初始化会话信息失败', data: { conversationId: targetId, error: (error as Error)?.message } })
        }
      }

      if (this.currentChatId !== targetId)
        return

      await conversationStore.markConversationAsRead(targetId)

      // 圈子会话由 CircleRight 自行拉取动态，不加载 IM 聊天消息
      if (conversation?.chatType === ChatType.CIRCLE)
        return

      try {
        await messageStore.init(targetId)
        if (this.currentChatId !== targetId)
          return

        if (conversation?.chatType === ChatType.GROUP) {
          const groupId = groupStore.getGroupIdByConversationId(targetId)
            || (targetId.startsWith('group_') ? targetId.slice('group_'.length) : targetId)
          await groupMemberStore.init(groupId)
        }
      }
      catch (error) {
        logger.error({ text: '加载会话消息失败', data: { conversationId: targetId, error: (error as Error)?.message } })
      }
    },
  },
})
