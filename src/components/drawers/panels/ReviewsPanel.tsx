import React, { useState } from "react"
import { Plus, Star } from "lucide-react"
import { FAQS, REVIEW_QUOTES } from "@/data/mutantData"

export const ReviewsPanel: React.FC<{ onBook: () => void }> = ({ onBook }) => {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="mx-auto max-w-3xl space-y-9">
      <div className="text-center">
        <div className="font-mono-tech inline-flex items-center gap-1 text-xs" style={{ color: "var(--fg-stone)" }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-current" />
          ))}
        </div>
        <h2 className="font-display mt-2 text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">4.8 RATED / 377 REVIEWS</h2>
        <p className="mt-1.5 text-sm" style={{ color: "var(--fg-silverback)" }}>
          Verified Google reviews from fighters, beginners and parents.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {REVIEW_QUOTES.map((r) => (
          <figure key={r.who} className="border p-5 text-left" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}>
            <blockquote className="text-sm leading-relaxed italic" style={{ color: "var(--fg-secondary)" }}>
              &ldquo;{r.text}&rdquo;
            </blockquote>
            <figcaption className="font-mono-tech mt-3 text-[11px] tracking-wider uppercase" style={{ color: "var(--fg-stone)" }}>
              {r.who} · {r.tag}
            </figcaption>
          </figure>
        ))}
      </div>

      <section>
        <h3 className="font-display text-center text-xl tracking-[0.04em] uppercase sm:text-2xl">Questions we always get</h3>
        <div className="mt-4 space-y-2">
          {FAQS.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className="border" style={{ borderColor: isOpen ? "var(--border-strong)" : "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}>
                <button
                  type="button"
                  data-testid={`faq-${i}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <span className="text-sm font-semibold">{f.q}</span>
                  <Plus className={`h-4 w-4 shrink-0 transition ${isOpen ? "rotate-45" : ""}`} style={{ color: "var(--fg-stone)" }} />
                </button>
                {isOpen && (
                  <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
                    {f.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <div className="text-center">
        <button
          type="button"
          onClick={onBook}
          className="font-mono-tech border px-6 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase transition hover:opacity-90"
          style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)", borderColor: "var(--cta-bg)" }}
        >
          Still unsure? Book a free trial
        </button>
      </div>
    </div>
  )
}
