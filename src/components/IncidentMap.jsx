import { useEffect, useState } from 'react'
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router-dom'
import 'leaflet/dist/leaflet.css'
import { photoUrl } from '../api'
import { BISHKEK_CENTER, CATEGORIES, STATUS_COLORS } from '../constants'
import { StatusBadge } from './ui'

function useBoundary() {
  const [geo, setGeo] = useState(null)
  useEffect(() => {
    fetch('/bishkek.geojson').then((r) => r.json()).then(setGeo).catch(() => {})
  }, [])
  return geo
}

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick?.(e.latlng.lat, e.latlng.lng) })
  return null
}

/**
 * Карта Бишкека. incidents — точки заявок; pick — выбранная точка новой жалобы; onPick(lat, lon) — клик по карте.
 */
export default function IncidentMap({ incidents = [], pick, onPick, height = 460, center = BISHKEK_CENTER, zoom = 13 }) {
  const boundary = useBoundary()
  return (
    <MapContainer center={center} zoom={zoom} style={{ height }} className="map" scrollWheelZoom>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />
      {boundary && (
        <GeoJSON data={boundary} interactive={false}
                 style={{ color: '#111', weight: 1.5, dashArray: '5 4', fillOpacity: 0.02 }} />
      )}
      {incidents.map((i) => (
        <CircleMarker key={i.id} center={[i.latitude, i.longitude]}
                      radius={5 + Math.round((i.severityScore || 0) / 14)}
                      pathOptions={{ color: '#fff', weight: 1.5, fillColor: STATUS_COLORS[i.status], fillOpacity: 0.9 }}>
          <Popup>
            <div className="popup">
              <b>{CATEGORIES[i.category] || i.category}</b>
              <div><StatusBadge status={i.status} /></div>
              {i.beforePhotoUrl && <img src={photoUrl(i.beforePhotoUrl)} alt="" />}
              <div className="muted small">{i.department} · приоритет {i.severityScore}</div>
              <Link to={`/incidents/${i.id}`}>Подробнее →</Link>
            </div>
          </Popup>
        </CircleMarker>
      ))}
      {pick && (
        <CircleMarker center={pick} radius={9}
                      pathOptions={{ color: '#111', weight: 3, fillColor: '#fff', fillOpacity: 1 }} />
      )}
      {onPick && <ClickHandler onPick={onPick} />}
    </MapContainer>
  )
}
