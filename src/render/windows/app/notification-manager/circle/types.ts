/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { NotificationCircleCommand } from '@beaver-im/beaver/common'

export interface INotificationPayload {
  command: NotificationCircleCommand
  data?: any
}
