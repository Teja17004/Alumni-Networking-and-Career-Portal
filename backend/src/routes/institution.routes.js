import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notify } from '../lib/notify.js'

const router = Router()

router.use(authenticate, authorize('INSTITUTION'))

async function ownInstitutionId(userId) {
  const institution = await prisma.institution.findUnique({ where: { userId } })
  return institution.id
}

router.get('/students', asyncHandler(async (req, res) => {
  const institutionId = await ownInstitutionId(req.user.sub)
  const { status } = req.query

  const students = await prisma.student.findMany({
    where: { institutionId, approvalStatus: status || undefined },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ students })
}))

router.get('/alumni', asyncHandler(async (req, res) => {
  const institutionId = await ownInstitutionId(req.user.sub)
  const { status } = req.query

  const alumni = await prisma.alumni.findMany({
    where: { institutionId, approvalStatus: status || undefined },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ alumni })
}))

router.patch('/students/:id/approval', asyncHandler(async (req, res) => {
  const institutionId = await ownInstitutionId(req.user.sub)
  const { status } = req.body

  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: 'status must be APPROVED or REJECTED' })
  }

  const student = await prisma.student.findUnique({ where: { id: req.params.id } })
  if (!student || student.institutionId !== institutionId) {
    return res.status(404).json({ message: 'Student not found' })
  }

  const updated = await prisma.student.update({
    where: { id: req.params.id },
    data: { approvalStatus: status },
  })

  await notify(
    updated.userId,
    status === 'APPROVED' ? 'Registration approved' : 'Registration rejected',
    status === 'APPROVED'
      ? 'Your institution has approved your registration. You can now log in.'
      : 'Your registration was rejected by your institution.',
  )

  res.json({ student: updated })
}))

router.patch('/alumni/:id/approval', asyncHandler(async (req, res) => {
  const institutionId = await ownInstitutionId(req.user.sub)
  const { status } = req.body

  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: 'status must be APPROVED or REJECTED' })
  }

  const alumni = await prisma.alumni.findUnique({ where: { id: req.params.id } })
  if (!alumni || alumni.institutionId !== institutionId) {
    return res.status(404).json({ message: 'Alumni not found' })
  }

  const updated = await prisma.alumni.update({
    where: { id: req.params.id },
    data: { approvalStatus: status },
  })

  await notify(
    updated.userId,
    status === 'APPROVED' ? 'Registration approved' : 'Registration rejected',
    status === 'APPROVED'
      ? 'Your institution has approved your registration. You can now log in.'
      : 'Your registration was rejected by your institution.',
  )

  res.json({ alumni: updated })
}))

router.get('/stats', asyncHandler(async (req, res) => {
  const institutionId = await ownInstitutionId(req.user.sub)

  const studentCount = await prisma.student.count({ where: { institutionId, approvalStatus: 'APPROVED' } })
  const alumniCount = await prisma.alumni.count({ where: { institutionId, approvalStatus: 'APPROVED' } })
  const pendingStudents = await prisma.student.count({ where: { institutionId, approvalStatus: 'PENDING' } })
  const pendingAlumni = await prisma.alumni.count({ where: { institutionId, approvalStatus: 'PENDING' } })

  res.json({ studentCount, alumniCount, pendingStudents, pendingAlumni })
}))

export default router
