import React, { useEffect, useRef } from "react"

/** Hairline strike reticle that trails the pointer and expands over interactive elements. */
export const StrikeCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null)
  const dotRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return
    let tx = -100
    let ty = -100
    let x = -100
    let y = -100
    let scale = 1
    let targetScale = 1
    let raf = 0

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      const el = e.target as HTMLElement | null
      targetScale = el?.closest("button,a,input,select,label,textarea") ? 1.9 : 1
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`
      }
    }

    const tick = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      scale += (targetScale - scale) * 0.2
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale.toFixed(3)})`
      }
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[120] h-9 w-9 rounded-full border"
        style={{ borderColor: "#ffffff", mixBlendMode: "difference", transform: "translate3d(-100px,-100px,0)" }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[120] h-1 w-1 rounded-full"
        style={{ backgroundColor: "#ffffff", mixBlendMode: "difference", transform: "translate3d(-100px,-100px,0)" }}
      />
    </>
  )
}
