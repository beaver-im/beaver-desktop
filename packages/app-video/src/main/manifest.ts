/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IPluginManifest } from '@beaver-im/beaver'

export const videoManifest: IPluginManifest = {
  id: 'video',
  html: { kind: 'npm', specifier: '@beaver-im/app-video/video.html' },
  name: 'Beaver Video',
  version: '2.1.2',
  description: '视频播放器窗口',
}