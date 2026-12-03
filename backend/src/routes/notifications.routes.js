import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

router.get('/', asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.sub },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  res.json({ notifications })
}))

router.patch('/:id/read', asyncHandler(async (req, res) => {
  const notification = await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.user.sub },
    data: { isRead: true },
  })

  if (notification.count === 0) {
    return res.status(404).json({ message: 'Notification not found' })
  }

  res.status(204).end()
}))

router.patch('/read-all', asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.sub, isRead: false },
    data: { isRead: true },
  })

  res.status(204).end()
}))

export default router
