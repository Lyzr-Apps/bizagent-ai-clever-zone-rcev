'use client'

import React from 'react'
import { FiCheck, FiPlay, FiShield } from 'react-icons/fi'
import { HiOutlineLightBulb } from 'react-icons/hi'
import { BiAnalyse } from 'react-icons/bi'

interface PipelineVisualizerProps {
  activeStage: number
  completed: boolean
}

const stages = [
  { label: 'Planner', icon: HiOutlineLightBulb, color: 'from-emerald-400 to-emerald-600' },
  { label: 'Data Analyst', icon: BiAnalyse, color: 'from-blue-400 to-blue-600' },
  { label: 'Execution', icon: FiPlay, color: 'from-amber-400 to-amber-600' },
  { label: 'Critic', icon: FiShield, color: 'from-purple-400 to-purple-600' },
]

export default function PipelineVisualizer({ activeStage, completed }: PipelineVisualizerProps) {
  return (
    <div className="w-full py-6 px-4">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        {stages.map((stage, idx) => {
          const stageNum = idx + 1
          const isActive = activeStage === stageNum && !completed
          const isCompleted = completed || activeStage > stageNum
          const IconComp = stage.icon

          return (
            <React.Fragment key={stage.label}>
              <div className="flex flex-col items-center gap-2 relative">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${isCompleted ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30' : isActive ? `bg-gradient-to-br ${stage.color} shadow-lg animate-pulse` : 'bg-muted border-2 border-border'}`}
                >
                  {isCompleted ? (
                    <FiCheck className="w-5 h-5 text-white" />
                  ) : (
                    <IconComp className={`w-5 h-5 ${isActive ? 'text-white' : 'text-muted-foreground'}`} />
                  )}
                </div>
                <span className={`text-xs font-medium text-center ${isActive ? 'text-foreground' : isCompleted ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                  {stage.label}
                </span>
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                )}
              </div>
              {idx < stages.length - 1 && (
                <div className="flex-1 mx-2 mt-[-1rem]">
                  <div className={`h-0.5 rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : isActive ? 'bg-gradient-to-r from-primary to-muted' : 'bg-border'}`} />
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
