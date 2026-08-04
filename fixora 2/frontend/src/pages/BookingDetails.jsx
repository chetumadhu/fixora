import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiStar, FiAlertCircle } from 'react-icons/fi'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'

export default function BookingDetails() {
  const { bookingId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewSubmitted, setReviewSubmitted] = useState(false)
  const [complaintOpen, setComplaintOpen] = useState(false)
  const [complaintSubject, setComplaintSubject] = useState('')
  const [complaintDesc, setComplaintDesc] = useState('')
  const [complaintSent, setComplaintSent] = useState(false)

  const load = () => {
    api.get(`/api/bookings/${bookingId}`).then((res) => setBooking(res.data)).catch(() => setError('Booking not found'))
  }

  useEffect(() => { load() }, [bookingId])

  const cancelBooking = async () => {
    try {
      await api.post(`/api/bookings/${bookingId}/cancel`)
      load()
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not cancel booking')
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/reviews', { booking_id: bookingId, rating, comment })
      setReviewSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not submit review')
    }
  }

  const submitComplaint = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/complaints', { booking_id: bookingId, subject: complaintSubject, description: complaintDesc })
      setComplaintSent(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not submit complaint')
    }
  }

  if (error && !booking) return <div className="max-w-2xl mx-auto px-6 py-16 text-center text-gray-400">{error}</div>
  if (!booking) return <div className="max-w-2xl mx-auto px-6 py-16 text-center text-gray-400">Loading...</div>

  const canCancel = user?.role === 'customer' && !['completed', 'cancelled', 'rejected'].includes(booking.status)
  const canReview = user?.role === 'customer' && booking.status === 'completed' && !reviewSubmitted

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Booking #{booking.id.slice(0, 8)}</h1>
        <StatusBadge status={booking.status} />
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm p-3 rounded-lg mb-4">
          <FiAlertCircle className="mt-0.5 shrink-0" /> <span>{error}</span>
        </div>
      )}

      <div className="card p-6 space-y-4 mb-6">
        <Row label="Address" value={booking.address} />
        <Row label="Problem description" value={booking.problem_description || '—'} />
        <Row label="Estimated price" value={booking.estimated_price_min != null ? `₹${booking.estimated_price_min} – ₹${booking.estimated_price_max}` : '—'} />
        <Row label="Final price" value={booking.final_price != null ? `₹${booking.final_price}` : 'To be confirmed'} />
        <Row label="Created" value={new Date(booking.created_at).toLocaleString()} />
      </div>

      <div className="flex gap-3 mb-8">
        {canCancel && <button onClick={cancelBooking} className="btn-secondary flex-1">Cancel Booking</button>}
        {user?.role === 'customer' && (
          <button onClick={() => setComplaintOpen(!complaintOpen)} className="btn-ghost flex-1">Raise a Complaint</button>
        )}
      </div>

      {complaintOpen && !complaintSent && (
        <form onSubmit={submitComplaint} className="card p-6 space-y-3 mb-6">
          <h3 className="font-semibold">Raise a complaint</h3>
          <input required placeholder="Subject" value={complaintSubject} onChange={(e) => setComplaintSubject(e.target.value)} className="input" />
          <textarea required rows="3" placeholder="Describe the issue" value={complaintDesc} onChange={(e) => setComplaintDesc(e.target.value)} className="input" />
          <button type="submit" className="btn-primary w-full">Submit Complaint</button>
        </form>
      )}
      {complaintSent && <div className="card p-6 text-sm text-green-600 dark:text-green-300 mb-6">Complaint submitted. Our team will review it shortly.</div>}

      {canReview && (
        <form onSubmit={submitReview} className="card p-6 space-y-4">
          <h3 className="font-semibold">Rate this service</h3>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)}>
                <FiStar className={n <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} size={24} />
              </button>
            ))}
          </div>
          <textarea rows="3" placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} className="input" />
          <button type="submit" className="btn-primary w-full">Submit Review</button>
        </form>
      )}
      {reviewSubmitted && <div className="card p-6 text-sm text-green-600 dark:text-green-300">Thanks for your feedback!</div>}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-right">{value}</span>
    </div>
  )
}
