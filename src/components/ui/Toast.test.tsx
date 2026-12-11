import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ToastProvider, useReportFailure } from './Toast'

function Probe({ action }: { action: () => Promise<unknown> }) {
  const report = useReportFailure()
  return (
    <button type="button" onClick={() => report(action(), '删除失败')}>
      执行
    </button>
  )
}

describe('useReportFailure', () => {
  it('store 动作失败时就近弹出错误提示', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <ToastProvider>
        <Probe action={() => Promise.reject(new Error('storage full'))} />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: '执行' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('删除失败')
    vi.restoreAllMocks()
  })
})
