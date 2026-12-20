import { useEffect, useState } from 'react'
import { authApi as api } from '../services/api'
import { publishSiteSettings } from '../services/siteSettings'

const fields = [
  { id: 'title', label: 'Site title', required: true },
  { id: 'author', label: 'Author' },
  { id: 'description', label: 'Search description', multiline: true },
  { id: 'keywords', label: 'Keywords' }
]

export default function SettingsManagement() {
  const [site, setSite] = useState(null)
  const [draft, setDraft] = useState({})
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api.get('/settings', { signal: controller.signal }).then(({ data }) => {
      setSite(data.settings?.site || {})
    }).catch(() => {
      if (!controller.signal.aborted) setError('Could not load settings.')
    })
    return () => controller.abort()
  }, [attempt])

  function change(field, value) {
    setDraft(previous => ({ ...previous, [field]: value }))
    setMessage('')
  }

  async function upload(field, file) {
    if (!file) return
    setBusy(field)
    setError('')
    try {
      const body = new FormData()
      body.append('image', file)
      const { data } = await api.post('/admin/upload/branding/image', body)
      if (!data.url) throw new Error('Missing uploaded image URL')
      change(field, data.url)
    } catch (failure) {
      setError(failure.response?.data?.message || 'Could not upload the image.')
    } finally {
      setBusy('')
    }
  }

  async function save(event) {
    event.preventDefault()
    if (busy || Object.keys(draft).length === 0) return
    setBusy('save')
    setError('')
    setMessage('')
    try {
      const { data } = await api.post('/admin/settings', { site: draft })
      setSite(data.settings.site)
      setDraft({})
      publishSiteSettings(data.settings)
      setMessage('Settings saved.')
    } catch {
      setError('Could not save settings. Your edits are still here.')
    } finally {
      setBusy('')
    }
  }

  const values = { ...site, ...draft }

  return (
    <section className="max-w-3xl space-y-5">
      <h1 className="font-sans text-3xl font-semibold tracking-tight sm:text-4xl">Settings</h1>
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      {!site && !error && <p role="status">Loading settings…</p>}
      {!site && error && <button type="button" className="btn-secondary" onClick={() => { setError(''); setAttempt(value => value + 1) }}>Retry</button>}
      {site && (
        <form onSubmit={save} className="space-y-5 rounded-xl border border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-surface-dark sm:p-7">
          <fieldset disabled={Boolean(busy)} className="min-w-0 space-y-5 disabled:opacity-70">
            {fields.map(({ id, label, multiline, required }) => {
              const Input = multiline ? 'textarea' : 'input'
              return (
                <label className="block space-y-2" key={id}>
                  <span className="block text-sm font-medium">{label}</span>
                  <Input name={id} className="input-field w-full" value={values[id] || ''} required={required}
                    onChange={event => change(id, event.target.value)} />
                </label>
              )
            })}
            <div className="grid gap-5 sm:grid-cols-2">
              {[['logoUrl', 'Logo'], ['faviconUrl', 'Browser icon']].map(([field, label]) => (
                <div className="min-w-0 space-y-2" key={field}>
                  {values[field] && <img src={values[field]} alt={label} className="h-12 w-12 rounded-md object-contain" />}
                  <label className="block space-y-2">
                    <span className="block text-sm font-medium">{label}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon"
                      className="block max-w-full text-sm"
                      onChange={event => { upload(field, event.target.files[0]); event.target.value = '' }} />
                  </label>
                  {values[field] && <button type="button" className="text-sm underline" onClick={() => change(field, '')}>Remove {label.toLowerCase()}</button>}
                </div>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5 dark:border-white/10">
            <button type="submit" className="btn-primary disabled:opacity-50" disabled={Boolean(busy) || Object.keys(draft).length === 0}>
              {busy === 'save' ? 'Saving…' : 'Save settings'}
            </button>
            <button type="button" className="btn-secondary disabled:opacity-50" onClick={() => { setDraft({}); setError('') }}
              disabled={Boolean(busy) || Object.keys(draft).length === 0}>Discard edits</button>
            {busy && busy !== 'save' && <span role="status" className="text-sm">Uploading image…</span>}
          </div>
        </form>
      )}
    </section>
  )
}
