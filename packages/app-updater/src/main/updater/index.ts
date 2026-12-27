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

import type { WebContents } from 'electron'
import type {
  IUpdateActionResult,
  IUpdateDownloadPayload,
  UpdateDownloadState,
} from '@beaver-im/beaver/common'
import { getBaseUrl } from '@beaver-im/beaver'
import { UpdateCommand } from '@beaver-im/beaver/common'
import { Logger } from '@beaver-im/beaver/main'
import { getUpdaterFeedUrl } from '../../common/updater'
import { app } from 'electron'
import { CancellationToken, NsisUpdater, type ProgressInfo } from 'electron-updater'

const logger = new Logger('AutoUpdaterService')

function fail(error: unknown): IUpdateActionResult {
  const code = (error as Error & { code?: string })?.code
  if (code === 'ERR_UPDATER_CHANNEL_FILE_NOT_FOUND')
    return { success: false, message: '当前没有可用更新' }
  if (code === 'ERR_CHECKSUM_MISMATCH')
    return { success: false, message: '安装包校验失败，请稍后重试；若持续失败请联系管理员' }
  return { success: false, message: (error as Error)?.message || '更新服务异常' }
}

function payload(
  state: UpdateDownloadState,
  extra: Partial<IUpdateDownloadPayload> = {},
): IUpdateDownloadPayload {
  return {
    percent: 0,
    transferred: 0,
    total: 0,
    bytesPerSecond: 0,
    state,
    ...extra,
  }
}

/**
 * 更新链路唯一入口：electron-updater 负责 feed 请求、sha512 校验、缓存、差分下载与安装。
 * 主进程只做三件事：把命令翻成 updater 调用、把事件翻成结构化进度、守住"下载完成前不安装"。
 */
class AutoUpdaterService {
  private updater: NsisUpdater | null = null
  private downloadToken: CancellationToken | null = null
  private downloaded = false
  private sender: WebContents | null = null

  /**
   * 延迟构造：process.custom 由宿主 initCustom/loadConfigs 填充，
   * 模块顶层求值时尚未就绪，过早读 getBaseUrl 会落到测试域名。
   */
  private ensureUpdater(): NsisUpdater {
    if (this.updater)
      return this.updater

    const feedUrl = getUpdaterFeedUrl(getBaseUrl())
    const updater = new NsisUpdater({
      provider: 'generic',
      url: feedUrl,
      requestHeaders: {
        deviceId: process.custom.DEVICE_ID,
        deviceMode: 'desktop',
        deviceOs: process.custom.PLATFORM,
        version: app.getVersion(),
      },
    })
    // 保留"用户点立即下载"的 UX；安装时机由 UI 显式触发，退出时不自动装
    updater.autoDownload = false
    updater.autoInstallOnAppQuit = false
    // 6.8.11 默认在未经打包时跳过检查；开发态要能对着本地网关联调
    if (!app.isPackaged)
      updater.forceDevUpdateConfig = true
    this.updater = updater
    this.registerEvents(updater)
    logger.info({ text: '自动更新服务已初始化', data: { feedUrl } })
    return updater
  }

  /**
   * feed 依赖 header.version 做灰度与版本比较，必须每次都取运行时 app.getVersion()。
   * requestHeaders 是 AppUpdater 的可写属性，在请求发出前刷新即可生效。
   */
  private refreshRequestHeaders(): void {
    if (!this.updater)
      return
    this.updater.requestHeaders = {
      deviceId: process.custom.DEVICE_ID,
      deviceMode: 'desktop',
      deviceOs: process.custom.PLATFORM,
      version: app.getVersion(),
    }
  }

  bindSender(webContents: WebContents): void {
    if (!webContents.isDestroyed())
      this.sender = webContents
  }

  async check(): Promise<IUpdateActionResult> {
    try {
      const updater = this.ensureUpdater()
      this.refreshRequestHeaders()
      await updater.checkForUpdates()
      return { success: true }
    }
    catch (error) {
      logger.error({ text: '检查更新失败', data: { message: (error as Error)?.message } })
      return fail(error)
    }
  }

  async download(): Promise<IUpdateActionResult> {
    try {
      if (this.downloaded) {
        this.emitState(payload('completed', { percent: 100 }))
        return { success: true }
      }
      if (this.downloadToken && !this.downloadToken.cancelled)
        return { success: true, message: '下载已在进行中' }

      const updater = this.ensureUpdater()
      this.refreshRequestHeaders()
      // downloadUpdate 依赖 checkForUpdates 填充 updateInfoAndProvider；
      // 主窗的版本 API 不会填充它，所以下载入口必须先向 feed 复核一次。
      const checkResult = await updater.checkForUpdates()
      if (!checkResult?.isUpdateAvailable) {
        const message = '当前没有可用更新'
        this.emitState(payload('failed', { message }))
        return { success: false, message }
      }

      // 自建 token 才能取消；downloadUpdate 默认创建的内部 token 外部拿不到
      this.downloadToken = new CancellationToken()
      await updater.downloadUpdate(this.downloadToken)
      return { success: true }
    }
    catch (error) {
      if ((error as Error)?.name === 'CancellationError')
        return { success: true, message: '下载已取消' }
      logger.error({ text: '下载更新失败', data: { message: (error as Error)?.message } })
      return fail(error)
    }
  }

  cancel(): IUpdateActionResult {
    const token = this.downloadToken
    if (!token || token.cancelled)
      return { success: true, message: '当前没有进行中的下载' }

    token.cancel()
    this.downloadToken = null
    this.emitState(payload('cancelled', { message: '下载已取消' }))
    return { success: true }
  }

  install(): IUpdateActionResult {
    if (!this.downloaded) {
      logger.warn({ text: '安装包尚未下载完成，拒绝安装' })
      return { success: false, message: '安装包尚未下载完成，请等待下载完成后再安装' }
    }
    try {
      // 6.8.11 是位置参数；v27 才改成对象参数，不要混用
      this.updater!.quitAndInstall(false, true)
      return { success: true }
    }
    catch (error) {
      logger.error({ text: '触发安装失败', data: { message: (error as Error)?.message } })
      return fail(error)
    }
  }

  private registerEvents(updater: NsisUpdater): void {
    updater.on('checking-for-update', () => {
      this.emitState(payload('downloading', { message: '正在检查更新…' }))
    })

    updater.on('update-available', () => {
      this.emitState(payload('downloading', { message: '发现新版本，正在准备下载…' }))
    })

    updater.on('update-not-available', () => {
      this.emitState(payload('failed', { message: '当前没有可用更新' }))
    })

    updater.on('download-progress', (progress: ProgressInfo) => {
      this.emitProgress(payload('downloading', {
        percent: progress.percent,
        transferred: progress.transferred,
        total: progress.total,
        bytesPerSecond: progress.bytesPerSecond,
      }))
    })

    updater.on('update-downloaded', () => {
      this.downloaded = true
      this.downloadToken = null
      this.emitState(payload('completed', { percent: 100, message: '下载完成，可以安装' }))
    })

    updater.on('update-cancelled', () => {
      this.downloadToken = null
      this.emitState(payload('cancelled', { message: '下载已取消' }))
    })

    updater.on('error', (error: Error) => {
      this.downloaded = false
      this.downloadToken = null
      // 6.8.11 的 generic provider 把 feed 404 抛成 ERR_UPDATER_CHANNEL_FILE_NOT_FOUND，
      // 而不是发 update-not-available；这里按"无更新"收敛，避免把技术栈信息推给界面。
      const code = (error as Error & { code?: string })?.code
      if (code === 'ERR_UPDATER_CHANNEL_FILE_NOT_FOUND') {
        logger.info({ text: 'feed 返回 404，当前无可用更新' })
        this.emitState(payload('failed', { message: '当前没有可用更新' }))
        return
      }
      if (code === 'ERR_CHECKSUM_MISMATCH') {
        logger.error({ text: '安装包 sha512 校验失败' })
        this.emitState(payload('failed', { message: '安装包校验失败，请稍后重试；若持续失败请联系管理员' }))
        return
      }
      logger.error({ text: '自动更新事件错误', data: { message: error?.message } })
      this.emitState(payload('failed', { message: error?.message || '更新失败，请稍后重试' }))
    })
  }

  private emitProgress(data: IUpdateDownloadPayload): void {
    this.send(UpdateCommand.DOWNLOAD_PROGRESS, data)
  }

  private emitState(data: IUpdateDownloadPayload): void {
    this.send(UpdateCommand.DOWNLOAD_STATE, data)
  }

  private send(channel: UpdateCommand, data: IUpdateDownloadPayload): void {
    if (!this.sender || this.sender.isDestroyed())
      return
    this.sender.send(channel, data)
  }
}

export default new AutoUpdaterService()
