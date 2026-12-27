/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/**
 * @beaver-im/beaver — common 层（插件契约类型 + 运行时 config）
 *
 *   .          — 本模块（common）
 *   ./main     — 主进程门面
 *   ./renderer — 渲染进程门面
 */

// ── 插件契约类型 ──
export type * from './type/app/application'
export type * from './type/plugin'
export type * from './type/mainStore'
export type * from './type/ajax'
export type * from './type/ajax/common'
export type * from './type/ajax/circle'
export type * from './type/ajax/file'
export type * from './type/database'
// database.ts 里既有纯类型也有少量值常量（AI_MODULE_WORKSPACE），值需显式导出
export { AI_MODULE_WORKSPACE } from './type/database'
export type * from './type/config'
export type * from './type/logger'

// ── 跨进程共享的通道 / 命令常量（值与类型都对宿主与能力包可见） ──
export * from './type/notification'
export * from './type/ipc'
export * from './type/preload'
export type * from './type/update'

// ── 运行时 config 值（运行时从 process.custom / electron.app 读取环境） ──
export * from './config'
