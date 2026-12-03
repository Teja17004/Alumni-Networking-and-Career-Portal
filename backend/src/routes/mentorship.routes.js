import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notify } from '../lib/notify.js'

const router = Router()

router.use(authenticate)

router.post('/requests', authorize('STUDENT'), asyncHandler(async (req, res) => {
  const { alumniId, topic, message, slot1, slot2, slot3 } = req.body

  if (!alumniId) {
    return res.status(400).json({ message: 'alumniId is required' })
  }

  const student = await prisma.student.findUnique({ where: { userId: req.user.sub } })
  const alumni = await prisma.alumni.findUnique({ where: { id: alumniId } })

  if (!alumni || alumni.approvalStatus !== 'APPROVED') {
    return res.status(404).json({ message: 'Alumni not found' })
  }

  const session = await prisma.mentorshipSession.create({
    data: {
      studentId: student.id,
      alumniId,
      topic,
      message,
      slot1: slot1 ? new Date(slot1) : null,
      slot2: slot2 ? new Date(slot2) : null,
      slot3: slot3 ? new Date(slot3) : null,
    },
  })

  await notify(alumni.userId, 'New mentorship request', `${student.firstName} requested mentorship${topic ? ` on ${topic}` : ''}.`)

  res.status(201).json({ session })
}))

router.get('/requests', asyncHandler(async (req, res) => {
  if (req.user.role === 'STUDENT') {
    const student = await prisma.student.findUnique({ where: { userId: req.user.sub } })
    const sessions = await prisma.mentorshipSession.findMany({
      where: { studentId: student.id },
      include: { alumni: true },
      orderBy: { createdAt: 'desc' },
    })
    return res.json({ sessions })
  }

  if (req.user.role === 'ALUMNI') {
    const alumni = await prisma.alumni.findUnique({ where: { userId: req.user.sub } })
    const sessions = await prisma.mentorshipSession.findMany({
      where: { alumniId: alumni.id },
      include: { student: true },
      orderBy: { createdAt: 'desc' },
    })
    return res.json({ sessions })
  }

  res.status(403).json({ message: 'Not allowed for this role' })
}))

router.patch('/requests/:id', authorize('ALUMNI'), asyncHandler(async (req, res) => {
  const { status, selectedSlot } = req.body
  const alumni = await prisma.alumni.findUnique({ where: { userId: req.user.sub } })

  const session = await prisma.mentorshipSession.findUnique({
    where: { id: req.params.id },
    include: { student: true },
  })

  if (!session || session.alumniId !== alumni.id) {
    return res.status(404).json({ message: 'Mentorship request not found' })
  }

  const updated = await prisma.mentorshipSession.update({
    where: { id: req.params.id },
    data: {
      status: status || undefined,
      selectedSlot: selectedSlot ? new Date(selectedSlot) : undefined,
    },
  })

  if (status) {
    await notify(
      session.student.userId,
      'Mentorship request update',
      `Your mentorship request is now ${status.toLowerCase()}.`,
    )
  }

  res.json({ session: updated })
}))

export default router
