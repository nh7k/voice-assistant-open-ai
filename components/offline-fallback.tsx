"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Wifi } from "lucide-react"

export function OfflineFallback() {
  return (
    <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
          <AlertTriangle className="h-5 w-5" />
          Limited Functionality
          <Badge variant="outline" className="ml-auto border-orange-300 text-orange-700">
            <Wifi className="h-3 w-3 mr-1" />
            Online Only
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-orange-700 dark:text-orange-300">
          Service Worker registration failed. The app will work but without offline capabilities. Some features may
          require an internet connection.
        </p>
      </CardContent>
    </Card>
  )
}
