/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type {
  IUpdateUserSettingsReq,
  IUpdateUserSettingsRes,
} from '../../common/type/ajax/user'
import { ajax, getBaseUrl } from '@beaver-im/beaver/renderer'

/**
 * @description: 更新用户设置（渲染侧）
 */
export const updateUserSettingsApi = (data: IUpdateUserSettingsReq) => {
  return ajax<IUpdateUserSettingsRes>({
    data,
    method: 'POST',
    url: `${getBaseUrl()}/beaver/api/account/user/v1/update_settings`,
  })
}
