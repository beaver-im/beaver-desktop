/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import { Logger } from '@beaver-im/beaver/main'
import aiSync from './sync'

const logger = new Logger('AiDatasync')

/** 挂到宿主 DataSyncManager：登录后 autoSync 会跑到这里 */
export const aiDatasync = new class AiDatasync {
  async checkAndSync() {
    logger.info({ text: 'checkAndSync 开始' })
    await aiSync.checkAndSync()
  }
}()
