/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IUserSettingsRes } from '../ajax/user'

/**
 * 设置窗口的 preload 面。
 *
 * 设置是宿主自有窗口（不是第三方能力包），preload 由宿主装配；
 * 命令值来自 @beaver-im/beaver/common 的 SettingsCommand。
 */
export interface ISettingsModule {
  get: () => Promise<IUserSettingsRes>
  update: (settings: IUserSettingsRes) => Promise<IUserSettingsRes>
}
