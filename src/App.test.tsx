import { act, render, screen } from '@testing-library/react'
import App from './App'
import { createInitialAppState, createInitialSessionUiState, useAppStore } from './store/store'

const localStorageMock = (function() {
  let store: Record<string, string> = {};
  return {
    getItem: function(key: string) {
      return store[key] || null;
    },
    setItem: function(key: string, value: string) {
      store[key] = value.toString();
    },
    clear: function() {
      store = {};
    },
    removeItem: function(key: string) {
      delete store[key];
    }
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

const resizeCallbacks = new Set<() => void>();
globalThis.ResizeObserver = class ResizeObserver {
  private readonly notify: () => void;
  constructor(callback: ResizeObserverCallback) {
    this.notify = () => callback([], this);
  }
  observe() {
    resizeCallbacks.add(this.notify);
  }
  unobserve() {}
  disconnect() {
    resizeCallbacks.delete(this.notify);
  }
};

const resizeContainer = (element: HTMLElement, width: number) => {
  Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width });
  act(() => resizeCallbacks.forEach((notify) => notify()));
};

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    useAppStore.setState({
      state: createInitialAppState(),
      sessionUi: createInitialSessionUiState(),
    });
    localStorage.clear();
  });

  it('renders without crashing', () => {
    render(<App />)
    expect(screen.getByText('片段区')).toBeInTheDocument()
  })

  it('窗口变窄只压显示宽度，不改存下的栏宽；变宽后恢复', () => {
    render(<App />);
    const container = screen.getByTestId('panel-container');

    resizeContainer(container, 1100);
    expect(screen.getByTestId('panel-fragments').style.width).toBe('360px');
    expect(screen.getByTestId('panel-library').style.width).toBe('372px');
    expect(useAppStore.getState().state.ui.columnWidths).toEqual({ library: 420, fragments: 640 });

    resizeContainer(container, 1600);
    expect(screen.getByTestId('panel-fragments').style.width).toBe('640px');
    expect(screen.getByTestId('panel-library').style.width).toBe('420px');
  });

  it('sdkDemo=1 时渲染宿主集成示例页', () => {
    window.history.replaceState({}, '', '/?sdkDemo=1');
    render(<App />);
    expect(screen.getByTestId('host-open-editor')).toBeInTheDocument();
    expect(screen.queryByText('片段区')).not.toBeInTheDocument();
  });
})
