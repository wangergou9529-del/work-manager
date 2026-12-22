import React, { useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import Tasks from './components/Tasks.jsx'
import Calendar from './components/Calendar.jsx'
import Pomodoro from './components/Pomodoro.jsx'
import Notes from './components/Notes.jsx'

const VIEWS = [
  { key: 'dashboard', label: '概览', icon: '🏠' },
  { key: 'tasks', label: '任务', icon: '✅' },
  { key: 'calendar', label: '日历', icon: '📅' },
  { key: 'pomodoro', label: '番茄钟', icon: '🍅' },
  { key: 'notes', label: '笔记', icon: '📝' }
]

export default function App() {
  const [view, setView] = useState('dashboard')
  const [refreshKey, setRefreshKey] = useState(0)
  const bump = () => setRefreshKey(k => k + 1)

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">工作台</div>
        <nav>
          {VIEWS.map(v => (
            <button
              key={v.key}
              className={`nav-btn ${view === v.key ? 'active' : ''}`}
              onClick={() => { setView(v.key); bump() }}
            >
              <span className="nav-icon">{v.icon}</span>
              {v.label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="main" key={refreshKey}>
        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
        {view === 'tasks' && <Tasks />}
        {view === 'calendar' && <Calendar onNavigate={setView} />}
        {view === 'pomodoro' && <Pomodoro />}
        {view === 'notes' && <Notes />}
      </main>
    </div>
  )
}
