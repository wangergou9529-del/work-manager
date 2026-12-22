import React, { useEffect, useRef, useState } from 'react'
import { api, todayStr } from '../api.js'

const MODES = {
  focus: { minutes: 25, label: '专注' },
  break: { minutes: 5, label: '休息' }
}

function beep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const play = (freq, start, dur) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.3, ctx.currentTime + start)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start(ctx.currentTime + start)
    osc.stop(ctx.currentTime + start + dur)
  }
  play(880, 0, 0.2)
  play(1100, 0.25, 0.2)
  play(1320, 0.5, 0.4)
}

export default function Pomodoro() {
  const [mode, setMode] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60)
  const [running, setRunning] = useState(false)
  const [tasks, setTasks] = useState([])
  const [taskId, setTaskId] = useState('')
  const [todayPoms, setTodayPoms] = useState([])
  const timerRef = useRef(null)

  const loadTasks = () => api.tasks.list().then(t => setTasks(t.filter(x => !x.done))).catch(() => {})
  const loadPoms = () => api.pomodoros.list(todayStr()).then(setTodayPoms).catch(() => {})
  useEffect(() => { loadTasks(); loadPoms() }, [])

  useEffect(() => {
    if (!running) return
    timerRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(timerRef.current)
          setRunning(false)
          beep()
          if (mode === 'focus') {
            api.pomodoros.create({ taskId: taskId || null, minutes: MODES.focus.minutes })
              .then(loadPoms)
              .catch(() => {})
          }
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [running])

  const switchMode = (m) => {
    setRunning(false)
    setMode(m)
    setSecondsLeft(MODES[m].minutes * 60)
  }

  const reset = () => {
    setRunning(false)
    setSecondsLeft(MODES[mode].minutes * 60)
  }

  const total = MODES[mode].minutes * 60
  const progress = (total - secondsLeft) / total
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const dash = 2 * Math.PI * 130

  return (
    <div className="pomodoro-page">
      <h1>番茄钟</h1>

      <div className="mode-switch">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            className={`chip ${mode === key ? 'active' : ''}`}
            onClick={() => switchMode(key)}
          >
            {m.label} {m.minutes} 分钟
          </button>
        ))}
      </div>

      <div className="pomodoro-circle">
        <svg width="300" height="300" viewBox="0 0 300 300">
          <circle cx="150" cy="150" r="130" fill="none" stroke="#e5e7eb" strokeWidth="12" />
          <circle
            cx="150" cy="150" r="130" fill="none"
            stroke={mode === 'focus' ? '#ef4444' : '#10b981'}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={dash * (1 - progress)}
            transform="rotate(-90 150 150)"
          />
        </svg>
        <div className="pomodoro-time">{mm}:{ss}</div>
      </div>

      <div className="pomo-controls">
        <button className="btn primary big" onClick={() => setRunning(r => !r)}>
          {running ? '暂停' : '开始'}
        </button>
        <button className="btn ghost" onClick={reset}>重置</button>
      </div>

      {mode === 'focus' && (
        <div className="pomo-task-bind">
          <label>关联任务：</label>
          <select value={taskId} onChange={e => setTaskId(e.target.value)}>
            <option value="">（不关联）</option>
            {tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </div>
      )}

      <div className="pomo-stats panel">
        <h2>今日战绩</h2>
        <p>完成了 <strong>{todayPoms.length}</strong> 个番茄，共专注 <strong>{todayPoms.reduce((s, p) => s + p.minutes, 0)}</strong> 分钟</p>
      </div>
    </div>
  )
}
