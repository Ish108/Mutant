import React from "react"

interface StrikeTextProps {
  text: string
  /** seconds before the first letter lands */
  baseDelay?: number
  stagger?: number
}

/** Letters slam in one by one, like strikes landing on a heavy bag. */
export const StrikeText: React.FC<StrikeTextProps> = ({ text, baseDelay = 0, stagger = 0.045 }) => (
  <span aria-label={text} className="inline-block">
    {Array.from(text).map((ch, i) =>
      ch === " " ? (
        <span key={i} aria-hidden="true">
          &nbsp;
        </span>
      ) : (
        <span
          key={i}
          aria-hidden="true"
          className="strike-letter inline-block"
          style={{ animationDelay: `${(baseDelay + i * stagger).toFixed(3)}s` }}
        >
          {ch}
        </span>
      )
    )}
  </span>
)
