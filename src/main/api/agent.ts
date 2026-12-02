/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright © 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * beaver-desktop-header-v2
 */

import type { IListAgentMessagesReq, IListAgentMessagesRes, IListAgentTopicsReq, IListAgentTopicsRes } from 'commonModule/type/ajax/agent'
import type { IAjaxResponse } from 'commonModule/type/ajax/common'
import { getBaseUrl } from 'commonModule/config'
import ajax from 'mainModule/utils/request/request'

/** 主进程 datasync：拉取 AI 会话下的 topic 列表 */
export const listAgentTopicsApi = (data: IListAgentTopicsReq): Promise<IAjaxResponse<IListAgentTopicsRes>> => {
  return ajax<IListAgentTopicsRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver-ai/api/agent/sync/v1/list_topics`,
  })
}

/** 主进程 datasync：拉取 topic 下的消息（增量） */
export const listAgentMessagesApi = (data: IListAgentMessagesReq): Promise<IAjaxResponse<IListAgentMessagesRes>> => {
  return ajax<IListAgentMessagesRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver-ai/api/agent/message/v1/list_messages`,
  })
}
