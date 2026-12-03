import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

const Unauthorized = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080D18] px-4 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10">
        <ShieldAlert size={28} className="text-rose-300" />
      </div>

      <h1 className="mt-6 text-2xl font-bold">You don't have access to this page</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        Your account role doesn't have permission to view this section of the portal.
      </p>

      <Link
        to="/login"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
      >
        Back to login
      </Link>
    </div>
  )
}

export default Unauthorized
