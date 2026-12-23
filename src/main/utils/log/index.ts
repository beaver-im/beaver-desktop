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

import type { ILogger } from 'commonModule/type/logger'
import fs from 'node:fs'
import path from 'node:path'
import { CacheType } from 'commonModule/type/cache/cache'
import log4js from 'log4js'
import { reportLogsApi } from 'mainModule/api/log'
import { cacheTypeToFilePath } from 'mainModule/cache/config'
import { getCachePath } from 'mainModule/config'
import { store } from 'mainModule/store'
import moment from 'moment'
import LogConsumer from './buffer-log/log-consumer'


class Log {
  private consumer: LogConsumer | null = null
  private currentDate = ''
  private readonly retentionDays = 7
  private dayCheckTimer: NodeJS.Timeout | null = null

  private getConsumer() {
    if (this.consumer == null) {
      this.consumer = new LogConsumer()
      this.consumer.registerWriter('cloud', {
        write: async (items) => {
          if (!items.length) {
            return
          }
          const res = await reportLogsApi({ logs: items })
          if (res.code !== 0) {
            throw new Error(res.msg || '日志上报失败')
          }
        },
      }, true)
    }
    return this.consumer
  }

  /** 应用级日志目录：BEAVER_CACHE/logs（不按账号分，对标大厂与 Flutter 端） */
  private getLogDir(): string {
    return path.join(getCachePath(), cacheTypeToFilePath[CacheType.LOGS])
  }

  /** 配置 log4js 输出到当天的日志文件，跨天时重新配置 */
  private configureForToday(): void {
    const dateStr = moment().format('YYYY-MM-DD')
    if (dateStr === this.currentDate) {
      return
    }
    this.currentDate = dateStr

    const logDir = this.getLogDir()
    const fullLogPath = path.join(logDir, `${dateStr}.log`)

    log4js.configure({
      appenders: {
        out: { type: 'stdout' },
        main: { type: 'file', filename: fullLogPath },
      },
      categories: {
        default: { appenders: ['out', 'main'], level: 'info' },
      },
    })
  }

  /** 启动清理：删除超过保留期的日志文件 */
  private cleanExpiredLogs(): void {
    const logDir = this.getLogDir()
    if (!fs.existsSync(logDir)) {
      return
    }
    const cutoff = moment().subtract(this.retentionDays, 'days').startOf('day')
    const pattern = /^\d{4}-\d{2}-\d{2}\.log$/
    for (const name of fs.readdirSync(logDir)) {
      if (!pattern.test(name)) {
        continue
      }
      const fileDate = moment(name.replace(/\.log$/, ''), 'YYYY-MM-DD')
      if (fileDate.isBefore(cutoff)) {
        try {
          fs.unlinkSync(path.join(logDir, name))
        } catch {
          // 清理失败不影响启动
        }
      }
    }
  }

  /** 初始化：无参数，日志与账号无关。应用启动时调用一次，常驻进程跨天自动切换。 */
  init(): void {
    const logDir = this.getLogDir()
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true })
    }
    this.configureForToday()
    this.cleanExpiredLogs()

    // 常驻进程跨零点时重新配置到新文件（每分钟检查一次）
    if (this.dayCheckTimer == null) {
      this.dayCheckTimer = setInterval(() => this.configureForToday(), 60_000)
      this.dayCheckTimer.unref()
    }

    this.getConsumer()
  }

  formatLog(level: string, msg: ILogger, moduleName = '', source = 'main') {
    const userInfo = store.get('userInfo')
    return {
      level,
      message: `${JSON.stringify(msg)}`,
      module: moduleName,
      source,
      user_id: userInfo?.userId || '',
      device_id: process.custom.DEVICE_ID,
      platform: process.custom.PLATFORM,
      project_name: "beaver-desktop",
      version: process.custom.VERSION,
      timestamp: Date.now(),
    }
  }

  transformName(source: string, name = '') {
    return `[${source}${name ? `-${name}` : ''}] `
  }

  private pushCloud(level: string, msg: ILogger, moduleName = '', source = 'main') {
    this.getConsumer().consume(this.formatLog(level, msg, moduleName, source))
  }

  info(msg: ILogger, moduleName = '', source = 'main') {
    const message = JSON.stringify(msg)
    console.log('info', this.transformName(source, moduleName) + message)
    this.pushCloud('info', msg, moduleName, source)
    return log4js.getLogger('info').info(this.transformName(source, moduleName) + message)
  }

  warn(msg: ILogger, moduleName = '', source = 'main') {
    const message = JSON.stringify(msg)
    console.warn('warn', this.transformName(source, moduleName) + message)
    this.pushCloud('warn', msg, moduleName, source)
    return log4js.getLogger('warn').warn(this.transformName(source, moduleName) + message)
  }

  error(msg: ILogger, moduleName = '', source = 'main') {
    const message = JSON.stringify(msg)
    console.error('error', this.transformName(source, moduleName) + message)
    this.pushCloud('error', msg, moduleName, source)
    return log4js.getLogger('error').error(this.transformName(source, moduleName) + message)
  }

  async stop(timeout = 3000) {
    if (this.dayCheckTimer != null) {
      clearInterval(this.dayCheckTimer)
      this.dayCheckTimer = null
    }
    if (this.consumer) {
      await this.consumer.stop(timeout)
    }
  }
}

export default new Log()
