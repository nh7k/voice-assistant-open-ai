"use client"
import { Badge } from "@/components/ui/badge"
import { VoiceAssistant } from "@/components/voice-assistant"
import { usePerformanceMonitor } from "@/hooks/use-performance-monitor" // Keep this for the latency button

export default function Home() {
  const { metrics } = usePerformanceMonitor() // Get metrics from the hook
  const latestMetric = metrics.length > 0 ? metrics[metrics.length - 1] : null // Get the latest metric

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {" "}
          {/* Changed from max-w-4xl to max-w-2xl since we only have one column now */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">Voice Assistant PWA</h1>
            <p className="text-slate-600 dark:text-slate-400">Real-time voice assistant using browser Speech APIs</p>
            <Badge variant="secondary" className="mt-2">
              Target Latency: &lt; 1.2s
            </Badge>
          </div>
          {/* Single column layout with just the Voice Assistant */}
          <VoiceAssistant latestMetric={latestMetric} />
        </div>
      </div>
    </div>
  )
}
