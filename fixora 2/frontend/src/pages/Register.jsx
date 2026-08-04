import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Register() {
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'technician' ? 'technician' : 'customer')
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', address: '',
    experience_years: 0, skills: '', category_id: '', availability: '',
  })
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const { registerCustomer, registerTechnician } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/services/categories').then((res) => setCategories(res.data)).catch(() => {})
  }, [])

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (role === 'customer') {
        await registerCustomer({
          name: form.name, email: form.email, phone: form.phone,
          password: form.password, address: form.address,
        })
        navigate('/dashboard')
      } else {
        await registerTechnician({
          name: form.name, email: form.email, phone: form.phone, password: form.password,
          address: form.address, experience_years: Number(form.experience_years),
          skills: form.skills, category_id: Number(form.category_id), availability: form.availability,
        })
        setSuccess('Registration submitted! Your account is pending admin approval — you\'ll be able to log in once approved.')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Join Fixora as a customer or a service professional</p>

        <div className="flex gap-2 mb-6 bg-gray-100 dark:bg-ink-700 p-1 rounded-xl">
          {['customer', 'technician'].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                role === r ? 'bg-white dark:bg-ink-800 text-brand-600 dark:text-brand-400 shadow' : 'text-gray-500'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm p-3 rounded-lg mb-4">
            <FiAlertCircle className="mt-0.5 shrink-0" /> <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 text-sm p-3 rounded-lg mb-4">
            <FiCheckCircle className="mt-0.5 shrink-0" /> <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input required placeholder="Full name" value={form.name} onChange={update('name')} className="input" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="email" placeholder="Email" value={form.email} onChange={update('email')} className="input" />
            <input required placeholder="Phone number" value={form.phone} onChange={update('phone')} className="input" />
          </div>
          <input required type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={update('password')} className="input" />
          <input required placeholder="Address" value={form.address} onChange={update('address')} className="input" />

          {role === 'technician' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min="0" placeholder="Years of experience" value={form.experience_years} onChange={update('experience_years')} className="input" />
                <select required value={form.category_id} onChange={update('category_id')} className="input">
                  <option value="">Service category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <input required placeholder="Skills (comma separated)" value={form.skills} onChange={update('skills')} className="input" />
              <input placeholder="Availability (e.g. Mon-Sat 9am-7pm)" value={form.availability} onChange={update('availability')} className="input" />
              <div className="border border-dashed border-gray-300 dark:border-ink-700 rounded-xl p-4 text-center text-sm text-gray-400">
                Government ID Upload (demo — no file required to submit)
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : role === 'customer' ? 'Create Account' : 'Submit Application'}
          </button>
        </form>

        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
          Already have an account? <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">Log in</Link>
        </p>
      </motion.div>
    </div>
  )
}
