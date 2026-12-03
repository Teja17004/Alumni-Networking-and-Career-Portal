import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { signToken } from '../lib/jwt.js'
import { getFullUser } from '../lib/getFullUser.js'
import { authenticate } from '../middleware/authenticate.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

async function emailTaken(email) {
  const existing = await prisma.user.findUnique({ where: { email } })
  return Boolean(existing)
}

router.get('/institutions', asyncHandler(async (req, res) => {
  const institutions = await prisma.institution.findMany({
    where: { approvalStatus: 'APPROVED' },
    select: { id: true, name: true, institutionCode: true },
    orderBy: { name: 'asc' },
  })

  res.json({ institutions })
}))

router.post('/register/institution', asyncHandler(async (req, res) => {
  const { email, password, name, institutionCode, phone, address } = req.body

  if (!email || !password || !name || !institutionCode) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  if (await emailTaken(email)) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const codeTaken = await prisma.institution.findUnique({ where: { institutionCode } })
  if (codeTaken) {
    return res.status(409).json({ message: 'Institution code already in use' })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'INSTITUTION',
      institution: { create: { name, institutionCode, email, phone, address } },
    },
  })

  res.status(201).json({ message: 'Registration submitted, pending admin approval', userId: user.id })
}))

router.post('/register/student', asyncHandler(async (req, res) => {
  const {
    email, password, institutionCode, firstName, lastName,
    collegeEmail, department, field, passingYear, rollNumber,
  } = req.body

  if (!email || !password || !institutionCode || !firstName || !collegeEmail || !department) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const institution = await prisma.institution.findUnique({ where: { institutionCode } })
  if (!institution) {
    return res.status(404).json({ message: 'Institution code not found' })
  }

  if (await emailTaken(email)) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'STUDENT',
      student: {
        create: {
          institutionId: institution.id,
          firstName,
          lastName,
          collegeEmail,
          department,
          field,
          passingYear: passingYear ? Number(passingYear) : null,
          rollNumber,
        },
      },
    },
  })

  res.status(201).json({ message: 'Registration submitted, pending institution approval', userId: user.id })
}))

router.post('/register/alumni', asyncHandler(async (req, res) => {
  const {
    email, password, institutionCode, firstName, lastName, personalEmail,
    passingYear, department, field, company, jobTitle, location,
  } = req.body

  if (!email || !password || !institutionCode || !firstName || !personalEmail
    || !passingYear || !department || !field || !company) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const institution = await prisma.institution.findUnique({ where: { institutionCode } })
  if (!institution) {
    return res.status(404).json({ message: 'Institution code not found' })
  }

  if (await emailTaken(email)) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'ALUMNI',
      alumni: {
        create: {
          institutionId: institution.id,
          firstName,
          lastName,
          personalEmail,
          passingYear: Number(passingYear),
          department,
          field,
          company,
          jobTitle,
          location,
        },
      },
    },
  })

  res.status(201).json({ message: 'Registration submitted, pending institution approval', userId: user.id })
}))

router.post('/register/recruiter', asyncHandler(async (req, res) => {
  const { email, password, companyName, companyEmail, phone, companyWebsite, description } = req.body

  if (!email || !password || !companyName || !companyEmail) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  if (await emailTaken(email)) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'RECRUITER',
      recruiter: { create: { companyName, companyEmail, phone, companyWebsite, description } },
    },
  })

  res.status(201).json({ message: 'Registration submitted, pending admin approval', userId: user.id })
}))

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { student: true, alumni: true, institution: true, recruiter: true, admin: true },
  })

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  if (!user.isActive) {
    return res.status(403).json({ message: 'This account has been deactivated' })
  }

  const profile = user.student || user.alumni || user.institution || user.recruiter
  if (profile && 'approvalStatus' in profile) {
    if (profile.approvalStatus === 'PENDING') {
      return res.status(403).json({ code: 'PENDING_APPROVAL', message: 'Your account is pending approval' })
    }
    if (profile.approvalStatus === 'REJECTED') {
      return res.status(403).json({ code: 'REJECTED', message: 'Your registration was rejected' })
    }
  }

  const token = signToken(user)
  const fullUser = await getFullUser(user.id)

  res.json({ token, user: fullUser })
}))

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await getFullUser(req.user.sub)
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }
  res.json({ user })
}))

export default router
