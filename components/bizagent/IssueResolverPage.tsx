'use client'

import React, { useState, useCallback } from 'react'
import { FiSend, FiGlobe, FiCheckCircle, FiXCircle, FiAlertTriangle, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { HiOutlineLightBulb } from 'react-icons/hi'
import { BiAnalyse } from 'react-icons/bi'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import PipelineVisualizer from './PipelineVisualizer'
import VoiceInput from './VoiceInput'
import FileUploader from './FileUploader'
import ChartRenderer from './ChartRenderer'

const AGENT_ID = '69a20bdaaf40701c5b151fcb'
const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali']

interface PlannerResult {
  detected_language?: string
  problem_summary?: string
  has_dataset?: boolean
  execution_plan?: Array<{ step_number?: number; action?: string; target?: string; content?: string; expected_outcome?: string }>
  recommendations?: string
}

interface AnalystResult {
  analysis_summary?: string
  has_data?: boolean
  key_findings?: Array<{ finding?: string; explanation?: string; importance?: string }>
  charts?: Array<{ chart_type?: string; title?: string; x_axis_label?: string; y_axis_label?: string; data_points?: Array<{ label?: string; value?: number }> }>
  recommendations?: string[]
}

interface ExecutionResult {
  execution_mode?: string
  total_actions?: number
  completed_actions?: number
  failed_actions?: number
  execution_log?: Array<{ action_number?: number; action_type?: string; target?: string; status?: string; details?: string; error_message?: string }>
  summary?: string
}

interface CriticResult {
  verification_status?: string
  total_verified?: number
  success_count?: number
  failure_count?: number
  confidence_score?: number
  verification_details?: Array<{ action_number?: number; action_description?: string; verified?: boolean; issue?: string; retry_recommendation?: string }>
  final_summary?: string
  retry_actions?: string[]
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

export default function IssueResolverPage() {
  const [problemText, setProblemText] = useState('')
  const [language, setLanguage] = useState('English')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [activeStage, setActiveStage] = useState(0)
  const [pipelineCompleted, setPipelineCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [plannerResult, setPlannerResult] = useState<PlannerResult | null>(null)
  const [analystResult, setAnalystResult] = useState<AnalystResult | null>(null)
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null)
  const [criticResult, setCriticResult] = useState<CriticResult | null>(null)

  const [expandedPlan, setExpandedPlan] = useState<number | null>(null)

  const handleSolve = useCallback(async () => {
    if (!problemText.trim()) return
    setLoading(true)
    setError(null)
    setPlannerResult(null)
    setAnalystResult(null)
    setExecutionResult(null)
    setCriticResult(null)
    setPipelineCompleted(false)
    setActiveStage(1)

    try {
      let assetIds: string[] = []
      if (files.length > 0) {
        const uploadResult = await uploadFiles(files)
        if (uploadResult.success && Array.isArray(uploadResult.asset_ids)) {
          assetIds = uploadResult.asset_ids
        }
      }

      let userInfo: Record<string, string> = {}
      try {
        const stored = localStorage.getItem('bizagent_user')
        if (stored) userInfo = JSON.parse(stored)
      } catch { /* ignore */ }

      const message = `Problem: ${problemText}\nLanguage: ${language}\nBusiness: ${userInfo.businessName || 'N/A'}\nBusiness Type: ${userInfo.businessType || 'N/A'}\nExecution Mode: Simulation`

      setActiveStage(1)
      await new Promise(r => setTimeout(r, 500))
      setActiveStage(2)
      await new Promise(r => setTimeout(r, 500))

      const result = await callAIAgent(message, AGENT_ID, { assets: assetIds.length > 0 ? assetIds : undefined })

      if (result.success) {
        const agentData = result?.response?.result || {}

        const pData = agentData.planner_result || {}
        const aData = agentData.analyst_result || {}
        const eData = agentData.execution_result || {}
        const cData = agentData.critic_result || {}

        setActiveStage(3)
        setPlannerResult(pData)
        setAnalystResult(aData)

        await new Promise(r => setTimeout(r, 400))
        setActiveStage(4)
        setExecutionResult(eData)

        await new Promise(r => setTimeout(r, 400))
        setCriticResult(cData)
        setPipelineCompleted(true)
        setActiveStage(4)

        // Save to history
        try {
          const historyStr = localStorage.getItem('bizagent_history')
          const history = historyStr ? JSON.parse(historyStr) : []
          history.unshift({
            id: Date.now().toString(),
            type: 'issue',
            title: problemText.slice(0, 80),
            date: new Date().toISOString(),
            planner: pData,
            analyst: aData,
            execution: eData,
            critic: cData,
            status: agentData.pipeline_status || 'completed',
          })
          localStorage.setItem('bizagent_history', JSON.stringify(history.slice(0, 50)))
        } catch { /* ignore */ }
      } else {
        setError(result.error || 'Failed to process your request. Please try again.')
        setActiveStage(0)
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
      setActiveStage(0)
    } finally {
      setLoading(false)
    }
  }, [problemText, language, files])

  const plans = Array.isArray(plannerResult?.execution_plan) ? plannerResult.execution_plan : []
  const findings = Array.isArray(analystResult?.key_findings) ? analystResult.key_findings : []
  const charts = Array.isArray(analystResult?.charts) ? analystResult.charts : []
  const analystRecs = Array.isArray(analystResult?.recommendations) ? analystResult.recommendations : []
  const execLog = Array.isArray(executionResult?.execution_log) ? executionResult.execution_log : []
  const verDetails = Array.isArray(criticResult?.verification_details) ? criticResult.verification_details : []
  const retryActions = Array.isArray(criticResult?.retry_actions) ? criticResult.retry_actions : []

  const hasResults = plannerResult || analystResult || executionResult || criticResult

  return (
    <div className="flex-1 min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
      <ScrollArea className="h-screen">
        <div className="max-w-4xl mx-auto p-6 pb-20 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-foreground font-sans flex items-center gap-3">
              <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <HiOutlineLightBulb className="w-5 h-5 text-white" />
              </div>
              Issue Resolver
            </h1>
            <p className="text-sm text-muted-foreground mt-1 ml-[52px]">
              Describe your business problem and our AI pipeline will solve it step by step
            </p>
          </div>

          {/* File Upload */}
          <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Upload Data (Optional)</h3>
            <FileUploader onFilesSelected={setFiles} />
          </div>

          {/* Input Area */}
          <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Describe the Problem</h3>
              <div className="flex items-center gap-2">
                <FiGlobe className="w-4 h-4 text-muted-foreground" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-sm border border-input rounded-[10px] px-2 py-1 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {languages.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="relative">
              <Textarea
                value={problemText}
                onChange={(e) => setProblemText(e.target.value)}
                placeholder="Describe your business issue in detail. For example: Our monthly sales have dropped by 20% in the last quarter. We need to identify the root cause and create an action plan..."
                rows={5}
                className="rounded-[10px] pr-14 resize-none"
              />
              <div className="absolute bottom-3 right-3">
                <VoiceInput
                  onTranscript={(text) => setProblemText(prev => prev ? `${prev} ${text}` : text)}
                  language={language}
                />
              </div>
            </div>
            <Button
              onClick={handleSolve}
              disabled={loading || !problemText.trim()}
              className="rounded-[14px] h-11 px-8 font-semibold"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing Pipeline...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FiSend className="w-4 h-4" /> Solve Problem
                </span>
              )}
            </Button>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-[14px] p-4 text-sm text-red-700 flex items-start gap-2">
              <FiAlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Pipeline Visualizer */}
          {(loading || hasResults) && (
            <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-4">
              <PipelineVisualizer activeStage={activeStage} completed={pipelineCompleted} />
            </div>
          )}

          {/* Results */}
          {hasResults && (
            <Tabs defaultValue="planner" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4 bg-white/75 rounded-[14px] h-auto p-1">
                <TabsTrigger value="planner" className="rounded-[10px] text-xs py-2">Planner</TabsTrigger>
                <TabsTrigger value="analyst" className="rounded-[10px] text-xs py-2">Analyst</TabsTrigger>
                <TabsTrigger value="execution" className="rounded-[10px] text-xs py-2">Execution</TabsTrigger>
                <TabsTrigger value="critic" className="rounded-[10px] text-xs py-2">Critic</TabsTrigger>
              </TabsList>

              {/* Planner Tab */}
              <TabsContent value="planner">
                <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <HiOutlineLightBulb className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-foreground">Planning Results</h3>
                  </div>
                  {plannerResult?.problem_summary && (
                    <div className="bg-primary/5 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Problem Summary</h4>
                      {renderMarkdown(plannerResult.problem_summary)}
                    </div>
                  )}
                  <div className="flex gap-3 flex-wrap">
                    {plannerResult?.detected_language && (
                      <Badge variant="outline" className="rounded-full">{plannerResult.detected_language}</Badge>
                    )}
                    {plannerResult?.has_dataset !== undefined && (
                      <Badge variant={plannerResult.has_dataset ? 'default' : 'secondary'} className="rounded-full">
                        {plannerResult.has_dataset ? 'Dataset Provided' : 'No Dataset'}
                      </Badge>
                    )}
                  </div>

                  {plans.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3">Execution Plan ({plans.length} steps)</h4>
                      <div className="space-y-2">
                        {plans.map((step, idx) => (
                          <div key={idx} className="border border-border rounded-[10px] overflow-hidden">
                            <button
                              onClick={() => setExpandedPlan(expandedPlan === idx ? null : idx)}
                              className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-left"
                            >
                              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                                {step?.step_number ?? idx + 1}
                              </div>
                              <span className="text-sm font-medium text-foreground flex-1">{step?.action ?? 'Action'}</span>
                              <Badge variant="outline" className="text-xs rounded-full">{step?.target ?? ''}</Badge>
                              {expandedPlan === idx ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                            </button>
                            {expandedPlan === idx && (
                              <div className="px-3 pb-3 space-y-2 border-t border-border pt-3 bg-muted/30">
                                {step?.content && (
                                  <div>
                                    <span className="text-xs font-semibold text-muted-foreground">Content:</span>
                                    <p className="text-sm text-foreground mt-0.5">{step.content}</p>
                                  </div>
                                )}
                                {step?.expected_outcome && (
                                  <div>
                                    <span className="text-xs font-semibold text-muted-foreground">Expected Outcome:</span>
                                    <p className="text-sm text-foreground mt-0.5">{step.expected_outcome}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {plannerResult?.recommendations && (
                    <div className="bg-amber-50 border border-amber-200 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">Recommendations</h4>
                      {renderMarkdown(plannerResult.recommendations)}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Analyst Tab */}
              <TabsContent value="analyst">
                <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BiAnalyse className="w-5 h-5 text-blue-500" />
                    <h3 className="font-semibold text-foreground">Analysis Results</h3>
                  </div>

                  {analystResult?.analysis_summary && (
                    <div className="bg-blue-50/50 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Analysis Summary</h4>
                      {renderMarkdown(analystResult.analysis_summary)}
                    </div>
                  )}

                  {findings.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3">Key Findings</h4>
                      <div className="space-y-3">
                        {findings.map((f, idx) => (
                          <div key={idx} className="border border-border rounded-[10px] p-4">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h5 className="text-sm font-semibold text-foreground">{f?.finding ?? ''}</h5>
                              {f?.importance && (
                                <Badge variant={f.importance === 'High' ? 'destructive' : f.importance === 'Medium' ? 'default' : 'secondary'} className="text-xs rounded-full flex-shrink-0">
                                  {f.importance}
                                </Badge>
                              )}
                            </div>
                            {f?.explanation && <p className="text-sm text-muted-foreground">{f.explanation}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {charts.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3">Charts & Visualizations</h4>
                      <ChartRenderer charts={charts as any} />
                    </div>
                  )}

                  {analystRecs.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">Recommendations</h4>
                      <ul className="space-y-1">
                        {analystRecs.map((rec, idx) => (
                          <li key={idx} className="text-sm text-amber-900 flex items-start gap-2">
                            <span className="text-amber-500 mt-1 flex-shrink-0">-</span>
                            {typeof rec === 'string' ? rec : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Execution Tab */}
              <TabsContent value="execution">
                <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FiSend className="w-5 h-5 text-amber-500" />
                    <h3 className="font-semibold text-foreground">Execution Results</h3>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-muted/50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-foreground">{executionResult?.total_actions ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Total Actions</p>
                    </div>
                    <div className="bg-emerald-50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-emerald-600">{executionResult?.completed_actions ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                    <div className="bg-red-50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-red-600">{executionResult?.failed_actions ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Failed</p>
                    </div>
                    <div className="bg-blue-50 rounded-[10px] p-3 text-center">
                      <p className="text-sm font-semibold text-blue-600">{executionResult?.execution_mode ?? 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">Mode</p>
                    </div>
                  </div>

                  {(executionResult?.total_actions ?? 0) > 0 && (
                    <Progress
                      value={(executionResult?.completed_actions ?? 0) / Math.max(executionResult?.total_actions ?? 1, 1) * 100}
                      className="h-2 rounded-full"
                    />
                  )}

                  {execLog.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3">Execution Log</h4>
                      <div className="space-y-2">
                        {execLog.map((entry, idx) => {
                          const status = (entry?.status ?? '').toLowerCase()
                          const isSuccess = status.includes('success') || status.includes('complet')
                          const isFailed = status.includes('fail') || status.includes('error')
                          return (
                            <div key={idx} className={`border rounded-[10px] p-3 ${isSuccess ? 'border-emerald-200 bg-emerald-50/50' : isFailed ? 'border-red-200 bg-red-50/50' : 'border-border bg-muted/30'}`}>
                              <div className="flex items-center gap-2 mb-1">
                                {isSuccess ? <FiCheckCircle className="w-4 h-4 text-emerald-500" /> : isFailed ? <FiXCircle className="w-4 h-4 text-red-500" /> : <FiAlertTriangle className="w-4 h-4 text-amber-500" />}
                                <span className="text-sm font-medium text-foreground">
                                  #{entry?.action_number ?? idx + 1} - {entry?.action_type ?? 'Action'}
                                </span>
                                <Badge variant={isSuccess ? 'default' : isFailed ? 'destructive' : 'secondary'} className="text-xs rounded-full ml-auto">
                                  {entry?.status ?? 'Unknown'}
                                </Badge>
                              </div>
                              {entry?.target && <p className="text-xs text-muted-foreground">Target: {entry.target}</p>}
                              {entry?.details && <p className="text-sm text-foreground mt-1">{entry.details}</p>}
                              {entry?.error_message && <p className="text-xs text-red-600 mt-1">{entry.error_message}</p>}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {executionResult?.summary && (
                    <div className="bg-muted/50 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</h4>
                      {renderMarkdown(executionResult.summary)}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Critic Tab */}
              <TabsContent value="critic">
                <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FiCheckCircle className="w-5 h-5 text-purple-500" />
                    <h3 className="font-semibold text-foreground">Verification Report</h3>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-muted/50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-foreground">{criticResult?.total_verified ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Verified</p>
                    </div>
                    <div className="bg-emerald-50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-emerald-600">{criticResult?.success_count ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Passed</p>
                    </div>
                    <div className="bg-red-50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-red-600">{criticResult?.failure_count ?? 0}</p>
                      <p className="text-xs text-muted-foreground">Failed</p>
                    </div>
                    <div className="bg-purple-50 rounded-[10px] p-3 text-center">
                      <p className="text-2xl font-bold text-purple-600">{((criticResult?.confidence_score ?? 0) > 1 ? (criticResult?.confidence_score ?? 0) : (criticResult?.confidence_score ?? 0) * 100).toFixed(0)}%</p>
                      <p className="text-xs text-muted-foreground">Confidence</p>
                    </div>
                  </div>

                  {criticResult?.confidence_score !== undefined && (
                    <Progress
                      value={(criticResult.confidence_score ?? 0) > 1 ? (criticResult.confidence_score ?? 0) : (criticResult.confidence_score ?? 0) * 100}
                      className="h-2 rounded-full"
                    />
                  )}

                  {criticResult?.verification_status && (
                    <Badge variant={criticResult.verification_status.toLowerCase().includes('success') ? 'default' : 'destructive'} className="rounded-full">
                      {criticResult.verification_status}
                    </Badge>
                  )}

                  {verDetails.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3">Verification Details</h4>
                      <div className="space-y-2">
                        {verDetails.map((v, idx) => (
                          <div key={idx} className={`border rounded-[10px] p-3 ${v?.verified ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              {v?.verified ? <FiCheckCircle className="w-4 h-4 text-emerald-500" /> : <FiXCircle className="w-4 h-4 text-red-500" />}
                              <span className="text-sm font-medium text-foreground">
                                #{v?.action_number ?? idx + 1} - {v?.action_description ?? 'Verification'}
                              </span>
                            </div>
                            {v?.issue && <p className="text-xs text-red-600 ml-6">{v.issue}</p>}
                            {v?.retry_recommendation && <p className="text-xs text-amber-600 ml-6 mt-1">Retry: {v.retry_recommendation}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {criticResult?.final_summary && (
                    <div className="bg-purple-50/50 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Final Summary</h4>
                      {renderMarkdown(criticResult.final_summary)}
                    </div>
                  )}

                  {retryActions.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-[10px] p-4">
                      <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">Retry Actions</h4>
                      <ul className="space-y-1">
                        {retryActions.map((action, idx) => (
                          <li key={idx} className="text-sm text-amber-900 flex items-start gap-2">
                            <span className="text-amber-500 mt-1 flex-shrink-0">-</span>
                            {typeof action === 'string' ? action : ''}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
