import './host.css'
import hostTokensCss from '../../../src/styles/joy/tokens.css?raw'
import sdkCss from '../../../dist-sdk/style.css?raw'
import { createRoot } from 'react-dom/client'
import { PromptEditorSDK } from '../../../dist-sdk/index.js'

const params = new URLSearchParams(location.search)

// 宿主样式在前、SDK 产物样式在后，与宿主 import '@xgfan/prompt-editor/style.css' 的顺序一致；
// 用 ?raw 原样注入，不经过本仓库的 PostCSS。?hostTokens 时宿主也自带一份 joy 变量（如 banana）
const injectStyle = (css: string) => {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
}
if (params.has('hostTokens')) {
  injectStyle(hostTokensCss)
}
injectStyle(sdkCss)

const editorWidth = params.get('editorWidth')
const timestamp = '2026-12-11T00:00:00.000Z'

const initialLibrary = {
  groupOrder: ['lib-g-1'],
  groups: { 'lib-g-1': { id: 'lib-g-1', name: '常用', promptIds: ['lib-p-1'], collapsed: false } },
  prompts: { 'lib-p-1': { id: 'lib-p-1', content: '用要点回答。', createdAt: timestamp, updatedAt: timestamp } },
}

const value = {
  fragments: {
    groupOrder: ['frag-g-1'],
    groups: { 'frag-g-1': { id: 'frag-g-1', name: '当前任务', promptIds: ['frag-p-1'], collapsed: false } },
    prompts: { 'frag-p-1': { id: 'frag-p-1', content: '总结本周进展与风险。', createdAt: timestamp, updatedAt: timestamp } },
  },
}

function HostPage() {
  return (
    <div className="flex flex-col gap-2 p-2">
      <div data-testid="host-grid" className="grid grid-cols-2 xl:grid-cols-6">
        {['一', '二', '三', '四', '五', '六'].map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>
      <div data-testid="host-row" className="flex flex-col sm:flex-row">
        <span>筛选</span>
        <span>排序</span>
      </div>
      <div
        data-testid="host-dialog"
        className="flex flex-col overflow-hidden"
        style={{ width: editorWidth ? Number(editorWidth) : '90vw', height: '80vh' }}
      >
        <PromptEditorSDK value={value} initialLibrary={initialLibrary} onSave={() => {}} onCancel={() => {}} />
        <div className="flex justify-end p-2">
          <button type="button" data-testid="host-save" className="h-(--joy-control) px-3">
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<HostPage />)
