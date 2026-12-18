import React, { Suspense, lazy, useState } from "react"
import { ChevronDown, ExternalLink, FolderOpen, Instagram, Swords } from "lucide-react"
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook"
import { FightCountdown } from "@/components/hero/FightCountdown"
import {
  FIGHT_CARDS,
  FIGHT_EVENTS,
  MEDIA_LINKS,
  ROSTER_FOLDER_SHEETS,
  type FightCard,
} from "@/data/mutantData"
import { useCountdown, pad2 } from "@/hooks/useCountdown"

const FightNightReel = lazy(() => import("@/components/remotion/FightNightReel"))

interface RosterPanelProps {
  theme: "dark" | "light"
  onBookWithCoach: (coachOption: string) => void
}

const FormStrip: React.FC<{ form: NonNullable<FightCard["form"]> }> = ({ form }) => (
  <div>
    <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase" style={{ color: "var(--fg-silverback)" }}>
      Last {form.length} bouts · newest first
    </div>
    <div className="mt-1.5 flex flex-wrap gap-1">
      {form.map((f, i) => (
        <div
          key={i}
          title={`${f.r === "W" ? "Win" : "Loss"} by ${f.m} · ${f.when}`}
          className="font-mono-tech flex w-[46px] flex-col items-center border py-1 text-center"
          style={{
            borderColor: f.r === "W" ? "var(--fg-hex)" : "var(--border-hairline)",
            backgroundColor: f.r === "W" ? "var(--cta-bg)" : "transparent",
            color: f.r === "W" ? "var(--cta-fg)" : "var(--fg-silverback)",
          }}
        >
          <span className="text-xs font-bold">{f.r}</span>
          <span className="text-[9px] tracking-wider">{f.m}</span>
        </div>
      ))}
    </div>
  </div>
)

const NextFight: React.FC<{ eventId: string }> = ({ eventId }) => {
  const ev = FIGHT_EVENTS.find((e) => e.id === eventId)
  const c = useCountdown(ev?.date ?? "2027-01-01")
  if (!ev) return null
  return (
    <div
      className="font-mono-tech border px-3 py-2 text-[11px] tracking-wider uppercase"
      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-pad)", color: "var(--fg-stone)" }}
    >
      Next · {ev.name} · {ev.dateLabel} · {ev.venue}
      <span className="ml-2 font-semibold" style={{ color: "var(--fg-hex)" }}>
        {c.past ? "LIVE" : `${pad2(c.d)}D ${pad2(c.h)}H`}
      </span>
    </div>
  )
}

const FighterCardView: React.FC<{ card: FightCard; onBook: (c: string) => void }> = ({ card, onBook }) => {
  const [open, setOpen] = useState(false)
  return (
    <article
      data-testid={`fighter-card-${card.id}`}
      className="flex flex-col border"
      style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
    >
      <div className="grid grid-cols-[120px_1fr] gap-4 p-4 sm:grid-cols-[150px_1fr]">
        <div className="aspect-[3/4] w-full overflow-hidden border bg-black" style={{ borderColor: "var(--border-hairline)" }}>
          <img src={card.image} alt={card.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex min-w-0 flex-col text-left">
          <div className="font-mono-tech text-[10px] tracking-[0.18em] uppercase" style={{ color: "var(--fg-stone)" }}>
            {card.role}
          </div>
          <h3 className="font-display text-2xl leading-tight font-extrabold uppercase sm:text-[1.7rem]">{card.name}</h3>
          <div className="font-mono-tech mt-1 text-[11px]" style={{ color: "var(--fg-silverback)" }}>
            {card.division}
          </div>
          <div
            className="font-mono-tech mt-2 inline-flex w-fit border px-2.5 py-1 text-xs"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-pad)" }}
          >
            {card.record}
          </div>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
            {card.accolade}
          </p>
        </div>
      </div>

      {open && (
        <div className="space-y-3 border-t px-4 py-4 text-left" style={{ borderColor: "var(--border-hairline)" }}>
          <p className="text-sm leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
            {card.bio}
          </p>
          <div className="font-mono-tech text-[11px] tracking-wider uppercase" style={{ color: "var(--fg-stone)" }}>
            Trains · {card.trains}
          </div>
          {card.form && <FormStrip form={card.form} />}
          {card.nextEventId && <NextFight eventId={card.nextEventId} />}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t p-3" style={{ borderColor: "var(--border-hairline)" }}>
        <button
          type="button"
          data-testid={`book-trial-${card.id}`}
          onClick={() => onBook(card.coachOption)}
          className="font-mono-tech flex-1 border px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition hover:opacity-90"
          style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)", borderColor: "var(--cta-bg)" }}
        >
          Book Free Trial
        </button>
        <button
          type="button"
          data-testid={`details-${card.id}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="font-mono-tech inline-flex items-center gap-1.5 border px-3 py-2.5 text-[11px] tracking-[0.14em] uppercase transition hover:opacity-80"
          style={{ borderColor: "var(--border-strong)", color: "var(--fg-hex)" }}
        >
          {open ? "Less" : "Info"}
          <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        </button>
        <a
          href={card.igUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${card.name} on Instagram`}
          className="inline-flex h-[38px] w-[38px] items-center justify-center border transition hover:opacity-80"
          style={{ borderColor: "var(--border-strong)", color: "var(--fg-stone)" }}
        >
          <Instagram className="h-4 w-4" />
        </a>
      </div>
    </article>
  )
}

export const RosterPanel: React.FC<RosterPanelProps> = ({ theme, onBookWithCoach }) => {
  const isLight = theme === "light"
  return (
    <div className="mx-auto max-w-4xl space-y-9">
      <div className="mx-auto max-w-2xl text-center">
        <div
          className="font-mono-tech mx-auto mb-2 inline-flex items-center gap-2 border px-3 py-1 text-[10px] tracking-[0.18em] uppercase"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-mat)", color: "var(--fg-stone)" }}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Team Mutant · Fighter Cards</span>
        </div>
        <h2 className="font-display text-4xl font-extrabold tracking-wide uppercase sm:text-5xl">TEAM MUTANT ARCHIVE</h2>
        <p className="mt-1.5 text-sm" style={{ color: "var(--fg-silverback)" }}>
          Unclip the dossier, read the cards, then book a free trial with the team behind them.
        </p>
      </div>

      {/* Frosted folder stage */}
      <div
        data-testid="frosted-folder-stage"
        className="mx-auto w-full overflow-hidden border"
        style={{ borderColor: "var(--border-strong)", backgroundColor: isLight ? "#e6e1d5" : "#09090b" }}
      >
        <FrostedFolderLookbook
          title="Dossier 01"
          subtitle="Team Mutant · Pro Roster"
          line="Dehradun · MFN 19 & LFC-3"
          footer="Forged in the hills"
          wordmark="MUTANT"
          sheets={ROSTER_FOLDER_SHEETS}
          openLabel="Unclip fighter dossier"
          closeLabel="Seal fighter dossier"
          tint={isLight ? "#6b655b" : "#b8b2a6"}
          paper="#f3efe7"
          background={isLight ? "#e6e1d5" : "#09090b"}
          hintColor={isLight ? "rgba(15,15,18,.82)" : "rgba(245,245,243,.8)"}
          height="420px"
        />
      </div>

      {/* Fight night radar */}
      <section className="space-y-4">
        <h3 className="font-display flex items-center justify-center gap-2 text-center text-lg tracking-[0.04em] uppercase sm:text-xl">
          <Swords className="h-5 w-5" style={{ color: "var(--fg-stone)" }} /> Fight night radar
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {FIGHT_EVENTS.map((ev) => (
            <div
              key={ev.id}
              data-testid={`event-${ev.id}`}
              className="border p-4 text-left"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-lg tracking-[0.04em] uppercase sm:text-xl">{ev.name}</span>
                <span className="font-mono-tech text-[11px]" style={{ color: "var(--fg-stone)" }}>
                  {ev.dateLabel} · {ev.venue}
                </span>
              </div>
              <div className="mt-2">
                <FightCountdown iso={ev.date} label="T-MINUS" compact />
              </div>
              <ul className="mt-3 space-y-1.5">
                {ev.bouts.map((b) => (
                  <li key={b.text} className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
                    <span className="font-mono-tech mr-2 text-[10px] tracking-wider uppercase" style={{ color: "var(--fg-stone)" }}>
                      {b.slot}
                    </span>
                    {b.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Suspense
          fallback={
            <div className="font-mono-tech border p-10 text-center text-xs" style={{ borderColor: "var(--border-hairline)", color: "var(--fg-silverback)" }}>
              LOADING FIGHT-NIGHT REEL...
            </div>
          }
        >
          <FightNightReel />
        </Suspense>
      </section>

      {/* Fighter cards */}
      <section className="space-y-4">
        <h3 className="font-display text-center text-2xl font-bold tracking-wide uppercase">Fighter cards</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {FIGHT_CARDS.map((c) => (
            <FighterCardView key={c.id} card={c} onBook={onBookWithCoach} />
          ))}
        </div>
      </section>

      {/* Media */}
      <section className="space-y-3">
        <h3 className="font-display text-center text-2xl font-bold tracking-wide uppercase">Media & Fighter&apos;s Talk</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {MEDIA_LINKS.map((m) => (
            <a
              key={m.url}
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 border px-4 py-3 text-left transition hover:opacity-80"
              style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
            >
              <span>
                <span className="block text-sm font-semibold">{m.label}</span>
                <span className="font-mono-tech text-[11px]" style={{ color: "var(--fg-silverback)" }}>
                  {m.sub}
                </span>
              </span>
              <ExternalLink className="h-4 w-4 shrink-0" style={{ color: "var(--fg-stone)" }} />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
