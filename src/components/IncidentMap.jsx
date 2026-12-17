import { useEffect, useState } from 'react'
import L from 'leaflet'
import { CircleMarker, GeoJSON, MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet'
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

const CATEGORY_ICONS = {
  pothole: '🕳️', trash: '🗑️', open_manhole: '⚠️', broken_light: '💡', damaged_stop: '🚏', other: '📍',
}

const escapeAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Метка-булавка с мини-фото проблемы: рамка — цвет статуса, размер растёт с приоритетом
const iconCache = new Map()
function pinIcon(i) {
  const size = 40 + Math.round((i.severityScore || 0) / 100 * 16) // 40..56 px
  const color = STATUS_COLORS[i.status] || '#7c3aed'
  const photo = i.beforePhotoUrl ? photoUrl(i.beforePhotoUrl) : ''
  const key = `${size}|${color}|${photo}|${i.category}`
  if (iconCache.has(key)) return iconCache.get(key)
  const inner = photo
    ? `<img src="${escapeAttr(photo)}" alt="" loading="lazy" />`
    : `<span class="pin-emoji">${CATEGORY_ICONS[i.category] || CATEGORY_ICONS.other}</span>`
  const icon = L.divIcon({
    className: 'pin-wrap',
    html: `<div class="pin" style="--pin:${color};--size:${size}px"><div class="pin-photo">${inner}</div>`
      + `<span class="pin-badge">${CATEGORY_ICONS[i.category] || CATEGORY_ICONS.other}</span></div>`,
    iconSize: [size, size + 10],
    iconAnchor: [size / 2, size + 10],
    popupAnchor: [0, -size - 6],
  })
  iconCache.set(key, icon)
  return icon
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
        <Marker key={i.id} position={[i.latitude, i.longitude]} icon={pinIcon(i)}
                zIndexOffset={i.severityScore || 0}>
          <Popup>
            <div className="popup">
              <b>{CATEGORIES[i.category] || i.category}</b>
              <div><StatusBadge status={i.status} /></div>
              {i.beforePhotoUrl && <img src={photoUrl(i.beforePhotoUrl)} alt="" />}
              <div className="muted small">{i.department} · приоритет {i.severityScore}</div>
              <Link to={`/incidents/${i.id}`}>Подробнее →</Link>
            </div>
          </Popup>
        </Marker>
      ))}
      {pick && (
        <CircleMarker center={pick} radius={9}
                      pathOptions={{ color: '#111', weight: 3, fillColor: '#fff', fillOpacity: 1 }} />
      )}
      {onPick && <ClickHandler onPick={onPick} />}
    </MapContainer>
  )
}
