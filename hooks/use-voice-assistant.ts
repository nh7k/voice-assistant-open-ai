"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { OpenAIService } from "@/services/openai-service"
import { usePerformanceMonitor } from "./use-performance-monitor"
import type { SpeechRecognition } from "web-speech-api"
import type { SpeechSynthesisUtterance } from "web-speech-api"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export function useVoiceAssistant() {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentTranscript, setCurrentTranscript] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isReady, setIsReady] = useState(false)

  const { recordMetric } = usePerformanceMonitor()
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const openaiServiceRef = useRef<OpenAIService | null>(null)
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null)
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null) // New ref for current utterance

  // Refs to store timing for the current interaction
  const currentSttTimeRef = useRef<number>(0)
  const currentLlmTimeRef = useRef<number>(0)
  const ttsStartTimeRef = useRef<number>(0) // New ref for TTS start time

  const speakText = useCallback(
    async (text: string) => {
      if (!speechSynthesisRef.current) {
        console.warn("Speech synthesis not available")
        recordMetric({
          sttTime: currentSttTimeRef.current,
          llmTime: currentLlmTimeRef.current,
          ttsProcessingTime: 0,
          ttsPlaybackDuration: 0,
          audioPlaybackDelay: 0,
          timestamp: Date.now(),
        })
        // Reset current timing refs for next interaction
        currentSttTimeRef.current = 0
        currentLlmTimeRef.current = 0
        ttsStartTimeRef.current = 0
        return
      }

      // Cancel any ongoing speech before starting a new one
      speechSynthesisRef.current.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      currentUtteranceRef.current = utterance // Keep a strong reference to prevent garbage collection

      // Configure voice settings
      utterance.rate = 1.0
      utterance.pitch = 1.0
      utterance.volume = 1.0

      // Try to use a good quality voice
      const voices = speechSynthesisRef.current.getVoices()
      const preferredVoice = voices.find(
        (voice) =>
          voice.lang.startsWith("en") &&
          (voice.name.includes("Google") || voice.name.includes("Microsoft") || voice.default),
      )

      if (preferredVoice) {
        utterance.voice = preferredVoice
      }

      let ttsProcessingTimeCalculated = 0 // To store the processing time

      utterance.onstart = () => {
        console.log("Speech synthesis started")
        // Calculate TTS processing time here: from when speakText was called to when speech actually started
        ttsProcessingTimeCalculated = Math.round(performance.now() - ttsStartTimeRef.current)
      }

      utterance.onend = () => {
        const ttsPlaybackDuration = Math.round(utterance.elapsedTime) // elapsedTime is in milliseconds
        recordMetric({
          sttTime: currentSttTimeRef.current,
          llmTime: currentLlmTimeRef.current,
          ttsProcessingTime: ttsProcessingTimeCalculated, // Use the value captured onstart
          ttsPlaybackDuration: ttsPlaybackDuration,
          audioPlaybackDelay: 0,
          timestamp: Date.now(),
        })
        console.log("Speech synthesis completed")
        // Reset current timing refs for next interaction
        currentSttTimeRef.current = 0
        currentLlmTimeRef.current = 0
        ttsStartTimeRef.current = 0
        currentUtteranceRef.current = null // Clear the reference after completion
      }

      utterance.onerror = (event) => {
        if (event.error === "interrupted") {
          console.log("Speech synthesis interrupted (expected behavior).")
        } else {
          console.error("Speech synthesis error:", event.error)
        }
        // Record metrics even on error if not already recorded by onend
        if (currentSttTimeRef.current !== 0 || currentLlmTimeRef.current !== 0 || ttsStartTimeRef.current !== 0) {
          const estimatedPlaybackDuration = Math.max(100, text.length * 60) // Estimate if playback didn't complete
          recordMetric({
            sttTime: currentSttTimeRef.current,
            llmTime: currentLlmTimeRef.current,
            ttsProcessingTime:
              ttsProcessingTimeCalculated > 0
                ? ttsProcessingTimeCalculated
                : Math.round(performance.now() - ttsStartTimeRef.current), // Use calculated or estimate
            ttsPlaybackDuration: estimatedPlaybackDuration, // Use estimate on error
            audioPlaybackDelay: 0,
            timestamp: Date.now(),
          })
          currentSttTimeRef.current = 0
          currentLlmTimeRef.current = 0
          ttsStartTimeRef.current = 0
        }
        currentUtteranceRef.current = null // Clear the reference on error
      }

      try {
        speechSynthesisRef.current.speak(utterance)
      } catch (error) {
        console.error("Failed to speak text:", error)
        // Record metrics on general speak error
        recordMetric({
          sttTime: currentSttTimeRef.current,
          llmTime: currentLlmTimeRef.current,
          ttsProcessingTime: 0, // Could not start TTS
          ttsPlaybackDuration: 0,
          audioPlaybackDelay: 0,
          timestamp: Date.now(),
        })
        currentSttTimeRef.current = 0
        currentLlmTimeRef.current = 0
        ttsStartTimeRef.current = 0
        currentUtteranceRef.current = null // Clear the reference on error
      }
    },
    [recordMetric],
  )

  // Initialize services
  useEffect(() => {
    const initializeServices = async () => {
      try {
        // Check for Web Speech API support
        const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition

        if (!SpeechRecognition) {
          console.error("Speech Recognition not supported in this browser")
          setIsReady(false)
          return
        }

        // Initialize Speech Recognition
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = "en-US"

        recognition.onstart = () => {
          console.log("Speech recognition started")
          setIsListening(true)
        }

        recognition.onresult = (event) => {
          let interimTranscript = ""
          let finalTranscript = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }

          if (interimTranscript) {
            setCurrentTranscript(interimTranscript)
          }

          if (finalTranscript) {
            // Capture STT time here (from when speech ended to final transcript received)
            // For simplicity, we'll use a mock STT time as the Web Speech API doesn't expose it directly
            // In a WASM-based STT, this would come from the worker
            currentSttTimeRef.current = Math.round(Math.random() * 200 + 100) // Simulate 100-300ms STT processing
            handleFinalTranscript(finalTranscript.trim())
          }
        }

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
        }

        recognition.onend = () => {
          console.log("Speech recognition ended")
          setIsListening(false)
        }

        recognitionRef.current = recognition

        // Initialize OpenAI Service
        openaiServiceRef.current = new OpenAIService()

        // Initialize Speech Synthesis
        if ("speechSynthesis" in window) {
          speechSynthesisRef.current = window.speechSynthesis
        }

        setIsReady(true)
        console.log("Voice assistant initialized successfully")
      } catch (error) {
        console.error("Failed to initialize voice assistant:", error)
        setIsReady(false)
      }
    }

    initializeServices()

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (speechSynthesisRef.current) {
        speechSynthesisRef.current.cancel()
      }
      if (currentUtteranceRef.current) {
        currentUtteranceRef.current = null // Clear the reference on unmount
      }
    }
  }, [])

  const startListening = useCallback(() => {
    if (!isReady || isListening || !recognitionRef.current) return

    try {
      setCurrentTranscript("")
      recognitionRef.current.start()
    } catch (error) {
      console.error("Failed to start listening:", error)
    }
  }, [isReady, isListening])

  const stopListening = useCallback(() => {
    if (!isListening || !recognitionRef.current) return

    try {
      recognitionRef.current.stop()
    } catch (error) {
      console.error("Failed to stop listening:", error)
    }
  }, [isListening])

  const handleFinalTranscript = useCallback(
    async (text: string) => {
      if (!text.trim()) return

      setCurrentTranscript("")
      setIsProcessing(true)

      // Add user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: text,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])

      try {
        // Get LLM response
        const llmStartTime = performance.now()
        const response = await openaiServiceRef.current?.generateResponse(text)
        currentLlmTimeRef.current = Math.round(performance.now() - llmStartTime)

        if (response) {
          // Add assistant message
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: response,
            timestamp: new Date(),
          }

          setMessages((prev) => [...prev, assistantMessage])

          // Generate TTS
          ttsStartTimeRef.current = performance.now() // Record TTS start time before speaking
          await speakText(response)
        }
      } catch (error) {
        console.error("Failed to process transcript:", error)
      } finally {
        setIsProcessing(false)
      }
    },
    [], // speakText is not yet defined, so it cannot be a dependency
  )

  const cancelSpeechSynthesis = useCallback(() => {
    if (speechSynthesisRef.current) {
      speechSynthesisRef.current.cancel()
      console.log("Speech synthesis cancelled.")
    }
    if (currentUtteranceRef.current) {
      currentUtteranceRef.current = null // Clear the reference
    }
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setCurrentTranscript("")
    cancelSpeechSynthesis() // Cancel any ongoing speech
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    // Reset timing refs on clear
    currentSttTimeRef.current = 0
    currentLlmTimeRef.current = 0
    ttsStartTimeRef.current = 0
    console.log("Chat cleared.")
  }, [cancelSpeechSynthesis])

  return {
    isListening,
    isProcessing,
    currentTranscript,
    messages,
    startListening,
    stopListening,
    isReady,
    clearMessages,
    cancelSpeechSynthesis, // Expose cancelSpeechSynthesis
  }
}
