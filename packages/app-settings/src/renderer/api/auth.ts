/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type {
  IGetDevicesRes,
  IKickDeviceReq,
  IKickDeviceRes,
} from '../../common/type/ajax/auth'
import { ajax, getBaseUrl } from '@beaver-im/beaver/renderer'

/**
 * @description: 获取登录设备列表
 */
export const getDevicesApi = () => {
  return ajax<IGetDevicesRes>({
    method: 'GET',
    url: `${getBaseUrl()}/beaver/api/account/auth/v1/devices`,
  })
}

/**
 * @description: 踢下线指定设备
 */
export const kickDeviceApi = (data: IKickDeviceReq) => {
  return ajax<IKickDeviceRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/account/auth/v1/kick_device`,
  })
}
