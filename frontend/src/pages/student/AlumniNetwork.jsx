import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  Search,
  Users,
  X,
} from 'lucide-react'
import { api } from '../../services/api'

function mapAlumni(item) {
  const name = `${item.firstName} ${item.lastName || ''}`.trim()

  return {
    id: item.id,
    name,
    initials: name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    department: item.department,
    batch: String(item.passingYear),
    company: item.company,
    role: item.jobTitle || 'Alumni',
    location: item.location || 'Not provided',
    experience: item.passingYear
      ? `${Math.max(new Date().getFullYear() - item.passingYear, 0)} years`
      : 'Not provided',
    skills: item.skills || [],
    availableForMentorship: true,
  }
}

const AlumniNetwork = () => {
  const [alumniData, setAlumniData] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedAlumni, setSelectedAlumni] = useState(null)
  const [requestStatus, setRequestStatus] = useState('')

  useEffect(() => {
    api.get('/profile/alumni')
      .then((data) => setAlumniData(data.alumni.map(mapAlumni)))
      .catch(() => setAlumniData([]))
  }, [])

  const filteredAlumni = useMemo(() => {
    const query = search.trim().toLowerCase()

    return alumniData.filter((alumni) => {
      const matchesSearch =
        !query ||
        alumni.name.toLowerCase().includes(query) ||
        alumni.company.toLowerCase().includes(query) ||
        alumni.role.toLowerCase().includes(query) ||
        alumni.skills.some((skill) =>
          skill.toLowerCase().includes(query),
        )

      const matchesFilter =
        filter === 'all' ||
        (filter === 'mentors' &&
          alumni.availableForMentorship) ||
        (filter === 'recent' &&
          Number(alumni.batch) >= 2023)

      return matchesSearch && matchesFilter
    })
  }, [search, filter, alumniData])

  const handleRequestMentorship = async (alumniId) => {
    setRequestStatus('sending')

    try {
      await api.post('/mentorship/requests', {
        alumniId,
        message: 'I would like to request mentorship.',
      })
      setRequestStatus('sent')
    } catch {
      setRequestStatus('error')
    }
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      {/* Header */}
      <header className="border-b border-white/[0.08] bg-[#0A0F1C]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            to="/student/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300/20 bg-indigo-400/10">
              <GraduationCap
                size={22}
                className="text-indigo-300"
              />
            </div>

            <div>
              <p className="font-bold">ANCP</p>
              <p className="text-xs text-slate-500">
                Student Portal
              </p>
            </div>
          </Link>

          <Link
            to="/student/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-300">
            Student network
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Alumni Network
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-400">
                Discover verified alumni, explore their career journeys,
                and connect with professionals from your institution.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Users size={18} />
              <span>{filteredAlumni.length} alumni</span>
            </div>
          </div>
        </div>

        {/* Search and filters */}
        <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by name, company, role or skill..."
                className="w-full rounded-xl border border-white/10 bg-[#111827] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3.5 text-sm text-slate-300 outline-none focus:border-indigo-400/50"
            >
              <option value="all">All alumni</option>
              <option value="mentors">Available for mentorship</option>
              <option value="recent">Recent alumni</option>
            </select>
          </div>
        </section>

        {/* Alumni cards */}
        {filteredAlumni.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredAlumni.map((alumni) => (
              <article
                key={alumni.id}
                className="group rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6 transition hover:-translate-y-1 hover:border-indigo-400/20 hover:bg-[#101827]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-400/10 text-lg font-bold text-indigo-300">
                      {alumni.initials}
                    </div>

                    <div>
                      <h2 className="font-semibold text-white">
                        {alumni.name}
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        Alumni · {alumni.batch}
                      </p>
                    </div>
                  </div>

                  {alumni.availableForMentorship && (
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                      Mentor
                    </span>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <BriefcaseBusiness
                      size={17}
                      className="text-slate-500"
                    />
                    <span>
                      {alumni.role} · {alumni.company}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <MapPin
                      size={17}
                      className="text-slate-500"
                    />
                    <span>{alumni.location}</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <GraduationCap
                      size={17}
                      className="text-slate-500"
                    />
                    <span>{alumni.department}</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {alumni.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-slate-400"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setSelectedAlumni(alumni)
                    setRequestStatus('')
                  }}
                  className="mt-6 w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                >
                  View profile
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0D1423] px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
              <Users size={25} className="text-slate-500" />
            </div>

            <h2 className="mt-5 text-lg font-semibold">
              No alumni found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Try a different search term or filter.
            </p>
          </div>
        )}
      </main>

      {/* Alumni profile modal */}
      {selectedAlumni && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0D1423] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-400/10 text-lg font-bold text-indigo-300">
                  {selectedAlumni.initials}
                </div>

                <div>
                  <h2 className="font-semibold">
                    {selectedAlumni.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedAlumni.role}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedAlumni(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs text-slate-500">
                  Current company
                </p>
                <p className="mt-1 text-sm text-slate-200">
                  {selectedAlumni.company}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Experience
                </p>
                <p className="mt-1 text-sm text-slate-200">
                  {selectedAlumni.experience}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Location
                </p>
                <p className="mt-1 text-sm text-slate-200">
                  {selectedAlumni.location}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Skills
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedAlumni.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {selectedAlumni.availableForMentorship && (
                <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4">
                  <p className="text-sm font-medium text-emerald-300">
                    Available for mentorship
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    This alumni is currently open to mentoring
                    students.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 p-6">
              {requestStatus === 'error' && (
                <p className="mr-auto text-xs text-rose-400">
                  Unable to send request. Please try again.
                </p>
              )}

              <button
                onClick={() => setSelectedAlumni(null)}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5"
              >
                Close
              </button>

              {selectedAlumni.availableForMentorship && (
                <button
                  onClick={() => handleRequestMentorship(selectedAlumni.id)}
                  disabled={requestStatus === 'sending' || requestStatus === 'sent'}
                  className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {requestStatus === 'sent'
                    ? 'Request sent'
                    : requestStatus === 'sending'
                      ? 'Sending...'
                      : 'Request mentorship'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AlumniNetwork