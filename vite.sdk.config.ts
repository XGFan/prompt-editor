import path from 'node:path'
import postcss from 'postcss'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

import { findUnscopedRules, scopeSdkCss, SCOPE } from './scripts/scope-sdk-css'

// 只处理最终产出的 CSS：Tailwind 仍由 postcss.config.cjs 驱动，这里不改 css.postcss
const scopeSdkCssPlugin = (): Plugin => ({
  name: 'prompt-editor-scope-css',
  enforce: 'post',
  async generateBundle(_options, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === 'asset' && file.fileName.endsWith('.css')) {
        const result = await postcss([scopeSdkCss()]).process(String(file.source), { from: undefined })
        const unscoped = findUnscopedRules(result.root)
        if (unscoped.length > 0) {
          this.error(`${file.fileName} 里有不带 ${SCOPE} 作用域又带普通属性的规则：${unscoped.join(', ')}`)
        }
        file.source = result.css
      }
    }
  },
})

export default defineConfig({
  plugins: [react(), scopeSdkCssPlugin()],
  build: {
    outDir: 'dist-sdk',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, 'src/sdk/index.ts'),
      name: 'PromptEditorSDK',
      formats: ['es', 'cjs'],
      cssFileName: 'style',
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs')
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    }
  }
})
