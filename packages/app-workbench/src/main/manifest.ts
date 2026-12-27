/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const workbenchManifest: IPluginManifest = {
  id: 'workbench',
  html: { kind: 'npm', specifier: '@beaver-im/app-workbench/workbench.html' },
  name: 'Beaver Workbench',
  version: '2.1.2',
  description: '工作台窗口',
}