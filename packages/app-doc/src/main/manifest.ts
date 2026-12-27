/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const docManifest: IPluginManifest = {
  id: 'doc',
  html: { kind: 'npm', specifier: '@beaver-im/app-doc/doc.html' },
  name: 'Beaver Doc',
  version: '2.1.2',
  description: '在线文档协同窗口',
}