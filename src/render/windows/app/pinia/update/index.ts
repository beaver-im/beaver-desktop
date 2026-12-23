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

import type { IGetLatestVersionRes } from 'commonModule/type/ajax/update'
import { UPDATE_APP_ID, UPDATE_ARCH_ID, UPDATE_PLATFORM_ID } from '@beaver-im/app-updater/common/updater'
import { defineStore } from 'pinia'
import Logger from 'renderModule/utils/logger'
import { getLatestVersionApi } from 'renderModule/api/update'

const logger = new Logger('UpdateStore')

/**
 * @description: 更新状态管理
 * 简化的更新检查，只需要知道是否有更新
 */
export const useUpdateStore = defineStore('update', {
  state: () => ({
    updateInfo: {} as IGetLatestVersionRes,

  }),

  actions: {
    /**
     * @description: 初始化更新检查（应用启动时调用）
     */
    async init() {
      try {
        await this.checkUpdate()
      }
      catch (error) {
        logger.warn({ text: '初始化更新检查失败', data: { error: (error as Error)?.message } })
      }
    },

    /**
     * @description: 检查更新
     */
    async checkUpdate() {
      try {
        const response = await getLatestVersionApi({
          appId: UPDATE_APP_ID,
          platformId: UPDATE_PLATFORM_ID,
          archId: UPDATE_ARCH_ID,
        })

        if (response.code === 0 && response.result) {
          this.updateInfo = response.result
        }
      }
      catch (error) {
        logger.error({ text: '检查更新异常', data: { error: (error as Error)?.message } })
      }
    },

    /**
     * @description: 开始更新（打开更新窗口）
     */
    async startUpdate() {
      logger.info({ text: '开始更新，打开更新窗口', data: { hasUpdate: this.updateInfo?.hasUpdate } })
      // 通过IPC通知主进程打开更新窗口
      await electron.window?.openWindow('updater', {
        params: {
          hasUpdate: this.updateInfo.hasUpdate,
          forceUpdate: this.updateInfo.forceUpdate,
          version: this.updateInfo.version,
          fileUrl: this.updateInfo.fileUrl,
          size: this.updateInfo.size,
          description: this.updateInfo.description,
          releaseNotes: this.updateInfo.releaseNotes,
          type: this.updateInfo.type,
        },
      })
    },
  },
})
