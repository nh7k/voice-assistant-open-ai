"use client"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Mic, MicOff, Volume2, Loader2, Trash2, Square, Clock } from "lucide-react"
import { useVoiceAssistant } from "@/hooks/use-voice-assistant"
import { cn, formatMilliseconds } from "@/lib/utils"
import type { PerformanceMetric } from "@/hooks/use-performance-monitor"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface VoiceAssistantProps {
  latestMetric: PerformanceMetric | null
}

export function VoiceAssistant({ latestMetric }: VoiceAssistantProps) {
  const {
    isListening,
    isProcessing,
    currentTranscript,
    messages,
    startListening,
    stopListening,
    isReady,
    clearMessages,
    cancelSpeechSynthesis,
  } = useVoiceAssistant()

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollAreaViewportRef.current) {
      scrollAreaViewportRef.current.scrollTop = scrollAreaViewportRef.current.scrollHeight
    }
  }, [messages, currentTranscript])

  const handleStopAll = () => {
    stopListening()
    cancelSpeechSynthesis()
  }

  return (
    <Card className="flex flex-col shadow-lg rounded-xl overflow-hidden min-h-[500px]">
      {" "}
      {/* Increased min-height since it's now the main focus */}
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600",
            latestMetric && latestMetric.totalLatency <= 1200
              ? "text-green-600 dark:text-green-400 border-green-300 dark:border-green-600"
              : latestMetric
                ? "text-red-600 dark:text-red-400 border-red-300 dark:border-red-600"
                : "",
          )}
          disabled={!latestMetric}
          title="Latest Total Response Time"
        >
          <Clock className="h-4 w-4 mr-1" />
          {latestMetric ? formatMilliseconds(latestMetric.totalLatency) : "Response Time"}
        </Button>

        <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
          <Volume2 className="h-5 w-5" />
          Voice Assistant
          {!isReady && (
            <Badge variant="outline" className="ml-2 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
              Initializing...
            </Badge>
          )}
          {isReady && (
            <Badge
              variant="secondary"
              className="ml-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
            >
              Ready
            </Badge>
          )}
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearMessages}
          className="text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
          title="Clear Chat"
          disabled={messages.length === 0 && !currentTranscript}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Clear Chat
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-6 pt-0">
        {/* Microphone Control */}
        <div className="flex items-center justify-center gap-4 py-6">
          {" "}
          {/* Increased padding for better visual balance */}
          <Button
            size="lg"
            variant={isListening ? "destructive" : "default"}
            className={cn(
              "w-28 h-28 rounded-full transition-all duration-200 flex items-center justify-center", // Slightly larger buttons
              isListening && "animate-pulse-mic bg-red-500 text-white",
              !isListening && "bg-primary text-primary-foreground hover:bg-primary/90",
              (!isReady || isProcessing) && "opacity-60 cursor-not-allowed",
            )}
            onClick={isListening ? stopListening : startListening}
            disabled={!isReady || isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="h-12 w-12 animate-spin" />
            ) : isListening ? (
              <MicOff className="h-12 w-12" />
            ) : (
              <Mic className="h-12 w-12" />
            )}
          </Button>
          {(isListening || isProcessing) && (
            <Button
              size="lg"
              variant="outline"
              className="w-28 h-28 rounded-full transition-all duration-200 flex items-center justify-center border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 bg-transparent"
              onClick={handleStopAll}
              disabled={!isReady}
            >
              <Square className="h-12 w-12" />
            </Button>
          )}
        </div>

        <div className="text-center -mt-2 mb-4">
          <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
            {" "}
            {/* Slightly larger text */}
            {isProcessing
              ? "Processing your request..."
              : isListening
                ? "Listening... Speak now!"
                : "Click to start listening"}
          </p>
          {isListening && <p className="text-sm text-slate-500 mt-2">Click again to stop or just pause speaking</p>}
        </div>

        {/* Current Transcript */}
        {currentTranscript && (
          <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 shadow-sm animate-fade-in-up">
            <CardContent className="pt-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Listening:</strong> {currentTranscript}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Messages */}
        <ScrollArea className="pr-4 -mr-4" viewportRef={scrollAreaViewportRef}>
          <div className="space-y-4">
            {messages.length === 0 && !currentTranscript && (
              <div className="text-center text-slate-500 py-12">
                {" "}
                {/* Increased padding */}
                <p className="text-base">No conversations yet.</p> {/* Slightly larger text */}
                <p className="text-sm mt-2">Click the microphone and start speaking!</p>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={cn(
                  "p-4 rounded-lg max-w-[85%] shadow-sm animate-fade-in-up", // Increased padding
                  message.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto rounded-br-none"
                    : "bg-card border border-slate-200 dark:border-slate-700 mr-auto rounded-bl-none",
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={message.role === "user" ? "secondary" : "default"} className="text-xs font-semibold">
                    {message.role === "user" ? "You" : "Assistant"}
                  </Badge>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="text-base leading-relaxed">{message.content}</p> {/* Slightly larger text */}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Instructions */}
        <div className="text-sm text-slate-500 dark:text-slate-400 text-center border-t border-slate-200 dark:border-slate-700 pt-4 mt-auto">
          <p>💡 Tip: Speak clearly and wait for the response. The assistant will speak back to you!</p>
        </div>
      </CardContent>
    </Card>
  )
}
