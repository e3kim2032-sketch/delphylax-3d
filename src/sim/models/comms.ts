import type { Assumptions } from '../assumptions'
import type { Rng } from '../rng'

/**
 * The phone-to-robot WiFi link (phone control over WiFi is bench-verified; nothing about
 * its range, loss or latency has been measured).
 *
 * The phone sends a command packet at a fixed rate. Each packet is lost with a
 * probability that rises as the signal weakens (a logistic curve), and a delivered packet
 * arrives after a latency that also rises as the signal weakens, plus jitter. The robot
 * applies the newest packet it has received. If no packet arrives for the link-loss
 * timeout, the failsafe acts: it stops both thrusters (or, if chosen, holds the last
 * command). That failsafe is a proposed design: the current program's behaviour on WiFi
 * loss is not documented.
 */

export function lossProbability(rssi: number, a: Assumptions): number {
  return 1 / (1 + Math.exp((rssi - a.per50) / a.perSlope))
}

export function meanLatencyMs(rssi: number, a: Assumptions): number {
  return a.latBase + a.latSpan / (1 + Math.exp((rssi - a.lat50) / 4))
}

interface Packet {
  seq: number
  sentAt: number
  arriveAt: number
  L: number
  R: number
}

export class Link {
  private rng: Rng
  private a: Assumptions
  private dropouts: { start: number; duration: number }[]
  private queue: Packet[] = []
  private seq = 0
  private newestApplied = -1
  /** time the robot last received a command */
  lastRx = 0
  /** command the robot is applying, -1..1 */
  L = 0
  R = 0
  failsafe = false
  packetsSent = 0
  packetsLost = 0
  maxGap = 0
  private window: { t: number; lost: boolean; latency: number | null }[] = []

  constructor(rng: Rng, a: Assumptions, dropouts: { start: number; duration: number }[]) {
    this.rng = rng
    this.a = a
    this.dropouts = dropouts
  }

  inDropout(t: number): boolean {
    return this.dropouts.some((d) => t >= d.start && t < d.start + d.duration)
  }

  send(t: number, L: number, R: number, rssi: number): void {
    this.packetsSent++
    const lost = this.inDropout(t) || this.rng.chance(lossProbability(rssi, this.a))
    if (lost) {
      this.packetsLost++
      this.window.push({ t, lost: true, latency: null })
      return
    }
    const mean = meanLatencyMs(rssi, this.a)
    const latency = (mean * (0.8 + 0.4 * this.rng.next()) + this.rng.exponential(0.15 * mean)) / 1000
    this.queue.push({ seq: this.seq++, sentAt: t, arriveAt: t + latency, L, R })
    // keep the queue ordered by arrival (jitter can reorder packets)
    if (this.queue.length > 1 && this.queue[this.queue.length - 2].arriveAt > t + latency) this.queue.sort((p, q) => p.arriveAt - q.arriveAt)
    this.window.push({ t, lost: false, latency: latency * 1000 })
  }

  /**
   * Deliver packets that have arrived by time t, then apply the failsafe.
   * Returns 'resumed' when a command arrives after the failsafe had acted.
   */
  update(t: number): { failsafeStarted: boolean; resumed: boolean } {
    let got = false
    while (this.queue.length && this.queue[0].arriveAt <= t) {
      const p = this.queue.shift()!
      if (p.seq > this.newestApplied) {
        this.newestApplied = p.seq
        this.L = p.L
        this.R = p.R
        got = true
      }
    }
    let resumed = false
    let failsafeStarted = false
    if (got) {
      this.maxGap = Math.max(this.maxGap, t - this.lastRx)
      this.lastRx = t
      if (this.failsafe) {
        this.failsafe = false
        resumed = true
      }
    } else if (!this.failsafe && t - this.lastRx > this.a.linkTimeout) {
      this.failsafe = true
      failsafeStarted = true
      if (this.a.failsafePolicy === 0) {
        this.L = 0
        this.R = 0
      }
    }
    if (!got) this.maxGap = Math.max(this.maxGap, t - this.lastRx)
    while (this.window.length && this.window[0].t < t - 2) this.window.shift()
    return { failsafeStarted, resumed }
  }

  /** packet loss over the last 2 s, % */
  recentLoss(): number {
    if (!this.window.length) return 0
    return (100 * this.window.filter((w) => w.lost).length) / this.window.length
  }

  /** mean latency of packets sent in the last 2 s that were delivered, ms */
  recentLatency(): number | null {
    const ok = this.window.filter((w) => w.latency !== null)
    if (!ok.length) return null
    return ok.reduce((s, w) => s + (w.latency as number), 0) / ok.length
  }
}
