/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { clipboard, ClipboardItem } from 'electron'
import Screenshots from 'electron-screenshots'
import Logger from 'mainModule/utils/logger'
const logger = new Logger('utils-capture')

type ScreenshotsOkEvent = { preventDefault: () => void }

/** 选区截屏插件单例（复用窗口加快二次打开），首次调用 getScreenshots 时创建 */
let screenshotsInstance: InstanceType<typeof Screenshots> | null = null

export function getScreenshots(): InstanceType<typeof Screenshots> {
  logger.info({ text: 'getScreenshots 开始' })
  if (!screenshotsInstance) {
    screenshotsInstance = new Screenshots({ singleWindow: true })
    screenshotsInstance.on('ok', (event: ScreenshotsOkEvent, buffer: Buffer) => {
      event.preventDefault()
      void clipboard.write([
        new ClipboardItem({
          'image/png': new Blob([new Uint8Array(buffer)], { type: 'image/png' }),
        }),
      ]).catch((e) => {
        logger.error({ text: '截图写入剪贴板失败', data: { error: (e as Error)?.message } })
      })
      void screenshotsInstance?.endCapture()
    })
  }
  return screenshotsInstance
}
