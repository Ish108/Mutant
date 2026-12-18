import React, { useRef, useState } from "react"
import { Player, type PlayerRef } from "@remotion/player"
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion"
import { Pause, Play } from "lucide-react"

const FPS = 60

const SCENES = [
  {
    id: "origin",
    label: "01 · ORIGIN",
    from: 0,
    dur: 120,
    kicker: "MUTANT MMA · DEHRADUN · EST. 2018",
    head: "FORGED IN THE HILLS",
    sub: "BUILT FROM SCRATCH / 4.8 RATED (377 REVIEWS)",
    photo: "/media/angad-octagon.jpg",
  },
  {
    id: "mfn19",
    label: "02 · MFN 19",
    from: 120,
    dur: 120,
    kicker: "JAN 20 · MUMBAI · TITLE DEFENSE",
    head: "MFN 19",
    sub: "DIGAMBER RAWAT (7-0) · RIYA THAPA · AMINDER BISHT",
    photo: "/media/digamber-mfn19.jpg",
  },
  {
    id: "lfc3",
    label: "03 · LFC-3",
    from: 240,
    dur: 120,
    kicker: "JAN 30 · HYDERABAD · MAIN EVENT",
    head: "LFC-3",
    sub: "ANGAD BISHT (11-5) VS SUMIT KUMAR",
    photo: "/media/angad-lfc3.jpg",
  },
  {
    id: "camp",
    label: "04 · FIGHT CAMP",
    from: 360,
    dur: 120,
    kicker: "TEAM MUTANT · RANA PLAZA",
    head: "TRAIN WITH CHAMPIONS",
    sub: "FREE TRIAL SESSION / MON TO SAT / 6 NO. PULIYA",
    photo: "/media/ig-fight-camp.jpg",
  },
] as const

const TOTAL = 480

const HexGrid: React.FC = () => {
  const frame = useCurrentFrame()
  const w = 46
  const h = 40
  const cells: React.ReactNode[] = []
  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < 22; c++) {
      const cx = c * w * 1.5 - 60 + ((frame * 0.35) % (w * 3))
      const cy = r * h + (c % 2 ? h / 2 : 0) - 20
      const pts = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k
        return `${(cx + Math.cos(a) * w * 0.9).toFixed(1)},${(cy + Math.sin(a) * w * 0.9).toFixed(1)}`
      }).join(" ")
      cells.push(
        <polygon
          key={`${r}-${c}`}
          points={pts}
          fill="none"
          stroke="#f5f5f3"
          strokeOpacity={0.07}
          strokeWidth={1}
        />
      )
    }
  }
  return (
    <svg width="1280" height="720" style={{ position: "absolute", inset: 0 }}>
      {cells}
    </svg>
  )
}

const Scene: React.FC<(typeof SCENES)[number]> = ({ from, dur, kicker, head, sub, photo }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const local = frame - from
  if (local < 0 || local >= dur) return null

  // Start already visible (frame + 12) so frame 0 / paused state is NEVER blank
  const pop = spring({ frame: local + 10, fps, config: { damping: 16, stiffness: 120 } })
  const fadeOut = interpolate(local, [dur - 12, dur], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })
  const sweep = interpolate(local, [0, dur], [-20, 120])
  const kenBurns = interpolate(local, [0, dur], [1.03, 1.12])
  const progressPct = Math.min(100, (local / dur) * 100)

  return (
    <AbsoluteFill style={{ opacity: fadeOut, overflow: "hidden" }}>
      {/* Atmospheric Monochrome Fight Photo Backdrop */}
      <img
        src={photo}
        alt={head}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.18) brightness(0.32)",
          transform: `scale(${kenBurns})`,
        }}
      />
      {/* Dark architectural vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(68% 64% at 50% 48%, rgba(6,6,7,0.34) 0%, rgba(6,6,7,0.88) 100%)",
        }}
      />

      {/* Centered Cinema Typography */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          padding: "0 72px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: 7,
            fontSize: 20,
            color: "#b8b2a6",
            opacity: Math.max(0.75, pop),
          }}
        >
          {kicker}
        </div>

        <div
          style={{
            fontFamily: "'Deltha', 'Michroma', sans-serif",
            fontWeight: 400,
            fontSize: 82,
            lineHeight: 1.06,
            color: "#f5f5f3",
            letterSpacing: 4,
            marginTop: 18,
            transform: `scale(${0.92 + pop * 0.08}) translateY(${(1 - pop) * 18}px)`,
            opacity: Math.max(0.85, pop),
            textShadow: "0 18px 48px rgba(0,0,0,0.85)",
          }}
        >
          {head}
        </div>

        <div
          style={{
            width: 140,
            height: 1,
            background: "linear-gradient(90deg, transparent, rgba(184,178,166,0.7), transparent)",
            margin: "22px 0 18px",
          }}
        />

        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            letterSpacing: 5,
            fontSize: 21,
            color: "#d4d4d8",
            opacity: Math.max(0.75, pop),
          }}
        >
          {sub}
        </div>

        {/* Light sweep beam */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: 3,
            left: `${sweep}%`,
            background: "linear-gradient(to bottom, transparent, rgba(245,245,243,0.45), transparent)",
          }}
        />

        {/* Bottom cinema timecode bar */}
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            bottom: 34,
            height: 2,
            background: "rgba(245,245,243,0.14)",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progressPct}%`,
              background: "#f5f5f3",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

const Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#060607" }}>
    <HexGrid />
    {SCENES.map((s) => (
      <Scene key={s.id} {...s} />
    ))}
  </AbsoluteFill>
)

const FightNightReel: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null)
  const [playing, setPlaying] = useState(true)
  const [activeScene, setActiveScene] = useState(0)

  const handleTogglePlay = () => {
    const p = playerRef.current
    if (!p) return
    if (playing) {
      p.pause()
      setPlaying(false)
    } else {
      p.play()
      setPlaying(true)
    }
  }

  const handleJumpScene = (index: number) => {
    setActiveScene(index)
    const p = playerRef.current
    if (!p) return
    p.seekTo(SCENES[index].from + 12)
    if (!playing) {
      p.play()
      setPlaying(true)
    }
  }

  return (
    <div
      data-testid="remotion-reel"
      className="overflow-hidden border backdrop-blur-sm"
      style={{
        borderColor: "var(--border-strong)",
        backgroundColor: "rgba(6, 6, 7, 0.85)",
      }}
    >
      <div className="relative">
        <Player
          ref={playerRef}
          component={Reel}
          durationInFrames={TOTAL}
          fps={FPS}
          compositionWidth={1280}
          compositionHeight={720}
          initialFrame={18}
          loop
          autoPlay
          controls={false}
          acknowledgeRemotionLicense
          style={{ width: "100%", aspectRatio: "16 / 9", display: "block" }}
        />

        {/* Top-left live reel indicator */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 border border-white/15 bg-black/60 px-2.5 py-1 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F5F5F3]" />
          <span className="font-mono-tech text-[9px] tracking-[0.22em] text-[#F5F5F3] uppercase">
            FIGHT NIGHT REEL · 60FPS
          </span>
        </div>

        {/* Top-right play/pause toggle */}
        <button
          type="button"
          data-testid="reel-play-toggle"
          onClick={handleTogglePlay}
          aria-label={playing ? "Pause fight night reel" : "Play fight night reel"}
          className="font-mono-tech absolute top-3 right-3 inline-flex items-center gap-1.5 border border-white/20 bg-black/65 px-2.5 py-1 text-[9px] tracking-[0.2em] text-[#F5F5F3] uppercase backdrop-blur-sm transition hover:border-white/50"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
      </div>

      {/* Interactive Chapter Strip */}
      <div
        className="grid grid-cols-2 border-t sm:grid-cols-4"
        style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
      >
        {SCENES.map((scene, idx) => {
          const isCurrent = activeScene === idx
          return (
            <button
              key={scene.id}
              type="button"
              data-testid={`reel-chapter-${scene.id}`}
              onClick={() => handleJumpScene(idx)}
              className="font-mono-tech border-r border-b px-3 py-2.5 text-left text-[10px] tracking-[0.18em] uppercase transition last:border-r-0 sm:border-b-0"
              style={{
                borderColor: "var(--border-hairline)",
                backgroundColor: isCurrent ? "var(--bg-chip-active)" : "transparent",
                color: isCurrent ? "var(--fg-hex)" : "var(--fg-silverback)",
              }}
            >
              {scene.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default FightNightReel
