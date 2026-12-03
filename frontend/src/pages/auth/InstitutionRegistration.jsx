import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  Globe,
} from 'lucide-react'
import { api } from '../../services/api'

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
]

const initialForm = {
  institutionName: '',
  officialEmail: '',
  contactNumber: '',
  city: '',
  state: '',
  website: '',
  address: '',
  authorizedPersonName: '',
  designation: '',
  authorizedEmail: '',
  authorizedPhone: '',
  university: '',
  affiliationNumber: '',
  password: '',
  confirmPassword: '',
}

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-400/10'

const labelClass = 'text-sm font-medium text-slate-300'

const passwordRules = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
]

function generateInstitutionCode(institutionName) {
  const initials = institutionName.replace(/[^A-Za-z]/g, '').slice(0, 6).toUpperCase() || 'INST'
  return `${initials}${Date.now().toString().slice(-4)}`
}

const InstitutionRegistration = () => {
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) {
      setError('')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const institutionName = form.institutionName.trim()
    const officialEmail = form.officialEmail.trim().toLowerCase()
    const contactNumber = form.contactNumber.trim()
    const authorizedPhone = form.authorizedPhone.trim()

    if (
      !institutionName ||
      !officialEmail ||
      !contactNumber ||
      !form.city.trim() ||
      !form.state ||
      !form.address.trim() ||
      !form.authorizedPersonName.trim() ||
      !form.designation.trim() ||
      !form.authorizedEmail.trim() ||
      !form.university.trim()
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (!/^\d{10}$/.test(contactNumber)) {
      setError('Please enter a valid 10-digit institution contact number.')
      return
    }

    if (!/^\d{10}$/.test(authorizedPhone)) {
      setError('Please enter a valid 10-digit authorized person phone number.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(officialEmail)) {
      setError('Please enter a valid official institution email.')
      return
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.authorizedEmail.trim().toLowerCase(),
      )
    ) {
      setError('Please enter a valid authorized person email.')
      return
    }

    if (!passwordRules.every((rule) => rule.test(form.password))) {
      setError('Please satisfy all password requirements.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const data = await api.post('/auth/register/institution', {
        email: officialEmail,
        password: form.password,
        name: institutionName,
        institutionCode: generateInstitutionCode(institutionName),
        phone: contactNumber,
        address: `${form.address.trim()}, ${form.city.trim()}, ${form.state}`,
      })

      navigate('/register/pending', { state: { message: data.message } })
    } catch (submissionError) {
      setError(submissionError.message || 'Unable to submit your application. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b16] text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.12),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%)]" />

        <div className="absolute -left-40 top-[-10rem] h-[28rem] w-[28rem] rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="absolute bottom-[-12rem] right-[-8rem] h-[30rem] w-[30rem] rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/20 bg-emerald-400/10">
              <GraduationCap
                size={22}
                className="text-emerald-300"
              />
            </div>

            <div>
              <p className="text-sm font-bold tracking-wide">
                ANCP
              </p>

              <p className="text-xs text-slate-500">
                Alumni Networking & Career Portal
              </p>
            </div>
          </Link>

          <Link
            to="/login"
            className="text-sm text-slate-400 transition hover:text-white"
          >
            Already registered?{' '}
            <span className="font-semibold text-white">
              Sign in
            </span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <section className="relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          to="/register"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to role selection
        </Link>

        {/* Heading */}
        <div className="mb-9">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-400/10">
            <Building2
              size={25}
              className="text-emerald-300"
            />
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
            Institution registration
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Register your institution.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Submit your institution details for verification by the
            ANCP administrator. Login credentials will be generated
            only after your application is approved.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/[0.09] bg-white/[0.035] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"
        >
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          {/* Institution Information */}
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Building2 size={18} />
              </div>

              <div>
                <h2 className="font-semibold">
                  Institution information
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Official details of your institution.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                Institution name *
                <input
                  required
                  name="institutionName"
                  value={form.institutionName}
                  onChange={updateField}
                  placeholder="e.g. Acharya Institute of Technology"
                  className={inputClass}
                  autoComplete="organization"
                />
              </label>

              <label className={labelClass}>
                Official institution email *
                <input
                  required
                  type="email"
                  name="officialEmail"
                  value={form.officialEmail}
                  onChange={updateField}
                  placeholder="office@institution.edu"
                  className={inputClass}
                  autoComplete="organization"
                />
              </label>

              <label className={labelClass}>
                Institution contact number *
                <input
                  required
                  type="tel"
                  name="contactNumber"
                  value={form.contactNumber}
                  onChange={updateField}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className={inputClass}
                  autoComplete="tel"
                />
              </label>

              <label className={labelClass}>
                City *
                <input
                  required
                  name="city"
                  value={form.city}
                  onChange={updateField}
                  placeholder="Bengaluru"
                  className={inputClass}
                  autoComplete="address-level2"
                />
              </label>

              <label className={labelClass}>
                State / Union Territory *
                <select
                  required
                  name="state"
                  value={form.state}
                  onChange={updateField}
                  className="mt-2 w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#171d2b] px-4 py-3.5 text-sm text-white outline-none transition focus:border-emerald-400/60"
                >
                  <option
                    value=""
                    className="bg-[#111827]"
                  >
                    Select state or union territory
                  </option>

                  {INDIAN_STATES.map((state) => (
                    <option
                      key={state}
                      value={state}
                      className="bg-[#111827]"
                    >
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Institution website
                <div className="relative">
                  <Globe
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    name="website"
                    value={form.website}
                    onChange={updateField}
                    placeholder="https://www.example.edu"
                    className={`${inputClass} pl-11`}
                    autoComplete="url"
                  />
                </div>
              </label>

              <label className={`${labelClass} sm:col-span-2`}>
                Full institution address *
                <textarea
                  required
                  name="address"
                  value={form.address}
                  onChange={updateField}
                  placeholder="Enter complete institution address"
                  rows={4}
                  className={`${inputClass} resize-none`}
                  autoComplete="street-address"
                />
              </label>
            </div>
          </div>

          {/* Authorized Person */}
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <UserRound size={18} />
              </div>

              <div>
                <h2 className="font-semibold">
                  Authorized person
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Person authorized to represent the institution.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Authorized person name *
                <input
                  required
                  name="authorizedPersonName"
                  value={form.authorizedPersonName}
                  onChange={updateField}
                  placeholder="Full name"
                  className={inputClass}
                  autoComplete="name"
                />
              </label>

              <label className={labelClass}>
                Designation *
                <input
                  required
                  name="designation"
                  value={form.designation}
                  onChange={updateField}
                  placeholder="e.g. Principal / Director / Dean"
                  className={inputClass}
                  autoComplete="organization-title"
                />
              </label>

              <label className={labelClass}>
                Authorized person email *
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    required
                    type="email"
                    name="authorizedEmail"
                    value={form.authorizedEmail}
                    onChange={updateField}
                    placeholder="authorized@example.edu"
                    className={`${inputClass} pl-11`}
                    autoComplete="email"
                  />
                </div>
              </label>

              <label className={labelClass}>
                Authorized person phone *
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    required
                    type="tel"
                    name="authorizedPhone"
                    value={form.authorizedPhone}
                    onChange={updateField}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    className={`${inputClass} pl-11`}
                    autoComplete="tel"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Affiliation */}
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <ShieldCheck size={18} />
              </div>

              <div>
                <h2 className="font-semibold">
                  University & affiliation
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Academic affiliation information.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                University / affiliating body *
                <input
                  required
                  name="university"
                  value={form.university}
                  onChange={updateField}
                  placeholder="e.g. Visvesvaraya Technological University"
                  className={inputClass}
                />
              </label>

              <label className={`${labelClass} sm:col-span-2`}>
                Affiliation / recognition number
                <input
                  name="affiliationNumber"
                  value={form.affiliationNumber}
                  onChange={updateField}
                  placeholder="Enter affiliation or recognition number"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          {/* Account security */}
          <div className="mb-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <LockKeyhole size={18} />
              </div>

              <div>
                <h2 className="font-semibold">Account security</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create the password you'll use to sign in once approved.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Password *
                <span className="relative block">
                  <input
                    className={`${inputClass} pr-12`}
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={updateField}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>

              <label className={labelClass}>
                Confirm password *
                <span className="relative block">
                  <input
                    className={`${inputClass} pr-12`}
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={updateField}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>
            </div>

            <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/10 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password requirements
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {passwordRules.map((rule) => {
                  const passed = rule.test(form.password)

                  return (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-2 text-xs ${
                        passed ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2 size={15} />
                      {rule.label}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Approval Notice */}
          <div className="mb-7 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] p-5">
            <div className="flex gap-3">
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-emerald-400"
              />

              <div>
                <p className="text-sm font-semibold text-emerald-300">
                  What happens after submission?
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Your application will be reviewed by the ANCP
                  administrator. You can sign in with the password you
                  just created as soon as your institution is approved.
                </p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Submitting application...'
                : 'Submit for Approval'}

              {!submitting && (
                <ArrowRight size={17} className="ml-2" />
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-600">
          <MapPin size={13} />
          Institution verification is handled by the ANCP administrator.
        </div>
      </section>
    </main>
  )
}

export default InstitutionRegistration