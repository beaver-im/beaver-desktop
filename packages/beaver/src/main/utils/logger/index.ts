/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { ILogger } from '@beaver-im/beaver'
import { getMainRuntime } from '../../bind'

/** 主进程 Logger 门面（对齐原 mainModule/utils/logger，实现由宿主 bind） */
export default class Logger {
  logName: string

  constructor(name = '') {
    this.logName = name
  }

  info = (msg: ILogger) => {
    this.sendLog('info', msg)
  }

  warn = (msg: ILogger) => {
    this.sendLog('warn', msg)
  }

  error = (msg: ILogger) => {
    this.sendLog('error', msg)
  }

  sendLog = (level: 'info' | 'warn' | 'error', msg: ILogger) => {
    getMainRuntime().logger.send(level, msg, this.logName)
  }
}
