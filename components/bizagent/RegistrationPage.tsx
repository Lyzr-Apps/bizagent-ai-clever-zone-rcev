'use client'

import React, { useState } from 'react'
import { FiUser, FiMail, FiPhone, FiBriefcase, FiMapPin, FiLock, FiGlobe, FiArrowRight } from 'react-icons/fi'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'

interface RegistrationPageProps {
  onRegister: () => void
  onGoToLogin: () => void
}

const businessTypes = ['Retail', 'Manufacturing', 'Services', 'Technology', 'Healthcare', 'Education', 'Finance', 'Real Estate', 'Food & Beverage', 'Other']
const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali']

export default function RegistrationPage({ onRegister, onGoToLogin }: RegistrationPageProps) {
  const [formData, setFormData] = useState({
    ownerName: '',
    email: '',
    phone: '',
    businessName: '',
    businessType: 'Retail',
    address: '',
    supportEmail: '',
    contactNumber: '',
    language: 'English',
    password: '',
  })
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (!formData.ownerName || !formData.email || !formData.businessName || !formData.password) {
      setMessage({ type: 'error', text: 'Please fill in all required fields.' })
      return
    }

    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters.' })
      return
    }

    try {
      localStorage.setItem('bizagent_user', JSON.stringify(formData))
      setMessage({ type: 'success', text: 'Registration successful! Redirecting to login...' })
      setTimeout(() => onRegister(), 1500)
    } catch {
      setMessage({ type: 'error', text: 'Failed to save registration. Please try again.' })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] p-4">
      <div className="w-full max-w-lg bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] shadow-xl">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-8">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/25 mb-4">
                <span className="text-white font-bold text-2xl font-sans">B</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground font-sans">Register Your Business</h1>
              <p className="text-sm text-muted-foreground mt-1">Get started with BizAgent AI</p>
            </div>

            {message && (
              <div className={`mb-6 p-3 rounded-[14px] text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ownerName" className="text-xs font-medium flex items-center gap-1.5">
                    <FiUser className="w-3.5 h-3.5" /> Owner Name *
                  </Label>
                  <Input id="ownerName" placeholder="John Doe" value={formData.ownerName} onChange={(e) => handleChange('ownerName', e.target.value)} required className="rounded-[10px]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-medium flex items-center gap-1.5">
                    <FiMail className="w-3.5 h-3.5" /> Email *
                  </Label>
                  <Input id="email" type="email" placeholder="john@company.com" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} required className="rounded-[10px]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-medium flex items-center gap-1.5">
                    <FiPhone className="w-3.5 h-3.5" /> Phone
                  </Label>
                  <Input id="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} className="rounded-[10px]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="businessName" className="text-xs font-medium flex items-center gap-1.5">
                    <FiBriefcase className="w-3.5 h-3.5" /> Business Name *
                  </Label>
                  <Input id="businessName" placeholder="Acme Corp" value={formData.businessName} onChange={(e) => handleChange('businessName', e.target.value)} required className="rounded-[10px]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="businessType" className="text-xs font-medium flex items-center gap-1.5">
                    <FiBriefcase className="w-3.5 h-3.5" /> Business Type
                  </Label>
                  <select id="businessType" value={formData.businessType} onChange={(e) => handleChange('businessType', e.target.value)} className="flex h-10 w-full rounded-[10px] border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {businessTypes.map(bt => <option key={bt} value={bt}>{bt}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="language" className="text-xs font-medium flex items-center gap-1.5">
                    <FiGlobe className="w-3.5 h-3.5" /> Language
                  </Label>
                  <select id="language" value={formData.language} onChange={(e) => handleChange('language', e.target.value)} className="flex h-10 w-full rounded-[10px] border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {languages.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs font-medium flex items-center gap-1.5">
                  <FiMapPin className="w-3.5 h-3.5" /> Address
                </Label>
                <Input id="address" placeholder="123 Business St, City" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} className="rounded-[10px]" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="supportEmail" className="text-xs font-medium flex items-center gap-1.5">
                    <FiMail className="w-3.5 h-3.5" /> Support Email
                  </Label>
                  <Input id="supportEmail" type="email" placeholder="support@company.com" value={formData.supportEmail} onChange={(e) => handleChange('supportEmail', e.target.value)} className="rounded-[10px]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contactNumber" className="text-xs font-medium flex items-center gap-1.5">
                    <FiPhone className="w-3.5 h-3.5" /> Contact Number
                  </Label>
                  <Input id="contactNumber" placeholder="+91 98765 43210" value={formData.contactNumber} onChange={(e) => handleChange('contactNumber', e.target.value)} className="rounded-[10px]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium flex items-center gap-1.5">
                  <FiLock className="w-3.5 h-3.5" /> Password *
                </Label>
                <Input id="password" type="password" placeholder="Min 6 characters" value={formData.password} onChange={(e) => handleChange('password', e.target.value)} required className="rounded-[10px]" />
              </div>

              <Button type="submit" className="w-full rounded-[14px] h-11 text-sm font-semibold mt-2">
                Register <FiArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Already registered?{' '}
              <button onClick={onGoToLogin} className="text-primary font-medium hover:underline">
                Sign In
              </button>
            </p>
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
