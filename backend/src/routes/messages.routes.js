import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { getIo } from '../lib/io.js'

const router = Router()

router.use(authenticate)

function pairIds(a, b) {
  return a < b ? [a, b] : [b, a]
}

function otherParticipant(conversation, userId) {
  return conversation.userAId === userId ? conversation.userB : conversation.userA
}

function participantLabel(user) {
  if (user.student) return `${user.student.firstName} ${user.student.lastName || ''}`.trim()
  if (user.alumni) return `${user.alumni.firstName} ${user.alumni.lastName || ''}`.trim()
  if (user.institution) return user.institution.name
  if (user.recruiter) return user.recruiter.companyName
  return 'Admin'
}

const participantInclude = { student: true, alumni: true, institution: true, recruiter: true, admin: true }

router.get('/conversations', asyncHandler(async (req, res) => {
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ userAId: req.user.sub }, { userBId: req.user.sub }] },
    include: {
      userA: { include: participantInclude },
      userB: { include: participantInclude },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { lastMessageAt: 'desc' },
  })

  const result = conversations.map((conversation) => {
    const other = otherParticipant(conversation, req.user.sub)
    return {
      id: conversation.id,
      otherUserId: other.id,
      otherUserName: participantLabel(other),
      lastMessage: conversation.messages[0]?.content || null,
      lastMessageAt: conversation.lastMessageAt,
    }
  })

  res.json({ conversations: result })
}))

router.post('/conversations', asyncHandler(async (req, res) => {
  const { userId } = req.body
  if (!userId || userId === req.user.sub) {
    return res.status(400).json({ message: 'A valid other userId is required' })
  }

  const [userAId, userBId] = pairIds(req.user.sub, userId)

  const conversation = await prisma.conversation.upsert({
    where: { userAId_userBId: { userAId, userBId } },
    create: { userAId, userBId },
    update: {},
  })

  res.status(201).json({ conversation })
}))

router.get('/conversations/:id', asyncHandler(async (req, res) => {
  const conversation = await prisma.conversation.findUnique({ where: { id: req.params.id } })

  if (!conversation || (conversation.userAId !== req.user.sub && conversation.userBId !== req.user.sub)) {
    return res.status(404).json({ message: 'Conversation not found' })
  }

  const messages = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
  })

  await prisma.message.updateMany({
    where: { conversationId: conversation.id, senderId: { not: req.user.sub }, readAt: null },
    data: { readAt: new Date() },
  })

  res.json({ messages })
}))

router.post('/conversations/:id', asyncHandler(async (req, res) => {
  const { content } = req.body
  if (!content) {
    return res.status(400).json({ message: 'Content is required' })
  }

  const conversation = await prisma.conversation.findUnique({ where: { id: req.params.id } })
  if (!conversation || (conversation.userAId !== req.user.sub && conversation.userBId !== req.user.sub)) {
    return res.status(404).json({ message: 'Conversation not found' })
  }

  const message = await prisma.message.create({
    data: { conversationId: conversation.id, senderId: req.user.sub, content },
  })

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: message.createdAt },
  })

  const recipientId = conversation.userAId === req.user.sub ? conversation.userBId : conversation.userAId

  try {
    getIo().to(`user:${recipientId}`).emit('message', message)
  } catch {
    // socket server unavailable - message is still persisted
  }

  res.status(201).json({ message })
}))

export default router
