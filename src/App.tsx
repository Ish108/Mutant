import React, { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
  Youtube,
} from "lucide-react"
import { MutantUniverseCanvas } from "@/components/universe/MutantUniverseCanvas"
import { LivingUniverseHUD } from "@/components/universe/LivingUniverseHUD"
import { CinematicIntro } from "@/components/hero/CinematicIntro"
import { StrikeText } from "@/components/hero/StrikeText"
import { FightCountdown } from "@/components/hero/FightCountdown"
import { StrikeCursor } from "@/components/ui/StrikeCursor"
import { StoryPanel } from "@/components/drawers/panels/StoryPanel"
import { BatchQuiz } from "@/components/drawers/BatchQuiz"
import { RosterPanel } from "@/components/drawers/panels/RosterPanel"
import { CampPanel } from "@/components/drawers/panels/CampPanel"
import { ReviewsPanel } from "@/components/drawers/panels/ReviewsPanel"
import { GamifiedLocationMap } from "@/components/map/GamifiedLocationMap"
import { TrialBookingSection } from "@/components/booking/TrialBookingSection"
import {
  ACADEMY_LOCATION,
  DISCIPLINES_SCHEDULE,
  DISCIPLINE_CHIPS,
  FIGHT_EVENTS,
  MEDIA_LINKS,
  PRICING_PLANS,
  TRAINING_LEVELS,
} from "@/data/mutantData"
import { soundEngine } from "@/lib/soundEngine"

const NAV_SECTIONS = [
  { id: "origin", label: "Origin" },
  { id: "story", label: "Story" },
  { id: "levels", label: "Levels & Fees" },
  { id: "craft", label: "Schedule" },
  { id: "fighters", label: "Fighters" },
  { id: "camp", label: "3-Month Camp" },
  { id: "reviews", label: "Reviews & FAQ" },
  { id: "map", label: "Map" },
] as const

const ALL_SECTIONS = [
  ...NAV_SECTIONS,
  { id: "trial", label: "Free Trial" },
] as const

export function App() {
  const scrollProgressRef = useRef<number>(0)
  const activeSectionRef = useRef<string>("origin")
  const swipeLockUntilRef = useRef<number>(0)
  const loopChargeRef = useRef<number>(0)
  const loopCooldownRef = useRef<number>(0)
  const loopDecayTimerRef = useRef<number | null>(null)

  const [activeSection, setActiveSection] = useState<string>("origin")
  const [swipeBanner, setSwipeBanner] = useState<{ dir: 1 | -1; label: string; key: number } | null>(null)
  const [loopCharge, setLoopCharge] = useState<number>(0)
  const [isLoopWarping, setIsLoopWarping] = useState<boolean>(false)
  const [introDone, setIntroDone] = useState<boolean>(false)
  const [selectedLevelIdx, setSelectedLevelIdx] = useState<number>(0)
  const [activeDiscIdx, setActiveDiscIdx] = useState<number>(0)
  const [soundOn, setSoundOn] = useState<boolean>(false)
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("mutant-theme")
      if (saved === "light" || saved === "dark") return saved
    }
    return "dark"
  })

  // Shared booking prefill state (from Fighter Cards, Batch Quiz, or 3-Month Camp)
  const [bookingPrefill, setBookingPrefill] = useState<{
    coach?: string
    mode?: "local" | "outstation"
    track?: string
    signal: number
  }>({ signal: 0 })

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    document.documentElement.classList.toggle("dark", theme === "dark")
    try {
      window.localStorage.setItem("mutant-theme", theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }, [])

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
      activeSectionRef.current = id
      setActiveSection(id)
    }
  }, [])

  const triggerUniverseLoop = useCallback(() => {
    const now = performance.now()
    if (now < loopCooldownRef.current) return
    loopCooldownRef.current = now + 1500
    loopChargeRef.current = 0
    setLoopCharge(0)
    setIsLoopWarping(true)
    soundEngine.playWhoosh(1.0)
    setSwipeBanner({ dir: 1, label: "LOOP · 01 · ORIGIN", key: Date.now() })

    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
      scrollProgressRef.current = 0
      activeSectionRef.current = "origin"
      setActiveSection("origin")
    }, 230)

    // Re-clamp top=0 to absorb any trailing trackpad/wheel momentum during the warp fade
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
      scrollProgressRef.current = 0
    }, 440)

    window.setTimeout(() => {
      setIsLoopWarping(false)
    }, 680)
  }, [])

  const stepSection = useCallback(
    (dir: 1 | -1) => {
      const now = performance.now()
      if (now < swipeLockUntilRef.current) return
      swipeLockUntilRef.current = now + 520

      const curIdx = Math.max(
        0,
        ALL_SECTIONS.findIndex((s) => s.id === activeSectionRef.current)
      )
      const nextIdx = (curIdx + dir + ALL_SECTIONS.length) % ALL_SECTIONS.length
      if (dir === 1 && curIdx === ALL_SECTIONS.length - 1 && nextIdx === 0) {
        triggerUniverseLoop()
        return
      }
      const next = ALL_SECTIONS[nextIdx]
      soundEngine.playWhoosh(0.82)
      scrollToSection(next.id)
      const label = `${String(nextIdx + 1).padStart(2, "0")} · ${next.label}`
      setSwipeBanner({ dir, label, key: Date.now() })
    },
    [scrollToSection, triggerUniverseLoop]
  )

  useEffect(() => {
    activeSectionRef.current = activeSection
  }, [activeSection])

  // Swipe Left -> Next Section | Swipe Right -> Previous Section
  // Supports Touch Swipe, Trackpad 2-Finger Horizontal Swipe, Mouse Horizontal Drag, and Arrow Keys
  useEffect(() => {
    const isIgnoredTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false
      return Boolean(
        target.closest(
          "input, textarea, select, option, .maplibregl-map, .ffl-root, [data-swipe-ignore]"
        )
      )
    }

    let touchStartX = 0
    let touchStartY = 0
    let touchValid = false

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || isIgnoredTarget(e.target)) {
        touchValid = false
        return
      }
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
      touchValid = true
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchValid || e.changedTouches.length === 0) return
      touchValid = false
      const dx = e.changedTouches[0].clientX - touchStartX
      const dy = e.changedTouches[0].clientY - touchStartY
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        // Swipe Left (dx < 0) -> Next Section (+1); Swipe Right (dx > 0) -> Previous Section (-1)
        stepSection(dx < 0 ? 1 : -1)
        return
      }
      // Firm upward pull at the very bottom of the last section -> loop back to Hero Origin
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12
      if (atBottom && dy < -130 && Math.abs(dy) > Math.abs(dx) * 1.5) {
        triggerUniverseLoop()
      }
    }

    let pointerStartX = 0
    let pointerStartY = 0
    let pointerValid = false

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || isIgnoredTarget(e.target)) {
        pointerValid = false
        return
      }
      const el = e.target as HTMLElement | null
      if (el?.closest("button, a, label")) {
        pointerValid = false
        return
      }
      pointerStartX = e.clientX
      pointerStartY = e.clientY
      pointerValid = true
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerValid || e.pointerType !== "mouse") return
      pointerValid = false
      const dx = e.clientX - pointerStartX
      const dy = e.clientY - pointerStartY
      if (Math.abs(dx) > 95 && Math.abs(dx) > Math.abs(dy) * 1.75) {
        stepSection(dx < 0 ? 1 : -1)
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (isIgnoredTarget(e.target)) return
      if (Math.abs(e.deltaX) > 36 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.45) {
        // Two-finger swipe left (deltaX > 0) -> Next Section; swipe right (deltaX < 0) -> Previous
        stepSection(e.deltaX > 0 ? 1 : -1)
        return
      }
      // Infinite Universe Loop: requires deliberate, sustained downward scroll at the very bottom
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 10
      if (atBottom && e.deltaY > 0 && performance.now() >= loopCooldownRef.current) {
        const nextCharge = Math.min(1, loopChargeRef.current + Math.min(0.14, e.deltaY / 1150))
        loopChargeRef.current = nextCharge
        setLoopCharge(nextCharge)
        if (loopDecayTimerRef.current) window.clearTimeout(loopDecayTimerRef.current)
        if (nextCharge >= 1) {
          triggerUniverseLoop()
        } else {
          loopDecayTimerRef.current = window.setTimeout(() => {
            loopChargeRef.current = 0
            setLoopCharge(0)
          }, 1200)
        }
      } else if (e.deltaY < 0 && loopChargeRef.current > 0) {
        loopChargeRef.current = 0
        setLoopCharge(0)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isIgnoredTarget(e.target)) return
      if (e.key === "ArrowRight") {
        stepSection(1)
      } else if (e.key === "ArrowLeft") {
        stepSection(-1)
      }
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    window.addEventListener("pointerdown", onPointerDown, { passive: true })
    window.addEventListener("pointerup", onPointerUp, { passive: true })
    window.addEventListener("wheel", onWheel, { passive: true })
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchend", onTouchEnd)
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKeyDown)
      if (loopDecayTimerRef.current) window.clearTimeout(loopDecayTimerRef.current)
    }
  }, [stepSection, triggerUniverseLoop])

  const handleBookWithCoach = useCallback(
    (coachOption: string) => {
      setBookingPrefill((prev) => ({
        coach: coachOption,
        mode: "local",
        signal: prev.signal + 1,
      }))
      scrollToSection("trial")
    },
    [scrollToSection]
  )

  const handleApplyCamp = useCallback(() => {
    setBookingPrefill((prev) => ({
      mode: "outstation",
      track: "Level 03: Amateur / Pro Fight Camp",
      signal: prev.signal + 1,
    }))
    scrollToSection("trial")
  }, [scrollToSection])

  // Drive live 3D WebGL camera flight from natural page scroll + track active nav highlight
  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)

    const ids = [...NAV_SECTIONS.map((s) => s.id), "trial"]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) {
          setActiveSection(visible.target.id)
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    )
    ids.forEach((id) => {
      const node = document.getElementById(id)
      if (node) io.observe(node)
    })

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      io.disconnect()
    }
  }, [])

  const handleToggleSound = () => {
    const next = soundEngine.toggle()
    setSoundOn(next)
    if (next) soundEngine.playClick()
  }

  // Subtle mechanical click feedback on interactive controls whenever sound is enabled
  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      if (!soundEngine.isEnabled()) return
      if (!(e.target instanceof Element)) return
      if (e.target.closest("[data-testid='sound-toggle-btn']")) return
      if (e.target.closest("button, a, .ffl-shell, [role='button']")) {
        soundEngine.playClick()
      }
    }
    window.addEventListener("click", onGlobalClick, { passive: true })
    return () => window.removeEventListener("click", onGlobalClick)
  }, [])
  const isLight = theme === "light"

  return (
    <div
      className="relative min-h-screen w-full transition-colors duration-300"
      style={{ color: "var(--fg-hex)" }}
    >
      {/* CINEMATIC SUPERSTAR MOVIE INTRO ("An Initiative By" -> "ANGAD BISHT") */}
      {!introDone && <CinematicIntro onComplete={() => setIntroDone(true)} />}

      {/* INFINITE UNIVERSE LOOP WARP VEIL (Last Section -> Hero Origin) */}
      {isLoopWarping && (
        <div
          data-testid="universe-loop-warp"
          aria-hidden="true"
          className="universe-loop-warp pointer-events-none fixed inset-0 z-[90]"
          style={{ backgroundColor: "var(--bg-void)" }}
        />
      )}

      {/* FIXED LIVE 3D CANVAS (Hero Logo Relief in Section 01 + Always-Moving Hex Lights & Dust behind ALL sections) */}
      <MutantUniverseCanvas scrollProgressRef={scrollProgressRef} theme={theme} introDone={introDone} />

      <StrikeCursor />
      <LivingUniverseHUD
        sections={ALL_SECTIONS}
        activeSection={activeSection}
        onJump={scrollToSection}
        onStep={stepSection}
        swipeBanner={swipeBanner}
      />
      <div className="universe-grain fixed inset-0 z-10" aria-hidden="true" />

      {/* FIXED ARCHITECTURAL TOP NAVIGATION BAR */}
      <header
        className="fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md transition-colors duration-300"
        style={{
          backgroundColor: "var(--bg-glass)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => scrollToSection("origin")}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <img
              src="/media/ig-profile-logo.jpg"
              alt="Mutant MMA Dehradun Official Gorilla & Lightning M Emblem"
              className="h-8 w-8 rounded-full border object-cover sm:h-9 sm:w-9"
              style={{ borderColor: "var(--border-strong)" }}
            />
            <div>
              <div className="font-display text-xs leading-none tracking-[0.08em] uppercase sm:text-sm">
                MUTANT MMA
              </div>
              <div
                className="font-mono-tech mt-0.5 hidden text-[9px] tracking-[0.22em] uppercase sm:block"
                style={{ color: "var(--fg-stone)" }}
              >
                DEHRADUN · EST. 2018
              </div>
            </div>
          </button>

          {/* Main Section Nav Links */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV_SECTIONS.map((sec) => {
              const active = activeSection === sec.id
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`nav-${sec.id}`}
                  onClick={() => scrollToSection(sec.id)}
                  className="font-mono-tech border px-2.5 py-1.5 text-[10px] tracking-[0.15em] uppercase transition"
                  style={{
                    borderColor: active ? "var(--border-strong)" : "transparent",
                    backgroundColor: active ? "var(--bg-mat)" : "transparent",
                    color: active ? "var(--fg-hex)" : "var(--fg-silverback)",
                  }}
                >
                  {sec.label}
                </button>
              )
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              data-testid="theme-toggle-btn"
              onClick={handleToggleTheme}
              aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
              className="inline-flex h-8 w-8 items-center justify-center border transition hover:opacity-80 sm:h-9 sm:w-9"
              style={{
                backgroundColor: "var(--bg-pad)",
                borderColor: "var(--border-hairline)",
                color: "var(--fg-stone)",
              }}
            >
              {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              data-testid="sound-toggle-btn"
              onClick={handleToggleSound}
              aria-label={soundOn ? "Mute spatial sound" : "Enable spatial sound"}
              className="inline-flex h-8 w-8 items-center justify-center border transition hover:opacity-80 sm:h-9 sm:w-9"
              style={{
                backgroundColor: "var(--bg-pad)",
                borderColor: "var(--border-hairline)",
                color: "var(--fg-stone)",
              }}
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              data-testid="hud-book-btn"
              onClick={() => scrollToSection("trial")}
              className="font-mono-tech border px-3 py-2 text-[10px] font-semibold tracking-[0.16em] uppercase transition hover:opacity-90 sm:px-4"
              style={{
                backgroundColor: "var(--cta-bg)",
                color: "var(--cta-fg)",
                borderColor: "var(--cta-bg)",
              }}
            >
              Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* MAIN SCROLLABLE SECTIONS — ALL CONTENT LIVES DIRECTLY ON THE PAGE */}
      <main className="relative z-20">
        {/* ================================================================
         * SECTION 01: HERO (Accurate 52K-Particle 3D Mutant MMA Logo Relief)
         * ============================================================== */}
        <section
          id="origin"
          className="relative flex min-h-[100svh] w-full flex-col justify-end px-5 pt-24 pb-20 sm:px-10 lg:justify-center lg:px-16 lg:pb-12"
        >
          <div className="max-w-[520px]">
            <div
              className="font-mono-tech text-[10px] tracking-[0.24em] uppercase sm:text-[11px]"
              style={{ color: "var(--fg-stone)" }}
            >
              30.2978° N · 78.0697° E · 640M ELEVATION
            </div>

            <h1
              data-testid="hero-title"
              className="font-display mt-3 whitespace-nowrap text-2xl leading-[1.04] tracking-[0.04em] uppercase sm:text-4xl lg:text-[3.15rem]"
            >
              {introDone ? <StrikeText text="MUTANT MMA" baseDelay={0.15} /> : "MUTANT MMA"}
            </h1>

            <div
              className="font-mono-tech mt-2.5 text-[10px] tracking-[0.2em] uppercase sm:text-xs"
              style={{ color: "var(--fg-silverback)" }}
            >
              INDIA&apos;S LEADING MMA FIGHT TEAM · DEHRADUN
            </div>

            <p
              className="mt-3.5 max-w-[44ch] text-sm leading-relaxed"
              style={{ color: "var(--fg-secondary)" }}
            >
              Built in Dehradun by former MFN champion and Road to UFC semifinalist Angad Bisht. No ego. No shortcuts. Scroll to step onto the mats.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="hero-book-btn"
                onClick={() => scrollToSection("trial")}
                className="font-mono-tech border px-5 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--cta-bg)",
                  color: "var(--cta-fg)",
                  borderColor: "var(--cta-bg)",
                }}
              >
                Book Free Trial
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("fighters")}
                className="font-mono-tech border px-5 py-3 text-[11px] tracking-[0.18em] uppercase backdrop-blur-md transition hover:opacity-85"
                style={{
                  backgroundColor: "var(--bg-glass)",
                  borderColor: "var(--border-strong)",
                  color: "var(--fg-hex)",
                }}
              >
                Meet the Fighters
              </button>
            </div>

            <div className="mt-5">
              <FightCountdown
                iso={FIGHT_EVENTS[0].date}
                label="MFN 19 · T-MINUS"
                onClick={() => scrollToSection("fighters")}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("story")}
            aria-label="Scroll to Origin Story"
            className="font-mono-tech absolute right-6 bottom-6 hidden items-center gap-2 text-[10px] tracking-[0.22em] uppercase transition hover:opacity-80 sm:inline-flex"
            style={{ color: "var(--fg-stone)" }}
          >
            <span>Enter the Grind</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        </section>

        {/* ================================================================
         * SECTION 02: ORIGIN STORY (Floating Directly in the 3D Universe)
         * ============================================================== */}
        <section id="story" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl">
            <StoryPanel onBook={() => scrollToSection("trial")} />
          </div>
        </section>

        {/* ================================================================
         * SECTION 03: THE 3-LEVEL SYSTEM + BATCH QUIZ + VERIFIED FEES
         * ============================================================== */}
        <section id="levels" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl space-y-10">
            <div className="mx-auto max-w-2xl text-center">
              <div
                className="font-mono-tech text-[10px] tracking-[0.24em] uppercase"
                style={{ color: "var(--fg-stone)" }}
              >
                INJURY-SAFE PROGRESSION · PURE GRIND
              </div>
              <h2 className="font-display mt-2 text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">
                THE 3-LEVEL SYSTEM &amp; FEES
              </h2>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: "var(--fg-silverback)" }}
              >
                Three clear tiers. Beginners learn safely without hard sparring. Active fighters prepare for MFN and national cages.
              </p>
            </div>

            {/* Interactive Level Selector */}
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-3">
                {TRAINING_LEVELS.map((lvl, idx) => {
                  const active = selectedLevelIdx === idx
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      data-testid={`level-tab-${idx}`}
                      onClick={() => setSelectedLevelIdx(idx)}
                      className="border p-4 text-left transition"
                      style={{
                        borderColor: active ? "var(--border-strong)" : "var(--border-hairline)",
                        backgroundColor: active ? "var(--bg-mat-elevated)" : "var(--bg-mat)",
                      }}
                    >
                      <div
                        className="font-mono-tech text-[11px] tracking-[0.18em]"
                        style={{ color: "var(--fg-stone)" }}
                      >
                        {lvl.level}
                      </div>
                      <div className="mt-1 text-sm font-semibold">{lvl.name}</div>
                    </button>
                  )
                })}
              </div>

              <div
                className="border p-5"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-mat)",
                }}
              >
                <div
                  className="font-mono-tech text-xs tracking-[0.18em] uppercase"
                  style={{ color: "var(--fg-stone)" }}
                >
                  {TRAINING_LEVELS[selectedLevelIdx].level} ·{" "}
                  {TRAINING_LEVELS[selectedLevelIdx].audience}
                </div>
                <p className="mt-3 text-sm leading-relaxed">
                  {TRAINING_LEVELS[selectedLevelIdx].focus}
                </p>
                <div
                  className="mt-4 flex items-start gap-2.5 border-t pt-3.5 text-xs"
                  style={{
                    borderColor: "var(--border-hairline)",
                    color: "var(--fg-stone)",
                  }}
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{TRAINING_LEVELS[selectedLevelIdx].safety}</span>
                </div>
              </div>
            </div>

            {/* 2-Question Batch Recommender Quiz */}
            <BatchQuiz
              onBook={handleBookWithCoach}
              onFocusLevel={(lvl) => setSelectedLevelIdx(lvl)}
            />

            {/* Verified Training Fees */}
            <div className="space-y-4">
              <h3 className="font-display text-center text-xl tracking-[0.04em] uppercase sm:text-2xl">
                VERIFIED TRAINING FEES
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {PRICING_PLANS.map((plan) => (
                  <div
                    key={plan.title}
                    className="flex flex-col justify-between border p-5"
                    style={{
                      borderColor: "var(--border-hairline)",
                      backgroundColor: "var(--bg-mat)",
                    }}
                  >
                    <div>
                      <div
                        className="font-mono-tech text-[10px] tracking-[0.18em] uppercase"
                        style={{ color: "var(--fg-stone)" }}
                      >
                        {plan.tag}
                      </div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="font-display text-base tracking-[0.03em] uppercase sm:text-lg">
                          {plan.title}
                        </span>
                        <span className="font-mono-tech text-2xl font-semibold">{plan.price}</span>
                      </div>
                      <div
                        className="font-mono-tech mt-0.5 text-xs"
                        style={{ color: "var(--fg-silverback)" }}
                      >
                        {plan.effective}
                      </div>
                      <ul
                        className="mt-4 space-y-2 text-xs leading-relaxed"
                        style={{ color: "var(--fg-secondary)" }}
                      >
                        {plan.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span
                              className="mt-1.5 h-1 w-1 shrink-0"
                              style={{ backgroundColor: "var(--fg-stone)" }}
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToSection("trial")}
                      className="font-mono-tech mt-5 w-full border py-2.5 text-xs font-semibold tracking-[0.16em] uppercase transition hover:opacity-90"
                      style={{
                        backgroundColor: "var(--cta-bg)",
                        color: "var(--cta-fg)",
                        borderColor: "var(--cta-bg)",
                      }}
                    >
                      Book Free Trial First
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
         * SECTION 04: THE CRAFT, DISCIPLINES & MON-SAT SCHEDULE
         * ============================================================== */}
        <section id="craft" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl space-y-9">
            <div className="mx-auto max-w-2xl text-center">
              <div
                className="font-mono-tech text-[10px] tracking-[0.24em] uppercase"
                style={{ color: "var(--fg-stone)" }}
              >
                MON TO SAT / 06:30 TO 11:00 &amp; 16:00 TO 20:30
              </div>
              <h2 className="font-display mt-2 text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">
                THE CRAFT &amp; SCHEDULE
              </h2>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: "var(--fg-silverback)" }}
              >
                Six days a week on the top floor of Rana Plaza. Kids, fitness batches, beginners, and twice-daily pro fight camps share one floor.
              </p>
            </div>

            {/* Interactive Discipline Selector */}
            <div className="space-y-3">
              <div className="flex flex-wrap justify-center gap-2">
                {DISCIPLINE_CHIPS.map((d, i) => {
                  const active = activeDiscIdx === i
                  return (
                    <button
                      key={d.id}
                      type="button"
                      data-testid={`disc-chip-${d.id}`}
                      onClick={() => setActiveDiscIdx(i)}
                      className="font-mono-tech border px-3.5 py-2 text-[11px] tracking-[0.15em] uppercase transition"
                      style={{
                        borderColor: active ? "var(--border-strong)" : "var(--border-hairline)",
                        backgroundColor: active ? "var(--cta-bg)" : "var(--bg-mat)",
                        color: active ? "var(--cta-fg)" : "var(--fg-hex)",
                      }}
                    >
                      {d.label}
                    </button>
                  )
                })}
              </div>
              <div
                data-testid="disc-info"
                className="border p-4 text-center"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-mat)",
                }}
              >
                <div
                  className="font-mono-tech text-[11px] tracking-[0.18em] uppercase"
                  style={{ color: "var(--fg-stone)" }}
                >
                  Lead: {DISCIPLINE_CHIPS[activeDiscIdx].coach}
                </div>
                <p className="mt-1 text-sm" style={{ color: "var(--fg-hex)" }}>
                  {DISCIPLINE_CHIPS[activeDiscIdx].note}
                </p>
              </div>
            </div>

            {/* Schedule Rows */}
            <div className="space-y-3">
              {DISCIPLINES_SCHEDULE.map((slot) => (
                <div
                  key={slot.time}
                  className="grid gap-2 border p-4 sm:grid-cols-[170px_1fr] sm:items-center"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-mat)",
                  }}
                >
                  <div
                    className="font-mono-tech flex items-center gap-2 text-xs font-semibold tracking-wider"
                    style={{ color: "var(--fg-stone)" }}
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{slot.time}</span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{slot.session}</div>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--fg-silverback)" }}
                    >
                      {slot.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Real Gym Photo Strip */}
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  src: "/media/ig-gym-kickboxing.jpg",
                  label: "Advance Striking · Coach Vijay Thakur",
                },
                {
                  src: "/media/ig-gym-grappling.jpg",
                  label: "8 AM Grappling & BJJ Scrambles",
                },
                {
                  src: "/media/ig-fight-camp.jpg",
                  label: "Rana Plaza Hex-Light Mat Floor",
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="overflow-hidden border"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-mat)",
                  }}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={card.src}
                      alt={card.label}
                      className="h-full w-full object-cover grayscale-[20%] transition duration-500 hover:scale-105 hover:grayscale-0"
                    />
                  </div>
                  <div
                    className="font-mono-tech p-2.5 text-[10px] tracking-wider uppercase"
                    style={{ color: "var(--fg-stone)" }}
                  >
                    {card.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
         * SECTION 05: FIGHTERS, FROSTED FOLDER LOOKBOOK, REMOTION REEL & CARDS
         * ============================================================== */}
        <section id="fighters" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl">
            <RosterPanel theme={theme} onBookWithCoach={handleBookWithCoach} />
          </div>
        </section>

        {/* ================================================================
         * SECTION 06: OUTSTATION 3-MONTH CAMP PLANNER
         * ============================================================== */}
        <section id="camp" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl">
            <CampPanel onApply={handleApplyCamp} />
          </div>
        </section>

        {/* ================================================================
         * SECTION 07: 4.8★ (377 REVIEWS) & REAL-QUESTIONS FAQ
         * ============================================================== */}
        <section id="reviews" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl">
            <ReviewsPanel onBook={() => scrollToSection("trial")} />
          </div>
        </section>

        {/* ================================================================
         * SECTION 08: GAMIFIED INDIA -> DEHRADUN -> RANA PLAZA TACTICAL MAP
         * ============================================================== */}
        <section id="map" className="relative px-5 py-28 sm:px-10">
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="mx-auto max-w-2xl text-center">
              <div
                className="font-mono-tech mx-auto mb-2 inline-flex items-center gap-1.5 text-xs"
                style={{ color: "var(--fg-stone)" }}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>DEHRADUN · UTTARAKHAND · 640M</span>
              </div>
              <h2 className="font-display mt-2 text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">
                FIND THE GYM
              </h2>
              <p className="mt-1.5 text-sm" style={{ color: "var(--fg-silverback)" }}>
                Top Floor, Rana Plaza, 6 No. Puliya, Dehradun. Watch the map drop from India straight to the mats, or copy the address below.
              </p>
            </div>

            <GamifiedLocationMap theme={theme} />
          </div>
        </section>

        {/* ================================================================
         * SECTION 09: FREE TRIAL BOOKING + LIVE 3D PLATINUM / DIAMOND PASS CARD
         * ============================================================== */}
        <section id="trial" className="relative px-5 py-28 sm:px-10">
          <TrialBookingSection
            externalCoach={bookingPrefill.coach}
            externalMode={bookingPrefill.mode}
            externalTrack={bookingPrefill.track}
            externalSignal={bookingPrefill.signal}
          />
        </section>

        {/* FOOTER + INFINITE SCROLL LOOP PORTAL BACK TO HERO ORIGIN */}
        <footer
          data-testid="loop-portal"
          className="relative px-5 pt-10 pb-24 sm:px-10 lg:pb-14"
        >
          <div
            className="mx-auto max-w-5xl border p-6 backdrop-blur-sm"
            style={{
              backgroundColor: "var(--bg-mat)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {/* Official Social Media & Direct Channels */}
            <div
              data-testid="social-links-grid"
              className="mb-7 border-b pb-6"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div
                className="font-mono-tech mb-3 text-[10px] tracking-[0.24em] uppercase"
                style={{ color: "var(--fg-stone)" }}
              >
                OFFICIAL CHANNELS &amp; DIRECT CONTACT
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {MEDIA_LINKS.map((item) => {
                  const isIg = item.url.includes("instagram.com")
                  return (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-3 border px-3.5 py-3 transition hover:opacity-90"
                      style={{
                        borderColor: "var(--border-hairline)",
                        backgroundColor: "var(--bg-pad)",
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        {isIg ? (
                          <Instagram className="h-4 w-4 shrink-0" style={{ color: "var(--fg-stone)" }} />
                        ) : (
                          <Youtube className="h-4 w-4 shrink-0" style={{ color: "var(--fg-stone)" }} />
                        )}
                        <div>
                          <div className="font-mono-tech text-[11px] font-semibold tracking-wider uppercase">
                            {item.label}
                          </div>
                          <div
                            className="mt-0.5 text-[11px]"
                            style={{ color: "var(--fg-silverback)" }}
                          >
                            {item.sub}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: "var(--fg-stone)" }}
                      />
                    </a>
                  )
                })}

                <a
                  href={`https://wa.me/${ACADEMY_LOCATION.phoneRaw}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 border px-3.5 py-3 transition hover:opacity-90"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-pad)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="h-4 w-4 shrink-0" style={{ color: "var(--fg-stone)" }} />
                    <div>
                      <div className="font-mono-tech text-[11px] font-semibold tracking-wider uppercase">
                        WhatsApp Desk
                      </div>
                      <div className="mt-0.5 text-[11px]" style={{ color: "var(--fg-silverback)" }}>
                        {ACADEMY_LOCATION.phoneDisplay}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: "var(--fg-stone)" }}
                  />
                </a>

                <a
                  href={`mailto:${ACADEMY_LOCATION.email}`}
                  className="group flex items-center justify-between gap-3 border px-3.5 py-3 transition hover:opacity-90"
                  style={{
                    borderColor: "var(--border-hairline)",
                    backgroundColor: "var(--bg-pad)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0" style={{ color: "var(--fg-stone)" }} />
                    <div>
                      <div className="font-mono-tech text-[11px] font-semibold tracking-wider uppercase">
                        Email Academy
                      </div>
                      <div className="mt-0.5 text-[11px]" style={{ color: "var(--fg-silverback)" }}>
                        {ACADEMY_LOCATION.email}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: "var(--fg-stone)" }}
                  />
                </a>
              </div>
            </div>

            {/* Live Scroll-to-Loop Charge Meter */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <span
                  className="font-mono-tech text-[10px] tracking-[0.24em] uppercase"
                  style={{ color: "var(--fg-stone)" }}
                >
                  INFINITE UNIVERSE / KEEP SCROLLING DOWN TO LOOP TO ORIGIN
                </span>
                <span
                  data-testid="loop-charge-pct"
                  className="font-mono-tech text-[10px] tracking-[0.2em]"
                  style={{ color: "var(--fg-hex)" }}
                >
                  {Math.round(loopCharge * 100)}%
                </span>
              </div>
              <div
                className="h-[2px] w-full overflow-hidden"
                style={{ backgroundColor: "var(--border-hairline)" }}
              >
                <div
                  className="h-full transition-all duration-150 ease-out"
                  style={{
                    width: `${Math.max(4, Math.round(loopCharge * 100))}%`,
                    backgroundColor: "var(--fg-hex)",
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="text-center sm:text-left">
                <div className="font-display text-sm tracking-[0.08em] uppercase sm:text-base">
                  MUTANT MMA &amp; FITNESS ACADEMY
                </div>
                <div
                  className="font-mono-tech mt-1 text-[11px]"
                  style={{ color: "var(--fg-silverback)" }}
                >
                  {ACADEMY_LOCATION.shortAddress} · {ACADEMY_LOCATION.phoneDisplay}
                </div>
              </div>

              <button
                type="button"
                data-testid="loop-back-origin-btn"
                onClick={triggerUniverseLoop}
                className="font-mono-tech inline-flex items-center gap-2 border px-4 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase transition hover:opacity-85"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-pad)",
                  color: "var(--fg-hex)",
                }}
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Warp to Origin</span>
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
