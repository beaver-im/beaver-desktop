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
 *
 * beaver-desktop-header-v2
 */

/** 搜索结果的四类业务域 */
export type SearchResultKind = 'conversation' | 'friend' | 'group' | 'bot'

/** 单个搜索结果项，四类结果共用同一展示结构 */
export interface ISearchResultItem {
  /** 唯一标识，同时用于键盘高亮比对 */
  key: string
  /** 所属业务域 */
  kind: SearchResultKind
  /** 展示名称 */
  name: string
  /** 头像 */
  avatar: string
  /** 副文本（消息预览 / 备注），可为空 */
  subText: string
  /** 会话类型，仅会话与机器人携带，用于渲染类型标签 */
  chatType?: number
  /** 点击后用于打开的目标 ID（会话 ID / 用户 ID） */
  targetId: string
}
