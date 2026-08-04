import { useEffect, useState } from 'react'
import { FiCheckCircle } from 'react-icons/fi'
import api from '../api/axios'

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/api/profile/me').then((res) => {
      setProfile(res.data)
      setForm({ name: res.data.name, phone: res.data.phone || '', address: res.data.address || '' })
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { data } = await api.patch('/api/profile/me', form)
    setProfile(data)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!profile) return <div className="max-w-xl mx-auto px-6 py-16 text-center text-gray-400">Loading...</div>

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-1">My Profile</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Manage your account details</p>

      <div className="card p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-ink-700 flex items-center justify-center text-2xl font-bold text-brand-600 dark:text-brand-400">
            {profile.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold">{profile.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{profile.role}</p>
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-300 text-sm p-3 rounded-lg mb-4">
            <FiCheckCircle /> Profile updated
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Full name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Email</label>
            <input className="input opacity-60" value={profile.email} disabled />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full">Save Changes</button>
        </form>
      </div>
    </div>
  )
}
