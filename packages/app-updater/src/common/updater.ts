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

/**
 * 更新链路的公共标识。服务端四表是全平台决策中心，桌面端只提供
 * appId / platformId / archId 三元组，不自行判断能否升级。
 *
 * 与 package.json 的 build.publish.url 指向同一路径；electron-builder 在
 * 该 URL 后拼 /latest.yml 生成 app-update.yml，运行时由本文件重新计算，
 * 以便 config.ini 的 baseUrl 覆盖对更新链路同样生效。
 */
export const UPDATE_APP_ID = '87c9dc499cc34f32896a4537e66cf65e'
export const UPDATE_PLATFORM_ID = 1
export const UPDATE_ARCH_ID = 1

export const UPDATE_FEED_PATH = `/beaver/api/platform/update_public/v1/feed/${UPDATE_APP_ID}/${UPDATE_PLATFORM_ID}/${UPDATE_ARCH_ID}`

/**
 * 由网关 origin 拼出 generic provider 的 feed 基址。
 * baseUrl 只允许是 origin（协议 + 域名 + 端口），末尾斜杠统一去掉。
 */
export function getUpdaterFeedUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, '')}${UPDATE_FEED_PATH}`
}
