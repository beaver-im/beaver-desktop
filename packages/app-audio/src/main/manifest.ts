/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const audioManifest: IPluginManifest = {
  id: 'audio',
  html: { kind: 'npm', specifier: '@beaver-im/app-audio/audio.html' },
  name: 'Beaver Audio',
  version: '2.1.2',
  description: '音频播放器窗口',
}