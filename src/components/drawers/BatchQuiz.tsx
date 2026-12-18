import React, { useState } from "react"
import { Compass, RotateCcw } from "lucide-react"
import { QUIZ_STEPS, recommendBatch } from "@/data/mutantData"

interface BatchQuizProps {
  onBook: (coachOption: string) => void
  onFocusLevel: (levelIdx: number) => void
}

export const BatchQuiz: React.FC<BatchQuizProps> = ({ onBook, onFocusLevel }) => {
  const [answers, setAnswers] = useState<string[]>([])
  const step = answers.length
  const done = step >= QUIZ_STEPS.length
  const result = done ? recommendBatch(answers[0], answers[1]) : null

  return (
    <div
      data-testid="batch-quiz"
      className="border p-5"
      style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-mat)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className="font-mono-tech flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase"
          style={{ color: "var(--fg-stone)" }}
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Find Your Batch / 2 Questions</span>
        </div>
        {answers.length > 0 && (
          <button
            type="button"
            onClick={() => setAnswers([])}
            className="font-mono-tech inline-flex items-center gap-1 text-[10px] tracking-widest uppercase"
            style={{ color: "var(--fg-silverback)" }}
          >
            <RotateCcw className="h-3 w-3" /> Restart
          </button>
        )}
      </div>

      {!done && (
        <div className="mt-4">
          <p className="font-display text-lg tracking-[0.04em] uppercase sm:text-xl">{QUIZ_STEPS[step].q}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {QUIZ_STEPS[step].options.map((opt) => (
              <button
                key={opt}
                type="button"
                data-testid="quiz-option"
                onClick={() => setAnswers((a) => [...a, opt])}
                className="border px-3 py-3 text-left text-sm transition hover:opacity-80"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-pad)",
                  color: "var(--fg-hex)",
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {done && result && (
        <div
          data-testid="quiz-result"
          className="mt-4 border p-4"
          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-pad)" }}
        >
          <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase" style={{ color: "var(--fg-stone)" }}>
            Recommended for you
          </div>
          <h4 className="font-display mt-1 text-2xl font-extrabold uppercase">{result.title}</h4>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
            {result.detail}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onBook(result.coach)}
              className="font-mono-tech border px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition hover:opacity-90"
              style={{ backgroundColor: "var(--cta-bg)", color: "var(--cta-fg)", borderColor: "var(--cta-bg)" }}
            >
              Book a free trial for this
            </button>
            <button
              type="button"
              onClick={() => onFocusLevel(result.level)}
              className="font-mono-tech border px-4 py-2.5 text-[11px] tracking-[0.16em] uppercase transition hover:opacity-80"
              style={{ borderColor: "var(--border-strong)", color: "var(--fg-hex)" }}
            >
              See the level
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
