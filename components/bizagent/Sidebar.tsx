'use client'

import React from 'react'
import { FiHome, FiAlertCircle, FiZap, FiClock, FiUser, FiLogOut } from 'react-icons/fi'

type ViewType = 'dashboard' | 'issue-resolver' | 'action-executor' | 'history' | 'profile'

interface SidebarProps {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  onLogout: () => void
  userName: string
}

const navItems: { view: ViewType; label: string; icon: React.ElementType }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: FiHome },
  { view: 'issue-resolver', label: 'Issue Resolver', icon: FiAlertCircle },
  { view: 'action-executor', label: 'Action Executor', icon: FiZap },
  { view: 'history', label: 'History', icon: FiClock },
  { view: 'profile', label: 'Profile', icon: FiUser },
]

export default function Sidebar({ currentView, onNavigate, onLogout, userName }: SidebarProps) {
  return (
    <aside className="w-64 h-screen flex flex-col bg-white/75 backdrop-blur-[16px] border-r border-white/[0.18] shadow-md flex-shrink-0">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <span className="text-white font-bold text-lg font-sans">B</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground font-sans tracking-tight">BizAgent AI</h1>
            <p className="text-xs text-muted-foreground">Business Assistant</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const IconComp = item.icon
          const isActive = currentView === item.view
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-[14px] text-sm font-medium transition-all duration-300 ${isActive ? 'bg-primary text-white shadow-md shadow-primary/25' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              <IconComp className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
            {userName ? userName.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="text-sm font-medium text-foreground truncate flex-1">{userName || 'User'}</span>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            title="Logout"
          >
            <FiLogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
