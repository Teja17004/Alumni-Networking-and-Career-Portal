import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MessageSquare,
  Search,
  UserRound,
  XCircle,
} from 'lucide-react'
import { api } from '../../services/api'

function mapAlumni(item) {
  const name = `${item.firstName} ${item.lastName || ''}`.trim()

  return {
    id: item.id,
    name,
    role: item.jobTitle || 'Alumni',
    company: item.company,
    location: item.location || 'Not provided',
    experience: item.passingYear
      ? `${Math.max(new Date().getFullYear() - item.passingYear, 0)} years`
      : 'Not provided',
    skills: item.skills || [],
  }
}

const STATUS_STYLES = {
  REQUESTED: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  CONFIRMED: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  COMPLETED: 'border-indigo-400/20 bg-indigo-400/10 text-indigo-300',
  CANCELLED: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
  RESCHEDULED: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
}

const StudentMentorship = () => {
  const [alumni, setAlumni] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [search, setSearch] = useState('')
  const [selectedAlumni, setSelectedAlumni] = useState(null)
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')

  const [slots, setSlots] = useState([
    { date: '', time: '' },
    { date: '', time: '' },
    { date: '', time: '' },
  ])

  const [purpose, setPurpose] = useState('')

  const loadRequests = () => {
    api.get('/mentorship/requests')
      .then((data) => setMyRequests(data.sessions))
      .catch(() => {})
  }

  useEffect(() => {
    api.get('/profile/alumni')
      .then((data) => setAlumni(data.alumni.map(mapAlumni)))
      .catch(() => setAlumni([]))

    loadRequests()
  }, [])

  const filteredAlumni = alumni.filter((person) => {
    const query = search.toLowerCase()

    return (
      person.name.toLowerCase().includes(query) ||
      person.role.toLowerCase().includes(query) ||
      person.company.toLowerCase().includes(query) ||
      person.skills.some((skill) =>
        skill.toLowerCase().includes(query),
      )
    )
  })

  const updateSlot = (index, field, value) => {
    setSlots((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index
          ? { ...slot, [field]: value }
          : slot,
      ),
    )
  }

  const handleRequest = async (event) => {
    event.preventDefault()
    setRequestError('')

    const hasAllSlots = slots.every(
      (slot) => slot.date && slot.time,
    )

    if (!hasAllSlots) {
      setRequestError('Please provide all 3 preferred date and time slots.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/mentorship/requests', {
        alumniId: selectedAlumni.id,
        message: purpose,
        slot1: `${slots[0].date}T${slots[0].time}`,
        slot2: `${slots[1].date}T${slots[1].time}`,
        slot3: `${slots[2].date}T${slots[2].time}`,
      })

      setSubmitted(true)
      loadRequests()
    } catch (error) {
      setRequestError(error.message || 'Unable to send your request.')
    } finally {
      setSubmitting(false)
    }
  }

  const closeModal = () => {
    setSelectedAlumni(null)
    setShowRequestForm(false)
    setSubmitted(false)
    setPurpose('')
    setSlots([
      { date: '', time: '' },
      { date: '', time: '' },
      { date: '', time: '' },
    ])
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
              Student Network
            </p>
            <h1 className="mt-1 text-xl font-bold">
              Mentorship
            </h1>
          </div>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Alumni Mentorship
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            Find a mentor
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Connect with verified alumni and request a mentorship
            session based on your career goals.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search mentors by name, company, role or skill..."
              className="w-full rounded-xl border border-white/10 bg-[#10192B] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
            />
          </div>
        </div>

        {myRequests.length > 0 && (
          <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Your mentorship requests
            </h3>

            <div className="space-y-3">
              {myRequests.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {session.alumni?.firstName} {session.alumni?.lastName || ''}
                      {session.topic ? ` · ${session.topic}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Requested {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${STATUS_STYLES[session.status] || 'border-white/10 bg-white/5 text-slate-300'}`}
                  >
                    {session.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-3">
          {filteredAlumni.map((person) => (
            <div
              key={person.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6 transition hover:border-indigo-400/20"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-400/10 text-lg font-bold text-indigo-300">
                  {person.name
                    .split(' ')
                    .map((word) => word[0])
                    .join('')}
                </div>

                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  Verified
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {person.name}
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                {person.role} · {person.company}
              </p>

              <div className="mt-5 space-y-3 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <UserRound size={16} />
                  {person.experience} experience
                </div>

                <div className="flex items-center gap-2">
                  <Clock3 size={16} />
                  Mentorship available
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {person.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <button
                onClick={() => {
                  setSelectedAlumni(person)
                  setShowRequestForm(false)
                  setSubmitted(false)
                }}
                className="mt-6 w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                Request mentorship
              </button>
            </div>
          ))}
        </div>

        {filteredAlumni.length === 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0D1423] px-6 py-16 text-center">
            <Search
              size={30}
              className="mx-auto text-slate-600"
            />
            <h3 className="mt-4 text-lg font-semibold">
              No mentors found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try a different name, company, role or skill.
            </p>
          </div>
        )}
      </main>

      {selectedAlumni && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0D1423] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h3 className="text-lg font-semibold">
                  {showRequestForm
                    ? 'Request mentorship'
                    : 'Mentor details'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedAlumni.name} ·{' '}
                  {selectedAlumni.company}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <XCircle size={20} />
              </button>
            </div>

            {!showRequestForm ? (
              <div className="p-6">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-400/10 font-bold text-indigo-300">
                      {selectedAlumni.name
                        .split(' ')
                        .map((word) => word[0])
                        .join('')}
                    </div>

                    <div>
                      <h4 className="font-semibold">
                        {selectedAlumni.name}
                      </h4>
                      <p className="text-sm text-slate-400">
                        {selectedAlumni.role} ·{' '}
                        {selectedAlumni.company}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
                        Experience
                      </p>
                      <p className="mt-1 text-sm text-slate-200">
                        {selectedAlumni.experience}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowRequestForm(true)}
                  className="mt-6 w-full rounded-xl bg-indigo-500 px-5 py-3 font-semibold text-white transition hover:bg-indigo-400"
                >
                  Request a mentorship session
                </button>
              </div>
            ) : submitted ? (
              <div className="p-10 text-center">
                <CheckCircle2
                  size={48}
                  className="mx-auto text-emerald-400"
                />

                <h3 className="mt-5 text-xl font-semibold">
                  Request submitted
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
                  Your three preferred time slots have been sent
                  to {selectedAlumni.name}. The alumni can accept
                  one of your slots or propose alternatives.
                </p>

                <button
                  onClick={closeModal}
                  className="mt-6 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleRequest}
                className="p-6"
              >
                <div className="rounded-xl border border-indigo-400/10 bg-indigo-400/[0.04] p-4">
                  <div className="flex gap-3">
                    <MessageSquare
                      size={19}
                      className="mt-0.5 shrink-0 text-indigo-300"
                    />

                    <p className="text-sm leading-6 text-slate-400">
                      Select <span className="text-slate-200">3 preferred date and time slots</span>.
                      The alumni will choose one slot or propose
                      three alternatives.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {slots.map((slot, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <p className="mb-3 text-sm font-medium text-slate-300">
                        Preferred slot {index + 1}
                      </p>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="relative">
                          <CalendarDays
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                          />

                          <input
                            type="date"
                            value={slot.date}
                            onChange={(event) =>
                              updateSlot(
                                index,
                                'date',
                                event.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 pl-10 text-sm text-white outline-none focus:border-indigo-400/50"
                          />
                        </div>

                        <div className="relative">
                          <Clock3
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                          />

                          <input
                            type="time"
                            value={slot.time}
                            onChange={(event) =>
                              updateSlot(
                                index,
                                'time',
                                event.target.value,
                              )
                            }
                            className="w-full rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 pl-10 text-sm text-white outline-none focus:border-indigo-400/50"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Purpose / message
                    <span className="ml-2 text-xs text-slate-600">
                      Optional
                    </span>
                  </label>

                  <textarea
                    value={purpose}
                    onChange={(event) =>
                      setPurpose(event.target.value)
                    }
                    rows={4}
                    placeholder="Tell the alumni what you would like guidance about..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
                  />
                </div>

                {requestError && (
                  <p className="mt-4 text-sm text-rose-400">{requestError}</p>
                )}

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowRequestForm(false)}
                    className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 transition hover:bg-white/5"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Send request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentMentorship