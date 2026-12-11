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
