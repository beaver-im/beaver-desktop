/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IApplicationWindow, IPluginManifest } from '@beaver-im/beaver'

export const searchWindow: IApplicationWindow = {
  id: 'search',
  html: { kind: 'npm', specifier: '@beaver-im/app-search/search.html' },
}

export const verifyWindow: IApplicationWindow = {
  id: 'verify',
  html: { kind: 'npm', specifier: '@beaver-im/app-search/verify.html' },
}

export const searchManifest: IPluginManifest = {
  ...searchWindow,
  name: 'Beaver Search',
  version: '2.1.2',
  description: '搜索好友/群组 + 添加验证窗口',
}