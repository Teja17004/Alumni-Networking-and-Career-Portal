import { useEffect, useState } from 'react'
import { Briefcase, Building2, LayoutDashboard, UserRound } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { id: 'profile', label: 'Company Profile', icon: UserRound, path: '/recruiter/profile' },
  { id: 'jobs', label: 'Job Postings', icon: Briefcase, path: '/recruiter/jobs' },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-indigo-400/10'

const labelClass = 'text-sm font-medium text-slate-300'

const emptyForm = {
  phone: '',
  companyWebsite: '',
  companyLogo: '',
  description: '',
}

const RecruiterProfile = () => {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.recruiter) return

    setForm({
      phone: user.recruiter.phone || '',
      companyWebsite: user.recruiter.companyWebsite || '',
      companyLogo: user.recruiter.companyLogo || '',
      description: user.recruiter.description || '',
    })
    setLoading(false)
  }, [user])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const data = await api.patch('/profile/recruiter', form)
      setUser((previous) => ({ ...previous, recruiter: data.recruiter }))
      setMessage('Profile updated successfully.')
    } catch (submitError) {
      setError(submitError.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout roleLabel="Recruiter" roleIcon={Building2} menuItems={menuItems} activeId="profile">
      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Company Profile</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{user?.recruiter?.companyName}</h1>
        <p className="mt-2 text-sm text-slate-400">{user?.recruiter?.companyEmail}</p>
      </section>

      {loading ? (
        <p className="text-sm text-slate-500">Loading profile...</p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
        >
          {message && (
            <div className="mb-6 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-4 py-3 text-sm text-emerald-300">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Phone
              <input className={inputClass} name="phone" value={form.phone} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Company website
              <input className={inputClass} name="companyWebsite" value={form.companyWebsite} onChange={updateField} />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Logo URL
              <input className={inputClass} name="companyLogo" value={form.companyLogo} onChange={updateField} />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Company description
              <textarea
                className={`${inputClass} min-h-28 resize-none`}
                name="description"
                value={form.description}
                onChange={updateField}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      )}
    </DashboardLayout>
  )
}

export default RecruiterProfile
