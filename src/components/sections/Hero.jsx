import { ArrowUpRight, Facebook, Github, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import { normalizeSocial } from '../../utils/social'
import { projectLinks } from '../../utils/helpers'
import LazyImage from '../LazyImage'

const socialItems = [
  ['github', 'GitHub', Github],
  ['linkedin', 'LinkedIn', Linkedin],
  ['instagram', 'Instagram', Instagram],
  ['youtube', 'YouTube', Youtube],
  ['facebook', 'Facebook', Facebook],
  ['x', 'X', ArrowUpRight]
]

export default function Hero({ data, about, hasProjects }) {
  const name = data?.name || 'Syed Muzzamil Ali'
  const role = data?.role || 'AI Engineer & Full-Stack Developer'
  const tagline = data?.tagline || 'I build web applications with machine learning, language models, and AI agents.'
  const social = normalizeSocial(about?.socialLinks || about?.social || data?.socialLinks)
  const email = about?.email || data?.email
  const phone = about?.phone || data?.phone
  const location = about?.location || data?.location

  return (
    <section className="mx-auto grid max-w-[1400px] items-center gap-8 px-5 pb-10 pt-12 sm:px-8 sm:pb-14 sm:pt-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:px-12 lg:pb-20 lg:pt-24">
      <div className="max-w-3xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-accent-strong dark:text-accent-dark sm:text-sm">{role}</p>
        <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">{name}</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/80 dark:text-ink-dark/80 sm:text-lg lg:text-xl">{tagline}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={hasProjects ? '#projects' : '#contact'} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper hover:bg-accent-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:bg-ink-dark dark:text-paper-dark dark:hover:bg-accent-dark">
            {hasProjects ? 'View work' : 'Get in touch'}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          {hasProjects && <a href="#contact" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Contact</a>}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1 text-gray dark:text-gray-dark">
          {socialItems.map(([key, label, Icon]) => {
            const [url] = projectLinks([social[key] || (key === 'x' ? social.twitter : undefined)])
            return url && (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-11 place-items-center rounded-full hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 dark:hover:bg-white/10">
                <Icon size={18} aria-hidden="true" />
              </a>
            )
          })}
          {email && <a href={`mailto:${email}`} aria-label="Email" className="grid size-11 place-items-center rounded-full hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 dark:hover:bg-white/10"><Mail size={18} aria-hidden="true" /></a>}
          {phone && <a href={`tel:${phone}`} aria-label="Phone" className="grid size-11 place-items-center rounded-full hover:bg-ink/5 focus-visible:outline focus-visible:outline-2 dark:hover:bg-white/10"><Phone size={18} aria-hidden="true" /></a>}
          {location && <p className="flex min-h-11 items-center gap-1.5 text-sm"><MapPin size={15} aria-hidden="true" />{location}</p>}
        </div>
      </div>
      {data?.backgroundImage && (
        <div className="mx-auto aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-arch border border-ink/10 bg-white/40 shadow-medium dark:border-white/10 dark:bg-surface-dark sm:max-w-[290px] lg:max-w-[370px]">
          <LazyImage src={data.backgroundImage} alt={name} className="h-full w-full" imgClassName="object-cover" priority />
        </div>
      )}
    </section>
  )
}
