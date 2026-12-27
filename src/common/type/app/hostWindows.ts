/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IApplicationWindow } from '@beaver-im/beaver'

/** 宿主主窗（dist/app.html） */
export const hostAppWindow: IApplicationWindow = {
  id: 'app',
  html: { kind: 'host', file: 'app.html' },
}

/** 宿主登录窗（dist/login.html） */
export const hostLoginWindow: IApplicationWindow = {
  id: 'login',
  html: { kind: 'host', file: 'login.html' },
}