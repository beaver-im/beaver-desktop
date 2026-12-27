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

import type { AxiosError, AxiosRequestConfig } from 'axios'
import axios from 'axios'
import { v4 as uuidV4 } from 'uuid'
import authHandler from 'mainModule/ipc/render-to-main/auth'
import Logger from 'mainModule/utils/logger/index'
import { getCommonParams } from '../config/header'

const logger = new Logger('ajax')
export interface IResponseSuccessData<T> {
  code: number
  msg: string
  result: T
  /** 请求失败时的 HTTP 状态码（网络错误无此值） */
  status?: number
}

export interface headerRequest {
  [key: string]: string | number
}

// 基础请求配置
const baseRequest = axios.create({
  baseURL: '',
  url: '',
  data: {},
  timeout: 50000, // 请求超时时间,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
  },
  params: {},
})

// 请求拦截器
baseRequest.interceptors.request.use(
  (config) => {
    // 根据进程类型获取不同的headers
    try {
      const electronHeaders = getCommonParams()
      if (electronHeaders) {
        config.headers = {
          ...electronHeaders,
          ...config.headers,
        } as any
      }
    }
    catch {
      // 如果获取失败，继续使用原有headers
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 响应拦截器
baseRequest.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      authHandler.handleLogout()
    }
    return Promise.reject(error)
  },
)

/**
 * 通用AJAX请求函数
 * @param config 请求配置
 * @returns Promise
 */
function ajax<T>(config: AxiosRequestConfig): Promise<IResponseSuccessData<T>> {
  const httpId = uuidV4()
  const currentTime = new Date().getTime()

  // 添加UUID到headers
  config.headers = {
    ...(config.headers || {}),
    uuid: httpId,
  }

  return baseRequest(config)
    .then((response) => {
      const spendTime = new Date().getTime() - currentTime
      let _response = response as unknown as IResponseSuccessData<T>

      if (_response.code === 0) {
        logger.info({
          text: 'ajax接口正常',
          spendTime: `${spendTime}ms`,
          uuid: httpId,
          response: JSON.stringify(response),
          config: JSON.stringify(config),
        })
      }
      else {
        logger.error({
          text: 'ajax状态码异常',
          spendTime: `${spendTime}ms`,
          uuid: httpId,
          response: JSON.stringify(response),
          config: JSON.stringify(config),
        })
      }

      return _response
    })
    .catch((err: AxiosError) => {
      const spendTime = new Date().getTime() - currentTime

      logger.error({
        text: 'ajax接口异常',
        spendTime: `${spendTime}ms`,
        uuid: httpId,
        response: JSON.stringify({
          code: err?.code,
          message: err.message,
        }),
        config: JSON.stringify(config),
      })

      return {
        code: -1,
        msg: err.message,
        status: err.response?.status,
      }
    }) as Promise<IResponseSuccessData<T>>
}

export default ajax
