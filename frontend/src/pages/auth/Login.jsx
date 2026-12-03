import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Users,
  BriefcaseBusiness,
} from 'lucide-react'

import Button from '../../components/ui/Button'
import { APP_CONFIG, USER_ROLES } from '../../data/mockData'
import { useAuth } from '../../context/AuthContext'

const DASHBOARD_ROUTES = {
  STUDENT: '/student/dashboard',
  ALUMNI: '/alumni/dashboard',
  INSTITUTION: '/institution/dashboard',
  RECRUITER: '/recruiter/dashboard',
  ADMIN: '/admin/dashboard',
}

const PUBLIC_ROLES = [
  {
    value: USER_ROLES.STUDENT,
    label: 'Student',
    description: 'Explore alumni, opportunities and career connections.',
    icon: GraduationCap,
  },
  {
    value: USER_ROLES.INSTITUTION,
    label: 'Institution',
    description: 'Manage students, alumni and institutional activities.',
    icon: ShieldCheck,
  },
  {
    value: USER_ROLES.ALUMNI,
    label: 'Alumni',
    description: 'Mentor students and build professional connections.',
    icon: Users,
  },
  {
    value: USER_ROLES.RECRUITER,
    label: 'Recruiter',
    description: 'Connect with eligible students and publish jobs.',
    icon: BriefcaseBusiness,
  },
]

/* =========================
   CUSTOM ROLE DROPDOWN
========================= */

const RoleDropdown = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  const selectedRole = PUBLIC_ROLES.find(
    (item) => item.value === value,
  )

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      )
    }
  }, [])

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ${
          open
            ? 'border-indigo-400/50 bg-indigo-500/[0.08] shadow-[0_0_30px_rgba(99,102,241,0.12)]'
            : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          {selectedRole ? (
            <>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-400/10">
                <selectedRole.icon size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {selectedRole.label}
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {selectedRole.description}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-slate-500">
                <Users size={19} />
              </div>

              <div>
                <p className="text-sm font-medium text-slate-300">
                  Choose your role
                </p>

                <p className="mt-0.5 text-xs text-slate-600">
                  Select how you want to continue
                </p>
              </div>
            </>
          )}
        </div>

        <div
          className={`ml-3 shrink-0 text-slate-500 transition-transform duration-300 ${
            open ? 'rotate-180 text-indigo-300' : ''
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="m6 9 6 6 6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </button>

      <div
        className={`absolute left-0 right-0 top-full z-50 mt-2 origin-top transition-all duration-200 ${
          open
            ? 'visible scale-100 opacity-100'
            : 'invisible scale-[0.98] opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
              Continue as
            </p>
          </div>

          <div className="space-y-1">
            {PUBLIC_ROLES.map((item) => {
              const Icon = item.icon
              const selected = value === item.value

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    onChange(item.value)
                    setOpen(false)
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all duration-200 ${
                    selected
                      ? 'bg-indigo-500/10 ring-1 ring-indigo-400/20'
                      : 'hover:bg-white/[0.06]'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                      selected
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-white/5 text-slate-500 group-hover:bg-white/10 group-hover:text-slate-300'
                    }`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        selected
                          ? 'text-white'
                          : 'text-slate-300'
                      }`}
                    >
                      {item.label}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-slate-600 group-hover:text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  {selected && (
                    <div className="h-2 w-2 shrink-0 rounded-full bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.9)]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

/* =========================
   LOGIN PAGE
========================= */

const Login = ({ defaultRole = '' }) => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState(defaultRole)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoginError('')
    setSubmitting(true)

    try {
      const user = await login(email.trim().toLowerCase(), password)
      navigate(DASHBOARD_ROUTES[user.role] || '/')
    } catch (error) {
      if (error.code === 'PENDING_APPROVAL' || error.code === 'REJECTED') {
        navigate('/register/pending', { state: { message: error.message } })
        return
      }

      setLoginError(error.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-background absolute inset-0 opacity-50" />

        <div className="animate-float absolute -left-40 top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="animate-float-slow absolute bottom-[-12rem] right-[-10rem] h-[32rem] w-[32rem] rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="animate-pulse-glow absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      {/* HEADER */}
      <header className="relative z-10 border-b border-white/10 bg-slate-950/40 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/10">
              <GraduationCap size={22} />
            </div>

            <div>
              <p className="text-sm font-bold tracking-wide text-white">
                {APP_CONFIG.shortName}
              </p>

              <p className="text-xs text-slate-400">
                {APP_CONFIG.institution}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="relative z-10 flex min-h-[calc(100vh-81px)] items-center justify-center px-4 py-12 sm:px-6">
        <div className="grid w-full max-w-6xl overflow-visible rounded-3xl border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/30 backdrop-blur-xl lg:grid-cols-2">
          
          {/* LEFT */}
          <section className="relative hidden overflow-hidden border-r border-white/10 p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Professional Network
              </div>

              <h1 className="max-w-lg font-bold text-4xl leading-[1.08] tracking-[-0.04em] xl:text-5xl">
                Your network can become your{' '}
                <span className="gradient-text">
                  next opportunity.
                </span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
                Connect with your institution, alumni, students and
                recruiters through one trusted professional ecosystem.
              </p>
            </div>

            <div className="mt-12 space-y-4">
              {[
                'Verified alumni connections',
                'Career opportunities',
                'Professional mentorship',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-slate-300"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300">
                    <ShieldCheck size={15} />
                  </div>

                  {item}
                </div>
              ))}
            </div>
          </section>

          {/* RIGHT */}
          <section className="p-6 sm:p-10 xl:p-14">
            <div className="mx-auto max-w-md">
              <div className="mb-8">
                <p className="text-sm font-semibold tracking-wide text-indigo-300">
                  WELCOME BACK
                </p>

                <h2 className="mt-2 font-bold text-3xl tracking-[-0.03em] text-white">
                  Sign in to your account
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Choose your role and continue to your professional
                  workspace.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                
                {loginError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300"
                  >
                    {loginError}
                  </div>
                )}

                {/* ROLE */}
                {!defaultRole && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-200">
                      Select Role
                    </label>

                    <RoleDropdown
                      value={role}
                      onChange={setRole}
                    />
                  </div>
                )}

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-slate-200"
                    >
                      Password
                    </label>

                    <button
                      type="button"
                      className="text-xs font-medium text-indigo-300 transition hover:text-indigo-200"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      id="password"
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-12 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (current) => !current,
                        )
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* REMEMBER */}
                <div className="flex items-center">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-white/20 bg-white/5 accent-indigo-500"
                    />

                    Remember me
                  </label>
                </div>

                {/* BUTTON */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? 'Signing in...' : 'Sign In'}

                  <ArrowRight
                    size={17}
                    className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Button>
              </form>

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />

                <span className="text-xs text-slate-600">
                  SECURE ACCESS
                </span>

                <div className="h-px flex-1 bg-white/10" />
              </div>

              <p className="text-center text-xs leading-5 text-slate-500">
                Access is restricted to verified members of the
                Alumni Networking & Career Portal.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Login