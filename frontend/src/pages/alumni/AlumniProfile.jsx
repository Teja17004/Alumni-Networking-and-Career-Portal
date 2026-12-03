import { useEffect, useState } from 'react'
import { GraduationCap, LayoutDashboard, UserRound, Briefcase } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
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

const emptyForm = {
  lastName: '',
  phone: '',
  department: '',
  field: '',
  company: '',
  jobTitle: '',
  location: '',
  bio: '',
  skills: '',
}

const AlumniProfile = () => {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.alumni) return

    setForm({
      lastName: user.alumni.lastName || '',
      phone: user.alumni.phone || '',
      department: user.alumni.department || '',
      field: user.alumni.field || '',
      company: user.alumni.company || '',
      jobTitle: user.alumni.jobTitle || '',
      location: user.alumni.location || '',
      bio: user.alumni.bio || '',
      skills: (user.alumni.skills || []).join(', '),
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
      const payload = {
        ...form,
        skills: form.skills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean),
      }

      const data = await api.patch('/profile/alumni', payload)
      setUser((previous) => ({ ...previous, alumni: data.alumni }))
      setMessage('Profile updated successfully.')
    } catch (submitError) {
      setError(submitError.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout roleLabel="Alumni" roleIcon={GraduationCap} menuItems={menuItems} activeId="profile">
      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">My Profile</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {user?.alumni?.firstName} {user?.alumni?.lastName}
        </h1>
        <p className="mt-2 text-sm text-slate-400">{user?.alumni?.institution?.name}</p>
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
              Last name
              <input className={inputClass} name="lastName" value={form.lastName} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Phone
              <input className={inputClass} name="phone" value={form.phone} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Department
              <input className={inputClass} name="department" value={form.department} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Field / specialization
              <input className={inputClass} name="field" value={form.field} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Current company
              <input className={inputClass} name="company" value={form.company} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Job title
              <input className={inputClass} name="jobTitle" value={form.jobTitle} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Location
              <input className={inputClass} name="location" value={form.location} onChange={updateField} />
            </label>

            <label className={labelClass}>
              Skills (comma separated)
              <input className={inputClass} name="skills" value={form.skills} onChange={updateField} />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Bio
              <textarea
                className={`${inputClass} min-h-28 resize-none`}
                name="bio"
                value={form.bio}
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

export default AlumniProfile
