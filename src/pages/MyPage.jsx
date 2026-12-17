import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Empty, ErrorBox, IncidentCard, ProgressSteps, Spinner } from '../components/ui'
import { formatDate } from '../constants'
import { getMyReports, removeMyReport } from '../myReports'
import { useIncidents } from '../useIncidents'

/** Жалобы, отправленные с этого устройства, и их текущий статус. */
export default function MyPage() {
  const { items, loading, error, reload } = useIncidents()
  const [mine, setMine] = useState(getMyReports)

  const rows = useMemo(() => {
    const byId = new Map(items.map((i) => [i.id, i]))
    return mine.map((m) => ({ ...m, incident: byId.get(m.id) })).filter((r) => r.incident)
  }, [items, mine])

  function forget(id) {
    removeMyReport(id)
    setMine(getMyReports())
  }

  return (
    <>
      <h1>Мои жалобы</h1>
      <p className="muted">Жалобы, отправленные с этого устройства. Регистрация не нужна: список хранится в вашем браузере.</p>

      {error && <ErrorBox text={error} onRetry={reload} />}
      {loading ? <Spinner /> : !rows.length ? (
        <Empty>
          Вы ещё не отправляли жалоб с этого устройства.<br />
          <Link to="/report">Сообщить о проблеме →</Link>
        </Empty>
      ) : (
        <div className="list">
          {rows.map(({ id, at, duplicate, incident }) => (
            <div key={id}>
              <IncidentCard
                incident={incident}
                note={`Вы сообщили ${formatDate(at)}${duplicate ? ' — о проблеме уже знали, ваша жалоба подняла её приоритет' : ''}`}
              />
              <div className="row between my-progress">
                <ProgressSteps incident={incident} />
                <button className="link-btn muted small" onClick={() => forget(id)}>Убрать из списка</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
