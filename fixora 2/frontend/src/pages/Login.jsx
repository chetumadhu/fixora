import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiAlertCircle } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'technician') navigate('/technician')
      else navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Log in to your Fixora account</p>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm p-3 rounded-lg mb-4">
            <FiAlertCircle className="mt-0.5 shrink-0" /> <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <FiMail className="absolute left-3 top-3.5 text-gray-400" />
            <input type="email" required placeholder="Email address" value={email}
              onChange={(e) => setEmail(e.target.value)} className="input pl-10" />
          </div>
          <div className="relative">
            <FiLock className="absolute left-3 top-3.5 text-gray-400" />
            <input type="password" required placeholder="Password" value={password}
              onChange={(e) => setPassword(e.target.value)} className="input pl-10" />
          </div>
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-brand-600 dark:text-brand-400 hover:underline">
              Forgot password?
            </Link>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
          Don't have an account? <Link to="/register" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">Sign up</Link>
        </p>

        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-ink-700 text-xs text-gray-400 space-y-1">
          <p className="font-semibold text-gray-500 dark:text-gray-300">Demo credentials (after running seed script):</p>
          <p>Admin — admin@fixora.com / madhuri123@</p>
          <p>Technician — rajesh.electrician@fixora.com / technician123</p>
          <p>Customer — demo.customer@fixora.com / customer123</p>
        </div>
      </motion.div>
    </div>
  )
}
