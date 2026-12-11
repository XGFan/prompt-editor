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
