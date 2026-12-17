import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Empty, ErrorBox, Spinner } from '../components/ui'
import { duration, plural } from '../constants'
import { useIncidents } from '../useIncidents'

const DAY = 864e5

/** Контроль работы городских служб: сколько заявок висит, как быстро исправляют, сколько фейковых отписок. */
export default function ServicesPage() {
  const { items, loading, error, reload } = useIncidents()

  const rows = useMemo(() => {
    const groups = new Map()
    for (const i of items) {
      if (i.status === 'REJECTED') continue
      const name = i.department || 'Не указана'
      if (!groups.has(name)) groups.set(name, [])
      groups.get(name).push(i)
    }
    return [...groups.entries()].map(([name, list]) => {
      const open = list.filter((i) => i.status === 'OPEN')
      const inWork = list.filter((i) => i.status === 'IN_PROGRESS')
      const done = list.filter((i) => i.status === 'RESOLVED')
      const timed = done.filter((i) => i.resolvedAt)
      const avgDays = timed.length
        ? timed.reduce((s, i) => s + (new Date(i.resolvedAt) - new Date(i.createdAt)), 0) / timed.length / DAY
        : null
      const waiting = [...open, ...inWork].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      return {
        name, total: list.length, open: open.length, inWork: inWork.length, done: done.length,
        fakes: list.reduce((s, i) => s + (i.rejectedAttempts || 0), 0),
        avgDays, oldest: waiting[0],
        share: list.length ? Math.round((done.length / list.length) * 100) : 0,
      }
    }).sort((a, b) => (b.open + b.inWork) - (a.open + a.inWork))
  }, [items])

  return (
    <>
      <h1>Работа служб</h1>
      <p className="muted">
        Сколько заявок у каждой службы, как быстро их исправляют и сколько раз служба пыталась закрыть заявку
        «липовым» фото (такие отчёты отклоняет ИИ).
      </p>

      {error && <ErrorBox text={error} onRetry={reload} />}
      {loading ? <Spinner /> : !rows.length ? <Empty>Нет данных</Empty> : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Служба</th>
                <th className="num">Ждут</th>
                <th className="num">В работе</th>
                <th className="num">Исправлено</th>
                <th>Доля исправленных</th>
                <th className="num">Среднее время</th>
                <th className="num">Фейковых отчётов</th>
                <th>Дольше всех ждёт</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td><b>{r.name}</b><div className="muted small">{r.total} {plural(r.total, 'заявка', 'заявки', 'заявок')}</div></td>
                  <td className="num">{r.open}</td>
                  <td className="num">{r.inWork}</td>
                  <td className="num">{r.done}</td>
                  <td>
                    <div className="bar"><i style={{ width: r.share + '%' }} /></div>
                    <span className="muted small">{r.share}%</span>
                  </td>
                  <td className="num">{r.avgDays != null ? `${r.avgDays.toFixed(1)} дн.` : '—'}</td>
                  <td className={'num' + (r.fakes ? ' warn-text' : '')}>{r.fakes}</td>
                  <td className="small">
                    {r.oldest ? <Link to={`/incidents/${r.oldest.id}`}>#{r.oldest.id} · {duration(r.oldest.createdAt)}</Link> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
