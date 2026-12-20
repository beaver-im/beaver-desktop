/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IApplicationWindow, IApplicationWindowHtml } from '@beaver-im/beaver'
import type { BrowserWindow } from 'electron'
import { createRequire } from 'node:module'
import path from 'node:path'
import Logger from '../utils/logger'
import { getCustom, getDirname } from '../config'
import { store } from '../store'

const logger = new Logger('ApplicationBase')
const require = createRequire(import.meta.url)

function devEntryFileName(html: IApplicationWindowHtml): string {
  return html.kind === 'host' ? html.file : path.basename(html.specifier)
}

function resolveProductionHtmlPath(html: IApplicationWindowHtml): string {
  if (html.kind === 'host')
    return path.join(getDirname(), '../dist', html.file)
  return require.resolve(html.specifier)
}

/**
 * 官方能力包 / 宿主窗口的公共基类（loadRender、preload 参数等）。
 * 窗口入口由 IApplicationWindow 声明，禁止从 id 推导 npm 路径。
 */
export default class ApplicationBase {
  protected win!: BrowserWindow
  protected readonly window: IApplicationWindow

  constructor(window: IApplicationWindow) {
    this.window = window
  }

  /** 窗口注册名 / __appName */
  protected get name(): string {
    return this.window.id
  }

  protected loadRender() {
    const { html } = this.window
    logger.info({ text: '开始加载渲染页面', data: { id: this.window.id, html } })
    if (process.env.VITE_DEV_SERVER_URL) {
      const entry = devEntryFileName(html)
      this.win.loadURL(new URL(entry, process.env.VITE_DEV_SERVER_URL).href)
      return
    }
    const htmlPath = resolveProductionHtmlPath(html)
    logger.info({ text: '加载入口 HTML', data: { htmlPath } })
    this.win.loadFile(htmlPath)
  }

  protected loadUrlRender(url: string) {
    this.win.loadURL(url)
  }

  protected init() {
    ;(this.win as any).__appName = this.name
    if (getCustom().tools) {
      // 延迟打开开发者工具，确保窗口完全加载
    }
  }

  protected initEvents() {}

  getPreloadParams() {
    const custom = getCustom()
    return {
      env: custom.env,
      token: store.get('userInfo')?.token,
      devicedId: custom.deviceId,
      deviceMode: 'desktop',
      deviceOs: custom.platform,
      version: custom.version,
      loginMode: custom.loginMode,
      // 仅透传 config.ini 覆盖；默认域名由 common 按 env 解析
      ...(custom.baseUrl ? { baseUrl: custom.baseUrl } : {}),
    }
  }
}