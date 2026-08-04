import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiZap, FiDroplet, FiWind, FiTool, FiHome, FiShield, FiSearch,
  FiCheckCircle, FiUserCheck, FiClock, FiTrendingUp, FiChevronDown,
} from 'react-icons/fi'
import api from '../api/axios'

const ICONS = {
  zap: FiZap, droplet: FiDroplet, wind: FiWind, hammer: FiTool,
  'refresh-cw': FiTool, box: FiTool, filter: FiDroplet, home: FiHome,
  brush: FiTool, video: FiShield, shield: FiShield,
}

const TESTIMONIALS = [
  { name: 'Priya Nair', role: 'Customer, Mumbai', text: 'The AI actually solved my fan issue in two minutes — no technician visit needed. First time a service app saved me money instead of pushing a booking.' },
  { name: 'Arjun Mehta', role: 'Customer, Pune', text: 'Booked an AC technician after the diagnosis flagged a gas refill. Transparent pricing upfront, no surprise charges on arrival.' },
  { name: 'Kavita Rao', role: 'Customer, Bengaluru', text: 'Loved that it asked me questions before jumping to booking. Felt like the app respected my time.' },
]

const FAQS = [
  { q: 'How does the AI diagnosis work?', a: 'You describe your problem and answer a short series of guided questions. Based on your answers, Fixora either gives you a safe DIY fix or tells you exactly why a technician is needed — along with an estimated price range.' },
  { q: 'Is it free to use the AI troubleshooting tool?', a: 'Yes, completely free, and you don\'t even need an account to try it.' },
  { q: 'Are technicians verified?', a: 'Every technician goes through an admin approval process, including ID verification, before they can accept bookings on Fixora.' },
  { q: 'What if I\'m not happy with the service?', a: 'You can rate and review every completed booking, and raise a complaint directly from your dashboard — our team reviews every case.' },
]

export default function Landing() {
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [openFaq, setOpenFaq] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/services/categories').then((res) => setCategories(res.data)).catch(() => setCategories([]))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    navigate('/troubleshoot')
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white dark:from-ink-900 dark:to-ink-900">
        <div className="max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
          <motion.span
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="inline-block badge bg-brand-100 text-brand-700 dark:bg-ink-700 dark:text-brand-300 mb-6"
          >
            AI-Assisted Smart Home Services
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6"
          >
            Diagnose First.<br />
            <span className="text-brand-600 dark:text-brand-400">Book Only When Needed.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10"
          >
            Fixora's AI assistant troubleshoots your home problem first. If it can't be fixed at home,
            we connect you to a verified technician — with transparent, upfront pricing.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            onSubmit={handleSearch}
            className="max-w-xl mx-auto flex items-center gap-2 card p-2"
          >
            <FiSearch className="ml-3 text-gray-400 shrink-0" size={20} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe your problem — e.g. 'AC not cooling'"
              className="flex-1 bg-transparent outline-none px-2 py-2"
            />
            <button type="submit" className="btn-primary shrink-0">Diagnose Now</button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-8 mt-10 text-sm text-gray-500 dark:text-gray-400"
          >
            <div className="flex items-center gap-2"><FiUserCheck className="text-brand-500" /> Verified technicians</div>
            <div className="flex items-center gap-2"><FiTrendingUp className="text-brand-500" /> Transparent pricing</div>
            <div className="flex items-center gap-2"><FiClock className="text-brand-500" /> Fast response</div>
          </motion.div>
        </div>
      </section>

      {/* SERVICE CATEGORIES */}
      <section id="services" className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-2">Explore Services</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-12">Verified professionals across every home service category</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.map((cat, i) => {
            const Icon = ICONS[cat.icon] || FiTool
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="card p-6 cursor-pointer group"
                onClick={() => navigate('/troubleshoot')}
              >
                <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-ink-700 flex items-center justify-center mb-4 group-hover:bg-brand-500 transition-colors">
                  <Icon className="text-brand-600 dark:text-brand-400 group-hover:text-white transition-colors" size={22} />
                </div>
                <h3 className="font-semibold mb-1">{cat.name}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{cat.description}</p>
                <p className="text-xs text-brand-600 dark:text-brand-400 font-medium mt-3">
                  ₹{cat.base_price_min} – ₹{cat.base_price_max}
                </p>
              </motion.div>
            )
          })}
          {categories.length === 0 && (
            <p className="col-span-4 text-center text-gray-400 text-sm">
              Categories will appear here once the backend is running and seeded (see README).
            </p>
          )}
        </div>
      </section>

      {/* WHY CHOOSE FIXORA */}
      <section className="bg-gray-50 dark:bg-ink-800/40 py-20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          {[
            { icon: FiZap, title: 'AI-First Diagnosis', desc: 'We try to solve your problem before booking anyone — saving you time and money.' },
            { icon: FiUserCheck, title: 'Verified Technicians', desc: 'Every technician is manually approved by our admin team before going live.' },
            { icon: FiTrendingUp, title: 'Transparent Pricing', desc: 'See estimated price ranges before you ever book — no surprise bills.' },
          ].map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card p-8"
            >
              <Icon className="text-brand-500 mb-4" size={28} />
              <h3 className="text-lg font-bold mb-2">{title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Describe your issue', desc: 'Tell Fixora what\'s wrong in plain language.' },
            { step: '02', title: 'AI diagnoses it', desc: 'Guided questions narrow down the cause and difficulty.' },
            { step: '03', title: 'Fix it or book it', desc: 'Get a DIY fix, or see verified technicians with pricing.' },
            { step: '04', title: 'Rate the service', desc: 'Once completed, rate and review your technician.' },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="relative"
            >
              <div className="text-5xl font-extrabold text-brand-100 dark:text-ink-700 mb-2">{s.step}</div>
              <h3 className="font-bold mb-1">{s.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-gray-50 dark:bg-ink-800/40 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Loved by homeowners</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                <FiCheckCircle className="text-brand-500 mb-3" />
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">"{t.text}"</p>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-gray-400">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={f.q} className="card p-5 cursor-pointer" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">{f.q}</h4>
                <FiChevronDown className={`transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </div>
              {openFaq === i && <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT / CTA */}
      <section id="contact" className="max-w-5xl mx-auto px-6 pb-24">
        <div className="card p-12 text-center bg-gradient-to-br from-brand-500 to-brand-700 !border-none">
          <h2 className="text-3xl font-bold text-white mb-3">Got a problem at home right now?</h2>
          <p className="text-brand-50 mb-8">Let Fixora's AI take a look before you call anyone.</p>
          <Link to="/troubleshoot" className="bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition inline-block">
            Start Free Diagnosis
          </Link>
        </div>
      </section>
    </div>
  )
}
