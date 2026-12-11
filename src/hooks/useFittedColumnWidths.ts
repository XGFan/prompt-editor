import { useLayoutEffect, useState, type RefObject } from 'react';
import { clampColumnWidths } from '../store/actions';

interface ColumnWidths {
  library: number;
  fragments: number;
}

// store 里只存用户拖出来的宽度；这里按容器宽度算出实际显示的宽度，不回写 store，
// 所以窗口或宿主弹窗变窄时只压显示宽度，变宽后恢复用户宽度。
export function useFittedColumnWidths(
  containerRef: RefObject<HTMLElement | null>,
  widths: ColumnWidths,
  readOnly = false,
): ColumnWidths {
  const [containerWidth, setContainerWidth] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => setContainerWidth(container.offsetWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef]);

  if (!containerWidth) return widths;
  return clampColumnWidths({ totalWidth: containerWidth, ...widths, readOnly });
}
