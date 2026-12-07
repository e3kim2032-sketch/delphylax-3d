import { useEffect, useRef } from 'react'
import { drawWorld, type Scene } from './drawWorld'
import { useWidth } from './useWidth'

/** The top-down view. The canvas is redrawn whenever the scene or its size changes. */
export function WorldCanvas({ scene }: { scene: Scene }) {
  const [wrapRef, width] = useWidth<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const aspect = scene.world.height / scene.world.width
  const height = Math.round(Math.min(width * aspect, 620))

  useEffect(() => {
    const c = canvasRef.current
    if (!c || width === 0) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (c.width !== Math.round(width * dpr) || c.height !== Math.round(height * dpr)) {
      c.width = Math.round(width * dpr)
      c.height = Math.round(height * dpr)
    }
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawWorld(ctx, width, height, scene)
  }, [scene, width, height])

  return (
    <div ref={wrapRef} className="sim-canvas">
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px` }}
        role="img"
        aria-label="Top-down view of the simulated flooded street: the boat, its path, obstacles, heat sources and LiDAR beams"
      />
    </div>
  )
}
