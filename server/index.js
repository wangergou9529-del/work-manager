import express from 'express'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { read, write, uid, todayStr } from './store.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = 3001

app.use(express.json())

// ---- Tasks ----
app.get('/api/tasks', (req, res) => {
  const { tasks } = read()
  if (req.query.date) {
    return res.json(tasks.filter(t => t.dueDate === req.query.date))
  }
  res.json(tasks)
})

app.post('/api/tasks', (req, res) => {
  const data = read()
  const { title, priority = 'medium', dueDate = null } = req.body || {}
  if (!title || !title.trim()) return res.status(400).json({ error: 'title 不能为空' })
  const task = {
    id: uid(),
    title: title.trim(),
    priority,
    done: false,
    dueDate,
    createdAt: new Date().toISOString()
  }
  data.tasks.push(task)
  write(data)
  res.status(201).json(task)
})

app.patch('/api/tasks/:id', (req, res) => {
  const data = read()
  const t = data.tasks.find(t => t.id === req.params.id)
  if (!t) return res.status(404).json({ error: '任务不存在' })
  const { title, priority, done, dueDate } = req.body || {}
  if (title !== undefined) t.title = title
  if (priority !== undefined) t.priority = priority
  if (done !== undefined) t.done = done
  if (dueDate !== undefined) t.dueDate = dueDate
  write(data)
  res.json(t)
})

app.delete('/api/tasks/:id', (req, res) => {
  const data = read()
  const idx = data.tasks.findIndex(t => t.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: '任务不存在' })
  const [removed] = data.tasks.splice(idx, 1)
  write(data)
  res.json(removed)
})

// ---- Notes ----
app.get('/api/notes', (req, res) => {
  const { notes } = read()
  if (req.query.date) {
    return res.json(notes.find(n => n.date === req.query.date) || null)
  }
  res.json(notes)
})

app.post('/api/notes', (req, res) => {
  const data = read()
  const { date = todayStr(), content = '' } = req.body || {}
  let note = data.notes.find(n => n.date === date)
  if (note) {
    note.content = content
    note.updatedAt = new Date().toISOString()
  } else {
    note = { id: uid(), date, content, updatedAt: new Date().toISOString() }
    data.notes.push(note)
  }
  write(data)
  res.status(201).json(note)
})

// ---- Pomodoros ----
app.get('/api/pomodoros', (req, res) => {
  const { pomodoros } = read()
  if (req.query.date) {
    return res.json(pomodoros.filter(p => p.date === req.query.date))
  }
  res.json(pomodoros)
})

app.post('/api/pomodoros', (req, res) => {
  const data = read()
  const { taskId = null, minutes = 25 } = req.body || {}
  const p = {
    id: uid(),
    taskId,
    date: todayStr(),
    minutes,
    completedAt: new Date().toISOString()
  }
  data.pomodoros.push(p)
  write(data)
  res.status(201).json(p)
})

// ---- Summary (dashboard) ----
app.get('/api/summary', (req, res) => {
  const data = read()
  const today = todayStr()
  const todayTasks = data.tasks.filter(t => t.dueDate === today)
  const todayPoms = data.pomodoros.filter(p => p.date === today)
  const recentNotes = [...data.notes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
  res.json({
    todayTasks,
    todayPomCount: todayPoms.length,
    todayPomMinutes: todayPoms.reduce((s, p) => s + p.minutes, 0),
    pendingCount: data.tasks.filter(t => !t.done).length,
    recentNotes
  })
})

// ---- Serve built frontend in production ----
const dist = path.join(__dirname, '..', 'dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}

// ---- Local network IP detection ----
function getLanIPs() {
  const ifaces = os.networkInterfaces()
  const ips = []
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address)
      }
    }
  }
  return ips
}

app.listen(PORT, '0.0.0.0', () => {
  const lanIPs = getLanIPs()
  console.log(`\n========================================`)
  console.log(`  工作管理网站已启动`)
  console.log(`  本机访问:  http://localhost:${PORT}`)
  if (lanIPs.length > 0) {
    lanIPs.forEach(ip => console.log(`  局域网访问: http://${ip}:${PORT}`))
  }
  console.log(`========================================\n`)
})
