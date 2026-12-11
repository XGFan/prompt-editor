import { useRef, useState } from 'react'
import {
  PromptEditorSDK,
  type PromptEditorCollection,
  type PromptEditorLibrary,
  type PromptEditorSDKHandle,
  type PromptEditorSaveData,
  type PromptEditorValue,
} from '@xgfan/prompt-editor'

const emptyCollection: PromptEditorCollection = { groupOrder: [], groups: {}, prompts: {} }

export function PromptDialog({ onClose }: { onClose: () => void }) {
  const editorRef = useRef<PromptEditorSDKHandle>(null)
  const [value] = useState<PromptEditorValue>({ fragments: emptyCollection })
  const [library, setLibrary] = useState<PromptEditorLibrary>(emptyCollection)

  // Called by requestSave() once validation passes
  const handleSave = (data: PromptEditorSaveData) => {
    console.log(data.promptText, data.fragments)
    onClose()
  }

  return (
    <div style={{ height: '80vh' }}>
      <PromptEditorSDK
        ref={editorRef}
        value={value}
        initialLibrary={library}
        onLibraryChange={setLibrary}
        onSave={handleSave}
        onCancel={onClose}
      />
      <button type="button" onClick={() => void editorRef.current?.requestSave()}>
        Save
      </button>
      <button type="button" onClick={() => editorRef.current?.requestCancel()}>
        Cancel
      </button>
    </div>
  )
}
