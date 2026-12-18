import React from "react"
import { useCountdown, pad2 } from "@/hooks/useCountdown"

interface FightCountdownProps {
  iso: string
  label: string
  compact?: boolean
  onClick?: () => void
}

export const FightCountdown: React.FC<FightCountdownProps> = ({ iso, label, compact, onClick }) => {
  const c = useCountdown(iso)
  const body = c.past
    ? "FIGHT NIGHT IS LIVE"
    : `${pad2(c.d)}D ${pad2(c.h)}H ${pad2(c.m)}M ${pad2(c.s)}S`
  const inner = (
    <>
      <span
        className="radar-ping-dot inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: "var(--fg-hex)" }}
      />
      <span style={{ color: "var(--fg-stone)" }}>{label}</span>
      <span data-testid="countdown-value" className="font-semibold" style={{ color: "var(--fg-hex)" }}>
        {body}
      </span>
    </>
  )
  const cls = `font-mono-tech inline-flex items-center gap-2.5 border backdrop-blur-md ${
    compact ? "px-2.5 py-1.5 text-[10px]" : "px-3.5 py-2 text-[11px]"
  } tracking-[0.16em] uppercase`
  const style = {
    backgroundColor: "var(--bg-glass)",
    borderColor: "var(--border-strong)",
  }
  return onClick ? (
    <button
      type="button"
      data-testid="next-fight-pill"
      onClick={onClick}
      className={`${cls} transition hover:opacity-80`}
      style={style}
    >
      {inner}
    </button>
  ) : (
    <div className={cls} style={style}>
      {inner}
    </div>
  )
}
