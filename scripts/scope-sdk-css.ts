// 给 SDK 的 style.css 加 [data-prompt-editor] 作用域，并检查产物里没有漏掉的全局规则。
// vite.sdk.config.ts 在 generateBundle 里调用；单测在 src/sdk/__tests__/scopeSdkCss.test.ts。
import type { AtRule, Container, Plugin, Root, Rule } from 'postcss'

export const SCOPE = '[data-prompt-editor]'

// 挂在宿主页根上的上下文：全局变量、主题切换、触屏尺寸切换
const CONTEXT = /^(:root|:host|\[data-theme|\[data-pointer|\.light(?![\w\\-])|\.dark(?![\w\\-]))/

const isInKeyframes = (rule: Rule): boolean => {
  const parent = rule.parent as AtRule | undefined
  return parent?.type === 'atrule' && parent.name.endsWith('keyframes')
}

const isInLayer = (node: Container | undefined, name: string): boolean => {
  for (let parent = node; parent; parent = parent.parent as Container | undefined) {
    if (parent.type === 'atrule' && (parent as AtRule).name === 'layer' && (parent as AtRule).params === name) {
      return true
    }
  }
  return false
}

// 只定义变量（自定义属性或 color-scheme）的规则可以留在全局：宿主用的是同一版 joy 变量
const isVariableOnly = (rule: Rule): boolean =>
  rule.nodes.every(
    (node) => node.type === 'comment' || (node.type === 'decl' && (node.prop.startsWith('--') || node.prop === 'color-scheme')),
  )

// 拆出开头的复合选择器（到第一个不在括号里的空白或组合符为止）
const splitLeadingCompound = (selector: string): [string, string] => {
  let depth = 0
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i]
    if (ch === '\\') {
      i++
    } else if (ch === '(' || ch === '[') {
      depth++
    } else if (ch === ')' || ch === ']') {
      depth--
    } else if (depth === 0 && /[\s>+~]/.test(ch)) {
      return [selector.slice(0, i), selector.slice(i)]
    }
  }
  return [selector, '']
}

const scopeSelector = (selector: string, inBase: boolean, variableOnly: boolean): string => {
  // preflight 里落在 html / :host 上的规则改落到作用域元素本身
  if (inBase && (selector === 'html' || selector === ':host')) {
    return SCOPE
  }
  if (!CONTEXT.test(selector)) {
    return `${SCOPE} ${selector}`
  }
  if (variableOnly) {
    return selector
  }
  // 上下文留在最前，作用域插在主体选择器前：[data-theme=dark] .x → [data-theme=dark] [data-prompt-editor] .x
  const [context, rest] = splitLeadingCompound(selector)
  return `${context} ${SCOPE}${rest}`
}

export const scopeSdkCss = (): Plugin => ({
  postcssPlugin: 'prompt-editor-scope',
  Once(root) {
    root.walkRules((rule) => {
      if (isInKeyframes(rule)) {
        return
      }
      const inBase = isInLayer(rule.parent, 'base')
      const variableOnly = isVariableOnly(rule)
      rule.selectors = [...new Set(rule.selectors.map((selector) => scopeSelector(selector, inBase, variableOnly)))]
    })
  },
})

// 产物里「不带作用域、又带普通属性」的选择器；非空时 build:sdk 失败
export const findUnscopedRules = (root: Root): string[] => {
  const found: string[] = []
  root.walkRules((rule) => {
    if (isInKeyframes(rule) || isVariableOnly(rule)) {
      return
    }
    found.push(...rule.selectors.filter((selector) => !selector.includes(SCOPE)))
  })
  return found
}
