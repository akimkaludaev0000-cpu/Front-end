import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { photoUrl } from '../api'
import { Empty, ErrorBox, Spinner } from '../components/ui'
import { CATEGORIES, duration, formatDate } from '../constants'
import { useIncidents } from '../useIncidents'

/** Исправленные проблемы: фото «до» и «после», за сколько исправили. */
export default function FixedPage() {
  const { items, loading, error, reload } = useIncidents()

  const fixed = useMemo(() => items
    .filter((i) => i.status === 'RESOLVED')
    .sort((a, b) => new Date(b.resolvedAt || b.createdAt) - new Date(a.resolvedAt || a.createdAt)), [items])

  const avgDays = useMemo(() => {
    const done = fixed.filter((i) => i.resolvedAt)
    if (!done.length) return null
    const ms = done.reduce((s, i) => s + (new Date(i.resolvedAt) - new Date(i.createdAt)), 0) / done.length
    return (ms / 864e5).toFixed(1)
  }, [fixed])

  return (
    <>
      <h1>Исправленные проблемы</h1>
      <p className="muted">
        Заявка закрывается, только если ИИ сравнил фото «до» и «после» и подтвердил: место то же, проблема устранена.
        {avgDays && <> Среднее время исправления — <b>{avgDays} дн.</b></>}
      </p>

      {error && <ErrorBox text={error} onRetry={reload} />}
      {loading ? <Spinner /> : !fixed.length ? <Empty>Пока ничего не исправлено</Empty> : (
        <div className="list">
          {fixed.map((i) => (
            <Link key={i.id} to={`/incidents/${i.id}`} className="card pad fixed">
              <div className="row between wrap">
                <b>{CATEGORIES[i.category] || i.category} · #{i.id}</b>
                <span className="muted small">
                  {i.resolvedAt ? `исправлено ${formatDate(i.resolvedAt)} · за ${duration(i.createdAt, i.resolvedAt)}` : 'исправлено'}
                </span>
              </div>
              <div className="muted small">{i.department}{i.description ? ` · ${i.description}` : ''}</div>
              <div className="before-after">
                <figure>
                  <img src={photoUrl(i.beforePhotoUrl)} alt="до" loading="lazy" />
                  <figcaption>До</figcaption>
                </figure>
                <figure>
                  {i.afterPhotoUrl ? <img src={photoUrl(i.afterPhotoUrl)} alt="после" loading="lazy" /> : <div className="noimg">нет фото</div>}
                  <figcaption>После</figcaption>
                </figure>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
