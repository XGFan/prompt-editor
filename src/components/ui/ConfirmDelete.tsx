import React, { useEffect, useRef, useState } from 'react';
import { Button, cn } from './Button';

interface TriggerProps {
  ref: React.RefObject<HTMLButtonElement | null>;
  onClick: (e: React.MouseEvent) => void;
}

interface ConfirmDeleteProps {
  /** 原来的删除按钮；点它后原位换成「确认删除」+「取消」 */
  renderTrigger: (props: TriggerProps) => React.ReactNode;
  onConfirm: () => unknown;
  /** 原按钮在这一行的哪一侧，「取消」落在同一侧，连点两下不会误删 */
  cancelSide: 'start' | 'end';
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

// 设计语言第 11 节的原地两步确认：展开时焦点给「取消」；取消或 Esc 收起并把焦点还给原按钮；
// 焦点移到别处或窗口失焦时收起；不自动复原；确认后请求进行中两个按钮都禁用。
export function ConfirmDelete({ renderTrigger, onConfirm, cancelSide, onOpenChange, className }: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const changeOpen = (next: boolean, restoreFocus = false) => {
    restoreFocusRef.current = restoreFocus;
    setOpen(next);
    onOpenChangeRef.current?.(next);
  };

  useEffect(() => {
    if (!open) {
      if (restoreFocusRef.current) {
        restoreFocusRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }
    cancelRef.current?.focus();
    const handleWindowBlur = () => {
      if (!pendingRef.current) {
        restoreFocusRef.current = false;
        setOpen(false);
        onOpenChangeRef.current?.(false);
      }
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [open]);

  if (!open) {
    return (
      <>
        {renderTrigger({
          ref: triggerRef,
          onClick: (e) => {
            e.stopPropagation();
            changeOpen(true);
          },
        })}
      </>
    );
  }

  const handleConfirm = async (e: React.MouseEvent) => {
    e.stopPropagation();
    pendingRef.current = true;
    setPending(true);
    try {
      await onConfirm();
    } finally {
      pendingRef.current = false;
      setPending(false);
      changeOpen(false, true);
    }
  };

  // Safari / WKWebView 点按钮不给焦点：按下时不让焦点离开这一组，免得先触发失焦收起
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();

  const confirmButton = (
    <Button type="button" size="sm" variant="danger" disabled={pending} onMouseDown={keepFocus} onClick={handleConfirm}>
      确认删除
    </Button>
  );
  const cancelButton = (
    <Button
      ref={cancelRef}
      type="button"
      size="sm"
      variant="secondary"
      disabled={pending}
      onMouseDown={keepFocus}
      onClick={(e) => {
        e.stopPropagation();
        changeOpen(false, true);
      }}
    >
      取消
    </Button>
  );

  return (
    <div
      role="group"
      aria-label="确认删除"
      className={cn('flex items-center gap-1', className)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        if (!pendingRef.current) changeOpen(false, true);
      }}
      onBlur={(e) => {
        if (!pendingRef.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) changeOpen(false);
      }}
    >
      {cancelSide === 'start' ? cancelButton : confirmButton}
      {cancelSide === 'start' ? confirmButton : cancelButton}
    </div>
  );
}
