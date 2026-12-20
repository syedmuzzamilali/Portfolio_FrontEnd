import { Routes, Route, useLocation } from 'react-router-dom'
import { useSyncExternalStore, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import { ThemeProvider } from './context/ThemeContext'
import SEO from './components/SEO'
import { getAdminToken, subscribeToAdminSession } from './services/api'
import HeroOrbs from './components/HeroOrbs'

// Lazy load admin components to reduce initial bundle size
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))

// Loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-paper dark:bg-paper-dark">
    <div className="w-12 h-12 border-4 border-accent dark:border-accent-dark border-t-transparent rounded-full animate-spin"></div>
  </div>
)

function App() {
  const token = useSyncExternalStore(subscribeToAdminSession, getAdminToken)
  const location = useLocation()
  const isAdminRoute = /^\/admin\/?$/.test(location.pathname)

  const Content = isAdminRoute ? 'div' : 'main'
  return (
    <ThemeProvider>
      <SEO />
      <div className="min-h-screen bg-paper dark:bg-paper-dark text-ink dark:text-ink-dark relative transition-colors duration-300">

        {!isAdminRoute && <HeroOrbs />}
        {!isAdminRoute && (
          <Navbar />
        )}
        <Content>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/:id" element={<Suspense fallback={<PageLoader />}><ProjectDetail /></Suspense>} />
            <Route
              path="/admin"
              element={
                <Suspense fallback={<PageLoader />}>
                  {token ? (
                    <AdminDashboard />
                  ) : (
                    <AdminLogin />
                  )}
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Content>
        {!isAdminRoute && <Footer />}
      </div>
    </ThemeProvider>
  )
}

export default App
