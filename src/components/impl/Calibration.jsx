import { useState } from 'react'
import board from '../../charuco.json'
import Rulers from './Rulers.jsx'
import TfTree from './TfTree.jsx'
import CellPhoto from './CellPhoto.jsx'
import { Code, Fact, Reveal } from '../ui.jsx'

const S = board.square, W = board.cols * S, H = board.rows * S
const corners = []
for (let r = 1; r < board.rows; r++) for (let c = 1; c < board.cols; c++) corners.push({ id: (r - 1) * (board.cols - 1) + (c - 1), X: c * S, Y: r * S })

// 9 Dec camera tap test, from docs/calibration_results.md (first move vs after one camera correction)
const TAPS = [
  ['A', 'C5', 0, 2.85, 0.07], ['A', 'C5', 90, 1.69, 0.04], ['A', 'C1', 90, 1.41, 0.01], ['A', 'C3', 0, 2.54, 0.03],
  ['B', 'C5', 0, 2.49, 0.06], ['B', 'C5', 90, 1.81, 0.08], ['B', 'C1', 90, 1.16, 0.05], ['B', 'C3', 0, 3.12, 0.03],
  ['B', 'C4', 0, 3.77, 0.07], ['B', 'C1', 0, 1.65, 0.09], ['B', 'C1', 90, 2.14, 0.02], ['B', 'C2', 90, 1.53, 0.05],
]

function Board() {
  const [frame, setFrame] = useState('ours')
  const [hover, setHover] = useState(null)
  const [pick, setPick] = useState(corners[9])
  const toFrame = (X, Y) => (frame === 'cv' ? [X, Y, 0] : [X - W / 2, -(Y - H / 2), 0])
  const p = toFrame(pick.X, pick.Y)
  const m = hover != null ? board.markers.find((k) => k.id === hover) : null
  const o = frame === 'cv' ? { x: 0, y: 0, dx: 1, dy: 1 } : { x: W / 2, y: H / 2, dx: 1, dy: -1 }
  const ax = 34
  return (
    <div className="grid gap-px border border-ink bg-ink lg:grid-cols-12">
      <div className="bg-paper p-4 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="mono">ChArUco 5 × 7 · DICT_6X6_250 · IDs 0–16</p>
          <div className="seg" role="group" aria-label="Coordinate frame">
            <button aria-pressed={frame === 'ours'} onClick={() => setFrame('ours')}>charuco_board</button>
            <button aria-pressed={frame === 'cv'} onClick={() => setFrame('cv')}>OpenCV board</button>
          </div>
        </div>
        <svg viewBox={`-30 -30 ${W + 60} ${H + 60}`} className="mx-auto mt-4 block w-full max-w-[420px]" role="img" aria-label="Interactive ChArUco board">
          <rect x="-6" y="-6" width={W + 12} height={H + 12} fill="#fff" stroke="#0b0b0c" strokeWidth="0.6" />
          {Array.from({ length: board.rows }).map((_, r) => Array.from({ length: board.cols }).map((_, c) => ((r + c) % 2 === 0 ? <rect key={`${r}-${c}`} x={c * S} y={r * S} width={S} height={S} fill="#0b0b0c" /> : null)))}
          {board.markers.map((k) => {
            const cell = board.marker / 8
            return (
              <g key={k.id} onMouseEnter={() => setHover(k.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k.id)} tabIndex={0} style={{ cursor: 'crosshair' }}>
                <rect x={k.x} y={k.y} width={board.marker} height={board.marker} fill="#0b0b0c" />
                {k.bits.map((row, i) => row.map((b, j) => (b ? <rect key={`${i}${j}`} x={k.x + (j + 1) * cell} y={k.y + (i + 1) * cell} width={cell + 0.05} height={cell + 0.05} fill="#fff" /> : null)))}
                {hover === k.id && <rect x={k.x - 2} y={k.y - 2} width={board.marker + 4} height={board.marker + 4} fill="none" stroke="#f0660a" strokeWidth="2" />}
              </g>
            )
          })}
          {corners.map((c) => (
            <circle key={c.id} cx={c.X} cy={c.Y} r={pick.id === c.id ? 4.2 : 2.6} fill={pick.id === c.id ? '#f0660a' : '#fff'} stroke="#f0660a" strokeWidth="1.2"
              style={{ cursor: 'pointer', transition: 'r 200ms' }} onClick={() => setPick(c)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setPick(c)}>
              <title>{`corner ${c.id}`}</title>
            </circle>
          ))}
          {/* frame axes */}
          <g style={{ transition: 'transform 350ms' }} transform={`translate(${o.x} ${o.y})`}>
            <line x1="0" y1="0" x2={ax} y2="0" stroke="#f0660a" strokeWidth="3" />
            <line x1="0" y1="0" x2="0" y2={ax * o.dy} stroke="#f0660a" strokeWidth="3" strokeDasharray="5 3" />
            <circle r="5" fill="#fff" stroke="#0b0b0c" strokeWidth="1.4" />
            {frame === 'ours' ? <circle r="1.8" fill="#0b0b0c" /> : <path d="M-3 -3 L3 3 M3 -3 L-3 3" stroke="#0b0b0c" strokeWidth="1.3" />}
            <text x={ax + 3} y="4" fontSize="9" fontWeight="700" fill="#f0660a" style={{ fontFamily: 'var(--font-mono)' }}>x</text>
            <text x="5" y={ax * o.dy + (o.dy > 0 ? 9 : -3)} fontSize="9" fontWeight="700" fill="#f0660a" style={{ fontFamily: 'var(--font-mono)' }}>y</text>
          </g>
        </svg>
      </div>
      <div className="flex flex-col bg-white p-4 sm:p-6 lg:col-span-5">
        <p className="eyebrow">Readout</p>
        <div className="mt-3">
          <Fact k="Frame" v={frame === 'ours' ? 'charuco_board' : 'OpenCV'} note={frame === 'ours' ? 'Origin at the grid center, z out of the board, x along the 5-square side.' : 'Origin at a grid corner, z into the board.'} />
          <Fact k={`Corner ${pick.id} (click a dot)`} v={`${p[0].toFixed(2)}, ${p[1].toFixed(2)} mm`} />
          <Fact k="Marker (hover)" v={m ? `ID ${m.id}` : '—'} note={m ? `top-left at ${m.x.toFixed(2)}, ${m.y.toFixed(2)} mm from the board corner` : 'Hover a marker to read its ID.'} />
          <Fact k="Square / marker" v="35.56 / 21.336 mm" />
          <Fact k="Board" v="Standard Bots 437-00020-A" />
        </div>
        <p className="mt-auto pt-4 text-sm text-ink-soft">Dictionary matters: searching 5×5 found 0 markers. The board is <Code>DICT_6X6_250</Code>.</p>
      </div>
    </div>
  )
}

function TapChart() {
  const X = (v) => 40 + (v / 4) * 520
  return (
    <figure className="border border-ink bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow">Tap test · 12 taps · 9 Dec</p>
        <p className="mono"><span className="inline-block h-2 w-2 bg-silver-3" /> first move &nbsp; <span className="inline-block h-2 w-2 bg-orange" /> after camera correction</p>
      </div>
      <svg viewBox="0 0 600 300" className="mt-3 w-full" role="img" aria-label="Lateral miss for 12 taps: first move 1.2 to 3.8 mm, after camera correction 0.09 mm or less">
        {[0, 1, 2, 3, 4].map((v) => (<g key={v}><line x1={X(v)} x2={X(v)} y1="8" y2="272" stroke="#0b0b0c" strokeOpacity={v ? 0.12 : 0.6} /><text x={X(v)} y="290" textAnchor="middle" fontSize="11" style={{ fontFamily: 'var(--font-mono)' }}>{v} mm</text></g>))}
        <line x1={X(2)} x2={X(2)} y1="8" y2="272" stroke="#0b0b0c" strokeDasharray="4 3" />
        <text x={X(2) + 4} y="18" fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>target 2 mm</text>
        {TAPS.map(([spot, c, wr, a, b], i) => {
          const y = 30 + i * 20
          return (
            <g key={i}>
              <text x="0" y={y + 4} fontSize="10" style={{ fontFamily: 'var(--font-mono)' }}>{spot}{c}·{wr}</text>
              <line x1={X(b)} x2={X(a)} y1={y} y2={y} stroke="#94a3b8" />
              <circle cx={X(a)} cy={y} r="4.5" fill="#94a3b8" />
              <circle cx={X(b)} cy={y} r="4.5" fill="#f0660a" stroke="#0b0b0c" strokeWidth="0.8" />
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-2 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
        <span>First move: <b className="mono text-ink">RMS 2.45 mm</b>, max 3.77 mm. Fails the 2 mm target.</span>
        <span>After one camera correction: <b className="mono text-ink">RMS 0.055 mm</b>, max 0.09 mm.</span>
      </figcaption>
    </figure>
  )
}

export default function Calibration() {
  return (
    <Rulers>
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Hardware on the cell</h4>
          <div className="mt-3">
            <Fact k="Arm" v="Standard Bots RO1" note="Six joints, streamed at 200 Hz through its external-control API." />
            <Fact k="Camera" v="ZED X Mini" note="On the flange next to the bit; 1920 × 1200 color and depth." />
            <Fact k="Screwdriver" v="Atlas Copco + Power Focus" note="Open Protocol over TCP; program: 100 rpm, clockwise, torque target set on the controller." />
            <Fact k="Bit" v="hex · 4.06 mm A/F" note="93 mm long, held in a printed mount that can slide." />
            <Fact k="Computer" v="NVIDIA Jetson" note="ROS 2, MoveIt 2, Foxglove for visualization." />
            <Fact k="Parts" v="ring · printed tops" note="Ring with four M4 × 12 screws; flat printed tops of other shapes." />
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.05}><CellPhoto /></Reveal>
      </div>

      <Reveal className="mt-14 grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Three transforms decide where the bit lands</h4>
          <p className="mt-3 text-ink-soft">Every frame below is physically calibrated from sensor data. Both the camera and the screwdriver tip are referenced directly to <Code>tool0_ctrl</Code>, the flange pose reported by the robot controller, because the URDF model’s <Code>wrist_3_link</Code> axes are rotated 90°, and its <Code>tool0</Code> frame drifts 4–5 mm from reality depending on the arm’s joint configuration.</p>
        </div>
        <div className="grid gap-x-8 sm:grid-cols-2 lg:col-span-5">
          <Fact k="Hand-eye samples" v="11 of 19" />
          <Fact k="Hand-eye RMS" v="1.76 mm · 0.18°" />
          <Fact k="Camera from flange" v="−122, −49, 28 mm" />
          <Fact k="Bit tip from flange" v="−71.5, −1.0, 147.4 mm" />
        </div>
      </Reveal>

      <Reveal className="mt-12">
        <div className="border border-ink bg-white p-4 sm:p-7">
          <p className="eyebrow mb-4">Transform tree</p>
          <TfTree />
        </div>
      </Reveal>

      <Reveal className="mt-14"><Board /></Reveal>

      <Reveal className="mt-6 grid gap-x-10 gap-y-6 border-t border-ink pt-6 md:grid-cols-3">
        <div>
          <p className="eyebrow">Why it was used</p>
          <p className="mt-2 text-[0.95rem] text-ink-soft">Capturing multiple angled views of the ChArUco board (5 × 7, <Code>DICT_6X6_250</Code>, IDs 0 to 16, Standard Bots 437-00020-A) solves the 3D hand-eye transform between the ZED X Mini camera and the robot flange, so visual detections align with the robot frame.</p>
        </div>
        <div>
          <p className="eyebrow">Points (corners)</p>
          <p className="mt-2 text-[0.95rem] text-ink-soft">Each dot marks a known corner on the board with exact physical coordinates (such as corner 7 at 53.34, 53.34 mm), giving accurate 2D-to-3D correspondences even when the board is tilted or partly in shadow.</p>
        </div>
        <div>
          <p className="eyebrow">Axes (x, y, z)</p>
          <p className="mt-2 text-[0.95rem] text-ink-soft">The coordinate axes anchor the board’s 3D frame at the grid center (z out of the board, x along the 5-square side) so the calibration solver recovers full 3D pose rather than flat image coordinates.</p>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">The wrist camera is the ruler</h4>
          <p className="mt-3 text-ink-soft">The bit is bolted next to the camera, so its end always sits at the same pixel. We touched the tip to paper on the board (height exactly 0) and intersected that pixel’s line of sight with the board plane. That fixes the tip as a 3D point in the camera frame. From then on, any image that shows the board measures the tip’s real position, with no hand-eye or arm kinematics involved.</p>
          <div className="mt-4">
            <Fact k="Bit-end pixel" v="(1255, 903)" />
            <Fact k="Tip in camera frame" v="50.28, 50.51, 117.53 mm" note="σ = 0.005, 0.005, 0.011 mm over 20 frames" />
            <Fact k="Re-check (--pixel-check)" v="6.4 px → redo" note="The bit had slid in its holder; the touch was redone and the tip moved 0.85 mm." />
          </div>
        </Reveal>
        <Reveal className="lg:col-span-7" delay={0.05}><TapChart /></Reveal>
      </div>
    </Rulers>
  )
}
