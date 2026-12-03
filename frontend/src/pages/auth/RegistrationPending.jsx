import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Clock3,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react'

const RegistrationPending = () => {
  const location = useLocation()
  const message =
    location.state?.message ||
    'Your registration has been submitted and is awaiting approval.'

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b16] px-5 py-12 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.16),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.08),transparent_40%)]" />

      <section className="relative w-full max-w-xl rounded-3xl border border-white/[0.09] bg-white/[0.035] p-7 text-center shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-10">
        <Link
          to="/"
          className="absolute left-6 top-6 inline-flex items-center gap-2 text-xs text-slate-500 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          Home
        </Link>

        <div className="mx-auto mb-6 mt-10 flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-300/15 bg-amber-300/[0.05]">
          <Clock3 size={36} className="text-amber-300" />
        </div>

        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
          Registration status
        </p>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Your registration is pending review
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400">
          {message}
        </p>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-black/20 p-5 text-left">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10">
              <ShieldCheck size={20} className="text-indigo-300" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-semibold">What happens next?</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Student and alumni accounts are reviewed by their institution. Institution and
                recruiter accounts are reviewed by the platform administrator. You'll be able to
                sign in once your account is approved.
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/login"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-slate-100"
        >
          Return to sign in
          <GraduationCap size={18} />
        </Link>

        <p className="mt-6 text-xs text-slate-600">
          Alumni Networking & Career Portal · ANCP
        </p>
      </section>
    </main>
  )
}

export default RegistrationPending
