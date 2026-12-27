/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 */

import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import postcssPxtorem from 'postcss-pxtorem'
import { defineConfig } from 'vite'
import electron from 'vite-plugin-electron'
import electronRenderer from 'vite-plugin-electron-renderer'
import svgLoader from 'vite-svg-loader'
import { discoverPlugins, pluginDiscovery } from './build/plugin/discovery.ts'
import { createAliases, electronExternalOf, htmlInputs, mainProcessExternalOf, packageHtmlDev, projectRoot } from './vite.apps.ts'

const pages = htmlInputs()

/** preload 多入口共用 outDir：仅第一个 emptyOutDir */
function preload(name: string, entry: string, conditions: string[], alias: ReturnType<typeof createAliases>, discoveryPlugins: ReturnType<typeof pluginDiscovery>, emptyOutDir = false) {
  return {
    onstart({ reload }: { reload: () => void }) {
      reload()
    },
    vite: {
      plugins: [discoveryPlugins],
      resolve: { alias, conditions },
      build: {
        outDir: 'dist-electron/preload',
        emptyOutDir,
        rollupOptions: {
          input: { [name]: entry },
          external: electronExternalOf,
          output: {
            format: 'cjs' as const,
            inlineDynamicImports: true,
            entryFileNames: '[name].mjs',
            chunkFileNames: '[name].mjs',
            assetFileNames: '[name].[ext]',
          },
        },
      },
    },
  }
}

export default defineConfig(({ command }) => {
  const rendererConditions = command === 'serve' ? ['development'] : []
  /** 主进程 / preload：只用 package exports 的 default（dist），插件包 runtime 从 node_modules 外置加载 */
  const mainConditions: string[] = []
  const discovery = discoverPlugins()
  const discoveryPlugins = pluginDiscovery(discovery)
  const alias = createAliases()

  return {
  plugins: [
    discoveryPlugins,
    packageHtmlDev(),
    vue(),
    svgLoader({ defaultImport: 'url' }),
    electron([
      {
        entry: path.resolve(projectRoot, 'src/main/main.ts'),
        vite: {
          plugins: [discoveryPlugins],
          build: {
            outDir: 'dist-electron',
            emptyOutDir: false,
            rollupOptions: {
              external: mainProcessExternalOf,
              // 主进程打成单文件，避免 Rolldown 把 drizzle 拆成循环 chunk
              //（indexes ↔ drizzle-orm）导致 Class extends value undefined
              output: {
                inlineDynamicImports: true,
              },
            },
          },
          resolve: {
            alias,
            conditions: mainConditions,
            dedupe: ['@beaver-im/beaver', '@beaver-im/beaver-ui', '@beaver-im/beaver-biz'],
          },
        },
      },
      preload('index', path.resolve(projectRoot, 'src/preload/electron/index.ts'), mainConditions, alias, discoveryPlugins, true),
      preload('bridge', path.resolve(projectRoot, 'src/preload/bridge/index.ts'), mainConditions, alias, discoveryPlugins),
    ]),
    electronRenderer(),
  ],
  resolve: {
    alias,
    conditions: rendererConditions,
    dedupe: ['vue', 'vue-router', 'pinia', 'marked', '@beaver-im/beaver', '@beaver-im/beaver-ui', '@beaver-im/beaver-biz'],
  },
  server: {
    port: 3000,
    host: '127.0.0.1',
    strictPort: false,
    fs: {
      // 宿主 login.html、src 等在 projectRoot；插件包在 discovery.roots（node_modules 解析路径）
      allow: [projectRoot, ...discovery.roots],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: pages,
      output: {
        format: 'es',
        globals: { electron: 'electron' },
      },
      external: electronExternalOf,
    },
  },
  css: {
    postcss: {
      plugins: [
        postcssPxtorem({
          rootValue: 16,
          propList: ['*'],
          selectorBlackList: ['.ignore-rem'],
          replace: true,
          mediaQuery: false,
          minPixelValue: 1,
          exclude: /node_modules/i,
        }),
      ],
    },
  },
  }
})
