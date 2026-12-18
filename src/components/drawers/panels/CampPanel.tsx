import React, { useState } from "react"
import { CheckSquare, Navigation } from "lucide-react"
import { ARRIVAL_ROUTES, CAMP_CHECKLIST } from "@/data/mutantData"

const FEE = 8500

interface SliderProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
}

const Slider: React.FC<SliderProps> = ({ id, label, value, min, max, step, onChange }) => (
  <div>
    <label htmlFor={id} className="font-mono-tech flex justify-between text-[11px] tracking-[0.16em] uppercase" style={{ color: "var(--fg-stone)" }}>
      <span>{label}</span>
      <span style={{ color: "var(--fg-hex)" }}>₹{value.toLocaleString("en-IN")}</span>
    </label>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="mt-2 w-full accent-[#5e574b]"
    />
  </div>
)

export const CampPanel: React.FC<{ onApply: () => void }> = ({ onApply }) => {
  const [rent, setRent] = useState(5000)
  const [food, setFood] = useState(4500)
  const [misc, setMisc] = useState(3000)
  const total = FEE + rent * 3 + food * 3 + misc

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h2 className="font-display text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">OUTSTATION 3-MONTH CAMP</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed" style={{ color: "var(--fg-silverback)" }}>
          Athletes come from across India for a three-month block, go home to level up, then return. PGs and rooms are
          available around the academy.
        </p>
      </div>

      <div className="border p-5" style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-mat)" }}>
        <div className="font-mono-tech text-[11px] tracking-[0.18em] uppercase" style={{ color: "var(--fg-stone)" }}>
          Budget planner · training fee is fixed, the rest are your own estimates
        </div>
        <div className="mt-4 space-y-5">
          <div className="font-mono-tech flex justify-between text-[11px] tracking-[0.16em] uppercase">
            <span style={{ color: "var(--fg-stone)" }}>Training · 3 months</span>
            <span>₹{FEE.toLocaleString("en-IN")}</span>
          </div>
          <Slider id="rent" label="PG / room per month (editable)" value={rent} min={2000} max={15000} step={500} onChange={setRent} />
          <Slider id="food" label="Food per month (editable)" value={food} min={2000} max={12000} step={500} onChange={setFood} />
          <Slider id="misc" label="Travel & gear, one-time (editable)" value={misc} min={0} max={20000} step={500} onChange={setMisc} />
        </div>
        <div className="mt-5 flex items-baseline justify-between border-t pt-4" style={{ borderColor: "var(--border-hairline)" }}>
          <span className="font-mono-tech text-[11px] tracking-[0.18em] uppercase" style={{ color: "var(--fg-stone)" }}>
            Your 3-month total
          </span>
          <span data-testid="camp-total" className="font-display text-4xl font-extrabold">
            ₹{total.toLocaleString("en-IN")}
          </span>
        </div>
        <p className="mt-1 text-[11px]" style={{ color: "var(--fg-silverback)" }}>
          Sliders are placeholders so you can plan. Confirm real PG rates with the academy.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border p-5 text-left" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}>
          <div className="font-mono-tech flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase" style={{ color: "var(--fg-stone)" }}>
            <CheckSquare className="h-3.5 w-3.5" /> Before you arrive
          </div>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--fg-secondary)" }}>
            {CAMP_CHECKLIST.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0" style={{ backgroundColor: "var(--fg-stone)" }} />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border p-5 text-left" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}>
          <div className="font-mono-tech flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase" style={{ color: "var(--fg-stone)" }}>
            <Navigation className="h-3.5 w-3.5" /> Plan your arrival
          </div>
          <div className="mt-3 space-y-2">
            {ARRIVAL_ROUTES.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech block border px-3 py-2.5 text-[11px] tracking-wider uppercase transition hover:opacity-80"
                style={{ borderColor: "var(--border-strong)", color: "var(--fg-hex)" }}
              >
                {r.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          data-testid="apply-camp-btn"
          onClick={onApply}
          className="font-mono-tech border px-6 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase transition hover:opacity-90"
          style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)", borderColor: "var(--cta-bg)" }}
        >
          Apply for the 3-month camp
        </button>
      </div>
    </div>
  )
}
