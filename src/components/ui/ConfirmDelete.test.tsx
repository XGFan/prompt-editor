import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ConfirmDelete } from './ConfirmDelete'

const renderConfirm = (onConfirm: () => unknown = vi.fn(), cancelSide: 'start' | 'end' = 'end') => {
  render(
    <>
      <ConfirmDelete
        cancelSide={cancelSide}
        onConfirm={onConfirm}
        renderTrigger={({ ref, onClick }) => (
          <button ref={ref} type="button" onClick={onClick}>
            删除
          </button>
        )}
      />
      <button type="button">别处</button>
    </>,
  )
}

const trigger = () => screen.getByRole('button', { name: '删除' })
const confirmButton = () => screen.queryByRole('button', { name: '确认删除' })
const cancelButton = () => screen.getByRole('button', { name: '取消' })

describe('ConfirmDelete', () => {
  it('点删除后原位出现「确认删除」和「取消」，焦点在「取消」，「取消」落在原按钮那一侧', () => {
    renderConfirm(vi.fn(), 'end')
    fireEvent.click(trigger())

    const buttons = within(screen.getByRole('group', { name: '确认删除' })).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['确认删除', '取消'])
    expect(cancelButton()).toHaveFocus()
  })

  it('原按钮在行首时「取消」在前', () => {
    renderConfirm(vi.fn(), 'start')
    fireEvent.click(trigger())

    const buttons = within(screen.getByRole('group', { name: '确认删除' })).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['取消', '确认删除'])
  })

  it('点取消或按 Esc 收起、不删除，焦点回到原按钮', () => {
    const onConfirm = vi.fn()
    renderConfirm(onConfirm)

    fireEvent.click(trigger())
    fireEvent.click(cancelButton())
    expect(confirmButton()).toBeNull()
    expect(trigger()).toHaveFocus()

    fireEvent.click(trigger())
    fireEvent.keyDown(cancelButton(), { key: 'Escape' })
    expect(confirmButton()).toBeNull()
    expect(trigger()).toHaveFocus()
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('不会自动复原；焦点移到别处或窗口失焦时收起', () => {
    vi.useFakeTimers()
    try {
      renderConfirm()
      fireEvent.click(trigger())
      act(() => {
        vi.advanceTimersByTime(5000)
      })
      expect(confirmButton()).toBeInTheDocument()

      act(() => screen.getByRole('button', { name: '别处' }).focus())
      expect(confirmButton()).toBeNull()

      fireEvent.click(trigger())
      act(() => {
        window.dispatchEvent(new Event('blur'))
      })
      expect(confirmButton()).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('确认后请求进行中两个按钮都禁用，只执行一次', async () => {
    let finish = () => {}
    const onConfirm = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    renderConfirm(onConfirm)

    fireEvent.click(trigger())
    fireEvent.click(confirmButton()!)
    expect(confirmButton()).toBeDisabled()
    expect(cancelButton()).toBeDisabled()
    fireEvent.click(confirmButton()!)
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await act(async () => finish())
    expect(confirmButton()).toBeNull()
  })
})
