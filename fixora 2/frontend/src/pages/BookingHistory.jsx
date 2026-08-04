import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'

const FILTERS = ['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled']

export default function BookingHistory() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    api.get('/api/bookings/me').then((res) => setBookings(res.data)).catch(() => {})
  }, [])

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-1">Booking History</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Track and manage all your service bookings</p>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${
              filter === f ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-ink-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && <p className="text-sm text-gray-400">No bookings found for this filter.</p>}
        {filtered.map((b) => (
          <Link key={b.id} to={`/bookings/${b.id}`} className="card p-5 flex items-center justify-between block">
            <div>
              <p className="font-semibold">Booking #{b.id.slice(0, 8)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{b.address}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(b.created_at).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {b.estimated_price_min != null ? `₹${b.estimated_price_min}–₹${b.estimated_price_max}` : '—'}
              </span>
              <StatusBadge status={b.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
