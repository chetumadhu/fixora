import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../api/axios'

export default function ForgotPassword() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const requestCode = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/api/auth/forgot-password', { email })
      setMessage(data.message)
      if (data.demo_reset_code) setDemoCode(data.demo_reset_code)
      setStep(2)
    } catch {
      setError('Something went wrong. Please try again.')
    }
  }

  const resetPassword = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/auth/reset-password', { email, reset_code: resetCode, new_password: newPassword })
      setMessage('Password reset! Redirecting to login...')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid reset code.')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-1">Reset your password</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {step === 1 ? "Enter your email and we'll send a reset code." : 'Enter the code and your new password.'}
        </p>

        {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-sm p-3 rounded-lg mb-4">{error}</div>}
        {message && <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 text-sm p-3 rounded-lg mb-4">{message}</div>}
        {demoCode && (
          <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-sm p-3 rounded-lg mb-4">
            Demo mode — your reset code is: <strong>{demoCode}</strong> (in production this is emailed, not shown here)
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={requestCode} className="space-y-4">
            <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            <button type="submit" className="btn-primary w-full">Send Reset Code</button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-4">
            <input required placeholder="6-digit reset code" value={resetCode} onChange={(e) => setResetCode(e.target.value)} className="input" />
            <input required type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input" />
            <button type="submit" className="btn-primary w-full">Reset Password</button>
          </form>
        )}

        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-6">
          <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">Back to login</Link>
        </p>
      </motion.div>
    </div>
  )
}
