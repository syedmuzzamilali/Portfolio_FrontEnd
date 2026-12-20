import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Award, Code, FileText, GraduationCap,
  LayoutDashboard, LogOut, Mail, Menu, Moon, Plus, Settings, Sun, User, X
} from 'lucide-react'
import { authApi as api, setAdminToken } from '../services/api'
import { useTheme } from '../context/ThemeContext'
import ErrorBoundary from '../components/ErrorBoundary'

const sections = [
  { items: [
    { id: 'dashboard', name: 'Overview', icon: LayoutDashboard }
  ] },
  { name: 'Portfolio', items: [
    { id: 'hero', name: 'Landing section', icon: User, Page: lazy(() => import('../components/HeroManagement')) },
    { id: 'about', name: 'About', icon: User, Page: lazy(() => import('../components/AboutManagement')) },
    { id: 'projects', name: 'Projects', icon: Code, Page: lazy(() => import('../components/ProjectsManagement')) },
    { id: 'skills', name: 'Skills', icon: Award, Page: lazy(() => import('../components/SkillsManagement')) },
    { id: 'certifications', name: 'Certifications', icon: Award, Page: lazy(() => import('../components/CertificationsManagement')) },
    { id: 'experience', name: 'Experience', icon: GraduationCap, Page: lazy(() => import('../components/ExperienceManagement')) },
    { id: 'education', name: 'Education', icon: GraduationCap, Page: lazy(() => import('../components/EducationManagement')) },
    { id: 'institutes', name: 'Institutes', icon: GraduationCap, Page: lazy(() => import('../components/InstitutesManagement')) },
    { id: 'resumes', name: 'Resumes & CVs', icon: FileText, Page: lazy(() => import('../components/ResumeManagement')) }
  ] },
  { name: 'Site', items: [
    { id: 'contacts', name: 'Inbox', icon: Mail, Page: lazy(() => import('../components/MessagesApp')) },
    { id: 'social-contact', name: 'Social & contact', icon: Mail, Page: lazy(() => import('../components/SocialContactManagement')) },
    { id: 'settings', name: 'Settings', icon: Settings, Page: lazy(() => import('../components/SettingsManagement')) }
  ] }
]

function sectionLink(id) {
  return id === 'dashboard' ? '/admin' : `/admin?section=${id}`
}

function Overview() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.get('/admin/overview', { signal: controller.signal })
      .then(response => setData(response.data))
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  const summaries = [
    { label: 'Unread messages', value: data?.unread, id: 'contacts', Icon: Mail },
    { label: 'Projects', value: data?.projects, id: 'projects', Icon: Code },
    { label: 'Skills', value: data?.skills, id: 'skills', Icon: Award },
    { label: 'Certifications', value: data?.certifications, id: 'certifications', Icon: FileText }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-sans text-3xl font-semibold tracking-tight sm:text-4xl">Overview</h1>
        <Link to={`${sectionLink('projects')}&new=1`} className="btn-primary inline-flex min-h-11 items-center gap-2">
          <Plus size={18} aria-hidden="true" />Add project
        </Link>
      </div>
      {failed && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-current p-4" role="alert">
          <p>Could not load the overview.</p>
          <button type="button" className="underline" onClick={() => { setFailed(false); setAttempt(previous => previous + 1) }}>Retry</button>
        </div>
      )}
      {!failed && !data && <p role="status">Loading overview…</p>}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {summaries.map(({ label, value, id, Icon }) => (
          <Link key={id} to={sectionLink(id)} className="rounded-xl border border-ink/10 bg-white p-4 hover:border-ink/40 dark:border-white/10 dark:bg-surface-dark dark:hover:border-white/40 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <Icon size={19} aria-hidden="true" />
              <ArrowRight size={16} aria-hidden="true" />
            </div>
            <div className="mt-5 text-2xl font-semibold tabular-nums sm:text-3xl">{value ?? '—'}</div>
            <p className="mt-1 text-sm">{label}</p>
          </Link>
        ))}
      </div>
      <section className="rounded-xl border border-ink/10 bg-white dark:border-white/10 dark:bg-surface-dark">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <h2 className="text-lg font-semibold">Recent messages</h2>
          <Link to={sectionLink('contacts')} className="text-sm font-medium underline underline-offset-4">Open inbox</Link>
        </header>
        {data?.recent.length === 0 && <p className="border-t border-ink/10 px-5 py-5 text-sm dark:border-white/10">New contact form submissions will appear here.</p>}
        {data?.recent.length > 0 && (
          <ul>
            {data.recent.map(message => (
              <li key={message._id} className="flex flex-wrap items-start justify-between gap-2 border-t border-ink/10 px-5 py-4 dark:border-white/10">
                <div className="min-w-0 break-words">
                  <p className="font-medium">{message.subject}</p>
                  <p className="mt-1 text-sm">{message.name}</p>
                </div>
                <div className="text-sm">{!message.isRead && <span className="mr-3 font-semibold">Unread</span>}
                  <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleDateString()}</time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default function AdminDashboard() {
  const [params] = useSearchParams()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState(false)
  const { darkMode, toggleTheme } = useTheme()
  const content = useRef(null)
  const section = sections.flatMap(group => group.items).find(item => item.id === params.get('section')) || sections[0].items[0]
  const Page = section.Page || Overview

  useEffect(() => { content.current?.focus({ preventScroll: true }) }, [section.id])

  async function signOut() {
    setSigningOut(true)
    setSignOutError(false)
    try {
      await api.post('/auth/logout')
      setAdminToken(null)
    } catch (error) {
      if (error.response?.status !== 401) setSignOutError(true)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-paper-dark dark:text-ink-dark">
      <a href="#workspace-content" className="sr-only focus:not-sr-only focus:block focus:p-3">Skip to workspace content</a>
      <header className="flex items-center justify-between gap-3 border-b border-ink/10 bg-white px-4 py-4 dark:border-white/10 dark:bg-surface-dark lg:hidden">
        <span className="font-semibold">Portfolio Manager</span>
        <button type="button" onClick={() => setMenuOpen(value => !value)} aria-controls="workspace-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} className="rounded-lg border border-ink/10 p-2 dark:border-white/20">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside id="workspace-navigation" className={`${menuOpen ? 'block' : 'hidden'} border-b border-ink/10 bg-white p-4 dark:border-white/10 dark:bg-surface-dark lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r`}>
          <div className="mb-6 hidden px-2 pt-2 text-lg font-semibold lg:block">Portfolio Manager</div>
          <nav aria-label="Portfolio management" className="space-y-5">
            {sections.map(({ name, items }) => (
              <div key={name || 'overview'}>
                {name && <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider opacity-70">{name}</p>}
                <ul className="space-y-1">
                  {items.map(({ id, name: title, icon: Icon }) => (
                    <li key={id}>
                      <Link to={sectionLink(id)} onClick={() => setMenuOpen(false)} aria-current={section.id === id ? 'page' : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${section.id === id ? 'bg-ink font-semibold text-paper dark:bg-ink-dark dark:text-paper-dark' : 'hover:bg-ink/5 dark:hover:bg-white/10'}`}>
                        <Icon size={17} aria-hidden="true" />{title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-6 space-y-1 border-t border-ink/10 pt-4 text-sm dark:border-white/10">
            <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-ink/5 dark:hover:bg-white/10"><ArrowUpRight size={17} aria-hidden="true" />View portfolio</Link>
            <button type="button" onClick={toggleTheme} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-ink/5 dark:hover:bg-white/10">
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}{darkMode ? 'Light mode' : 'Dark mode'}
            </button>
            <button type="button" onClick={signOut} aria-label="Sign out of this session" disabled={signingOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-ink/5 disabled:opacity-50 dark:hover:bg-white/10">
              <LogOut size={17} aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out'}
            </button>
            {signOutError && <p className="px-3 py-2" role="alert">Could not sign out. Try again.</p>}
          </div>
        </aside>
        <main id="workspace-content" ref={content} tabIndex={-1} className="min-w-0 px-4 py-6 outline-none sm:p-8 lg:p-10">
          <ErrorBoundary key={section.id}>
            <Suspense fallback={<p role="status">Loading {section.name.toLowerCase()}…</p>}><Page /></Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
