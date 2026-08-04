import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiStar, FiAlertCircle } from 'react-icons/fi'
import api from '../api/axios'

export default function BookingFlow() {
  const [params] = useSearchParams()
  const diagnosisId = params.get('diagnosis')
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [services, setServices] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [categoryId, setCategoryId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [technicianId, setTechnicianId] = useState('')
  const [address, setAddress] = useState('')
  const [problemDescription, setProblemDescription] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/api/services/categories').then((res) => setCategories(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!categoryId) { setServices([]); setTechnicians([]); return }
    api.get(`/api/services?category_id=${categoryId}`).then((res) => setServices(res.data)).catch(() => {})
    api.get(`/api/technicians?category_id=${categoryId}`).then((res) => setTechnicians(res.data)).catch(() => {})
  }, [categoryId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/api/bookings', {
        service_id: Number(serviceId),
        technician_id: technicianId || null,
        problem_description: problemDescription,
        diagnosis_session_id: diagnosisId || null,
        address,
      })
      setSuccess(true)
      setTimeout(() => navigate('/bookings'), 1500)
    } catch (err) {
      setError(err.response?.data?.detail || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-10">
          <h2 className="text-2xl font-bold mb-2">Booking confirmed!</h2>
          <p className="text-gray-500 dark:text-gray-400">Redirecting you to your booking history...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-extrabold mb-2">Book a Technician</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        {diagnosisId ? 'Based on your AI diagnosis, choose a service and confirm your booking.' : 'Choose a service category to get started.'}
      </p>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm p-3 rounded-lg mb-4">
          <FiAlertCircle className="mt-0.5 shrink-0" /> <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div>
          <label className="text-sm font-medium mb-1 block">Service category</label>
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {services.length > 0 && (
          <div>
            <label className="text-sm font-medium mb-1 block">Specific service</label>
            <select required value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="input">
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name} (₹{s.price_min}–₹{s.price_max})</option>
              ))}
            </select>
          </div>
        )}

        {technicians.length > 0 && (
          <div>
            <label className="text-sm font-medium mb-1 block">Choose a technician (optional)</label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setTechnicianId('')}
                className={`w-full text-left px-4 py-3 rounded-xl border ${technicianId === '' ? 'border-brand-400 bg-brand-50 dark:bg-ink-700' : 'border-gray-200 dark:border-ink-700'}`}
              >
                <span className="font-medium">Auto-assign</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">We'll match you with an available verified technician</span>
              </button>
              {technicians.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setTechnicianId(t.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between ${technicianId === t.id ? 'border-brand-400 bg-brand-50 dark:bg-ink-700' : 'border-gray-200 dark:border-ink-700'}`}
                >
                  <div>
                    <span className="font-medium">{t.name}</span>
                    <span className="block text-xs text-gray-500 dark:text-gray-400">{t.experience_years} yrs experience · {t.skills}</span>
                  </div>
                  <span className="flex items-center gap-1 text-sm text-amber-500"><FiStar /> {t.rating_avg || 'New'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="text-sm font-medium mb-1 block">Service address</label>
          <input required placeholder="Full address" value={address} onChange={(e) => setAddress(e.target.value)} className="input" />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Describe the problem</label>
          <textarea rows="3" placeholder="Add any extra detail for the technician" value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)} className="input" />
        </div>

        <button type="submit" disabled={loading || !serviceId} className="btn-primary w-full">
          {loading ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  )
}
