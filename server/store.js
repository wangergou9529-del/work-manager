import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '..', 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

const EMPTY = { tasks: [], notes: [], pomodoros: [] }

function read() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8')
    const data = JSON.parse(raw)
    return {
      tasks: data.tasks || [],
      notes: data.notes || [],
      pomodoros: data.pomodoros || []
    }
  } catch {
    return structuredClone(EMPTY)
  }
}

function write(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tmp = DB_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8')
  fs.renameSync(tmp, DB_FILE)
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export { read, write, uid, todayStr, DB_FILE }
