import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

import { findUnscopedRules, scopeSdkCss } from '../../../scripts/scope-sdk-css'

const scope = (css: string) => postcss([scopeSdkCss()]).process(css, { from: undefined }).css
const unscopedIn = (css: string) => findUnscopedRules(postcss.parse(css))

describe('scopeSdkCss', () => {
  it('普通选择器加上作用域，preflight 的 html / :host 落到作用域元素本身', () => {
    expect(scope('.flex-col{flex-direction:column}')).toBe('[data-prompt-editor] .flex-col{flex-direction:column}')
    expect(scope('@layer base{html,:host{line-height:1.5}}')).toBe('@layer base{[data-prompt-editor]{line-height:1.5}}')
    expect(scope('@keyframes spin{to{transform:rotate(1turn)}}')).toBe('@keyframes spin{to{transform:rotate(1turn)}}')
  })

  it('只定义变量的根、主题、触屏规则保持全局', () => {
    const variables = ':root,[data-theme=dark],.dark{color-scheme:dark;--joy-control:30px}[data-pointer=coarse]{--joy-control:44px}'
    expect(scope(variables)).toBe(variables)
  })

  it('同样的选择器带普通属性时照常加作用域，主题上下文留在前面', () => {
    expect(scope('[data-theme=dark] .x{color:red}')).toBe('[data-theme=dark] [data-prompt-editor] .x{color:red}')
    expect(scope('.dark>.x{color:red}')).toBe('.dark [data-prompt-editor]>.x{color:red}')
    expect(scope(':root{color:red;--joy-control:30px}')).toBe(':root [data-prompt-editor]{color:red;--joy-control:30px}')
  })
})

describe('findUnscopedRules', () => {
  it('找出不带作用域又带普通属性的规则', () => {
    expect(unscopedIn('[data-theme=dark] .x{color:red}.flex{display:flex}')).toEqual(['[data-theme=dark] .x', '.flex'])
  })

  it('放过只定义变量的规则、关键帧和已加作用域的规则', () => {
    const css = ':root{--joy-control:30px}@keyframes spin{to{transform:rotate(1turn)}}[data-prompt-editor] .flex{display:flex}'
    expect(unscopedIn(css)).toEqual([])
    expect(unscopedIn(scope('[data-theme=dark] .x{color:red}'))).toEqual([])
  })
})
