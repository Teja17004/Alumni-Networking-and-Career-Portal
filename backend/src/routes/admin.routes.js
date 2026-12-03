import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notify } from '../lib/notify.js'

const router = Router()

router.use(authenticate, authorize('ADMIN'))

router.get('/institutions', asyncHandler(async (req, res) => {
  const { status } = req.query
  const institutions = await prisma.institution.findMany({
    where: { approvalStatus: status || undefined },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ institutions })
}))

router.patch('/institutions/:id/approval', asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: 'status must be APPROVED or REJECTED' })
  }

  const institution = await prisma.institution.update({
    where: { id: req.params.id },
    data: { approvalStatus: status },
  })

  await notify(
    institution.userId,
    status === 'APPROVED' ? 'Institution approved' : 'Institution rejected',
    status === 'APPROVED'
      ? 'Your institution has been approved. You can now log in and manage your students and alumni.'
      : 'Your institution registration was rejected.',
  )

  res.json({ institution })
}))

router.get('/recruiters', asyncHandler(async (req, res) => {
  const { status } = req.query
  const recruiters = await prisma.recruiter.findMany({
    where: { approvalStatus: status || undefined },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ recruiters })
}))

router.patch('/recruiters/:id/approval', asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ message: 'status must be APPROVED or REJECTED' })
  }

  const recruiter = await prisma.recruiter.update({
    where: { id: req.params.id },
    data: { approvalStatus: status },
  })

  await notify(
    recruiter.userId,
    status === 'APPROVED' ? 'Recruiter account approved' : 'Recruiter account rejected',
    status === 'APPROVED'
      ? 'Your recruiter account has been approved. You can now post jobs.'
      : 'Your recruiter registration was rejected.',
  )

  res.json({ recruiter })
}))

router.get('/stats', asyncHandler(async (req, res) => {
  const institutions = await prisma.institution.count({ where: { approvalStatus: 'APPROVED' } })
  const students = await prisma.student.count({ where: { approvalStatus: 'APPROVED' } })
  const alumni = await prisma.alumni.count({ where: { approvalStatus: 'APPROVED' } })
  const recruiters = await prisma.recruiter.count({ where: { approvalStatus: 'APPROVED' } })
  const jobs = await prisma.job.count()
  const applications = await prisma.jobApplication.count()
  const selectedApplications = await prisma.jobApplication.count({ where: { status: 'SELECTED' } })
  const mentorships = await prisma.mentorshipSession.count()
  const events = await prisma.event.count()
  const forumPosts = await prisma.forumPost.count()

  const pending = [
    await prisma.institution.count({ where: { approvalStatus: 'PENDING' } }),
    await prisma.recruiter.count({ where: { approvalStatus: 'PENDING' } }),
  ]

  res.json({
    institutions,
    students,
    alumni,
    recruiters,
    jobs,
    applications,
    selectedApplications,
    mentorships,
    events,
    forumPosts,
    pendingInstitutions: pending[0],
    pendingRecruiters: pending[1],
  })
}))

export default router
