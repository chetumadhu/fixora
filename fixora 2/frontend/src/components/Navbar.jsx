import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { FiSun, FiMoon, FiMenu, FiX } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const dashboardPath = user?.role === 'admin'
    ? '/admin'
    : user?.role === 'technician'
    ? '/technician'
    : '/dashboard'

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-ink-900/80 border-b border-gray-100 dark:border-ink-700">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold text-brand-600 dark:text-brand-400">Fixora</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link to="/#how-it-works" className="hover:text-brand-600 dark:hover:text-brand-400">How it works</Link>
          <Link to="/#services" className="hover:text-brand-600 dark:hover:text-brand-400">Services</Link>
          <Link to="/troubleshoot" className="hover:text-brand-600 dark:hover:text-brand-400">AI Diagnosis</Link>
          <Link to="/#faq" className="hover:text-brand-600 dark:hover:text-brand-400">FAQ</Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-ink-700 transition"
            aria-label="Toggle theme"
          >
            {dark ? <FiSun /> : <FiMoon />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="text-sm text-gray-500">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn-secondary !px-4 !py-2 text-sm" onClick={() => navigate(dashboardPath)}>
                Dashboard
              </button>
              <button
                className="btn-ghost text-sm"
                onClick={() => {
                  logout()
                  navigate('/')
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link to="/login" className="btn-ghost text-sm">Log in</Link>
              <Link to="/register" className="btn-primary text-sm !px-4 !py-2">Get Started</Link>
            </div>
          )}

          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-3 text-sm font-medium">
          <Link to="/#services" onClick={() => setOpen(false)}>Services</Link>
          <Link to="/troubleshoot" onClick={() => setOpen(false)}>AI Diagnosis</Link>
          {user ? (
            <>
              <Link to={dashboardPath} onClick={() => setOpen(false)}>Dashboard</Link>
              <button className="text-left text-red-500" onClick={() => { logout(); setOpen(false); navigate('/') }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
