import { useEffect, useState } from 'react'
import { MessageSquare, Plus, Send, Trash2, X } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { getMenuItems, getRoleLabel, getRoleIcon } from '../../components/layout/roleMenus'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'

const CATEGORIES = ['Career Advice', 'Interview Experience', 'General Discussion', 'Resources']

const Forum = () => {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [activePost, setActivePost] = useState(null)
  const [commentText, setCommentText] = useState('')

  const [showCreate, setShowCreate] = useState(false)
  const [newPost, setNewPost] = useState({ title: '', content: '', category: CATEGORIES[0] })
  const [submitting, setSubmitting] = useState(false)

  const loadPosts = async () => {
    try {
      const data = await api.get('/forum/posts')
      setPosts(data.posts)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const openPost = async (id) => {
    try {
      const data = await api.get(`/forum/posts/${id}`)
      setActivePost(data.post)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCreatePost = async (event) => {
    event.preventDefault()
    if (!newPost.title.trim() || !newPost.content.trim()) return

    setSubmitting(true)
    try {
      await api.post('/forum/posts', newPost)
      setNewPost({ title: '', content: '', category: CATEGORIES[0] })
      setShowCreate(false)
      await loadPosts()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddComment = async (event) => {
    event.preventDefault()
    if (!commentText.trim() || !activePost) return

    try {
      await api.post(`/forum/posts/${activePost.id}/comments`, { content: commentText })
      setCommentText('')
      await openPost(activePost.id)
      await loadPosts()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/forum/posts/${id}`)
      setActivePost(null)
      await loadPosts()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <DashboardLayout
      roleLabel={getRoleLabel(user?.role)}
      roleIcon={getRoleIcon(user?.role)}
      menuItems={getMenuItems(user?.role)}
      activeId="forum"
    >
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Discussion Forum
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Community discussions</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Ask questions, share experiences, and connect with students and alumni across the network.
          </p>
        </div>

        <button
          onClick={() => setShowCreate((current) => !current)}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          <Plus size={17} />
          New post
        </button>
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreatePost}
          className="mb-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6"
        >
          <h2 className="font-semibold">Start a new discussion</h2>

          <div className="mt-4 space-y-4">
            <input
              value={newPost.title}
              onChange={(event) => setNewPost((current) => ({ ...current, title: event.target.value }))}
              placeholder="Title"
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
            />

            <textarea
              value={newPost.content}
              onChange={(event) => setNewPost((current) => ({ ...current, content: event.target.value }))}
              placeholder="What's on your mind?"
              rows={4}
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
            />

            <select
              value={newPost.category}
              onChange={(event) => setNewPost((current) => ({ ...current, category: event.target.value }))}
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400/60"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading discussions...</p>
      ) : posts.length === 0 ? (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/10 text-center">
          <MessageSquare size={30} className="text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">No discussions yet</p>
          <p className="mt-1 max-w-sm text-xs leading-5 text-slate-600">Be the first to start a conversation.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <button
              key={post.id}
              onClick={() => openPost(post.id)}
              className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 text-left transition hover:bg-white/[0.045]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{post.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{post.content}</p>
                </div>
                {post.category && (
                  <span className="shrink-0 rounded-full bg-indigo-400/10 px-2.5 py-1 text-[10px] font-medium text-indigo-300">
                    {post.category}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span>{post.authorName}</span>
                <span>&middot;</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                <span>&middot;</span>
                <span>{post.commentCount} comments</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setActivePost(null)}>
          <div
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0B1120] p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">{activePost.title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {activePost.authorName} &middot; {new Date(activePost.createdAt).toLocaleString()}
                </p>
              </div>
              <button onClick={() => setActivePost(null)} className="text-slate-500 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{activePost.content}</p>

            {(activePost.authorId === user?.id || user?.role === 'ADMIN') && (
              <button
                onClick={() => handleDeletePost(activePost.id)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-400/[0.14]"
              >
                <Trash2 size={14} />
                Delete post
              </button>
            )}

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="mb-3 text-sm font-semibold text-white">
                {activePost.comments?.length || 0} comments
              </p>

              <div className="space-y-3">
                {activePost.comments?.map((comment) => (
                  <div key={comment.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                    <p className="text-xs font-medium text-indigo-300">{comment.authorName}</p>
                    <p className="mt-1 text-sm text-slate-300">{comment.content}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
                <input
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/60"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center rounded-xl bg-indigo-500 px-4 py-2.5 text-white transition hover:bg-indigo-400"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Forum
