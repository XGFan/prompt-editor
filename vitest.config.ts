import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // Node 25+ 自带的 localStorage 全局在没给 --localstorage-file 时是 undefined，会挡住 jsdom 的实现
    execArgv: ['--no-experimental-webstorage'],
  },
})
