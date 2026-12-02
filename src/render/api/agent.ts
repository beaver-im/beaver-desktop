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
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * beaver-desktop-header-v2
 */

import type {
  IConnectorRevokeReq,
  IConnectorStartOAuthReq,
  IConnectorStartOAuthRes,
  IListAgentMessagesReq,
  IListAgentMessagesRes,
  IListAgentTopicsReq,
  IListAgentTopicsRes,
  IListConnectorsReq,
  IListConnectorsRes,
  IListExpertsReq,
  IListExpertsRes,
  ISendAgentMessageReq,
  ISendAgentMessageRes,
} from 'commonModule/type/ajax/agent'
import type { ISubmitClientToolResultReq } from 'commonModule/type/mcp/clientTool'
import { baseUrl } from 'commonModule/config'
import ajax from 'renderModule/utils/request/ajax'
import Logger from 'renderModule/utils/logger'
const logger = new Logger('agent')

/**
 * @description: 发消息给 Agent（HTTP 只返回 accepted；增量经 IM ws 推）
 */
export const sendAgentMessageApi = (data: ISendAgentMessageReq) => {
  logger.info({ text: 'sendAgentMessageApi 开始' })
  return ajax<ISendAgentMessageRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/message/v1/send_message`,
    data,
  })
}

/**
 * @description: 列某会话下的话题（话题 = AI 上下文边界）
 */
export const listAgentTopicsApi = (data: IListAgentTopicsReq) => {
  return ajax<IListAgentTopicsRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/sync/v1/list_topics`,
    data,
  })
}

/**
 * @description: 拉某话题的历史消息（服务端单一数据源，天然跨端）
 */
export const listAgentMessagesApi = (data: IListAgentMessagesReq) => {
  return ajax<IListAgentMessagesRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/message/v1/list_messages`,
    data,
  })
}

/**
 * @description: 回传本机工具结果（代发确认卡点击后走这里，叫醒服务端挂起的调用）
 */
export const submitAgentToolResultApi = (data: ISubmitClientToolResultReq) => {
  return ajax({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/message/v1/submit_client_tool_result`,
    data,
  })
}

/**
 * @description: 专家中心：列官方预设 + 本人自建专家（走用户面 console）
 */
export const listExpertsApi = (data: IListExpertsReq = {}) => {
  return ajax<IListExpertsRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/console/v1/list_experts`,
    data,
  })
}

/**
 * @description: 连接器中心：列全部连接器声明 + 当前用户授权态
 */
export const listConnectorsApi = (data: IListConnectorsReq = {}) => {
  return ajax<IListConnectorsRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/console/v1/list_connectors`,
    data,
  })
}

/**
 * @description: 发起连接器 OAuth：返回授权 URL，前端开新窗跳转
 */
export const connectorStartOAuthApi = (data: IConnectorStartOAuthReq) => {
  return ajax<IConnectorStartOAuthRes>({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/console/v1/connector_start_oauth`,
    data,
  })
}

/**
 * @description: 撤销连接器授权
 */
export const connectorRevokeApi = (data: IConnectorRevokeReq) => {
  return ajax({
    method: 'POST',
    url: `${baseUrl}/beaver-ai/api/agent/console/v1/connector_revoke`,
    data,
  })
}
