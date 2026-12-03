import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import CustomSelect from '../../components/ui/CustomSelect'
import { api } from '../../services/api'

const DEPARTMENTS = [
  'MCA',
  'Computer Science Engineering',
  'Information Science Engineering',
  'Electronics and Communication Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical and Electronics Engineering',
  'Other',
]

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year']

const YEARS_REMAINING = {
  '1st Year': 3,
  '2nd Year': 2,
  '3rd Year': 1,
  '4th Year': 0,
}

const SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
]

const initialForm = {
  fullName: '',
  personalEmail: '',
  phone: '',
  usn: '',
  department: '',
  year: '',
  semester: '',
  institution: '',
  collegeEmail: '',
  password: '',
  confirmPassword: '',
}

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400/60 focus:bg-white/[0.06] focus:ring-2 focus:ring-indigo-400/10'

const labelClass = 'text-sm font-medium text-slate-300'

const passwordRules = [
  {
    label: 'At least 8 characters',
    test: (password) => password.length >= 8,
  },
  {
    label: 'One uppercase letter',
    test: (password) => /[A-Z]/.test(password),
  },
  {
    label: 'One lowercase letter',
    test: (password) => /[a-z]/.test(password),
  },
  {
    label: 'One number',
    test: (password) => /\d/.test(password),
  },
  {
    label: 'One special character',
    test: (password) => /[^A-Za-z0-9]/.test(password),
  },
]

const StudentRegister = () => {
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [institutions, setInstitutions] = useState([])

  // College email validation
  const [collegeEmailError, setCollegeEmailError] = useState('')
  const collegeEmailRef = useRef(null)

  useEffect(() => {
    api.get('/auth/institutions')
      .then((data) => setInstitutions(data.institutions))
      .catch(() => setInstitutions([]))
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (
      form.personalEmail.trim().toLowerCase() ===
      form.collegeEmail.trim().toLowerCase()
    ) {
      setError(
        'Your college email must be different from your personal email.',
      )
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

    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    if (!form.usn.trim()) {
      setError('Please enter your USN or Student ID.')
      return
    }

    if (!form.institution) {
      setError('Please select your institution.')
      return
    }

    setSubmitting(true)

    const nameParts = form.fullName.trim().split(/\s+/)
    const firstName = nameParts[0]
    const lastName = nameParts.slice(1).join(' ') || undefined

    const currentYear = new Date().getFullYear()
    const yearsRemaining = YEARS_REMAINING[form.year]
    const passingYear = yearsRemaining !== undefined ? currentYear + yearsRemaining : undefined

    try {
      const data = await api.post('/auth/register/student', {
        email: form.personalEmail.trim(),
        password: form.password,
        institutionCode: form.institution,
        firstName,
        lastName,
        collegeEmail: form.collegeEmail.trim(),
        department: form.department,
        passingYear,
        rollNumber: form.usn.trim(),
      })

      navigate('/register/pending', { state: { message: data.message } })
    } catch (submissionError) {
      setError(submissionError.message || 'Unable to submit your application. Please try again.')
      setSubmitting(false)
    }
  }

  
    const renderSelect = ({
    label,
    name,
    placeholder,
    options,
    required = true,
    }) => (
    <CustomSelect
        label={label}
        name={name}
        value={form[name]}
        placeholder={placeholder}
        options={options}
        onChange={updateField}
        required={required}
    />
    )


  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b16] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.16),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.08),transparent_40%)]" />

      <header className="relative z-10 border-b border-white/[0.07]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300/20 bg-indigo-400/10">
              <GraduationCap size={22} className="text-indigo-300" />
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
            <span className="font-semibold text-white">Sign in</span>
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          to="/register"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to role selection
        </Link>

        <div className="mb-9">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-300/20 bg-indigo-400/10">
            <GraduationCap size={25} className="text-indigo-300" />
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-indigo-300">
            Student registration
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Build your career network.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Create your student account to connect with alumni,
            discover career opportunities, and request mentorship.
          </p>
        </div>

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

          <div className="mb-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <UserRound size={18} />
              </div>

              <div>
                <h2 className="font-semibold">Personal information</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tell us who you are.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={`${labelClass} sm:col-span-2`}>
                Full name *
                <input
                  className={inputClass}
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </label>

              <label className={labelClass}>
                Personal email *
                <span className="relative block">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    className={`${inputClass} pl-11`}
                    type="email"
                    name="personalEmail"
                    value={form.personalEmail}
                    onChange={updateField}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </span>
              </label>

              <label className={labelClass}>
                Mobile number *
                <span className="relative block">
                  <Phone
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    className={`${inputClass} pl-11`}
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel"
                    required
                  />
                </span>
              </label>

              <label className={`${labelClass} sm:col-span-2`}>
                USN / Student ID *
                <input
                  className={inputClass}
                  name="usn"
                  value={form.usn}
                  onChange={updateField}
                  placeholder="Enter your USN or student ID"
                  required
                />
              </label>
            </div>
          </div>

          <div className="my-8 border-t border-white/[0.08]" />

          <div className="mb-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <GraduationCap size={18} />
              </div>

              <div>
                <h2 className="font-semibold">Academic information</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your institution and current academic details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {renderSelect({
                label: 'Institution',
                name: 'institution',
                placeholder: 'Select institution',
                options: institutions.map((item) => ({
                  value: item.institutionCode,
                  label: item.name,
                })),
              })}

              {renderSelect({
                label: 'Department',
                name: 'department',
                placeholder: 'Select department',
                options: DEPARTMENTS,
              })}

              {renderSelect({
                label: 'Current year',
                name: 'year',
                placeholder: 'Select year',
                options: YEARS,
              })}

              {renderSelect({
                label: 'Current semester',
                name: 'semester',
                placeholder: 'Select semester',
                options: SEMESTERS,
              })}

              <label className={`${labelClass} sm:col-span-2`}>
                Official college email *
                <span className="relative block">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                        ref={collegeEmailRef}
                        className={`${inputClass} pl-11 ${
                            collegeEmailError
                            ? 'border-rose-400 ring-2 ring-rose-400/20'
                            : ''
                        }`}
                        type="email"
                        name="collegeEmail"
                        value={form.collegeEmail}
                        onChange={(event) => {
                            updateField(event)
                            setCollegeEmailError('')
                        }}
                        placeholder="yourname@college.edu"
                        required
                    />
                </span>
                {collegeEmailError && (
                <span
                    className="mt-2 block text-xs text-rose-400"
                        role="alert"
                >
                    {collegeEmailError}
                </span>
)}

                <span className="mt-2 block text-xs font-normal leading-5 text-slate-500">
                  Enter your official college email. It must be
                  different from your personal email address.
                </span>
              </label>
            </div>
          </div>

          <div className="my-8 border-t border-white/[0.08]" />

          <div className="mb-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                <LockKeyhole size={18} />
              </div>

              <div>
                <h2 className="font-semibold">Account security</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create a strong password for your account.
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
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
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
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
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

          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-indigo-300/10 bg-indigo-400/[0.05] p-4">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-indigo-300"
            />
            <p className="text-xs leading-5 text-slate-400">
              Your registration will be sent to your institution for
              approval. You can access student features after your
              application is approved.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-950 transition duration-300 hover:-translate-y-0.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting application...' : 'Submit registration'}

            {!submitting && (
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>

          <p className="mt-5 text-center text-xs leading-5 text-slate-500">
            By registering, you confirm that the information provided
            is accurate.
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          Acharya Institute of Technology · Alumni Networking & Career Portal
        </p>
      </section>
    </main>
  )
}

export default StudentRegister
