import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

// 声明文件由 tsc -p tsconfig.sdk.json 从 src/sdk 源码生成到 dist-sdk/types，这里只补入口
const entry = 'dist-sdk/types/sdk/index.d.ts'
const styleImport = "import './style.css';\n"
const source = readFileSync(entry, 'utf8')

// 源码入口引入样式是为了让 Vite 打出 style.css；声明里留着这行，开了 noUncheckedSideEffectImports 的宿主会报找不到模块
if (!source.startsWith(styleImport)) {
  throw new Error(`${entry} 开头不是 ${styleImport.trim()}，入口的样式引入变了，先核对再改这个脚本`)
}
writeFileSync(entry, source.slice(styleImport.length), 'utf8')

// 公开声明只能引用 sdk 目录里的声明和 react；牵到 store、domain 或 zustand 就是内部类型漏进了公开 API
const publicDir = resolve('dist-sdk/types/sdk')
const allowedPackages = new Set(['react', 'react/jsx-runtime'])
const visited = new Set()
const visit = (file) => {
  if (visited.has(file)) return
  visited.add(file)
  for (const [, specifier] of readFileSync(file, 'utf8').matchAll(/(?:from |import\(|import )['"]([^'"]+)['"]/g)) {
    if (!specifier.startsWith('.')) {
      if (!allowedPackages.has(specifier)) {
        throw new Error(`${relative('.', file)} 引用了 ${specifier}，公开声明只应依赖 react`)
      }
      continue
    }
    const base = resolve(dirname(file), specifier)
    const target = [`${base}.d.ts`, `${base}/index.d.ts`].find((candidate) => existsSync(candidate))
    if (!target || !target.startsWith(`${publicDir}/`)) {
      throw new Error(`${relative('.', file)} 引用了 ${specifier}，内部类型漏进了公开声明`)
    }
    visit(target)
  }
}
visit(resolve(entry))

writeFileSync('dist-sdk/index.d.ts', "export * from './types/sdk/index'\n", 'utf8')
