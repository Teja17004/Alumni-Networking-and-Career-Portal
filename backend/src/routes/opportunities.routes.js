import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

router.get('/', asyncHandler(async (req, res) => {
  const { type, department, field } = req.query

  const opportunities = await prisma.opportunity.findMany({
    where: {
      status: 'ACTIVE',
      type: type || undefined,
      department: department || undefined,
      field: field || undefined,
    },
    include: {
      alumni: { select: { firstName: true, lastName: true, company: true } },
      recruiter: { select: { companyName: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ opportunities })
}))

router.post('/', authorize('ALUMNI', 'RECRUITER'), asyncHandler(async (req, res) => {
  const { title, description, type, companyName, location, department, field, applicationUrl, expiresAt } = req.body

  if (!title || !description || !type) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  let alumniId = null
  let recruiterId = null

  if (req.user.role === 'ALUMNI') {
    const alumni = await prisma.alumni.findUnique({ where: { userId: req.user.sub } })
    alumniId = alumni.id
  } else {
    const recruiter = await prisma.recruiter.findUnique({ where: { userId: req.user.sub } })
    recruiterId = recruiter.id
  }

  const opportunity = await prisma.opportunity.create({
    data: {
      title,
      description,
      type,
      companyName,
      location,
      department,
      field,
      applicationUrl,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      alumniId,
      recruiterId,
    },
  })

  res.status(201).json({ opportunity })
}))

router.patch('/:id', authorize('ALUMNI', 'RECRUITER'), asyncHandler(async (req, res) => {
  const opportunity = await prisma.opportunity.findUnique({ where: { id: req.params.id } })
  if (!opportunity) {
    return res.status(404).json({ message: 'Opportunity not found' })
  }

  const isOwner = req.user.role === 'ALUMNI'
    ? (await prisma.alumni.findUnique({ where: { userId: req.user.sub } }))?.id === opportunity.alumniId
    : (await prisma.recruiter.findUnique({ where: { userId: req.user.sub } }))?.id === opportunity.recruiterId

  if (!isOwner) {
    return res.status(403).json({ message: 'You do not own this opportunity' })
  }

  const { status } = req.body
  const updated = await prisma.opportunity.update({
    where: { id: req.params.id },
    data: { status: status || undefined },
  })

  res.json({ opportunity: updated })
}))

export default router
