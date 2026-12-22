import React, { useEffect, useState } from 'react'
import { api, todayStr } from '../api.js'

const PRIORITIES = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' }
]

export default function Tasks() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState(todayStr())
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState(null)

  const load = () => api.tasks.list().then(setTasks).catch(e => setError(e.message))
  useEffect(() => { load() }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    try {
      await api.tasks.create({ title, priority, dueDate })
      setTitle('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  const toggle = async (t) => {
    await api.tasks.update(t.id, { done: !t.done })
    load()
  }

  const remove = async (t) => {
    await api.tasks.remove(t.id)
    load()
  }

  const shown = tasks.filter(t =>
    filter === 'all' ? true :
    filter === 'pending' ? !t.done :
    t.done
  ).sort((a, b) => a.done - b.done)

  return (
    <div className="tasks-page">
      <h1>任务列表</h1>

      <form className="add-form" onSubmit={add}>
        <input
          className="input title-input"
          placeholder="要做什么？"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <select className="input" value={priority} onChange={e => setPriority(e.target.value)}>
          {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}优先级</option>)}
        </select>
        <input
          className="input"
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />
        <button className="btn primary" type="submit">添加</button>
      </form>

      <div className="filter-row">
        {['all', 'pending', 'done'].map(f => (
          <button
            key={f}
            className={`chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? '全部' : f === 'pending' ? '未完成' : '已完成'}
          </button>
        ))}
      </div>

      {error && <div className="error-box">{error}</div>}

      {shown.length === 0 ? (
        <p className="empty">暂无任务</p>
      ) : (
        <ul className="task-list">
          {shown.map(t => (
            <li key={t.id} className={`task-item ${t.done ? 'done' : ''}`}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span className={`prio-dot ${t.priority}`} title={`${t.priority}优先级`} />
              <span className="task-title">{t.title}</span>
              {t.dueDate && <span className="task-date">{t.dueDate}</span>}
              <button className="btn-icon" onClick={() => remove(t)} title="删除">✕</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
