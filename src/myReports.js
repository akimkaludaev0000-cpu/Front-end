// «Мои жалобы»: номера заявок, отправленных с этого устройства (без регистрации — в localStorage браузера).
const KEY = 'smartbishkek.my'

export function getMyReports() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function addMyReport(incidentId, isDuplicate) {
  const list = getMyReports().filter((r) => r.id !== incidentId)
  list.unshift({ id: incidentId, at: new Date().toISOString(), duplicate: !!isDuplicate })
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)))
}

export function removeMyReport(incidentId) {
  localStorage.setItem(KEY, JSON.stringify(getMyReports().filter((r) => r.id !== incidentId)))
}
