/**
 * 帧循环、截图与场景句柄
 *
 * 来源：vendor/rose-stage.js 的共享闭包；保留压缩符号以便回溯。
 * 本文件由 scripts/build-kernel.mjs 按顺序拼回同一闭包，不是独立 ESM。
 */
var d0 = class {
  constructor(e) {
    ;(An(this, "enabled", !1),
      An(this, "covered", !1),
      An(this, "position", null),
      (this.loopStart = 0.62),
      (this.loopEnd = 13.5),
      (this.fallback = !1),
      (this.button = e),
      (e.onclick = () => this.t(!this.enabled)),
      document.addEventListener("visibilitychange", () => {
        document.hidden ? this.stop() : this.enabled && this.ctx && this.ctx.resume().catch(() => {})
      }),
      window.addEventListener("pagehide", () => this.stop()))
  }
  ensureChain() {
    if (this.chain) return this.chain
    const a = this.ctx
    const comp = a.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.knee.value = 24
    comp.ratio.value = 6
    comp.attack.value = 0.004
    comp.release.value = 0.18
    const makeup = a.createGain()
    makeup.gain.value = 2.8
    comp.connect(makeup)
    makeup.connect(a.destination)
    this.chain = { comp, makeup }
    return this.chain
  }
  startFallbackPad() {
    if (this.pad) return
    const a = this.ctx
    const chain = this.ensureChain()
    const padGain = a.createGain()
    padGain.gain.value = 0
    const filter = a.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 720
    padGain.connect(filter)
    filter.connect(chain.comp)
    const notes = [110, 164.81, 220, 329.63]
    const oscs = []
    for (const f of notes) {
      const osc = a.createOscillator()
      osc.type = f > 200 ? "triangle" : "sine"
      osc.frequency.value = f
      const g = a.createGain()
      g.gain.value = f > 300 ? 0.12 : 0.22
      osc.connect(g)
      g.connect(padGain)
      osc.start()
      oscs.push(osc)
    }
    const len = a.sampleRate * 2
    const buffer = a.createBuffer(1, len, a.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + 0.003 * white
      b1 = 0.985 * b1 + 0.015 * white
      b2 = 0.94 * b2 + 0.06 * white
      data[i] = b0 * 0.6 + b1 * 0.3 + b2 * 0.08
    }
    const noise = a.createBufferSource()
    noise.buffer = buffer
    noise.loop = true
    const noiseGain = a.createGain()
    noiseGain.gain.value = 0.018
    const bp = a.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.value = 540
    bp.Q.value = 0.7
    noise.connect(bp)
    bp.connect(noiseGain)
    noiseGain.connect(padGain)
    noise.start()
    oscs.push(noise)
    this.pad = { gain: padGain, nodes: oscs }
  }
  stopFallbackPad() {
    if (!this.pad) return
    const a = this.ctx
    const now = a.currentTime
    this.pad.gain.gain.cancelScheduledValues(now)
    this.pad.gain.gain.setTargetAtTime(0, now, 0.1)
    const nodes = this.pad.nodes
    setTimeout(() => {
      for (const n of nodes) { try { n.stop() } catch {} }
    }, 800)
    this.pad = null
  }
  t(e) {
    if (
      ((this.enabled = e),
      this.button.setAttribute("aria-pressed", String(e)),
      (this.button.title = e ? "关闭声音" : "开启声音"),
      this.button.setAttribute("aria-label", this.button.title),
      !e)
    ) {
      ;(this.stop(), this.stopFallbackPad(), (this.position = null), (this.fallback = !1))
      return
    }
    this.cue()
    try {
      let t = this.ctx ?? (this.ctx = new (window.AudioContext || window.webkitAudioContext)())
      this.ensureChain()
      ;(t.resume().catch(() => {}),
        !this.loading &&
          !this.buffer &&
          !this.fallback &&
          (this.loading = fetch((window.__ROSE_ASSET_BASE__ || "") + "assets/rose-keys.24383c1f737b.mp3", {
            credentials: "omit",
          })
            .then((i) => {
              if (!i.ok) throw new Error("Missing flower audio")
              return i.arrayBuffer()
            })
            .then((i) => t.decodeAudioData(i))
            .then((i) => {
              this.buffer = i
              this.loopEnd = Math.max(1.5, Math.min(i.duration - 0.2, 13.8))
            })
            .catch(() => {
              this.fallback = !0
              this.startFallbackPad()
            })
            .finally(() => {
              this.loading = null
            })))
    } catch {
      this.fallback = !0
      try { this.startFallbackPad() } catch {}
    }
  }
  stop() {
    if (!this.voice) return
    let { source: e, volume: t } = this.voice,
      i = this.ctx.currentTime
    ;((this.voice = null),
      (e.onended = null),
      t.gain.cancelScheduledValues(i),
      t.gain.setTargetAtTime(0, i, 0.006),
      e.stop(i + 0.04))
  }
  cover(e) {
    this.covered = e
  }
  cue() {
    ;(this.stop(), this.enabled && (this.position = this.loopStart))
  }
  update(e, t, i = !1, r = !0) {
    if (!this.enabled || this.position === null) return
    if (document.hidden) {
      this.stop()
      return
    }
    const ducked = this.covered || i
    if (this.fallback) {
      if (this.pad && this.ctx) {
        const n = this.ctx.currentTime
        this.pad.gain.gain.setTargetAtTime(ducked ? 0.18 : 0.55, n, 0.15)
      }
      return
    }
    this.position += e
    if (!this.buffer || this.ctx.state !== "running") return
    if (this.position >= this.loopEnd) {
      this.position = this.loopStart
      this.stop()
    }
    let a = this.ctx,
      n = a.currentTime
    if (this.voice && Math.abs(n - this.voice.zero - this.position) > 0.38) this.stop()
    if (!this.voice) {
      const chain = this.ensureChain()
      let o = a.createBufferSource(),
        l = a.createGain()
      ;((o.buffer = this.buffer),
        o.connect(l).connect(chain.comp),
        l.gain.setValueAtTime(0, n),
        (this.voice = { source: o, volume: l, zero: n - this.position }),
        (o.onended = () => {
          if (this.voice?.source === o) {
            this.voice = null
          }
        }),
        o.start(n, this.position))
    }
    const target = ducked ? 0.22 : 1.0
    this.voice.volume.gain.setTargetAtTime(target, n, 0.08)
  }
}
function p0(e, t, i, r, a, n) {
  let s,
    o,
    l,
    c = !1,
    h = !1,
    d,
    u = () => {
      ;(cancelAnimationFrame(l), (s = null), document.body.classList.add("still"), (e.hidden = !0))
    }
  e.addEventListener("webglcontextlost", (m) => {
    ;(m.preventDefault(), u())
  })
  try {
    s = n()
  } catch {
    u()
  }
  function p(m) {
    c || !s || (o(m), (h = !0), (l = requestAnimationFrame(p)))
  }
  return {
    scene: s,
    snapshot: t.snapshot,
    start(m, _, g = !1) {
      if (((o = m), (d = _), (c = g), i.cover(c), !c)) l = requestAnimationFrame(p)
      else
        try {
          m(performance.now(), !0)
        } catch {
          u()
        }
    },
    pause(m) {
      m !== c &&
        ((c = m),
        m ? cancelAnimationFrame(l) : s && (d(), (l = requestAnimationFrame(p))),
        i.cover(m))
    },
    artwork(m = !1) {
      if (!s) return null
      t.p()
      try {
        return s.artwork(r, a, m)
      } finally {
        ;(!c || !h) && (s.render(r, a), (h = !0))
      }
    },
    muted: () => !i.enabled,
  }
}
