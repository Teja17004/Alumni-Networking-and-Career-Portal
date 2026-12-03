import { useEffect, useState } from 'react'
import { Briefcase, GraduationCap, LayoutDashboard, Plus, UserRound } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import CustomSelect from '../../components/ui/CustomSelect'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/alumni/dashboard' },
  { id: 'profile', label: 'My Profile', icon: UserRound, path: '/alumni/profile' },
  { id: 'mentorship', label: 'Mentorship Requests', icon: GraduationCap, path: '/alumni/mentorship' },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase, path: '/alumni/opportunities' },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-indigo-400/10'

const labelClass = 'text-sm font-medium text-slate-300'

const OPPORTUNITY_TYPES = ['JOB', 'INTERNSHIP', 'EVENT', 'SCHOLARSHIP', 'OTHER']

const emptyForm = {
  title: '',
  description: '',
  type: 'JOB',
  companyName: '',
  location: '',
  department: '',
  field: '',
  applicationUrl: '',
}

const AlumniOpportunities = () => {
  const { user } = useAuth()
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadOpportunities = () => {
    setLoading(true)
    api.get('/opportunities')
      .then((data) => setOpportunities(data.opportunities))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadOpportunities()
  }, [])

  const myOpportunities = opportunities.filter((item) => item.alumniId === user?.alumni?.id)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await api.post('/opportunities', form)
      setForm(emptyForm)
      setShowForm(false)
      loadOpportunities()
    } catch (submitError) {
      setError(submitError.message || 'Unable to post this opportunity.')
    } finally {
      setSubmitting(false)
    }
  }

  const closeOpportunity = async (id) => {
    await api.patch(`/opportunities/${id}`, { status: 'CLOSED' })
    loadOpportunities()
  }

  return (
    <DashboardLayout roleLabel="Alumni" roleIcon={GraduationCap} menuItems={menuItems} activeId="opportunities">
      <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Opportunities</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Jobs & internships you've shared</h1>
        </div>

        <button
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          <Plus size={17} />
          Share opportunity
        </button>
      </section>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
        >
          {error && (
            <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={`${labelClass} sm:col-span-2`}>
              Title *
              <input className={inputClass} name="title" value={form.title} onChange={updateField} required />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Description *
              <textarea
                className={`${inputClass} min-h-28 resize-none`}
                name="description"
                value={form.description}
                onChange={updateField}
                required
              />
            </label>

            <CustomSelect
              label="Type"
              name="type"
              value={form.type}
              options={OPPORTUNITY_TYPES}
              onChange={updateField}
              required
            />

            <label className={labelClass}>
              Company name
              <input className={inputClass} name="companyName" value={form.companyName} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Location
              <input className={inputClass} name="location" value={form.location} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Department
              <input className={inputClass} name="department" value={form.department} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Field
              <input className={inputClass} name="field" value={form.field} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Application link
              <input className={inputClass} name="applicationUrl" value={form.applicationUrl} onChange={updateField} />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Posting...' : 'Post opportunity'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading opportunities...</p>
      ) : myOpportunities.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10">
          <p className="text-sm text-slate-600">You haven't shared any opportunities yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {myOpportunities.map((item) => (
            <div key={item.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-indigo-300">{item.type}</p>
                  <h3 className="mt-1 font-semibold text-white">{item.title}</h3>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.status === 'ACTIVE' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-400 line-clamp-3">{item.description}</p>

              {item.status === 'ACTIVE' && (
                <button
                  onClick={() => closeOpportunity(item.id)}
                  className="mt-4 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
                >
                  Close listing
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default AlumniOpportunities
