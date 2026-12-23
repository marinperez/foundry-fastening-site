import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PointCloud from './PointCloud.jsx'
import { asset } from '../../data.js'
import { Code, Fact, Reveal, ease } from '../ui.jsx'

// From the real capture (robot_starter/rgbd_capture.npz), cropped 800 × 600 around the ring.
const RING = [400.9, 300.9]
const HEADS = [[322, 333, 1, 'S1'], [486, 265, 2, 'S3'], [434, 380, 3, 'S2'], [364, 224, 4, 'S4']] // x, y, drive order, label

const MODES = [
  ['rgb', 'RGB camera view', 'One color frame from the wrist camera, 0.26 m above the ring top.'],
  ['seg', 'Segmented screw head', 'The ring outline from depth is projected into the image; only that band is searched. Four rims are fitted and ordered for driving.'],
  ['cloud', '3D depth point cloud', 'The same moment in depth, in the world frame: table in grey, part in silver, head points in orange. Move the pointer to tilt it.'],
]

const PIPE = [
  ['Depth to points', 'Every 4th pixel of the 1920 × 1200 depth image, back-projected and moved to the world frame with the pose at the image’s timestamp.', 'pipeline.py'],
  ['Table plane', 'RANSAC for the largest near-level plane. The aluminum table is grooved, so the inlier band is 5 mm; at 3 mm it fit a tilted subset and the height came out 25 mm wrong.', 'geometry.ransac_plane'],
  ['Pick the part', 'Everything above the table is binned on a 4 mm top-down grid and split into connected objects; the largest object 70–130 mm tall is selected.', 'pipeline.run'],
  ['Top face and center', 'RANSAC again inside the object (normal within 10° of the table), then the smallest circle around the face points: center and ~44–46 mm radius.', 'screw_detector'],
  ['Heads in color', 'The ring band is projected into the color image. Candidate circles inside it get a sub-pixel rim fit using only edges that darken outward; the four that form the bolt square are kept.', 'head_rim · ring_guided_live'],
  ['Fallback for light parts', 'On a light grey plate the rim tests failed. A top-hat bright-spot search near the ring, constrained to the 30 mm bolt square, finds the same heads within 0.03–0.11 mm.', 'bright_heads.py'],
  ['Head in 3D', 'The camera ray through each head center is cut with a plane above the face. For any part shape, two views 40 mm apart triangulate each head and measure its height (rays meet within 0.00–0.12 mm).', 'tighten_anything/heads.py'],
  ['Order and identity', 'Cross order (a, a+2, a+1, a+3) so the part seats evenly; labels are locked by world position so they do not swap while the arm moves.', 'screw_order · screw_labels'],
]

function Clouds() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 w-full opacity-70" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMin slice">
      <g className="drift" fill="#e2e8f0"><path d="M120 120c0-30 26-52 56-48 10-28 52-34 70-10 30-12 62 10 58 40 22 4 30 30 14 42H140c-16-4-24-14-20-24z" /></g>
      <g className="drift-slow" fill="#eef2f6"><path d="M760 90c0-24 22-42 46-38 10-24 44-28 58-8 26-10 52 8 48 34 18 4 24 24 10 34H780c-14-4-22-12-20-22z" /></g>
      <g className="drift" fill="#e2e8f0" opacity="0.7"><path d="M480 170c0-18 16-30 34-28 6-16 30-20 42-6 18-6 36 6 34 24 12 2 16 16 6 22H494c-10-2-16-8-14-12z" /></g>
    </svg>
  )
}

function Frustum() {
  return (
    <svg viewBox="0 0 360 300" className="w-full" role="img" aria-label="Camera frustum schematic: wrist camera 12 cm behind the bit, looking down at the ring">
      <rect x="120" y="18" width="120" height="30" fill="#0b0b0c" />
      <circle cx="152" cy="33" r="8" fill="#e2e8f0" /><circle cx="208" cy="33" r="8" fill="#e2e8f0" />
      <text x="246" y="30" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>ZED X Mini</text>
      <text x="246" y="43" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>on the flange</text>
      <path d="M180 48 L30 250 M180 48 L330 250" stroke="#0b0b0c" strokeDasharray="4 3" fill="none" />
      <path d="M30 250 L330 250" stroke="#0b0b0c" />
      <rect x="128" y="218" width="104" height="32" fill="url(#ringMetal)" stroke="#0b0b0c" />
      <defs><linearGradient id="ringMetal" x1="0" x2="1"><stop offset="0" stopColor="#94a3b8" /><stop offset="0.5" stopColor="#f1f5f9" /><stop offset="1" stopColor="#94a3b8" /></linearGradient></defs>
      {[146, 170, 190, 214].map((x) => <rect key={x} x={x - 4} y="211" width="8" height="7" fill="#f0660a" />)}
      <line x1="96" y1="48" x2="96" y2="150" stroke="#0b0b0c" strokeWidth="5" />
      <text x="42" y="100" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>bit</text>
      <path d="M100 150 h80" stroke="#f0660a" /><text x="104" y="144" fontSize="10" fill="#b84a00" style={{ fontFamily: 'var(--font-mono)' }}>~12 cm offset</text>
      <text x="18" y="276" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>stereo camera baseline: no depth closer than 12 cm</text>
      <text x="18" y="290" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>1 Hz cloud too coarse → full-res depth</text>
    </svg>
  )
}

function Viewer() {
  const [mode, setMode] = useState('seg')
  const m = MODES.find((x) => x[0] === mode)
  return (
    <div className="border border-ink bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink p-3">
        <div className="seg" role="group" aria-label="View">
          {MODES.map(([k, label], i) => <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)}><span className="opacity-60">{i + 1}</span> {label}</button>)}
        </div>
        <p className="mono opacity-70">capture · 1920 × 1200 · crop 800 × 600</p>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden bg-ink">
        <AnimatePresence initial={false}>
          {mode !== 'cloud' && (
            <motion.svg key="img" viewBox="0 0 800 600" className="absolute inset-0 h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
              <defs><clipPath id="ringClip"><circle cx={RING[0]} cy={RING[1]} r="126" /></clipPath></defs>
              <image href={asset('img/rgb.jpg')} width="800" height="600" style={{ filter: mode === 'seg' ? 'grayscale(1) brightness(0.42)' : 'none', transition: 'filter 350ms' }} />
              <g style={{ opacity: mode === 'seg' ? 1 : 0, transition: 'opacity 350ms' }}>
                <image href={asset('img/rgb.jpg')} width="800" height="600" clipPath="url(#ringClip)" />
                <circle cx={RING[0]} cy={RING[1]} r="126" fill="none" stroke="#e2e8f0" strokeWidth="1.5" />
                <circle cx={RING[0]} cy={RING[1]} r="92" fill="none" stroke="#f0660a" strokeOpacity="0.4" strokeWidth="60" />
                <circle cx={RING[0]} cy={RING[1]} r="50" fill="none" stroke="#e2e8f0" strokeDasharray="4 4" />
                <path d={`M${HEADS[0][0]} ${HEADS[0][1]} L${HEADS[1][0]} ${HEADS[1][1]} L${HEADS[2][0]} ${HEADS[2][1]} L${HEADS[3][0]} ${HEADS[3][1]}`} fill="none" stroke="#fff" strokeDasharray="3 4" />
                {HEADS.map(([x, y, n, l]) => (
                  <g key={l}>
                    <circle cx={x} cy={y} r="15" fill="none" stroke="#f0660a" strokeWidth="3" />
                    <line x1={x - 22} x2={x + 22} y1={y} y2={y} stroke="#f0660a" /><line y1={y - 22} y2={y + 22} x1={x} x2={x} stroke="#f0660a" />
                    <text x={x + 20} y={y - 18} fill="#fff" fontSize="15" style={{ fontFamily: 'var(--font-mono)' }}>{l} · #{n}</text>
                  </g>
                ))}
                <text x="16" y="584" fill="#e2e8f0" fontSize="13" style={{ fontFamily: 'var(--font-mono)' }}>orange band = search annulus · #n = drive order (cross)</text>
              </g>
            </motion.svg>
          )}
        </AnimatePresence>
        {mode === 'cloud' && <PointCloud active />}
      </div>
      <p className="border-t border-ink p-3 text-[0.95rem] text-ink-soft"><span className="mono mr-2 text-ink">{m[1]}</span>{m[2]}</p>
    </div>
  )
}

export default function Vision() {
  return (
    <div className="relative">
      <Clouds />
      <div className="relative grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-8"><Viewer /></Reveal>
        <Reveal className="lg:col-span-4" delay={0.05}>
          <Frustum />
          <div className="mt-4">
            <Fact k="Library" v="OpenCV 5.1 + NumPy" note="No learned model, no SciPy (broken on the shared Jetson), no cv_bridge." />
            <Fact k="Head size" v="8.4 mm visible" note="≈ 12–15 px from hover; too small to see from home." />
            <Fact k="Tracker" v="≤ 15 Hz" note="Sub-pixel ellipse fit per frame (head_detect.py), then a constant-velocity Kalman filter on the head-top plane (track.py, PlaneTrack) that gates outliers and re-locks if the part is nudged." />
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-14">
        <p className="eyebrow">Pipeline · part to screw pose</p>
        <p className="mt-2 max-w-[74ch] text-ink-soft">This is the <Code>screw_cell</Code> vision pipeline for our cylindrical aluminum part: first, <Code>screw_perception/pipeline.py</Code> segments the work cell in depth to find the part and its top face; then <Code>ring_guided_live.py</Code> searches inside that projected ring boundary in the color image and <Code>head_rim.py</Code> fits the dark circular rim of each screw head. When overhead glare or light-colored surfaces wash out those dark rims, <Code>bright_heads.py</Code> takes over as a fallback, locating the bright metallic reflections on top of the screw heads and fitting them to the known bolt pattern. Parts of other shapes go through <Code>tighten_anything</Code> instead. It shares the calibration and driving code but finds the part and its screws differently: <Code>top_face.py</Code> traces an outline of any shape from depth, and <Code>heads.py</Code> confirms each head across two camera views rather than fitting a known bolt pattern.</p>
        <ol className="mt-4 border-t border-ink">
          {PIPE.map(([t, d, f], i) => (
            <li key={t} className="grid gap-2 border-b border-ink/20 py-4 md:grid-cols-12 md:gap-6">
              <span className="mono md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="font-semibold md:col-span-3">{t}</span>
              <span className="text-[0.95rem] text-ink-soft md:col-span-6">{d}</span>
              <span className="min-w-0 md:col-span-2 md:text-right"><Code><span className="[overflow-wrap:anywhere]">{f}</span></Code></span>
            </li>
          ))}
        </ol>
      </Reveal>

    </div>
  )
}
