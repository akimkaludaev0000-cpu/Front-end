import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import IncidentMap from '../components/IncidentMap'
import { ErrorBox, IncidentCard, Spinner } from '../components/ui'
import { STATUSES, STATUS_COLORS } from '../constants'
import { useIncidents } from '../useIncidents'

export default function MapPage() {
  const { items, loading, error, reload } = useIncidents()
  const [status, setStatus] = useState('')

  const shown = useMemo(() => (status ? items.filter((i) => i.status === status) : items), [items, status])
  const count = (s) => items.filter((i) => i.status === s).length

  return (
    <>
      <div className="row between wrap">
        <div>
          <h1>Городские проблемы Бишкека</h1>
          <p className="muted">Жители сообщают о проблеме по фото, ИИ определяет службу, а исправление проверяется по фото «после».</p>
        </div>
        <Link to="/report" className="btn">Сообщить о проблеме</Link>
      </div>

      <div className="stats">
        <Stat label="Всего жалоб" value={items.length} />
        <Stat label="Принято" value={count('OPEN')} />
        <Stat label="В работе" value={count('IN_PROGRESS')} />
        <Stat label="Исправлено" value={count('RESOLVED')} />
        <Stat label="Отклонено фейков" value={items.reduce((s, i) => s + (i.rejectedAttempts || 0), 0)} />
      </div>

      <div className="filters">
        <button className={'chip' + (status === '' ? ' active' : '')} onClick={() => setStatus('')}>Все</button>
        {Object.entries(STATUSES).map(([k, label]) => (
          <button key={k} className={'chip' + (status === k ? ' active' : '')} onClick={() => setStatus(k)}>
            <i style={{ background: STATUS_COLORS[k] }} />{label}
          </button>
        ))}
      </div>

      {error && <ErrorBox text={error} onRetry={reload} />}
      <IncidentMap incidents={shown} />
      <p className="muted small">Чем крупнее точка, тем выше приоритет. Нажмите на точку, чтобы открыть жалобу.</p>

      <div className="row between">
        <h2>Последние жалобы</h2>
        <Link to="/complaints">Все жалобы →</Link>
      </div>
      {loading ? <Spinner /> : (
        <div className="list">
          {shown.slice(0, 5).map((i) => <IncidentCard key={i.id} incident={i} />)}
        </div>
      )}
    </>
  )
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="muted small">{label}</div>
    </div>
  )
}
