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

import type { Application } from '@beaver-im/beaver'
import path from 'node:path'
import { BrowserWindow } from 'electron'
import { ApplicationBase, Logger, getDirname } from '@beaver-im/beaver/main'
import { callManifest } from '../manifest'

const logger = new Logger('call')

class CallApplication extends ApplicationBase implements Application {
  constructor() {
    super(callManifest)
  }

  public createBrowserWindow(): BrowserWindow {
    logger.info({ text: 'createBrowserWindow 开始' })
    this.win = new BrowserWindow({
      width: 850,
      height: 600,
      minWidth: 360,
      minHeight: 480,
      frame: false,
      resizable: true,
      title: 'Beaver Call',
      webPreferences: {
        preload: path.join(getDirname(), './preload/index.mjs'),
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: false,
        devTools: true,
        additionalArguments: [`--custom=${JSON.stringify({ ...this.getPreloadParams() })}`],
      },
    })

    this.win.center()
    this.win.setAlwaysOnTop(true, 'screen-saver')

    this.loadRender()
    this.init()
    this.initEvents()
    return this.win
  }
}

export default new CallApplication()
