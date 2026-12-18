// Ambient vacuum drone (/audio/ambient.mp3) + soft UI click (/audio/click.mp3) + deep whoosh (/audio/whoosh.mp3).
const TARGET_AMBIENT_VOLUME = 0.24
const CLICK_VOLUME = 0.22
const WHOOSH_VOLUME = 0.3

class MutantSoundEngine {
  private ctx: AudioContext | null = null
  private ambientEl: HTMLAudioElement | null = null
  private clickPool: HTMLAudioElement[] = []
  private clickCursor = 0
  private whooshPool: HTMLAudioElement[] = []
  private whooshCursor = 0
  private lastWhooshAt = 0
  private fadeRaf = 0
  private enabled = false

  public isEnabled() {
    return this.enabled
  }

  public toggle(): boolean {
    if (!this.enabled) {
      this.start()
    } else {
      this.stop()
    }
    return this.enabled
  }

  private ensureAudioContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx?.state === "suspended") {
      void this.ctx.resume()
    }
  }

  private fadeVolume(audio: HTMLAudioElement, target: number, durationMs: number, pauseOnEnd = false) {
    if (this.fadeRaf) cancelAnimationFrame(this.fadeRaf)
    const startVol = audio.volume
    const startTime = performance.now()

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, durationMs))
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - t, 3)
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased))
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(step)
      } else {
        this.fadeRaf = 0
        if (pauseOnEnd) {
          audio.pause()
        }
      }
    }
    this.fadeRaf = requestAnimationFrame(step)
  }

  private start() {
    try {
      this.ensureAudioContext()
      if (!this.ambientEl) {
        const audio = new Audio("/audio/ambient.mp3")
        audio.loop = true
        audio.preload = "auto"
        audio.volume = 0
        this.ambientEl = audio
      }
      if (this.clickPool.length === 0) {
        for (let i = 0; i < 3; i++) {
          const c = new Audio("/audio/click.mp3")
          c.preload = "auto"
          c.volume = CLICK_VOLUME
          this.clickPool.push(c)
        }
      }
      if (this.whooshPool.length === 0) {
        for (let i = 0; i < 2; i++) {
          const w = new Audio("/audio/whoosh.mp3")
          w.preload = "auto"
          w.volume = WHOOSH_VOLUME
          this.whooshPool.push(w)
        }
      }
      const playPromise = this.ambientEl.play()
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay guard fallback
        })
      }
      this.fadeVolume(this.ambientEl, TARGET_AMBIENT_VOLUME, 900, false)
      this.enabled = true
    } catch {
      this.enabled = false
    }
  }

  private stop() {
    if (this.ambientEl) {
      this.fadeVolume(this.ambientEl, 0, 420, true)
    }
    this.enabled = false
  }

  public playClick() {
    if (!this.enabled || this.clickPool.length === 0) return
    try {
      const el = this.clickPool[this.clickCursor % this.clickPool.length]
      this.clickCursor += 1
      el.currentTime = 0
      el.volume = CLICK_VOLUME
      const p = el.play()
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // ignore autoplay/interrupt errors
        })
      }
    } catch {
      // ignore audio errors
    }
  }

  public playWhoosh(scale = 1) {
    if (!this.enabled || this.whooshPool.length === 0) return
    const now = performance.now()
    if (now - this.lastWhooshAt < 450) return
    this.lastWhooshAt = now
    try {
      const el = this.whooshPool[this.whooshCursor % this.whooshPool.length]
      this.whooshCursor += 1
      el.currentTime = 0
      el.volume = Math.max(0, Math.min(1, WHOOSH_VOLUME * scale))
      const p = el.play()
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // ignore autoplay/interrupt errors
        })
      }
    } catch {
      // ignore audio errors
    }
  }

  public playStrikeThud(intensity = 0.6) {
    if (!this.enabled || !this.ctx) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(112, now)
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.16)

      gain.gain.setValueAtTime(Math.min(0.12, 0.07 * intensity), now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)

      osc.connect(gain)
      gain.connect(this.ctx.destination)
      osc.start(now)
      osc.stop(now + 0.19)
    } catch {
      // ignore audio errors
    }
  }
}

export const soundEngine = new MutantSoundEngine()
