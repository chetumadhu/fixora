import { useEffect, useState } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { FiUsers, FiUserCheck, FiCalendar, FiDollarSign, FiCheck, FiX } from 'react-icons/fi'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

const TABS = ['overview', 'customers', 'technicians', 'bookings', 'reviews', 'complaints']

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [customers, setCustomers] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [complaints, setComplaints] = useState([])
  const [search, setSearch] = useState('')

  const loadAll = () => {
    api.get('/api/admin/stats').then((r) => setStats(r.data)).catch(() => {})
    api.get('/api/admin/customers').then((r) => setCustomers(r.data)).catch(() => {})
    api.get('/api/admin/technicians').then((r) => setTechnicians(r.data)).catch(() => {})
    api.get('/api/admin/bookings').then((r) => setBookings(r.data)).catch(() => {})
    api.get('/api/admin/reviews').then((r) => setReviews(r.data)).catch(() => {})
    api.get('/api/admin/complaints').then((r) => setComplaints(r.data)).catch(() => {})
  }

  useEffect(() => { loadAll() }, [])

  const approveTechnician = async (id, status) => {
    await api.patch(`/api/admin/technicians/${id}/status`, { status })
    loadAll()
  }

  const toggleCustomer = async (id) => {
    await api.patch(`/api/admin/customers/${id}/toggle-active`)
    loadAll()
  }

  const updateComplaint = async (id, status) => {
    await api.patch(`/api/admin/complaints/${id}/status`, { status })
    loadAll()
  }

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  )

  const pendingTechs = technicians.filter((t) => t.status === 'pending')

  const bookingStatusCounts = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected'].map(
    (s) => bookings.filter((b) => b.status === s).length
  )

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-brand-500 text-white flex items-center justify-center text-xl font-bold">
          MS
        </div>
        <div>
          <h1 className="text-2xl font-bold">Madhuri Shewale</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Super Admin · Fixora Platform</p>
        </div>
      </div>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize whitespace-nowrap transition ${
              tab === t ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-ink-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            {t} {t === 'technicians' && pendingTechs.length > 0 && `(${pendingTechs.length} pending)`}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            <StatCard icon={FiUsers} label="Customers" value={stats.total_customers} />
            <StatCard icon={FiUserCheck} label="Technicians" value={stats.total_technicians} sub={`${stats.pending_technicians} pending`} />
            <StatCard icon={FiCalendar} label="Total Bookings" value={stats.total_bookings} sub={`${stats.completed_bookings} completed`} />
            <StatCard icon={FiDollarSign} label="Revenue" value={`₹${stats.total_revenue.toLocaleString()}`} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Booking Status Breakdown</h3>
              <Doughnut
                data={{
                  labels: ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'],
                  datasets: [{
                    data: bookingStatusCounts,
                    backgroundColor: ['#fbbf24', '#60a5fa', '#a78bfa', '#34d399', '#9ca3af', '#f87171'],
                  }],
                }}
              />
            </div>
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Complaints Overview</h3>
              <Bar
                data={{
                  labels: ['Open', 'In Review', 'Resolved'],
                  datasets: [{
                    label: 'Complaints',
                    data: [
                      complaints.filter((c) => c.status === 'open').length,
                      complaints.filter((c) => c.status === 'in_review').length,
                      complaints.filter((c) => c.status === 'resolved').length,
                    ],
                    backgroundColor: '#18b07d',
                    borderRadius: 6,
                  }],
                }}
                options={{ plugins: { legend: { display: false } } }}
              />
            </div>
          </div>
        </>
      )}

      {tab === 'customers' && (
        <div>
          <input placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className="input mb-4 max-w-sm" />
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-ink-700 text-left">
                <tr>
                  <th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Status</th><th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="border-t border-gray-100 dark:border-ink-700">
                    <td className="p-4">{c.name}</td>
                    <td className="p-4">{c.email}</td>
                    <td className="p-4">
                      <span className={`badge ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {c.is_active ? 'active' : 'deactivated'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => toggleCustomer(c.id)} className="btn-ghost text-xs">
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'technicians' && (
        <div className="space-y-3">
          {technicians.map((t) => (
            <div key={t.id} className="card p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">{t.name} <span className="text-xs text-gray-400 ml-2">{t.email}</span></p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t.experience_years} yrs · {t.skills}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={t.status} />
                {t.status === 'pending' && (
                  <>
                    <button onClick={() => approveTechnician(t.id, 'approved')} className="btn-primary !px-3 !py-2 text-xs gap-1">
                      <FiCheck /> Approve
                    </button>
                    <button onClick={() => approveTechnician(t.id, 'rejected')} className="btn-secondary !px-3 !py-2 text-xs gap-1">
                      <FiX /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-ink-700 text-left">
              <tr><th className="p-4">Booking</th><th className="p-4">Address</th><th className="p-4">Status</th><th className="p-4">Price</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-gray-100 dark:border-ink-700">
                  <td className="p-4">#{b.id.slice(0, 8)}</td>
                  <td className="p-4">{b.address}</td>
                  <td className="p-4"><StatusBadge status={b.status} /></td>
                  <td className="p-4">{b.estimated_price_min != null ? `₹${b.estimated_price_min}–₹${b.estimated_price_max}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <p className="text-sm font-semibold mb-1">Rating: {r.rating}/5</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{r.comment || 'No comment'}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="card p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">{c.subject}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{c.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={c.status} />
                <select
                  value={c.status}
                  onChange={(e) => updateComplaint(c.id, e.target.value)}
                  className="input !py-1.5 !px-2 text-xs w-auto"
                >
                  <option value="open">Open</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <Icon className="text-brand-500" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}
