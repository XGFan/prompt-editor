# Prompt Editor SDK

A React SDK for integrating the Prompt Editor UI into your host application.

## Installation

```bash
npm install @xgfan/prompt-editor
# or
yarn add @xgfan/prompt-editor
# or
pnpm add @xgfan/prompt-editor
```

The type declarations require the host's TypeScript `moduleResolution` to be `bundler` (or `node10`); `node16` and `nodenext` cannot resolve them.

## Usage

### 1. Import Styles

Import the CSS file in your root entry point (e.g., `main.tsx` or `App.tsx`):

```tsx
import '@xgfan/prompt-editor/style.css'
```

The stylesheet is scoped to the editor (`[data-prompt-editor]`): it does not reset or restyle the rest of the host page. Only the global `--joy-*` variables are shared.

### 2. Use the Component

The editor is controlled: the host passes `value` and `initialLibrary`, and triggers save or cancel through the ref. `requestSave()` validates the content first and only then calls `onSave`.

```tsx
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
```

All ids (`groupOrder`, `groups`, `prompts`, `promptIds`) are plain strings.

## Props

| Prop | Type | Description |
|------|------|-------------|
| `value` | `PromptEditorValue` | Controlled value: `fragments` (a `PromptEditorCollection`), plus optional `ui`, `sessionUi`, `version`, `meta`. |
| `initialLibrary` | `PromptEditorLibrary` | Library shown in the right panel; read once when the editor mounts. |
| `onSave` | `(data: PromptEditorSaveData) => void \| Promise<PromptEditorSaveResult \| void>` | Called by `requestSave()` after validation passes. `data` holds `fragments` and the generated `promptText`, plus `version` / `meta` passed through from `value`. |
| `onCancel` | `() => void` | Called by `requestCancel()`. |
| `onLibraryChange` | `(nextLibrary: PromptEditorLibrary) => void` | (Optional) Fired whenever the library is edited in the editor. |
| `validate` | `PromptEditorValidate` | (Optional) Host validation, sync or async, run after the built-in checks; any `severity: 'error'` blocks the save. |
| `onError` | `(error: PromptEditorError) => void` | (Optional) Receives errors that block or fail a save. |
| `readOnly` / `disabled` | `boolean` | (Optional) Read-only mode; `requestSave()` then fails with `SDK_READ_ONLY`. |
| `format` | `'markdown' \| 'yaml' \| 'xml'` | (Optional) Locks the format of `promptText` and hides the format switch. |

## Ref

| Method | Description |
|--------|-------------|
| `requestSave()` | Validates, then calls `onSave`; resolves to a `PromptEditorSaveResult`. |
| `requestCancel()` | Calls `onCancel`. |
| `getValue()` | Returns the current `PromptEditorValue`, including the generated `promptText`. |

## License

MIT
