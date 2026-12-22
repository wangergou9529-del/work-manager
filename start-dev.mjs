import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isWin = process.platform === 'win32'
const shell = isWin ? 'cmd.exe' : '/bin/sh'

const cmds = isWin
  ? [
      { name: 'server', cmd: 'node server\\index.js' },
      { name: 'web', cmd: 'node node_modules\\vite\\bin\\vite.js' }
    ]
  : [
      { name: 'server', cmd: 'node server/index.js' },
      { name: 'web', cmd: 'node node_modules/vite/bin/vite.js' }
    ]

const procs = []

for (const c of cmds) {
  const child = spawn(c.cmd, {
    cwd: __dirname,
    stdio: 'inherit',
    shell
  })
  procs.push(child)
  console.log(`[${c.name}] started (pid ${child.pid})`)
}

const cleanup = () => {
  for (const p of procs) {
    try { isWin ? spawn('taskkill', ['/pid', p.pid, '/T', '/F']) : p.kill('SIGTERM') } catch {}
  }
}

process.on('SIGINT', cleanup)
process.on('SIGTERM', cleanup)
process.on('exit', cleanup)
