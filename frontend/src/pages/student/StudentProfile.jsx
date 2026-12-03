import { useEffect, useState } from 'react'
import {
  GraduationCap,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  BriefcaseBusiness,
  Pencil,
  Save,
  X,
  CheckCircle2,
  ArrowLeft,
  FileText,
  Upload,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const STORAGE_KEY = 'ancp_demo_student_profile_extra'

const defaultExtra = {
  dateOfBirth: '',
  gender: '',
  university: 'VTU',
  admissionYear: '',
  graduationYear: '',
  studentId: '',
  location: '',
  interests: '',
}

function buildProfile(user, extra) {
  const student = user?.student || {}

  return {
    ...extra,
    fullName: `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student',
    firstName: student.firstName || '',
    lastName: student.lastName || '',
    email: user?.email || '',
    phone: student.phone || '',
    institution: student.institution?.name || 'Not assigned',
    department: student.department || '',
    bio: student.bio || '',
    skills: (student.skills || []).join(', '),
    resumeUrl: student.resumeUrl || '',
  }
}

const StudentProfile = () => {
  const { user, setUser } = useAuth()
  const [profile, setProfile] = useState(() => buildProfile(user, defaultExtra))
  const [form, setForm] = useState(() => buildProfile(user, defaultExtra))
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    let savedExtra

    try {
      savedExtra = { ...defaultExtra, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') }
    } catch {
      savedExtra = defaultExtra
    }

    const built = buildProfile(user, savedExtra)
    setProfile(built)
    setForm(built)
  }, [user])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSave = async () => {
    setError('')
    setSaving(true)

    const nextExtra = {
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      university: form.university,
      admissionYear: form.admissionYear,
      graduationYear: form.graduationYear,
      studentId: form.studentId,
      location: form.location,
      interests: form.interests,
    }

    try {
      const data = await api.patch('/profile/student', {
        lastName: form.lastName,
        phone: form.phone,
        department: form.department,
        bio: form.bio,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
      })

      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExtra))
      setUser({ ...user, student: { ...user.student, ...data.student } })

      const updated = buildProfile({ ...user, student: { ...user.student, ...data.student } }, nextExtra)
      setProfile(updated)
      setForm(updated)
      setEditing(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm(profile)
    setEditing(false)
  }

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('resume', file)

      const token = localStorage.getItem('ancp_token')
      const response = await fetch('/api/uploads/resume', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.message || 'Resume upload failed')
      }

      setUser({ ...user, student: { ...user.student, resumeUrl: data.resumeUrl } })
      setProfile((current) => ({ ...current, resumeUrl: data.resumeUrl }))
    } catch (uploadError) {
      setError(uploadError.message || 'Resume upload failed')
    } finally {
      setUploading(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/50 focus:bg-white/[0.05]'

  const labelClass =
    'mb-2 block text-sm font-medium text-slate-300'

  return (
    <div className="min-h-screen bg-[#070B16] text-white">
      {/* Header */}
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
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
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {/* Heading */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
              Student profile
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight">
              My Profile
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Manage your academic and professional information.
              A complete profile helps alumni and recruiters
              understand your background.
            </p>
          </div>

          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              <Pencil size={17} />
              Edit profile
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleCancel}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <X size={17} />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
        </div>

        {/* Saved message */}
        {saved && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-300">
            <CheckCircle2 size={18} />
            Profile updated successfully.
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Profile hero */}
        <section className="mb-6 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-400/20">
              <User size={36} />
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-bold">
                {profile.fullName || 'Student'}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {profile.department}
              </p>

              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap size={14} />
                  {profile.institution}
                </span>

                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} />
                    {profile.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Personal information */}
          <section className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Personal information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your basic personal details.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Full name
                </label>

                {editing ? (
                  <div className="flex items-center gap-2">
                    <input
                      value={form.firstName}
                      disabled
                      className={`${inputClass} opacity-60`}
                    />
                    <input
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Last name"
                    />
                  </div>
                ) : (
                  <p className="text-sm text-slate-200">
                    {profile.fullName || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Email address
                </label>

                <div className="flex items-center gap-2 text-sm text-slate-200">
                  <Mail
                    size={16}
                    className="text-slate-500"
                  />
                  {profile.email || 'Not provided'}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Phone number
                </label>

                {editing ? (
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-sm text-slate-200">
                    <Phone
                      size={16}
                      className="text-slate-500"
                    />
                    {profile.phone || 'Not provided'}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Date of birth
                </label>

                {editing ? (
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                    className={inputClass}
                  />
                ) : (
                  <div className="flex items-center gap-2 text-sm text-slate-200">
                    <Calendar
                      size={16}
                      className="text-slate-500"
                    />
                    {profile.dateOfBirth || 'Not provided'}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Gender
                </label>

                {editing ? (
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">
                      Select gender
                    </option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">
                      Prefer not to say
                    </option>
                  </select>
                ) : (
                  <p className="text-sm text-slate-200">
                    {profile.gender || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Location
                </label>

                {editing ? (
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="City, State"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-sm text-slate-200">
                    <MapPin
                      size={16}
                      className="text-slate-500"
                    />
                    {profile.location || 'Not provided'}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Academic information */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Academic information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your current academic details.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Institution
                </label>

                <div className="flex items-start gap-2 text-sm text-slate-200">
                  <GraduationCap
                    size={17}
                    className="mt-0.5 shrink-0 text-slate-500"
                  />
                  {profile.institution}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Department
                </label>

                <div className="flex items-start gap-2 text-sm text-slate-200">
                  <BookOpen
                    size={17}
                    className="mt-0.5 shrink-0 text-slate-500"
                  />
                  {profile.department}
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  University
                </label>

                <p className="text-sm text-slate-200">
                  {profile.university}
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Student ID
                </label>

                {editing ? (
                  <input
                    name="studentId"
                    value={form.studentId}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter student ID"
                  />
                ) : (
                  <p className="text-sm text-slate-200">
                    {profile.studentId || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Admission year
                </label>

                {editing ? (
                  <input
                    name="admissionYear"
                    value={form.admissionYear}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. 2025"
                  />
                ) : (
                  <p className="text-sm text-slate-200">
                    {profile.admissionYear || 'Not provided'}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Expected graduation
                </label>

                {editing ? (
                  <input
                    name="graduationYear"
                    value={form.graduationYear}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. 2027"
                  />
                ) : (
                  <p className="text-sm text-slate-200">
                    {profile.graduationYear || 'Not provided'}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Bio */}
          <section className="lg:col-span-2 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                About me
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Introduce yourself to alumni and recruiters.
              </p>
            </div>

            {editing ? (
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={5}
                className={`${inputClass} resize-none`}
                placeholder="Write a short introduction about yourself..."
              />
            ) : (
              <p className="text-sm leading-7 text-slate-400">
                {profile.bio ||
                  'No introduction added yet. Edit your profile to tell alumni and recruiters about yourself.'}
              </p>
            )}
          </section>

          {/* Skills */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Skills & interests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Help others understand your interests.
              </p>
            </div>

            {editing ? (
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>
                    Skills
                  </label>

                  <textarea
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    rows={4}
                    className={`${inputClass} resize-none`}
                    placeholder="React, JavaScript, Python..."
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Interests
                  </label>

                  <textarea
                    name="interests"
                    value={form.interests}
                    onChange={handleChange}
                    rows={4}
                    className={`${inputClass} resize-none`}
                    placeholder="Web development, AI, startups..."
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Skills
                  </p>

                  <p className="text-sm leading-6 text-slate-300">
                    {profile.skills || 'No skills added yet.'}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Interests
                  </p>

                  <p className="text-sm leading-6 text-slate-300">
                    {profile.interests ||
                      'No interests added yet.'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Resume */}
        <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Resume</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your resume so alumni and recruiters can review it.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200"
              >
                <FileText size={17} />
                View current resume
              </a>
            ) : (
              <p className="text-sm text-slate-500">No resume uploaded yet.</p>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white">
              <Upload size={16} />
              {uploading ? 'Uploading...' : 'Upload resume'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </section>

        {/* Profile completion */}
        <section className="mt-6 rounded-2xl border border-indigo-400/15 bg-indigo-400/[0.05] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">
                Build a stronger profile
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Complete your profile to improve your visibility
                to alumni and recruiters.
              </p>
            </div>

            <BriefcaseBusiness
              size={24}
              className="shrink-0 text-indigo-300"
            />
          </div>
        </section>
      </main>
    </div>
  )
}

export default StudentProfile