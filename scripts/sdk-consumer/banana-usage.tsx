// 按 banana（web/src/lib/promptEditor/adapter.ts、pages/Txt2ImgPage.tsx、Img2ImgPage.tsx）的用法消费打包出来的类型，
// 编译选项也照 banana 的 tsconfig.app.json，但不开 skipLibCheck，让 dist-sdk 的声明文件本身也被检查
import { useRef, useState } from 'react'
import {
  PromptEditorSDK,
  type PromptEditorLibrary,
  type PromptEditorSDKHandle,
  type PromptEditorSDKProps,
  type PromptEditorValue,
} from '@xgfan/prompt-editor'

// banana 自己的集合结构（web/src/lib/promptEditor/types.ts）：ID 是普通 string，还带索引签名
interface PromptItem {
  id: string
  content: string
  type?: string
  createdAt: string
  updatedAt: string
  [key: string]: unknown
}

interface PromptGroup {
  id: string
  name: string
  promptIds: string[]
  collapsed: boolean
  [key: string]: unknown
}

interface PromptCollectionState {
  version?: number
  groupOrder: string[]
  groups: Record<string, PromptGroup>
  prompts: Record<string, PromptItem>
  meta?: Record<string, unknown>
  [key: string]: unknown
}

type PromptEditorInitState = {
  value: PromptEditorValue
  library: PromptEditorLibrary
}

function collectionFromPlainPrompt(prompt: string): PromptCollectionState {
  const now = new Date().toISOString()
  return {
    groupOrder: ['g1'],
    groups: { g1: { id: 'g1', name: 'Default', promptIds: ['p1'], collapsed: false } },
    prompts: { p1: { id: 'p1', content: prompt, type: 'text', createdAt: now, updatedAt: now } },
    version: 1,
  }
}

function libraryFromSnippets(names: string[]): PromptEditorLibrary {
  const state: PromptCollectionState = { groupOrder: [], groups: {}, prompts: {}, version: 1 }
  names.forEach((name) => {
    state.groupOrder.push(name)
    state.groups[name] = { id: name, name, promptIds: [], collapsed: false }
  })
  return state as unknown as PromptEditorLibrary
}

function snippetNamesFromLibrary(library: PromptEditorLibrary): string[] {
  return library.groupOrder.map((groupId) => library.groups[groupId]?.name ?? groupId)
}

function toSdkValue(currentPrompt: string, library: string[]): PromptEditorInitState {
  const fragments = collectionFromPlainPrompt(currentPrompt)
  return {
    value: {
      fragments,
    },
    library: libraryFromSnippets(library),
  }
}

export function HostPage() {
  const [sdkValue, setSdkValue] = useState<PromptEditorValue | null>(null)
  const [sdkLibrary, setSdkLibrary] = useState<PromptEditorLibrary>(libraryFromSnippets([]))
  const [saveError, setSaveError] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const sdkRef = useRef<PromptEditorSDKHandle>(null)

  const handleOpenEditor = () => {
    const initialValue = toSdkValue(prompt, ['Style'])
    setSdkValue(initialValue.value)
    setSdkLibrary(initialValue.library)
  }

  const handleLibraryChange = async (nextLibrary: PromptEditorLibrary) => {
    setSdkLibrary(nextLibrary)
    snippetNamesFromLibrary(nextLibrary)
  }

  const handleSdkSave = (saveResult: unknown) => {
    const data = saveResult as Record<string, unknown>
    if (data && typeof data === 'object' && 'promptText' in data && 'fragments' in data) {
      setPrompt(data.promptText as string)
    }
  }

  const handleSaveClick = async () => {
    if (!sdkRef.current) return
    const result = await sdkRef.current.requestSave()
    if (!result) return

    if (result.ok) {
      handleSdkSave(result.value)
    } else {
      setSaveError(result.error.message)
    }
  }

  const handleE2eApply = (text: string) => {
    setSdkValue((prev) => {
      if (!prev) return prev
      const fragments = collectionFromPlainPrompt(text)
      return {
        ...prev,
        fragments,
      }
    })
  }

  return (
    <div>
      <button type="button" onClick={handleOpenEditor}>open</button>
      <button type="button" onClick={handleSaveClick}>save</button>
      <button type="button" onClick={() => handleE2eApply('x')}>apply</button>
      {saveError}
      {sdkValue && (
        <PromptEditorSDK
          ref={sdkRef}
          value={sdkValue}
          initialLibrary={sdkLibrary}
          onLibraryChange={handleLibraryChange}
          onSave={handleSdkSave}
          onCancel={() => setSdkValue(null)}
          readOnly={false}
        />
      )}
    </div>
  )
}

// onSave 拿到的是保存数据（fragments + 必有的 promptText），不是光秃秃的 fragments
type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
type SaveData = Parameters<PromptEditorSDKProps['onSave']>[0]

export const onSavePromptTextIsString: Equals<SaveData['promptText'], string> = true
export const onSaveFragmentIdsAreStrings: Equals<SaveData['fragments']['groupOrder'], string[]> = true

export const typedOnSave: PromptEditorSDKProps['onSave'] = (data) => {
  const groupNames: string[] = data.fragments.groupOrder.map((groupId) => data.fragments.groups[groupId]?.name ?? groupId)
  console.log(data.promptText.trim(), groupNames, data.version, data.meta)
}
