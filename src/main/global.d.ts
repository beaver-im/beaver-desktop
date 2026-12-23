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

declare namespace NodeJS {

  interface Process {
    custom: {
      /**
       * @description: 环境变量
       */
      ENV: 'prod' | 'test' | 'dev'
      /**
       * @description: 是否开启工具
       */
      TOOLS: boolean
      /**
       * @description: 设备唯一标识
       */
      DEVICE_ID: string
      /**
       * @description: 应用版本
       */
      VERSION: string

      /**
       * @description: 操作系统平台
       * @values: 'windows' | 'macos' | 'linux'
       */
      PLATFORM: 'windows' | 'macos' | 'linux'
      /**
       * @description: 可选，来自 config.ini 的 baseUrl 覆盖
       */
      BASE_URL?: string
      /**
       * @description: 登录方式，默认 open（开放平台 SDK，身份由开放平台签发）；beaver 为直连主服务自有账号登录
       */
      LOGIN_MODE: 'open' | 'beaver'
    }
  }
}

interface PerformanceMemory {
  jsHeapSizeLimit: number
  totalJSHeapSize: number
  usedJSHeapSize: number
}

interface Performance {
  memory?: PerformanceMemory
}
