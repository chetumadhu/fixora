import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTool, FiCalendar, FiBell, FiClock } from 'react-icons/fi'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    api.get('/api/bookings/me').then((res) => setBookings(res.data)).catch(() => {})
    api.get('/api/notifications/me').then((res) => setNotifications(res.data)).catch(() => {})
  }, [])

  const activeBookings = bookings.filter((b) => !['completed', 'cancelled', 'rejected'].includes(b.status))
  const completedCount = bookings.filter((b) => b.status === 'completed').length

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Here's what's happening with your home services.</p>

      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        {[
          { label: 'Active bookings', value: activeBookings.length, icon: FiCalendar },
          { label: 'Completed jobs', value: completedCount, icon: FiClock },
          { label: 'Unread notifications', value: notifications.filter((n) => !n.is_read).length, icon: FiBell },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
              <p className="text-3xl font-bold">{value}</p>
            </div>
            <Icon className="text-brand-500" size={26} />
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-10">
        <Link to="/troubleshoot" className="card p-6 hover:border-brand-400 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-ink-700 flex items-center justify-center">
            <FiTool className="text-brand-500" />
          </div>
          <div>
            <p className="font-semibold">Start AI Diagnosis</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Troubleshoot a new problem</p>
          </div>
        </Link>
        <Link to="/bookings" className="card p-6 hover:border-brand-400 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-ink-700 flex items-center justify-center">
            <FiCalendar className="text-brand-500" />
          </div>
          <div>
            <p className="font-semibold">View Booking History</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">See past and current bookings</p>
          </div>
        </Link>
        <Link to="/profile" className="card p-6 hover:border-brand-400 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-ink-700 flex items-center justify-center">
            <FiBell className="text-brand-500" />
          </div>
          <div>
            <p className="font-semibold">Manage Profile</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Update your details</p>
          </div>
        </Link>
      </div>

      <h2 className="text-lg font-bold mb-4">Active Bookings</h2>
      <div className="space-y-3">
        {activeBookings.length === 0 && (
          <p className="text-sm text-gray-400">No active bookings right now. Start a diagnosis to book a service.</p>
        )}
        {activeBookings.map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-5 flex items-center justify-between"
          >
            <div>
              <p className="font-semibold">Booking #{b.id.slice(0, 8)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{b.address}</p>
            </div>
            <div className="flex items-center gap-4">
              <StatusBadge status={b.status} />
              <Link to={`/bookings/${b.id}`} className="btn-ghost text-sm">Details</Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
