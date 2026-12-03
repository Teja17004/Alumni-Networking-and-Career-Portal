import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Briefcase,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  UserRound,
  Users,
} from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/alumni/dashboard' },
  { id: 'profile', label: 'My Profile', icon: UserRound, path: '/alumni/profile' },
  { id: 'mentorship', label: 'Mentorship Requests', icon: GraduationCap, path: '/alumni/mentorship' },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase, path: '/alumni/opportunities' },
]

const AlumniDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/mentorship/requests'),
      api.get('/opportunities'),
    ])
      .then(([mentorshipData, opportunityData]) => {
        setSessions(mentorshipData.sessions)
        setOpportunities(opportunityData.opportunities)
      })
      .finally(() => setLoading(false))
  }, [])

  const pendingRequests = sessions.filter((session) => session.status === 'REQUESTED').length
  const confirmedSessions = sessions.filter((session) => session.status === 'CONFIRMED').length
  const myOpportunities = opportunities.filter((item) => item.alumniId === user?.alumni?.id)

  const stats = [
    { label: 'Pending mentorship requests', value: pendingRequests, icon: Users },
    { label: 'Confirmed sessions', value: confirmedSessions, icon: GraduationCap },
    { label: 'Active opportunities shared', value: myOpportunities.length, icon: Briefcase },
  ]

  return (
    <DashboardLayout roleLabel="Alumni" roleIcon={GraduationCap} menuItems={menuItems} activeId="overview">
      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Alumni Dashboard</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome back, {user?.alumni?.firstName || 'Alumnus'}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Mentor students, review requests and share career opportunities with your alma mater.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">{stat.label}</p>
                  <p className="mt-3 text-3xl font-bold">{loading ? '—' : stat.value}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                  <Icon size={19} className="text-indigo-300" />
                </div>
              </div>
            </div>
          )
        })}
      </section>

      <section className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
        <h2 className="font-semibold">Quick actions</h2>

        <div className="mt-5 space-y-2">
          <button
            onClick={() => navigate('/alumni/mentorship')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
          >
            <span className="flex items-center gap-3 text-sm text-slate-300">
              <Users size={17} className="text-indigo-300" />
              Review mentorship requests
            </span>
            <ChevronRight size={16} className="text-slate-600" />
          </button>

          <button
            onClick={() => navigate('/alumni/opportunities')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
          >
            <span className="flex items-center gap-3 text-sm text-slate-300">
              <Briefcase size={17} className="text-emerald-300" />
              Share a job or internship
            </span>
            <ChevronRight size={16} className="text-slate-600" />
          </button>

          <button
            onClick={() => navigate('/alumni/profile')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
          >
            <span className="flex items-center gap-3 text-sm text-slate-300">
              <UserRound size={17} className="text-amber-300" />
              Update my profile
            </span>
            <ChevronRight size={16} className="text-slate-600" />
          </button>
        </div>
      </section>
    </DashboardLayout>
  )
}

export default AlumniDashboard
