import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.ts'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const users = await prisma.user.findMany({
  include: { student: { include: { institution: true } }, alumni: { include: { institution: true } }, institution: true, recruiter: true, admin: true },
  orderBy: [{ role: 'asc' }, { email: 'asc' }],
})

const rows = users.map((u) => {
  const profile = u.student || u.alumni || u.institution || u.recruiter
  const name = u.student ? `${u.student.firstName} ${u.student.lastName || ''}`.trim()
    : u.alumni ? `${u.alumni.firstName} ${u.alumni.lastName || ''}`.trim()
    : u.institution ? u.institution.name
    : u.recruiter ? u.recruiter.companyName
    : 'Platform Admin'
  const institution = u.student?.institution?.name || u.alumni?.institution?.name || ''
  return {
    role: u.role,
    email: u.email,
    name,
    status: profile?.approvalStatus || 'N/A',
    institution,
  }
})

console.log(JSON.stringify(rows, null, 2))
await prisma.$disconnect()
