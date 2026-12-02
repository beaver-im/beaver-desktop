/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import type { WebContents } from 'electron'
import Logger from '../logger'

const logger = new Logger('DemoWatermark')

/** 演示版水印文案：集中在此处，正式版移除调用即可。 */
const DEMO_WATERMARK_TEXT = '海狸IM开源社交软件，仅供学习，禁止一切违法行为。'

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** 用 SVG 平铺水印，避免引入图片资源；注入到 html::after，不参与页面布局与命中测试。 */
function buildDemoWatermarkCss(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="190" viewBox="0 0 420 190"><text x="210" y="95" fill="#64748b" fill-opacity="0.18" font-family="PingFang SC,Microsoft YaHei,Arial,sans-serif" font-size="14" font-weight="500" text-anchor="middle" dominant-baseline="middle" transform="rotate(-24 210 95)">${escapeXml(DEMO_WATERMARK_TEXT)}</text></svg>`
  const pattern = encodeURIComponent(svg)
  return `html::after{content:"";position:fixed;inset:0;z-index:2147483647;pointer-events:none;background-image:url("data:image/svg+xml;charset=utf-8,${pattern}");background-repeat:repeat;user-select:none;}`
}

/** 对指定 webContents 注入演示水印；重载或跳页后由 dom-ready 重新注入。 */
export function installDemoWatermark(contents: WebContents, name: string) {
  const apply = () => {
    if (contents.isDestroyed())
      return
    void contents.insertCSS(buildDemoWatermarkCss()).catch((error) => {
      logger.warn({ text: '注入演示版水印失败', data: { name, error: String(error) } })
    })
  }
  contents.on('dom-ready', apply)
}
