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

export interface ITextMsg {
  content: string
}

/**
 * 流式增量。不落库、不占 seq。终稿仍走正式消息。
 */
export interface IChatMessageStreamBody {
  streamId: string
  senderId?: string
  conversationId?: string
  delta: string
  seq: number
  done: boolean
  /** Agent 事件名：delta/lg/client_tool/done/error；普通聊天流式可空 */
  event?: string
  /** Agent 事件载荷 JSON 字符串 */
  dataJson?: string
}

export interface IImageMsg {
  fileUrl: string
  width?: number
  height?: number
  size?: number
}

export interface IVideoMsg {
  fileUrl: string
  width?: number
  height?: number
  duration?: number
  thumbnailUrl?: string
  size?: number
}

export interface IFileMsg {
  fileUrl: string
  fileName?: string
  size?: number
  mimeType?: string
}

export interface IEmojiMsg {
  fileUrl: string
  emojiId: string
  packageId: string
  width?: number
  height?: number
}

export interface IAudioFileMsg {
  fileUrl: string
  fileName?: string
  duration?: number
  size?: number
}

/** 回复引用元数据：服务端派生 originSeq/originPreview，不占独立消息类型 */
export interface IReplyRef {
  originMsgId: string
  originSeq: number
  originPreview: string
}

/** 通话锚点消息（type=9），终态由服务端原地更新 */
export interface ICallMsg {
  roomId: string
  callType: number
  callMode: number
  status: number
  duration?: number
}

export interface IVoiceMsg {
  fileUrl: string
  duration?: number
  size?: number
}

export interface IMarkdownMsg {
  content: string
  title?: string
}

export interface ICardMsg {
  cardType: number // 1=个人 2=群 3=圈子
  id: string
  expireAt?: number // 秒，0=不过期
  inviteToken?: string // 分享邀请凭证
}

export interface IMessageMsg {
  type: number
  targetMsgId?: string
  /** 群消息里 @ 到的用户 ID */
  atUserIds?: string[]
  /** 群消息里 @全体成员（仅群主/管理员可发，由服务端校验） */
  atAll?: boolean
  textMsg?: ITextMsg | null
  imageMsg?: IImageMsg | null
  videoMsg?: IVideoMsg | null
  fileMsg?: IFileMsg | null
  voiceMsg?: IVoiceMsg | null
  emojiMsg?: IEmojiMsg | null
  audioFileMsg?: IAudioFileMsg | null
  reply?: IReplyRef | null
  callMsg?: ICallMsg | null
  notificationMsg?: { type: number, actors: string[] } | null
  withdrawMsg?: { originMsgId: string } | null
  forwardMsg?: {
    title: string
    recordId: string
    count: number
    msgList?: IMessageMsg[]
  } | null
  markdownMsg?: IMarkdownMsg | null
  cardMsg?: ICardMsg | null
}

export interface IMessageSender {
  avatar?: string
  nickName?: string
  userId: string
}

export interface IPrivateMessageReceiveBody {
  conversationId: string
  conversationType: number
  createdAt: string
  id?: number
  messageId: string
  msg: IMessageMsg
  msgPreview: string
  sender: IMessageSender
  seq: number
  status?: number
}

export interface IPrivateMessageSyncBody extends IPrivateMessageReceiveBody {}

export interface IChatMessageSendBody {
  conversationId: string
  messageId: string
  msg: IMessageMsg
  chatType: 'private' | 'group'
}

/** @deprecated Use IChatMessageSendBody instead */
export type IPrivateMessageSendBody = IChatMessageSendBody

export interface ITableUpdate {
  table: 'messages' | 'conversations' | 'user_conversations'
  conversationId?: string
  userId?: string
  data: Array<{
    seq?: number
    version?: number
  }>
}

export interface ITableUpdatesBody {
  tableUpdates: ITableUpdate[]
}
