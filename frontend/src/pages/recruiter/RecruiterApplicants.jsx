import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Briefcase, Building2, LayoutDashboard, UserRound } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import CustomSelect from '../../components/ui/CustomSelect'
import { api } from '../../services/api'

const menuItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { id: 'profile', label: 'Company Profile', icon: UserRound, path: '/recruiter/profile' },
  { id: 'jobs', label: 'Job Postings', icon: Briefcase, path: '/recruiter/jobs' },
]

const STATUS_OPTIONS = ['APPLIED', 'SHORTLISTED', 'REJECTED', 'SELECTED']

const STATUS_STYLES = {
  APPLIED: 'bg-slate-400/10 text-slate-300',
  SHORTLISTED: 'bg-amber-400/10 text-amber-300',
  SELECTED: 'bg-emerald-400/10 text-emerald-300',
  REJECTED: 'bg-rose-400/10 text-rose-300',
}

const RecruiterApplicants = () => {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const loadData = () => {
    setLoading(true)
    Promise.all([
      api.get(`/jobs/${jobId}`),
      api.get(`/jobs/${jobId}/applications`),
    ])
      .then(([jobData, applicationsData]) => {
        setJob(jobData.job)
        setApplications(applicationsData.applications)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [jobId])

  const updateStatus = async (applicationId, status) => {
    setBusyId(applicationId)
    try {
      await api.patch(`/jobs/applications/${applicationId}`, { status })
      loadData()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <DashboardLayout roleLabel="Recruiter" roleIcon={Building2} menuItems={menuItems} activeId="jobs">
      <button
        onClick={() => navigate('/recruiter/jobs')}
        className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to job postings
      </button>

      <section className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Applicants</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{job?.title || 'Loading...'}</h1>
      </section>

      {loading ? (
        <p className="text-sm text-slate-500">Loading applicants...</p>
      ) : applications.length === 0 ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10">
          <p className="text-sm text-slate-600">No applications yet for this job.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div key={application.id} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {application.student.firstName} {application.student.lastName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {application.student.department} · {application.student.collegeEmail}
                  </p>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[application.status]}`}>
                  {application.status}
                </span>
              </div>

              {application.coverLetter && (
                <p className="mt-4 text-sm text-slate-400">{application.coverLetter}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {application.resumeUrl && (
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
                  >
                    View resume
                  </a>
                )}

                <div className="w-48">
                  <CustomSelect
                    name={`status-${application.id}`}
                    value={application.status}
                    options={STATUS_OPTIONS}
                    disabled={busyId === application.id}
                    onChange={(event) => updateStatus(application.id, event.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default RecruiterApplicants
