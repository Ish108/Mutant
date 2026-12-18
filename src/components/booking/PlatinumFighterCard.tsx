import React, { useState } from "react"
import { CheckCircle2, Diamond, Shield, Sparkles } from "lucide-react"

export interface PlatinumFighterCardProps {
  fullName: string
  phone: string
  mode: "local" | "outstation"
  track: string
  coach: string
  preferredSlot: "morning" | "evening"
  passId?: string | null
  finish: "platinum" | "diamond"
  onFinishChange: (next: "platinum" | "diamond") => void
}

export const PlatinumFighterCard: React.FC<PlatinumFighterCardProps> = ({
  fullName,
  phone,
  mode,
  track,
  coach,
  preferredSlot,
  passId,
  finish,
  onFinishChange,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 })

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    })
  }

  const handleLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 })

  const isDiamond = finish === "diamond"
  const displayName = fullName.trim() || "YOUR NAME HERE"
  const displayPhone = phone.trim() || "+91 ••••• •••••"
  const slotText = preferredSlot === "morning" ? "06:30 to 11:00" : "16:00 to 20:30"
  const modeLabel = mode === "outstation" ? "3-MONTH FIGHT CAMP" : "FREE INTRO TRIAL"

  return (
    <div className="flex min-w-0 w-full flex-col gap-3">
      {/* Finish Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="font-mono-tech text-[10px] tracking-[0.2em] uppercase"
          style={{ color: "var(--fg-stone)" }}
        >
          Live Athlete Pass Preview
        </span>
        <div
          className="inline-flex border p-0.5"
          style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
        >
          {(["platinum", "diamond"] as const).map((tier) => {
            const active = finish === tier
            return (
              <button
                key={tier}
                type="button"
                data-testid={`card-finish-${tier}`}
                onClick={() => onFinishChange(tier)}
                className="font-mono-tech inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase transition"
                style={{
                  backgroundColor: active ? "var(--cta-bg)" : "transparent",
                  color: active ? "var(--cta-fg)" : "var(--fg-silverback)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {tier === "diamond" ? <Diamond className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                <span>{tier}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="w-full"
        style={{ perspective: "1200px" }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div
          data-testid="platinum-fighter-card"
          data-finish={finish}
          className="relative overflow-hidden border p-5 sm:p-6 transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            transformStyle: "preserve-3d",
            borderColor: isDiamond ? "rgba(235, 244, 255, 0.55)" : "rgba(225, 224, 220, 0.42)",
            background: isDiamond
              ? "linear-gradient(135deg, #161a21 0%, #2b323e 26%, #0f1218 52%, #313946 78%, #10131a 100%)"
              : "linear-gradient(135deg, #1b1b1e 0%, #34343a 28%, #141417 54%, #2c2b2f 82%, #111114 100%)",
            boxShadow: isDiamond
              ? "0 28px 65px -24px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 40px rgba(210,232,255,0.12)"
              : "0 28px 65px -24px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.34), inset 0 0 36px rgba(215,212,205,0.1)",
            color: "#F5F5F3",
          }}
        >
          {/* Faceted Diamond Crystal Lines / Brushed Platinum Grain */}
          {isDiamond ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(125deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 36px), repeating-linear-gradient(35deg, rgba(200,228,255,0.12) 0 1px, transparent 1px 44px)",
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0 1px, transparent 1px 4px)",
              }}
            />
          )}

          {/* Pointer-Reactive Holographic Specular Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              background: isDiamond
                ? `radial-gradient(65% 55% at ${tilt.gx}% ${tilt.gy}%, rgba(232,244,255,0.38), rgba(186,214,255,0.12) 38%, transparent 72%)`
                : `radial-gradient(65% 55% at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.3), rgba(196,192,182,0.1) 40%, transparent 72%)`,
            }}
          />

          {/* Top Row: Emblem + Tier Badge */}
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/media/ig-profile-logo.jpg"
                alt="Mutant MMA Crest"
                className="h-10 w-10 rounded-full border border-white/35 object-cover shadow-md"
              />
              <div>
                <div className="font-display text-lg leading-none font-extrabold tracking-[0.14em] uppercase">
                  MUTANT MMA
                </div>
                <div className="font-mono-tech mt-1 text-[9px] tracking-[0.22em] text-white/65 uppercase">
                  DEHRADUN · 640M ELEVATION
                </div>
              </div>
            </div>

            <div className="text-right">
              <div
                className="font-mono-tech inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase"
                style={{
                  borderColor: isDiamond ? "rgba(220,238,255,0.5)" : "rgba(245,245,243,0.35)",
                  backgroundColor: isDiamond ? "rgba(220,238,255,0.12)" : "rgba(255,255,255,0.08)",
                }}
              >
                {isDiamond ? <Diamond className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                <span>{isDiamond ? "DIAMOND EDITION" : "PLATINUM EDITION"}</span>
              </div>
              <div className="font-mono-tech mt-1.5 text-[10px] tracking-[0.18em] text-white/55 uppercase">
                {passId ? `SERIAL · ${passId}` : "DRAFT · PREVIEW"}
              </div>
            </div>
          </div>

          {/* Middle: Live Etched Athlete Name & Mode */}
          <div className="relative z-10 mt-7 border-y border-white/15 py-4">
            <div className="font-mono-tech text-[9px] tracking-[0.24em] text-white/55 uppercase">
              REGISTERED ATHLETE · {modeLabel}
            </div>
            <div
              data-testid="card-athlete-name"
              className="font-display mt-1 truncate text-4xl leading-none font-black tracking-[0.04em] text-white uppercase sm:text-5xl"
              style={{
                textShadow: isDiamond
                  ? "0 2px 18px rgba(210, 232, 255, 0.35)"
                  : "0 2px 14px rgba(255, 255, 255, 0.22)",
              }}
            >
              {displayName}
            </div>
          </div>

          {/* Specs Grid */}
          <div className="relative z-10 mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-left">
            <div>
              <div className="font-mono-tech text-[9px] tracking-[0.2em] text-white/50 uppercase">
                DISCIPLINE / TRACK
              </div>
              <div
                data-testid="card-track"
                className="mt-0.5 truncate text-xs font-semibold text-white/95"
              >
                {track}
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[9px] tracking-[0.2em] text-white/50 uppercase">
                CORNER / COACH
              </div>
              <div
                data-testid="card-coach"
                className="mt-0.5 truncate text-xs font-semibold text-white/95"
              >
                {coach}
              </div>
            </div>

            <div>
              <div className="font-mono-tech text-[9px] tracking-[0.2em] text-white/50 uppercase">
                SESSION WINDOW
              </div>
              <div className="font-mono-tech mt-0.5 text-xs text-white/90">{slotText}</div>
            </div>

            <div>
              <div className="font-mono-tech text-[9px] tracking-[0.2em] text-white/50 uppercase">
                ATHLETE CONTACT
              </div>
              <div
                data-testid="card-phone"
                className="font-mono-tech mt-0.5 truncate text-xs text-white/90"
              >
                {displayPhone}
              </div>
            </div>
          </div>

          {/* Bottom Strip: Verification Status & Micro-Barcode */}
          <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-white/15 pt-3.5">
            <div className="font-mono-tech flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase">
              {passId ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                  <span className="font-semibold text-white">VERIFIED · READY FOR RANA PLAZA</span>
                </>
              ) : (
                <span className="text-white/65">COMPLETE FORM TO LOCK PASS</span>
              )}
            </div>

            {/* Minimal metallic barcode bars */}
            <div className="flex h-4 items-stretch gap-[2px] opacity-65" aria-hidden="true">
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2].map((w, i) => (
                <span key={i} className="bg-white/80" style={{ width: `${w}px` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
