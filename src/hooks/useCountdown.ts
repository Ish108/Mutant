import { useEffect, useState } from "react"

export interface CountdownParts {
  d: number
  h: number
  m: number
  s: number
  past: boolean
}

export function useCountdown(iso: string): CountdownParts {
  const target = new Date(iso).getTime()
  const calc = (): CountdownParts => {
    const diff = target - Date.now()
    if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, past: true }
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff / 3600000) % 24),
      m: Math.floor((diff / 60000) % 60),
      s: Math.floor((diff / 1000) % 60),
      past: false,
    }
  }
  const [parts, setParts] = useState<CountdownParts>(calc)
  useEffect(() => {
    const id = window.setInterval(() => setParts(calc()), 1000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso])
  return parts
}

export const pad2 = (n: number) => String(n).padStart(2, "0")
