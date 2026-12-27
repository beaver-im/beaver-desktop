/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import Logger from 'mainModule/utils/logger'
import circleSync from './circle'

const logger = new Logger('circle-datasync')

export const circleDatasync = new class CircleDatasync {
  async checkAndSync() {
    logger.info({ text: 'checkAndSync 开始' })
    await circleSync.checkAndSync()
  }
}()
