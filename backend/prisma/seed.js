import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { faker } from '@faker-js/faker'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.ts'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Business Administration',
]

const FIELDS = [
  'Web Development',
  'Data Science',
  'Cloud Computing',
  'Cybersecurity',
  'AI & Machine Learning',
  'Embedded Systems',
  'Digital Marketing',
  'Finance',
]

const COMPANIES = [
  'NexaTech Solutions', 'BrightPath Software', 'Quantum Grid Systems', 'Skyline Analytics',
  'Vertex Cloud Labs', 'Pinnacle Systems', 'Northwind Technologies', 'CoreLogic Innovations',
  'BlueWave Digital', 'Apex Dynamics',
]

const SKILLS = ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker', 'Java', 'Figma', 'Excel']

function hash(password) {
  return bcrypt.hashSync(password, 10)
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickSkills() {
  return faker.helpers.arrayElements(SKILLS, { min: 2, max: 5 })
}

async function wipeDatabase() {
  await prisma.message.deleteMany()
  await prisma.conversation.deleteMany()
  await prisma.eventRegistration.deleteMany()
  await prisma.event.deleteMany()
  await prisma.forumComment.deleteMany()
  await prisma.forumPost.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.jobApplication.deleteMany()
  await prisma.job.deleteMany()
  await prisma.opportunity.deleteMany()
  await prisma.mentorshipSession.deleteMany()
  await prisma.student.deleteMany()
  await prisma.alumni.deleteMany()
  await prisma.recruiter.deleteMany()
  await prisma.institution.deleteMany()
  await prisma.admin.deleteMany()
  await prisma.user.deleteMany()
}

async function createAdmin() {
  const user = await prisma.user.create({
    data: {
      email: 'admin@ancp.com',
      passwordHash: hash('Admin@123'),
      role: 'ADMIN',
      admin: { create: {} },
    },
  })
  return user
}

async function createInstitution({ email, name, institutionCode, approvalStatus }) {
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hash('Institute@123'),
      role: 'INSTITUTION',
      institution: {
        create: {
          name,
          institutionCode,
          email,
          phone: faker.phone.number({ style: 'national' }),
          address: faker.location.city() + ', India',
          approvalStatus,
        },
      },
    },
    include: { institution: true },
  })
  return user.institution
}

async function createStudent({ email, institutionId, approvalStatus, firstName, lastName }) {
  const department = pick(DEPARTMENTS)
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hash('Student@123'),
      role: 'STUDENT',
      student: {
        create: {
          institutionId,
          firstName,
          lastName,
          collegeEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@college.edu`,
          phone: faker.phone.number({ style: 'national' }),
          department,
          field: pick(FIELDS),
          passingYear: faker.number.int({ min: 2025, max: 2027 }),
          rollNumber: faker.string.alphanumeric({ length: 8, casing: 'upper' }),
          bio: faker.lorem.sentence(),
          skills: pickSkills(),
          approvalStatus,
        },
      },
    },
    include: { student: true },
  })
  return user.student
}

async function createAlumnus({ email, institutionId, approvalStatus, firstName, lastName }) {
  const department = pick(DEPARTMENTS)
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hash('Alumni@123'),
      role: 'ALUMNI',
      alumni: {
        create: {
          institutionId,
          firstName,
          lastName,
          personalEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@gmail.com`,
          phone: faker.phone.number({ style: 'national' }),
          passingYear: faker.number.int({ min: 2015, max: 2023 }),
          department,
          field: pick(FIELDS),
          company: pick(COMPANIES),
          jobTitle: faker.person.jobTitle(),
          location: faker.location.city(),
          bio: faker.lorem.sentences(2),
          skills: pickSkills(),
          approvalStatus,
        },
      },
    },
    include: { alumni: true },
  })
  return user.alumni
}

async function createRecruiter({ email, companyName, approvalStatus }) {
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: hash('Recruiter@123'),
      role: 'RECRUITER',
      recruiter: {
        create: {
          companyName,
          companyEmail: email,
          phone: faker.phone.number({ style: 'national' }),
          companyWebsite: faker.internet.url(),
          description: faker.company.catchPhrase(),
          approvalStatus,
        },
      },
    },
    include: { recruiter: true },
  })
  return user.recruiter
}

async function main() {
  console.log('Wiping existing data...')
  await wipeDatabase()

  console.log('Creating admin...')
  await createAdmin()

  console.log('Creating institutions...')
  const institutionOne = await createInstitution({
    email: 'acharya@ancp.com',
    name: 'Acharya Institute of Technology',
    institutionCode: 'ACIT2024',
    approvalStatus: 'APPROVED',
  })
  const institutionTwo = await createInstitution({
    email: 'global@ancp.com',
    name: 'Global Institute of Management',
    institutionCode: 'GIM2024',
    approvalStatus: 'APPROVED',
  })
  await createInstitution({
    email: 'horizon@ancp.com',
    name: 'Horizon College of Engineering',
    institutionCode: 'HCE2024',
    approvalStatus: 'PENDING',
  })

  const approvedInstitutions = [institutionOne, institutionTwo]

  console.log('Creating students...')
  const students = []
  students.push(await createStudent({
    email: 'student1@ancp.com',
    institutionId: institutionOne.id,
    approvalStatus: 'APPROVED',
    firstName: 'Rahul',
    lastName: 'Sharma',
  }))
  students.push(await createStudent({
    email: 'student.pending@ancp.com',
    institutionId: institutionOne.id,
    approvalStatus: 'PENDING',
    firstName: 'Pending',
    lastName: 'Student',
  }))

  for (const institution of approvedInstitutions) {
    for (let i = 0; i < 8; i += 1) {
      const firstName = faker.person.firstName()
      const lastName = faker.person.lastName()
      students.push(await createStudent({
        email: faker.internet.email({ firstName, lastName, provider: 'college.edu' }).toLowerCase(),
        institutionId: institution.id,
        approvalStatus: i < 6 ? 'APPROVED' : 'PENDING',
        firstName,
        lastName,
      }))
    }
  }

  console.log('Creating alumni...')
  const alumni = []
  alumni.push(await createAlumnus({
    email: 'alumni1@ancp.com',
    institutionId: institutionOne.id,
    approvalStatus: 'APPROVED',
    firstName: 'Priya',
    lastName: 'Menon',
  }))
  alumni.push(await createAlumnus({
    email: 'alumni.pending@ancp.com',
    institutionId: institutionOne.id,
    approvalStatus: 'PENDING',
    firstName: 'Pending',
    lastName: 'Alumnus',
  }))

  for (const institution of approvedInstitutions) {
    for (let i = 0; i < 6; i += 1) {
      const firstName = faker.person.firstName()
      const lastName = faker.person.lastName()
      alumni.push(await createAlumnus({
        email: faker.internet.email({ firstName, lastName }).toLowerCase(),
        institutionId: institution.id,
        approvalStatus: i < 5 ? 'APPROVED' : 'PENDING',
        firstName,
        lastName,
      }))
    }
  }

  console.log('Creating recruiters...')
  const recruiters = []
  recruiters.push(await createRecruiter({
    email: 'recruiter1@ancp.com',
    companyName: 'NexaTech Solutions',
    approvalStatus: 'APPROVED',
  }))
  recruiters.push(await createRecruiter({
    email: 'recruiter.pending@ancp.com',
    companyName: 'Quantum Grid Systems',
    approvalStatus: 'PENDING',
  }))

  for (const companyName of COMPANIES.slice(2, 5)) {
    recruiters.push(await createRecruiter({
      email: faker.internet.email({ firstName: companyName.split(' ')[0] }).toLowerCase(),
      companyName,
      approvalStatus: 'APPROVED',
    }))
  }

  const approvedRecruiters = recruiters.filter((r) => r.approvalStatus === 'APPROVED')
  const approvedStudents = students.filter((s) => s.approvalStatus === 'APPROVED')
  const approvedAlumni = alumni.filter((a) => a.approvalStatus === 'APPROVED')

  console.log('Creating jobs...')
  const jobs = []
  for (const recruiter of approvedRecruiters) {
    for (let i = 0; i < 3; i += 1) {
      const job = await prisma.job.create({
        data: {
          recruiterId: recruiter.id,
          title: faker.person.jobTitle(),
          description: faker.lorem.paragraph(),
          companyName: recruiter.companyName,
          location: faker.location.city(),
          employmentType: pick(['Full-time', 'Internship', 'Part-time']),
          experience: pick(['Fresher', '0-1 years', '1-3 years', '3-5 years']),
          salary: pick(['3-5 LPA', '5-8 LPA', '8-12 LPA', 'Stipend: 15k/month']),
          department: pick(DEPARTMENTS),
          field: pick(FIELDS),
          skills: pickSkills(),
          applicationDeadline: faker.date.soon({ days: 45 }),
        },
      })
      jobs.push(job)
    }
  }

  console.log('Creating job applications...')
  for (const student of approvedStudents.slice(0, 15)) {
    const appliedJobs = faker.helpers.arrayElements(jobs, { min: 1, max: 3 })
    for (const job of appliedJobs) {
      await prisma.jobApplication.create({
        data: {
          jobId: job.id,
          studentId: student.id,
          resumeUrl: null,
          coverLetter: faker.lorem.sentences(2),
          status: pick(['APPLIED', 'APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED']),
        },
      }).catch(() => {})
    }
  }

  console.log('Creating mentorship sessions...')
  for (let i = 0; i < 12; i += 1) {
    const student = pick(approvedStudents)
    const mentor = pick(approvedAlumni)
    await prisma.mentorshipSession.create({
      data: {
        studentId: student.id,
        alumniId: mentor.id,
        topic: pick(['Career guidance', 'Resume review', 'Interview preparation', 'Switching domains']),
        message: faker.lorem.sentence(),
        slot1: faker.date.soon({ days: 10 }),
        slot2: faker.date.soon({ days: 12 }),
        status: pick(['REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
      },
    }).catch(() => {})
  }

  console.log('Creating opportunities...')
  for (let i = 0; i < 8; i += 1) {
    const byAlumni = i % 2 === 0
    await prisma.opportunity.create({
      data: {
        title: faker.person.jobTitle(),
        description: faker.lorem.paragraph(),
        type: pick(['JOB', 'INTERNSHIP', 'SCHOLARSHIP', 'OTHER']),
        companyName: byAlumni ? pick(approvedAlumni).company : pick(approvedRecruiters).companyName,
        location: faker.location.city(),
        department: pick(DEPARTMENTS),
        field: pick(FIELDS),
        applicationUrl: faker.internet.url(),
        alumniId: byAlumni ? pick(approvedAlumni).id : null,
        recruiterId: byAlumni ? null : pick(approvedRecruiters).id,
      },
    })
  }

  console.log('Creating forum posts...')
  const forumAuthors = [...approvedStudents, ...approvedAlumni]
  const categories = ['Career Advice', 'Interview Experience', 'General Discussion', 'Resources']
  for (let i = 0; i < 10; i += 1) {
    const author = pick(forumAuthors)
    const post = await prisma.forumPost.create({
      data: {
        authorId: author.userId,
        title: faker.lorem.sentence(6),
        content: faker.lorem.paragraphs(2),
        category: pick(categories),
      },
    })

    const commentCount = faker.number.int({ min: 0, max: 4 })
    for (let c = 0; c < commentCount; c += 1) {
      await prisma.forumComment.create({
        data: {
          postId: post.id,
          authorId: pick(forumAuthors).userId,
          content: faker.lorem.sentence(),
        },
      })
    }
  }

  console.log('Creating events...')
  const organizers = [institutionOne.userId, institutionTwo.userId, pick(approvedAlumni).userId]
  const eventTypes = ['WEBINAR', 'GUEST_LECTURE', 'REUNION', 'WORKSHOP', 'CAREER_TALK']
  for (let i = 0; i < 6; i += 1) {
    const isPast = i < 2
    const event = await prisma.event.create({
      data: {
        organizerId: pick(organizers),
        title: faker.lorem.sentence(4),
        description: faker.lorem.paragraph(),
        type: pick(eventTypes),
        mode: pick(['ONLINE', 'IN_PERSON']),
        location: faker.location.city(),
        meetingLink: faker.internet.url(),
        startsAt: isPast ? faker.date.recent({ days: 20 }) : faker.date.soon({ days: 30 }),
        capacity: faker.number.int({ min: 30, max: 100 }),
      },
    })

    const attendees = faker.helpers.arrayElements([...approvedStudents, ...approvedAlumni], { min: 3, max: 10 })
    for (const attendee of attendees) {
      await prisma.eventRegistration.create({
        data: { eventId: event.id, userId: attendee.userId, attended: isPast },
      }).catch(() => {})
    }
  }

  console.log('Creating conversations and messages...')
  const chatPairs = [
    [students[0].userId, alumni[0].userId],
    [pick(approvedStudents).userId, pick(approvedAlumni).userId],
    [pick(approvedStudents).userId, pick(approvedRecruiters).userId],
  ]
  for (const [a, b] of chatPairs) {
    const [userAId, userBId] = a < b ? [a, b] : [b, a]
    const conversation = await prisma.conversation.create({ data: { userAId, userBId } })

    const messageCount = faker.number.int({ min: 3, max: 8 })
    for (let i = 0; i < messageCount; i += 1) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: i % 2 === 0 ? userAId : userBId,
          content: faker.lorem.sentence(),
        },
      })
    }
  }

  console.log('Creating sample notifications...')
  await prisma.notification.createMany({
    data: [
      { userId: students[0].userId, title: 'Welcome!', message: 'Your profile is approved. Explore mentorship and job opportunities.' },
      { userId: alumni[0].userId, title: 'New mentorship request', message: 'A student has requested mentorship from you.' },
      { userId: recruiters[0].userId, title: 'Application received', message: 'A new candidate applied to one of your job postings.' },
    ],
  })

  console.log('Seed complete.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
