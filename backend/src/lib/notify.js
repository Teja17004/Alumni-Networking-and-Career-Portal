import { prisma } from './prisma.js'
import { getIo } from './io.js'

export async function notify(userId, title, message) {
  const notification = await prisma.notification.create({
    data: { userId, title, message },
  })

  try {
    getIo().to(`user:${userId}`).emit('notification', notification)
  } catch {
    // socket server not ready yet (e.g. during seeding) - notification still saved
  }

  return notification
}
