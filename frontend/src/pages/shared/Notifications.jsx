import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { getMenuItems, getRoleLabel, getRoleIcon } from '../../components/layout/roleMenus'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'
import { getSocket } from '../../services/socket'

const Notifications = () => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotifications = async () => {
    try {
      const data = await api.get('/notifications')
      setNotifications(data.notifications)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const handleIncoming = (notification) => {
      setNotifications((current) => [notification, ...current])
    }

    socket.on('notification', handleIncoming)
    return () => socket.off('notification', handleIncoming)
  }, [])

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      setNotifications((current) =>
        current.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
      )
    } catch (err) {
      setError(err.message)
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })))
    } catch (err) {
      setError(err.message)
    }
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length

  return (
    <DashboardLayout
      roleLabel={getRoleLabel(user?.role)}
      roleIcon={getRoleIcon(user?.role)}
      menuItems={getMenuItems(user?.role)}
      activeId="notifications"
    >
      <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Notifications</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your activity</h1>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/10 text-center">
          <Bell size={30} className="text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              onClick={() => !notification.isRead && markRead(notification.id)}
              className={`w-full rounded-2xl border p-5 text-left transition ${
                notification.isRead
                  ? 'border-white/[0.08] bg-white/[0.015]'
                  : 'border-indigo-400/20 bg-indigo-400/[0.06] hover:bg-indigo-400/[0.1]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">{notification.title}</p>
                  <p className="mt-1 text-sm text-slate-400">{notification.message}</p>
                </div>
                {!notification.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />}
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default Notifications
