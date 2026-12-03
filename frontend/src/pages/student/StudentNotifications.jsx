import { useEffect, useState } from 'react'
import {
  Bell,
  CheckCircle2,
  Trash2,
} from 'lucide-react'
import { api } from '../../services/api'

function timeAgoLabel(dateString) {
  const minutes = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'Yesterday' : `${days} days ago`
}

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    api.get('/notifications')
      .then((data) => setNotifications(data.notifications))
      .catch(() => setNotifications([]))
  }, [])

  const markAllRead = async () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, isRead: true })),
    )

    try {
      await api.patch('/notifications/read-all')
    } catch {
      // local state already updated optimistically
    }
  }

  const removeNotification = (id) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id),
    )
  }

  const markRead = async (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification,
      ),
    )

    try {
      await api.patch(`/notifications/${id}/read`)
    } catch {
      // local state already updated optimistically
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length

  const getIcon = () => <Bell size={20} />

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
              Student Network
            </p>

            <h1 className="mt-1 text-xl font-bold">
              Notifications
            </h1>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <CheckCircle2 size={17} />
              Mark all as read
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Updates
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            Stay up to date
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            Important updates about mentorship, jobs, sessions and
            your student profile.
          </p>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : 'All notifications are read'}
          </p>
        </div>

        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => markRead(notification.id)}
              className={`group rounded-2xl border p-5 transition ${
                !notification.isRead
                  ? 'border-indigo-400/20 bg-indigo-400/[0.05]'
                  : 'border-white/[0.08] bg-[#0D1423]'
              }`}
            >
              <div className="flex gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    !notification.isRead
                      ? 'bg-indigo-400/10 text-indigo-300'
                      : 'bg-white/[0.04] text-slate-400'
                  }`}
                >
                  {getIcon()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-indigo-400" />
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {notification.message}
                      </p>

                      <p className="mt-3 text-xs text-slate-600">
                        {timeAgoLabel(notification.createdAt)}
                      </p>
                    </div>

                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        removeNotification(notification.id)
                      }}
                      className="rounded-lg p-2 text-slate-600 opacity-0 transition hover:bg-red-400/10 hover:text-red-300 group-hover:opacity-100"
                      title="Remove notification"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {notifications.length === 0 && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1423] px-6 py-16 text-center">
              <Bell
                size={32}
                className="mx-auto text-slate-600"
              />

              <h3 className="mt-4 text-lg font-semibold">
                No notifications
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                You're all caught up.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default StudentNotifications