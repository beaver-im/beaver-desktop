/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/** @beaver-im/app-updater 主进程出口（application + activate + manifest + handler） */

export { activate } from './activate'
export { default as application } from './application/updater'
export { default as updaterApplication } from './application/updater'
export { updaterManifest as manifest, updaterManifest } from './manifest'
export { default as updaterHandler } from './ipc/render-to-main/updater'
