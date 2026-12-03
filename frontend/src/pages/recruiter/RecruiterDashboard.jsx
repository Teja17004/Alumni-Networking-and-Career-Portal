import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Building2, ChevronRight, LayoutDashboard, UserRound, Users } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { id: 'profile', label: 'Company Profile', icon: UserRound, path: '/recruiter/profile' },
  { id: 'jobs', label: 'Job Postings', icon: Briefcase, path: '/recruiter/jobs' },
]

const RecruiterDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/jobs/mine')
      .then((data) => setJobs(data.jobs))
      .finally(() => setLoading(false))
  }, [])

  const activeJobs = jobs.filter((job) => job.isActive).length
  const totalApplications = jobs.reduce((sum, job) => sum + (job._count?.applications || 0), 0)

  const stats = [
    { label: 'Active job postings', value: activeJobs, icon: Briefcase },
    { label: 'Total postings', value: jobs.length, icon: Building2 },
    { label: 'Applications received', value: totalApplications, icon: Users },
  ]

  return (
    <DashboardLayout roleLabel="Recruiter" roleIcon={Building2} menuItems={menuItems} activeId="overview">
      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Recruiter Dashboard</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome back, {user?.recruiter?.companyName || 'Recruiter'}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Post jobs, review candidates and manage your hiring pipeline for this institution's students.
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
            onClick={() => navigate('/recruiter/jobs')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
          >
            <span className="flex items-center gap-3 text-sm text-slate-300">
              <Briefcase size={17} className="text-indigo-300" />
              Manage job postings
            </span>
            <ChevronRight size={16} className="text-slate-600" />
          </button>

          <button
            onClick={() => navigate('/recruiter/profile')}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.05]"
          >
            <span className="flex items-center gap-3 text-sm text-slate-300">
              <UserRound size={17} className="text-amber-300" />
              Update company profile
            </span>
            <ChevronRight size={16} className="text-slate-600" />
          </button>
        </div>
      </section>
    </DashboardLayout>
  )
}

export default RecruiterDashboard
