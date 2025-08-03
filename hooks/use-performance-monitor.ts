"use client"

import { useState, useCallback } from "react"

export interface PerformanceMetric {
  sttTime: number // Speech-to-text processing time
  llmTime: number // LLM response time
  ttsProcessingTime: number // TTS processing time
  ttsPlaybackDuration: number // TTS playback duration
  audioPlaybackDelay: number // Audio playback delay
  timestamp: number
  totalLatency: number // Calculated total latency
}

export interface PerformanceAverages {
  avgSttTime: number
  avgLlmTime: number
  avgTtsProcessingTime: number
  avgTtsPlaybackDuration: number
  avgAudioPlaybackDelay: number
  avgTotalLatency: number
  count: number
}

export function usePerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([])

  const recordMetric = useCallback((metric: Omit<PerformanceMetric, "totalLatency">) => {
    const totalLatency = metric.sttTime + metric.llmTime + metric.ttsProcessingTime + metric.audioPlaybackDelay

    const fullMetric: PerformanceMetric = {
      ...metric,
      totalLatency,
    }

    setMetrics((prev) => {
      const newMetrics = [...prev, fullMetric]

      // Log to console for debugging
      console.log("Performance Metric Recorded:", fullMetric)

      // Create a detailed console table for the latest metrics
      const recentMetrics = newMetrics.slice(-5) // Show last 5 metrics
      console.table(
        recentMetrics.map((m, index) => ({
          "#": newMetrics.length - recentMetrics.length + index + 1,
          "STT (ms)": m.sttTime,
          "LLM (ms)": m.llmTime,
          "TTS Proc (ms)": m.ttsProcessingTime,
          "TTS Play (ms)": m.ttsPlaybackDuration,
          "Audio Delay (ms)": m.audioPlaybackDelay,
          "Total (ms)": m.totalLatency,
          "Under 1.2s": m.totalLatency <= 1200 ? "✅" : "❌",
        })),
      )

      return newMetrics
    })
  }, [])

  const getAverages = useCallback((): PerformanceAverages => {
    if (metrics.length === 0) {
      return {
        avgSttTime: 0,
        avgLlmTime: 0,
        avgTtsProcessingTime: 0,
        avgTtsPlaybackDuration: 0,
        avgAudioPlaybackDelay: 0,
        avgTotalLatency: 0,
        count: 0,
      }
    }

    const totals = metrics.reduce(
      (acc, metric) => ({
        sttTime: acc.sttTime + metric.sttTime,
        llmTime: acc.llmTime + metric.llmTime,
        ttsProcessingTime: acc.ttsProcessingTime + metric.ttsProcessingTime,
        ttsPlaybackDuration: acc.ttsPlaybackDuration + metric.ttsPlaybackDuration,
        audioPlaybackDelay: acc.audioPlaybackDelay + metric.audioPlaybackDelay,
        totalLatency: acc.totalLatency + metric.totalLatency,
      }),
      {
        sttTime: 0,
        llmTime: 0,
        ttsProcessingTime: 0,
        ttsPlaybackDuration: 0,
        audioPlaybackDelay: 0,
        totalLatency: 0,
      },
    )

    return {
      avgSttTime: Math.round(totals.sttTime / metrics.length),
      avgLlmTime: Math.round(totals.llmTime / metrics.length),
      avgTtsProcessingTime: Math.round(totals.ttsProcessingTime / metrics.length),
      avgTtsPlaybackDuration: Math.round(totals.ttsPlaybackDuration / metrics.length),
      avgAudioPlaybackDelay: Math.round(totals.audioPlaybackDelay / metrics.length),
      avgTotalLatency: Math.round(totals.totalLatency / metrics.length),
      count: metrics.length,
    }
  }, [metrics])

  const clearMetrics = useCallback(() => {
    setMetrics([])
    console.log("Performance metrics cleared")
  }, [])

  return {
    metrics,
    recordMetric,
    getAverages,
    clearMetrics,
  }
}
