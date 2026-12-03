import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Building2, LayoutDashboard, Plus, UserRound, Users } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import CustomSelect from '../../components/ui/CustomSelect'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { id: 'profile', label: 'Company Profile', icon: UserRound, path: '/recruiter/profile' },
  { id: 'jobs', label: 'Job Postings', icon: Briefcase, path: '/recruiter/jobs' },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-indigo-400/10'

const labelClass = 'text-sm font-medium text-slate-300'

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship']

const emptyForm = {
  title: '',
  description: '',
  location: '',
  employmentType: 'Full-time',
  experience: '',
  salary: '',
  department: '',
  field: '',
  skills: '',
  applicationDeadline: '',
}

const RecruiterJobs = () => {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadJobs = () => {
    setLoading(true)
    api.get('/jobs/mine')
      .then((data) => setJobs(data.jobs))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadJobs()
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await api.post('/jobs', {
        ...form,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      })
      setForm(emptyForm)
      setShowForm(false)
      loadJobs()
    } catch (submitError) {
      setError(submitError.message || 'Unable to create this job posting.')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleActive = async (job) => {
    await api.patch(`/jobs/${job.id}`, { isActive: !job.isActive })
    loadJobs()
  }

  return (
    <DashboardLayout roleLabel="Recruiter" roleIcon={Building2} menuItems={menuItems} activeId="jobs">
      <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Job Postings</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Manage your openings</h1>
        </div>

        <button
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          <Plus size={17} />
          Post a job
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
              Job title *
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

            <label className={labelClass}>
              Department *
              <input className={inputClass} name="department" value={form.department} onChange={updateField} required />
            </label>

            <label className={labelClass}>
              Field
              <input className={inputClass} name="field" value={form.field} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Location
              <input className={inputClass} name="location" value={form.location} onChange={updateField} />
            </label>

            <CustomSelect
              label="Employment type"
              name="employmentType"
              value={form.employmentType}
              options={EMPLOYMENT_TYPES}
              onChange={updateField}
            />

            <label className={labelClass}>
              Experience
              <input className={inputClass} name="experience" value={form.experience} onChange={updateField} placeholder="e.g. Fresher" />
            </label>

            <label className={labelClass}>
              Salary
              <input className={inputClass} name="salary" value={form.salary} onChange={updateField} placeholder="e.g. 5-8 LPA" />
            </label>

            <label className={labelClass}>
              Skills (comma separated)
              <input className={inputClass} name="skills" value={form.skills} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Application deadline
              <input
                type="date"
                className={inputClass}
                name="applicationDeadline"
                value={form.applicationDeadline}
                onChange={updateField}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Posting...' : 'Post job'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading job postings...</p>
      ) : jobs.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10">
          <p className="text-sm text-slate-600">You haven't posted any jobs yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-white">{job.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {job.department} · {job.location || 'Remote'} · {job.employmentType}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    job.isActive ? 'bg-emerald-400/10 text-emerald-300' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {job.isActive ? 'Active' : 'Closed'}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate(`/recruiter/jobs/${job.id}/applicants`)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
                >
                  <Users size={16} />
                  {job._count?.applications || 0} applicant{job._count?.applications === 1 ? '' : 's'}
                </button>

                <button
                  onClick={() => toggleActive(job)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
                >
                  {job.isActive ? 'Close posting' : 'Reactivate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default RecruiterJobs
