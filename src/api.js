// Адрес бэкенда. Локально задаётся в .env.development, на проде — в .env.production (или в настройках Vercel).
export const API_URL = (import.meta.env.VITE_API_URL || 'https://smartbishkek-backend.onrender.com').replace(/\/+$/, '')

/** Фото приходят относительными (/uploads/abc.jpg) — приписываем адрес бэкенда. */
export function photoUrl(path) {
  if (!path) return null
  return path.startsWith('http') ? path : API_URL + path
}

async function request(path, options) {
  let res
  try {
    res = await fetch(API_URL + path, options)
  } catch {
    throw new Error('Сервер не отвечает. Если он спал, подождите минуту и обновите страницу.')
  }
  let data = null
  try { data = await res.json() } catch { /* пустой ответ */ }
  if (!res.ok) throw new Error(data?.message || `Ошибка ${res.status}`)
  return data
}

export const api = {
  incidents: () => request('/api/incidents'),
  incident: (id) => request(`/api/incidents/${id}`),
  stats: () => request('/api/stats'),
  startWork: (id) => request(`/api/incidents/${id}/start`, { method: 'POST' }),

  /** Новое обращение: фото + координаты (+ комментарий). ИИ анализирует несколько секунд. */
  report: ({ file, lat, lon, comment }) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('lat', lat)
    fd.append('lon', lon)
    if (comment) fd.append('comment', comment)
    return request('/api/reports', { method: 'POST', body: fd })
  },

  /** Служба присылает фото «после» — ИИ сравнивает с «до». */
  verify: (id, file) => {
    const fd = new FormData()
    fd.append('file', file)
    return request(`/api/incidents/${id}/verify`, { method: 'POST', body: fd })
  },
}
