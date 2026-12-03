import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

router.patch('/student', authorize('STUDENT'), asyncHandler(async (req, res) => {
  const { lastName, phone, department, field, bio, profileImage, skills } = req.body

  const student = await prisma.student.update({
    where: { userId: req.user.sub },
    data: { lastName, phone, department, field, bio, profileImage, skills },
  })

  res.json({ student })
}))

router.patch('/alumni', authorize('ALUMNI'), asyncHandler(async (req, res) => {
  const { lastName, phone, department, field, company, jobTitle, location, bio, profileImage, skills } = req.body

  const alumni = await prisma.alumni.update({
    where: { userId: req.user.sub },
    data: { lastName, phone, department, field, company, jobTitle, location, bio, profileImage, skills },
  })

  res.json({ alumni })
}))

router.patch('/recruiter', authorize('RECRUITER'), asyncHandler(async (req, res) => {
  const { phone, companyWebsite, companyLogo, description } = req.body

  const recruiter = await prisma.recruiter.update({
    where: { userId: req.user.sub },
    data: { phone, companyWebsite, companyLogo, description },
  })

  res.json({ recruiter })
}))

router.patch('/institution', authorize('INSTITUTION'), asyncHandler(async (req, res) => {
  const { phone, address } = req.body

  const institution = await prisma.institution.update({
    where: { userId: req.user.sub },
    data: { phone, address },
  })

  res.json({ institution })
}))

router.get('/alumni', asyncHandler(async (req, res) => {
  const { department, field, company, search } = req.query

  const alumni = await prisma.alumni.findMany({
    where: {
      approvalStatus: 'APPROVED',
      department: department || undefined,
      field: field || undefined,
      company: company ? { contains: company, mode: 'insensitive' } : undefined,
      OR: search
        ? [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { company: { contains: search, mode: 'insensitive' } },
          ]
        : undefined,
    },
    include: { institution: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  res.json({ alumni })
}))

router.get('/alumni/:id', asyncHandler(async (req, res) => {
  const alumni = await prisma.alumni.findUnique({
    where: { id: req.params.id },
    include: { institution: { select: { name: true } } },
  })

  if (!alumni || alumni.approvalStatus !== 'APPROVED') {
    return res.status(404).json({ message: 'Alumni not found' })
  }

  res.json({ alumni })
}))

export default router
