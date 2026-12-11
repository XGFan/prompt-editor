# PromptEditorSDK 文档（详细字段与类型，供 LLM 阅读）

> 目标：让 LLM/Agent 不读源码也能正确集成 `PromptEditorSDK`。

## 1) 入口与导出

- 包名：`@xgfan/prompt-editor`（源码入口 `src/sdk/index.ts`，类型声明 `dist-sdk/index.d.ts` 由源码生成）
- 契约版本：`PROMPT_EDITOR_SDK_CONTRACT_VERSION = 1`
- 宿主的 TypeScript 需用 `bundler`（或 `node10`）模块解析，`node16` / `nodenext` 解析不到类型声明。

导出列表：

```ts
// component
PromptEditorSDK

// data types
PromptEditorCollection
PromptEditorGroup
PromptEditorPrompt
PromptEditorLibrary
PromptEditorValue
PromptEditorUi
PromptEditorSessionUi
PromptEditorSaveData
PromptEditorSaveResult

// props / ref
PromptEditorSDKProps
PromptEditorSDKHandle

// validation
PromptEditorError
PromptEditorValidate
PromptEditorValidationInput
PromptEditorValidationResult
validatePromptEditorValue
validatePromptEditorBeforeSave
canSaveWithErrors

// error codes / contract
SDK_VALIDATION_ERROR_CODES
SdkValidationErrorCode
PROMPT_EDITOR_SDK_CONTRACT_VERSION
```

---

## 2) 数据类型（完整字段）

以下类型来自 `src/sdk/types.ts`。所有 ID（`groupOrder`、`groups` / `prompts` 的键、`id`、`promptIds`）都是普通 `string`。

### 2.1 集合结构

```ts
interface PromptEditorPrompt {
  id: string
  content: string
  createdAt: string
  updatedAt: string
}

interface PromptEditorGroup {
  id: string
  name: string
  promptIds: string[]
  collapsed: boolean
}

interface PromptEditorCollection {
  groupOrder: string[]
  groups: Record<string, PromptEditorGroup>
  prompts: Record<string, PromptEditorPrompt>
}

interface PromptEditorUi {
  panels: {
    libraryCollapsed: boolean
    fragmentsCollapsed: boolean
  }
  columnWidths: {
    library: number
    fragments: number
  }
  activeLibraryGroupId: string | null
}

interface PromptEditorSessionUi {
  expandedPromptIds: string[]
}
```

### 2.2 SDK 输入值：`PromptEditorValue` 与 `PromptEditorLibrary`

```ts
interface PromptEditorLibrary extends PromptEditorCollection {
  version?: string | number
  meta?: Record<string, unknown>
}

interface PromptEditorValue {
  fragments: PromptEditorCollection
  ui?: PromptEditorUi
  sessionUi?: PromptEditorSessionUi
  version?: string | number
  meta?: Record<string, unknown>
  promptText?: string
}
```

字段说明：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `fragments` | `PromptEditorCollection` | 是 | 左侧片段区数据 |
| `ui` | `PromptEditorUi` | 否 | UI 持久态（列宽、折叠） |
| `sessionUi` | `PromptEditorSessionUi` | 否 | 会话态 UI（仅内存） |
| `version` | `string \| number` | 否 | 宿主扩展版本号 |
| `meta` | `Record<string, unknown>` | 否 | 宿主扩展元信息 |
| `promptText` | `string` | 否 | 按当前格式生成的提示词文本；`getValue()` 返回时由 SDK 填写，宿主传入时可省略 |

**避免误解（强约束）**：

- `PromptEditorValue` 是 **controlled value（fragments-only）**：不包含 `library`。
- `library` 是独立通道：通过 `initialLibrary` 初始化，通过 `onLibraryChange(nextLibrary)` 回传。
- `onSave(saveData)` 与 `PromptEditorSaveResult.value` 都是 `PromptEditorSaveData`：`fragments` + 生成的 `promptText`，外加从 `value` 透传的 `version` / `meta`；不含 `library`、`ui`、`sessionUi`。
- `savedPrompts` 不在 SDK 受控 payload 中，不会出现在 `onSave` / `PromptEditorSaveResult.value`。

### 2.3 错误类型：`PromptEditorError`

```ts
interface PromptEditorError {
  code: string
  message: string
  path?: string
  source?: 'sdk' | 'host'
  severity?: 'error' | 'warning'
  cause?: unknown
  meta?: Record<string, unknown>
}
```

### 2.4 校验相关类型

```ts
type PromptEditorValidate = (
  value: PromptEditorValidationInput,
) => PromptEditorError[] | Promise<PromptEditorError[]>

interface PromptEditorValidationResult {
  value?: PromptEditorValidationInput
  errors: PromptEditorError[]
  canSave: boolean
}

interface PromptEditorValidationInput extends PromptEditorValue {
  library: PromptEditorLibrary
}
```

### 2.5 保存数据与保存结果：`PromptEditorSaveData` / `PromptEditorSaveResult`

```ts
interface PromptEditorSaveData {
  fragments: PromptEditorCollection
  promptText: string
  version?: string | number
  meta?: Record<string, unknown>
}

type PromptEditorSaveResult =
  | {
      ok: true
      value: PromptEditorSaveData
      meta?: Record<string, unknown>
    }
  | {
      ok: false
      value: PromptEditorSaveData
      error: PromptEditorError
      errors?: PromptEditorError[]
      meta?: Record<string, unknown>
    }
```

### 2.6 组件 Ref 与 Props

```ts
interface PromptEditorSDKHandle {
  requestSave: () => Promise<PromptEditorSaveResult>
  requestCancel: () => void
  getValue: () => PromptEditorValue
}

interface PromptEditorSDKProps {
  value: PromptEditorValue
  initialLibrary: PromptEditorLibrary
  disabled?: boolean
  readOnly?: boolean
  format?: 'markdown' | 'yaml' | 'xml'
  onLibraryChange?: (nextLibrary: PromptEditorLibrary) => void
  onSave: (finalValue: PromptEditorSaveData) => void | Promise<PromptEditorSaveResult | void>
  onCancel: () => void
  onError?: (error: PromptEditorError) => void
  validate?: PromptEditorValidate
}
```

- `format`：锁定 `promptText` 的格式并隐藏格式切换；不传时用编辑器里选中的格式，默认 `markdown`。

---

## 3) 校验与保存语义

入口：`validatePromptEditorBeforeSave(value, validate?)`

顺序：

1. SDK 基础结构校验（collection、group/prompt 引用、字段类型、重复组名等）
2. 若通过，再执行宿主 `validate`（支持 sync/async）
3. 任一 `severity = 'error'` => `canSave = false`

`requestSave()` 的行为：

- `canSave = true`：调用 `onSave(saveData)`；宿主返回 `PromptEditorSaveResult` 就原样返回，否则返回 `{ ok: true, value: saveData }`；`onSave` 抛错时返回 `ok: false`，`error.code === 'SDK_SAVE_FAILED'`
- `canSave = false`：不调用 `onSave`，返回 `ok: false`（含 `error/errors`）

---

## 4) 错误码常量（`SDK_VALIDATION_ERROR_CODES`）

```ts
{
  INVALID_ROOT: 'SDK_INVALID_ROOT',
  INVALID_COLLECTION: 'SDK_INVALID_COLLECTION',
  INVALID_GROUP_ORDER: 'SDK_INVALID_GROUP_ORDER',
  INVALID_GROUPS_MAP: 'SDK_INVALID_GROUPS_MAP',
  INVALID_PROMPTS_MAP: 'SDK_INVALID_PROMPTS_MAP',
  INVALID_GROUP: 'SDK_INVALID_GROUP',
  INVALID_PROMPT: 'SDK_INVALID_PROMPT',
  MISSING_GROUP_REFERENCE: 'SDK_MISSING_GROUP_REFERENCE',
  MISSING_PROMPT_REFERENCE: 'SDK_MISSING_PROMPT_REFERENCE',
  GROUP_ID_MISMATCH: 'SDK_GROUP_ID_MISMATCH',
  PROMPT_ID_MISMATCH: 'SDK_PROMPT_ID_MISMATCH',
  EMPTY_GROUP_NAME: 'SDK_EMPTY_GROUP_NAME',
  DUPLICATE_GROUP_NAME: 'SDK_DUPLICATE_GROUP_NAME',
  INVALID_HOST_ERROR: 'HOST_INVALID_ERROR'
}
```

`SdkValidationErrorCode` 是上面这些值的联合类型。

---

## 5) 宿主最小接入（受控 + ref）

```tsx
import { useRef, useState } from 'react'
import {
  PromptEditorSDK,
  type PromptEditorLibrary,
  type PromptEditorSDKHandle,
  type PromptEditorValidate,
  type PromptEditorValue,
} from '@xgfan/prompt-editor'

export function PromptEditorHost(props: {
  initialValue: PromptEditorValue
  initialLibrary: PromptEditorLibrary
  validate?: PromptEditorValidate
  onClose: () => void
}) {
  const sdkRef = useRef<PromptEditorSDKHandle>(null)
  const [value, setValue] = useState<PromptEditorValue>(props.initialValue)
  const [library, setLibrary] = useState<PromptEditorLibrary>(props.initialLibrary)
  const [promptText, setPromptText] = useState('')

  const onHostSave = async () => {
    const result = await sdkRef.current?.requestSave()
    if (result?.ok) {
      setValue((prev) => ({ ...prev, fragments: result.value.fragments }))
      setPromptText(result.value.promptText)
      props.onClose()
    }
  }

  return (
    <>
      <PromptEditorSDK
        ref={sdkRef}
        value={value}
        initialLibrary={library}
        onLibraryChange={setLibrary}
        onSave={async (saveData) => ({ ok: true, value: saveData })}
        onCancel={props.onClose}
        validate={props.validate}
      />
      <button type="button" onClick={() => void onHostSave()}>
        保存
      </button>
      <p>{promptText}</p>
    </>
  )
}
```

关键规则：

1. `value` 仅承载 fragments 相关切片；`library` 不在 `value` 里。
2. `initialLibrary` 负责 SDK 内 library 初始化，library 编辑需接 `onLibraryChange`。
3. 保存/取消由宿主按钮触发 ref API；`onSave` 接收 `PromptEditorSaveData`（含 `promptText`）。
4. SDK 不负责持久化，不要假设它会把数据写进 localStorage 或数据库。

### 5.1 `readOnly/disabled` 行为说明

- 当 `readOnly === true` 或 `disabled === true` 时，SDK 进入只读态（两者等价处理）。
- 只读态下禁用：
  - 新建分组/新建片段
  - 编辑、删除、重命名
  - 拖拽排序/跨组移动
  - Library 导入
- 只读态下仍可用：
  - 浏览与搜索
  - 导出
  - 快捷键帮助查看
- 在只读态调用 `requestSave()`：
  - 返回 `PromptEditorSaveResult` 的失败分支
  - `error.code === 'SDK_READ_ONLY'`
  - 不会调用 `onSave`

---

## 6) 设想使用场景（1个）

### 场景：SaaS 后台中的「提示词配置弹窗」

目标：

- 左侧 `fragments` 与生成的 `promptText` 才是最终要保存到业务配置的数据。
- 右侧 `library` 只作为 SDK 内编辑辅助，宿主只做初始化与代理转发。

调用方式（宿主侧）示例：

```tsx
import { useRef, useState } from 'react'
import {
  PromptEditorSDK,
  type PromptEditorLibrary,
  type PromptEditorSDKHandle,
  type PromptEditorSaveData,
  type PromptEditorValidate,
  type PromptEditorValue,
} from '@xgfan/prompt-editor'

interface PromptConfigApi {
  savePromptConfig: (data: PromptEditorSaveData) => Promise<void>
  proxyLibraryChange: (library: PromptEditorLibrary) => Promise<void>
}

export function PromptConfigDialog(props: {
  api: PromptConfigApi
  initialValue: PromptEditorValue
  initialLibrary: PromptEditorLibrary
  onClose: () => void
}) {
  const { api, onClose } = props
  const sdkRef = useRef<PromptEditorSDKHandle>(null)

  // 业务最终保存对象（fragments-only）
  const [value] = useState<PromptEditorValue>(props.initialValue)

  // library 仅初始化 + 代理转发
  const [library, setLibrary] = useState<PromptEditorLibrary>(props.initialLibrary)

  // 可同时校验 fragments + library
  const validate: PromptEditorValidate = (input) =>
    input.fragments.groupOrder.length > 0 ? [] : [{ code: 'HOST_EMPTY', message: '至少保留一个分组' }]

  const handleSave = async () => {
    // requestSave 先校验，通过后调用下面的 onSave；这里只看结果
    const result = await sdkRef.current?.requestSave()
    if (result?.ok) onClose()
  }

  return (
    <>
      <PromptEditorSDK
        ref={sdkRef}
        value={value}
        initialLibrary={library}
        onLibraryChange={(nextLibrary) => {
          setLibrary(nextLibrary)
          void api.proxyLibraryChange(nextLibrary) // 宿主做代理转发
        }}
        onSave={async (saveData) => {
          // saveData 只有左侧 fragments 与生成的 promptText，不含 library
          await api.savePromptConfig(saveData)
        }}
        onCancel={onClose}
        validate={validate}
      />
      <button type="button" onClick={() => void handleSave()}>
        保存
      </button>
    </>
  )
}
```

该场景下的职责边界：

1. 宿主保存只处理 `onSave` 收到的 `fragments` 与 `promptText`。
2. `library` 通过 `initialLibrary` + `onLibraryChange` 单独管理。
3. SDK 不负责持久化。

---

## 7) 跨仓本地发布（npm-like）

SDK 仓库：

```bash
npm install
npm run pack:sdk
```

产物：`dist-pack/xgfan-prompt-editor-<version>.tgz`

Host 仓库安装：

```bash
npm install /absolute/path/to/prompt-portal/dist-pack/xgfan-prompt-editor-<version>.tgz
```

Host 在入口引入样式，组件从 `@xgfan/prompt-editor` 导入（见第 5 节）：

```tsx
import '@xgfan/prompt-editor/style.css'
```

style.css 的规则都限定在 SDK 最外层的 `[data-prompt-editor]` 内（含 toast），不重置、不覆盖宿主页面；只有 `:root` 上的 `--joy-*` 等变量是全局的。

---

## 8) 已知限制（v1）

- `PromptEditorValue` 不包含 `library` 与 `savedPrompts`（成品库）。
- 右栏 Saved Prompts 的变更不会进入 `PromptEditorSaveResult.value`，宿主也不会通过 `onSave` 收到该部分数据。
- `disabled/readOnly` 在 SDK 模式已实现只读保护；App 主页面是否只读不在本 SDK 文档范围内。
