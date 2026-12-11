// 公开类型（types.ts）是 domain 类型去掉品牌 ID 后的手写镜像。两边字段不一致时 typecheck 在这里报错，
// 免得 domain 加了字段、公开类型没跟上，而 SDK 里的 `as` 转换照样编译通过。
import type { PersistedUiState, PromptCollectionState, PromptGroup, PromptItem, SessionUiState } from '../domain/types'
import type {
  PromptEditorCollection,
  PromptEditorGroup,
  PromptEditorPrompt,
  PromptEditorSessionUi,
  PromptEditorUi,
} from './types'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T

export type PublicTypeChecks = [
  Expect<Equal<keyof PromptItem, keyof PromptEditorPrompt>>,
  Expect<Equal<keyof PromptGroup, keyof PromptEditorGroup>>,
  Expect<Equal<keyof PromptCollectionState, keyof PromptEditorCollection>>,
  Expect<Equal<keyof PersistedUiState, keyof PromptEditorUi>>,
  Expect<Equal<keyof PersistedUiState['panels'], keyof PromptEditorUi['panels']>>,
  Expect<Equal<keyof PersistedUiState['columnWidths'], keyof PromptEditorUi['columnWidths']>>,
  Expect<Equal<keyof SessionUiState, keyof PromptEditorSessionUi>>,
  // 内部状态能原样交给宿主：品牌 ID 是 string 的子类型
  Expect<PromptCollectionState extends PromptEditorCollection ? true : false>,
  Expect<PersistedUiState extends PromptEditorUi ? true : false>,
  Expect<SessionUiState extends PromptEditorSessionUi ? true : false>,
]
