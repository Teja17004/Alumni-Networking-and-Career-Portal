import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

function authorName(user) {
  if (user.student) return `${user.student.firstName} ${user.student.lastName || ''}`.trim()
  if (user.alumni) return `${user.alumni.firstName} ${user.alumni.lastName || ''}`.trim()
  if (user.institution) return user.institution.name
  if (user.recruiter) return user.recruiter.companyName
  return 'Admin'
}

const authorInclude = {
  author: {
    include: { student: true, alumni: true, institution: true, recruiter: true },
  },
}

function serializePost(post) {
  return {
    id: post.id,
    title: post.title,
    content: post.content,
    category: post.category,
    createdAt: post.createdAt,
    authorId: post.authorId,
    authorRole: post.author.role,
    authorName: authorName(post.author),
    commentCount: post._count?.comments,
  }
}

router.get('/posts', asyncHandler(async (req, res) => {
  const { category } = req.query

  const posts = await prisma.forumPost.findMany({
    where: { category: category || undefined },
    include: { ...authorInclude, _count: { select: { comments: true } } },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ posts: posts.map(serializePost) })
}))

router.get('/posts/:id', asyncHandler(async (req, res) => {
  const post = await prisma.forumPost.findUnique({
    where: { id: req.params.id },
    include: {
      ...authorInclude,
      comments: { include: authorInclude, orderBy: { createdAt: 'asc' } },
    },
  })

  if (!post) return res.status(404).json({ message: 'Post not found' })

  res.json({
    post: {
      ...serializePost(post),
      comments: post.comments.map((comment) => ({
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt,
        authorId: comment.authorId,
        authorName: authorName(comment.author),
      })),
    },
  })
}))

router.post('/posts', asyncHandler(async (req, res) => {
  const { title, content, category } = req.body

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' })
  }

  const post = await prisma.forumPost.create({
    data: { authorId: req.user.sub, title, content, category },
    include: { ...authorInclude, _count: { select: { comments: true } } },
  })

  res.status(201).json({ post: serializePost(post) })
}))

router.post('/posts/:id/comments', asyncHandler(async (req, res) => {
  const { content } = req.body

  if (!content) {
    return res.status(400).json({ message: 'Content is required' })
  }

  const post = await prisma.forumPost.findUnique({ where: { id: req.params.id } })
  if (!post) return res.status(404).json({ message: 'Post not found' })

  const comment = await prisma.forumComment.create({
    data: { postId: post.id, authorId: req.user.sub, content },
    include: authorInclude,
  })

  res.status(201).json({
    comment: {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      authorId: comment.authorId,
      authorName: authorName(comment.author),
    },
  })
}))

router.delete('/posts/:id', asyncHandler(async (req, res) => {
  const post = await prisma.forumPost.findUnique({ where: { id: req.params.id } })
  if (!post) return res.status(404).json({ message: 'Post not found' })

  if (post.authorId !== req.user.sub && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'You cannot delete this post' })
  }

  await prisma.forumPost.delete({ where: { id: req.params.id } })
  res.status(204).end()
}))

export default router
