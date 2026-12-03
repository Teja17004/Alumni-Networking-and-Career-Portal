import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  MapPin,
  Search,
  Clock3,
  Building2,
  ExternalLink,
  Bookmark,
} from 'lucide-react'
import { api } from '../../services/api'

function daysAgoLabel(dateString) {
  const days = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24))
  if (days <= 0) return 'today'
  if (days === 1) return '1 day ago'
  if (days < 7) return `${days} days ago`
  const weeks = Math.floor(days / 7)
  return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`
}

function mapJob(item) {
  return {
    id: item.id,
    title: item.title,
    company: item.companyName,
    location: item.location || 'Not specified',
    type: item.employmentType || 'Full Time',
    experience: item.experience || 'Not specified',
    skills: item.skills || [],
    posted: daysAgoLabel(item.createdAt),
    field: item.field || item.department,
  }
}

const StudentJobs = () => {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [savedJobs, setSavedJobs] = useState([])
  const [appliedJobIds, setAppliedJobIds] = useState([])
  const [applyingId, setApplyingId] = useState(null)

  useEffect(() => {
    api.get('/jobs')
      .then((data) => setJobs(data.jobs.map(mapJob)))
      .catch(() => setJobs([]))

    api.get('/jobs/applications/mine')
      .then((data) => setAppliedJobIds(data.applications.map((application) => application.jobId)))
      .catch(() => {})
  }, [])

  const handleApply = async (jobId) => {
    setApplyingId(jobId)

    try {
      await api.post(`/jobs/${jobId}/apply`, {})
      setAppliedJobIds((current) => [...current, jobId])
    } catch (error) {
      alert(error.message || 'Unable to submit your application.')
    } finally {
      setApplyingId(null)
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const query = search.toLowerCase()

    return (
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.field.toLowerCase().includes(query) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(query),
      )
    )
  })

  const toggleSaved = (jobId) => {
    setSavedJobs((current) =>
      current.includes(jobId)
        ? current.filter((id) => id !== jobId)
        : [...current, jobId],
    )
  }

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      <header className="border-b border-white/[0.08] bg-white/[0.02]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">
              Student Network
            </p>

            <h1 className="mt-1 text-xl font-bold">
              Jobs & Opportunities
            </h1>
          </div>

          <button
            onClick={() => window.history.back()}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Career Opportunities
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            Find your next opportunity
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            Explore jobs, internships and career opportunities
            shared by verified recruiters.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-white/[0.08] bg-[#0D1423] p-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search jobs by title, company, skill or location..."
              className="w-full rounded-xl border border-white/10 bg-[#10192B] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400/50"
            />
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            {filteredJobs.length} opportunities found
          </p>

          <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-400">
            Latest opportunities
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0D1423] p-6 transition hover:border-indigo-400/20"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-400/10 text-indigo-300">
                    <BriefcaseBusiness size={22} />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold">
                      {job.title}
                    </h3>

                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                      <Building2 size={15} />
                      {job.company}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleSaved(job.id)}
                  className={`rounded-lg p-2 transition ${
                    savedJobs.includes(job.id)
                      ? 'bg-indigo-400/10 text-indigo-300'
                      : 'text-slate-500 hover:bg-white/5 hover:text-white'
                  }`}
                  title="Save job"
                >
                  <Bookmark
                    size={19}
                    fill={
                      savedJobs.includes(job.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  {job.type}
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 text-xs text-slate-400">
                  {job.experience}
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin size={16} />
                  {job.location}
                </div>

                <div className="flex items-center gap-2">
                  <Clock3 size={16} />
                  Posted {job.posted}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-xs text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <button
                onClick={() => handleApply(job.id)}
                disabled={appliedJobIds.includes(job.id) || applyingId === job.id}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-400"
              >
                {appliedJobIds.includes(job.id)
                  ? 'Applied'
                  : applyingId === job.id
                    ? 'Submitting...'
                    : 'Apply Now'}
                {!appliedJobIds.includes(job.id) && <ExternalLink size={16} />}
              </button>
            </div>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0D1423] px-6 py-16 text-center">
            <Search
              size={30}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-4 text-lg font-semibold">
              No opportunities found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try a different job title, company, skill or location.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default StudentJobs