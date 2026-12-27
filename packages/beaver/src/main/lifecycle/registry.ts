/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/** 登录后钩子：插件在 activate 时自注册，宿主登录流程只跑注册列表，不点名业务包 */
export type PostLoginHook = () => void | Promise<void>
/** 数据同步钩子：WS 连通后的 autoSync 阶段执行 */
export type DataSyncHook = () => void | Promise<void>

const postLoginHooks: PostLoginHook[] = []
const dataSyncHooks: DataSyncHook[] = []

export function registerPostLoginHook(hook: PostLoginHook): void {
  if (!postLoginHooks.includes(hook))
    postLoginHooks.push(hook)
}

export async function runPostLoginHooks(): Promise<void> {
  for (const hook of postLoginHooks)
    await hook()
}

export function registerDataSyncHook(hook: DataSyncHook): void {
  if (!dataSyncHooks.includes(hook))
    dataSyncHooks.push(hook)
}

export async function runDataSyncHooks(): Promise<void> {
  for (const hook of dataSyncHooks)
    await hook()
}
