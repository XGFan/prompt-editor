import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from './store/store';
import { clampColumnWidths } from './store/actions';
import { useFittedColumnWidths } from './hooks/useFittedColumnWidths';
import { RightPanel } from './components/rightPanel/RightPanel';
import { FragmentsPanel } from './components/fragments/FragmentsPanel';
import { PromptTextPanel } from './components/promptText/PromptTextPanel';
import { ToastProvider, useReportFailure } from './components/ui/Toast';
import { Splitter } from './components/layout/Splitter';
import { ShortcutHelp } from './components/ui/ShortcutHelp';
import { HostSdkIntegrationDemo } from './sdk/demo/HostSdkIntegrationDemo';

function AppContent() {
  const { hydrateFromStorage, state, setColumnWidths, resetColumnWidths, save } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | undefined>(undefined);
  const pendingDelta = useRef({ fragments: 0, library: 0 });
  const report = useReportFailure();
  
  useEffect(() => {
    report(hydrateFromStorage(), '读取本地数据失败');
  }, [hydrateFromStorage, report]);

  const { library: libraryWidth, fragments: fragmentsWidth } = useFittedColumnWidths(containerRef, state.ui.columnWidths);

  const updateColumnWidths = useCallback((dFragments: number, dLibrary: number) => {
    pendingDelta.current.fragments += dFragments;
    pendingDelta.current.library += dLibrary;

    if (!requestRef.current) {
      requestRef.current = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const totalWidth = containerRef.current.offsetWidth;
        // Get fresh state to avoid closure staleness; start from the displayed (fitted) widths
        const currentWidths = clampColumnWidths({ totalWidth, ...useAppStore.getState().state.ui.columnWidths });
        
        setColumnWidths({
          totalWidth,
          fragments: currentWidths.fragments + pendingDelta.current.fragments,
          library: currentWidths.library + pendingDelta.current.library,
        });

        pendingDelta.current = { fragments: 0, library: 0 };
        requestRef.current = undefined;
      });
    }
  }, [setColumnWidths]);

  const handleLeftResize = useCallback((delta: number) => {
    updateColumnWidths(delta, 0);
  }, [updateColumnWidths]);

  const handleRightResize = useCallback((delta: number) => {
    // Dragging right splitter to right (positive delta) decreases library width
    updateColumnWidths(0, -delta);
  }, [updateColumnWidths]);

  const handleResizeEnd = useCallback(() => {
    report(save(), '保存失败');
  }, [report, save]);

  const handleReset = useCallback(() => {
    if (!containerRef.current) return;
    resetColumnWidths({ totalWidth: containerRef.current.offsetWidth });
    // Save after reset
    requestAnimationFrame(() => report(save(), '保存失败'));
  }, [report, resetColumnWidths, save]);

  return (
    <div ref={containerRef} className="relative flex h-screen w-full overflow-hidden bg-joy-bg-subtle font-sans text-sm text-joy-fg antialiased" data-testid="panel-container">
      <aside 
        data-testid="panel-fragments"
        className="flex-none h-full bg-joy-bg border-r border-joy-border" 
        style={{ width: fragmentsWidth }}
      >
        <FragmentsPanel />
      </aside>

      <Splitter
        id="splitter-left"
        onResize={handleLeftResize}
        onResizeEnd={handleResizeEnd}
        onDoubleClick={handleReset}
      />

      <main 
        data-testid="panel-text"
        className="flex-1 min-w-[360px] bg-joy-bg border-r border-joy-border overflow-hidden"
      >
        <PromptTextPanel />
      </main>

      <Splitter
        id="splitter-right"
        onResize={handleRightResize}
        onResizeEnd={handleResizeEnd}
        onDoubleClick={handleReset}
      />

      <aside 
        data-testid="panel-library"
        className="flex-none h-full" 
        style={{ width: libraryWidth }}
      >
        <RightPanel />
      </aside>

      <ShortcutHelp />
    </div>
  );
}

function App() {
  if (new URLSearchParams(window.location.search).get('sdkDemo') === '1') {
    return <HostSdkIntegrationDemo />;
  }

  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
