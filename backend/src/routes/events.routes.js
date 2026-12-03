import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

router.get('/', asyncHandler(async (req, res) => {
  const { type } = req.query

  const events = await prisma.event.findMany({
    where: { type: type || undefined },
    include: { _count: { select: { registrations: true } } },
    orderBy: { startsAt: 'asc' },
  })

  const registrations = await prisma.eventRegistration.findMany({
    where: { userId: req.user.sub },
    select: { eventId: true },
  })
  const registeredIds = new Set(registrations.map((r) => r.eventId))

  res.json({
    events: events.map((event) => ({
      ...event,
      registrationCount: event._count.registrations,
      isRegistered: registeredIds.has(event.id),
    })),
  })
}))

router.get('/mine/organized', authorize('INSTITUTION', 'ALUMNI', 'ADMIN'), asyncHandler(async (req, res) => {
  const events = await prisma.event.findMany({
    where: { organizerId: req.user.sub },
    include: { _count: { select: { registrations: true } } },
    orderBy: { startsAt: 'desc' },
  })

  res.json({ events })
}))

router.get('/mine/registered', asyncHandler(async (req, res) => {
  const registrations = await prisma.eventRegistration.findMany({
    where: { userId: req.user.sub },
    include: { event: true },
    orderBy: { registeredAt: 'desc' },
  })

  res.json({ registrations })
}))

router.post('/', authorize('INSTITUTION', 'ALUMNI', 'ADMIN'), asyncHandler(async (req, res) => {
  const { title, description, type, mode, location, meetingLink, startsAt, endsAt, capacity } = req.body

  if (!title || !description || !startsAt) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const event = await prisma.event.create({
    data: {
      organizerId: req.user.sub,
      title,
      description,
      type,
      mode,
      location,
      meetingLink,
      startsAt: new Date(startsAt),
      endsAt: endsAt ? new Date(endsAt) : null,
      capacity: capacity ? Number(capacity) : null,
    },
  })

  res.status(201).json({ event })
}))

router.post('/:id/register', asyncHandler(async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: { _count: { select: { registrations: true } } },
  })

  if (!event) return res.status(404).json({ message: 'Event not found' })

  if (event.capacity && event._count.registrations >= event.capacity) {
    return res.status(409).json({ message: 'Event is full' })
  }

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_userId: { eventId: event.id, userId: req.user.sub } },
  })
  if (existing) {
    return res.status(409).json({ message: 'Already registered' })
  }

  const registration = await prisma.eventRegistration.create({
    data: { eventId: event.id, userId: req.user.sub },
  })

  res.status(201).json({ registration })
}))

router.delete('/:id/register', asyncHandler(async (req, res) => {
  await prisma.eventRegistration.deleteMany({
    where: { eventId: req.params.id, userId: req.user.sub },
  })

  res.status(204).end()
}))

export default router
