'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FiHome,
  FiTarget,
  FiSend,
  FiRefreshCw,
  FiSettings,
  FiUsers,
  FiMail,
  FiTrendingUp,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiPlus,
  FiCheck,
  FiAlertCircle,
  FiPhone,
  FiMapPin,
  FiGlobe,
  FiDollarSign,
  FiCpu,
  FiZap,
  FiActivity,
  FiEdit3,
  FiTrash2,
  FiChevronDown,
  FiChevronUp,
  FiLink,
  FiEye,
  FiSave,
} from 'react-icons/fi'
import { Loader2 } from 'lucide-react'

// --- AGENT IDS ---
const AGENT_SALES_CAMPAIGN_MANAGER = '69999d6d12d8a770613500b3'
const AGENT_OUTREACH_DELIVERY = '69999d6e12d8a770613500b5'
const AGENT_NURTURE_SEQUENCE = '69999d6ffb0ac83a20d5b1f1'

// --- TYPES ---
interface EmailDraft {
  subject_line: string
  email_body: string
  personalization_points: string[]
  pain_point_targeted: string
  tone: string
}

interface Lead {
  company_name: string
  website: string
  industry: string
  employee_count: string
  location: string
  revenue: string
  funding: string
  technologies: string[]
  contact_name: string
  contact_title: string
  contact_email: string
  contact_phone: string
  linkedin_url: string
  enrichment_score: number
  intent_signals: string[]
  email_draft: EmailDraft
}

interface DeliveryResult {
  contact_name: string
  contact_email: string
  company_name: string
  subject_line: string
  status: string
  timestamp: string
  error_message: string
}

interface NurtureAction {
  contact_name: string
  contact_email: string
  company_name: string
  engagement_status: string
  action_taken: string
  follow_up_number: number
  subject_line: string
  email_body: string
  trigger_reason: string
  timestamp: string
}

interface SentLead extends Lead {
  deliveryStatus: string
  deliveryTimestamp: string
  deliveryError: string
}

interface Settings {
  templates: Array<{ name: string; subject: string; body: string }>
  nurtureCadence: { daysBetween: number; maxFollowUps: number }
  icpPresets: Array<{
    name: string
    industries: string[]
    minEmployees: string
    maxEmployees: string
    geography: string
    jobTitles: string[]
    intentKeywords: string[]
  }>
}

type ScreenType = 'dashboard' | 'leadgen' | 'review' | 'nurturing' | 'settings'

// --- SAMPLE DATA ---
const SAMPLE_LEADS: Lead[] = [
  {
    company_name: 'TechFlow Solutions',
    website: 'https://techflow.io',
    industry: 'SaaS / DevOps',
    employee_count: '150-300',
    location: 'San Francisco, CA',
    revenue: '$15M ARR',
    funding: 'Series B - $28M',
    technologies: ['Kubernetes', 'React', 'PostgreSQL', 'AWS'],
    contact_name: 'Sarah Chen',
    contact_title: 'VP of Engineering',
    contact_email: 'sarah.chen@techflow.io',
    contact_phone: '+1 (415) 555-0142',
    linkedin_url: 'https://linkedin.com/in/sarahchen',
    enrichment_score: 87,
    intent_signals: ['Hiring DevOps engineers', 'Evaluating CI/CD tools', 'Recent funding round'],
    email_draft: {
      subject_line: 'Scaling your DevOps pipeline at TechFlow',
      email_body: 'Hi Sarah,\n\nI noticed TechFlow recently closed a Series B and is scaling the engineering team. Congrats!\n\nMany VPs of Engineering in your position struggle with CI/CD pipeline bottlenecks as the team grows from 150 to 300+. Our platform has helped companies like DataStream reduce deployment time by 60%.\n\nWould you be open to a 15-minute call to explore if we could help TechFlow ship faster?\n\nBest,\nAlex',
      personalization_points: ['Series B funding', 'Engineering team growth', 'DevOps hiring signals'],
      pain_point_targeted: 'CI/CD pipeline scaling bottlenecks',
      tone: 'Professional, consultative',
    },
  },
  {
    company_name: 'DataVault Analytics',
    website: 'https://datavault.com',
    industry: 'Data Analytics',
    employee_count: '50-100',
    location: 'Austin, TX',
    revenue: '$8M ARR',
    funding: 'Series A - $12M',
    technologies: ['Python', 'Snowflake', 'dbt', 'Tableau'],
    contact_name: 'Marcus Johnson',
    contact_title: 'CTO',
    contact_email: 'marcus@datavault.com',
    contact_phone: '+1 (512) 555-0198',
    linkedin_url: 'https://linkedin.com/in/marcusjohnson',
    enrichment_score: 72,
    intent_signals: ['Blog post about data quality', 'Job posting for data engineers'],
    email_draft: {
      subject_line: 'Data quality at scale - a challenge for DataVault?',
      email_body: 'Hi Marcus,\n\nI read your recent blog post on data quality challenges. It resonated with many of the CTOs we work with.\n\nAs DataVault scales its analytics platform, maintaining data quality across pipelines becomes increasingly complex. We have helped similar companies automate data validation, reducing errors by 85%.\n\nWould a quick chat make sense to see if this aligns with your roadmap?\n\nCheers,\nAlex',
      personalization_points: ['Blog post on data quality', 'Growing data team'],
      pain_point_targeted: 'Data quality at scale',
      tone: 'Friendly, knowledgeable',
    },
  },
  {
    company_name: 'CloudShift Inc',
    website: 'https://cloudshift.io',
    industry: 'Cloud Infrastructure',
    employee_count: '300-500',
    location: 'Seattle, WA',
    revenue: '$45M ARR',
    funding: 'Series C - $60M',
    technologies: ['Go', 'Terraform', 'GCP', 'Prometheus'],
    contact_name: 'Lisa Park',
    contact_title: 'Director of Platform Engineering',
    contact_email: 'lisa.park@cloudshift.io',
    contact_phone: '+1 (206) 555-0234',
    linkedin_url: 'https://linkedin.com/in/lisapark',
    enrichment_score: 91,
    intent_signals: ['Expanding to multi-cloud', 'Conference speaker on observability', 'G2 review of competitors'],
    email_draft: {
      subject_line: 'Multi-cloud observability for CloudShift',
      email_body: 'Hi Lisa,\n\nYour talk at KubeCon on observability challenges was excellent. The multi-cloud complexity you described is exactly what we help solve.\n\nOur platform gives teams like yours unified visibility across GCP, AWS, and Azure. CloudShift could reduce MTTR by 40% while simplifying your monitoring stack.\n\nI would love to show you a quick demo tailored to your infrastructure. 15 minutes this week?\n\nBest,\nAlex',
      personalization_points: ['KubeCon talk', 'Multi-cloud expansion', 'Observability focus'],
      pain_point_targeted: 'Multi-cloud observability complexity',
      tone: 'Technical, peer-level',
    },
  },
]

const SAMPLE_SENT_LEADS: SentLead[] = [
  {
    ...SAMPLE_LEADS[0],
    deliveryStatus: 'sent',
    deliveryTimestamp: '2025-02-20T10:30:00Z',
    deliveryError: '',
  },
  {
    ...SAMPLE_LEADS[1],
    deliveryStatus: 'sent',
    deliveryTimestamp: '2025-02-20T10:31:00Z',
    deliveryError: '',
  },
]

const SAMPLE_NURTURE_ACTIONS: NurtureAction[] = [
  {
    contact_name: 'Sarah Chen',
    contact_email: 'sarah.chen@techflow.io',
    company_name: 'TechFlow Solutions',
    engagement_status: 'Opened',
    action_taken: 'Sent follow-up #1',
    follow_up_number: 1,
    subject_line: 'Re: Scaling your DevOps pipeline at TechFlow',
    email_body: 'Hi Sarah, just wanted to follow up on my previous email...',
    trigger_reason: 'Email opened twice, no reply after 3 days',
    timestamp: '2025-02-21T09:00:00Z',
  },
]

// --- HELPERS ---
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'text-emerald-400'
  if (score >= 40) return 'text-yellow-400'
  return 'text-red-400'
}

function getScoreBg(score: number): string {
  if (score >= 70) return 'bg-emerald-500'
  if (score >= 40) return 'bg-yellow-500'
  return 'bg-red-500'
}

function getStatusColor(status: string): string {
  const s = status?.toLowerCase() ?? ''
  if (s.includes('sent') || s.includes('delivered')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (s.includes('opened') || s.includes('clicked')) return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  if (s.includes('replied') || s.includes('engaged')) return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  if (s.includes('failed') || s.includes('error') || s.includes('bounced')) return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (s.includes('no response') || s.includes('skipped')) return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  return 'bg-muted text-muted-foreground border-border'
}

function formatTimestamp(ts: string): string {
  if (!ts) return '--'
  try {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ts
  }
}

// --- INLINE COMPONENTS ---

function TagInput({
  tags,
  onChange,
  placeholder,
}: {
  tags: string[]
  onChange: (tags: string[]) => void
  placeholder: string
}) {
  const [inputVal, setInputVal] = useState('')

  const addTag = () => {
    const trimmed = inputVal.trim()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
      setInputVal('')
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder={placeholder}
          className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addTag()
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addTag}
          className="border-border text-foreground hover:bg-muted shrink-0"
        >
          <FiPlus className="h-4 w-4" />
        </Button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag, i) => (
            <Badge key={i} variant="secondary" className="bg-accent/20 text-accent-foreground border border-accent/30 gap-1 pr-1">
              {tag}
              <button
                onClick={() => onChange(tags.filter((_, idx) => idx !== i))}
                className="ml-1 hover:text-red-400 transition-colors"
              >
                <FiX className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

function MetricCard({
  icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  trend?: string
}) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-muted-foreground">{icon}</span>
          {trend && (
            <span className="text-xs text-emerald-400 flex items-center gap-0.5">
              <FiTrendingUp className="h-3 w-3" /> {trend}
            </span>
          )}
        </div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}

function FunnelStage({
  label,
  count,
  width,
  color,
}: {
  label: string
  count: number
  width: string
  color: string
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-20 text-right shrink-0">{label}</span>
      <div className="flex-1 flex items-center gap-2">
        <div
          className={`h-8 rounded ${color} flex items-center justify-center text-xs font-semibold text-white transition-all duration-500`}
          style={{ width }}
        >
          {count}
        </div>
      </div>
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        <p className="text-sm text-muted-foreground">AI agents are working on your request...</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-card border-border">
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-4 w-3/4 bg-muted" />
              <Skeleton className="h-3 w-1/2 bg-muted" />
              <Skeleton className="h-3 w-2/3 bg-muted" />
              <div className="flex gap-2 mt-2">
                <Skeleton className="h-5 w-16 rounded-full bg-muted" />
                <Skeleton className="h-5 w-20 rounded-full bg-muted" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StatusBanner({
  message,
  type,
  onDismiss,
}: {
  message: string
  type: 'success' | 'error' | 'info'
  onDismiss: () => void
}) {
  const bgClass =
    type === 'success'
      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
      : type === 'error'
        ? 'bg-red-500/15 border-red-500/30 text-red-300'
        : 'bg-blue-500/15 border-blue-500/30 text-blue-300'

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${bgClass} mb-4`}>
      {type === 'success' && <FiCheck className="h-4 w-4 shrink-0" />}
      {type === 'error' && <FiAlertCircle className="h-4 w-4 shrink-0" />}
      {type === 'info' && <FiActivity className="h-4 w-4 shrink-0" />}
      <p className="text-sm flex-1">{message}</p>
      <button onClick={onDismiss} className="hover:opacity-70 transition-opacity">
        <FiX className="h-4 w-4" />
      </button>
    </div>
  )
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// =====================================================
// MAIN PAGE COMPONENT
// =====================================================

export default function Page() {
  // --- NAVIGATION ---
  const [activeScreen, setActiveScreen] = useState<ScreenType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // --- SAMPLE DATA TOGGLE ---
  const [showSampleData, setShowSampleData] = useState(false)

  // --- LEAD GENERATION ---
  const [icpIndustries, setIcpIndustries] = useState<string[]>([])
  const [icpMinEmployees, setIcpMinEmployees] = useState('')
  const [icpMaxEmployees, setIcpMaxEmployees] = useState('')
  const [icpGeography, setIcpGeography] = useState('')
  const [icpJobTitles, setIcpJobTitles] = useState<string[]>([])
  const [icpIntentKeywords, setIcpIntentKeywords] = useState<string[]>([])

  // --- LEADS & REVIEW ---
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLeads, setSelectedLeads] = useState<Set<number>>(new Set())
  const [selectedLeadIndex, setSelectedLeadIndex] = useState<number>(0)
  const [emailDrafts, setEmailDrafts] = useState<Record<number, { subject: string; body: string }>>({})
  const [campaignSummary, setCampaignSummary] = useState('')

  // --- DELIVERY ---
  const [sentLeads, setSentLeads] = useState<SentLead[]>([])

  // --- NURTURING ---
  const [nurtureResults, setNurtureResults] = useState<NurtureAction[]>([])
  const [expandedNurtureIndex, setExpandedNurtureIndex] = useState<number | null>(null)

  // --- LOADING & STATUS ---
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isNurturing, setIsNurturing] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // --- SETTINGS ---
  const [settings, setSettings] = useState<Settings>({
    templates: [
      {
        name: 'Default Outreach',
        subject: 'Quick question about {{company}}',
        body: 'Hi {{name}},\n\nI noticed {{personalization}}. I think we could help {{company}} with {{pain_point}}.\n\nWould you be open to a brief chat?\n\nBest,\nYour Name',
      },
    ],
    nurtureCadence: { daysBetween: 3, maxFollowUps: 5 },
    icpPresets: [],
  })
  const [newTemplateName, setNewTemplateName] = useState('')
  const [newTemplateSubject, setNewTemplateSubject] = useState('')
  const [newTemplateBody, setNewTemplateBody] = useState('')
  const [showNewTemplate, setShowNewTemplate] = useState(false)
  const [presetName, setPresetName] = useState('')

  // --- COMPUTED VALUES ---
  const displayLeads = showSampleData && leads.length === 0 ? SAMPLE_LEADS : leads
  const displaySentLeads = showSampleData && sentLeads.length === 0 ? SAMPLE_SENT_LEADS : sentLeads
  const displayNurtureResults = showSampleData && nurtureResults.length === 0 ? SAMPLE_NURTURE_ACTIONS : nurtureResults

  // --- HANDLERS ---
  const handleGenerateLeads = useCallback(async () => {
    if (icpIndustries.length === 0 && !icpGeography && icpJobTitles.length === 0) {
      setStatusMessage({ text: 'Please fill in at least one ICP criterion (industry, geography, or job titles).', type: 'error' })
      return
    }

    setIsGenerating(true)
    setActiveAgentId(AGENT_SALES_CAMPAIGN_MANAGER)
    setStatusMessage({ text: 'AI agents are researching leads, enriching data, and drafting outreach...', type: 'info' })

    const message = `Generate leads and draft outreach emails for the following ICP criteria:
- Industries: ${icpIndustries.length > 0 ? icpIndustries.join(', ') : 'Any'}
- Company Size: ${icpMinEmployees || '10'} to ${icpMaxEmployees || '10000'} employees
- Geography: ${icpGeography || 'Global'}
- Target Job Titles: ${icpJobTitles.length > 0 ? icpJobTitles.join(', ') : 'Decision makers'}
- Intent Signals: ${icpIntentKeywords.length > 0 ? icpIntentKeywords.join(', ') : 'Active buyer signals'}

Please find matching prospects, enrich their data, and draft personalized outreach emails for each lead.`

    try {
      const result = await callAIAgent(message, AGENT_SALES_CAMPAIGN_MANAGER)
      setActiveAgentId(null)

      if (result?.success) {
        const data = result?.response?.result
        const campaignResults = data?.campaign_results ?? data
        const parsedLeads = Array.isArray(campaignResults?.leads)
          ? campaignResults.leads
          : []

        if (parsedLeads.length > 0) {
          setLeads(parsedLeads)
          setCampaignSummary(campaignResults?.campaign_summary ?? '')
          const drafts: Record<number, { subject: string; body: string }> = {}
          parsedLeads.forEach((lead: Lead, idx: number) => {
            drafts[idx] = {
              subject: lead?.email_draft?.subject_line ?? '',
              body: lead?.email_draft?.email_body ?? '',
            }
          })
          setEmailDrafts(drafts)
          setSelectedLeadIndex(0)
          setStatusMessage({
            text: `Successfully generated ${parsedLeads.length} leads with personalized outreach drafts!`,
            type: 'success',
          })
          setActiveScreen('review')
        } else {
          const rawText = result?.response?.message ?? result?.raw_response ?? ''
          setStatusMessage({
            text: rawText
              ? `Agent responded but no structured leads found. Response: ${String(rawText).slice(0, 200)}`
              : 'No leads found matching your criteria. Try broadening your search.',
            type: 'error',
          })
        }
      } else {
        setStatusMessage({
          text: result?.error ?? 'Failed to generate leads. Please try again.',
          type: 'error',
        })
      }
    } catch (err) {
      setActiveAgentId(null)
      setStatusMessage({ text: 'Network error while generating leads. Please try again.', type: 'error' })
    }

    setIsGenerating(false)
  }, [icpIndustries, icpMinEmployees, icpMaxEmployees, icpGeography, icpJobTitles, icpIntentKeywords])

  const handleSendEmails = useCallback(async () => {
    const selectedArray = Array.from(selectedLeads)
    if (selectedArray.length === 0) {
      setStatusMessage({ text: 'Please select at least one lead to send outreach.', type: 'error' })
      return
    }

    setIsSending(true)
    setActiveAgentId(AGENT_OUTREACH_DELIVERY)
    setStatusMessage({ text: `Sending ${selectedArray.length} outreach emails via Gmail...`, type: 'info' })

    const emailDetails = selectedArray
      .map((idx, i) => {
        const lead = displayLeads[idx]
        const draft = emailDrafts[idx]
        if (!lead || !draft) return ''
        return `Email ${i + 1}:
- To: ${lead.contact_email ?? 'unknown'}
- Name: ${lead.contact_name ?? 'Contact'}
- Company: ${lead.company_name ?? 'Company'}
- Subject: ${draft.subject}
- Body: ${draft.body}`
      })
      .filter(Boolean)
      .join('\n\n')

    const message = `Please send the following approved outreach emails via Gmail:\n\n${emailDetails}\n\nSend each email and report the delivery status.`

    try {
      const result = await callAIAgent(message, AGENT_OUTREACH_DELIVERY)
      setActiveAgentId(null)

      if (result?.success) {
        const data = result?.response?.result
        const report = data?.delivery_report ?? data
        const results = Array.isArray(report?.results) ? report.results : []

        const newSentLeads: SentLead[] = selectedArray.map((idx) => {
          const lead = displayLeads[idx]
          const deliveryResult = results.find(
            (r: DeliveryResult) =>
              r?.contact_email === lead?.contact_email || r?.company_name === lead?.company_name
          )
          return {
            ...lead,
            deliveryStatus: deliveryResult?.status ?? 'sent',
            deliveryTimestamp: deliveryResult?.timestamp ?? new Date().toISOString(),
            deliveryError: deliveryResult?.error_message ?? '',
          }
        })

        setSentLeads((prev) => [...prev, ...newSentLeads])
        setSelectedLeads(new Set())
        setStatusMessage({
          text: `${report?.total_sent ?? selectedArray.length} emails sent successfully! ${report?.total_failed ?? 0} failed. ${report?.summary ?? ''}`,
          type: (report?.total_failed ?? 0) > 0 ? 'error' : 'success',
        })
      } else {
        setStatusMessage({
          text: result?.error ?? 'Failed to send emails. Please try again.',
          type: 'error',
        })
      }
    } catch (err) {
      setActiveAgentId(null)
      setStatusMessage({ text: 'Network error while sending emails. Please try again.', type: 'error' })
    }

    setIsSending(false)
  }, [selectedLeads, displayLeads, emailDrafts])

  const handleRunNurture = useCallback(async () => {
    if (displaySentLeads.length === 0) {
      setStatusMessage({ text: 'No contacted leads to nurture. Send outreach emails first.', type: 'error' })
      return
    }

    setIsNurturing(true)
    setActiveAgentId(AGENT_NURTURE_SEQUENCE)
    setStatusMessage({ text: 'Running nurture sequences for contacted leads...', type: 'info' })

    const leadDetails = displaySentLeads
      .map(
        (lead) => `Lead: ${lead.contact_name ?? 'Unknown'} at ${lead.company_name ?? 'Unknown'}
Email: ${lead.contact_email ?? 'unknown'}
Original Subject: ${emailDrafts[0]?.subject ?? lead?.email_draft?.subject_line ?? 'Outreach'}
Outreach Date: ${lead.deliveryTimestamp ?? 'Recent'}
Current Status: ${lead.deliveryStatus ?? 'sent'}`
      )
      .join('\n\n')

    const message = `Please analyze the following contacted leads and run appropriate nurture sequences:\n\n${leadDetails}\n\nFor each lead that needs follow-up, generate and send appropriate nurture emails based on their engagement signals.`

    try {
      const result = await callAIAgent(message, AGENT_NURTURE_SEQUENCE)
      setActiveAgentId(null)

      if (result?.success) {
        const data = result?.response?.result
        const report = data?.nurture_report ?? data
        const actions = Array.isArray(report?.actions) ? report.actions : []

        if (actions.length > 0) {
          setNurtureResults((prev) => [...prev, ...actions])
        }
        setStatusMessage({
          text: `Nurture complete: ${report?.follow_ups_sent ?? actions.length} follow-ups sent, ${report?.leads_skipped ?? 0} skipped. ${report?.summary ?? ''}`,
          type: 'success',
        })
      } else {
        setStatusMessage({
          text: result?.error ?? 'Failed to run nurture sequence. Please try again.',
          type: 'error',
        })
      }
    } catch (err) {
      setActiveAgentId(null)
      setStatusMessage({ text: 'Network error during nurture sequence. Please try again.', type: 'error' })
    }

    setIsNurturing(false)
  }, [displaySentLeads, emailDrafts])

  const toggleLeadSelection = (idx: number) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) {
        next.delete(idx)
      } else {
        next.add(idx)
      }
      return next
    })
  }

  const toggleAllLeads = () => {
    if (selectedLeads.size === displayLeads.length) {
      setSelectedLeads(new Set())
    } else {
      setSelectedLeads(new Set(displayLeads.map((_, i) => i)))
    }
  }

  // --- NAVIGATION ITEMS ---
  const navItems: Array<{ id: ScreenType; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="h-5 w-5" /> },
    { id: 'leadgen', label: 'Lead Generation', icon: <FiTarget className="h-5 w-5" /> },
    { id: 'review', label: 'Review & Send', icon: <FiSend className="h-5 w-5" /> },
    { id: 'nurturing', label: 'Nurturing', icon: <FiRefreshCw className="h-5 w-5" /> },
    { id: 'settings', label: 'Settings', icon: <FiSettings className="h-5 w-5" /> },
  ]

  // =====================================================
  // SCREEN: DASHBOARD
  // =====================================================
  function renderDashboard() {
    const totalLeads = displayLeads.length
    const totalSent = displaySentLeads.length
    const totalNurtured = displayNurtureResults.length

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Overview of your B2B sales pipeline</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard
            icon={<FiUsers className="h-5 w-5" />}
            label="Leads Generated"
            value={totalLeads}
            trend={totalLeads > 0 ? '+' + totalLeads : undefined}
          />
          <MetricCard
            icon={<FiMail className="h-5 w-5" />}
            label="Emails Sent"
            value={totalSent}
            trend={totalSent > 0 ? '+' + totalSent : undefined}
          />
          <MetricCard
            icon={<FiEye className="h-5 w-5" />}
            label="Open Rate"
            value={showSampleData ? '42%' : '--'}
          />
          <MetricCard
            icon={<FiSend className="h-5 w-5" />}
            label="Reply Rate"
            value={showSampleData ? '12%' : '--'}
          />
          <MetricCard
            icon={<FiTrendingUp className="h-5 w-5" />}
            label="Meetings Booked"
            value={showSampleData ? '3' : '0'}
          />
        </div>

        {/* Pipeline Funnel */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Pipeline Funnel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <FunnelStage label="Researched" count={totalLeads || (showSampleData ? 3 : 0)} width="100%" color="bg-emerald-600" />
            <FunnelStage label="Enriched" count={totalLeads || (showSampleData ? 3 : 0)} width="90%" color="bg-emerald-500" />
            <FunnelStage label="Contacted" count={totalSent || (showSampleData ? 2 : 0)} width="70%" color="bg-teal-500" />
            <FunnelStage label="Engaged" count={showSampleData ? 1 : Math.min(totalNurtured, totalSent)} width="40%" color="bg-cyan-500" />
            <FunnelStage label="Converted" count={showSampleData ? 0 : 0} width="15%" color="bg-blue-500" />
          </CardContent>
        </Card>

        {/* Recent Activity & CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-48">
                {displaySentLeads.length > 0 || showSampleData ? (
                  <div className="space-y-3">
                    {displaySentLeads.map((lead, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                          <FiMail className="h-4 w-4 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground truncate">
                            Sent outreach to <span className="font-medium">{lead.contact_name ?? 'Contact'}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">{lead.company_name} - {formatTimestamp(lead.deliveryTimestamp)}</p>
                        </div>
                        <Badge className={`text-[10px] ${getStatusColor(lead.deliveryStatus)} border`}>
                          {lead.deliveryStatus ?? 'sent'}
                        </Badge>
                      </div>
                    ))}
                    {displayNurtureResults.map((action, i) => (
                      <div key={`n-${i}`} className="flex items-center gap-3 text-sm">
                        <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                          <FiRefreshCw className="h-4 w-4 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground truncate">
                            {action.action_taken ?? 'Follow-up'} - <span className="font-medium">{action.contact_name ?? 'Contact'}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">{action.company_name} - {formatTimestamp(action.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-8">
                    <FiActivity className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No activity yet.</p>
                    <p className="text-xs text-muted-foreground mt-1">Generate leads to get started.</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="bg-card border-border flex flex-col items-center justify-center p-8">
            <div className="text-center space-y-4">
              <div className="h-14 w-14 mx-auto rounded-full bg-accent/20 flex items-center justify-center">
                <FiTarget className="h-7 w-7 text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Ready to find new prospects?</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Define your ideal customer profile and let AI research, enrich, and draft personalized outreach for each lead.
              </p>
              <Button
                onClick={() => setActiveScreen('leadgen')}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6"
              >
                <FiZap className="h-4 w-4 mr-2" />
                Generate Leads & Draft Outreach
              </Button>
            </div>
          </Card>
        </div>

        {/* Agent Info */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground">AI Agent Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { name: 'Sales Campaign Manager', id: AGENT_SALES_CAMPAIGN_MANAGER, desc: 'Lead research, enrichment & drafting' },
                { name: 'Outreach Delivery', id: AGENT_OUTREACH_DELIVERY, desc: 'Gmail email sending' },
                { name: 'Nurture Sequence', id: AGENT_NURTURE_SEQUENCE, desc: 'Follow-up automation' },
              ].map((agent) => (
                <div
                  key={agent.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${activeAgentId === agent.id ? 'border-accent bg-accent/10' : 'border-border bg-secondary/30'}`}
                >
                  <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-accent animate-pulse' : 'bg-muted-foreground/40'}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{agent.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // =====================================================
  // SCREEN: LEAD GENERATION
  // =====================================================
  function renderLeadGen() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Lead Generation</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Define your Ideal Customer Profile (ICP). Our AI agents will research prospects, enrich their data, and draft personalized outreach.
          </p>
        </div>

        {isGenerating ? (
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  <div>
                    <p className="text-sm font-medium text-foreground">AI Agents Working</p>
                    <p className="text-xs text-muted-foreground">This may take 1-3 minutes as multiple agents collaborate...</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    Lead Research Agent -- Finding matching companies
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-accent/60 animate-pulse" />
                    Lead Enrichment Agent -- Enriching company and contact data
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-accent/30 animate-pulse" />
                    Outreach Copywriter -- Drafting personalized emails
                  </div>
                </div>
                <SkeletonLoader />
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <FiTarget className="h-5 w-5 text-accent" />
                ICP Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Industries */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Target Industries</Label>
                  <TagInput
                    tags={icpIndustries}
                    onChange={setIcpIndustries}
                    placeholder="e.g. SaaS, FinTech, HealthTech..."
                  />
                </div>

                {/* Job Titles */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Job Title Keywords</Label>
                  <TagInput
                    tags={icpJobTitles}
                    onChange={setIcpJobTitles}
                    placeholder="e.g. VP Engineering, CTO, Director..."
                  />
                </div>

                {/* Company Size */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Company Size (Employees)</Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      type="number"
                      value={icpMinEmployees}
                      onChange={(e) => setIcpMinEmployees(e.target.value)}
                      placeholder="Min (e.g. 50)"
                      className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                    <span className="text-muted-foreground text-sm">to</span>
                    <Input
                      type="number"
                      value={icpMaxEmployees}
                      onChange={(e) => setIcpMaxEmployees(e.target.value)}
                      placeholder="Max (e.g. 500)"
                      className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                {/* Geography */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Geography / Region</Label>
                  <Input
                    value={icpGeography}
                    onChange={(e) => setIcpGeography(e.target.value)}
                    placeholder="e.g. United States, Europe, San Francisco..."
                    className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Intent Signals */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Intent Signal Keywords</Label>
                <TagInput
                  tags={icpIntentKeywords}
                  onChange={setIcpIntentKeywords}
                  placeholder="e.g. hiring engineers, evaluating tools, recent funding..."
                />
              </div>

              <Separator className="bg-border" />

              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  The AI will find prospects, enrich their profiles, score them, and draft personalized outreach emails.
                </p>
                <Button
                  onClick={handleGenerateLeads}
                  disabled={isGenerating}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <FiZap className="h-4 w-4 mr-2" /> Generate Leads & Draft Outreach
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saved ICP Presets */}
        {Array.isArray(settings.icpPresets) && settings.icpPresets.length > 0 && (
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Saved ICP Presets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {settings.icpPresets.map((preset, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIcpIndustries(preset.industries)
                      setIcpMinEmployees(preset.minEmployees)
                      setIcpMaxEmployees(preset.maxEmployees)
                      setIcpGeography(preset.geography)
                      setIcpJobTitles(preset.jobTitles)
                      setIcpIntentKeywords(preset.intentKeywords)
                    }}
                    className="border-border text-foreground hover:bg-muted"
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // =====================================================
  // SCREEN: REVIEW & SEND
  // =====================================================
  function renderReview() {
    const currentLead = displayLeads[selectedLeadIndex]
    const currentDraft = emailDrafts[selectedLeadIndex] ?? {
      subject: currentLead?.email_draft?.subject_line ?? '',
      body: currentLead?.email_draft?.email_body ?? '',
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Review & Send</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Review enriched leads and edit outreach drafts before sending.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {selectedLeads.size > 0 && (
              <Badge variant="secondary" className="bg-accent/20 text-accent border-accent/30">
                {selectedLeads.size} selected
              </Badge>
            )}
            <Button
              onClick={handleSendEmails}
              disabled={isSending || selectedLeads.size === 0}
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <FiSend className="h-4 w-4 mr-2" /> Approve & Send Selected
                </>
              )}
            </Button>
          </div>
        </div>

        {campaignSummary && (
          <Card className="bg-accent/10 border-accent/30">
            <CardContent className="p-4">
              <div className="text-sm text-foreground">{renderMarkdown(campaignSummary)}</div>
            </CardContent>
          </Card>
        )}

        {displayLeads.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <FiUsers className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No leads generated yet</h3>
              <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                Go to Lead Generation to define your ICP criteria and let AI agents find and enrich prospects.
              </p>
              <Button
                onClick={() => setActiveScreen('leadgen')}
                variant="outline"
                className="border-border text-foreground hover:bg-muted"
              >
                <FiTarget className="h-4 w-4 mr-2" /> Go to Lead Generation
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Lead list */}
            <div className="lg:col-span-4">
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">
                      Leads ({displayLeads.length})
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedLeads.size === displayLeads.length && displayLeads.length > 0}
                        onCheckedChange={toggleAllLeads}
                      />
                      <span className="text-xs text-muted-foreground">All</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[calc(100vh-320px)]">
                    <div className="space-y-0">
                      {displayLeads.map((lead, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-3 p-3 border-b border-border cursor-pointer transition-colors ${selectedLeadIndex === idx ? 'bg-accent/10' : 'hover:bg-muted/50'}`}
                          onClick={() => setSelectedLeadIndex(idx)}
                        >
                          <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedLeads.has(idx)}
                              onCheckedChange={() => toggleLeadSelection(idx)}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-foreground truncate">{lead.contact_name ?? 'Unknown Contact'}</p>
                              <span className={`text-xs font-bold ${getScoreColor(lead.enrichment_score ?? 0)}`}>
                                {lead.enrichment_score ?? 0}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground truncate">{lead.contact_title ?? 'Title unknown'}</p>
                            <p className="text-xs text-muted-foreground truncate">{lead.company_name ?? 'Company unknown'}</p>
                            {Array.isArray(lead.intent_signals) && lead.intent_signals.length > 0 && (
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {lead.intent_signals.slice(0, 2).map((sig, si) => (
                                  <Badge key={si} variant="secondary" className="text-[9px] py-0 px-1.5 bg-accent/10 text-accent border-accent/20">
                                    {sig}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* Right: Lead detail + email editor */}
            <div className="lg:col-span-8 space-y-4">
              {currentLead ? (
                <>
                  {/* Lead Profile */}
                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg font-semibold">{currentLead.contact_name ?? 'Unknown Contact'}</CardTitle>
                          <p className="text-sm text-muted-foreground">{currentLead.contact_title ?? ''} at {currentLead.company_name ?? ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Enrichment Score</p>
                            <p className={`text-xl font-bold ${getScoreColor(currentLead.enrichment_score ?? 0)}`}>
                              {currentLead.enrichment_score ?? 0}
                            </p>
                          </div>
                          <div className="w-2 h-12 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`w-full transition-all ${getScoreBg(currentLead.enrichment_score ?? 0)}`}
                              style={{ height: `${currentLead.enrichment_score ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <FiMail className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground truncate">{currentLead.contact_email ?? '--'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiPhone className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground truncate">{currentLead.contact_phone ?? '--'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiMapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground truncate">{currentLead.location ?? '--'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiGlobe className="h-4 w-4 text-muted-foreground shrink-0" />
                          {currentLead.website ? (
                            <a href={currentLead.website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline truncate">
                              {currentLead.website}
                            </a>
                          ) : (
                            <span className="text-foreground">--</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiLink className="h-4 w-4 text-muted-foreground shrink-0" />
                          {currentLead.linkedin_url ? (
                            <a href={currentLead.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline truncate">
                              LinkedIn
                            </a>
                          ) : (
                            <span className="text-foreground">--</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <FiUsers className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground">{currentLead.employee_count ?? '--'} employees</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiDollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground">{currentLead.revenue ?? '--'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiTrendingUp className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground">{currentLead.funding ?? '--'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiTarget className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-foreground">{currentLead.industry ?? '--'}</span>
                        </div>
                      </div>

                      {/* Technologies */}
                      {Array.isArray(currentLead.technologies) && currentLead.technologies.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                            <FiCpu className="h-3 w-3" /> Technologies
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {currentLead.technologies.map((tech, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-border text-foreground">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Intent Signals */}
                      {Array.isArray(currentLead.intent_signals) && currentLead.intent_signals.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                            <FiZap className="h-3 w-3" /> Intent Signals
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {currentLead.intent_signals.map((sig, i) => (
                              <Badge key={i} variant="secondary" className="text-xs bg-accent/10 text-accent border border-accent/20">
                                {sig}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Email Draft Metadata */}
                      {currentLead.email_draft && (
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-xs text-muted-foreground">Pain Point Targeted</p>
                            <p className="text-sm text-foreground">{currentLead.email_draft.pain_point_targeted ?? '--'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Tone</p>
                            <p className="text-sm text-foreground">{currentLead.email_draft.tone ?? '--'}</p>
                          </div>
                          {Array.isArray(currentLead.email_draft.personalization_points) && currentLead.email_draft.personalization_points.length > 0 && (
                            <div className="col-span-2">
                              <p className="text-xs text-muted-foreground mb-1">Personalization Points</p>
                              <div className="flex flex-wrap gap-1.5">
                                {currentLead.email_draft.personalization_points.map((pt, i) => (
                                  <Badge key={i} variant="outline" className="text-[10px] border-border text-muted-foreground">
                                    {pt}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Email Draft Editor */}
                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <FiEdit3 className="h-4 w-4 text-accent" />
                        Outreach Email Draft
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Subject Line</Label>
                        <Input
                          value={currentDraft.subject}
                          onChange={(e) =>
                            setEmailDrafts((prev) => ({
                              ...prev,
                              [selectedLeadIndex]: { ...currentDraft, subject: e.target.value },
                            }))
                          }
                          className="bg-secondary border-border text-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Email Body</Label>
                        <Textarea
                          value={currentDraft.body}
                          onChange={(e) =>
                            setEmailDrafts((prev) => ({
                              ...prev,
                              [selectedLeadIndex]: { ...currentDraft, body: e.target.value },
                            }))
                          }
                          rows={10}
                          className="bg-secondary border-border text-foreground resize-y"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground flex-1">
                          To: {currentLead.contact_email ?? 'unknown'} | Edit the subject and body above, then select and send.
                        </p>
                        {!selectedLeads.has(selectedLeadIndex) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleLeadSelection(selectedLeadIndex)}
                            className="border-accent text-accent hover:bg-accent/10"
                          >
                            <FiCheck className="h-3 w-3 mr-1" /> Select for Sending
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="bg-card border-border">
                  <CardContent className="flex items-center justify-center py-16">
                    <p className="text-muted-foreground text-sm">Select a lead from the list to view details and edit their outreach email.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // =====================================================
  // SCREEN: NURTURING
  // =====================================================
  function renderNurturing() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Lead Nurturing</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Track engagement and automate follow-up sequences for contacted leads.
            </p>
          </div>
          <Button
            onClick={handleRunNurture}
            disabled={isNurturing || displaySentLeads.length === 0}
            className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
          >
            {isNurturing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Running...
              </>
            ) : (
              <>
                <FiRefreshCw className="h-4 w-4 mr-2" /> Run Nurture Sequence
              </>
            )}
          </Button>
        </div>

        {/* Contacted Leads Table */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Contacted Leads ({displaySentLeads.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {displaySentLeads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <FiMail className="h-10 w-10 text-muted-foreground mb-3" />
                <h3 className="text-base font-semibold text-foreground mb-1">No contacts yet</h3>
                <p className="text-sm text-muted-foreground text-center max-w-sm">
                  Send outreach emails from the Review & Send screen. Contacted leads will appear here for nurturing.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Company</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Outreach Date</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Last Action</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Nurture Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displaySentLeads.map((lead, idx) => {
                      const nurtureActions = displayNurtureResults.filter(
                        (a) => a.contact_email === lead.contact_email
                      )
                      const latestAction = nurtureActions.length > 0 ? nurtureActions[nurtureActions.length - 1] : null
                      return (
                        <tr key={idx} className="border-b border-border hover:bg-muted/20 transition-colors">
                          <td className="p-3">
                            <p className="font-medium text-foreground">{lead.contact_name ?? '--'}</p>
                            <p className="text-xs text-muted-foreground">{lead.contact_email ?? '--'}</p>
                          </td>
                          <td className="p-3 text-foreground">{lead.company_name ?? '--'}</td>
                          <td className="p-3 text-muted-foreground">{formatTimestamp(lead.deliveryTimestamp)}</td>
                          <td className="p-3">
                            <Badge className={`text-[10px] ${getStatusColor(latestAction?.engagement_status ?? lead.deliveryStatus)} border`}>
                              {latestAction?.engagement_status ?? lead.deliveryStatus ?? 'Sent'}
                            </Badge>
                          </td>
                          <td className="p-3 text-muted-foreground text-xs">{latestAction?.action_taken ?? 'Initial outreach sent'}</td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-[10px] border-border">
                              {latestAction ? `Follow-up #${latestAction.follow_up_number ?? 1}` : 'Stage 1'}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Nurture Log */}
        {displayNurtureResults.length > 0 && (
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Nurture Activity Log</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="max-h-96">
                <div className="divide-y divide-border">
                  {displayNurtureResults.map((action, idx) => (
                    <div key={idx} className="p-4">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => setExpandedNurtureIndex(expandedNurtureIndex === idx ? null : idx)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                            <FiRefreshCw className="h-4 w-4 text-purple-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {action.action_taken ?? 'Follow-up'} - {action.contact_name ?? 'Contact'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {action.company_name ?? ''} | {action.trigger_reason ?? ''} | {formatTimestamp(action.timestamp)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`text-[10px] ${getStatusColor(action.engagement_status)} border`}>
                            {action.engagement_status ?? '--'}
                          </Badge>
                          {expandedNurtureIndex === idx ? (
                            <FiChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <FiChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                      {expandedNurtureIndex === idx && (
                        <div className="mt-3 ml-11 space-y-3 bg-muted/30 rounded-lg p-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Subject</p>
                            <p className="text-sm text-foreground">{action.subject_line ?? '--'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Email Body</p>
                            <div className="text-sm text-foreground mt-1">
                              {renderMarkdown(action.email_body ?? '')}
                            </div>
                          </div>
                          <div className="flex gap-4 text-xs">
                            <div>
                              <span className="text-muted-foreground">Follow-up #:</span>{' '}
                              <span className="text-foreground">{action.follow_up_number ?? '--'}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">To:</span>{' '}
                              <span className="text-foreground">{action.contact_email ?? '--'}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // =====================================================
  // SCREEN: SETTINGS
  // =====================================================
  function renderSettings() {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure templates, cadence, and integrations.</p>
        </div>

        {/* Email Templates */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Email Templates</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowNewTemplate(!showNewTemplate)}
                className="border-border text-foreground hover:bg-muted"
              >
                <FiPlus className="h-3 w-3 mr-1" /> New Template
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {showNewTemplate && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border border-border">
                <Input
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="Template name"
                  className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                />
                <Input
                  value={newTemplateSubject}
                  onChange={(e) => setNewTemplateSubject(e.target.value)}
                  placeholder="Subject line template"
                  className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                />
                <Textarea
                  value={newTemplateBody}
                  onChange={(e) => setNewTemplateBody(e.target.value)}
                  placeholder="Email body template. Use {{name}}, {{company}}, {{pain_point}} as placeholders."
                  rows={5}
                  className="bg-secondary border-border text-foreground placeholder:text-muted-foreground resize-y"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowNewTemplate(false)
                      setNewTemplateName('')
                      setNewTemplateSubject('')
                      setNewTemplateBody('')
                    }}
                    className="border-border text-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (newTemplateName.trim()) {
                        setSettings((prev) => ({
                          ...prev,
                          templates: [
                            ...prev.templates,
                            { name: newTemplateName, subject: newTemplateSubject, body: newTemplateBody },
                          ],
                        }))
                        setShowNewTemplate(false)
                        setNewTemplateName('')
                        setNewTemplateSubject('')
                        setNewTemplateBody('')
                      }
                    }}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    <FiSave className="h-3 w-3 mr-1" /> Save
                  </Button>
                </div>
              </div>
            )}

            {Array.isArray(settings.templates) && settings.templates.map((template, idx) => (
              <div key={idx} className="p-4 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">{template.name}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setSettings((prev) => ({
                        ...prev,
                        templates: prev.templates.filter((_, i) => i !== idx),
                      }))
                    }}
                    className="text-muted-foreground hover:text-red-400 h-7 w-7 p-0"
                  >
                    <FiTrash2 className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mb-1">Subject: {template.subject}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{template.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Nurture Cadence */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Nurture Cadence</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Days Between Follow-ups</Label>
                <Input
                  type="number"
                  value={settings.nurtureCadence.daysBetween}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      nurtureCadence: {
                        ...prev.nurtureCadence,
                        daysBetween: parseInt(e.target.value) || 3,
                      },
                    }))
                  }
                  min={1}
                  max={30}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Max Follow-ups Per Lead</Label>
                <Input
                  type="number"
                  value={settings.nurtureCadence.maxFollowUps}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      nurtureCadence: {
                        ...prev.nurtureCadence,
                        maxFollowUps: parseInt(e.target.value) || 5,
                      },
                    }))
                  }
                  min={1}
                  max={20}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ICP Presets */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Save Current ICP as Preset</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name (e.g. Enterprise SaaS)"
                className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
              <Button
                onClick={() => {
                  if (presetName.trim()) {
                    setSettings((prev) => ({
                      ...prev,
                      icpPresets: [
                        ...prev.icpPresets,
                        {
                          name: presetName,
                          industries: icpIndustries,
                          minEmployees: icpMinEmployees,
                          maxEmployees: icpMaxEmployees,
                          geography: icpGeography,
                          jobTitles: icpJobTitles,
                          intentKeywords: icpIntentKeywords,
                        },
                      ],
                    }))
                    setPresetName('')
                    setStatusMessage({ text: `ICP preset "${presetName}" saved!`, type: 'success' })
                  }
                }}
                variant="outline"
                className="border-border text-foreground hover:bg-muted shrink-0"
              >
                <FiSave className="h-4 w-4 mr-1" /> Save
              </Button>
            </div>
            {Array.isArray(settings.icpPresets) && settings.icpPresets.length > 0 && (
              <div className="mt-3 space-y-2">
                {settings.icpPresets.map((preset, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border">
                    <div>
                      <p className="text-sm font-medium text-foreground">{preset.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {[
                          preset.industries?.length > 0 ? preset.industries.join(', ') : null,
                          preset.geography || null,
                          preset.jobTitles?.length > 0 ? preset.jobTitles.join(', ') : null,
                        ]
                          .filter(Boolean)
                          .join(' | ') || 'No criteria set'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSettings((prev) => ({
                          ...prev,
                          icpPresets: prev.icpPresets.filter((_, idx) => idx !== i),
                        }))
                      }}
                      className="text-muted-foreground hover:text-red-400 h-7 w-7 p-0"
                    >
                      <FiTrash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Integrations */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Integration Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <FiMail className="h-4 w-4 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Gmail</p>
                    <p className="text-xs text-muted-foreground">Email sending and tracking</p>
                  </div>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <FiCheck className="h-3 w-3 mr-1" /> Connected
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <FiGlobe className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Apollo.io</p>
                    <p className="text-xs text-muted-foreground">Lead research and enrichment</p>
                  </div>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <FiCheck className="h-3 w-3 mr-1" /> Connected
                </Badge>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Integrations are managed by AI agents internally. No additional configuration needed.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside
          className={`${sidebarCollapsed ? 'w-16' : 'w-56'} shrink-0 bg-card border-r border-border flex flex-col transition-all duration-300 h-screen sticky top-0`}
        >
          {/* Logo */}
          <div className="p-4 border-b border-border flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center">
                  <FiZap className="h-4 w-4 text-accent" />
                </div>
                <span className="text-sm font-bold text-foreground tracking-tight">Sales Autopilot</span>
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
            >
              {sidebarCollapsed ? <FiChevronRight className="h-4 w-4" /> : <FiChevronLeft className="h-4 w-4" />}
            </button>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 p-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeScreen === item.id ? 'bg-accent/15 text-accent font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
              >
                {item.icon}
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          {/* Sidebar footer */}
          {!sidebarCollapsed && (
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-muted-foreground">All systems operational</span>
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Header */}
          <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-foreground">B2B Sales Autopilot</h1>
              {activeAgentId && (
                <Badge className="bg-accent/20 text-accent border border-accent/30 text-[10px]">
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Agent Working
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto p-6">
            {statusMessage && (
              <StatusBanner
                message={statusMessage.text}
                type={statusMessage.type}
                onDismiss={() => setStatusMessage(null)}
              />
            )}

            {activeScreen === 'dashboard' && renderDashboard()}
            {activeScreen === 'leadgen' && renderLeadGen()}
            {activeScreen === 'review' && renderReview()}
            {activeScreen === 'nurturing' && renderNurturing()}
            {activeScreen === 'settings' && renderSettings()}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
