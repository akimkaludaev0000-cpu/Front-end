import { useMemo, useState } from 'react'
import { Empty, ErrorBox, IncidentCard, Spinner } from '../components/ui'
import { CATEGORIES, STATUSES } from '../constants'
import { useIncidents } from '../useIncidents'

const SORTS = {
  new: ['Сначала новые', (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
  old: ['Сначала старые', (a, b) => new Date(a.createdAt) - new Date(b.createdAt)],
  priority: ['По приоритету', (a, b) => b.severityScore - a.severityScore],
  people: ['По числу жителей', (a, b) => b.confirmationsCount - a.confirmationsCount],
}

/** История всех жалоб с поиском и фильтрами. */
export default function ComplaintsPage() {
  const { items, loading, error, reload } = useIncidents()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('new')

  const shown = useMemo(() => {
    const text = q.trim().toLowerCase()
    return items
      .filter((i) => !status || i.status === status)
      .filter((i) => !category || i.category === category)
      .filter((i) => !text || [i.description, i.department, CATEGORIES[i.category], `#${i.id}`]
        .some((s) => s && s.toLowerCase().includes(text)))
      .sort(SORTS[sort][1])
  }, [items, q, status, category, sort])

  return (
    <>
      <h1>Все жалобы</h1>
      <p className="muted">Полная история обращений жителей: от новых до исправленных.</p>

      <div className="toolbar">
        <input type="search" placeholder="Поиск: описание, служба, номер" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Все статусы</option>
          {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Все категории</option>
          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </div>

      {error && <ErrorBox text={error} onRetry={reload} />}
      {loading ? <Spinner /> : (
        <>
          <p className="muted small">Найдено: {shown.length}</p>
          <div className="list">
            {shown.map((i) => <IncidentCard key={i.id} incident={i} />)}
          </div>
          {!shown.length && <Empty>Ничего не найдено</Empty>}
        </>
      )}
    </>
  )
}
