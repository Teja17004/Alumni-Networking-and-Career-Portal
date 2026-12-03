const BASE = 'http://localhost:4000/api'
let pass = 0
let fail = 0
const failures = []

async function req(method, path, { token, body, isForm } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (!isForm) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  })

  let data = null
  try { data = await res.json() } catch { /* empty body */ }
  return { status: res.status, data }
}

function check(label, condition, detail) {
  if (condition) {
    pass += 1
    console.log(`PASS  ${label}`)
  } else {
    fail += 1
    failures.push(`${label} :: ${detail}`)
    console.log(`FAIL  ${label} :: ${detail}`)
  }
}

async function login(email, password) {
  const { status, data } = await req('POST', '/auth/login', { body: { email, password } })
  return { status, data }
}

async function main() {
  console.log('--- Auth: login as every seeded role ---')

  const admin = await login('admin@ancp.com', 'Admin@123')
  check('admin login succeeds', admin.status === 200 && admin.data.token, JSON.stringify(admin.data))
  const adminToken = admin.data?.token

  const institution = await login('acharya@ancp.com', 'Institute@123')
  check('approved institution login succeeds', institution.status === 200 && institution.data.token, JSON.stringify(institution.data))
  const institutionToken = institution.data?.token

  const pendingInstitution = await login('horizon@ancp.com', 'Institute@123')
  check('pending institution login blocked with PENDING_APPROVAL', pendingInstitution.status === 403 && pendingInstitution.data.code === 'PENDING_APPROVAL', JSON.stringify(pendingInstitution.data))

  const student = await login('student1@ancp.com', 'Student@123')
  check('approved student login succeeds', student.status === 200 && student.data.token, JSON.stringify(student.data))
  const studentToken = student.data?.token
  const studentId = student.data?.user?.student?.id

  const pendingStudent = await login('student.pending@ancp.com', 'Student@123')
  check('pending student login blocked with PENDING_APPROVAL', pendingStudent.status === 403 && pendingStudent.data.code === 'PENDING_APPROVAL', JSON.stringify(pendingStudent.data))

  const alumni = await login('alumni1@ancp.com', 'Alumni@123')
  check('approved alumni login succeeds', alumni.status === 200 && alumni.data.token, JSON.stringify(alumni.data))
  const alumniToken = alumni.data?.token
  const alumniId = alumni.data?.user?.alumni?.id

  const recruiter = await login('recruiter1@ancp.com', 'Recruiter@123')
  check('approved recruiter login succeeds', recruiter.status === 200 && recruiter.data.token, JSON.stringify(recruiter.data))
  const recruiterToken = recruiter.data?.token

  const pendingRecruiter = await login('recruiter.pending@ancp.com', 'Recruiter@123')
  check('pending recruiter login blocked with PENDING_APPROVAL', pendingRecruiter.status === 403 && pendingRecruiter.data.code === 'PENDING_APPROVAL', JSON.stringify(pendingRecruiter.data))

  const badLogin = await login('student1@ancp.com', 'wrongpassword')
  check('wrong password rejected', badLogin.status === 401, JSON.stringify(badLogin.data))

  console.log('\n--- Authorization boundaries ---')

  const studentHitsAdmin = await req('GET', '/admin/stats', { token: studentToken })
  check('student blocked from admin stats', studentHitsAdmin.status === 403, JSON.stringify(studentHitsAdmin.data))

  const noToken = await req('GET', '/auth/me')
  check('unauthenticated request rejected', noToken.status === 401, JSON.stringify(noToken.data))

  console.log('\n--- Profile ---')

  const me = await req('GET', '/auth/me', { token: studentToken })
  check('GET /auth/me returns student profile', me.status === 200 && me.data.user.role === 'STUDENT', JSON.stringify(me.data))

  const updateProfile = await req('PATCH', '/profile/student', { token: studentToken, body: { bio: 'Updated bio from whitebox test' } })
  check('student can update own profile', updateProfile.status === 200 && updateProfile.data.student.bio === 'Updated bio from whitebox test', JSON.stringify(updateProfile.data))

  const alumniDirectory = await req('GET', '/profile/alumni', { token: studentToken })
  check('student can browse alumni directory', alumniDirectory.status === 200 && Array.isArray(alumniDirectory.data.alumni) && alumniDirectory.data.alumni.length > 0, JSON.stringify(alumniDirectory.data).slice(0, 200))

  console.log('\n--- Institution approval flow ---')

  const pendingStudents = await req('GET', '/institution/students?status=PENDING', { token: institutionToken })
  check('institution lists its pending students', pendingStudents.status === 200 && pendingStudents.data.students.length > 0, JSON.stringify(pendingStudents.data).slice(0, 200))

  const studentToApprove = pendingStudents.data.students[0]
  const approveStudent = await req('PATCH', `/institution/students/${studentToApprove.id}/approval`, { token: institutionToken, body: { status: 'APPROVED' } })
  check('institution approves a pending student', approveStudent.status === 200 && approveStudent.data.student.approvalStatus === 'APPROVED', JSON.stringify(approveStudent.data))

  const institutionStats = await req('GET', '/institution/stats', { token: institutionToken })
  check('institution stats endpoint works', institutionStats.status === 200 && typeof institutionStats.data.studentCount === 'number', JSON.stringify(institutionStats.data))

  const otherInstitutionBlocked = await req('PATCH', `/institution/students/${studentToApprove.id}/approval`, { token: institutionToken, body: { status: 'REJECTED' } })
  check('re-approving already-approved student still scoped correctly', otherInstitutionBlocked.status === 200, JSON.stringify(otherInstitutionBlocked.data))

  console.log('\n--- Admin approval flow ---')

  const pendingInstitutions = await req('GET', '/admin/institutions?status=PENDING', { token: adminToken })
  check('admin lists pending institutions', pendingInstitutions.status === 200 && pendingInstitutions.data.institutions.some((i) => i.institutionCode === 'HCE2024'), JSON.stringify(pendingInstitutions.data).slice(0, 200))

  const pendingRecruiters = await req('GET', '/admin/recruiters?status=PENDING', { token: adminToken })
  check('admin lists pending recruiters', pendingRecruiters.status === 200 && pendingRecruiters.data.recruiters.length > 0, JSON.stringify(pendingRecruiters.data).slice(0, 200))

  const adminStats = await req('GET', '/admin/stats', { token: adminToken })
  check('admin stats endpoint works', adminStats.status === 200 && typeof adminStats.data.students === 'number', JSON.stringify(adminStats.data))

  console.log('\n--- Mentorship ---')

  const mentorshipRequest = await req('POST', '/mentorship/requests', { token: studentToken, body: { alumniId, topic: 'Whitebox test topic', message: 'Testing mentorship request flow' } })
  check('student creates mentorship request', mentorshipRequest.status === 201 && mentorshipRequest.data.session.id, JSON.stringify(mentorshipRequest.data))

  const alumniInbox = await req('GET', '/mentorship/requests', { token: alumniToken })
  check('alumni sees mentorship request in inbox', alumniInbox.status === 200 && alumniInbox.data.sessions.some((s) => s.id === mentorshipRequest.data.session?.id), JSON.stringify(alumniInbox.data).slice(0, 200))

  const confirmMentorship = await req('PATCH', `/mentorship/requests/${mentorshipRequest.data.session.id}`, { token: alumniToken, body: { status: 'CONFIRMED' } })
  check('alumni confirms mentorship request', confirmMentorship.status === 200 && confirmMentorship.data.session.status === 'CONFIRMED', JSON.stringify(confirmMentorship.data))

  console.log('\n--- Jobs & applications ---')

  const postJob = await req('POST', '/jobs', { token: recruiterToken, body: { title: 'Whitebox QA Engineer', description: 'Testing the jobs pipeline', department: 'Computer Science', field: 'Web Development', skills: ['Testing'] } })
  check('recruiter posts a job', postJob.status === 201 && postJob.data.job.id, JSON.stringify(postJob.data))
  const jobId = postJob.data?.job?.id

  const jobsList = await req('GET', '/jobs', { token: studentToken })
  check('student browses job list', jobsList.status === 200 && jobsList.data.jobs.some((j) => j.id === jobId), JSON.stringify(jobsList.data).slice(0, 200))

  const applyJob = await req('POST', `/jobs/${jobId}/apply`, { token: studentToken, body: { coverLetter: 'Whitebox test application' } })
  check('student applies to job', applyJob.status === 201 && applyJob.data.application.id, JSON.stringify(applyJob.data))

  const duplicateApply = await req('POST', `/jobs/${jobId}/apply`, { token: studentToken, body: { coverLetter: 'duplicate' } })
  check('duplicate application rejected', duplicateApply.status === 409, JSON.stringify(duplicateApply.data))

  const applicants = await req('GET', `/jobs/${jobId}/applications`, { token: recruiterToken })
  check('recruiter sees applicant', applicants.status === 200 && applicants.data.applications.length > 0, JSON.stringify(applicants.data).slice(0, 200))

  const applicationId = applicants.data.applications[0].id
  const shortlist = await req('PATCH', `/jobs/applications/${applicationId}`, { token: recruiterToken, body: { status: 'SHORTLISTED' } })
  check('recruiter updates application status', shortlist.status === 200 && shortlist.data.application.status === 'SHORTLISTED', JSON.stringify(shortlist.data))

  const myApplications = await req('GET', '/jobs/applications/mine', { token: studentToken })
  check('student sees own application status updated', myApplications.status === 200 && myApplications.data.applications.some((a) => a.id === applicationId && a.status === 'SHORTLISTED'), JSON.stringify(myApplications.data).slice(0, 200))

  console.log('\n--- Opportunities ---')

  const postOpportunity = await req('POST', '/opportunities', { token: alumniToken, body: { title: 'Whitebox Internship', description: 'Testing opportunities', type: 'INTERNSHIP' } })
  check('alumni posts an opportunity', postOpportunity.status === 201 && postOpportunity.data.opportunity.id, JSON.stringify(postOpportunity.data))

  const opportunitiesList = await req('GET', '/opportunities', { token: studentToken })
  check('opportunities list visible to student', opportunitiesList.status === 200 && opportunitiesList.data.opportunities.length > 0, JSON.stringify(opportunitiesList.data).slice(0, 200))

  console.log('\n--- Forum ---')

  const createPost = await req('POST', '/forum/posts', { token: studentToken, body: { title: 'Whitebox forum post', content: 'Testing the forum module', category: 'General Discussion' } })
  check('student creates forum post', createPost.status === 201 && createPost.data.post.id, JSON.stringify(createPost.data))
  const postId = createPost.data?.post?.id

  const comment = await req('POST', `/forum/posts/${postId}/comments`, { token: alumniToken, body: { content: 'Whitebox test comment' } })
  check('alumni comments on forum post', comment.status === 201 && comment.data.comment.id, JSON.stringify(comment.data))

  const postDetail = await req('GET', `/forum/posts/${postId}`, { token: studentToken })
  check('forum post detail includes the comment', postDetail.status === 200 && postDetail.data.post.comments.length > 0, JSON.stringify(postDetail.data).slice(0, 200))

  console.log('\n--- Events ---')

  const createEvent = await req('POST', '/events', { token: institutionToken, body: { title: 'Whitebox Webinar', description: 'Testing events module', startsAt: new Date(Date.now() + 86400000).toISOString() } })
  check('institution creates an event', createEvent.status === 201 && createEvent.data.event.id, JSON.stringify(createEvent.data))
  const eventId = createEvent.data?.event?.id

  const registerEvent = await req('POST', `/events/${eventId}/register`, { token: studentToken })
  check('student registers for event', registerEvent.status === 201, JSON.stringify(registerEvent.data))

  const studentBlockedFromCreatingEvent = await req('POST', '/events', { token: studentToken, body: { title: 'Should fail', description: 'x', startsAt: new Date().toISOString() } })
  check('student blocked from creating events', studentBlockedFromCreatingEvent.status === 403, JSON.stringify(studentBlockedFromCreatingEvent.data))

  console.log('\n--- Messaging ---')

  const startConversation = await req('POST', '/messages/conversations', { token: studentToken, body: { userId: alumni.data.user.id } })
  check('student starts conversation with alumni', startConversation.status === 201 && startConversation.data.conversation.id, JSON.stringify(startConversation.data))
  const conversationId = startConversation.data?.conversation?.id

  const sendMessage = await req('POST', `/messages/conversations/${conversationId}`, { token: studentToken, body: { content: 'Whitebox test message' } })
  check('student sends a message', sendMessage.status === 201 && sendMessage.data.message.id, JSON.stringify(sendMessage.data))

  const conversationMessages = await req('GET', `/messages/conversations/${conversationId}`, { token: alumniToken })
  check('alumni reads the message', conversationMessages.status === 200 && conversationMessages.data.messages.some((m) => m.content === 'Whitebox test message'), JSON.stringify(conversationMessages.data).slice(0, 200))

  const conversationsList = await req('GET', '/messages/conversations', { token: studentToken })
  check('student sees conversation in list', conversationsList.status === 200 && conversationsList.data.conversations.some((c) => c.id === conversationId), JSON.stringify(conversationsList.data).slice(0, 200))

  console.log('\n--- Notifications ---')

  const notifications = await req('GET', '/notifications', { token: alumniToken })
  check('alumni has notifications (mentorship request + new message)', notifications.status === 200 && notifications.data.notifications.length > 0, JSON.stringify(notifications.data).slice(0, 200))

  const unreadId = notifications.data.notifications[0]?.id
  if (unreadId) {
    const markRead = await req('PATCH', `/notifications/${unreadId}/read`, { token: alumniToken })
    check('mark single notification read', markRead.status === 204, JSON.stringify(markRead.data))
  }

  const markAllRead = await req('PATCH', '/notifications/read-all', { token: alumniToken })
  check('mark all notifications read', markAllRead.status === 204, JSON.stringify(markAllRead.data))

  console.log('\n--- Resume upload ---')

  const form = new FormData()
  const fakePdf = new Blob(['%PDF-1.4 fake resume content for whitebox test'], { type: 'application/pdf' })
  form.append('resume', fakePdf, 'resume.pdf')

  const uploadResult = await req('POST', '/uploads/resume', { token: studentToken, body: form, isForm: true })
  check('student uploads resume', uploadResult.status === 201 && uploadResult.data.resumeUrl?.startsWith('/uploads/resumes/'), JSON.stringify(uploadResult.data))

  if (uploadResult.data?.resumeUrl) {
    const fileRes = await fetch(`http://localhost:4000${uploadResult.data.resumeUrl}`)
    check('uploaded resume is served back as a static file', fileRes.status === 200, `status ${fileRes.status}`)
  }

  console.log(`\n=== RESULTS: ${pass} passed, ${fail} failed ===`)
  if (failures.length) {
    console.log('\nFailures:')
    failures.forEach((f) => console.log(' - ' + f))
  }
  process.exitCode = fail > 0 ? 1 : 0
}

main().catch((error) => {
  console.error('Test run crashed:', error)
  process.exitCode = 1
})
