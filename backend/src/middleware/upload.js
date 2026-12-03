import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'

const uploadDir = path.resolve('uploads/resumes')
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${req.user.sub}-${Date.now()}${ext}`)
  },
})

function fileFilter(req, file, cb) {
  const allowed = ['.pdf', '.doc', '.docx']
  const ext = path.extname(file.originalname).toLowerCase()
  cb(null, allowed.includes(ext))
}

export const uploadResume = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
})
