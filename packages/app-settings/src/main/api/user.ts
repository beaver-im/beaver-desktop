/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IUserSettingsRes } from '../../common/type/ajax/user'
import { ajax, getBaseUrl } from '@beaver-im/beaver/main'

/**
 * @description: 获取用户设置（主进程侧）
 */
export const getUserSettingsApi = () => {
  return ajax<IUserSettingsRes>({
    method: 'GET',
    url: `${getBaseUrl()}/beaver/api/account/user/v1/settings`,
  })
}
