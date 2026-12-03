import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoute from '../components/common/ProtectedRoute'

import Foundation from '../pages/Foundation'
import Unauthorized from '../pages/Unauthorized'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import StudentRegister from '../pages/auth/StudentRegister'
import AlumniRegister from '../pages/auth/AlumniRegister'
import InstitutionRegistration from '../pages/auth/InstitutionRegistration'
import RecruiterRegister from '../pages/auth/RecruiterRegister'
import RegistrationPending from '../pages/auth/RegistrationPending'

import StudentDashboard from '../pages/student/StudentDashboard'
import StudentProfile from '../pages/student/StudentProfile'
import AlumniNetwork from '../pages/student/AlumniNetwork'
import StudentMentorship from '../pages/student/StudentMentorship'
import StudentJobs from '../pages/student/StudentJobs'
import StudentNotifications from '../pages/student/StudentNotifications'
import StudentSettings from '../pages/student/StudentSettings'

import AlumniDashboard from '../pages/alumni/AlumniDashboard'
import AlumniProfile from '../pages/alumni/AlumniProfile'
import AlumniMentorship from '../pages/alumni/AlumniMentorship'
import AlumniOpportunities from '../pages/alumni/AlumniOpportunities'

import RecruiterDashboard from '../pages/recruiter/RecruiterDashboard'
import RecruiterProfile from '../pages/recruiter/RecruiterProfile'
import RecruiterJobs from '../pages/recruiter/RecruiterJobs'
import RecruiterApplicants from '../pages/recruiter/RecruiterApplicants'

import InstitutionDashboard from '../pages/institution/InstitutionDashboard'
import AdminDashboard from '../pages/admin/AdminDashboard'

import Forum from '../pages/shared/Forum'
import Events from '../pages/shared/Events'
import Messages from '../pages/shared/Messages'
import Notifications from '../pages/shared/Notifications'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Foundation />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route path="/login" element={<Login />} />
        <Route path="/login/student" element={<Login defaultRole="student" />} />
        <Route path="/login/alumni" element={<Login defaultRole="alumni" />} />
        <Route path="/login/institution" element={<Login defaultRole="institution" />} />
        <Route path="/login/recruiter" element={<Login defaultRole="recruiter" />} />
        <Route path="/login/admin" element={<Login defaultRole="admin" />} />

        <Route path="/register" element={<Register />} />
        <Route path="/register/student" element={<StudentRegister />} />
        <Route path="/register/alumni" element={<AlumniRegister />} />
        <Route path="/register/institution" element={<InstitutionRegistration />} />
        <Route path="/register/recruiter" element={<RecruiterRegister />} />
        <Route path="/register/pending" element={<RegistrationPending />} />

        <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/alumni" element={<AlumniNetwork />} />
          <Route path="/student/mentorship" element={<StudentMentorship />} />
          <Route path="/student/jobs" element={<StudentJobs />} />
          <Route path="/student/notifications" element={<StudentNotifications />} />
          <Route path="/student/settings" element={<StudentSettings />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ALUMNI']} />}>
          <Route path="/alumni/dashboard" element={<AlumniDashboard />} />
          <Route path="/alumni/profile" element={<AlumniProfile />} />
          <Route path="/alumni/mentorship" element={<AlumniMentorship />} />
          <Route path="/alumni/opportunities" element={<AlumniOpportunities />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['RECRUITER']} />}>
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/recruiter/profile" element={<RecruiterProfile />} />
          <Route path="/recruiter/jobs" element={<RecruiterJobs />} />
          <Route path="/recruiter/jobs/:jobId/applicants" element={<RecruiterApplicants />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['INSTITUTION']} />}>
          <Route path="/institution/dashboard" element={<InstitutionDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/forum" element={<Forum />} />
          <Route path="/events" element={<Events />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
