/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const aboutManifest: IPluginManifest = {
  id: 'about',
  html: { kind: 'npm', specifier: '@beaver-im/app-about/about.html' },
  name: 'Beaver About',
  version: '2.1.2',
  description: '开源致谢 about 窗口',
}