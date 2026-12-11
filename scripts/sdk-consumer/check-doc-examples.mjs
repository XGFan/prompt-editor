import { readdirSync, readFileSync } from 'node:fs'

// README 与 docs/SDK_FOR_LLM.md 里的每段 tsx 示例都必须和 examples/ 下某个文件逐字一致，
// examples/ 由 tsconfig.json 拿打包出来的类型编译，示例和真实签名对不上就会报错
const examplesDir = 'scripts/sdk-consumer/examples'
const docs = ['README.md', 'docs/SDK_FOR_LLM.md']

const examples = new Map(readdirSync(examplesDir).map((name) => [readFileSync(`${examplesDir}/${name}`, 'utf8'), name]))
const used = new Set()
const problems = []

for (const doc of docs) {
  for (const [, code] of readFileSync(doc, 'utf8').matchAll(/```tsx\n([\s\S]*?)```/g)) {
    const name = examples.get(code)
    if (name) {
      used.add(name)
    } else {
      problems.push(`${doc} 里有一段 tsx 示例在 ${examplesDir} 下找不到逐字一致的文件：\n${code.split('\n').slice(0, 3).join('\n')}`)
    }
  }
}
for (const name of examples.values()) {
  if (!used.has(name)) problems.push(`${examplesDir}/${name} 没有出现在文档里`)
}

if (problems.length > 0) {
  console.error(problems.join('\n\n'))
  process.exit(1)
}
