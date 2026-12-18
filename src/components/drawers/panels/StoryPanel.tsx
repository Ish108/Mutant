import React, { useState } from "react"
import { STORY_QUOTES, STORY_TIMELINE } from "@/data/mutantData"

export const StoryPanel: React.FC<{ onBook: () => void }> = ({ onBook }) => {
  const [idx, setIdx] = useState(0)
  const item = STORY_TIMELINE[idx]
  const pct = (idx / (STORY_TIMELINE.length - 1)) * 100

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h2 className="font-display text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">BUILT FROM SCRATCH</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--fg-silverback)" }}>
          Scrub through eight years of Mutant MMA, from one rented room in Dehradun to two world champions.
        </p>
      </div>

      <div>
        <div className="relative px-1">
          <div className="h-px w-full" style={{ backgroundColor: "var(--border-strong)" }} />
          <div
            className="absolute top-0 left-1 h-px transition-all duration-500"
            style={{ width: `calc(${pct}% - 4px)`, backgroundColor: "var(--fg-hex)", height: 2, marginTop: -0.5 }}
          />
        </div>
        <div className="mt-3 flex justify-between gap-1">
          {STORY_TIMELINE.map((t, i) => (
            <button
              key={t.year}
              type="button"
              data-testid={`story-year-${t.year}`}
              onClick={() => setIdx(i)}
              className="font-mono-tech border px-2 py-1.5 text-[11px] tracking-widest transition"
              style={{
                borderColor: i === idx ? "var(--border-strong)" : "transparent",
                backgroundColor: i === idx ? "var(--bg-mat-elevated)" : "transparent",
                color: i === idx ? "var(--fg-hex)" : "var(--fg-silverback)",
              }}
            >
              {t.year}
            </button>
          ))}
        </div>
      </div>

      <div
        key={item.year}
        data-testid="story-card"
        className="border p-6 text-center"
        style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-mat)" }}
      >
        <div className="font-mono-tech text-4xl font-semibold tracking-wider sm:text-5xl" style={{ color: "var(--fg-stone)" }}>
          {item.year}
        </div>
        <h3 className="font-display mt-2 text-xl tracking-[0.04em] uppercase sm:text-2xl">{item.title}</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
          {item.text}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {STORY_QUOTES.map((q) => (
          <blockquote
            key={q.text}
            className="border p-5 text-left"
            style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
          >
            <p className="text-sm leading-relaxed italic" style={{ color: "var(--fg-secondary)" }}>
              &ldquo;{q.text}&rdquo;
            </p>
            <footer className="font-mono-tech mt-2 text-[11px] tracking-wider uppercase" style={{ color: "var(--fg-stone)" }}>
              {q.who}
            </footer>
          </blockquote>
        ))}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={onBook}
          className="font-mono-tech border px-5 py-3 text-xs font-semibold tracking-[0.18em] uppercase transition hover:opacity-90"
          style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)", borderColor: "var(--cta-bg)" }}
        >
          Train where it started: free trial
        </button>
      </div>
    </div>
  )
}
