import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// e2e/fixtures/sdk-host 引的是 dist-sdk 打包产物，dist-sdk 不入库，跑 E2E 前先重新打包
export default function globalSetup() {
  execSync('npm run build:sdk', { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'inherit' })
}
