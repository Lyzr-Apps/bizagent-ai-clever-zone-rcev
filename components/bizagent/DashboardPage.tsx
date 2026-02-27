'use client'

import React from 'react'
import { FiAlertCircle, FiZap, FiArrowRight } from 'react-icons/fi'

interface DashboardPageProps {
  onNavigate: (view: 'issue-resolver' | 'action-executor') => void
  businessName: string
}

export default function DashboardPage({ onNavigate, businessName }: DashboardPageProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] min-h-screen">
      <div className="text-center mb-12 max-w-2xl">
        <h1 className="text-3xl font-bold text-foreground font-sans mb-3">
          Welcome{businessName ? `, ${businessName}` : ''}
        </h1>
        <p className="text-muted-foreground text-base">
          Choose how BizAgent AI can help your business today
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl w-full">
        {/* Issue Resolver Card */}
        <button
          onClick={() => onNavigate('issue-resolver')}
          className="group bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-8 text-left transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10 hover:scale-[1.02] hover:border-emerald-200"
        >
          <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-110">
            <FiAlertCircle className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-bold text-foreground font-sans mb-2">
            Issue Resolver
          </h2>
          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            Describe a business problem and BizAgent AI will analyze it, create a plan, execute solutions, and verify the results.
          </p>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-all duration-300 group-hover:gap-3">
            Start Solving <FiArrowRight className="w-4 h-4" />
          </span>
        </button>

        {/* Action Executor Card */}
        <button
          onClick={() => onNavigate('action-executor')}
          className="group bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-8 text-left transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 hover:scale-[1.02] hover:border-amber-200"
        >
          <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mb-5 shadow-lg shadow-amber-500/25 transition-transform duration-300 group-hover:scale-110">
            <FiZap className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-bold text-foreground font-sans mb-2">
            Action Executor
          </h2>
          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            Tell BizAgent AI what to execute. It will plan, analyze, execute the actions, and verify everything was done correctly.
          </p>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-all duration-300 group-hover:gap-3">
            Start Executing <FiArrowRight className="w-4 h-4" />
          </span>
        </button>
      </div>

      {/* Agent Status */}
      <div className="mt-12 bg-white/50 backdrop-blur-sm rounded-[14px] border border-white/[0.18] p-4 max-w-md w-full">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 text-center">Powered by AI Pipeline</h3>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {['Planner', 'Data Analyst', 'Executor', 'Critic'].map((name) => (
            <div key={name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-muted-foreground">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
