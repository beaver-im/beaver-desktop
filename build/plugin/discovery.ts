/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

/**
 * 构建期插件发现：清单 enabled 项必须在 node_modules，主进程 activate 只加载各包 dist/main.js。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { PLUGIN_CATALOG, type IPluginCatalogEntry } from './catalog.ts'

export const VIRTUAL_MAINS = 'virtual:beaver-plugin-mains'
export const VIRTUAL_PRELOADS = 'virtual:beaver-plugin-preloads'
export const VIRTUAL_RENDERERS = 'virtual:beaver-plugin-renderer'

const RESOLVED_PREFIX = '\0virtual:'
const hostRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export interface IPluginDiscovery {
  entries: readonly IPluginCatalogEntry[]
  roots: string[]
  mainsCode: string
  preloadsCode: string
  renderersCode: string
}

function findInstalledPackageRoot(packageName: string): string | null {
  let dir = hostRoot
  while (true) {
    const candidate = path.resolve(dir, 'node_modules', packageName)
    if (fs.existsSync(path.resolve(candidate, 'package.json')))
      return fs.realpathSync(candidate)
    const parent = path.dirname(dir)
    if (parent === dir)
      return null
    dir = parent
  }
}

function readPackageExports(root: string): Record<string, unknown> {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(root, 'package.json'), 'utf8'))
  if (!pkg.exports)
    throw new Error(`[plugin-discovery] ${root} 缺少 package.json exports`)
  return pkg.exports as Record<string, unknown>
}

function assertSubpath(entry: IPluginCatalogEntry, exportsMap: Record<string, unknown>, subpath: string): void {
  if (!(subpath in exportsMap)) {
    throw new Error(
      `[plugin-discovery] 插件 ${entry.id} (${entry.package}) 未导出 ${subpath}，`
      + '请在包的 package.json exports 中补齐，或从清单移除对应能力声明',
    )
  }
}

interface IResolvedPluginEntry {
  entry: IPluginCatalogEntry
  root: string
}

function resolveMainImport(entry: IPluginCatalogEntry, packageRoot: string): string {
  const distMain = path.resolve(packageRoot, 'dist/main.js')
  if (!fs.existsSync(distMain)) {
    throw new Error(
      `[plugin-discovery] 插件 ${entry.id}（${entry.package}）缺少 ${distMain}`,
    )
  }
  return `${entry.package}/main`
}

function buildMainsCode(resolved: readonly IResolvedPluginEntry[]): string {
  const loaders = resolved
    .map(({ entry, root }) => `  ${JSON.stringify(entry.id)}: () => import(${JSON.stringify(resolveMainImport(entry, root))}),`)
    .join('\n')
  return `export const pluginLoaders = {\n${loaders}\n}\n`
}

function buildPreloadsCode(entries: readonly IPluginCatalogEntry[]): string {
  const withPreload = entries.filter(entry => entry.preload)
  const imports = withPreload
    .map(entry => `import { createPreloadModule as p_${entry.id} } from ${JSON.stringify(`${entry.package}/preload`)}`)
    .join('\n')
  const factories = withPreload
    .map(entry => `  ${JSON.stringify(entry.preload)}: p_${entry.id},`)
    .join('\n')
  return `${imports}\n\nexport const pluginPreloadFactories = {\n${factories}\n}\n`
}

function buildRenderersCode(entries: readonly IPluginCatalogEntry[]): string {
  const withRenderer = entries.filter(entry => entry.renderer)
  const imports = withRenderer
    .map(entry => `import * as r_${entry.id} from ${JSON.stringify(`${entry.package}/renderer`)}`)
    .join('\n')
  const modules = withRenderer
    .map(entry => `  ${JSON.stringify(entry.id)}: r_${entry.id},`)
    .join('\n')
  return `${imports}\n\nexport const pluginRenderers = {\n${modules}\n}\n`
}

export function discoverPlugins(): IPluginDiscovery {
  const resolved: IResolvedPluginEntry[] = []
  const roots: string[] = []

  for (const entry of PLUGIN_CATALOG) {
    if (!entry.enabled)
      continue

    const root = findInstalledPackageRoot(entry.package)
    if (!root)
      throw new Error(`[plugin-discovery] 插件 ${entry.id} 未安装：${entry.package}`)

    const exportsMap = readPackageExports(root)
    assertSubpath(entry, exportsMap, './main')
    if (entry.preload)
      assertSubpath(entry, exportsMap, './preload')
    if (entry.renderer)
      assertSubpath(entry, exportsMap, './renderer')

    resolveMainImport(entry, root)
    roots.push(root)
    resolved.push({ entry, root })
  }

  const entries = resolved.map(item => item.entry)

  return {
    entries,
    roots,
    mainsCode: buildMainsCode(resolved),
    preloadsCode: buildPreloadsCode(entries),
    renderersCode: buildRenderersCode(entries),
  }
}

export function pluginDiscovery(state: IPluginDiscovery): Plugin {
  return {
    name: 'beaver-plugin-discovery',
    resolveId(id) {
      if (id === VIRTUAL_MAINS || id === VIRTUAL_PRELOADS || id === VIRTUAL_RENDERERS)
        return `${RESOLVED_PREFIX}${id}`
    },
    load(id) {
      if (id === `${RESOLVED_PREFIX}${VIRTUAL_MAINS}`)
        return state.mainsCode
      if (id === `${RESOLVED_PREFIX}${VIRTUAL_PRELOADS}`)
        return state.preloadsCode
      if (id === `${RESOLVED_PREFIX}${VIRTUAL_RENDERERS}`)
        return state.renderersCode
    },
  }
}