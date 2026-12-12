/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

function clientOs(): string {
  const p = (process.custom.PLATFORM || '').toLowerCase()
  if (p.includes('win'))
    return 'windows'
  if (p.includes('mac') || p === 'darwin')
    return 'macos'
  if (p.includes('linux'))
    return 'linux'
  return p || 'windows'
}

/** 北向公参：device-id + deviceMode + deviceOs */
export function getClientHeaders(): Record<string, string> {
  return {
    'device-id': process.custom.DEVICE_ID,
    deviceMode: 'desktop',
    deviceOs: clientOs(),
  }
}