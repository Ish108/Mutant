import React, { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

export interface SectionMeta {
  id: string
  label: string
}

interface LivingUniverseHUDProps {
  sections: readonly SectionMeta[]
  activeSection: string
  onJump: (id: string) => void
  onStep: (dir: 1 | -1) => void
  swipeBanner: { dir: 1 | -1; label: string; key: number } | null
}

interface Ripple {
  id: number
  x: number
  y: number
}

/**
 * Living Interactive Layer:
 * 1. Subtle architectural click shockwave ripple wherever the user clicks in the universe.
 * 2. Minimalist right-edge depth rail (01..09) + prev/next swipe triggers.
 * 3. Brief directional telemetry banner when swiping left/right between sections.
 */
export const LivingUniverseHUD: React.FC<LivingUniverseHUDProps> = ({
  sections,
  activeSection,
  onJump,
  onStep,
  swipeBanner,
}) => {
  const [ripples, setRipples] = useState<Ripple[]>([])

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const onPointerDown = (e: PointerEvent) => {
      // Skip ripples when interacting directly with form inputs or map canvas
      if (e.target instanceof Element && e.target.closest("input, textarea, select, .maplibregl-map")) return
      const id = Date.now() + Math.random()
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }])
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 720)
    }

    window.addEventListener("pointerdown", onPointerDown, { passive: true })
    return () => window.removeEventListener("pointerdown", onPointerDown)
  }, [])

  const activeIdx = Math.max(
    0,
    sections.findIndex((s) => s.id === activeSection)
  )

  return (
    <>
      {/* 1. Tactile Octagon Click Impact Ripples */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
        {ripples.map((r) => (
          <div
            key={r.id}
            className="universe-click-ripple absolute"
            style={{ left: r.x, top: r.y }}
          />
        ))}
      </div>

      {/* 2. Right-Edge Architectural Section Rail + Swipe Arrows (Desktop) */}
      <aside
        aria-label="Universe section rail"
        className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 lg:flex"
      >
        <button
          type="button"
          data-testid="rail-prev-btn"
          onClick={() => onStep(-1)}
          aria-label="Previous section (or swipe right)"
          title="Previous section (Swipe Right)"
          className="inline-flex h-7 w-7 items-center justify-center border backdrop-blur-sm transition hover:opacity-100"
          style={{
            borderColor: "var(--border-hairline)",
            backgroundColor: "var(--bg-glass)",
            color: "var(--fg-stone)",
          }}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex flex-col items-center gap-1.5 py-1">
          {sections.map((sec, idx) => {
            const active = sec.id === activeSection
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onJump(sec.id)}
                aria-label={`Jump to ${sec.label}`}
                title={`${String(idx + 1).padStart(2, "0")} · ${sec.label}`}
                className="group flex items-center justify-end py-0.5"
              >
                <span
                  className="block h-[2px] transition-all duration-300"
                  style={{
                    width: active ? "22px" : "9px",
                    backgroundColor: active ? "var(--fg-hex)" : "var(--fg-muted)",
                    opacity: active ? 1 : 0.45,
                  }}
                />
              </button>
            )
          })}
        </div>

        <div
          className="font-mono-tech text-[9px] tracking-[0.18em] uppercase"
          style={{ color: "var(--fg-stone)" }}
        >
          {String(activeIdx + 1).padStart(2, "0")}/{String(sections.length).padStart(2, "0")}
        </div>

        <button
          type="button"
          data-testid="rail-next-btn"
          onClick={() => onStep(1)}
          aria-label="Next section (or swipe left)"
          title="Next section (Swipe Left)"
          className="inline-flex h-7 w-7 items-center justify-center border backdrop-blur-sm transition hover:opacity-100"
          style={{
            borderColor: "var(--border-hairline)",
            backgroundColor: "var(--bg-glass)",
            color: "var(--fg-stone)",
          }}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </aside>

      {/* 2B. Mobile & Tablet Compact Bottom Section Navigator Pill (< lg) */}
      <nav
        aria-label="Mobile section navigator"
        data-testid="mobile-section-pill"
        className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 border px-2 py-1.5 backdrop-blur-md lg:hidden"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--bg-glass)",
        }}
      >
        <button
          type="button"
          data-testid="mobile-prev-btn"
          onClick={() => onStep(-1)}
          aria-label="Previous section"
          className="inline-flex h-8 w-8 items-center justify-center border transition active:scale-95"
          style={{
            borderColor: "var(--border-hairline)",
            color: "var(--fg-hex)",
          }}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="font-mono-tech whitespace-nowrap px-2 text-center text-[10px] tracking-[0.16em] uppercase">
          <span style={{ color: "var(--fg-stone)" }}>
            {String(activeIdx + 1).padStart(2, "0")}/{String(sections.length).padStart(2, "0")}
          </span>
          <span className="mx-1.5 opacity-40">/</span>
          <span style={{ color: "var(--fg-hex)" }}>{sections[activeIdx]?.label}</span>
        </div>

        <button
          type="button"
          data-testid="mobile-next-btn"
          onClick={() => onStep(1)}
          aria-label="Next section"
          className="inline-flex h-8 w-8 items-center justify-center border transition active:scale-95"
          style={{
            borderColor: "var(--border-hairline)",
            color: "var(--fg-hex)",
          }}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </nav>

      {/* 3. Brief Swipe Navigation Telemetry Banner */}
      {swipeBanner && (
        <div
          key={swipeBanner.key}
          data-testid="swipe-banner"
          className="swipe-banner-pop pointer-events-none fixed bottom-16 left-1/2 z-40 -translate-x-1/2 border px-4 py-2 backdrop-blur-md lg:bottom-6"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--bg-glass)",
            color: "var(--fg-hex)",
          }}
        >
          <span className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] tracking-[0.24em] uppercase">
            {swipeBanner.dir === -1 && <ChevronLeft className="h-3 w-3" />}
            <span>{swipeBanner.label}</span>
            {swipeBanner.dir === 1 && <ChevronRight className="h-3 w-3" />}
          </span>
        </div>
      )}
    </>
  )
}
