import { useEffect, useState } from 'react'
import { FiStar, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'

const TABS = ['requests', 'active', 'completed', 'reviews', 'profile']

export default function TechnicianDashboard() {
  const [tab, setTab] = useState('requests')
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [profile, setProfile] = useState(null)

  const loadBookings = () => api.get('/api/technicians/me/bookings').then((res) => setBookings(res.data)).catch(() => {})

  useEffect(() => {
    loadBookings()
    api.get('/api/technicians/me/reviews').then((res) => setReviews(res.data)).catch(() => {})
    api.get('/api/technicians/me').then((res) => setProfile(res.data)).catch(() => {})
  }, [])

  const updateStatus = async (id, status) => {
    await api.patch(`/api/bookings/${id}/status`, { status })
    loadBookings()
  }

  const requests = bookings.filter((b) => b.status === 'pending')
  const active = bookings.filter((b) => ['accepted', 'in_progress'].includes(b.status))
  const completed = bookings.filter((b) => b.status === 'completed')

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-1">Technician Dashboard</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Manage your bookings, jobs, and reviews</p>

      {profile && (
        <div className="card p-6 mb-8 flex items-center justify-between">
          <div>
            <p className="font-semibold">{profile.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{profile.skills}</p>
          </div>
          <div className="flex items-center gap-1 text-amber-500 font-semibold">
            <FiStar /> {profile.rating_avg || 'New'} <span className="text-gray-400 text-sm font-normal">({profile.rating_count} reviews)</span>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize whitespace-nowrap transition ${
              tab === t ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-ink-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            {t} {t === 'requests' && requests.length > 0 && `(${requests.length})`}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="space-y-3">
          {requests.length === 0 && <p className="text-sm text-gray-400">No new booking requests.</p>}
          {requests.map((b) => (
            <div key={b.id} className="card p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">Booking #{b.id.slice(0, 8)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{b.address}</p>
                <p className="text-xs text-gray-400 mt-1">{b.problem_description}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateStatus(b.id, 'accepted')} className="btn-primary !px-3 !py-2 text-sm gap-1">
                  <FiCheckCircle /> Accept
                </button>
                <button onClick={() => updateStatus(b.id, 'rejected')} className="btn-secondary !px-3 !py-2 text-sm gap-1">
                  <FiXCircle /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'active' && (
        <div className="space-y-3">
          {active.length === 0 && <p className="text-sm text-gray-400">No active jobs.</p>}
          {active.map((b) => (
            <div key={b.id} className="card p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">Booking #{b.id.slice(0, 8)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{b.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={b.status} />
                {b.status === 'accepted' && (
                  <button onClick={() => updateStatus(b.id, 'in_progress')} className="btn-secondary !px-3 !py-2 text-sm">Start Job</button>
                )}
                {b.status === 'in_progress' && (
                  <button onClick={() => updateStatus(b.id, 'completed')} className="btn-primary !px-3 !py-2 text-sm">Mark Complete</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'completed' && (
        <div className="space-y-3">
          {completed.length === 0 && <p className="text-sm text-gray-400">No completed jobs yet.</p>}
          {completed.map((b) => (
            <div key={b.id} className="card p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">Booking #{b.id.slice(0, 8)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{b.address}</p>
              </div>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 && <p className="text-sm text-gray-400">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex items-center gap-1 text-amber-500 mb-2">
                {Array.from({ length: r.rating }).map((_, i) => <FiStar key={i} className="fill-amber-400" />)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">{r.comment || 'No comment left.'}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'profile' && profile && (
        <div className="card p-6 space-y-3 text-sm">
          <p><span className="text-gray-500 dark:text-gray-400">Experience:</span> {profile.experience_years} years</p>
          <p><span className="text-gray-500 dark:text-gray-400">Skills:</span> {profile.skills}</p>
          <p><span className="text-gray-500 dark:text-gray-400">Availability:</span> {profile.availability || 'Not set'}</p>
          <p><span className="text-gray-500 dark:text-gray-400">Status:</span> <StatusBadge status={profile.status} /></p>
        </div>
      )}
    </div>
  )
}
