import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { notify } from '../lib/notify.js'

const router = Router()

router.use(authenticate)

router.get('/', asyncHandler(async (req, res) => {
  const { department, field, search } = req.query

  const jobs = await prisma.job.findMany({
    where: {
      isActive: true,
      department: department || undefined,
      field: field || undefined,
      OR: search
        ? [
            { title: { contains: search, mode: 'insensitive' } },
            { companyName: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    },
    include: { recruiter: { select: { companyName: true, companyLogo: true } } },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ jobs })
}))

router.get('/mine', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })

  const jobs = await prisma.job.findMany({
    where: { recruiterId: recruiter.id },
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ jobs })
}))

router.get('/applications/mine', authorize('STUDENT'), asyncHandler(async (req, res) => {
  const student = await prisma.student.findUnique({ where: { userId: req.user.sub } })

  const applications = await prisma.jobApplication.findMany({
    where: { studentId: student.id },
    include: { job: { include: { recruiter: { select: { companyName: true } } } } },
    orderBy: { appliedAt: 'desc' },
  })

  res.json({ applications })
}))

router.get('/:id', asyncHandler(async (req, res) => {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: { recruiter: { select: { companyName: true, companyLogo: true, companyWebsite: true } } },
  })

  if (!job) return res.status(404).json({ message: 'Job not found' })
  res.json({ job })
}))

router.post('/', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const {
    title, description, location, employmentType, experience, salary,
    department, field, skills, applicationDeadline,
  } = req.body

  if (!title || !description || !department) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })

  const job = await prisma.job.create({
    data: {
      recruiterId: recruiter.id,
      title,
      description,
      companyName: recruiter.companyName,
      location,
      employmentType,
      experience,
      salary,
      department,
      field,
      skills: skills || [],
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
    },
  })

  res.status(201).json({ job })
}))

router.patch('/:id', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })
  const job = await prisma.job.findUnique({ where: { id: req.params.id } })

  if (!job || job.recruiterId !== recruiter.id) {
    return res.status(404).json({ message: 'Job not found' })
  }

  const { isActive, ...rest } = req.body
  const updated = await prisma.job.update({
    where: { id: req.params.id },
    data: { ...rest, isActive },
  })

  res.json({ job: updated })
}))

router.post('/:id/apply', authorize('STUDENT'), asyncHandler(async (req, res) => {
  const { coverLetter } = req.body
  const student = await prisma.student.findUnique({ where: { userId: req.user.sub } })
  const job = await prisma.job.findUnique({ where: { id: req.params.id }, include: { recruiter: true } })

  if (!job || !job.isActive) {
    return res.status(404).json({ message: 'Job not found or no longer active' })
  }

  const existing = await prisma.jobApplication.findUnique({
    where: { jobId_studentId: { jobId: job.id, studentId: student.id } },
  })
  if (existing) {
    return res.status(409).json({ message: 'You already applied to this job' })
  }

  const application = await prisma.jobApplication.create({
    data: {
      jobId: job.id,
      studentId: student.id,
      resumeUrl: student.resumeUrl,
      coverLetter,
    },
  })

  await notify(job.recruiter.userId, 'New job application', `${student.firstName} applied for ${job.title}.`)

  res.status(201).json({ application })
}))

router.get('/:id/applications', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })
  const job = await prisma.job.findUnique({ where: { id: req.params.id } })

  if (!job || job.recruiterId !== recruiter.id) {
    return res.status(404).json({ message: 'Job not found' })
  }

  const applications = await prisma.jobApplication.findMany({
    where: { jobId: job.id },
    include: { student: true },
    orderBy: { appliedAt: 'desc' },
  })

  res.json({ applications })
}))

router.patch('/applications/:id', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const { status } = req.body
  const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })

  const application = await prisma.jobApplication.findUnique({
    where: { id: req.params.id },
    include: { job: true, student: true },
  })

  if (!application || application.job.recruiterId !== recruiter.id) {
    return res.status(404).json({ message: 'Application not found' })
  }

  const updated = await prisma.jobApplication.update({
    where: { id: req.params.id },
    data: { status },
  })

  await notify(
    application.student.userId,
    'Application status updated',
    `Your application for ${application.job.title} is now ${status}.`,
  )

  res.json({ application: updated })
}))

export default router
