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

import type { IUserSettings, KeyboardActionId } from '../../../../common/type/settings'
import { SettingsCommand } from '../../../../common/type/ipc/command'
import { Logger, registerKeyboardBinding, store } from '@beaver-im/beaver/main'
import { getUserSettingsApi } from '../../../api/user'

const logger = new Logger('SettingsHandler')

class SettingsHandler {
  applyLocal() {
    const settings = store.get('settings') as IUserSettings | undefined
    if (!settings?.keyboard) {
      return
    }
    this.registerKeyboard(settings)
  }

  async init() {
    try {
      const res = await getUserSettingsApi()
      if (res.code !== 0 || !res.result) {
        return
      }
      this.saveToStore(res.result)
      this.registerKeyboard(res.result)
    }
    catch (error) {
      logger.error({ text: '同步用户设置失败', data: { error: (error as Error)?.message } })
    }
  }

  private registerKeyboard(settings: IUserSettings) {
    ;(Object.keys(settings.keyboard) as KeyboardActionId[]).forEach((actionId) => {
      registerKeyboardBinding(actionId, settings.keyboard[actionId])
    })
  }

  private saveToStore(settings: IUserSettings) {
    store.set('settings', {
      ...settings,
      keyboard: { ...settings.keyboard },
    }, { persist: true })
  }

  async handle(
    _event: Electron.IpcMainEvent | Electron.IpcMainInvokeEvent,
    command: SettingsCommand | string,
    data?: { settings?: IUserSettings },
  ): Promise<IUserSettings | void> {
    switch (command) {
      case SettingsCommand.SETTINGS_INIT:
        this.applyLocal()
        return void 0
      case SettingsCommand.SETTINGS_GET:
        return store.get('settings') as IUserSettings | undefined
      case SettingsCommand.SETTINGS_UPDATE:
        if (!data?.settings) {
          return store.get('settings') as IUserSettings | undefined
        }
        this.saveToStore(data.settings)
        return data.settings
      default:
        logger.error({ text: '设置处理未知命令', data: { command } })
    }
  }
}

export default new SettingsHandler()
