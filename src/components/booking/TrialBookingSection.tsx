import React, { useEffect, useState } from "react"
import { ArrowRight, ArrowUpRight, CheckCircle2, MessageSquare } from "lucide-react"
import { PlatinumFighterCard } from "@/components/booking/PlatinumFighterCard"
import { ACADEMY_LOCATION, COACH_OPTIONS } from "@/data/mutantData"

export interface TrialBookingSectionProps {
  externalCoach?: string
  externalMode?: "local" | "outstation"
  externalTrack?: string
  externalSignal?: number
}

interface BookingFormState {
  fullName: string
  phone: string
  mode: "local" | "outstation"
  track: string
  coach: string
  preferredSlot: "morning" | "evening"
  acceptedPolicy: boolean
}

interface BookingErrors {
  fullName?: string
  phone?: string
  acceptedPolicy?: string
}

export const TrialBookingSection: React.FC<TrialBookingSectionProps> = ({
  externalCoach,
  externalMode,
  externalTrack,
  externalSignal,
}) => {
  const [form, setForm] = useState<BookingFormState>({
    fullName: "",
    phone: "",
    mode: "local",
    track: "Level 01: Beginners & Fundamentals",
    coach: COACH_OPTIONS[0],
    preferredSlot: "evening",
    acceptedPolicy: false,
  })
  const [cardFinish, setCardFinish] = useState<"platinum" | "diamond">("platinum")
  const [errors, setErrors] = useState<BookingErrors>({})
  const [submittedPass, setSubmittedPass] = useState<{
    passId: string
    whatsappHref: string
    summary: string
  } | null>(null)

  useEffect(() => {
    if (!externalSignal) return
    setForm((prev) => ({
      ...prev,
      coach: externalCoach ?? prev.coach,
      mode: externalMode ?? prev.mode,
      track: externalTrack ?? prev.track,
    }))
    if (externalMode === "outstation") {
      setCardFinish("diamond")
    }
  }, [externalCoach, externalMode, externalTrack, externalSignal])

  const validateBooking = (): BookingErrors => {
    const nextErr: BookingErrors = {}
    const trimmedName = form.fullName.trim()
    const letterCount = (trimmedName.match(/[a-zA-Z]/g) || []).length
    const hasGarbageSymbols = /[<>{}[\]\\^~`@#$%*=+]/.test(trimmedName)
    if (!trimmedName) {
      nextErr.fullName = "Enter your full name to reserve a trial or camp slot."
    } else if (letterCount < 2 || trimmedName.length < 2 || hasGarbageSymbols) {
      nextErr.fullName = "Enter a valid real name (at least 2 letters, no special symbols)."
    }

    const rawDigits = form.phone.replace(/[\s\-()+]/g, "")
    const validPhone = /^[1-9]\d{9,12}$/.test(rawDigits) && !/^(\d)\1+$/.test(rawDigits)
    if (!form.phone.trim()) {
      nextErr.phone = "Enter your WhatsApp or mobile number."
    } else if (!validPhone) {
      nextErr.phone = "Enter a valid 10 to 13 digit mobile number (e.g. 9876543210)."
    }

    if (!form.acceptedPolicy) {
      nextErr.acceptedPolicy =
        "Confirm the trial-first & non-refundable membership policy before submitting."
    }
    return nextErr
  }

  const handleBookingSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const validationErrors = validateBooking()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      setSubmittedPass(null)
      return
    }

    const passId = "MTN-" + Math.floor(1000 + Math.random() * 9000)
    const modeText =
      form.mode === "local"
        ? "Local Dehradun: Free Trial Session"
        : "Outstation Athlete: 3-Month Fight Camp + PG Inquiry"
    const slotText =
      form.preferredSlot === "morning" ? "Morning (06:30 to 11:00)" : "Evening (16:00 to 20:30)"

    const message = [
      `Hello Mutant MMA Dehradun (${passId} · ${cardFinish.toUpperCase()} PASS)`,
      `Name: ${form.fullName.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Intake: ${modeText}`,
      `Program: ${form.track}`,
      `Preferred coach: ${form.coach}`,
      `Preferred Window: ${slotText}`,
    ].join("\n")

    const whatsappHref = `https://wa.me/${ACADEMY_LOCATION.phoneRaw}?text=${encodeURIComponent(message)}`
    setSubmittedPass({
      passId,
      whatsappHref,
      summary: `${form.fullName.trim()} · ${modeText} · ${slotText}`,
    })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <div
          className="font-mono-tech text-[10px] tracking-[0.24em] uppercase"
          style={{ color: "var(--fg-stone)" }}
        >
          FREE INTRO SESSION · OUTSTATION 3-MONTH CAMP
        </div>
        <h2 className="font-display mt-2 text-2xl leading-[1.12] tracking-[0.04em] uppercase sm:text-4xl">
          BOOK YOUR FREE TRIAL
        </h2>
        <p
          className="mx-auto mt-2 max-w-[54ch] text-sm leading-relaxed"
          style={{ color: "var(--fg-silverback)" }}
        >
          Fill in your details to generate your live Fighter Pass and send your trial or 3-month camp request directly to Coach Angad&apos;s team.
        </p>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Validated Trial Booking Form */}
        <form
          noValidate
          data-testid="trial-booking-form"
          onSubmit={handleBookingSubmit}
          className="min-w-0 w-full space-y-5 border p-4 backdrop-blur-md sm:p-6"
          style={{
            borderColor: "var(--border-strong)",
            backgroundColor: "var(--bg-glass)",
          }}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                { id: "local", title: "Local Dehradun", sub: "Free Trial Session" },
                { id: "outstation", title: "Outstation Camp", sub: "3-Month Block + PG" },
              ] as const
            ).map((opt) => {
              const active = form.mode === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, mode: opt.id }))
                    setCardFinish(opt.id === "outstation" ? "diamond" : "platinum")
                  }}
                  className="border p-3 text-left transition"
                  style={{
                    borderColor: active ? "var(--border-strong)" : "var(--border-hairline)",
                    backgroundColor: active ? "var(--bg-pad)" : "transparent",
                    color: active ? "var(--fg-hex)" : "var(--fg-silverback)",
                  }}
                >
                  <div className="font-mono-tech text-xs font-semibold uppercase">{opt.title}</div>
                  <div className="mt-0.5 text-[11px] opacity-80">{opt.sub}</div>
                </button>
              )
            })}
          </div>

          <div>
            <label
              htmlFor="booking-fullname"
              className="font-mono-tech block text-[11px] tracking-[0.18em] uppercase"
              style={{ color: "var(--fg-stone)" }}
            >
              Athlete / Parent Full Name *
            </label>
            <input
              id="booking-fullname"
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, fullName: e.target.value }))
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }))
              }}
              placeholder="e.g. Rohan Rawat"
              aria-invalid={Boolean(errors.fullName)}
              className="mt-2 w-full border px-3.5 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-strong)",
                color: "var(--fg-hex)",
              }}
            />
            {errors.fullName && (
              <p
                data-testid="error-fullname"
                className="mt-1.5 text-xs"
                style={{ color: "var(--fg-error)" }}
              >
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-phone"
              className="font-mono-tech block text-[11px] tracking-[0.18em] uppercase"
              style={{ color: "var(--fg-stone)" }}
            >
              WhatsApp / Mobile Number *
            </label>
            <input
              id="booking-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, phone: e.target.value }))
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }))
              }}
              placeholder="e.g. 9876543210"
              aria-invalid={Boolean(errors.phone)}
              className="font-mono-tech mt-2 w-full border px-3.5 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-strong)",
                color: "var(--fg-hex)",
              }}
            />
            {errors.phone && (
              <p
                data-testid="error-phone"
                className="mt-1.5 text-xs"
                style={{ color: "var(--fg-error)" }}
              >
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-coach"
              className="font-mono-tech block text-[11px] tracking-[0.18em] uppercase"
              style={{ color: "var(--fg-stone)" }}
            >
              Train With (Optional)
            </label>
            <select
              id="booking-coach"
              data-testid="booking-coach"
              value={form.coach}
              onChange={(e) => setForm((prev) => ({ ...prev, coach: e.target.value }))}
              className="mt-2 w-full border px-3 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-strong)",
                color: "var(--fg-hex)",
              }}
            >
              {COACH_OPTIONS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-track"
                className="font-mono-tech block text-[11px] tracking-[0.18em] uppercase"
                style={{ color: "var(--fg-stone)" }}
              >
                Training Track
              </label>
              <select
                id="booking-track"
                value={form.track}
                onChange={(e) => setForm((prev) => ({ ...prev, track: e.target.value }))}
                className="mt-2 w-full border px-3 py-2.5 text-sm focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-input)",
                  borderColor: "var(--border-strong)",
                  color: "var(--fg-hex)",
                }}
              >
                <option>Level 01: Beginners &amp; Fundamentals</option>
                <option>Boxing &amp; Kickboxing</option>
                <option>BJJ, Wrestling &amp; Grappling</option>
                <option>All-Age Fitness &amp; Self-Defense</option>
                <option>Kids Batch (&apos;Tiniest Warriors&apos;)</option>
                <option>Level 03: Amateur / Pro Fight Camp</option>
              </select>
            </div>

            <div>
              <span
                className="font-mono-tech block text-[11px] tracking-[0.18em] uppercase"
                style={{ color: "var(--fg-stone)" }}
              >
                Session Window
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "morning", label: "06:30 to 11:00" },
                    { id: "evening", label: "16:00 to 20:30" },
                  ] as const
                ).map((s) => {
                  const active = form.preferredSlot === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, preferredSlot: s.id }))}
                      className="font-mono-tech border py-2.5 text-xs transition"
                      style={{
                        borderColor: active ? "var(--border-strong)" : "var(--border-hairline)",
                        backgroundColor: active ? "var(--bg-pad)" : "var(--bg-input)",
                        color: active ? "var(--fg-hex)" : "var(--fg-silverback)",
                      }}
                    >
                      {s.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="border-t pt-4" style={{ borderColor: "var(--border-hairline)" }}>
            <label
              className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed"
              style={{ color: "var(--fg-secondary)" }}
            >
              <input
                id="booking-policy"
                type="checkbox"
                checked={form.acceptedPolicy}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, acceptedPolicy: e.target.checked }))
                  if (errors.acceptedPolicy)
                    setErrors((prev) => ({ ...prev, acceptedPolicy: undefined }))
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#5e574b]"
              />
              <span>
                I understand this books a free intro trial / camp consultation first, and that full memberships (₹8,500 / 3 mo · ₹25,000 / yr) are non-refundable once enrolled.
              </span>
            </label>
            {errors.acceptedPolicy && (
              <p
                data-testid="error-policy"
                className="mt-1.5 text-xs"
                style={{ color: "var(--fg-error)" }}
              >
                {errors.acceptedPolicy}
              </p>
            )}
          </div>

          <button
            type="submit"
            data-testid="submit-booking-btn"
            className="font-mono-tech inline-flex w-full items-center justify-center gap-2 border px-5 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase transition hover:opacity-90"
            style={{
              backgroundColor: "var(--cta-bg)",
              color: "var(--cta-fg)",
              borderColor: "var(--cta-bg)",
            }}
          >
            <span>Lock My {cardFinish === "diamond" ? "Diamond" : "Platinum"} Pass</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {/* Right: Live 3D Interactive Platinum / Diamond Fighter Pass Card + Confirmation */}
        <div className="min-w-0 w-full space-y-4 lg:sticky lg:top-24">
          <PlatinumFighterCard
            fullName={form.fullName}
            phone={form.phone}
            mode={form.mode}
            track={form.track}
            coach={form.coach}
            preferredSlot={form.preferredSlot}
            passId={submittedPass?.passId ?? null}
            finish={cardFinish}
            onFinishChange={setCardFinish}
          />

          {submittedPass && (
            <div
              data-testid="booking-success-card"
              className="space-y-3 border p-5 backdrop-blur-md"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-glass)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="font-mono-tech flex items-center gap-2 text-xs tracking-[0.18em] uppercase"
                  style={{ color: "var(--fg-stone)" }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>PASS LOCKED · {submittedPass.passId}</span>
                </div>
                <span
                  className="font-mono-tech text-[11px]"
                  style={{ color: "var(--fg-silverback)" }}
                >
                  {ACADEMY_LOCATION.phoneDisplay}
                </span>
              </div>
              <p className="text-sm font-medium">{submittedPass.summary}</p>
              <a
                href={submittedPass.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech inline-flex w-full items-center justify-center gap-2 border px-4 py-3 text-xs font-semibold tracking-[0.18em] uppercase transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--cta-bg)",
                  color: "var(--cta-fg)",
                  borderColor: "var(--cta-bg)",
                }}
              >
                <MessageSquare className="h-4 w-4" />
                <span>Dispatch directly via WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
