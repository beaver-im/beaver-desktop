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

// 更新类型枚举
export enum UpdateType {
  FORCE = 1, // 强制更新
  OPTIONAL = 2, // 可选更新
  SILENT = 3, // 静默更新
}

// 上报版本信息请求
export interface IReportVersionReq {
  deviceId: string // 客户端生成的设备唯一标识符
  appId: string // 客户端应用标识（对应 platform 服务的 appId，与 OAuth 的 oauthId 不是一回事）
  platformId: number // 平台ID：1=Windows, 2=MacOS, 3=iOS, 4=Android, 5=HarmonyOS
  archId: number // 架构ID：0=h5, 1=WinX64, 2=WinArm64, 3=MacIntel, 4=MacApple, 5=iOS, 6=Android, 7=HarmonyOS
  version: string // 版本号
}

// 上报版本信息响应
export interface IReportVersionRes {
  message: string
}

// 获取最新版本请求
export interface IGetLatestVersionReq {
  appId: string // 客户端应用标识（对应 platform 服务的 appId，与 OAuth 的 oauthId 不是一回事）
  platformId: number // 平台ID：1=Windows, 2=MacOS, 3=iOS, 4=Android, 5=HarmonyOS
  archId: number // 架构ID：1=WinX64, 2=WinArm64, 3=MacIntel, 4=MacApple, 5=iOS, 6=Android, 7=HarmonyOS
}

// 升级类型差异化配置，与服务端 InstallPackage 同构：只有随升级类型变化的部分才放这里，
// 包的大小与 SHA512 是所有升级类型共有的属性，平铺在响应上。
export interface ISelfHostedPackage {
  blockMapUrl?: string // electron-updater 差分更新块映射地址
  sha512?: string // 安装包 SHA512（base64），electron-updater 写进 latest.yml 并据此校验下载
}

export interface IInstallPackage {
  type?: number // 与响应上的 type 同值冗余，单解析 package 时不用回看外层
  selfHosted?: ISelfHostedPackage // 升级类型=1 自己升级；商店包没有差异化字段，不会出现
}

// 获取最新版本响应
export interface IGetLatestVersionRes {
  hasUpdate: boolean
  forceUpdate?: boolean
  version?: string // 最新版本号
  fileUrl: string // 安装包完整 URL，或商店渠道的跳转地址
  size: number // 安装包字节数，任何升级类型都有
  md5: string // 服务端保留字段；桌面端下载校验由 electron-updater 用 sha512 完成
  description?: string // 版本描述
  releaseNotes?: string // 更新日志
  /** 升级类型：1=自己升级（electron-updater 下载链路），2=商店（跳转应用商店） */
  type?: number
  /** 升级类型差异化配置，商店包或缺失时为空 */
  package?: IInstallPackage
}
