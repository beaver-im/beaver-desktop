/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

export interface IConfig {
  baseUrl: string
  oauthId: string
  env: string
  /** 原始日志 Bucket，对应 log */
  logId: string
}

export interface IConfigs {
  [key: string]: IConfig
}

/** 宿主动态运行时（原 process.custom，bindMain 时注入） */
export interface IHostCustom {
  env: 'prod' | 'test' | 'dev'
  tools: boolean
  deviceId: string
  version: string
  platform: string
  /** 登录方式，open 开放平台 SDK（开放平台签发身份）/ beaver 主服务自有账号 */
  loginMode: 'open' | 'beaver'
  /** 可选，来自 config.ini 的 baseUrl 覆盖 */
  baseUrl?: string
}
