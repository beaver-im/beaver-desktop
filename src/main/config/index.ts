/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { app } from 'electron'
import ini from 'ini'
import { machineIdSync } from 'node-machine-id'


export const __dirname = path.dirname(fileURLToPath(import.meta.url))

export function getUserDataPath(): string {
  return app.getPath('userData')
}

export const getCachePath = () => {
  if (process.env.NODE_ENV === 'development') {
    return path.join(app.getAppPath(), 'BEAVER_CACHE')
  }
  return path.join(getUserDataPath(), 'BEAVER_CACHE')
}

/** 安装目录（生产：exe 旁；开发：工程根，便于读仓库内 config.ini） */
export function getInstallPath(): string {
  if (process.env.NODE_ENV === 'development') {
    // 主进程打包到 dist-electron 后，__dirname 不再是 src/main/config，不能再用相对上溯
    return app.getAppPath()
  }
  return path.dirname(app.getPath('exe'))
}

export function initCustom() {
  const deviceId = machineIdSync()

  let platform: 'windows' | 'macos' | 'linux'
  if (process.platform === 'win32') {
    platform = 'windows'
  }
  else if (process.platform === 'darwin') {
    platform = 'macos'
  }
  else if (process.platform === 'linux') {
    platform = 'linux'
  }
  else {
    platform = 'linux'
  }

  process.custom = {
    ENV: 'prod',
    TOOLS: false,
    DEVICE_ID: deviceId,
    VERSION: app.getVersion(),
    PLATFORM: platform,
    LOGIN_MODE: 'open',
  }
}

export function loadConfigs() {
  const configIni = process.env.NODE_ENV === 'development'
    ? path.join(getInstallPath(), 'config.ini')
    : path.join(getUserDataPath(), 'config.ini')
  loadConfigFile(configIni)
}

function loadConfigFile(configPath: string) {
  if (fs.existsSync(configPath)) {
    try {
      const config = ini.parse(fs.readFileSync(configPath, 'utf-8'))
      if (config.env) {
        process.custom.ENV = config.env
      }
      if (config.tools) {
        process.custom.TOOLS = config.tools
      }
      if (config.baseUrl) {
        const baseUrl = String(config.baseUrl).trim()
        if (baseUrl) {
          process.custom.BASE_URL = baseUrl
        }
      }
      if (config.loginMode) {
        process.custom.LOGIN_MODE = String(config.loginMode).trim() === 'beaver' ? 'beaver' : 'open'
      }
    }
    catch {
    }
  }
}