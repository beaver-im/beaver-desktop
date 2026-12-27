/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/** 插件可见的日志消息形状 */
export interface ILogger {
  [key: string]: any
  text: string
  data?: any | object
}
