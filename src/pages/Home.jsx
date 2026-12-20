import { useState, useEffect, useRef, Suspense, lazy } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../services/api'
import ErrorBoundary from '../components/ErrorBoundary'
import SEO from '../components/SEO'
import LazySection from '../components/LazySection'
import Hero from '../components/sections/Hero'

// Lazy load components
const About = lazy(() => import('../components/sections/About'))
const Projects = lazy(() => import('../components/sections/Projects'))
const Skills = lazy(() => import('../components/sections/Skills'))
const Certifications = lazy(() => import('../components/sections/Certifications'))
const Contact = lazy(() => import('../components/sections/Contact'))
const Education = lazy(() => import('../components/sections/Education'))
const Experience = lazy(() => import('../components/sections/Experience'))
const GithubSection = lazy(() => import('../components/GithubSection'))

const Home = () => {
    const { hash, key } = useLocation()
    const lastScroll = useRef(null)
    const [portfolioData, setPortfolioData] = useState({
        hero: null,
        about: {},
        projects: [],
        skills: [],
        resumes: [],
        certifications: [],
        education: [],
        experience: []
    })
    useEffect(() => {
        let active = true
        const resources = [
            ['hero', '/hero'], ['about', '/about'], ['projects', '/projects'],
            ['skills', '/skills'], ['resumes', '/resumes'],
            ['certifications', '/certifications'], ['education', '/education'],
            ['experience', '/experience']
        ]
        resources.forEach(async ([key, path]) => {
            try {
                const response = await api.get(path)
                if (!active) return
                setPortfolioData(previous => {
                    const next = { ...previous, [key]: response.data[key] ?? previous[key] }
                    if (key === 'about' || key === 'resumes') {
                        next.about = { ...next.about, resumes: next.resumes }
                        window.__PORTFOLIO_DATA = { about: next.about }
                    }
                    return next
                })
            } catch (error) {
                console.error('Failed to load ' + key, error)
            }
        })
        return () => { active = false }
    }, [])

    useEffect(() => {
        if (!hash || lastScroll.current === key) return
        const section = document.getElementById(hash.slice(1))
        if (section) {
            lastScroll.current = key
            section.scrollIntoView()
        }
    }, [hash, key, portfolioData])

    return (
        <div className="pt-16">
            {/* Hero Section */}
            <section id="home">
                <SEO
                    title={portfolioData.hero?.title}
                    description={portfolioData.hero?.subtitle}
                />
                <Hero data={portfolioData.hero} about={portfolioData.about} hasProjects={portfolioData.projects.length > 0} />
            </section>

            {/* Projects Section (render only if projects exist) */}
            {portfolioData.projects && portfolioData.projects.length > 0 && (
                <section id="projects" className="scroll-mt-24">
                    <LazySection minHeight="80vh">
                        <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                            <Projects data={portfolioData.projects} skills={portfolioData.skills} />
                        </Suspense>
                    </LazySection>
                </section>
            )}

            {/* About Section */}
            <section id="about">
                <LazySection>
                    <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>}>
                        <ErrorBoundary>
                            <About data={portfolioData.about} />
                        </ErrorBoundary>
                    </Suspense>
                </LazySection>
            </section>

            {/* Experience & Education Section */}
            {(portfolioData.experience?.length > 0 || portfolioData.education?.length > 0) && (
                <section id="experience-education" className="py-16 sm:py-24 lg:py-32 relative overflow-hidden transition-colors duration-300">
                    <LazySection minHeight="80vh">
                        {/* Warm Gradient Background */}
                        <div className="absolute inset-0 -z-10">
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#E6C2A3]/8 via-transparent to-transparent dark:from-[#D4A373]/5" />
                        </div>
                        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-20">
                                {/* Experience Column */}
                                {portfolioData.experience?.length > 0 && (
                                    <div className={`${portfolioData.education?.length === 0 ? 'lg:col-span-2 max-w-4xl mx-auto w-full' : 'lg:col-span-1'}`}>
                                        <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                                            <Experience data={portfolioData.experience} />
                                        </Suspense>
                                    </div>
                                )}

                                {/* Education Column */}
                                {portfolioData.education?.length > 0 && (
                                    <div className={`${portfolioData.experience?.length === 0 ? 'lg:col-span-2 max-w-4xl mx-auto w-full' : 'lg:col-span-1'}`}>
                                        <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                                            <Education data={portfolioData.education} />
                                        </Suspense>
                                    </div>
                                )}
                            </div>
                        </div>
                    </LazySection>
                </section>
            )}

            {/* Skills Section */}
            <section id="skills">
                <LazySection>
                    <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                        <Skills data={portfolioData.skills} />
                    </Suspense>
                </LazySection>
            </section>

            {/* GitHub Section */}
            <section id="github">
                <LazySection>
                    <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                        <GithubSection about={portfolioData.about} />
                    </Suspense>
                </LazySection>
            </section>

            {/* Certifications Section (render only if certifications exist) */}
            {portfolioData.certifications && portfolioData.certifications.length > 0 && (
                <section id="certifications">
                    <LazySection>
                        <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                            <Certifications data={portfolioData.certifications} />
                        </Suspense>
                    </LazySection>
                </section>
            )}

            {/* Contact Section */}
            <section id="contact" className="scroll-mt-24">
                <LazySection>
                    <Suspense fallback={<div className="py-16 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-ink dark:border-ink-dark"></div></div>}>
                        <Contact data={portfolioData.about} />
                    </Suspense>
                </LazySection>
            </section>
        </div>
    )
}

export default Home