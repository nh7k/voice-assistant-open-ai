"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react"

interface BrowserSupport {
  speechRecognition: boolean
  speechSynthesis: boolean
  mediaDevices: boolean
  audioContext: boolean
}

export function BrowserCompatibility() {
  const [support, setSupport] = useState<BrowserSupport>({
    speechRecognition: false,
    speechSynthesis: false,
    mediaDevices: false,
    audioContext: false,
  })

  useEffect(() => {
    const checkSupport = () => {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition

      setSupport({
        speechRecognition: !!SpeechRecognition,
        speechSynthesis: "speechSynthesis" in window,
        mediaDevices: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        audioContext: !!(window.AudioContext || (window as any).webkitAudioContext),
      })
    }

    checkSupport()
  }, [])

  const getIcon = (isSupported: boolean) => {
    return isSupported ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    )
  }

  const getVariant = (isSupported: boolean) => {
    return isSupported ? "default" : "destructive"
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <AlertTriangle className="h-4 w-4" />
          Browser Compatibility
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            {getIcon(support.speechRecognition)}
            <span>Speech Recognition</span>
          </div>
          <Badge variant={getVariant(support.speechRecognition)} className="text-xs">
            {support.speechRecognition ? "Supported" : "Not Available"}
          </Badge>

          <div className="flex items-center gap-2">
            {getIcon(support.speechSynthesis)}
            <span>Speech Synthesis</span>
          </div>
          <Badge variant={getVariant(support.speechSynthesis)} className="text-xs">
            {support.speechSynthesis ? "Supported" : "Not Available"}
          </Badge>

          <div className="flex items-center gap-2">
            {getIcon(support.mediaDevices)}
            <span>Microphone Access</span>
          </div>
          <Badge variant={getVariant(support.mediaDevices)} className="text-xs">
            {support.mediaDevices ? "Supported" : "Not Available"}
          </Badge>

          <div className="flex items-center gap-2">
            {getIcon(support.audioContext)}
            <span>Audio Context</span>
          </div>
          <Badge variant={getVariant(support.audioContext)} className="text-xs">
            {support.audioContext ? "Supported" : "Not Available"}
          </Badge>
        </div>

        {!support.speechRecognition && (
          <p className="text-xs text-red-600 mt-2">⚠️ For best experience, use Chrome, Edge, or Safari</p>
        )}
      </CardContent>
    </Card>
  )
}
