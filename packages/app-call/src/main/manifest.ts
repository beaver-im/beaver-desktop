/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IApplicationWindow, IPluginManifest } from '@beaver-im/beaver'

export const callWindow: IApplicationWindow = {
  id: 'call',
  html: { kind: 'npm', specifier: '@beaver-im/app-call/call.html' },
}

export const callIncomingWindow: IApplicationWindow = {
  id: 'call-incoming',
  html: { kind: 'npm', specifier: '@beaver-im/app-call/call-incoming.html' },
}

export const callManifest: IPluginManifest = {
  ...callWindow,
  name: 'Beaver Call',
  version: '2.1.2',
  description: '音视频通话 + 来电弹窗窗口',
}