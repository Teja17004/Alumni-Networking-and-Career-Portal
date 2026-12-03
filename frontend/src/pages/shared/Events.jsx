import { useEffect, useState } from 'react'
import { CalendarDays, MapPin, Plus, Users, Video } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { getMenuItems, getRoleLabel, getRoleIcon } from '../../components/layout/roleMenus'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const EVENT_TYPES = ['WEBINAR', 'GUEST_LECTURE', 'REUNION', 'WORKSHOP', 'CAREER_TALK']
const EVENT_MODES = ['ONLINE', 'IN_PERSON']

const emptyForm = {
  title: '',
  description: '',
  type: EVENT_TYPES[0],
  mode: EVENT_MODES[0],
  location: '',
  meetingLink: '',
  startsAt: '',
  endsAt: '',
  capacity: '',
}

const Events = () => {
  const { user } = useAuth()
  const canOrganize = ['INSTITUTION', 'ALUMNI', 'ADMIN'].includes(user?.role)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const loadEvents = async () => {
    try {
      const data = await api.get('/events')
      setEvents(data.events)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const handleCreate = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/events', {
        ...form,
        capacity: form.capacity ? Number(form.capacity) : undefined,
      })
      setForm(emptyForm)
      setShowCreate(false)
      await loadEvents()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const toggleRegistration = async (eventItem) => {
    setBusyId(eventItem.id)
    try {
      if (eventItem.isRegistered) {
        await api.delete(`/events/${eventItem.id}/register`)
      } else {
        await api.post(`/events/${eventItem.id}/register`)
      }
      await loadEvents()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <DashboardLayout
      roleLabel={getRoleLabel(user?.role)}
      roleIcon={getRoleIcon(user?.role)}
      menuItems={getMenuItems(user?.role)}
      activeId="events"
    >
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Events & Webinars
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Upcoming events</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Career talks, guest lectures, workshops, and alumni reunions.
          </p>
        </div>

        {canOrganize && (
          <button
            onClick={() => setShowCreate((current) => !current)}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            <Plus size={17} />
            Create event
          </button>
        )}
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="mb-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
          <h2 className="font-semibold">Create a new event</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <input
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="Event title"
              required
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60 sm:col-span-2"
            />

            <textarea
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Description"
              rows={3}
              required
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60 sm:col-span-2"
            />

            <select
              value={form.type}
              onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
              className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400/60"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>{type.replace('_', ' ')}</option>
              ))}
            </select>

            <select
              value={form.mode}
              onChange={(event) => setForm((current) => ({ ...current, mode: event.target.value }))}
              className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400/60"
            >
              {EVENT_MODES.map((mode) => (
                <option key={mode} value={mode}>{mode.replace('_', ' ')}</option>
              ))}
            </select>

            <input
              value={form.location}
              onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
              placeholder="Location"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
            />

            <input
              value={form.meetingLink}
              onChange={(event) => setForm((current) => ({ ...current, meetingLink: event.target.value }))}
              placeholder="Meeting link (optional)"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
            />

            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) => setForm((current) => ({ ...current, startsAt: event.target.value }))}
              required
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-indigo-400/60"
            />

            <input
              type="number"
              value={form.capacity}
              onChange={(event) => setForm((current) => ({ ...current, capacity: event.target.value }))}
              placeholder="Capacity (optional)"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Create event'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/10 text-center">
          <CalendarDays size={30} className="text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">No events scheduled</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((eventItem) => (
            <div key={eventItem.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-indigo-400/10 px-2.5 py-1 text-[10px] font-medium text-indigo-300">
                    {eventItem.type?.replace('_', ' ')}
                  </span>
                  <h3 className="mt-2 font-semibold text-white">{eventItem.title}</h3>
                </div>
              </div>

              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{eventItem.description}</p>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <CalendarDays size={14} />
                  {new Date(eventItem.startsAt).toLocaleString()}
                </p>
                {eventItem.mode === 'ONLINE' ? (
                  <p className="flex items-center gap-2"><Video size={14} /> Online</p>
                ) : (
                  <p className="flex items-center gap-2"><MapPin size={14} /> {eventItem.location || 'In person'}</p>
                )}
                <p className="flex items-center gap-2">
                  <Users size={14} />
                  {eventItem.registrationCount} registered
                  {eventItem.capacity ? ` / ${eventItem.capacity}` : ''}
                </p>
              </div>

              <button
                onClick={() => toggleRegistration(eventItem)}
                disabled={busyId === eventItem.id}
                className={`mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                  eventItem.isRegistered
                    ? 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                    : 'bg-indigo-500 text-white hover:bg-indigo-400'
                }`}
              >
                {eventItem.isRegistered ? 'Cancel registration' : 'Register'}
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default Events
