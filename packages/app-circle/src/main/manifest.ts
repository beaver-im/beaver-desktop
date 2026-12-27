/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const circleManifest: IPluginManifest = {
  id: 'circle',
  html: { kind: 'npm', specifier: '@beaver-im/app-circle/circle.html' },
  name: 'Beaver Circle',
  version: '2.1.2',
  description: '圈子窗口 / 表 / datasync / ipc',
}