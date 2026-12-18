import React, { useCallback, useEffect, useRef, useState } from "react"
import * as maplibregl from "maplibre-gl"
import * as turf from "@turf/turf"
import { Check, Compass, Copy, ExternalLink, Navigation, RotateCcw } from "lucide-react"
import { ACADEMY_LOCATION } from "@/data/mutantData"

interface GamifiedLocationMapProps {
  theme?: "dark" | "light"
}

interface TacticalStage {
  id: number
  code: string
  label: string
  center: [number, number]
  zoom: number
  pitch: number
  bearing: number
  altitudeLabel: string
  statusText: string
}

const INDIA_ORIGIN: [number, number] = [78.9629, 21.5937]
const ACADEMY_COORDS: [number, number] = ACADEMY_LOCATION.coordinates // [78.0697354, 30.2978054]

const STAGES: TacticalStage[] = [
  {
    id: 0,
    code: "01",
    label: "INDIA",
    center: INDIA_ORIGIN,
    zoom: 3.85,
    pitch: 0,
    bearing: 0,
    altitudeLabel: "3,200 KM ORBIT",
    statusText: "SUBCONTINENT ACQUISITION · LOCKING NORTH VECTOR",
  },
  {
    id: 1,
    code: "02",
    label: "UTTARAKHAND",
    center: [78.42, 30.12],
    zoom: 7.2,
    pitch: 34,
    bearing: -10,
    altitudeLabel: "180 KM DESCENT",
    statusText: "GARHWAL HIMALAYAN FOOTHILLS · ENTERING DOON SECTOR",
  },
  {
    id: 2,
    code: "03",
    label: "DEHRADUN",
    center: [78.058, 30.304],
    zoom: 12.1,
    pitch: 46,
    bearing: -18,
    altitudeLabel: "12 KM APPROACH",
    statusText: "DEHRADUN VALLEY · 640M ELEVATION · INDRAPRASTHA",
  },
  {
    id: 3,
    code: "04",
    label: "RANA PLAZA",
    center: ACADEMY_COORDS,
    zoom: 16.2,
    pitch: 54,
    bearing: -24,
    altitudeLabel: "640M · TARGET LOCKED",
    statusText: "SANCTUM LOCKED · TOP FLOOR, RANA PLAZA, 6 NO. PULIYA",
  },
]

const DARK_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
const LIGHT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"

export const GamifiedLocationMap: React.FC<GamifiedLocationMapProps> = ({ theme = "dark" }) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const timersRef = useRef<number[]>([])
  const hasAutoDroppedRef = useRef<boolean>(false)
  const mapReadyRef = useRef<boolean>(false)

  const [activeStage, setActiveStage] = useState<number>(0)
  const [mapReady, setMapReady] = useState<boolean>(false)
  const [copied, setCopied] = useState<boolean>(false)
  const [isFlying, setIsFlying] = useState<boolean>(false)

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const flyToStage = useCallback((stageIndex: number, duration = 1700) => {
    const map = mapRef.current
    const st = STAGES[stageIndex]
    if (!map || !st) return
    map.resize()
    setActiveStage(stageIndex)
    setIsFlying(stageIndex < 3)
    try {
      map.flyTo({
        center: st.center,
        zoom: st.zoom,
        pitch: st.pitch,
        bearing: st.bearing,
        duration,
        essential: true,
      })
    } catch {
      map.jumpTo({
        center: st.center,
        zoom: st.zoom,
        pitch: st.pitch,
        bearing: st.bearing,
      })
    }
  }, [])

  const runGamifiedDropSequence = useCallback(() => {
    clearTimers()
    const map = mapRef.current
    if (!map) return

    map.resize()
    setActiveStage(0)
    setIsFlying(true)
    map.jumpTo({
      center: STAGES[0].center,
      zoom: STAGES[0].zoom,
      pitch: STAGES[0].pitch,
      bearing: STAGES[0].bearing,
    })

    const t1 = window.setTimeout(() => flyToStage(1, 1600), 900)
    const t2 = window.setTimeout(() => flyToStage(2, 1600), 2650)
    const t3 = window.setTimeout(() => {
      flyToStage(3, 1800)
      const t4 = window.setTimeout(() => setIsFlying(false), 1800)
      timersRef.current.push(t4)
    }, 4400)

    timersRef.current.push(t1, t2, t3)
  }, [clearTimers, flyToStage])

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return

    let cancelled = false
    const isLight = theme === "light"

    const map = new maplibregl.Map({
      container,
      style: isLight ? LIGHT_STYLE : DARK_STYLE,
      center: INDIA_ORIGIN,
      zoom: 3.85,
      pitch: 0,
      bearing: 0,
      scrollZoom: false,
      attributionControl: false,
    })

    mapRef.current = map

    // Keep MapLibre canvas strictly centered when modal measures or resizes
    const ro = new ResizeObserver(() => {
      map.resize()
    })
    ro.observe(container)

    const setupTacticalLayers = () => {
      if (cancelled) return
      map.resize()
      const lineStroke = isLight ? "#18181b" : "#b8b2a6"
      const primaryStroke = isLight ? "#0b0b0d" : "#f5f5f3"
      const ringFill = isLight ? "rgba(15, 15, 18, 0.12)" : "rgba(184, 178, 166, 0.16)"

      try {
        const routeLine = turf.greatCircle(INDIA_ORIGIN, ACADEMY_COORDS, { npoints: 80 })
        if (!map.getSource("mutant-vector")) {
          map.addSource("mutant-vector", {
            type: "geojson",
            data: routeLine,
          })
          map.addLayer({
            id: "mutant-vector-line",
            type: "line",
            source: "mutant-vector",
            paint: {
              "line-color": lineStroke,
              "line-width": 2,
              "line-dasharray": [3, 3],
              "line-opacity": 0.75,
            },
          })
        }

        const targetPerimeter = turf.circle(ACADEMY_COORDS, 0.14, { steps: 48, units: "kilometers" })
        if (!map.getSource("mutant-perimeter")) {
          map.addSource("mutant-perimeter", {
            type: "geojson",
            data: targetPerimeter,
          })
          map.addLayer({
            id: "mutant-perimeter-fill",
            type: "fill",
            source: "mutant-perimeter",
            paint: {
              "fill-color": lineStroke,
              "fill-opacity": 0.12,
            },
          })
          map.addLayer({
            id: "mutant-perimeter-stroke",
            type: "line",
            source: "mutant-perimeter",
            paint: {
              "line-color": primaryStroke,
              "line-width": 1.6,
              "line-opacity": 0.72,
            },
          })
        }

        const markers = turf.featureCollection([
          turf.point(INDIA_ORIGIN, { title: "INDIA SECTOR" }),
          turf.point(ACADEMY_COORDS, { title: "MUTANT MMA · RANA PLAZA" }),
        ])
        if (!map.getSource("mutant-points")) {
          map.addSource("mutant-points", {
            type: "geojson",
            data: markers,
          })
          map.addLayer({
            id: "mutant-points-outer",
            type: "circle",
            source: "mutant-points",
            paint: {
              "circle-radius": 11,
              "circle-color": ringFill,
              "circle-stroke-color": primaryStroke,
              "circle-stroke-width": 1.6,
            },
          })
          map.addLayer({
            id: "mutant-points-core",
            type: "circle",
            source: "mutant-points",
            paint: {
              "circle-radius": 4.5,
              "circle-color": primaryStroke,
            },
          })
        }
      } catch {
        // Non-fatal if style fallback reloads
      }

      setMapReady(true)
      mapReadyRef.current = true
      // Trigger drop immediately only if section is already in view; otherwise IntersectionObserver starts it when user reaches #map
      if (wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0 && !hasAutoDroppedRef.current) {
          hasAutoDroppedRef.current = true
          runGamifiedDropSequence()
        }
      }
    }

    map.once("load", setupTacticalLayers)

    map.once("error", () => {
      if (!cancelled) {
        try {
          map.setStyle("https://demotiles.maplibre.org/style.json")
          map.once("styledata", setupTacticalLayers)
        } catch {
          setMapReady(true)
        }
      }
    })

    return () => {
      cancelled = true
      ro.disconnect()
      clearTimers()
      map.remove()
      mapRef.current = null
      mapReadyRef.current = false
    }
  }, [clearTimers, runGamifiedDropSequence, theme])

  // Gamified auto-drop: triggers automatically as soon as the user scrolls to the Map section!
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAutoDroppedRef.current && mapReadyRef.current) {
          hasAutoDroppedRef.current = true
          runGamifiedDropSequence()
        }
      },
      { threshold: 0.3 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [runGamifiedDropSequence])

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ACADEMY_LOCATION.exactAddress)
      setCopied(true)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = ACADEMY_LOCATION.exactAddress
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
      setCopied(true)
    }
    window.setTimeout(() => setCopied(false), 2600)
  }

  const currentStage = STAGES[activeStage] || STAGES[0]

  return (
    <div ref={wrapperRef} className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      {/* Stage Checkpoints Bar (Centered Gamified Sector Selector) */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border p-2.5"
        style={{ backgroundColor: "var(--bg-mat)", borderColor: "var(--border-hairline)" }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGES.map((stage, idx) => {
            const active = activeStage === idx
            const passed = activeStage > idx
            return (
              <button
                key={stage.code}
                type="button"
                onClick={() => {
                  clearTimers()
                  flyToStage(idx, 1250)
                }}
                className="font-mono-tech flex items-center gap-1.5 border px-2.5 py-1.5 text-[11px] tracking-widest uppercase transition"
                style={{
                  borderColor: active
                    ? "var(--border-strong)"
                    : passed
                      ? "var(--border-hairline)"
                      : "transparent",
                  backgroundColor: active ? "var(--bg-pad)" : "transparent",
                  color: active
                    ? "var(--fg-hex)"
                    : passed
                      ? "var(--fg-stone)"
                      : "var(--fg-silverback)",
                }}
              >
                <span className="opacity-65">{stage.code}</span>
                <span>{stage.label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={runGamifiedDropSequence}
          className="font-mono-tech inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] tracking-widest uppercase transition hover:opacity-85"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--bg-pad)",
            color: "var(--fg-hex)",
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" style={{ color: "var(--fg-stone)" }} />
          Replay Drop
        </button>
      </div>

      {/* Centered Live MapLibre Tactical Viewport + Gamified HUD Overlay */}
      <div
        className="relative mx-auto h-[330px] w-full overflow-hidden border sm:h-[390px]"
        style={{
          borderColor: "var(--border-strong)",
          backgroundColor: theme === "light" ? "#e5e0d5" : "#070709",
        }}
      >
        <div ref={mapContainerRef} className="h-full w-full" />

        {/* Gamified Dead-Center Crosshair & Radar Ping */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div
              className="radar-ping absolute inset-2 rounded-full border"
              style={{ borderColor: "var(--border-strong)" }}
            />
            <div
              className="absolute inset-5 rounded-full border"
              style={{ borderColor: "var(--border-hairline)" }}
            />
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: "var(--fg-hex)",
                boxShadow: "0 0 12px var(--fg-hex)",
              }}
            />
            <span
              className="absolute top-0 left-0 h-3 w-3 border-t border-l"
              style={{ borderColor: "var(--fg-stone)" }}
            />
            <span
              className="absolute top-0 right-0 h-3 w-3 border-t border-r"
              style={{ borderColor: "var(--fg-stone)" }}
            />
            <span
              className="absolute bottom-0 left-0 h-3 w-3 border-b border-l"
              style={{ borderColor: "var(--fg-stone)" }}
            />
            <span
              className="absolute right-0 bottom-0 h-3 w-3 border-r border-b"
              style={{ borderColor: "var(--fg-stone)" }}
            />
          </div>
        </div>

        {/* Top-Left Live Telemetry HUD */}
        <div
          className="pointer-events-none absolute top-3 left-3 max-w-[85%] border px-3 py-2 backdrop-blur-md"
          style={{
            backgroundColor: "var(--bg-glass)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <div
            className="font-mono-tech flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase"
            style={{ color: "var(--fg-stone)" }}
          >
            <Compass className={`h-3.5 w-3.5 ${isFlying ? "animate-spin" : ""}`} />
            <span>{currentStage.altitudeLabel}</span>
          </div>
          <p
            className="font-mono-tech mt-1 text-[11px] tracking-wider"
            style={{ color: "var(--fg-hex)" }}
          >
            {currentStage.statusText}
          </p>
        </div>

        {/* Bottom-Right GPS Readout */}
        <div
          className="pointer-events-none absolute right-3 bottom-3 border px-3 py-1.5 backdrop-blur-md"
          style={{
            backgroundColor: "var(--bg-glass)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <span
            className="font-mono-tech text-[10px] tracking-[0.18em]"
            style={{ color: "var(--fg-silverback)" }}
          >
            30.2978° N · 78.0697° E · {mapReady ? "LIVE VECTOR" : "INITIALIZING"}
          </span>
        </div>
      </div>

      {/* Exact Address + 1-Click Copy + Open Maps Card */}
      <div
        className="grid gap-4 border p-4 sm:grid-cols-[1fr_auto] sm:items-center"
        style={{
          backgroundColor: "var(--bg-mat)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="text-left">
          <div
            className="font-mono-tech flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase"
            style={{ color: "var(--fg-stone)" }}
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>
              Verified Gym Address / {ACADEMY_LOCATION.rating} Rated ({ACADEMY_LOCATION.reviewsCount} Google Reviews)
            </span>
          </div>
          <p
            data-testid="exact-academy-address"
            className="mt-2 text-sm leading-relaxed font-medium"
            style={{ color: "var(--fg-hex)" }}
          >
            {ACADEMY_LOCATION.exactAddress}
          </p>
          <p className="mt-1.5 text-xs" style={{ color: "var(--fg-silverback)" }}>
            Mon to Sat: 06:30 to 11:00 &amp; 16:00 to 20:30. Walkable PGs and rooms within 200m for outstation 3-month fight camps.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:min-w-[215px]">
          <button
            type="button"
            data-testid="copy-address-btn"
            onClick={handleCopyAddress}
            className="font-mono-tech inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase transition hover:opacity-90"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-fg)",
              borderColor: "var(--cta-bg)",
            }}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Address Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Exact Address</span>
              </>
            )}
          </button>

          <a
            href={ACADEMY_LOCATION.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-tech inline-flex items-center justify-center gap-2 border px-4 py-2 text-[11px] tracking-[0.16em] uppercase transition hover:opacity-80"
            style={{
              borderColor: "var(--border-strong)",
              color: "var(--fg-hex)",
              backgroundColor: "var(--bg-pad)",
            }}
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
