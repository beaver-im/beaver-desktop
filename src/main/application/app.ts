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

import type { Application } from 'commonModule/type/app/application'
import { hostAppWindow } from 'commonModule/type/app/hostWindows'
import path from 'node:path'
import { BrowserWindow } from 'electron'
import { __dirname } from 'mainModule/config'
import { ApplicationBase, installDemoWatermark } from '@beaver-im/beaver/main'
import trayHandler from './tray'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('AppApplication')

class App extends ApplicationBase implements Application {
  declare mainWin: BrowserWindow

  constructor() {
    super(hostAppWindow)
  }

  public createBrowserWindow(): BrowserWindow {
    logger.info({ text: '开始创建应用主窗口' })
    this.win = new BrowserWindow({
      width: 1024,
      height: 726,
      minWidth: 1024,
      minHeight: 726,
      frame: false,
      webPreferences: {
        preload: path.join(__dirname, './preload/index.mjs'), // 引用预加载脚本
        nodeIntegration: false, // 禁用 Node.js
        nodeIntegrationInWorker: false, // 禁用 Worker 中的 Node.js
        contextIsolation: true, // 启用上下文隔离
        webSecurity: false, // false禁用同源策略
        devTools: true, // 是否开启 DevTools
        additionalArguments: [`--custom=${JSON.stringify({ ...this.getPreloadParams() })}`],
      },
    })
    this.win.setFullScreenable(false)
    // 加载渲染器
    this.loadRender()
    // 创建托盘
    trayHandler.init(this.win)
    this.init()
    installDemoWatermark(this.win.webContents, this.name)
    this.initEvents()
    logger.info({ text: '应用主窗口创建完成' })
    return this.win
  }
}

export default new App()
