"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Volume2, Play } from "lucide-react"

export function AudioTest() {
  const [isPlaying, setIsPlaying] = useState(false)

  const testAudio = async () => {
    if (isPlaying) return

    setIsPlaying(true)

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

      if (audioContext.state === "suspended") {
        await audioContext.resume()
      }

      // Create a simple test tone
      const duration = 0.5
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate * duration, audioContext.sampleRate)
      const channelData = buffer.getChannelData(0)

      for (let i = 0; i < channelData.length; i++) {
        const t = i / audioContext.sampleRate
        channelData[i] = Math.sin(2 * Math.PI * 440 * t) * 0.1 * Math.exp(-t * 2)
      }

      const source = audioContext.createBufferSource()
      source.buffer = buffer
      source.connect(audioContext.destination)

      source.onended = () => {
        setIsPlaying(false)
      }

      source.start()

      console.log("Test audio played successfully")
    } catch (error) {
      console.error("Audio test failed:", error)
      setIsPlaying(false)
    }
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Volume2 className="h-4 w-4" />
          Audio Test
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button size="sm" onClick={testAudio} disabled={isPlaying} className="w-full">
          <Play className="h-3 w-3 mr-1" />
          {isPlaying ? "Playing..." : "Test Audio"}
        </Button>
        <p className="text-xs text-slate-500 mt-2">Click to test if audio playback works in your browser</p>
      </CardContent>
    </Card>
  )
}
