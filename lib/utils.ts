import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMilliseconds(ms: number): string {
  if (ms < 0) return "00:00:00.000" // Handle negative values and ensure full format

  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const milliseconds = ms % 1000

  const pad = (num: number, size: number) => num.toString().padStart(size, "0")

  const formattedHours = pad(hours, 2)
  const formattedMinutes = pad(minutes, 2)
  const formattedSeconds = pad(seconds, 2)
  const formattedMilliseconds = pad(milliseconds, 3)

  // Always return the full HH:MM:SS.MMM format for consistency
  return `${formattedHours}:${formattedMinutes}:${formattedSeconds}.${formattedMilliseconds}`
}
