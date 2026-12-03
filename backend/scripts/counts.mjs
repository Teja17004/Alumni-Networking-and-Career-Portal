import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.ts'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const counts = {
  users: await prisma.user.count(),
  institutions: await prisma.institution.count(),
  institutionsApproved: await prisma.institution.count({ where: { approvalStatus: 'APPROVED' } }),
  institutionsPending: await prisma.institution.count({ where: { approvalStatus: 'PENDING' } }),
  students: await prisma.student.count(),
  studentsApproved: await prisma.student.count({ where: { approvalStatus: 'APPROVED' } }),
  studentsPending: await prisma.student.count({ where: { approvalStatus: 'PENDING' } }),
  alumni: await prisma.alumni.count(),
  alumniApproved: await prisma.alumni.count({ where: { approvalStatus: 'APPROVED' } }),
  alumniPending: await prisma.alumni.count({ where: { approvalStatus: 'PENDING' } }),
  recruiters: await prisma.recruiter.count(),
  recruitersApproved: await prisma.recruiter.count({ where: { approvalStatus: 'APPROVED' } }),
  jobs: await prisma.job.count(),
  jobApplications: await prisma.jobApplication.count(),
  mentorshipSessions: await prisma.mentorshipSession.count(),
  opportunities: await prisma.opportunity.count(),
  forumPosts: await prisma.forumPost.count(),
  forumComments: await prisma.forumComment.count(),
  events: await prisma.event.count(),
  eventRegistrations: await prisma.eventRegistration.count(),
  conversations: await prisma.conversation.count(),
  messages: await prisma.message.count(),
  notifications: await prisma.notification.count(),
}

console.log(JSON.stringify(counts, null, 2))
await prisma.$disconnect()
