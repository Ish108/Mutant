import React, { useEffect, useRef, useState } from "react"

interface CinematicIntroProps {
  onComplete: () => void
}

/**
 * Movie-title superstar intro:
 * 1. Small wide-tracked "AN INITIATIVE BY" fades in over an expanding hairline.
 * 2. Monumental "ANGAD BISHT" slams in with cinematic scale-settle & sweeping light sheen.
 * 3. Smoothly dissolves into the 3D Mutant MMA Hero universe.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<"in" | "exit" | "done">("in")
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    const tExit = window.setTimeout(() => setPhase("exit"), 3200)
    const tDone = window.setTimeout(() => {
      setPhase("done")
      onCompleteRef.current()
    }, 3950)

    return () => {
      window.clearTimeout(tExit)
      window.clearTimeout(tDone)
    }
  }, [])

  if (phase === "done") return null

  const skip = () => {
    setPhase("done")
    onComplete()
  }

  return (
    <div
      data-testid="cinematic-intro"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050506] px-6 text-[#F5F5F3] transition-all duration-700 ease-out ${
        phase === "exit" ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle cinema vignette & atmospheric radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 50% 50%, rgba(184,178,166,0.09) 0%, rgba(5,5,6,0.96) 72%)",
        }}
      />

      {/* Film grain */}
      <div className="universe-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Center Superstar Title Card */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Line 1: Small wide-tracked "AN INITIATIVE BY" appearing first */}
        <p
          data-testid="intro-line-1"
          className="intro-kicker font-mono-tech text-[11px] font-medium tracking-[0.46em] text-[#B8B2A6] uppercase sm:text-xs"
        >
          An Initiative By
        </p>

        {/* Expanding razor hairline */}
        <div
          aria-hidden="true"
          className="intro-line my-4 h-px w-28 bg-gradient-to-r from-transparent via-[#B8B2A6]/70 to-transparent sm:w-44"
        />

        {/* Line 2: Monumental superstar name "ANGAD BISHT" */}
        <div className="relative overflow-hidden py-1">
          <h2
            data-testid="intro-line-2"
            className="intro-superstar font-display text-[2.2rem] leading-[1.06] tracking-[0.06em] text-[#F5F5F3] uppercase sm:text-[4.2rem] lg:text-[5.8rem]"
          >
            ANGAD BISHT
          </h2>
          {/* Sweeping cinematic light flare across the name */}
          <div
            aria-hidden="true"
            className="intro-flare pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg]"
          />
        </div>

        {/* Subtle credit line */}
        <p className="intro-credit font-mono-tech mt-4 text-[10px] tracking-[0.34em] text-[#8A8A8F] uppercase sm:text-[11px]">
          MFN WORLD CHAMPION · ROAD TO UFC · DEHRADUN
        </p>
      </div>

      {/* Subtle Skip button */}
      <button
        type="button"
        data-testid="skip-intro-btn"
        onClick={skip}
        className="font-mono-tech absolute right-6 bottom-6 z-20 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[10px] tracking-[0.22em] text-[#8A8A8F] uppercase transition hover:border-[#B8B2A6] hover:text-[#F5F5F3]"
      >
        Skip Intro
      </button>
    </div>
  )
}
