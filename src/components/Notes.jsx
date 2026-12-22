import React, { useEffect, useState } from 'react'
import { api, todayStr } from '../api.js'

function shiftDate(ds, delta) {
  const d = new Date(ds + 'T00:00:00')
  d.setDate(d.getDate() + delta)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export default function Notes() {
  const [date, setDate] = useState(todayStr())
  const [content, setContent] = useState('')
  const [saved, setSaved] = useState(false)
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(false)

  const loadDate = (ds) => {
    setLoading(true)
    api.notes.get(ds)
      .then(n => setContent(n ? n.content : ''))
      .catch(() => setContent(''))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadDate(date) }, [date])
  useEffect(() => { api.notes.list().then(setNotes).catch(() => {}) }, [])

  const save = async () => {
    await api.notes.save(date, content)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    api.notes.list().then(setNotes).catch(() => {})
  }

  const goPrev = () => setDate(shiftDate(date, -1))
  const goNext = () => setDate(shiftDate(date, 1))

  const others = notes
    .filter(n => n.date !== date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  return (
    <div className="notes-page">
      <h1>工作笔记</h1>

      <div className="note-nav">
        <button className="btn ghost" onClick={goPrev}>‹ 前一天</button>
        <input className="input date-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
        <button className="btn ghost" onClick={goNext}>后一天 ›</button>
        {date === todayStr() && <span className="chip active">今天</span>}
      </div>

      <textarea
        className="note-editor"
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="记录今天的工作、想法和反思…"
        disabled={loading}
      />

      <div className="note-actions">
        <button className="btn primary" onClick={save} disabled={loading}>保存</button>
        {saved && <span className="saved-flag">已保存 ✓</span>}
      </div>

      {others.length > 0 && (
        <div className="panel">
          <h2>其他日期的笔记</h2>
          <ul className="note-list">
            {others.map(n => (
              <li key={n.id}>
                <button className="note-link" onClick={() => setDate(n.date)}>
                  <div className="note-date">{n.date}</div>
                  <div className="note-preview">
                    {n.content.length > 60 ? n.content.slice(0, 60) + '…' : n.content}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
