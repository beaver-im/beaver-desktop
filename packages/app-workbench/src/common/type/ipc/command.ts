/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/**
 * 工作台内嵌视图命令由 @beaver-im/beaver/common 唯一定义：宿主 preload 发起、本包 handler 受理，
 * 两侧不能互引，因此不在这里另写一份枚举。
 */
export { WorkbenchCommand } from '@beaver-im/beaver/common'
