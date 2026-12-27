/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { Application } from '../app/application'
import type { IStore } from '../mainStore'

/** 能力包窗口 HTML：与 package.json exports 中的说明符一致，由 Node resolve 定位 dist */
export interface IPluginWindowHtml {
  kind: 'npm'
  specifier: string
}

/** 宿主壳窗口 HTML：文件名相对于宿主 dist/（仅 app / login） */
export interface IHostWindowHtml {
  kind: 'host'
  file: string
}

export type IApplicationWindowHtml = IPluginWindowHtml | IHostWindowHtml

/** 主进程 BrowserWindow 与渲染入口的绑定（id 用于窗口注册名与 __appName） */
export interface IApplicationWindow {
  id: string
  html: IApplicationWindowHtml
}

/** 插件清单（宿主按名单加载）；主窗 application 与 manifest 共用同一窗口契约 */
export interface IPluginManifest extends IApplicationWindow {
  name: string
  version: string
  description?: string
}

/** 主进程 activate 时宿主注入的能力子集 */
export interface IMainActivateContext {
  store: IStore
  getDirname: () => string
  createLogger: (name?: string) => {
    info: (msg: { text: string, data?: any }) => void
    warn: (msg: { text: string, data?: any }) => void
    error: (msg: { text: string, data?: any }) => void
  }
}

/** 主进程插件模块约定：唯一允许的导出形状 */
export interface IMainPluginModule {
  manifest: IPluginManifest
  /**
   * 只有需要向平台注册能力的包才实现；纯 UI 包（只提供窗口）不需要空函数占位。
   */
  activate?: (ctx: IMainActivateContext) => void | Promise<void>
  application?: Application
  extraApplications?: Record<string, Application>
}

/** 插件可自注册的同步模块 */
export interface IDataSyncModule {
  checkAndSync: () => Promise<void>
}

/** 平台注入给插件 preload 工厂的调用口：事件通道归宿主，插件只认 command */
export interface IPluginInvoke {
  invoke: <T = unknown>(command: string, data?: unknown) => Promise<T>
  on: (channel: string, callback: (event: unknown, ...args: any[]) => void) => void
  off: (channel: string, callback: (event: unknown, ...args: any[]) => void) => void
}

/** 插件通过 contextBridge 暴露的方法集合 */
export interface IPluginApi {
  [method: string]: (...args: any[]) => unknown
}

/** 每个插件 preload 入口的唯一导出 */
export type IPluginPreloadFactory = (ipc: IPluginInvoke) => IPluginApi