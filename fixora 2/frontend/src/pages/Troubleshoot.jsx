import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiCheckCircle, FiAlertTriangle, FiTool, FiArrowRight } from 'react-icons/fi'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Troubleshoot() {
  const [problems, setProblems] = useState([])
  const [problemKey, setProblemKey] = useState(null)
  const [session, setSession] = useState(null)
  const [question, setQuestion] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/troubleshoot/problems').then((res) => setProblems(res.data)).catch(() => setProblems([]))
  }, [])

  const selectProblem = async (key) => {
    setLoading(true)
    setProblemKey(key)
    try {
      const { data } = await api.post('/api/troubleshoot/start', { problem_key: key })
      setSession(data.session_id)
      setQuestion({ id: data.question_id, text: data.question_text, options: data.options })
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const answer = async (opt) => {
    setLoading(true)
    try {
      const { data } = await api.post('/api/troubleshoot/answer', {
        session_id: session, question_id: question.id, answer: opt,
      })
      if (data.finished) {
        setResult(data.result)
        setQuestion(null)
      } else {
        setQuestion({ id: data.question_id, text: data.question_text, options: data.options })
      }
    } finally {
      setLoading(false)
    }
  }

  const restart = () => {
    setProblemKey(null)
    setSession(null)
    setQuestion(null)
    setResult(null)
  }

  const goToBooking = () => {
    if (!user) {
      navigate('/login')
      return
    }
    navigate(`/book?diagnosis=${session}`)
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <span className="badge bg-brand-100 text-brand-700 dark:bg-ink-700 dark:text-brand-300 mb-3">AI Troubleshooting Assistant</span>
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3">What's going wrong at home?</h1>
        <p className="text-gray-500 dark:text-gray-400">Answer a couple of quick questions — we'll try to solve it before recommending a technician.</p>
      </div>

      <AnimatePresence mode="wait">
        {!problemKey && (
          <motion.div key="problems" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid sm:grid-cols-2 gap-4">
            {problems.map((p) => (
              <button
                key={p.problem_key}
                onClick={() => selectProblem(p.problem_key)}
                className="card p-5 text-left hover:border-brand-400 flex items-center justify-between"
              >
                <span className="font-semibold">{p.label}</span>
                <FiArrowRight className="text-brand-500" />
              </button>
            ))}
          </motion.div>
        )}

        {question && (
          <motion.div key={question.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="card p-8">
            <h3 className="text-lg font-semibold mb-6">{question.text}</h3>
            <div className="space-y-3">
              {question.options.map((opt) => (
                <button
                  key={opt}
                  disabled={loading}
                  onClick={() => answer(opt)}
                  className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 dark:border-ink-700 hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-ink-700 transition disabled:opacity-50"
                >
                  {opt}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8">
            <div className="flex items-center gap-3 mb-4">
              {result.resolved ? (
                <FiCheckCircle className="text-green-500 shrink-0" size={28} />
              ) : (
                <FiAlertTriangle className="text-amber-500 shrink-0" size={28} />
              )}
              <h3 className="text-xl font-bold">
                {result.resolved ? 'Likely fixable — try this first!' : 'This needs a professional'}
              </h3>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1">Likely cause</p>
                <p className="text-gray-500 dark:text-gray-400">{result.cause}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  {result.resolved ? 'Suggested DIY fix' : 'What we recommend'}
                </p>
                <p className="text-gray-500 dark:text-gray-400">{result.diy_suggestion}</p>
              </div>
              <div className="flex gap-6">
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-200">Difficulty</p>
                  <p className="text-gray-500 dark:text-gray-400">{result.difficulty}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-200">Estimated price</p>
                  <p className="text-gray-500 dark:text-gray-400">
                    {result.price_min === 0 && result.price_max === 0 ? 'No cost — DIY' : `₹${result.price_min} – ₹${result.price_max}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={restart} className="btn-secondary flex-1">Diagnose another issue</button>
              {!result.resolved && (
                <button onClick={goToBooking} className="btn-primary flex-1 gap-2">
                  <FiTool /> Book a Technician
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
