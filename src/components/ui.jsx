import { Link } from 'react-router-dom'
import { photoUrl } from '../api'
import { CATEGORIES, STATUSES, STATUS_COLORS, duration, formatShort, plural } from '../constants'

export function StatusBadge({ status }) {
  return (
    <span className="badge">
      <i style={{ background: STATUS_COLORS[status] }} />
      {STATUSES[status] || status}
    </span>
  )
}

export function Spinner({ text = 'Загрузка…' }) {
  return <div className="muted center pad"><span className="spinner" /> {text}</div>
}

export function ErrorBox({ text, onRetry }) {
  return (
    <div className="alert error">
      {text}
      {onRetry && <button className="link-btn" onClick={onRetry}>Повторить</button>}
    </div>
  )
}

export function Empty({ children }) {
  return <div className="muted center pad">{children}</div>
}

/** Шкала «Принята → В работе → Исправлена». */
export function ProgressSteps({ incident }) {
  if (incident.status === 'REJECTED') {
    return <div className="steps"><span className="step done">Отклонена: не городская проблема</span></div>
  }
  const level = { OPEN: 1, IN_PROGRESS: 2, RESOLVED: 3 }[incident.status] || 1
  return (
    <div className="steps">
      {['Принята', 'В работе', 'Исправлена'].map((label, n) => (
        <span key={label} className={'step' + (n < level ? ' done' : '')}>{label}</span>
      ))}
    </div>
  )
}

/** Строка жалобы в списках. */
export function IncidentCard({ incident: i, note }) {
  const age = i.status === 'RESOLVED'
    ? `исправлено за ${duration(i.createdAt, i.resolvedAt)}`
    : `${duration(i.createdAt)} назад`
  return (
    <Link to={`/incidents/${i.id}`} className="card incident">
      <img src={photoUrl(i.beforePhotoUrl)} alt="" loading="lazy" />
      <div className="incident-body">
        <div className="row between">
          <b>{CATEGORIES[i.category] || i.category}</b>
          <StatusBadge status={i.status} />
        </div>
        <div className="muted small">#{i.id} · {i.department} · {formatShort(i.createdAt)} · {age}</div>
        {i.description && <div className="small">{i.description}</div>}
        <div className="muted small">
          Приоритет {i.severityScore}/100 · {i.confirmationsCount} {plural(i.confirmationsCount, 'житель', 'жителя', 'жителей')}
          {i.rejectedAttempts > 0 && ` · отклонено фейков: ${i.rejectedAttempts}`}
        </div>
        {note && <div className="small note">{note}</div>}
      </div>
    </Link>
  )
}
