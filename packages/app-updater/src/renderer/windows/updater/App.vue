<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<template>
  <div class="update-window">
    <header class="update-header">
      <div class="brand">
        <img class="brand__logo" :src="logoImg" alt="海狸">
        <div class="brand__text">
          <div class="brand__title">
            发现新版本
          </div>
          <div class="brand__subtitle">
            更新后即可体验最新功能与安全改进
          </div>
        </div>
      </div>
      <button class="window-close" type="button" aria-label="关闭更新窗口" @click="handleClose">
        <span aria-hidden="true">×</span>
      </button>
    </header>

    <div class="version-strip">
      <span class="version-chip version-chip--old">当前 v{{ currentVersion }}</span>
      <span class="version-arrow" aria-hidden="true">→</span>
      <span class="version-chip version-chip--new">v{{ updateInfo.version || '—' }}</span>
      <span class="release-tag" :class="{ 'release-tag--force': forceUpdate }">
        {{ forceUpdate ? '强制更新' : '推荐更新' }}
      </span>
    </div>

    <section class="notes-card">
      <div class="notes-card__title">
        更新内容
      </div>
      <ul v-if="releaseNotes.length" class="notes-list">
        <li v-for="(note, index) in releaseNotes" :key="index" class="notes-item">
          <span class="notes-dot" aria-hidden="true" />
          <span class="notes-text">{{ note }}</span>
        </li>
      </ul>
      <p v-else class="notes-empty">
        本次更新未附带说明，安装后即可体验新功能。
      </p>
    </section>

    <section class="progress-card" :class="`progress-card--${statusTone}`">
      <div class="progress-head">
        <span class="status-icon">
          <img v-if="statusIcon" :src="statusIcon" alt="">
          <span v-else aria-hidden="true">{{ statusSymbol }}</span>
        </span>
        <span class="progress-head__label">{{ statusMeta.label }}</span>
        <span v-if="!isStoreInstall" class="progress-percent tabular">{{ displayPercent }}<small>%</small></span>
      </div>
      <p class="progress-hint">
        {{ statusMeta.hint }}
      </p>
      <div
        v-if="!isStoreInstall"
        class="progress-track"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="displayPercent"
      >
        <div class="progress-fill" :style="{ width: `${displayPercent}%` }" />
      </div>
      <div v-if="!isStoreInstall" class="progress-stats">
        <div class="stat">
          <span class="stat__label">下载速度</span>
          <span class="stat__value tabular">{{ speedText }}</span>
        </div>
        <div class="stat">
          <span class="stat__label">已下载</span>
          <span class="stat__value tabular">{{ transferredText }}</span>
        </div>
        <div class="stat">
          <span class="stat__label">总大小</span>
          <span class="stat__value tabular">{{ totalText }}</span>
        </div>
      </div>
    </section>

    <footer class="update-footer">
      <div class="footer-meta">
        <span>安装方式：{{ installMethodLabel }}</span>
        <span class="footer-meta__sep">·</span>
        <span>安装包 {{ sizeText }}</span>
      </div>
      <div class="footer-actions">
        <template v-if="isStoreInstall">
          <BeaverButton v-if="!forceUpdate" type="default" size="small" @click="handleClose">
            稍后再说
          </BeaverButton>
          <BeaverButton type="primary" size="small" :disabled="!hasStoreUrl" @click="handleOpenStore">
            前往应用商店
          </BeaverButton>
        </template>
        <template v-else-if="updateStatus === 'idle'">
          <BeaverButton v-if="!forceUpdate" type="default" size="small" @click="handleClose">
            稍后再说
          </BeaverButton>
          <BeaverButton type="primary" size="small" @click="handleDownload">
            <template #icon><img :src="downloadIcon" alt=""></template>
            立即下载
          </BeaverButton>
        </template>
        <template v-else-if="updateStatus === 'downloading'">
          <BeaverButton type="default" size="small" @click="handleCancel">
            取消下载
          </BeaverButton>
        </template>
        <template v-else-if="updateStatus === 'completed'">
          <BeaverButton v-if="!forceUpdate" type="default" size="small" @click="handleClose">
            稍后安装
          </BeaverButton>
          <BeaverButton type="success" size="small" @click="handleInstall">
            <template #icon><img :src="restartIcon" alt=""></template>
            立即安装
          </BeaverButton>
        </template>
        <template v-else-if="updateStatus === 'failed'">
          <BeaverButton type="default" size="small" @click="handleClose">
            关闭
          </BeaverButton>
          <BeaverButton type="primary" size="small" @click="handleRetry">
            <template #icon><img :src="downloadIcon" alt=""></template>
            重试
          </BeaverButton>
        </template>
        <template v-else>
          <BeaverButton type="default" size="small" @click="handleClose">
            关闭
          </BeaverButton>
          <BeaverButton type="primary" size="small" @click="handleRetry">
            <template #icon><img :src="downloadIcon" alt=""></template>
            重新下载
          </BeaverButton>
        </template>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import type {
  IUpdateActionResult,
  IUpdateDownloadPayload,
  UpdateDownloadState,
} from '@beaver-im/beaver/common'
import { NotificationModule } from '@beaver-im/beaver/common'
import BeaverButton from '@beaver-im/beaver-ui/button/index.vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Logger } from '@beaver-im/beaver/renderer'
import logoImg from '../../assets/img/logo/logo.png'
import downloadIcon from '../../assets/image/update/download.svg'
import restartIcon from '../../assets/image/update/restart.svg'

type WindowState = 'idle' | UpdateDownloadState

// 升级类型：1=自己升级（electron-updater 下载链路），2=商店（跳转应用商店）
const UPDATE_TYPE_SELF_HOSTED = 1
const UPDATE_TYPE_STORE = 2

interface UpdateInfo {
  version: string
  fileUrl: string
  size: number
  description: string
  releaseNotes: string
  forceUpdate: boolean
  type: number // 升级类型：1=自己升级，2=商店
}

interface UpdateNotification {
  command: string
  data?: Partial<UpdateInfo>
}

interface UpdateWindowApi {
  app?: { version?: string }
  window?: { closeWindow(): void }
  workbench?: { openExternal(data: { url: string }): Promise<void> }
  notification?: {
    on(module: NotificationModule, callback: (payload: UpdateNotification) => void): void
    off(module: NotificationModule, callback: (payload: UpdateNotification) => void): void
  }
  update?: {
    downloadUpdate(): Promise<IUpdateActionResult>
    cancelUpdate(): Promise<IUpdateActionResult>
    startUpdate(): Promise<IUpdateActionResult>
    onDownloadProgress(handler: (_event: unknown, payload: IUpdateDownloadPayload) => void): void
    offDownloadProgress(handler: (_event: unknown, payload: IUpdateDownloadPayload) => void): void
    onDownloadState(handler: (_event: unknown, payload: IUpdateDownloadPayload) => void): void
    offDownloadState(handler: (_event: unknown, payload: IUpdateDownloadPayload) => void): void
  }
}

const logger = new Logger('UpdaterApp')
const api = electron as UpdateWindowApi | undefined

const updateInfo = ref<UpdateInfo>({
  version: '',
  fileUrl: '',
  size: 0,
  description: '',
  releaseNotes: '',
  forceUpdate: false,
  type: UPDATE_TYPE_SELF_HOSTED,
})
const currentVersion = api?.app?.version || ''
const updateStatus = ref<WindowState>('idle')
const progress = ref<IUpdateDownloadPayload | null>(null)

const forceUpdate = computed(() => !!updateInfo.value.forceUpdate)
const isStoreInstall = computed(() => updateInfo.value.type === UPDATE_TYPE_STORE)
const hasStoreUrl = computed(() => /^https?:\/\//i.test(updateInfo.value.fileUrl.trim()))

const releaseNotes = computed(() => {
  const raw = updateInfo.value.releaseNotes?.trim()
  if (!raw)
    return []
  return raw.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
})

const installMethodLabel = computed(() => (isStoreInstall.value ? '应用商店' : '官方安装包'))

const sizeText = computed(() => formatBytes(updateInfo.value.size))
const displayPercent = computed(() => {
  const value = progress.value?.percent ?? 0
  if (!Number.isFinite(value))
    return 0
  return Math.min(100, Math.max(0, Math.round(value)))
})
const speedText = computed(() => {
  const bytes = progress.value?.bytesPerSecond ?? 0
  return bytes > 0 ? `${formatBytes(bytes)}/s` : '—'
})
const transferredText = computed(() => formatBytes(progress.value?.transferred ?? 0))
const totalText = computed(() => formatBytes(progress.value?.total || updateInfo.value.size))

const statusTone = computed(() => updateStatus.value)
const statusIcon = computed(() => {
  if (updateStatus.value === 'downloading' || updateStatus.value === 'idle')
    return downloadIcon
  if (updateStatus.value === 'completed')
    return restartIcon
  return ''
})
const statusSymbol = computed(() => (updateStatus.value === 'failed' ? '!' : '—'))

const statusMeta = computed(() => {
  if (isStoreInstall.value)
    return {
      label: '商店渠道更新',
      hint: hasStoreUrl.value ? '请前往应用商店完成更新' : '商店地址暂未配置，请联系管理员',
    }
  switch (updateStatus.value) {
    case 'downloading':
      return { label: '正在下载更新', hint: progress.value?.message || '请保持网络畅通，下载完成后会自动提示安装' }
    case 'completed':
      return { label: '下载完成', hint: '安装时应用会先退出再重新启动' }
    case 'failed':
      return { label: '下载失败', hint: progress.value?.message || '网络连接异常，请稍后重试' }
    case 'cancelled':
      return { label: '已取消下载', hint: '可以随时重新开始下载' }
    default:
      return { label: '等待下载', hint: '点击右下角「立即下载」开始获取更新' }
  }
})

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0)
    return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  const text = unit === 0 || value >= 10 ? String(Math.round(value)) : value.toFixed(1)
  return `${text} ${units[unit]}`
}

// 直接作为 on/off 的回调引用，签名必须与 preload 透传的 (event, payload) 一致，退订才生效
function applyDownloadPayload(_event: unknown, payload: IUpdateDownloadPayload) {
  progress.value = payload
  updateStatus.value = payload.state
}

function handleNotification(payload: UpdateNotification) {
  if (payload.command === 'updateUpdater' && payload.data) {
    updateInfo.value = { ...updateInfo.value, ...payload.data }
  }
}

async function handleDownload() {
  updateStatus.value = 'downloading'
  const result = await api?.update?.downloadUpdate()
  if (result && !result.success) {
    updateStatus.value = 'failed'
    progress.value = { ...(progress.value ?? blankProgress()), state: 'failed', message: result.message }
  }
}

async function handleCancel() {
  const result = await api?.update?.cancelUpdate()
  if (!result?.success) {
    logger.warn({ text: '取消下载未成功', data: { message: result?.message } })
  }
  updateStatus.value = 'cancelled'
}

async function handleInstall() {
  const result = await api?.update?.startUpdate()
  if (result && !result.success) {
    updateStatus.value = 'failed'
    progress.value = { ...(progress.value ?? blankProgress()), state: 'failed', message: result.message }
  }
}

function handleRetry() {
  progress.value = null
  void handleDownload()
}

function handleClose() {
  api?.window?.closeWindow()
}

async function handleOpenStore() {
  const url = updateInfo.value.fileUrl.trim()
  if (!/^https?:\/\//i.test(url)) {
    logger.warn({ text: '商店跳转地址不合法', data: { url } })
    return
  }
  await api?.workbench?.openExternal({ url })
}

function blankProgress(): IUpdateDownloadPayload {
  return { percent: 0, transferred: 0, total: 0, bytesPerSecond: 0, state: 'downloading' }
}

onMounted(() => {
  api?.notification?.on(NotificationModule.MEDIA_VIEWER, handleNotification)
  api?.update?.onDownloadProgress(applyDownloadPayload)
  api?.update?.onDownloadState(applyDownloadPayload)
})

onUnmounted(() => {
  api?.notification?.off(NotificationModule.MEDIA_VIEWER, handleNotification)
  api?.update?.offDownloadProgress(applyDownloadPayload)
  api?.update?.offDownloadState(applyDownloadPayload)
})
</script>

<style scoped lang="less">
.update-window {
  width: 480px;
  height: 450px;
  display: flex;
  flex-direction: column;
  background: #F7F8FA;
  color: #2D3436;
  font-family: "SF Pro", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
  user-select: none;
  overflow: hidden;
}

.tabular {
  font-variant-numeric: tabular-nums;
}

.update-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px 20px 12px;
  background: #FFFFFF;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand__logo {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  object-fit: contain;
}

.brand__text {
  min-width: 0;
}

.brand__title {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.2px;
}

.brand__subtitle {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: #8A9399;
}

.window-close {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  margin: -8px -10px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9AA3A8;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease;
}

.window-close:hover {
  background: #F1F3F5;
  color: #2D3436;
}

.window-close:focus-visible {
  outline: 2px solid #FF7D45;
  outline-offset: 2px;
}

.version-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px 6px;
}

.version-chip {
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.version-chip--old {
  background: #ECEFF1;
  color: #7A848A;
}

.version-chip--new {
  background: #FFEDE4;
  color: #E86835;
}

.version-arrow {
  color: #B7C0C6;
  font-size: 12px;
}

.release-tag {
  margin-left: auto;
  padding: 3px 9px;
  border-radius: 6px;
  background: #EDF1F4;
  color: #7A848A;
  font-size: 11px;
  white-space: nowrap;
}

.release-tag--force {
  background: #FFF0E9;
  color: #E86835;
}

.notes-card {
  flex: 1;
  min-height: 0;
  margin: 6px 20px 0;
  padding: 14px 16px;
  border: 1px solid #ECEFF1;
  border-radius: 10px;
  background: #FFFFFF;
  overflow-y: auto;
}

.notes-card__title {
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #2D3436;
}

.notes-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.notes-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-bottom: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: #636E72;
}

.notes-item:last-child {
  margin-bottom: 0;
}

.notes-dot {
  width: 5px;
  height: 5px;
  margin-top: 7px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #FF7D45;
}

.notes-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.notes-empty {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: #9AA3A8;
}

.progress-card {
  margin: 10px 20px 0;
  padding: 12px 14px 13px;
  border: 1px solid #ECEFF1;
  border-radius: 10px;
  background: #FFFFFF;
}

.progress-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #FF7D45;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 700;
}

.status-icon img {
  width: 13px;
  height: 13px;
}

.progress-card--downloading .status-icon {
  background: #6C7BE8;
}

.progress-card--completed .status-icon {
  background: #38A169;
}

.progress-card--failed .status-icon {
  background: #FF5252;
}

.progress-card--cancelled .status-icon {
  background: #AAB2B7;
}

.progress-head__label {
  font-size: 13px;
  font-weight: 600;
}

.progress-percent {
  margin-left: auto;
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
  color: #2D3436;
}

.progress-percent small {
  margin-left: 2px;
  font-size: 12px;
  font-weight: 500;
  color: #9AA3A8;
}

.progress-card--completed .progress-percent {
  color: #38A169;
}

.progress-card--failed .progress-percent {
  color: #FF5252;
}

.progress-hint {
  margin: 6px 0 9px 30px;
  min-height: 17px;
  font-size: 11px;
  line-height: 1.5;
  color: #9AA3A8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.progress-track {
  height: 6px;
  border-radius: 3px;
  background: #EDF0F2;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  width: 0;
  border-radius: 3px;
  background: linear-gradient(90deg, #FFB088 0%, #FF7D45 100%);
  transition: width 220ms cubic-bezier(0.33, 1, 0.68, 1);
}

.progress-card--downloading .progress-fill {
  background: linear-gradient(90deg, #5B8DEF 0%, #8069E8 100%);
}

.progress-card--completed .progress-fill {
  background: linear-gradient(90deg, #68C58A 0%, #38A169 100%);
}

.progress-card--failed .progress-fill {
  background: #FF5252;
}

.progress-card--cancelled .progress-fill {
  background: #AAB2B7;
}

.progress-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 10px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.stat__label {
  font-size: 11px;
  color: #9AA3A8;
}

.stat__value {
  font-size: 12px;
  font-weight: 500;
  color: #4A555B;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.update-footer {
  padding: 12px 20px 16px;
}

.footer-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 11px;
  color: #9AA3A8;
}

.footer-meta__sep {
  color: #C7CED2;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  min-height: 32px;
}

.footer-actions:empty {
  display: none;
}

.footer-actions :deep(.beaver-button__icon img) {
  width: 14px;
  height: 14px;
  object-fit: contain;
}
</style>
