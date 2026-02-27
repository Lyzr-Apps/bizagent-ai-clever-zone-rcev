'use client'

import React, { useState, useEffect } from 'react'
import { FiUser, FiMail, FiPhone, FiBriefcase, FiGlobe, FiSave } from 'react-icons/fi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'

const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali']

export default function ProfilePage() {
  const [formData, setFormData] = useState({
    ownerName: '',
    email: '',
    phone: '',
    businessName: '',
    businessType: '',
    supportEmail: '',
    contactNumber: '',
    language: 'English',
  })
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem('bizagent_user')
      if (stored) {
        const user = JSON.parse(stored)
        setFormData({
          ownerName: user.ownerName || '',
          email: user.email || '',
          phone: user.phone || '',
          businessName: user.businessName || '',
          businessType: user.businessType || '',
          supportEmail: user.supportEmail || '',
          contactNumber: user.contactNumber || '',
          language: user.language || 'English',
        })
      }
    } catch { /* ignore */ }
  }, [])

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    setMessage(null)
    try {
      const stored = localStorage.getItem('bizagent_user')
      const existing = stored ? JSON.parse(stored) : {}
      const updated = { ...existing, ...formData }
      localStorage.setItem('bizagent_user', JSON.stringify(updated))
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setTimeout(() => setMessage(null), 3000)
    } catch {
      setMessage({ type: 'error', text: 'Failed to save profile. Please try again.' })
    }
  }

  if (!mounted) return null

  return (
    <div className="flex-1 min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
      <ScrollArea className="h-screen">
        <div className="max-w-2xl mx-auto p-6 pb-20 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-foreground font-sans flex items-center gap-3">
              <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <FiUser className="w-5 h-5 text-white" />
              </div>
              Profile Settings
            </h1>
            <p className="text-sm text-muted-foreground mt-1 ml-[52px]">
              Manage your business information
            </p>
          </div>

          <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-md p-6 space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-4 mb-2">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-emerald-500/25">
                {formData.ownerName ? formData.ownerName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">{formData.ownerName || 'Your Name'}</h2>
                <p className="text-sm text-muted-foreground">{formData.businessName || 'Business Name'}</p>
              </div>
            </div>

            {message && (
              <div className={`p-3 rounded-[14px] text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiUser className="w-3.5 h-3.5" /> Owner Name
                </Label>
                <Input value={formData.ownerName} onChange={(e) => handleChange('ownerName', e.target.value)} className="rounded-[10px]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiBriefcase className="w-3.5 h-3.5" /> Business Name
                </Label>
                <Input value={formData.businessName} onChange={(e) => handleChange('businessName', e.target.value)} className="rounded-[10px]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiMail className="w-3.5 h-3.5" /> Email
                </Label>
                <Input type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} className="rounded-[10px]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiPhone className="w-3.5 h-3.5" /> Phone
                </Label>
                <Input value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} className="rounded-[10px]" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiMail className="w-3.5 h-3.5" /> Support Email
                </Label>
                <Input type="email" value={formData.supportEmail} onChange={(e) => handleChange('supportEmail', e.target.value)} className="rounded-[10px]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <FiPhone className="w-3.5 h-3.5" /> Contact Number
                </Label>
                <Input value={formData.contactNumber} onChange={(e) => handleChange('contactNumber', e.target.value)} className="rounded-[10px]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium flex items-center gap-1.5">
                <FiGlobe className="w-3.5 h-3.5" /> Language Preference
              </Label>
              <select value={formData.language} onChange={(e) => handleChange('language', e.target.value)} className="flex h-10 w-full max-w-xs rounded-[10px] border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {languages.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <Button onClick={handleSave} className="rounded-[14px] h-11 px-8 font-semibold">
              <FiSave className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </div>

          {/* Agent Info */}
          <div className="bg-white/50 backdrop-blur-sm rounded-[14px] border border-white/[0.18] p-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Pipeline Agent</h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-foreground font-medium">Pipeline Coordinator</span>
              <span className="text-xs text-muted-foreground">(Planner + Analyst + Executor + Critic)</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 ml-4">ID: 69a20bdaaf40701c5b151fcb</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
