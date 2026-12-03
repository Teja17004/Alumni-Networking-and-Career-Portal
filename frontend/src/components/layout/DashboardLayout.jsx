import { useNavigate } from 'react-router-dom'
import { Bell, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const DashboardLayout = ({
  roleLabel,
  roleIcon: RoleIcon,
  menuItems,
  activeId,
  headerActions,
  children,
}) => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const displayName =
    user?.student?.firstName ||
    user?.alumni?.firstName ||
    user?.institution?.name ||
    user?.recruiter?.companyName ||
    user?.email ||
    'User'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#080D18] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300/20 bg-indigo-400/10">
              <RoleIcon size={22} className="text-indigo-300" />
            </div>

            <div>
              <p className="font-bold tracking-tight">ANCP</p>
              <p className="text-xs text-slate-500">{roleLabel} Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {headerActions}

            <button
              onClick={() => navigate('/notifications')}
              className="relative rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
              title="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-white">{displayName}</p>
              <p className="text-xs text-slate-500">{roleLabel}</p>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px]">
        <aside className="hidden min-h-[calc(100vh-73px)] w-64 shrink-0 border-r border-white/[0.08] px-4 py-6 lg:block">
          <div className="mb-7 px-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
              {roleLabel} Workspace
            </p>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = item.id === activeId

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition ${
                    isActive
                      ? 'bg-white/[0.06] text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-indigo-300' : 'text-slate-500 group-hover:text-slate-300'} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
