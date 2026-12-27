/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/** 插件自注册的通用 IPC 处理器（按 command 字符串集合匹配，不点名业务包） */
export type IpcHandler = (
  event: any,
  command: string,
  data: any,
) => unknown

const ipcHandlers = new Map<string, IpcHandler>()

/** 能力包 activate 时注册自有命令集合的 IPC 处理器（宿主 routeCommand 按 command 命中分发） */
export function registerIpcHandler(commands: string[], handler: IpcHandler): void {
  for (const command of commands)
    ipcHandlers.set(command, handler)
}

export function getIpcHandler(command: string): IpcHandler | undefined {
  return ipcHandlers.get(command)
}
