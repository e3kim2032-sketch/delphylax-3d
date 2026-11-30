import { BookOpen } from 'lucide-react'
import { useSiteStore } from '../store/useSiteStore'

/**
 * Read mode turns the 3D off for a fast, text-first page. The same switch as on the Robot
 * page, for any page that has a 3D stage. On a device that cannot run WebGL it stays on.
 */
export function ReadModeButton() {
  const webglOk = useSiteStore((s) => s.webglOk)
  const readMode = useSiteStore((s) => s.readMode)
  const setReadMode = useSiteStore((s) => s.setReadMode)
  const on = readMode || !webglOk
  return (
    <button
      type="button"
      onClick={() => setReadMode(!readMode)}
      disabled={!webglOk}
      aria-pressed={on}
      aria-label="Read mode"
      title={webglOk ? 'Read mode turns the 3D off for a fast, text-first page' : 'This device cannot run the 3D, so Read mode stays on'}
      className="btn-secondary btn-sm !min-h-[44px] !min-w-[44px] !px-2.5 sm:!px-3.5"
      data-active={on}
    >
      <BookOpen size={15} aria-hidden />
      <span className="hidden sm:inline">Read mode</span>
      <span className="hidden font-mono text-xs text-[#aab8c2] sm:inline">{on ? 'on' : 'off'}</span>
    </button>
  )
}
