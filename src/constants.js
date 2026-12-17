export const CATEGORIES = {
  pothole: 'Яма на дороге',
  trash: 'Мусор',
  open_manhole: 'Открытый люк',
  broken_light: 'Не работает фонарь',
  damaged_stop: 'Повреждённая остановка',
  other: 'Другое',
}

export const STATUSES = {
  OPEN: 'Принята',
  IN_PROGRESS: 'В работе',
  RESOLVED: 'Исправлена',
  REJECTED: 'Отклонена',
}

// Спокойные цвета: только для точек на карте и маленьких меток статуса
export const STATUS_COLORS = {
  OPEN: '#b45309',
  IN_PROGRESS: '#1d4ed8',
  RESOLVED: '#15803d',
  REJECTED: '#9ca3af',
}

export const BISHKEK_CENTER = [42.8763, 74.6108]

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const shortFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })

export function formatDate(iso) {
  return iso ? dateFmt.format(new Date(iso)) : '—'
}

export function formatShort(iso) {
  return iso ? shortFmt.format(new Date(iso)) : '—'
}

/** «3 дня», «5 часов», «меньше часа» между двумя датами (вторая — по умолчанию сейчас). */
export function duration(fromIso, toIso) {
  if (!fromIso) return '—'
  const ms = (toIso ? new Date(toIso) : new Date()) - new Date(fromIso)
  const hours = Math.max(0, Math.round(ms / 36e5))
  if (hours < 1) return 'меньше часа'
  if (hours < 24) return `${hours} ${plural(hours, 'час', 'часа', 'часов')}`
  const days = Math.round(hours / 24)
  return `${days} ${plural(days, 'день', 'дня', 'дней')}`
}

export function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}
