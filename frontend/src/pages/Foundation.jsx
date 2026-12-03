
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Users,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageContainer from '../components/common/PageContainer'
import { APP_CONFIG } from '../data/mockData'

const Foundation = () => {
  const scrollToRoles = () => {
    document.getElementById('platform-roles')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="grid-background absolute inset-0 opacity-60" />

        <div className="animate-float absolute -left-48 top-0 h-[32rem] w-[32rem] rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="animate-float-slow absolute -right-48 top-40 h-[34rem] w-[34rem] rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="animate-pulse-glow absolute bottom-[-15rem] left-1/3 h-[35rem] w-[35rem] rounded-full bg-violet-600/10 blur-3xl" />

        <div className="absolute inset-x-0 top-0 h-[500px] bg-gradient-to-b from-indigo-500/[0.04] to-transparent" />
      </div>

      {/* NAVIGATION */}
      <header className="relative z-30 px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-5 py-4 shadow-2xl shadow-black/20 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
              <GraduationCap
                size={22}
                className="text-indigo-300"
              />

              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
            </div>

            <div>
              <p className="font-bold tracking-[-0.02em] text-white">
                {APP_CONFIG.shortName}
              </p>

              <p className="mt-0.5 text-xs font-medium text-slate-500">
                {APP_CONFIG.institution}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={() => {
              window.location.href = '/login'
            }}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* HERO */}
      <PageContainer className="relative z-10">
        <section className="flex min-h-[calc(100vh-82px)] flex-col items-center justify-center py-20 text-center">
          {/* BADGE */}
          <div className="animate-fade-up animate-delay-100 mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 shadow-lg shadow-black/10 backdrop-blur-xl">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/15">
              <Sparkles size={12} className="text-cyan-300" />
            </span>

            <span className="text-xs font-semibold tracking-wide text-slate-300 sm:text-sm">
              Built for the next generation of professionals
            </span>
          </div>

          {/* HERO TITLE */}
          <h1 className="animate-fade-up animate-delay-200 max-w-5xl text-5xl font-extrabold leading-[0.92] tracking-[-0.06em] sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="block text-white">Where</span>

            <span className="gradient-text block">
              Connections
            </span>

            <span className="mt-1 block text-slate-300">
              Become Careers.
            </span>
          </h1>

          {/* DESCRIPTION */}
          <p className="animate-fade-up animate-delay-300 mt-8 max-w-2xl text-sm font-medium leading-7 text-slate-400 sm:text-base lg:text-lg">
            Connect with alumni, discover opportunities and build the
            relationships that shape your future.
          </p>

          {/* ACTION BUTTONS */}
          <div className="animate-fade-up animate-delay-400 mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Button
              onClick={() => {
                window.location.href = '/register'
              }}
              className="min-w-[160px]"
            >
              Get Started

              <ArrowRight
                size={17}
                className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Button>

            <button
              type="button"
              onClick={scrollToRoles}
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              Explore the Platform
            </button>
          </div>

          {/* TRUST LINE */}
          <div className="animate-fade-up animate-delay-400 mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-400" />
              Verified Network
            </span>

            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />

            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-400" />
              Career Opportunities
            </span>

            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />

            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-400" />
              Professional Mentorship
            </span>
          </div>

          {/* FOUR ROLE CARDS */}
          <div
            id="platform-roles"
            className="mt-20 grid w-full max-w-7xl scroll-mt-8 grid-cols-1 gap-5 text-left sm:grid-cols-2 xl:grid-cols-4"
          >
            {/* STUDENT CARD */}
            <Card
              hover
              className="group relative overflow-hidden p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30"
            >
              <div className="absolute right-[-3rem] top-[-3rem] h-32 w-32 rounded-full bg-indigo-500/10 blur-3xl transition-all duration-500 group-hover:bg-indigo-500/20" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-400/20 transition-transform duration-300 group-hover:scale-105">
                  <GraduationCap size={23} />
                </div>

                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-300">
                  Students
                </p>

                <h2 className="text-xl font-semibold tracking-[-0.035em] text-white">
                  Discover Your Path
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Connect with verified alumni, discover opportunities
                  and build relationships that move your career forward.
                </p>

                <Link
                  to="/register?role=student"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-indigo-300"
                >
                  Explore opportunities
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </Card>

            {/* ALUMNI CARD */}
            <Card
              hover
              className="group relative overflow-hidden p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30"
            >
              <div className="absolute right-[-3rem] top-[-3rem] h-32 w-32 rounded-full bg-cyan-500/10 blur-3xl transition-all duration-500 group-hover:bg-cyan-500/20" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/20 transition-transform duration-300 group-hover:scale-105">
                  <Users size={23} />
                </div>

                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Alumni
                </p>

                <h2 className="text-xl font-semibold tracking-[-0.035em] text-white">
                  Give Back. Lead.
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Share experience, mentor students and create meaningful
                  professional connections with the next generation.
                </p>

                <Link
                  to="/register?role=alumni"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-cyan-300"
                >
                  Become a mentor
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </Card>

            {/* INSTITUTION CARD */}
            <Card
              hover
              className="group relative overflow-hidden p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/30"
            >
              <div className="absolute right-[-3rem] top-[-3rem] h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl transition-all duration-500 group-hover:bg-emerald-500/20" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/20 transition-transform duration-300 group-hover:scale-105">
                  <Building2 size={23} />
                </div>

                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                  Institutions
                </p>

                <h2 className="text-xl font-semibold tracking-[-0.035em] text-white">
                  Empower Your Campus
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Manage student and alumni networks, verify registrations
                  and strengthen career opportunities across your institution.
                </p>

                <Link
                  to="/register?role=institution"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-emerald-300"
                >
                  Register Institution
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </Card>

            {/* RECRUITER CARD */}
            <Card
              hover
              className="group relative overflow-hidden p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30"
            >
              <div className="absolute right-[-3rem] top-[-3rem] h-32 w-32 rounded-full bg-violet-500/10 blur-3xl transition-all duration-500 group-hover:bg-violet-500/20" />

              <div className="relative">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300 ring-1 ring-violet-400/20 transition-transform duration-300 group-hover:scale-105">
                  <BriefcaseBusiness size={23} />
                </div>

                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-violet-300">
                  Recruiters
                </p>

                <h2 className="text-xl font-semibold tracking-[-0.035em] text-white">
                  Find Future Talent
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Reach eligible students and connect with emerging talent
                  through a focused institutional network.
                </p>

                <Link
                  to="/register?role=recruiter"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-violet-300"
                >
                  Discover talent
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </Card>

            
          </div>

          {/* INSTITUTION FOOTER */}
          <div className="mt-16 flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-600">
            <span className="h-px w-10 bg-white/10" />

            {APP_CONFIG.institution}

            <span className="h-px w-10 bg-white/10" />
          </div>
        </section>
      </PageContainer>
    </div>
  )
}

export default Foundation
