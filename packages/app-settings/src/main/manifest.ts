/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const settingsManifest: IPluginManifest = {
  id: 'settings',
  html: { kind: 'npm', specifier: '@beaver-im/app-settings/settings.html' },
  name: 'Beaver Settings',
  version: '2.1.2',
  description: '设置窗口',
}