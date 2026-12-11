// @dnd-kit 6.x 的声明文件还在用全局 JSX 命名空间，@types/react 19 已去掉它，这里指回 React.JSX
import type { JSX as ReactJSX } from 'react'

declare global {
  namespace JSX {
    type Element = ReactJSX.Element
    type IntrinsicElements = ReactJSX.IntrinsicElements
  }
}
