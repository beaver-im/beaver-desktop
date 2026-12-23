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
import workbenchWebContentsView from '../web-contents-view/workbench/workbench'
import { workbenchManifest } from '../manifest'

const logger = new Logger('workbench')

class Workbench extends ApplicationBase implements Application {
  constructor() {
    super(workbenchManifest)
  }

  public createBrowserWindow(): BrowserWindow {
    logger.info({ text: 'createBrowserWindow 开始' })
    this.win = new BrowserWindow({
      width: 1024,
      minWidth: 900,
      height: 726,
      minHeight: 600,
      frame: false,
      resizable: true,
      webPreferences: {
        preload: path.join(getDirname(), './preload/index.mjs'),
        nodeIntegration: false,
        nodeIntegrationInWorker: false,
        contextIsolation: true,
        webSecurity: false,
        devTools: true,
        additionalArguments: [`--custom=${JSON.stringify({ ...this.getPreloadParams() })}`],
      },
    })
    this.win.setFullScreenable(false)
    this.loadRender()
    this.init()
    this.initEvents()
    return this.win
  }

  protected initEvents() {
    logger.info({ text: 'initEvents 开始' })
    this.win.on('close', () => {
      workbenchWebContentsView.detachWindow(this.win)
    })
    this.win.on('hide', () => {
      workbenchWebContentsView.hideAll(this.win)
    })
  }
}

export default new Workbench()
