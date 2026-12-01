/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

/**
 * 聊天「圈子名片」用的 HTTP（名片属于聊天业务，与圈子窗口的 api 互不复用）。
 */
import { getBaseUrl } from 'commonModule/config'
import ajax from 'renderModule/utils/request/ajax'

export function getCircleDetailApi(data: { circleId: string }) {
  return ajax<{
    circleId: string
    name: string
    description: string
    avatar: string
    memberCount: number
    role: number
  }>({
    method: 'GET',
    params: data,
    url: `${getBaseUrl()}/beaver-social/api/social/circle/v1/detail`,
  })
}

export function joinCircleApi(data: { circleId?: string, inviteCode?: string }) {
  return ajax<{ status: number, circleId?: string }>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver-social/api/social/circle/v1/join`,
  })
}

export function resolveCircleInviteApi(data: { code: string }) {
  return ajax<{
    code: string
    circleId: string
    name: string
    avatar: string
    description: string
    memberCount: number
    valid: boolean
    alreadyJoined: boolean
  }>({
    method: 'GET',
    params: data,
    url: `${getBaseUrl()}/beaver-social/api/social/circle/v1/invite_code`,
  })
}
