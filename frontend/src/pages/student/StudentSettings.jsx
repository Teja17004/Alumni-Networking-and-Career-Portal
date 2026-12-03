import { useState } from 'react'
import {
  Bell,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react'

const StudentSettings = () => {
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [mentorshipNotifications, setMentorshipNotifications] =
    useState(true)
  const [jobNotifications, setJobNotifications] = useState(true)
  const [profileVisibility, setProfileVisibility] = useState(true)

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSave = (event) => {
    event.preventDefault()

    setMessage('Your settings have been saved successfully.')

    setTimeout(() => {
      setMessage('')
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto max-w-5xl px-5 py-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Student Network
          </p>

          <h1 className="mt-1 text-xl font-bold">
            Settings
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Preferences
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            Account settings
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Manage your account preferences, notifications,
            privacy and security settings.
          </p>
        </div>

        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-300">
            <ShieldCheck size={18} />
            {message}
          </div>
        )}

        <div className="space-y-6">
          {/* Account */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <UserRound size={20} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Account
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Basic information associated with your account.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Account role
                </label>

                <div className="rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 text-sm text-slate-400">
                  Student
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Account status
                </label>

                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] px-4 py-3 text-sm text-emerald-300">
                  <ShieldCheck size={16} />
                  Active
                </div>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <Bell size={20} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Notifications
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose which updates you want to receive.
                </p>
              </div>
            </div>

            <div className="mt-6 divide-y divide-white/[0.06]">
              <SettingToggle
                title="Email notifications"
                description="Receive important account updates by email."
                enabled={emailNotifications}
                onChange={setEmailNotifications}
              />

              <SettingToggle
                title="Mentorship updates"
                description="Get notified about mentorship requests and sessions."
                enabled={mentorshipNotifications}
                onChange={setMentorshipNotifications}
              />

              <SettingToggle
                title="Job opportunities"
                description="Receive notifications about relevant jobs and internships."
                enabled={jobNotifications}
                onChange={setJobNotifications}
              />
            </div>
          </section>

          {/* Privacy */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <ShieldCheck size={20} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Privacy
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Control how your profile is visible to other users.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <SettingToggle
                title="Profile visibility"
                description="Allow verified alumni and recruiters to discover your profile."
                enabled={profileVisibility}
                onChange={setProfileVisibility}
              />
            </div>
          </section>

          {/* Security */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                <LockKeyhole size={20} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Security
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Update your account password.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSave}
              className="mt-6 space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Current password
                </label>

                <div className="relative">
                  <input
                    type={
                      showCurrentPassword
                        ? 'text'
                        : 'password'
                    }
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 pr-12 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(
                        !showCurrentPassword,
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:text-white"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  New password
                </label>

                <div className="relative">
                  <input
                    type={
                      showNewPassword
                        ? 'text'
                        : 'password'
                    }
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-white/10 bg-[#10192B] px-4 py-3 pr-12 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowNewPassword(!showNewPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:text-white"
                  >
                    {showNewPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                <Save size={17} />
                Save settings
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}

const SettingToggle = ({
  title,
  description,
  enabled,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-5 py-5">
      <div>
        <h4 className="text-sm font-medium text-slate-200">
          {title}
        </h4>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled ? 'bg-indigo-500' : 'bg-slate-700'
        }`}
        aria-label={title}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            enabled ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export default StudentSettings