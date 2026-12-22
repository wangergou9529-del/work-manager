async function req(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  if (!res.ok) {
    const err = new Error(`请求失败 (${res.status})`)
    try {
      const body = await res.json()
      if (body.error) err.message = body.error
    } catch {}
    throw err
  }
  return res.json()
}

export const api = {
  tasks: {
    list: (date) => req(`/api/tasks${date ? `?date=${date}` : ''}`),
    create: (body) => req('/api/tasks', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => req(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id) => req(`/api/tasks/${id}`, { method: 'DELETE' })
  },
  notes: {
    list: () => req('/api/notes'),
    get: (date) => req(`/api/notes?date=${date}`),
    save: (date, content) => req('/api/notes', { method: 'POST', body: JSON.stringify({ date, content }) })
  },
  pomodoros: {
    list: (date) => req(`/api/pomodoros${date ? `?date=${date}` : ''}`),
    create: (body) => req('/api/pomodoros', { method: 'POST', body: JSON.stringify(body) })
  },
  summary: () => req('/api/summary')
}

export function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
