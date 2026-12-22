import React, { useEffect, useState } from 'react'
import { api, todayStr } from '../api.js'

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.summary().then(setSummary).catch(e => setError(e.message))
  }, [])

  if (error) return <div className="error-box">加载失败：{error}</div>
  if (!summary) return <div className="loading">加载中…</div>

  const today = todayStr()
  const pending = summary.todayTasks.filter(t => !t.done)

  return (
    <div className="dashboard">
      <h1>今日概览 <span className="date-sub">{today}</span></h1>

      <div className="stat-cards">
        <div className="stat-card" onClick={() => onNavigate('tasks')}>
          <div className="stat-num">{summary.pendingCount}</div>
          <div className="stat-label">待办任务</div>
        </div>
        <div className="stat-card" onClick={() => onNavigate('pomodoro')}>
          <div className="stat-num">{summary.todayPomCount}</div>
          <div className="stat-label">今日番茄 🍅</div>
        </div>
        <div className="stat-card" onClick={() => onNavigate('pomodoro')}>
          <div className="stat-num">{summary.todayPomMinutes}<small>分钟</small></div>
          <div className="stat-label">今日专注时长</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <h2>今日待办</h2>
          {pending.length === 0 ? (
            <p className="empty">今天没有待办任务 🎉</p>
          ) : (
            <ul className="task-list">
              {pending.map(t => (
                <li key={t.id} className="task-item">
                  <span className={`prio-dot ${t.priority}`} />
                  <span>{t.title}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>最近笔记</h2>
          {summary.recentNotes.length === 0 ? (
            <p className="empty">还没有笔记，去写一篇吧</p>
          ) : (
            <ul className="note-list">
              {summary.recentNotes.map(n => (
                <li key={n.id}>
                  <div className="note-date">{n.date}</div>
                  <div className="note-preview">
                    {n.content.length > 80 ? n.content.slice(0, 80) + '…' : n.content}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
