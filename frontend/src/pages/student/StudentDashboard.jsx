import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  UserRound,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const PROFILE_FIELDS = ['phone', 'department', 'field', 'bio', 'profileImage', 'resumeUrl']

const StudentDashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [mentorshipCount, setMentorshipCount] = useState(0)
  const [upcomingSession, setUpcomingSession] = useState(null)
  const [applicationCount, setApplicationCount] = useState(0)

  useEffect(() => {
    Promise.all([
      api.get('/mentorship/requests'),
      api.get('/jobs/applications/mine'),
    ])
      .then(([mentorshipData, applicationData]) => {
        setMentorshipCount(mentorshipData.sessions.length)
        setApplicationCount(applicationData.applications.length)

        const confirmed = mentorshipData.sessions
          .filter((session) => session.status === 'CONFIRMED' && session.selectedSlot)
          .sort((a, b) => new Date(a.selectedSlot) - new Date(b.selectedSlot))

        setUpcomingSession(confirmed[0] || null)
      })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const studentName = user?.student?.firstName || 'Student'

  const profileCompletion = useMemo(() => {
    if (!user?.student) return 0
    const filled = PROFILE_FIELDS.filter((field) => Boolean(user.student[field])).length
    return Math.round((filled / PROFILE_FIELDS.length) * 100)
  }, [user])

  const menuItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      path: '/student/dashboard',
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: UserRound,
      path: '/student/profile',
    },
    {
      id: 'alumni',
      label: 'Alumni Network',
      icon: Users,
      path: '/student/alumni',
    },
    {
      id: 'mentorship',
      label: 'Mentorship',
      icon: GraduationCap,
      path: '/student/mentorship',
    },
    {
      id: 'jobs',
      label: 'Jobs & Opportunities',
      icon: BriefcaseBusiness,
      path: '/student/jobs',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      path: '/student/notifications',
    },
  ]

  const stats = [
    {
      label: 'Mentorship requests',
      value: String(mentorshipCount),
      description: mentorshipCount ? `${mentorshipCount} total requests` : 'No active requests',
      icon: Users,
    },
    {
      label: 'Upcoming sessions',
      value: upcomingSession ? '1' : '0',
      description: upcomingSession ? 'One confirmed session' : 'No sessions scheduled',
      icon: CalendarDays,
    },
    {
      label: 'Job applications',
      value: String(applicationCount),
      description: applicationCount ? `${applicationCount} submitted` : 'No applications yet',
      icon: BriefcaseBusiness,
    },
  ]

  return (
    <div className="min-h-screen bg-[#080D18] text-white">
      {/* Top Header */}
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300/20 bg-indigo-400/10">
              <GraduationCap
                size={22}
                className="text-indigo-300"
              />
            </div>

            <div>
              <p className="font-bold tracking-tight">
                ANCP
              </p>

              <p className="text-xs text-slate-500">
                Student Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/student/notifications')}
              className="relative rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
              title="Notifications"
            >
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-400" />
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">
                {studentName}
              </p>

              <p className="text-xs text-slate-500">
                Student
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut size={17} />

              <span className="hidden sm:inline">
                Logout
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px]">
        {/* Sidebar */}
        <aside className="hidden min-h-[calc(100vh-73px)] w-64 shrink-0 border-r border-white/[0.08] px-4 py-6 lg:block">
          <div className="mb-7 px-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Student Workspace
            </p>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
                >
                  <Icon
                    size={18}
                    className="text-slate-500 group-hover:text-slate-300"
                  />

                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="mt-8 border-t border-white/[0.08] pt-5">
            <button
              onClick={() => navigate('/student/settings')}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
            >
              <Settings size={18} />
              Settings
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">
          {/* Welcome */}
          <section className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Student Dashboard
            </p>

            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Welcome back, {studentName}
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                  Connect with alumni, explore career
                  opportunities, and build your professional
                  network.
                </p>
              </div>

              <button
                onClick={() => navigate('/student/alumni')}
                className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                <Search size={17} />
                Explore Alumni
              </button>
            </div>
          </section>

          {/* Profile Completion */}
          <section className="mb-7 rounded-2xl border border-indigo-400/15 bg-indigo-400/[0.06] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-white">
                  Complete your profile
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  A complete profile helps alumni and
                  recruiters understand your background.
                </p>
              </div>

              <button
                onClick={() => navigate('/student/profile')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-300/20 bg-indigo-400/10 px-4 py-2.5 text-sm font-medium text-indigo-200 transition hover:bg-indigo-400/15"
              >
                Complete profile
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Profile completion
                </span>

                <span className="font-semibold text-indigo-300">
                  {profileCompletion}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-indigo-400"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="grid gap-4 md:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-400">
                        {stat.label}
                      </p>

                      <p className="mt-3 text-3xl font-bold">
                        {stat.value}
                      </p>

                      <p className="mt-1 text-xs text-slate-600">
                        {stat.description}
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                      <Icon
                        size={19}
                        className="text-indigo-300"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </section>

          {/* Main Grid */}
          <section className="mt-7 grid gap-6 xl:grid-cols-3">
            {/* Upcoming Session */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">
                    Upcoming mentorship
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Your next confirmed alumni session
                  </p>
                </div>

                <CalendarDays
                  size={20}
                  className="text-slate-500"
                />
              </div>

              {upcomingSession ? (
                <div className="mt-8 rounded-xl border border-indigo-400/20 bg-indigo-400/[0.05] p-5">
                  <p className="font-semibold text-white">
                    {upcomingSession.topic || 'Mentorship session'}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    with {upcomingSession.alumni?.firstName} {upcomingSession.alumni?.lastName || ''}
                  </p>
                  <p className="mt-3 text-xs text-indigo-300">
                    {new Date(upcomingSession.selectedSlot).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="mt-8 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/10 text-center">
                  <CalendarDays
                    size={30}
                    className="text-slate-600"
                  />

                  <p className="mt-3 text-sm font-medium text-slate-400">
                    No upcoming sessions
                  </p>

                  <p className="mt-1 max-w-sm text-xs leading-5 text-slate-600">
                    Once an alumni confirms your mentorship
                    request, your session will appear here.
                  </p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
              <h2 className="font-semibold">
                Quick actions
              </h2>

              <div className="mt-5 space-y-2">
                <button
                  onClick={() => navigate('/student/alumni')}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
                >
                  <span className="flex items-center gap-3 text-sm text-slate-300">
                    <Users
                      size={17}
                      className="text-indigo-300"
                    />
                    Find an alumni mentor
                  </span>

                  <ChevronRight
                    size={16}
                    className="text-slate-600"
                  />
                </button>

                <button
                  onClick={() => navigate('/student/jobs')}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
                >
                  <span className="flex items-center gap-3 text-sm text-slate-300">
                    <BriefcaseBusiness
                      size={17}
                      className="text-emerald-300"
                    />
                    Explore opportunities
                  </span>

                  <ChevronRight
                    size={16}
                    className="text-slate-600"
                  />
                </button>

                <button
                  onClick={() => navigate('/student/profile')}
                  className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
                >
                  <span className="flex items-center gap-3 text-sm text-slate-300">
                    <UserRound
                      size={17}
                      className="text-amber-300"
                    />
                    Update my profile
                  </span>

                  <ChevronRight
                    size={16}
                    className="text-slate-600"
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">
                  Recent activity
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest portal activity
                </p>
              </div>

              <Bell
                size={20}
                className="text-slate-500"
              />
            </div>

            <div className="mt-6 flex min-h-32 items-center justify-center rounded-xl border border-dashed border-white/10">
              <p className="text-sm text-slate-600">
                No recent activity
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

export default StudentDashboard