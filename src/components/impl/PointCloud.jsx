import { useEffect, useRef } from 'react'
import { asset } from '../../data.js'

/** Real point cloud from our saved depth capture (ring, four heads, table), drawn on a canvas; drag or hover to tilt. */
export default function PointCloud({ active }) {
  const canvas = useRef(null)
  const state = useRef({ pts: null, yaw: -0.6, pitch: 0.95, tyaw: -0.6, tpitch: 0.95, auto: true })

  useEffect(() => {
    let cancel = false
    fetch(asset('data/cloud.json')).then((r) => r.json()).then((p) => { if (!cancel) state.current.pts = p })
    return () => { cancel = true }
  }, [])

  useEffect(() => {
    if (!active) return
    const cv = canvas.current, ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const draw = () => {
      const s = state.current
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = cv.clientWidth, h = cv.clientHeight
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#0b0b0c'; ctx.fillRect(0, 0, w, h)
      if (s.auto && !reduce) s.tyaw += 0.0035
      s.yaw += (s.tyaw - s.yaw) * 0.12; s.pitch += (s.tpitch - s.pitch) * 0.12
      const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch)
      const f = Math.min(w, h) * 2.3, dist = 420
      const out = []
      if (s.pts) for (const q of s.pts) {
        const x = q[0], y = q[1], z = q[2] - 45
        const x1 = cy * x - sy * y, y1 = sy * x + cy * y
        const y2 = cp * y1 - sp * z, z2 = sp * y1 + cp * z
        const d = dist + y2
        out.push([w / 2 + (f * x1) / d, h * 0.55 - (f * z2) / d, d, q[3]])
      }
      out.sort((a, b) => b[2] - a[2])
      for (const [u, v, d, l] of out) {
        const r = l === 2 ? 2.2 : 1.35
        ctx.fillStyle = l === 2 ? '#f0660a' : l === 1 ? `rgba(226,232,240,${0.55 + 0.35 * (420 / d - 0.8)})` : 'rgba(148,163,184,0.38)'
        ctx.fillRect(u - r / 2, v - r / 2, r, r)
      }
      ctx.fillStyle = '#e2e8f0'; ctx.font = '11px JetBrains Mono, monospace'
      ctx.fillText(`${s.pts ? s.pts.length : 0} pts · yaw ${((s.yaw * 180) / Math.PI % 360).toFixed(0)}° · pitch ${((s.pitch * 180) / Math.PI).toFixed(0)}°`, 12, h - 12)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [active])

  const onMove = (e) => {
    const r = canvas.current.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5
    const s = state.current; s.auto = false; s.tyaw = -0.6 + nx * 2.6; s.tpitch = 0.95 + ny * 1.1
  }
  return (
    <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-none" onPointerMove={onMove} onPointerDown={onMove}
      onPointerLeave={() => (state.current.auto = true)} aria-label="3D point cloud of the ring, screw heads and table, from the wrist camera's depth image" role="img" />
  )
}
