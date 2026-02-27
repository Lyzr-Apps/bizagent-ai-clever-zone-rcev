'use client'

import React, { useState } from 'react'
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi'
import { HiOutlineLightBulb, HiOutlineChartBar, HiOutlineCog } from 'react-icons/hi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface LoginPageProps {
  onLogin: () => void
  onGoToRegister: () => void
}

export default function LoginPage({ onLogin, onGoToRegister }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)

    if (!email || !password) {
      setMessage({ type: 'error', text: 'Please enter email and password.' })
      setLoading(false)
      return
    }

    try {
      const stored = localStorage.getItem('bizagent_user')
      if (!stored) {
        setMessage({ type: 'error', text: 'No account found. Please register first.' })
        setLoading(false)
        return
      }

      const user = JSON.parse(stored)
      if (user.email === email && user.password === password) {
        setMessage({ type: 'success', text: 'Login successful! Welcome back.' })
        localStorage.setItem('bizagent_logged_in', 'true')
        setTimeout(() => onLogin(), 800)
      } else {
        setMessage({ type: 'error', text: 'Invalid email or password.' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' })
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left: Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-emerald-300/20 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center items-start px-16 text-white">
          <div className="w-16 h-16 rounded-[14px] bg-white/20 backdrop-blur-sm flex items-center justify-center mb-8 border border-white/25 shadow-lg">
            <span className="text-3xl font-bold font-sans">B</span>
          </div>
          <h1 className="text-4xl font-bold font-sans leading-tight mb-4">
            BizAgent AI
          </h1>
          <p className="text-xl text-emerald-100 font-sans mb-10">
            Analyze, Decide, Execute
          </p>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <HiOutlineLightBulb className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Smart Problem Solving</h3>
                <p className="text-emerald-200 text-sm">AI-powered analysis and step-by-step solutions</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <HiOutlineChartBar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Data-Driven Insights</h3>
                <p className="text-emerald-200 text-sm">Upload data and get visual analytics</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <HiOutlineCog className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Automated Execution</h3>
                <p className="text-emerald-200 text-sm">Actions executed and verified automatically</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] p-8">
        <div className="w-full max-w-md">
          <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="lg:hidden w-14 h-14 rounded-[14px] bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25 mb-4">
                <span className="text-white font-bold text-2xl font-sans">B</span>
              </div>
              <h2 className="text-2xl font-bold text-foreground font-sans">Welcome Back</h2>
              <p className="text-sm text-muted-foreground mt-1">Sign in to your BizAgent account</p>
            </div>

            {message && (
              <div className={`mb-6 p-3 rounded-[14px] text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="loginEmail" className="text-xs font-medium flex items-center gap-1.5">
                  <FiMail className="w-3.5 h-3.5" /> Email
                </Label>
                <Input id="loginEmail" type="email" placeholder="john@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-[10px] h-11" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="loginPassword" className="text-xs font-medium flex items-center gap-1.5">
                  <FiLock className="w-3.5 h-3.5" /> Password
                </Label>
                <Input id="loginPassword" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-[10px] h-11" />
              </div>

              <Button type="submit" disabled={loading} className="w-full rounded-[14px] h-11 text-sm font-semibold">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign In <FiArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              New here?{' '}
              <button onClick={onGoToRegister} className="text-primary font-medium hover:underline">
                Register your Business
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
