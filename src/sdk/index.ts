import './style.css'

export type {
  PromptEditorCollection,
  PromptEditorError,
  PromptEditorGroup,
  PromptEditorPrompt,
  PromptEditorSDKHandle,
  PromptEditorLibrary,
  PromptEditorSaveData,
  PromptEditorSaveResult,
  PromptEditorSDKProps,
  PromptEditorSessionUi,
  PromptEditorUi,
  PromptEditorValidate,
  PromptEditorValidationInput,
  PromptEditorValidationResult,
  PromptEditorValue,
} from './types'
export { PromptEditorSDK } from './PromptEditorSDK'
export { canSaveWithErrors, validatePromptEditorBeforeSave, validatePromptEditorValue } from './validation'
export type { SdkValidationErrorCode } from './errors'
export { SDK_VALIDATION_ERROR_CODES } from './errors'

/** SDK 契约版本：用于后续组件实现与宿主协商 */
export const PROMPT_EDITOR_SDK_CONTRACT_VERSION = 1 as const
