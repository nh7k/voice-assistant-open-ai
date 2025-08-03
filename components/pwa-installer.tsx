"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import { Download, X } from "lucide-react"
import type { BeforeInstallPromptEvent } from "@/types/before-install-prompt-event"

export function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)

  useEffect(() => {
    // Register service worker with proper error handling
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("Service Worker registered successfully:", registration)

          // Check for updates
          registration.addEventListener("updatefound", () => {
            console.log("New service worker version found")
          })
        })
        .catch((error) => {
          console.warn("Service Worker registration failed:", error)
          // Dispatch custom event to notify the main app
          window.dispatchEvent(new CustomEvent("sw-registration-failed"))
          // Continue without service worker - app will still work
          console.log("App will continue without offline capabilities")
        })
    } else {
      console.log("Service Workers not supported in this browser")
      window.dispatchEvent(new CustomEvent("sw-registration-failed"))
    }

    // Handle install prompt
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === "accepted") {
      console.log("PWA installed")
    }

    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    setDeferredPrompt(null)
  }

  if (!showInstallPrompt) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80">
      <Card className="shadow-lg border-2">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Download className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">Install Voice Assistant</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Install this app for offline access and better performance
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={handleInstall} className="text-xs">
                  Install
                </Button>
                <Button size="sm" variant="outline" onClick={handleDismiss} className="text-xs bg-transparent">
                  Not now
                </Button>
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={handleDismiss} className="h-6 w-6 p-0 flex-shrink-0">
              <X className="h-3 w-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
