import path from 'node:path'
import postcss, { type AtRule, type Container, type Plugin as PostcssPlugin } from 'postcss'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const SCOPE = '[data-prompt-editor]'
// 全局变量、主题切换与触屏尺寸切换的选择器保持原样：宿主用的是同一版 joy 变量，
// 若只给 [data-pointer] 加作用域，SDK 全局的 :root 会盖掉宿主 html 上的触屏尺寸
const UNSCOPED = /^(:root|:host|\[data-theme|\[data-pointer|\.light(?![\w\\-])|\.dark(?![\w\\-]))/

const isInLayer = (node: Container | undefined, name: string): boolean => {
  for (let parent = node; parent; parent = parent.parent as Container | undefined) {
    if (parent.type === 'atrule' && (parent as AtRule).name === 'layer' && (parent as AtRule).params === name) {
      return true
    }
  }
  return false
}

const scopeSelectors = (): PostcssPlugin => ({
  postcssPlugin: 'prompt-editor-scope',
  Once(root) {
    root.walkRules((rule) => {
      const parent = rule.parent as AtRule | undefined
      if (parent?.type === 'atrule' && parent.name.endsWith('keyframes')) {
        return
      }
      const inBase = isInLayer(rule.parent, 'base')
      const selectors = rule.selectors.map((selector) => {
        // preflight 里落在 html / :host 上的规则改落到作用域元素本身
        if (inBase && (selector === 'html' || selector === ':host')) {
          return SCOPE
        }
        return UNSCOPED.test(selector) ? selector : `${SCOPE} ${selector}`
      })
      rule.selectors = [...new Set(selectors)]
    })
  },
})

// 只处理最终产出的 CSS：Tailwind 仍由 postcss.config.cjs 驱动，这里不改 css.postcss
const scopeSdkCss = (): Plugin => ({
  name: 'prompt-editor-scope-css',
  enforce: 'post',
  async generateBundle(_options, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === 'asset' && file.fileName.endsWith('.css')) {
        const result = await postcss([scopeSelectors()]).process(String(file.source), { from: undefined })
        file.source = result.css
      }
    }
  },
})

export default defineConfig({
  plugins: [react(), scopeSdkCss()],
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
