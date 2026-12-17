import { NavLink, Outlet } from 'react-router-dom'
import { Map, Camera, ListChecks, CheckCircle2, User, Building2, Landmark } from 'lucide-react'

const LINKS = [
  ['/', 'Карта', Map, true],
  ['/report', 'Сообщить', Camera],
  ['/complaints', 'Все жалобы', ListChecks],
  ['/fixed', 'Исправлено', CheckCircle2],
  ['/my', 'Мои жалобы', User],
  ['/services', 'Работа служб', Building2],
]

export default function Layout() {
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <NavLink to="/" className="logo">
            <span className="logo-mark"><Landmark size={16} /></span>
            ELConnect
          </NavLink>
          <nav className="nav">
            {LINKS.map(([to, label, Icon, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">
        Карта © участники OpenStreetMap · Фото проблем анализирует ИИ (Gemini)
      </footer>
    </>
  )
}
