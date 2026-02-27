'use client'

import React, { useState, useEffect } from 'react'

import Sidebar from '@/components/bizagent/Sidebar'
import RegistrationPage from '@/components/bizagent/RegistrationPage'
import LoginPage from '@/components/bizagent/LoginPage'
import DashboardPage from '@/components/bizagent/DashboardPage'
import IssueResolverPage from '@/components/bizagent/IssueResolverPage'
import ActionExecutorPage from '@/components/bizagent/ActionExecutorPage'
import HistoryPage from '@/components/bizagent/HistoryPage'
import ProfilePage from '@/components/bizagent/ProfilePage'

type ViewType = 'register' | 'login' | 'dashboard' | 'issue-resolver' | 'action-executor' | 'history' | 'profile'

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

export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('register')
  const [userName, setUserName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const loggedIn = localStorage.getItem('bizagent_logged_in')
      const userStr = localStorage.getItem('bizagent_user')

      if (loggedIn === 'true' && userStr) {
        const user = JSON.parse(userStr)
        setUserName(user.ownerName || '')
        setBusinessName(user.businessName || '')
        setCurrentView('dashboard')
      } else if (userStr) {
        setCurrentView('login')
      } else {
        setCurrentView('register')
      }
    } catch {
      setCurrentView('register')
    }
  }, [])

  const handleLogin = () => {
    try {
      const userStr = localStorage.getItem('bizagent_user')
      if (userStr) {
        const user = JSON.parse(userStr)
        setUserName(user.ownerName || '')
        setBusinessName(user.businessName || '')
      }
    } catch { /* ignore */ }
    setCurrentView('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('bizagent_logged_in')
    setUserName('')
    setBusinessName('')
    setCurrentView('login')
  }

  const handleNavigate = (view: ViewType) => {
    setCurrentView(view)
  }

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <span className="text-white font-bold text-2xl font-sans">B</span>
          </div>
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  // Full-screen views (no sidebar)
  if (currentView === 'register') {
    return (
      <ErrorBoundary>
        <RegistrationPage
          onRegister={() => setCurrentView('login')}
          onGoToLogin={() => setCurrentView('login')}
        />
      </ErrorBoundary>
    )
  }

  if (currentView === 'login') {
    return (
      <ErrorBoundary>
        <LoginPage
          onLogin={handleLogin}
          onGoToRegister={() => setCurrentView('register')}
        />
      </ErrorBoundary>
    )
  }

  // Sidebar views
  return (
    <ErrorBoundary>
      <div className="flex h-screen overflow-hidden">
        <Sidebar
          currentView={currentView as 'dashboard' | 'issue-resolver' | 'action-executor' | 'history' | 'profile'}
          onNavigate={(v) => handleNavigate(v)}
          onLogout={handleLogout}
          userName={userName}
        />
        <main className="flex-1 overflow-hidden">
          {currentView === 'dashboard' && (
            <DashboardPage
              onNavigate={(v) => handleNavigate(v)}
              businessName={businessName}
            />
          )}
          {currentView === 'issue-resolver' && <IssueResolverPage />}
          {currentView === 'action-executor' && <ActionExecutorPage />}
          {currentView === 'history' && <HistoryPage />}
          {currentView === 'profile' && <ProfilePage />}
        </main>
      </div>
    </ErrorBoundary>
  )
}
