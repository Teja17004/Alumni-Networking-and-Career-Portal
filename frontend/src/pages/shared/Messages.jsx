import { useEffect, useRef, useState } from 'react'
import { MessagesSquare, Send } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { getMenuItems, getRoleLabel, getRoleIcon } from '../../components/layout/roleMenus'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'
import { getSocket } from '../../services/socket'

const Messages = () => {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)
  const activeIdRef = useRef(null)

  useEffect(() => {
    activeIdRef.current = activeId
  }, [activeId])

  const loadConversations = async () => {
    try {
      const data = await api.get('/messages/conversations')
      setConversations(data.conversations)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const handleIncoming = (message) => {
      if (message.conversationId === activeIdRef.current) {
        setMessages((current) => [...current, message])
      }
      loadConversations()
    }

    socket.on('message', handleIncoming)
    return () => socket.off('message', handleIncoming)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const openConversation = async (id) => {
    setActiveId(id)
    try {
      const data = await api.get(`/messages/conversations/${id}`)
      setMessages(data.messages)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSend = async (event) => {
    event.preventDefault()
    if (!text.trim() || !activeId) return

    const content = text.trim()
    setText('')

    try {
      const data = await api.post(`/messages/conversations/${activeId}`, { content })
      setMessages((current) => [...current, data.message])
      loadConversations()
    } catch (err) {
      setError(err.message)
    }
  }

  const activeConversation = conversations.find((c) => c.id === activeId)

  return (
    <DashboardLayout
      roleLabel={getRoleLabel(user?.role)}
      roleIcon={getRoleIcon(user?.role)}
      menuItems={getMenuItems(user?.role)}
      activeId="messages"
    >
      <section className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Messages</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Conversations</h1>
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading conversations...</p>
      ) : conversations.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/10 text-center">
          <MessagesSquare size={30} className="text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">No conversations yet</p>
          <p className="mt-1 max-w-sm text-xs leading-5 text-slate-600">
            Messages started from mentorship requests or job applications will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 overflow-hidden rounded-2xl border border-white/[0.08] md:grid-cols-[280px_1fr]">
          <div className="border-r border-white/[0.08] bg-white/[0.02]">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => openConversation(conversation.id)}
                className={`block w-full border-b border-white/[0.05] px-4 py-3.5 text-left transition hover:bg-white/[0.04] ${
                  activeId === conversation.id ? 'bg-white/[0.06]' : ''
                }`}
              >
                <p className="text-sm font-semibold text-white">{conversation.otherUserName}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {conversation.lastMessage || 'No messages yet'}
                </p>
              </button>
            ))}
          </div>

          <div className="flex min-h-[420px] flex-col bg-white/[0.015]">
            {!activeConversation ? (
              <div className="flex flex-1 items-center justify-center text-sm text-slate-600">
                Select a conversation
              </div>
            ) : (
              <>
                <div className="border-b border-white/[0.08] px-5 py-3.5">
                  <p className="text-sm font-semibold text-white">{activeConversation.otherUserName}</p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {messages.map((message) => {
                    const isMine = message.senderId === user?.id
                    return (
                      <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                            isMine ? 'bg-indigo-500 text-white' : 'border border-white/10 bg-white/[0.04] text-slate-200'
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    )
                  })}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSend} className="flex gap-2 border-t border-white/[0.08] px-4 py-3.5">
                  <input
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center rounded-xl bg-indigo-500 px-4 py-2.5 text-white transition hover:bg-indigo-400"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Messages
