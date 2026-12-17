import { Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ComplaintsPage from './pages/ComplaintsPage'
import FixedPage from './pages/FixedPage'
import IncidentPage from './pages/IncidentPage'
import MapPage from './pages/MapPage'
import MyPage from './pages/MyPage'
import ReportPage from './pages/ReportPage'
import ServicesPage from './pages/ServicesPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<MapPage />} />
        <Route path="report" element={<ReportPage />} />
        <Route path="complaints" element={<ComplaintsPage />} />
        <Route path="fixed" element={<FixedPage />} />
        <Route path="my" element={<MyPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="incidents/:id" element={<IncidentPage />} />
        <Route path="*" element={<p className="muted center pad">Страница не найдена. <Link to="/">На главную</Link></p>} />
      </Route>
    </Routes>
  )
}
