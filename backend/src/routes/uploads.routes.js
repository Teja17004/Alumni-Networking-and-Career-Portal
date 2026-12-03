import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { authenticate } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { uploadResume } from '../middleware/upload.js'
import { asyncHandler } from '../lib/asyncHandler.js'

const router = Router()

router.use(authenticate)

router.post('/resume', authorize('STUDENT'), uploadResume.single('resume'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'A PDF or Word resume file is required' })
  }

  const resumeUrl = `/uploads/resumes/${req.file.filename}`

  const student = await prisma.student.update({
    where: { userId: req.user.sub },
    data: { resumeUrl },
  })

  res.status(201).json({ resumeUrl, student })
}))

export default router
