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

import type { AxiosResponse } from 'axios'
import type { RenderCommand } from 'commonModule/type/ipc/command'
import { ClipboardCommand } from 'commonModule/type/ipc/command'
import { CacheType } from 'commonModule/type/cache/cache'
import { fileURLToPath } from 'node:url'
import { clipboard, ClipboardItem, nativeImage } from 'electron'
import cacheManager from 'mainModule/cache'
import head from 'mainModule/utils/request/head'
import Logger from 'mainModule/utils/logger'

const logger = new Logger('ClipboardHandler')

type ClipboardData = { fileKey?: string, text?: string }

class ClipboardHandler {
  handle(
    _event: Electron.IpcMainEvent | Electron.IpcMainInvokeEvent,
    command: ClipboardCommand | RenderCommand,
    data: ClipboardData,
  ): boolean | Promise<boolean> {
    switch (command) {
      case ClipboardCommand.COPY_IMAGE:
        return this.copyImage(data.fileKey ?? '')
      case ClipboardCommand.COPY_TEXT:
        return this.copyText(data.text ?? '')
      default:
        return false
    }
  }

  private async copyText(text: string): Promise<boolean> {
    if (!text?.trim())
      return false
    await clipboard.writeText(text)
    return true
  }

  /**
   * 有且只有 2 种情况：本地缓存（file://）或云端 URL（http(s)）
   */
  private async copyImage(fileKey: string): Promise<boolean> {
    if (!fileKey?.trim())
      return false
    try {
      const urlOrPath = await cacheManager.get(CacheType.USER_IMAGE, fileKey)
      let img: Electron.NativeImage | null = null
      logger.info({ text: '获取图片缓存完成', data: { fileKey, urlOrPath } })
      if (urlOrPath.startsWith('file://')) {
        // 本地：缓存文件路径
        const localPath = fileURLToPath(urlOrPath)
        img = nativeImage.createFromPath(localPath)
      }
      else {
        // 云端：在线 URL，用封装好的 head 拉取后写剪贴板
        const res = await head({ url: urlOrPath, method: 'GET', responseType: 'arraybuffer' }).catch(() => null) as AxiosResponse<ArrayBuffer> | null
        if (res?.status === 200 && res.data) {
          const buf = Buffer.from(res.data)
          img = nativeImage.createFromBuffer(buf)
        }
      }

      if (img && !img.isEmpty()) {
        const png = img.toPNG()
        await clipboard.write([
          new ClipboardItem({
            'image/png': new Blob([new Uint8Array(png)], { type: 'image/png' }),
          }),
        ])
        return true
      }
      return false
    }
    catch (e) {
      logger.error({ text: '复制图片到剪贴板失败', data: { fileKey, error: (e as Error)?.message } })
      return false
    }
  }
}

export default new ClipboardHandler()
