import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, photoUrl } from '../api'
import IncidentMap from '../components/IncidentMap'
import { ProgressSteps, StatusBadge } from '../components/ui'
import { CATEGORIES } from '../constants'
import { addMyReport } from '../myReports'

export default function ReportPage() {
  const [pick, setPick] = useState(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const fileInput = useRef(null)

  function choosePhoto(f) {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError(null)
  }

  function locateMe() {
    if (!navigator.geolocation) return setError('Браузер не умеет определять местоположение')
    navigator.geolocation.getCurrentPosition(
      (p) => setPick([p.coords.latitude, p.coords.longitude]),
      () => setError('Не удалось определить местоположение — разрешите доступ или выберите точку на карте'),
    )
  }

  async function send() {
    if (!file) return setError('Добавьте фото проблемы')
    if (!pick) return setError('Отметьте место на карте')
    setSending(true)
    setError(null)
    try {
      const r = await api.report({ file, lat: pick[0], lon: pick[1], comment: comment.trim() })
      addMyReport(r.incident.id, r.isDuplicate)
      setResult(r)
    } catch (e) {
      setError(e.message)
    } finally {
      setSending(false)
    }
  }

  function reset() {
    setResult(null); setFile(null); setPreview(null); setComment(''); setPick(null)
  }

  if (result) {
    const i = result.incident
    return (
      <div className="narrow">
        <h1>{result.isDuplicate ? 'Спасибо, жалоба учтена' : 'Жалоба принята'}</h1>
        <p className="muted">
          {result.isDuplicate
            ? `О проблеме рядом уже сообщали — ваше обращение добавлено к заявке #${i.id}, её приоритет вырос.`
            : `Создана заявка #${i.id}. Её статус можно отслеживать в разделе «Мои жалобы».`}
        </p>
        <div className="card pad">
          <div className="row between">
            <b>{CATEGORIES[i.category] || i.category}</b>
            <StatusBadge status={i.status} />
          </div>
          <div className="muted small">Ответственная служба: {i.department}</div>
          {i.description && <p>{i.description}</p>}
          <ProgressSteps incident={i} />
          <img className="photo" src={photoUrl(i.beforePhotoUrl)} alt="" />
        </div>
        <div className="row gap">
          <Link className="btn" to={`/incidents/${i.id}`}>Отслеживать заявку</Link>
          <button className="btn secondary" onClick={reset}>Сообщить ещё</button>
        </div>
      </div>
    )
  }

  return (
    <>
      <h1>Сообщить о проблеме</h1>
      <p className="muted">Сфотографируйте проблему и отметьте место на карте. ИИ сам определит, что это и какая служба отвечает.</p>
      <div className="grid-2">
        <div>
          <h3>1. Место</h3>
          <IncidentMap pick={pick} onPick={(lat, lon) => setPick([lat, lon])} height={380} />
          <div className="row between small">
            <span className="muted">
              {pick ? `${pick[0].toFixed(5)}, ${pick[1].toFixed(5)}` : 'Нажмите на карту, чтобы выбрать место'}
            </span>
            <button className="link-btn" onClick={locateMe}>Моё местоположение</button>
          </div>
        </div>
        <div>
          <h3>2. Фото</h3>
          <div className="drop" onClick={() => fileInput.current.click()}>
            {preview ? <img src={preview} alt="" /> : <span className="muted">Нажмите, чтобы выбрать фото<br /><small>JPEG, PNG или WebP до 10 МБ</small></span>}
          </div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden
                 onChange={(e) => choosePhoto(e.target.files[0])} />

          <h3>3. Комментарий <span className="muted small">(необязательно)</span></h3>
          <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
                    placeholder="Например: глубокая яма у остановки, машины объезжают по встречке" />

          {error && <div className="alert error">{error}</div>}
          <button className="btn wide" disabled={sending} onClick={send}>
            {sending ? <><span className="spinner light" /> ИИ анализирует фото…</> : 'Отправить жалобу'}
          </button>
        </div>
      </div>
    </>
  )
}
