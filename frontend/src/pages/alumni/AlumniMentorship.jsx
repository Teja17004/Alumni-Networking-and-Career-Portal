import { useEffect, useState } from 'react'
import { Briefcase, GraduationCap, LayoutDashboard, UserRound, Users } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/alumni/dashboard' },
  { id: 'profile', label: 'My Profile', icon: UserRound, path: '/alumni/profile' },
  { id: 'mentorship', label: 'Mentorship Requests', icon: GraduationCap, path: '/alumni/mentorship' },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase, path: '/alumni/opportunities' },
]

const STATUS_STYLES = {
  REQUESTED: 'bg-amber-400/10 text-amber-300',
  CONFIRMED: 'bg-emerald-400/10 text-emerald-300',
  COMPLETED: 'bg-sky-400/10 text-sky-300',
  CANCELLED: 'bg-rose-400/10 text-rose-300',
  RESCHEDULED: 'bg-indigo-400/10 text-indigo-300',
}

const AlumniMentorship = () => {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const loadSessions = () => {
    setLoading(true)
    api.get('/mentorship/requests')
      .then((data) => setSessions(data.sessions))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadSessions()
  }, [])

  const updateStatus = async (id, status) => {
    setBusyId(id)
    try {
      await api.patch(`/mentorship/requests/${id}`, { status })
      loadSessions()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <DashboardLayout roleLabel="Alumni" roleIcon={GraduationCap} menuItems={menuItems} activeId="mentorship">
      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Mentorship Requests</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Students reaching out to you</h1>
      </section>

      {loading ? (
        <p className="text-sm text-slate-500">Loading requests...</p>
      ) : sessions.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10">
          <p className="text-sm text-slate-600">No mentorship requests yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <div key={session.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                    <Users size={19} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      {session.student.firstName} {session.student.lastName}
                    </p>
                    <p className="text-xs text-slate-500">{session.student.department}</p>
                  </div>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[session.status]}`}>
                  {session.status}
                </span>
              </div>

              {session.topic && (
                <p className="mt-4 text-sm text-slate-300">
                  <span className="text-slate-500">Topic: </span>
                  {session.topic}
                </p>
              )}

              {session.message && <p className="mt-2 text-sm text-slate-400">{session.message}</p>}

              {session.status === 'REQUESTED' && (
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    disabled={busyId === session.id}
                    onClick={() => updateStatus(session.id, 'CONFIRMED')}
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-400 disabled:opacity-60"
                  >
                    Confirm
                  </button>
                  <button
                    disabled={busyId === session.id}
                    onClick={() => updateStatus(session.id, 'CANCELLED')}
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-60"
                  >
                    Decline
                  </button>
                </div>
              )}

              {session.status === 'CONFIRMED' && (
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    disabled={busyId === session.id}
                    onClick={() => updateStatus(session.id, 'COMPLETED')}
                    className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-400 disabled:opacity-60"
                  >
                    Mark as completed
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default AlumniMentorship
