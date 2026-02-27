'use client'

import React, { useState, useRef, useCallback } from 'react'
import { FiMic, FiMicOff } from 'react-icons/fi'

interface VoiceInputProps {
  onTranscript: (text: string) => void
  language: string
}

const langMap: Record<string, string> = {
  English: 'en-US',
  Hindi: 'hi-IN',
  Telugu: 'te-IN',
  Tamil: 'ta-IN',
  Kannada: 'kn-IN',
  Malayalam: 'ml-IN',
  Bengali: 'bn-IN',
}

export default function VoiceInput({ onTranscript, language }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false)
  const recognitionRef = useRef<any>(null)

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      setIsRecording(false)
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = langMap[language] || 'en-US'
    recognition.interimResults = false
    recognition.continuous = false

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? ''
      if (transcript) {
        onTranscript(transcript)
      }
    }

    recognition.onerror = () => {
      setIsRecording(false)
    }

    recognition.onend = () => {
      setIsRecording(false)
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsRecording(true)
  }, [isRecording, language, onTranscript])

  return (
    <button
      type="button"
      onClick={toggleRecording}
      className={`relative p-2.5 rounded-full transition-all duration-300 ${isRecording ? 'bg-red-500 text-white shadow-lg shadow-red-500/40' : 'bg-muted text-muted-foreground hover:bg-primary hover:text-white'}`}
      title={isRecording ? 'Stop recording' : 'Start voice input'}
    >
      {isRecording ? <FiMicOff className="w-5 h-5" /> : <FiMic className="w-5 h-5" />}
      {isRecording && (
        <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping" />
      )}
    </button>
  )
}
