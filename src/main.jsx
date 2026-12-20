import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { api as publicApi } from './services/api'
import { publishSiteSettings } from './services/siteSettings'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter><App /></BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </HelmetProvider>
  </React.StrictMode>,
)

  // If user visits the site using the www subdomain, redirect to apex to keep
  // a single canonical URL (helps backend/API origin and SEO consistency).
  if (typeof window !== 'undefined') {
    try {
      const host = window.location.hostname || ''
      // Only redirect if host starts with 'www.' and is our domain
      if (/^www\./i.test(host) && host.endsWith('syedmuzzamilali.me')) {
        const newHost = host.replace(/^www\./i, '')
        const newUrl = `${window.location.protocol}//${newHost}${window.location.pathname}${window.location.search}${window.location.hash}`
        // Use replace to avoid keeping the www URL in history
        window.location.replace(newUrl)
      }
    } catch (e) { /* ignore */ }
  }

publicApi.get('/settings').then(({ data }) => {
  if (data.settings?.site) publishSiteSettings(data.settings)
}).catch(() => {
  // Default metadata and branding remain visible when the API is unavailable.
})
