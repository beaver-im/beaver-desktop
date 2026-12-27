/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import type { IMainActivateContext } from '@beaver-im/beaver'

/**
 * 图片查看器插件 activate：无自有 IPC/datasync，仅占位对齐插件契约。
 * 只应由宿主 activatePlugins 调用。
 */
export async function activate(_ctx: IMainActivateContext): Promise<void> {
  // 图片窗口为纯独立窗口，无主进程管道需注册
}
