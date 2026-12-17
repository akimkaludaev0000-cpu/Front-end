import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, photoUrl } from '../api'
import IncidentMap from '../components/IncidentMap'
import { ErrorBox, ProgressSteps, Spinner, StatusBadge } from '../components/ui'
import { CATEGORIES, duration, formatDate, plural } from '../constants'

/** Отслеживание одной заявки: этапы, хронология, фото, действия службы. */
export default function IncidentPage() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(null)
  const afterInput = useRef(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      setData(await api.incident(id))
    } catch (e) {
      setError(e.message)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  async function start() {
    setBusy('start'); setMessage(null)
    try {
      await api.startWork(id)
      setMessage({ ok: true, text: 'Заявка взята в работу' })
      await load()
    } catch (e) {
      setMessage({ ok: false, text: e.message })
    } finally {
      setBusy(null)
    }
  }

  async function verify(file) {
    if (!file) return
    setBusy('verify'); setMessage({ ok: true, text: 'ИИ сравнивает фото «до» и «после»…' })
    try {
      const r = await api.verify(id, file)
      setMessage(r.verified
        ? { ok: true, text: `Исправление подтверждено. ${r.reason || ''}` }
        : { ok: false, text: `Не принято: ${r.reason || 'проблема не устранена или фото снято в другом месте'}. Заявка остаётся открытой.` })
      await load()
    } catch (e) {
      setMessage({ ok: false, text: e.message })
    } finally {
      setBusy(null)
      afterInput.current.value = ''
    }
  }

  if (error) return <ErrorBox text={error} onRetry={load} />
  if (!data) return <Spinner />

  const { incident: i, reports } = data
  const active = i.status === 'OPEN' || i.status === 'IN_PROGRESS'

  return (
    <>
      <Link to="/complaints" className="muted small">← Все жалобы</Link>
      <div className="row between wrap">
        <h1>{CATEGORIES[i.category] || i.category} <span className="muted">#{i.id}</span></h1>
        <StatusBadge status={i.status} />
      </div>
      <p className="muted">{i.department} · поступила {formatDate(i.createdAt)}</p>

      <ProgressSteps incident={i} />
      {i.status === 'OPEN' && <p className="small">Ждёт службу уже <b>{duration(i.createdAt)}</b></p>}
      {i.status === 'IN_PROGRESS' && <p className="small">В работе уже <b>{duration(i.startedAt || i.createdAt)}</b></p>}
      {i.status === 'RESOLVED' && i.resolvedAt && <p className="small">Исправлено за <b>{duration(i.createdAt, i.resolvedAt)}</b></p>}

      <div className="grid-2">
        <div>
          <div className="before-after">
            <figure>
              <img src={photoUrl(i.beforePhotoUrl)} alt="до" />
              <figcaption>Фото жителя</figcaption>
            </figure>
            {i.afterPhotoUrl && (
              <figure>
                <img src={photoUrl(i.afterPhotoUrl)} alt="после" />
                <figcaption>После исправления</figcaption>
              </figure>
            )}
          </div>
          {i.description && <p>{i.description}</p>}
          <div className="facts">
            <div><span className="muted">Приоритет</span><b>{i.severityScore}/100</b></div>
            <div><span className="muted">Сообщили жители</span><b>{i.confirmationsCount}</b></div>
            <div><span className="muted">Отклонено фейковых отчётов</span><b>{i.rejectedAttempts}</b></div>
          </div>
          <IncidentMap incidents={[i]} center={[i.latitude, i.longitude]} zoom={16} height={240} />
        </div>

        <div>
          <h3>Хронология</h3>
          <Timeline incident={i} reports={reports} />

          {active && (
            <div className="card pad service">
              <h3>Для службы</h3>
              <p className="muted small">
                Возьмите заявку в работу, а после ремонта загрузите фото того же места. ИИ сравнит его с фото жителя.
              </p>
              <div className="row gap wrap">
                {i.status === 'OPEN' && (
                  <button className="btn secondary" disabled={!!busy} onClick={start}>
                    {busy === 'start' ? 'Сохраняю…' : 'Взять в работу'}
                  </button>
                )}
                <button className="btn" disabled={!!busy} onClick={() => afterInput.current.click()}>
                  {busy === 'verify' ? <><span className="spinner light" /> Проверка…</> : 'Загрузить фото «после»'}
                </button>
                <input ref={afterInput} type="file" accept="image/jpeg,image/png,image/webp" hidden
                       onChange={(e) => verify(e.target.files[0])} />
              </div>
            </div>
          )}
          {message && <div className={'alert ' + (message.ok ? 'ok' : 'error')}>{message.text}</div>}
        </div>
      </div>
    </>
  )
}

function Timeline({ incident: i, reports }) {
  const events = [{ at: i.createdAt, title: 'Жалоба поступила', text: `ИИ определил: ${CATEGORIES[i.category] || i.category} → ${i.department}` }]
  // повторные жалобы: первые две отдельно, остальные одной строкой, чтобы хронология не разрасталась
  const repeats = reports.slice(1)
  repeats.slice(0, 2).forEach((r) => events.push({
    at: r.createdAt, title: 'Ещё один житель сообщил о проблеме', text: r.comment || 'Приоритет заявки повышен',
  }))
  if (repeats.length > 2) {
    const rest = repeats.length - 2
    events.push({
      at: repeats[repeats.length - 1].createdAt,
      title: `Ещё ${rest} ${plural(rest, 'житель сообщил', 'жителя сообщили', 'жителей сообщили')} о проблеме`,
      text: 'Каждое подтверждение поднимает приоритет заявки',
    })
  }
  if (i.startedAt) events.push({ at: i.startedAt, title: 'Служба взяла в работу', text: i.department })
  if (i.resolvedAt) events.push({ at: i.resolvedAt, title: 'Исправлено', text: 'ИИ сравнил фото «до» и «после» и подтвердил ремонт' })
  events.sort((a, b) => new Date(a.at) - new Date(b.at))

  if (i.rejectedAttempts > 0) {
    events.push({
      title: `ИИ отклонил ${i.rejectedAttempts} ${plural(i.rejectedAttempts, 'отчёт', 'отчёта', 'отчётов')} службы`,
      text: 'Фото «после» не совпало с местом или проблема не была устранена',
      warn: true,
    })
  }
  if (i.status === 'REJECTED') events.push({ title: 'Отклонена', text: 'На фото не обнаружена городская проблема', warn: true })
  if (i.status === 'OPEN') events.push({ title: 'Ожидает службу', pending: true })
  if (i.status === 'IN_PROGRESS') events.push({ title: 'Ожидает фото «после» от службы', pending: true })

  return (
    <ol className="timeline">
      {events.map((e, n) => (
        <li key={n} className={(e.pending ? 'pending' : '') + (e.warn ? ' warn' : '')}>
          <div className="t-title">{e.title}</div>
          {e.at && <div className="muted small">{formatDate(e.at)}</div>}
          {e.text && <div className="small">{e.text}</div>}
        </li>
      ))}
    </ol>
  )
}
