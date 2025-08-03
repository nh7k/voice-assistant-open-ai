"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Activity, Clock, Zap, Volume2 } from "lucide-react" // Added Volume2 for TTS Playback
import { usePerformanceMonitor } from "@/hooks/use-performance-monitor"
import { cn, formatMilliseconds } from "@/lib/utils" // Import formatMilliseconds

export function PerformanceMonitor() {
  const { metrics, averages, isOnline } = usePerformanceMonitor()
  const latestMetric = metrics.length > 0 ? metrics[metrics.length - 1] : null

  return (
    <Card className="shadow-lg rounded-xl flex flex-col min-h-[400px]">
      {" "}
      {/* Removed max-h-[calc(100vh-100px)] */}
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
          <Activity className="h-5 w-5" />
          Performance Monitor
          <Badge variant={isOnline ? "default" : "destructive"} className="ml-auto">
            {isOnline ? "Online" : "Offline"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-6 p-6 pt-0 overflow-y-auto">
        {" "}
        {/* Added overflow-y-auto */}
        {/* Prominent Total Latency Display */}
        <div className="text-center py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Latest Total Latency</h3>
          <div
            className={cn(
              "text-5xl font-extrabold tabular-nums transition-colors duration-300",
              latestMetric && latestMetric.totalLatency <= 1200
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400",
            )}
          >
            {latestMetric ? formatMilliseconds(latestMetric.totalLatency) : "N/A"}
          </div>
          <Progress
            value={Math.min((latestMetric?.totalLatency || 0) / 1200) * 100}
            className="h-3 mt-4"
            indicatorClassName={latestMetric && latestMetric.totalLatency <= 1200 ? "bg-green-500" : "bg-red-500"}
          />
          <p className="text-xs text-slate-500 mt-2">Target: &lt; 1.2s</p>
        </div>
        {/* Current Metrics Breakdown */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Breakdown (Latest)</h3>

          {latestMetric ? (
            <div className="space-y-3">
              {Object.entries(latestMetric).map(([key, value]) => {
                if (key === "timestamp" || key === "totalLatency" || key === "audioPlaybackDelay") return null // Hide audioPlaybackDelay as it's 0 for Web Speech API
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                      <span className="capitalize">
                        {key === "ttsProcessingTime"
                          ? "TTS Processing"
                          : key === "ttsPlaybackDuration"
                            ? "TTS Playback"
                            : key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className="font-mono text-slate-800 dark:text-slate-200">
                        {formatMilliseconds(value as number)}
                      </span>
                    </div>
                    <Progress value={Math.min(((value as number) / 1000) * 100, 100)} className="h-2" />
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No metrics yet. Start a conversation!</p>
          )}
        </div>
        {/* Averages */}
        {averages && (
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Averages (Last 10)</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>STT</span>
                </div>
                <p className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {formatMilliseconds(averages.sttTime)}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Zap className="h-3 w-3" />
                  <span>LLM</span>
                </div>
                <p className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {formatMilliseconds(averages.llmTime)}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>TTS Proc.</span>
                </div>
                <p className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {formatMilliseconds(averages.ttsProcessingTime)}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Volume2 className="h-3 w-3" />
                  <span>TTS Play.</span>
                </div>
                <p className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {formatMilliseconds(averages.ttsPlaybackDuration)}
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Activity className="h-3 w-3" />
                  <span>Total</span>
                </div>
                <p
                  className={cn(
                    "font-mono text-xs",
                    averages.totalLatency <= 1200
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400",
                  )}
                >
                  {formatMilliseconds(averages.totalLatency)}
                </p>
              </div>
            </div>
          </div>
        )}
        {/* Console Table Button */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={() => {
              if (metrics.length > 0) {
                console.table(metrics.slice(-10))
              }
            }}
            className="w-full text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            View detailed metrics in console (F12)
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
