/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type {
  IGetLatestVersionReq,
  IGetLatestVersionRes,
} from '../../common/type/ajax/update'
import { ajax, getBaseUrl } from '@beaver-im/beaver/renderer'

/**
 * @description: 获取最新版本
 */
export const getLatestVersionApi = (data: IGetLatestVersionReq) => {
  return ajax<IGetLatestVersionRes>({
    method: 'POST',
    data,
    url: `${getBaseUrl()}/beaver/api/platform/update_public/v1/latest`,
  })
}
