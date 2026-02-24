import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { Search, AlertCircle, CheckCircle, Loader, Globe } from 'lucide-react'

const STEPS = [
  { id: 'fetch',    label: 'Fetching homepage...' },
  { id: 'basics',   label: 'Extracting dealer info...' },
  { id: 'inventory',label: 'Scanning inventory...' },
  { id: 'tech',     label: 'Detecting tech stack...' },
  { id: 'seo',      label: 'Analyzing SEO...' },
  { id: 'opps',     label: 'Identifying opportunities...' },
  { id: 'done',     label: 'Finalizing report...' },
]

function normalizeUrl(input) {
  let url = input.trim()
  if (!url.startsWith('http')) url = 'https://' + url
  try { return new URL(url).href.replace(/\/$/, '') }
  catch { return null }
}

export default function NewReportPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('idle') // idle | running | error
  const [error, setError] = useState('')
  const [currentStep, setCurrentStep] = useState(0)
  const [stepsDone, setStepsDone] = useState([])

  async function handleSubmit(e) {
    e.preventDefault()
    const normalized = normalizeUrl(url)
    if (!normalized) {
      setError('Please enter a valid dealer URL (e.g. bannerford.com)')
      return
    }

    setStatus('running')
    setError('')
    setCurrentStep(0)
    setStepsDone([])

    try {
      // Create a pending report record
      const { data: report, error: insertErr } = await supabase
        .from('reports')
        .insert({ user_id: user.id, dealer_url: normalized, status: 'running' })
        .select()
        .single()

      if (insertErr) throw insertErr

      // Simulate step progress while the edge function runs
      const stepInterval = setInterval(() => {
        setCurrentStep(prev => {
          const next = Math.min(prev + 1, STEPS.length - 2)
          setStepsDone(d => [...d, STEPS[prev]?.id])
          return next
        })
      }, 2000)

      // Call the scraper edge function
      const { data: fnData, error: fnErr } = await supabase.functions.invoke('scrape', {
        body: { reportId: report.id, url: normalized },
      })

      clearInterval(stepInterval)

      if (fnErr) throw fnErr

      // Mark all steps done
      setStepsDone(STEPS.map(s => s.id))
      setCurrentStep(STEPS.length - 1)

      // Navigate to report
      setTimeout(() => navigate(`/report/${report.id}`), 600)

    } catch (err) {
      console.error(err)
      setStatus('error')
      setError(err.message || 'Something went wrong. Please try again.')
    }
  }

  const EXAMPLES = [
    'bannerford.com',
    'toyotaofcovington.com',
    'autonation.com',
  ]

  return (
    <div className="animate-fade-in max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold mb-1" style={{ color: 'var(--text)' }}>New Report</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Enter a dealership URL to generate a full intelligence report in seconds.
        </p>
      </div>

      {/* Input card */}
      <div className="p-6 rounded-2xl mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <form onSubmit={handleSubmit}>
          <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
            DEALER WEBSITE URL
          </label>
          <div className="flex gap-3">
            <div className="flex-1 flex items-center gap-2 px-3 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <Globe size={16} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
              <input
                type="text"
                value={url}
                onChange={e => { setUrl(e.target.value); setError('') }}
                placeholder="bannerford.com"
                disabled={status === 'running'}
                className="flex-1 bg-transparent py-3 text-sm outline-none"
                style={{ color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={status === 'running' || !url.trim()}
              className="px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2 transition-all flex-shrink-0"
              style={{
                background: status === 'running' || !url.trim() ? 'var(--surface-2)' : '#3b82f6',
                color: status === 'running' || !url.trim() ? 'var(--text-muted)' : 'white',
                cursor: status === 'running' || !url.trim() ? 'not-allowed' : 'pointer',
                border: '1px solid transparent',
              }}
            >
              {status === 'running' ? <Loader size={15} className="animate-spin" /> : <Search size={15} />}
              {status === 'running' ? 'Running...' : 'Run Report'}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 mt-3 text-sm" style={{ color: '#ef4444' }}>
              <AlertCircle size={14} />
              {error}
            </div>
          )}
        </form>

        {/* Example URLs */}
        {status === 'idle' && (
          <div className="mt-4">
            <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map(ex => (
                <button
                  key={ex}
                  onClick={() => setUrl(ex)}
                  className="text-xs px-2.5 py-1 rounded-lg transition-colors"
                  style={{ background: 'var(--surface-2)', color: '#3b82f6', border: '1px solid var(--border)', cursor: 'pointer' }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Progress steps */}
      {status === 'running' && (
        <div className="p-6 rounded-2xl animate-fade-in" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text)' }}>Analyzing dealer site...</h3>
          <div className="space-y-3">
            {STEPS.map((step, i) => {
              const done = stepsDone.includes(step.id)
              const active = i === currentStep && !done
              return (
                <div key={step.id} className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    {done ? (
                      <CheckCircle size={16} style={{ color: '#10b981' }} />
                    ) : active ? (
                      <Loader size={16} className="animate-spin" style={{ color: '#3b82f6' }} />
                    ) : (
                      <div className="w-4 h-4 rounded-full border" style={{ borderColor: 'var(--border)' }} />
                    )}
                  </div>
                  <span className="text-sm" style={{ color: done ? '#10b981' : active ? 'var(--text)' : 'var(--text-muted)' }}>
                    {step.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* What you'll get */}
      {status === 'idle' && (
        <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <h3 className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>WHAT'S INCLUDED IN EACH REPORT</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              '📊 Inventory overview (new/used counts)',
              '🚗 Vehicle make & model breakdown',
              '⚙️ Technology stack (60+ fingerprints)',
              '🔍 SEO audit with letter grade',
              '🎯 Sales opportunities with pitch angles',
              '💰 Price distribution analysis',
              '🏦 Lender mix (Phase 3)',
              '⭐ Reviews & reputation (Phase 2)',
            ].map(item => (
              <div key={item} className="text-xs py-1" style={{ color: 'var(--text-muted)' }}>
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
