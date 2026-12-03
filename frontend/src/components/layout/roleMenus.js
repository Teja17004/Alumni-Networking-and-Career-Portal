import {
  LayoutDashboard,
  UserRound,
  Users,
  GraduationCap,
  BriefcaseBusiness,
  MessageSquare,
  CalendarDays,
  MessagesSquare,
  Bell,
  ShieldCheck,
} from 'lucide-react'

const SHARED_ITEMS = [
  { id: 'forum', label: 'Forum', icon: MessageSquare, path: '/forum' },
  { id: 'events', label: 'Events', icon: CalendarDays, path: '/events' },
  { id: 'messages', label: 'Messages', icon: MessagesSquare, path: '/messages' },
  { id: 'notifications', label: 'Notifications', icon: Bell, path: '/notifications' },
]

const ROLE_ITEMS = {
  STUDENT: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/student/dashboard' },
    { id: 'profile', label: 'My Profile', icon: UserRound, path: '/student/profile' },
    { id: 'alumni', label: 'Alumni Network', icon: Users, path: '/student/alumni' },
    { id: 'mentorship', label: 'Mentorship', icon: GraduationCap, path: '/student/mentorship' },
    { id: 'jobs', label: 'Jobs & Opportunities', icon: BriefcaseBusiness, path: '/student/jobs' },
  ],
  ALUMNI: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/alumni/dashboard' },
    { id: 'profile', label: 'My Profile', icon: UserRound, path: '/alumni/profile' },
    { id: 'mentorship', label: 'Mentorship Inbox', icon: GraduationCap, path: '/alumni/mentorship' },
    { id: 'opportunities', label: 'Opportunities', icon: BriefcaseBusiness, path: '/alumni/opportunities' },
  ],
  RECRUITER: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/recruiter/dashboard' },
    { id: 'profile', label: 'Company Profile', icon: UserRound, path: '/recruiter/profile' },
    { id: 'jobs', label: 'My Job Postings', icon: BriefcaseBusiness, path: '/recruiter/jobs' },
  ],
  INSTITUTION: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/institution/dashboard' },
  ],
  ADMIN: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/admin/dashboard' },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck, path: '/admin/dashboard' },
  ],
}

export function getMenuItems(role) {
  const roleItems = ROLE_ITEMS[role] || []
  return [...roleItems, ...SHARED_ITEMS]
}

export function getRoleLabel(role) {
  const labels = {
    STUDENT: 'Student',
    ALUMNI: 'Alumni',
    RECRUITER: 'Recruiter',
    INSTITUTION: 'Institution',
    ADMIN: 'Admin',
  }
  return labels[role] || 'Member'
}

export function getRoleIcon(role) {
  const icons = {
    STUDENT: GraduationCap,
    ALUMNI: Users,
    RECRUITER: BriefcaseBusiness,
    INSTITUTION: ShieldCheck,
    ADMIN: ShieldCheck,
  }
  return icons[role] || UserRound
}
