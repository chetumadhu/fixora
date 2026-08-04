import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-6xl font-extrabold text-brand-500 mb-4">404</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Page not found.</p>
      <Link to="/" className="btn-primary">Back to Home</Link>
    </div>
  )
}
