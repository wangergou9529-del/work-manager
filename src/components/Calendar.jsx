import React, { useEffect, useState } from 'react'
import { api, todayStr } from '../api.js'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']
const PRIO_COLOR = { high: 'red', medium: 'orange', low: 'blue' }

function monthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const startDay = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startDay; i++) cells.push(null)
  for (let d = 1; d <= days; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function fmt(year, month, day) {
  const m = String(month + 1).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${m}-${dd}`
}

export default function Calendar({ onNavigate }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [tasks, setTasks] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTasks, setSelectedTasks] = useState([])

  useEffect(() => {
    api.tasks.list().then(setTasks).catch(() => {})
  }, [])

  const cells = monthMatrix(year, month)
  const today = todayStr()

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const tasksByDate = {}
  tasks.forEach(t => {
    if (t.dueDate) {
      if (!tasksByDate[t.dueDate]) tasksByDate[t.dueDate] = []
      tasksByDate[t.dueDate].push(t)
    }
  })

  const selectDate = (day) => {
    const ds = fmt(year, month, day)
    setSelectedDate(ds)
    setSelectedTasks(tasksByDate[ds] || [])
  }

  return (
    <div className="calendar-page">
      <h1>日历</h1>

      <div className="cal-header">
        <button className="btn ghost" onClick={prevMonth}>‹</button>
        <span className="cal-title">{year} 年 {month + 1} 月</span>
        <button className="btn ghost" onClick={nextMonth}>›</button>
      </div>

      <div className="cal-grid">
        {WEEKDAYS.map(w => <div key={w} className="cal-weekday">{w}</div>)}
        {cells.map((day, i) => {
          if (!day) return <div key={i} className="cal-cell empty" />
          const ds = fmt(year, month, day)
          const dayTasks = tasksByDate[ds] || []
          const isToday = ds === today
          const isSelected = ds === selectedDate
          return (
            <div
              key={i}
              className={`cal-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => selectDate(day)}
            >
              <span className="cal-day">{day}</span>
              <div className="cal-dots">
                {dayTasks.slice(0, 3).map(t => (
                  <span key={t.id} className={`cal-dot ${PRIO_COLOR[t.priority] || 'blue'} ${t.done ? 'done' : ''}`} />
                ))}
                {dayTasks.length > 3 && <span className="cal-more">+{dayTasks.length - 3}</span>}
              </div>
            </div>
          )
        })}
      </div>

      {selectedDate && (
        <div className="cal-detail panel">
          <h2>{selectedDate} 的任务</h2>
          {selectedTasks.length === 0 ? (
            <p className="empty">这天没有任务安排</p>
          ) : (
            <ul className="task-list">
              {selectedTasks.map(t => (
                <li key={t.id} className={`task-item ${t.done ? 'done' : ''}`}>
                  <span className={`prio-dot ${t.priority}`} />
                  <span className="task-title">{t.title}</span>
                </li>
              ))}
            </ul>
          )}
          <button className="btn ghost" onClick={() => onNavigate('tasks')}>去添加任务 →</button>
        </div>
      )}
    </div>
  )
}
