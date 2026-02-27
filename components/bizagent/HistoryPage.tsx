'use client'

import React, { useState, useEffect } from 'react'
import { FiClock, FiAlertCircle, FiZap, FiChevronDown, FiChevronUp, FiCheckCircle, FiXCircle, FiTrash2 } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

interface HistoryEntry {
  id: string
  type: string
  title: string
  date: string
  status: string
  planner?: any
  analyst?: any
  execution?: any
  critic?: any
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return dateStr
  }
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem('bizagent_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch { /* ignore */ }
  }, [])

  const clearHistory = () => {
    localStorage.removeItem('bizagent_history')
    setHistory([])
  }

  if (!mounted) return null

  return (
    <div className="flex-1 min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
      <ScrollArea className="h-screen">
        <div className="max-w-3xl mx-auto p-6 pb-20 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground font-sans flex items-center gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                  <FiClock className="w-5 h-5 text-white" />
                </div>
                Activity History
              </h1>
              <p className="text-sm text-muted-foreground mt-1 ml-[52px]">
                Review your past issues and actions
              </p>
            </div>
            {history.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearHistory} className="rounded-[10px] text-xs">
                <FiTrash2 className="w-3.5 h-3.5 mr-1.5" /> Clear All
              </Button>
            )}
          </div>

          {/* Empty State */}
          {history.length === 0 && (
            <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-12 text-center">
              <FiClock className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Activity Yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Start by solving a business problem or executing an action. Your activity will appear here.
              </p>
            </div>
          )}

          {/* Timeline */}
          {history.length > 0 && (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

              <div className="space-y-4">
                {history.map((entry) => {
                  const isExpanded = expandedId === entry.id
                  const isIssue = entry.type === 'issue'
                  const plans = Array.isArray(entry.planner?.execution_plan) ? entry.planner.execution_plan : []
                  const findings = Array.isArray(entry.analyst?.key_findings) ? entry.analyst.key_findings : []
                  const execLog = Array.isArray(entry.execution?.execution_log) ? entry.execution.execution_log : []

                  return (
                    <div key={entry.id} className="relative pl-12">
                      {/* Timeline dot */}
                      <div className={`absolute left-3 top-4 w-5 h-5 rounded-full flex items-center justify-center ${isIssue ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                        {isIssue ? <FiAlertCircle className="w-3 h-3 text-white" /> : <FiZap className="w-3 h-3 text-white" />}
                      </div>

                      <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md overflow-hidden">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                          className="w-full p-4 flex items-center gap-3 text-left hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={isIssue ? 'default' : 'secondary'} className="text-xs rounded-full">
                                {isIssue ? 'Issue' : 'Action'}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{formatDate(entry.date)}</span>
                            </div>
                            <p className="text-sm font-medium text-foreground truncate">{entry.title}</p>
                            {entry.planner?.problem_summary && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {typeof entry.planner.problem_summary === 'string' ? entry.planner.problem_summary.slice(0, 100) : ''}
                              </p>
                            )}
                          </div>
                          <Badge variant="outline" className="rounded-full text-xs flex-shrink-0">{entry.status ?? 'completed'}</Badge>
                          {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                        </button>

                        {isExpanded && (
                          <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                            {/* Planner Summary */}
                            {entry.planner?.problem_summary && (
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Plan</h4>
                                {renderMarkdown(entry.planner.problem_summary)}
                                {plans.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {plans.map((step: any, idx: number) => (
                                      <div key={idx} className="flex items-start gap-2 text-sm">
                                        <span className="text-xs font-bold text-primary bg-primary/10 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                          {step?.step_number ?? idx + 1}
                                        </span>
                                        <span>{step?.action ?? ''} - {step?.target ?? ''}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Analyst Findings */}
                            {findings.length > 0 && (
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Findings</h4>
                                <div className="space-y-1">
                                  {findings.map((f: any, idx: number) => (
                                    <div key={idx} className="text-sm flex items-start gap-2">
                                      <span className="text-muted-foreground flex-shrink-0">-</span>
                                      <span>{f?.finding ?? ''}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Execution Log */}
                            {execLog.length > 0 && (
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Execution Log</h4>
                                <div className="space-y-1">
                                  {execLog.map((log: any, idx: number) => {
                                    const st = (log?.status ?? '').toLowerCase()
                                    const ok = st.includes('success') || st.includes('complet')
                                    return (
                                      <div key={idx} className="flex items-center gap-2 text-sm">
                                        {ok ? <FiCheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" /> : <FiXCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />}
                                        <span>{log?.action_type ?? 'Action'} - {log?.target ?? ''}</span>
                                        <Badge variant={ok ? 'default' : 'destructive'} className="text-xs rounded-full ml-auto">{log?.status ?? ''}</Badge>
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Critic Summary */}
                            {entry.critic?.final_summary && (
                              <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Verification</h4>
                                <div className="flex items-center gap-3 mb-2">
                                  <span className="text-sm">Confidence: <strong>{((entry.critic?.confidence_score ?? 0) * 100).toFixed(0)}%</strong></span>
                                  <span className="text-sm text-emerald-600">{entry.critic?.success_count ?? 0} passed</span>
                                  <span className="text-sm text-red-600">{entry.critic?.failure_count ?? 0} failed</span>
                                </div>
                                {renderMarkdown(entry.critic.final_summary)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
