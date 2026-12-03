import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShieldCheck,
  LogOut,
  Building2,
  Users,
  BriefcaseBusiness,
  LayoutDashboard,
  Settings,
  ArrowUpRight,
  CheckCircle2,
  Check,
  Search,
  X,
  ChevronLeft,
  GraduationCap,
  Briefcase,
  CalendarDays,
  MessageSquare,
  Award,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const AdminDashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [page, setPage] = useState('dashboard')
  const [stats, setStats] = useState(null)
  const [loadingStats, setLoadingStats] = useState(true)

  const [institutions, setInstitutions] = useState([])
  const [loadingInstitutions, setLoadingInstitutions] = useState(true)
  const [institutionSearch, setInstitutionSearch] = useState('')

  const [recruiters, setRecruiters] = useState([])
  const [loadingRecruiters, setLoadingRecruiters] = useState(true)
  const [recruiterSearch, setRecruiterSearch] = useState('')

  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  const loadStats = () => {
    setLoadingStats(true)
    return api.get('/admin/stats')
      .then(setStats)
      .finally(() => setLoadingStats(false))
  }

  const loadInstitutions = () => {
    setLoadingInstitutions(true)
    return api.get('/admin/institutions?status=PENDING')
      .then((data) => setInstitutions(data.institutions))
      .finally(() => setLoadingInstitutions(false))
  }

  const loadRecruiters = () => {
    setLoadingRecruiters(true)
    return api.get('/admin/recruiters?status=PENDING')
      .then((data) => setRecruiters(data.recruiters))
      .finally(() => setLoadingRecruiters(false))
  }

  useEffect(() => {
    loadStats()
    loadInstitutions()
    loadRecruiters()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const decideInstitution = async (id, status) => {
    setBusyId(id)
    setActionError('')

    try {
      await api.patch(`/admin/institutions/${id}/approval`, { status })
      setInstitutions((current) => current.filter((item) => item.id !== id))
      loadStats()
    } catch (error) {
      setActionError(error.message || 'Unable to update this institution.')
    } finally {
      setBusyId(null)
    }
  }

  const decideRecruiter = async (id, status) => {
    setBusyId(id)
    setActionError('')

    try {
      await api.patch(`/admin/recruiters/${id}/approval`, { status })
      setRecruiters((current) => current.filter((item) => item.id !== id))
      loadStats()
    } catch (error) {
      setActionError(error.message || 'Unable to update this recruiter.')
    } finally {
      setBusyId(null)
    }
  }

  const filteredInstitutions = useMemo(() => {
    const term = institutionSearch.trim().toLowerCase()
    if (!term) return institutions

    return institutions.filter((item) =>
      [item.name, item.email, item.institutionCode, item.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    )
  }, [institutions, institutionSearch])

  const filteredRecruiters = useMemo(() => {
    const term = recruiterSearch.trim().toLowerCase()
    if (!term) return recruiters

    return recruiters.filter((item) =>
      [item.companyName, item.companyEmail, item.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)),
    )
  }, [recruiters, recruiterSearch])

  const overviewStats = [
    {
      title: 'Institutions',
      value: stats?.institutions,
      description: 'Approved institutions',
      icon: Building2,
      color: 'text-indigo-400',
      background: 'bg-indigo-500/10',
    },
    {
      title: 'Students',
      value: stats?.students,
      description: 'Approved students',
      icon: Users,
      color: 'text-sky-400',
      background: 'bg-sky-500/10',
    },
    {
      title: 'Alumni',
      value: stats?.alumni,
      description: 'Approved alumni',
      icon: GraduationCap,
      color: 'text-emerald-400',
      background: 'bg-emerald-500/10',
    },
    {
      title: 'Recruiters',
      value: stats?.recruiters,
      description: 'Approved recruiters',
      icon: BriefcaseBusiness,
      color: 'text-amber-400',
      background: 'bg-amber-500/10',
    },
    {
      title: 'Jobs posted',
      value: stats?.jobs,
      description: 'Across all recruiters',
      icon: Briefcase,
      color: 'text-indigo-400',
      background: 'bg-indigo-500/10',
    },
    {
      title: 'Applications',
      value: stats?.applications,
      description: `${stats?.selectedApplications ?? 0} selected`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      background: 'bg-emerald-500/10',
    },
    {
      title: 'Mentorships',
      value: stats?.mentorships,
      description: 'Sessions requested',
      icon: Award,
      color: 'text-sky-400',
      background: 'bg-sky-500/10',
    },
    {
      title: 'Events',
      value: stats?.events,
      description: 'Scheduled on the portal',
      icon: CalendarDays,
      color: 'text-amber-400',
      background: 'bg-amber-500/10',
    },
    {
      title: 'Forum posts',
      value: stats?.forumPosts,
      description: 'Community discussions',
      icon: MessageSquare,
      color: 'text-indigo-400',
      background: 'bg-indigo-500/10',
    },
  ]

  const managementItems = [
    {
      title: 'Institution Approvals',
      description: 'Review institutions awaiting approval.',
      icon: Building2,
      color: 'text-indigo-400',
      action: () => setPage('institutions'),
      badge: stats?.pendingInstitutions,
    },
    {
      title: 'Recruiter Approvals',
      description: 'Review recruiter registration requests.',
      icon: BriefcaseBusiness,
      color: 'text-emerald-400',
      action: () => setPage('recruiters'),
      badge: stats?.pendingRecruiters,
    },
    {
      title: 'User Management',
      description: 'View and manage portal users.',
      icon: Users,
      color: 'text-sky-400',
      action: null,
      badge: null,
    },
    {
      title: 'System Settings',
      description: 'Manage portal configuration.',
      icon: Settings,
      color: 'text-amber-400',
      action: null,
      badge: null,
    },
  ]

  const navItem = (label, Icon, target, count) => (
    <button
      key={label}
      onClick={() => setPage(target)}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
        page === target
          ? 'border border-indigo-400/15 bg-indigo-500/10 font-medium text-indigo-300'
          : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
      }`}
    >
      <Icon size={19} />
      {label}
      {Boolean(count) && (
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs">
          {count}
        </span>
      )}
    </button>
  )

  return (
    <div className="min-h-screen bg-[#080D19] text-white">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.08] bg-[#0B1120] lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/[0.08] px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15">
            <ShieldCheck size={23} className="text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide">ANCP</h1>
            <p className="text-xs text-slate-500">Administration</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          {navItem('Dashboard', LayoutDashboard, 'dashboard')}
          {navItem('Institutions', Building2, 'institutions', stats?.pendingInstitutions)}
          {navItem('Recruiters', BriefcaseBusiness, 'recruiters', stats?.pendingRecruiters)}
          {navItem('User Management', Users, 'users')}
        </nav>

        <div className="border-t border-white/[0.08] p-4">
          <div className="mb-3 rounded-xl bg-white/[0.03] p-3">
            <p className="text-sm font-medium">Administrator</p>
            <p className="mt-1 text-xs text-slate-500">
              {user?.email || 'admin@ancp.demo'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="flex min-h-20 items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-400">
              Administration
            </p>
            <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
              {page === 'institutions'
                ? 'Institution Approvals'
                : page === 'dashboard'
                  ? 'Admin Dashboard'
                  : page === 'recruiters'
                    ? 'Recruiter Approvals'
                    : 'User Management'}
            </h2>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.05]"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </header>

        <div className="space-y-8 p-5 sm:p-8">
          {actionError && (
            <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-300">
              {actionError}
            </div>
          )}

          {page === 'dashboard' && (
            <>
              <section className="relative overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/15 via-[#11182B] to-[#0D1525] p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Admin workspace
                    </div>
                    <h3 className="text-2xl font-semibold sm:text-3xl">
                      Welcome back, Admin
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                      Manage institutions, verify recruiter registrations
                      and oversee the Alumni Networking & Career Portal.
                    </p>
                    <button
                      onClick={() => setPage('institutions')}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
                    >
                      <Building2 size={17} />
                      Manage institutions
                    </button>
                  </div>
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10">
                    <ShieldCheck size={42} className="text-indigo-300" />
                  </div>
                </div>
              </section>

              <section>
                <div className="mb-5">
                  <h3 className="text-lg font-semibold">Portal Overview</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Platform-wide activity summary.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {overviewStats.map((stat) => {
                    const Icon = stat.icon
                    return (
                      <div
                        key={stat.title}
                        className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-5 transition hover:border-white/[0.15]"
                      >
                        <div className="flex items-center justify-between">
                          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.background}`}>
                            <Icon size={22} className={stat.color} />
                          </div>
                          <ArrowUpRight size={18} className="text-slate-600" />
                        </div>
                        <p className="mt-5 text-sm text-slate-400">{stat.title}</p>
                        <p className="mt-1 text-3xl font-semibold">
                          {loadingStats || stat.value === undefined ? '—' : stat.value}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">{stat.description}</p>
                      </div>
                    )
                  })}
                </div>
              </section>

              <section>
                <div className="mb-5">
                  <h3 className="text-lg font-semibold">Management</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Administrative tools and portal operations.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {managementItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-5 transition hover:border-indigo-400/20"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] ${item.color}`}>
                            <Icon size={23} />
                          </div>
                          <span className={`rounded-full border px-2.5 py-1 text-xs ${
                            item.action
                              ? 'border-emerald-400/15 bg-emerald-400/[0.06] text-emerald-300'
                              : 'border-amber-400/15 bg-amber-400/[0.06] text-amber-300'
                          }`}>
                            {item.action
                              ? item.badge ? `${item.badge} pending` : 'Available'
                              : 'Coming soon'}
                          </span>
                        </div>
                        <h4 className="mt-5 font-semibold">{item.title}</h4>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          {item.description}
                        </p>
                        <button
                          onClick={item.action || undefined}
                          disabled={!item.action}
                          className={`mt-5 flex items-center gap-2 text-sm ${
                            item.action
                              ? 'text-indigo-300 hover:text-indigo-200'
                              : 'cursor-not-allowed text-slate-500'
                          }`}
                        >
                          {item.action ? <ArrowUpRight size={16} /> : <Settings size={16} />}
                          {item.action ? 'Open management' : 'Available in a future update'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            </>
          )}

          {page === 'institutions' && (
            <section>
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-lg font-semibold">Pending institutions</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Institutions awaiting admin approval before they can log in.
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0D1423] px-4 sm:w-80">
                  <Search size={18} className="text-slate-500" />
                  <input
                    value={institutionSearch}
                    onChange={(event) => setInstitutionSearch(event.target.value)}
                    placeholder="Search by name, email or code..."
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1423]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                  <p className="text-sm font-medium">Pending applications</p>
                  <span className="text-xs text-slate-500">
                    {filteredInstitutions.length} result(s)
                  </span>
                </div>

                {loadingInstitutions ? (
                  <p className="px-6 py-16 text-center text-sm text-slate-500">
                    Loading institutions...
                  </p>
                ) : filteredInstitutions.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
                      <Building2 size={26} />
                    </div>
                    <h4 className="mt-4 font-semibold">No pending institutions</h4>
                    <p className="mt-2 text-sm text-slate-500">
                      New institution registrations will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {filteredInstitutions.map((institution) => (
                      <div
                        key={institution.id}
                        className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] xl:flex-row xl:items-center xl:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-300">
                            <Building2 size={22} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold">{institution.name}</h4>
                              <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs text-amber-300">
                                Pending
                              </span>
                            </div>
                            <p className="mt-1 break-all text-sm text-slate-400">
                              {institution.email}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                              Code: {institution.institutionCode}
                              {institution.phone && ` · ${institution.phone}`}
                            </p>
                            {institution.address && (
                              <p className="mt-1 text-xs text-slate-500">
                                {institution.address}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                          <button
                            disabled={busyId === institution.id}
                            onClick={() => decideInstitution(institution.id, 'REJECTED')}
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={14} />
                            Reject
                          </button>
                          <button
                            disabled={busyId === institution.id}
                            onClick={() => decideInstitution(institution.id, 'APPROVED')}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {page === 'recruiters' && (
            <section>
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-lg font-semibold">Pending recruiters</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Recruiter accounts awaiting admin approval before they can post jobs.
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0D1423] px-4 sm:w-80">
                  <Search size={18} className="text-slate-500" />
                  <input
                    value={recruiterSearch}
                    onChange={(event) => setRecruiterSearch(event.target.value)}
                    placeholder="Search by company or email..."
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1423]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                  <p className="text-sm font-medium">Pending applications</p>
                  <span className="text-xs text-slate-500">
                    {filteredRecruiters.length} result(s)
                  </span>
                </div>

                {loadingRecruiters ? (
                  <p className="px-6 py-16 text-center text-sm text-slate-500">
                    Loading recruiters...
                  </p>
                ) : filteredRecruiters.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                      <BriefcaseBusiness size={26} />
                    </div>
                    <h4 className="mt-4 font-semibold">No pending recruiters</h4>
                    <p className="mt-2 text-sm text-slate-500">
                      New recruiter registrations will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {filteredRecruiters.map((recruiter) => (
                      <div
                        key={recruiter.id}
                        className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] xl:flex-row xl:items-center xl:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-500/10 text-emerald-300">
                            <BriefcaseBusiness size={22} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold">{recruiter.companyName}</h4>
                              <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs text-amber-300">
                                Pending
                              </span>
                            </div>
                            <p className="mt-1 break-all text-sm text-slate-400">
                              {recruiter.companyEmail}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                              {recruiter.phone || 'No phone provided'}
                              {recruiter.companyWebsite && ` · ${recruiter.companyWebsite}`}
                            </p>
                            {recruiter.description && (
                              <p className="mt-1 max-w-xl text-xs text-slate-500">
                                {recruiter.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                          <button
                            disabled={busyId === recruiter.id}
                            onClick={() => decideRecruiter(recruiter.id, 'REJECTED')}
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={14} />
                            Reject
                          </button>
                          <button
                            disabled={busyId === recruiter.id}
                            onClick={() => decideRecruiter(recruiter.id, 'APPROVED')}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {page === 'users' && (
            <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-8">
              <button
                onClick={() => setPage('dashboard')}
                className="mb-5 inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200"
              >
                <ChevronLeft size={17} />
                Back to dashboard
              </button>
              <h3 className="text-lg font-semibold">User Management</h3>
              <p className="mt-2 text-sm text-slate-400">
                This module has not been implemented yet.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
