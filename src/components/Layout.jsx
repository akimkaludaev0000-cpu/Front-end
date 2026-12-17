import { NavLink, Outlet } from 'react-router-dom'

const LINKS = [
  ['/', 'Карта', true],
  ['/report', 'Сообщить'],
  ['/complaints', 'Все жалобы'],
  ['/fixed', 'Исправлено'],
  ['/my', 'Мои жалобы'],
  ['/services', 'Работа служб'],
]

export default function Layout() {
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <NavLink to="/" className="logo">SmartBishkek</NavLink>
          <nav className="nav">
            {LINKS.map(([to, label, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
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
