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

import type {
  IChatSyncReq,
  IChatSyncRes,
  IGetConversationsListByIdsReq,
  IGetConversationsListByIdsRes,
  IGetUserConversationSettingsListByIdsReq,
  IGetUserConversationSettingsListByIdsRes,
  IUpdateReadSeqReq,
  IUpdateReadSeqRes,
} from 'commonModule/type/ajax/chat'
import { getBaseUrl } from 'commonModule/config'
import ajax from 'mainModule/utils/request/request'

/**
 * @description: 某个会话的聊天数据同步
 */
export const chatSyncApi = (data: IChatSyncReq) => {
  return ajax<IChatSyncRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/message/chat/v1/sync`,
  })
}

/**
 * @description: 批量获取会话数据
 */
export const getConversationsListByIdsApi = (data: IGetConversationsListByIdsReq) => {
  return ajax<IGetConversationsListByIdsRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/message/chat/v1/get_conversations_list_by_ids`,
  })
}

/**
 * @description: 批量获取用户会话设置数据
 */
export const getUserConversationSettingsListByIdsApi = (data: IGetUserConversationSettingsListByIdsReq) => {
  return ajax<IGetUserConversationSettingsListByIdsRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/message/chat/v1/get_user_conversation_settings_list_by_ids`,
  })
}

/**
 * @description: 同步已读游标到服务端
 */
export const updateReadSeqApi = (data: IUpdateReadSeqReq) => {
  return ajax<IUpdateReadSeqRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/message/chat/v1/update_read_seq`,
  })
}
