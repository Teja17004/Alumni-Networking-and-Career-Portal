
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react'

import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { APP_CONFIG } from '../../data/mockData'

const REGISTER_ROLES = [
  {
    value: 'student',
    title: 'Student',
    description:
      'Connect with alumni, discover opportunities and build your career.',
    icon: GraduationCap,
    cta: 'Create Student Account',
    accent: 'indigo',
  },
  {
    value: 'alumni',
    title: 'Alumni',
    description:
      'Share your experience, mentor students and grow your network.',
    icon: Users,
    cta: 'Join as Alumni',
    accent: 'cyan',
  },
  {
    value: 'institution',
    title: 'Institution',
    description:
      'Manage your institution, students, alumni and career activities.',
    icon: Building2,
    cta: 'Register Institution',
    accent: 'emerald',
  },
  {
    value: 'recruiter',
    title: 'Recruiter',
    description:
      'Discover qualified students and connect with emerging talent.',
    icon: BriefcaseBusiness,
    cta: 'Register as Recruiter',
    accent: 'violet',
  },
]

const Register = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedRole = searchParams.get('role')

  const validRole = REGISTER_ROLES.some(
    (role) => role.value === requestedRole,
  )
    ? requestedRole
    : null

  const [selectedRole, setSelectedRole] = useState(validRole)

  const handleRoleSelect = (role) => {
    setSelectedRole(role)
    setSearchParams({ role })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-background absolute inset-0 opacity-50" />

        <div className="animate-float absolute -left-40 top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-indigo-600/15 blur-3xl" />

        <div className="animate-float-slow absolute bottom-[-12rem] right-[-10rem] h-[32rem] w-[32rem] rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="animate-pulse-glow absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      {/* HEADER */}
      <header className="relative z-20 border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
              <GraduationCap
                size={22}
                className="text-indigo-300"
              />
            </div>

            <div>
              <p className="font-bold tracking-[-0.02em] text-white">
                {APP_CONFIG.shortName}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {APP_CONFIG.institution}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => {
              window.location.href = '/login'
            }}
            className="text-sm font-semibold text-slate-300 transition hover:text-white"
          >
            Already have an account?
            <span className="ml-2 text-indigo-300">
              Sign In
            </span>
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="relative z-10 flex min-h-[calc(100vh-82px)] items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-5xl">
          {/* TITLE */}
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300">
              <ShieldCheck
                size={14}
                className="text-emerald-400"
              />
              Join the professional network
            </div>

            <h1 className="text-4xl font-bold tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              Create your{' '}
              <span className="gradient-text">account.</span>
            </h1>

            <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
              Choose how you want to join the Alumni Networking &amp;
              Career Portal.
            </p>
          </div>

          {/* ROLE CARDS */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REGISTER_ROLES.map((role) => {
              const Icon = role.icon
              const isSelected = selectedRole === role.value

              const accentStyles = {
                indigo: {
                  icon: 'bg-indigo-500/10 text-indigo-300 ring-indigo-400/20',
                  glow: 'bg-indigo-500/10 group-hover:bg-indigo-500/20',
                  text: 'text-indigo-300',
                  border: 'border-indigo-400/40',
                  ring: 'ring-indigo-400/10',
                },
                cyan: {
                  icon: 'bg-cyan-500/10 text-cyan-300 ring-cyan-400/20',
                  glow: 'bg-cyan-500/10 group-hover:bg-cyan-500/20',
                  text: 'text-cyan-300',
                  border: 'border-cyan-400/40',
                  ring: 'ring-cyan-400/10',
                },
                emerald: {
                  icon: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/20',
                  glow: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
                  text: 'text-emerald-300',
                  border: 'border-emerald-400/40',
                  ring: 'ring-emerald-400/10',
                },
                violet: {
                  icon: 'bg-violet-500/10 text-violet-300 ring-violet-400/20',
                  glow: 'bg-violet-500/10 group-hover:bg-violet-500/20',
                  text: 'text-violet-300',
                  border: 'border-violet-400/40',
                  ring: 'ring-violet-400/10',
                },
              }

              const styles = accentStyles[role.accent]

              return (
                <button
                  key={role.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleRoleSelect(role.value)}
                  className={`group relative overflow-hidden rounded-2xl border p-7 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.06] hover:shadow-2xl ${
                    isSelected
                      ? `${styles.border} bg-white/[0.07] ring-2 ${styles.ring}`
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  }`}
                >
                  <div
                    className={`absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl transition-all duration-500 ${styles.glow}`}
                  />

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 ${styles.icon}`}
                      >
                        <Icon size={25} />
                      </div>

                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                          isSelected
                            ? `${styles.border} ${styles.text}`
                            : 'border-white/10 text-slate-600 group-hover:border-white/20 group-hover:text-white'
                        }`}
                      >
                        {isSelected ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-0.5"
                          />
                        )}
                      </div>
                    </div>

                    <h2 className="mt-8 text-2xl font-semibold tracking-[-0.035em] text-white">
                      {role.title}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {role.description}
                    </p>

                    <div
                      className={`mt-6 flex items-center gap-2 text-xs font-semibold transition-colors ${isSelected ? styles.text : 'text-slate-500 group-hover:text-white'}`}
                    >
                      {role.cta}

                      <ArrowRight
                        size={13}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>

                    {isSelected && (
                      <p className={`mt-3 text-xs font-medium ${styles.text}`}>
                        Selected role
                      </p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* CONTINUE */}
          {selectedRole && (
            <div className="mt-8 flex flex-col items-center gap-3">
              <Button
                onClick={() => {
                  window.location.href = `/register/${selectedRole}`
                }}
                className="min-w-[220px]"
              >
                Continue as{' '}
                {REGISTER_ROLES.find(
                  (role) => role.value === selectedRole,
                )?.title}

                <ArrowRight size={17} className="ml-2" />
              </Button>

              <p className="text-xs text-slate-500">
                You can review your details before submitting.
              </p>
            </div>
          )}

          {/* INFO */}
          <div className="mx-auto mt-10 flex max-w-2xl items-center justify-center gap-2 text-center text-xs leading-5 text-slate-600">
            <CheckCircle2
              size={14}
              className="shrink-0 text-emerald-500/70"
            />

            Your application will be reviewed by the appropriate
            institution or administrator before activation.
          </div>
        </div>
      </main>
    </div>
  )
}

export default Register
