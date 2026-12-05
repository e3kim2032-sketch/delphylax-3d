import { useEffect, useRef, useState } from 'react'
import { FIELD } from '../../data/robot'
import { t } from '../../data/text'
import { ClaimStamp } from '../../ui'
import { SectionShell, SimTag } from '../../components/ui/primitives'
import { SensorMonitor } from '../../components/hud/SensorMonitor'
import { sceneRefs } from '../../components/canvas/sceneRefs'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import { SectionHead } from './SectionHead'
import { LABELS } from './labels'
import './sections.css'

const L = LABELS.field

/** true on a screen wide enough for the three-column layout (the sensor monitor only runs there) */
function useWide() {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

/** How much of the simulated echo has come back. It reads the scene every frame, only while the Field Test is on screen. */
function EchoMeter({ running }: { running: boolean }) {
  const bar = useRef<HTMLDivElement>(null)
  const txt = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!running) return
    let id = 0
    const loop = () => {
      id = requestAnimationFrame(loop)
      const r = Math.min(1, sceneRefs.reveal * 1.3)
      if (bar.current) bar.current.style.width = `${r * 100}%`
      if (txt.current) txt.current.textContent = `${(r * 100).toFixed(0)}%`
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [running])
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="label">{t(L.echo)}</span>
        <span ref={txt} className="font-mono text-sm text-white">
          0%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div ref={bar} className="h-full rounded-full" style={{ width: '0%', background: '#e8654f', transition: 'width 0.1s linear' }} />
      </div>
    </div>
  )
}

/** The controls of the simulation: debris, filter, a ping, and a new hiding place for the target. One of the section's two panels. */
function Controls() {
  const clutter = useSiteStore((s) => s.clutter)
  const setClutter = useSiteStore((s) => s.setClutter)
  const sparsity = useSiteStore((s) => s.sparsity)
  const toggleSparsity = useSiteStore((s) => s.toggleSparsity)
  const emitPing = useSiteStore((s) => s.emitPing)
  const rehide = useSiteStore((s) => s.rehideVictim)
  return (
    <div className="card card-pad space-y-4" role="group" aria-label={t(L.controls)}>
      <p className="text-base leading-normal text-[#eef3f6]">{t(FIELD.how)}</p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <div>
          <div className="label mb-2">{t(L.debris)}</div>
          <div className="flex gap-1.5">
            <button type="button" className="btn-secondary btn-sm min-h-11 flex-1" aria-pressed={clutter === 'low'} onClick={() => setClutter('low')}>
              {t(L.debrisLow)}
            </button>
            <button type="button" className="btn-secondary btn-sm min-h-11 flex-1" aria-pressed={clutter === 'extreme'} onClick={() => setClutter('extreme')}>
              {t(L.debrisHigh)}
            </button>
          </div>
        </div>
        <div>
          <div className="label mb-2">{t(L.filter)}</div>
          <div className="flex gap-1.5">
            <button type="button" className="btn-secondary btn-sm min-h-11 flex-1" aria-pressed={sparsity} onClick={() => toggleSparsity(true)}>
              {t(L.on)}
            </button>
            <button type="button" className="btn-secondary btn-sm min-h-11 flex-1" aria-pressed={!sparsity} onClick={() => toggleSparsity(false)}>
              {t(L.off)}
            </button>
          </div>
        </div>
      </div>
      <div className="grid gap-2">
        <button type="button" className="btn-primary min-h-11" onClick={() => emitPing(sceneRefs.nose.x, sceneRefs.nose.y, sceneRefs.nose.z)}>
          {t(L.ping)}
        </button>
        <button type="button" className="btn-secondary btn-sm min-h-11" onClick={rehide}>
          {t(L.rehide)}
        </button>
      </div>
    </div>
  )
}

/**
 * The readout of the simulation: the section's second panel. Every number in it is made
 * up by the simulation, and the panel says so first. On a laptop the simulated sonar
 * trace and heat grid sit inside the same panel, not in a panel of their own.
 */
function Readout({ running, wide }: { running: boolean; wide: boolean }) {
  const lock = useSiteStore((s) => s.lock)
  const clutter = useSiteStore((s) => s.clutter)
  const sparsity = useSiteStore((s) => s.sparsity)
  const lights = useSiteStore((s) => s.lights)
  return (
    <div className="card card-pad space-y-4" style={{ borderColor: lock.active ? 'rgba(255,107,87,0.7)' : undefined }}>
      <p className="rb-madeup">
        <SimTag /> {t(FIELD.madeUp)}
      </p>
      {wide && <SensorMonitor className="rb-monitor" />}
      <div className="flex items-baseline justify-between gap-2">
        <span className="label">{t(L.target)}</span>
        <span className={`label ${lock.active ? '!text-[#ff8a73]' : ''}`}>
          {lock.active ? '● ' : '○ '}
          {t(lock.active ? L.locked : L.searching)}
        </span>
      </div>
      <EchoMeter running={running} />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="label">{t(L.range)}</div>
          <div className="font-mono text-2xl text-white">
            {lock.distanceM ? lock.distanceM.toFixed(1) : '--.-'}
            <span className="text-sm text-[#aab8c2]"> m</span>
          </div>
        </div>
        <div>
          <div className="label">{t(L.confidence)}</div>
          <div className={`font-mono text-2xl ${lock.active ? 'text-[#ff8a73]' : 'text-white'}`}>
            {(lock.confidence * 100).toFixed(0)}
            <span className="text-sm text-[#aab8c2]"> %</span>
          </div>
        </div>
      </div>
      <div className="label border-t border-white/10 pt-3 !font-normal leading-relaxed">
        {t(L.lights)} {t(lights ? L.on : L.off).toLowerCase()} · {t(L.debris)} {t(clutter === 'extreme' ? L.debrisHigh : L.debrisLow).toLowerCase()} · {t(L.filter)} {t(sparsity ? L.on : L.off).toLowerCase()}
      </div>
    </div>
  )
}

/**
 * The simulated field test: the sonar search from the original site, kept as what it is,
 * a simulation, and the one section built as an instrument. The real robot has no working
 * sonar, so the section opens with the SIMULATION label and the sonar claim's own stamp,
 * as plain text on the water, before any control. Then two panels and no more: the
 * controls on the left, the readout on the right, the open water between them. In Read
 * mode the scene is off: the section says so and shows no controls.
 */
export function FieldTest() {
  const live3d = useLive3d()
  const wide = useWide()
  const inView = useSiteStore((s) => s.section === 'sandbox')
  const emitPing = useSiteStore((s) => s.emitPing)
  return (
    <SectionShell id="sandbox" className={live3d ? 'max-md:-mb-[4.25rem] max-md:!pb-0' : ''}>
      <div className="pointer-events-none grid w-full gap-4 lg:grid-cols-[minmax(0,430px)_1fr_minmax(0,330px)] lg:items-center lg:gap-6">
        <div className={`rb-ground pointer-events-auto ${live3d ? 'rb-ground--top' : ''}`}>
          <div className="rb-shade">
            <SectionHead text={t(FIELD.headline)} accent={LABELS.accent.field} className="!text-3xl sm:!text-4xl lg:!text-[2.75rem]" />
            <div className="mt-5">
              <span className="sim-tag rb-sim-big">{t(FIELD.simulation)}</span>
            </div>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-[#eef3f6]">{t(FIELD.intro)}</p>
            <div className="mt-3">
              <ClaimStamp id={FIELD.claimId} />
            </div>
            {/* the design decision behind the search: a plan, with its own stamp */}
            <h3 className="mt-6 font-display text-2xl leading-tight text-[#f3ede1]">{t(FIELD.why)}</h3>
            <p className="mt-2 text-[1.0625rem] leading-relaxed text-[#eef3f6]">{t(FIELD.plan)}</p>
            <div className="mt-3">
              <ClaimStamp id={FIELD.planClaimId} />
            </div>
            {!live3d && <p className="mt-4 text-base leading-relaxed text-[#d7dde3]">{t(FIELD.readMode)}</p>}
          </div>
          {live3d && (
            <div className="mt-6">
              <Controls />
            </div>
          )}
        </div>

        {/* the open water. On a laptop it is the middle column and clicks go straight to the scene; on a phone it is a labelled patch under the controls, and a tap in it sends a ping. */}
        {live3d &&
          (wide ? (
            <div className="rb-window rb-window--open" />
          ) : (
            <button type="button" className="rb-window" onClick={() => emitPing(sceneRefs.nose.x, sceneRefs.nose.y, sceneRefs.nose.z)}>
              <span className="label">{t(FIELD.tap)}</span>
            </button>
          ))}

        {live3d && (
          <div className="rb-ground rb-ground--cards pointer-events-auto">
            <Readout running={inView} wide={wide} />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
