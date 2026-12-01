/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

/**
 * 圈子本地表行（circles 表 / database:circle 通道返回）
 *
 * 主进程写、宿主渲染读、圈子窗口读，三方必须是同一份定义，因此归契约包。
 */
export interface IDBCircle {
  id?: number
  circleId: string
  name: string
  avatar?: string
  description?: string
  creatorId?: string
  memberCount?: number
  role?: number
  joinType?: number
  version?: number
  createdAt?: number
  updatedAt?: number
}

/**
 * AI 本地表行（ai_chats / ai_messages / ai_artifacts）。
 *
 * 数据层归位宿主主进程后，主进程 service 写、AI 窗口渲染层读，因此契约归共同祖先。
 */
export type AiConversationModule = 'workspace' | 'chat' | 'circle' | 'moment'
export const AI_MODULE_WORKSPACE: AiConversationModule = 'workspace'

/** 本地 AI 会话行（ai_chats） */
export interface IDBAiChat {
  chatId: string
  title: string
  spaceId: string | null
  conversationId: string
  topicId: string
  skillId: string
  /** 来源模块；空串=来源不明，不进侧栏 */
  module: AiConversationModule | ''
  /** 本会话绑定的编排来源，只存 id（名字/头像按 experts / teams 查） */
  agentId: string
  roleId: string
  teamId: string
  /** 毫秒，侧栏排序 */
  timestamp: number
  createdAt?: number
  updatedAt?: number
}

/** 本地 AI 消息行（ai_messages） */
export interface IDBAiMessage {
  messageId: string
  chatId: string
  role: 'user' | 'assistant'
  content: string
  /** JSON 字符串：IAiToolStep[] */
  toolsJson: string
  timestamp: number
  createdAt?: number
}

/** 本地 AI 产物行（ai_artifacts） */
export interface IDBAiArtifact {
  artifactId: string
  chatId: string
  name: string
  type: 'md' | 'html'
  content: string
  path: string
  timestamp: number
  createdAt?: number
}
