import { Link } from 'react-router-dom'
import { FiZap, FiMail, FiPhone, FiMapPin } from 'react-icons/fi'

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-gray-300 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FiZap className="text-brand-400" />
            <span className="text-xl font-extrabold text-white">Fixora</span>
          </div>
          <p className="text-sm text-gray-400">Diagnose First. Book Only When Needed.</p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/troubleshoot" className="hover:text-brand-400">AI Diagnosis</Link></li>
            <li><Link to="/#services" className="hover:text-brand-400">Services</Link></li>
            <li><Link to="/register?role=technician" className="hover:text-brand-400">Become a Technician</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li><Link to="/#how-it-works" className="hover:text-brand-400">How it works</Link></li>
            <li><Link to="/#faq" className="hover:text-brand-400">FAQ</Link></li>
            <li><Link to="/#contact" className="hover:text-brand-400">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-center gap-2"><FiMail /> support@fixora.com</li>
            <li className="flex items-center gap-2"><FiPhone /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><FiMapPin /> Pune, Maharashtra, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-sm text-gray-500">
        © 2026 Fixora. All Rights Reserved. Developed by Madhuri Shewale.
      </div>
    </footer>
  )
}
