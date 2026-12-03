import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Check,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LogOut,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const InstitutionDashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [stats, setStats] = useState(null)
  const [pendingStudents, setPendingStudents] = useState([])
  const [pendingAlumni, setPendingAlumni] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  const loadData = () => {
    setLoading(true)
    return Promise.all([
      api.get('/institution/stats'),
      api.get('/institution/students?status=PENDING'),
      api.get('/institution/alumni?status=PENDING'),
    ])
      .then(([statsData, studentsData, alumniData]) => {
        setStats(statsData)
        setPendingStudents(studentsData.students)
        setPendingAlumni(alumniData.alumni)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const decide = async (kind, id, status) => {
    setBusyId(id)
    setActionError('')

    try {
      await api.patch(`/institution/${kind}/${id}/approval`, { status })

      if (kind === 'students') {
        setPendingStudents((current) => current.filter((item) => item.id !== id))
      } else {
        setPendingAlumni((current) => current.filter((item) => item.id !== id))
      }

      const statsData = await api.get('/institution/stats')
      setStats(statsData)
    } catch (error) {
      setActionError(error.message || 'Unable to update this application.')
    } finally {
      setBusyId(null)
    }
  }

  const visibleStudents = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return pendingStudents

    return pendingStudents.filter((student) =>
      [student.firstName, student.lastName, student.collegeEmail, student.rollNumber, student.department]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    )
  }, [pendingStudents, search])

  const visibleAlumni = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return pendingAlumni

    return pendingAlumni.filter((alumnus) =>
      [alumnus.firstName, alumnus.lastName, alumnus.personalEmail, alumnus.company, alumnus.department]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    )
  }, [pendingAlumni, search])

  const statCards = [
    {
      label: 'Approved students',
      value: stats?.studentCount,
      icon: Users,
      color: 'text-indigo-300',
    },
    {
      label: 'Approved alumni',
      value: stats?.alumniCount,
      icon: GraduationCap,
      color: 'text-emerald-300',
    },
    {
      label: 'Pending students',
      value: stats?.pendingStudents,
      icon: Clock3,
      color: 'text-amber-300',
    },
    {
      label: 'Pending alumni',
      value: stats?.pendingAlumni,
      icon: Clock3,
      color: 'text-amber-300',
    },
  ]

  return (
    <main className="min-h-screen bg-[#070b16] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-3 items-center px-5 py-5 sm:px-8">

          {/* LEFT */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300/20 bg-indigo-400/10">
              <GraduationCap size={22} className="text-indigo-300" />
            </div>

            <div>
              <p className="font-bold">ANCP</p>
              <p className="text-xs text-slate-500">
                Institution Portal
              </p>
            </div>
          </div>

          {/* CENTER */}
          <div className="hidden text-center sm:block">
            <p className="font-semibold text-white">
              {user?.institution?.name || 'Institution'}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Student &amp; alumni verification
            </p>
          </div>

          {/* RIGHT */}
          <div className="flex justify-end">
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>

        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
              Institution administration
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Student &amp; alumni applications
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Review student and alumni information and manage institution
              approval requests.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
            <ShieldCheck size={17} className="text-indigo-300" />
            Institution review
          </div>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">
                    {item.label}
                  </p>
                  <Icon size={19} className={item.color} />
                </div>
                <p className="mt-4 text-3xl font-bold">
                  {loading || item.value === undefined ? '—' : item.value}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-80">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search pending applicants..."
              className="w-full rounded-xl border border-white/10 bg-slate-900 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400/60"
            />
          </div>

          {actionError && (
            <p className="text-sm text-rose-300">{actionError}</p>
          )}
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
          <div className="border-b border-white/[0.08] p-5">
            <h2 className="font-semibold">Pending students</h2>
            <p className="mt-1 text-xs text-slate-500">
              Students awaiting institution approval.
            </p>
          </div>

          {loading ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">
              Loading students...
            </p>
          ) : visibleStudents.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
                <Users size={25} className="text-slate-500" />
              </div>
              <h3 className="mt-5 font-semibold">
                No pending students
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                New student registrations will appear here for review.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Applicant</th>
                    <th className="px-5 py-4 font-medium">Department</th>
                    <th className="px-5 py-4 font-medium">Roll number / Year</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {visibleStudents.map((student) => (
                    <tr key={student.id} className="transition hover:bg-white/[0.025]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-400/10 text-sm font-semibold text-indigo-300">
                            {student.firstName?.charAt(0)?.toUpperCase() || '?'}
                          </div>

                          <div>
                            <p className="font-medium text-slate-200">
                              {student.firstName} {student.lastName || ''}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {student.collegeEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {student.department || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {student.rollNumber || student.passingYear || '—'}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === student.id}
                            onClick={() => decide('students', student.id, 'REJECTED')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/20 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-300/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={14} />
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={busyId === student.id}
                            onClick={() => decide('students', student.id, 'APPROVED')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-300 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
          <div className="border-b border-white/[0.08] p-5">
            <h2 className="font-semibold">Pending alumni</h2>
            <p className="mt-1 text-xs text-slate-500">
              Alumni awaiting institution approval.
            </p>
          </div>

          {loading ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">
              Loading alumni...
            </p>
          ) : visibleAlumni.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
                <GraduationCap size={25} className="text-slate-500" />
              </div>
              <h3 className="mt-5 font-semibold">
                No pending alumni
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                New alumni registrations will appear here for review.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Applicant</th>
                    <th className="px-5 py-4 font-medium">Department</th>
                    <th className="px-5 py-4 font-medium">Company / Passing year</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {visibleAlumni.map((alumnus) => (
                    <tr key={alumnus.id} className="transition hover:bg-white/[0.025]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-400/10 text-sm font-semibold text-emerald-300">
                            {alumnus.firstName?.charAt(0)?.toUpperCase() || '?'}
                          </div>

                          <div>
                            <p className="font-medium text-slate-200">
                              {alumnus.firstName} {alumnus.lastName || ''}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {alumnus.personalEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {alumnus.department || '—'}
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase size={13} className="text-slate-500" />
                          {alumnus.company || '—'} · {alumnus.passingYear || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === alumnus.id}
                            onClick={() => decide('alumni', alumnus.id, 'REJECTED')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/20 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-300/10 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={14} />
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={busyId === alumnus.id}
                            onClick={() => decide('alumni', alumnus.id, 'APPROVED')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-300 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald-400" />
            <div>
              <h3 className="font-medium">Live approval queue</h3>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                Approvals and rejections are saved immediately and notify the
                applicant.
              </p>
            </div>
          </div>
        </section>
      </section>
    </main>
  )
}

export default InstitutionDashboard
