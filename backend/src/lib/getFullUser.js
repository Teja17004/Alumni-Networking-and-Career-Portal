import { prisma } from './prisma.js'

export async function getFullUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      student: { include: { institution: true } },
      alumni: { include: { institution: true } },
      institution: true,
      recruiter: true,
      admin: true,
    },
  })

  if (!user) return null

  const { passwordHash, ...safeUser } = user
  return safeUser
}
