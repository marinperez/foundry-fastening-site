import { useState } from 'react'
import VideoPlayer from '../VideoPlayer.jsx'
import { Code, Fact, Reveal } from '../ui.jsx'

const LOOPS = [
  ['Joint position', 'RO1 controller', 'Joint targets stream at 200 Hz and the arm servo loop tracks them. Without camera feedback, open-loop moves carry full calibration and kinematics error, causing initial misses of 1.2 to 3.8 mm.'],
  ['Image-based alignment', 'screw_tracker + servo', 'At 20 mm above the head the tracker measures the head and the touch-calibrated tip in the same frame (≤ 15 Hz; sub-pixel ellipse fit, then a Kalman filter on the head plane). A 10 Hz proportional controller with the target’s velocity as feed-forward moves the arm sideways, capped at 3 mm/s, until the error is under 0.3 mm for 1 s. If the error passes 1 mm for over a second on the way down, the arm goes back up and tries again: three tries, then the screw is skipped.'],
  ['Torque', 'Atlas Copco Power Focus', 'The Power Focus controller runs the tightening program (100 rpm, clockwise) and regulates torque. Matching the feed speed to the screw thread pitch avoids pushing or pulling the bit, and the feed stops as soon as the controller sends its tightening result.'],
]

/** Why measuring the tip and the head in one frame cancels the error they share. */
function Cancellation() {
  const [closed, setClosed] = useState(true)
  const [e, setE] = useState(2.4)
  const S = 8                       // px per mm, the same scale in both panels
  const ex = e * S * 0.8, ey = -e * S * 0.6
  const miss = closed ? 0.11 : e
  const mx = miss * S * 0.8, my = -miss * S * 0.6
  return (
    <div className="border border-ink bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-ink p-3">
        <div className="seg" role="group" aria-label="Controller">
          <button aria-pressed={!closed} onClick={() => setClosed(false)}>Open loop</button>
          <button aria-pressed={closed} onClick={() => setClosed(true)}>Closed loop · one frame</button>
        </div>
        <label className="flex min-w-[210px] flex-1 items-center gap-3">
          <span className="mono whitespace-nowrap">calibration error {e.toFixed(1)} mm</span>
          <input type="range" min="0" max="4" step="0.1" value={e} onChange={(ev) => setE(Number(ev.target.value))}
            className="w-full" aria-label="Shared calibration error" />
        </label>
      </div>

      <svg viewBox="0 0 760 326" className="h-auto w-full" role="img"
        aria-label="The same calibration offset shifts the measured head and the measured bit tip together, so a controller driving their difference to zero cancels it">
        <style>{`.cn-l{font:600 10px var(--font-mono);fill:#0b0b0c;letter-spacing:.07em}.cn-n{font:10px var(--font-mono);fill:#5c6472}`}</style>
        <defs>
          <marker id="cnA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#f0660a" /></marker>
        </defs>

        {/* left: one image, two marks */}
        <text x="20" y="24" className="cn-l">ONE CAMERA FRAME</text>
        <rect x="20" y="36" width="340" height="212" fill="#f6f7f9" stroke="#0b0b0c" />
        <g stroke="#94a3b8" strokeDasharray="4 3" fill="none">
          <circle cx="150" cy="166" r="30" />
          <path d="M150 166 m-11 0 h22 M150 166 m0 -11 v22" />
        </g>
        <text x="86" y="220" className="cn-n">head and tip, truly here</text>
        <circle cx={150 + ex} cy={166 + ey} r="30" fill="none" stroke="#0b0b0c" strokeWidth="2" />
        <g stroke="#0b0b0c" strokeWidth="2">
          <path d={`M${150 + ex - 11} ${166 + ey} h22`} /><path d={`M${150 + ex} ${166 + ey - 11} v22`} />
        </g>
        <circle cx={150 + ex} cy={166 + ey} r="4" fill="#f0660a" />
        {e > 0.05 && (<>
          <g stroke="#f0660a" strokeWidth="2" markerEnd="url(#cnA)">
            <line x1="150" y1="166" x2={150 + ex * 0.74} y2={166 + ey * 0.74} />
          </g>
          <text x="238" y="66" className="cn-n">both measured here</text>
          <line x1="236" y1="62" x2={158 + ex} y2={158 + ey} stroke="#94a3b8" />
        </>)}
        <text x="30" y="238" className="cn-n">head and tip move together, both off by {e.toFixed(1)} mm</text>

        {/* right: the landing, at the same mm scale */}
        <text x="400" y="24" className="cn-l">WHERE THE BIT LANDS</text>
        <rect x="400" y="36" width="340" height="212" fill="#f6f7f9" stroke="#0b0b0c" />
        <circle cx="570" cy="142" r={4.2 * S} fill="#fff" stroke="#0b0b0c" />
        <polygon points={Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 3 + Math.PI / 6
          return `${(570 + 2.03 * S * Math.cos(a)).toFixed(1)},${(142 + 2.03 * S * Math.sin(a)).toFixed(1)}`
        }).join(' ')} fill="#e2e8f0" stroke="#0b0b0c" strokeWidth="1.2" />
        <circle cx="570" cy="142" r={1 * S} fill="none" stroke="#f0660a" strokeDasharray="3 2" />
        <line x1="570" y1="142" x2={570 + mx} y2={142 + my} stroke="#f0660a" strokeWidth="1.4" />
        <circle cx={570 + mx} cy={142 + my} r="3.4" fill="#0b0b0c" />
        <g className="cn-n">
          <text x="628" y="100">8.4 mm head</text>
          <text x="628" y="118">4 mm hex drive</text>
          <text x="628" y="136" fill="#b84a00">1 mm abort limit</text>
        </g>
        <g stroke="#94a3b8"><line x1="600" y1="96" x2="624" y2="96" /><line x1="588" y1="128" x2="624" y2="114" /><line x1="578" y1="138" x2="624" y2="132" /></g>
        <text x="410" y="238" className="cn-n">{closed ? 'the bit drops into the drive, every time' : miss > 2.03 ? 'the bit misses the hex drive entirely' : 'the bit catches the edge of the drive, not its center'}</text>

        {/* the one-line reason */}
        <text x="20" y="276" className="cn-n">
          {closed ? 'closed loop:  move until  tip_measured − head_measured = 0   →   the shared offset subtracts out'
                  : 'open loop:  send the tip to head_measured in base coordinates   →   the offset is the miss'}
        </text>
        <text x="20" y="300" className="cn-l" fill="#b84a00">resulting miss {miss.toFixed(2)} mm</text>
        <text x="20" y="316" className="cn-n">{closed ? 'residual is the tracker’s own noise, not calibration' : 'grows one-for-one with the calibration error'}</text>
      </svg>

      <div className="grid grid-cols-2 border-t border-ink">
        <div className="p-3"><p className="mono opacity-70">open loop, measured</p><p className="mono tnum text-lg font-semibold">3.0 – 3.6 mm</p></div>
        <div className="border-l border-ink p-3"><p className="mono opacity-70">closed loop, measured</p><p className="mono tnum text-lg font-semibold">0.08 – 0.14 mm</p></div>
      </div>
    </div>
  )
}

export default function Control() {
  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Closing the loop in one image</h4>
          <p className="mt-3 text-ink-soft">Calibration alone put the bit 1.2–3.8 mm from the head, because the camera-to-flange transform, the bit offset and the arm’s own kinematics each contribute. Instead of trusting open-loop calibration alone, the tracker measures the bit tip and the screw head in the same image and drives the difference between them to zero.</p>
          <div className="mt-5"><Cancellation /></div>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.05}>
          <VideoPlayer src="error_tracking" ratio="111/71" title="Live error tracking"
            note="Live tracker overlay showing the detected screw head (green ring and cross), the search region (yellow circle), the bit tip target (red X), and per-frame error, confidence, and latency."
            file="screw_align · screw_tracker" />
        </Reveal>
      </div>

      <Reveal className="mt-14">
        <p className="eyebrow">Three nested loops</p>
        <div className="mt-4 grid border-t border-ink md:grid-cols-3">
          {LOOPS.map(([t, who, d], i) => (
            <div key={t} className={`border-b border-ink py-5 md:px-5 ${i ? 'md:border-l' : 'md:pl-0'} ${i === 2 ? 'md:pr-0' : ''}`}>
              <p className="mono opacity-70">{String(i + 1).padStart(2, '0')} · {who}</p>
              <h4 className="mt-2 text-xl font-semibold tracking-[-0.01em]">{t}</h4>
              <p className="mt-2 text-[0.95rem] text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Measured</h4>
          <div className="mt-3">
            <Fact k="Board corner, servo" v="1.88 → 0.06 mm in 2.2 s" />
            <Fact k="Board corner, step fallback" v="1.48 → 0.07 mm, 1 step" />
            <Fact k="Screws, live alignment (9 Dec)" v="3.0–3.6 → 0.08–0.14 mm" note="≈ 4.5 s per screw" />
            <Fact k="Final centering at 4 mm (10–11 Dec)" v="0.01–0.14 mm in 1–4 s" note="The tracker’s own reading, not an independent measurement." />
          </div>
        </Reveal>
        <Reveal className="lg:col-span-6" delay={0.05}>
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">When the driver stops turning</h4>
          <p className="mt-3 text-ink-soft">The cell subscribes to tightening results over Open Protocol (<Code>MID 0060</Code>); the arrival of <Code>MID 0061</Code> ends the feed. The tool is started with <Code>MID 0043</Code> + <Code>MID 0224</Code> and disabled with <Code>MID 0042</Code> in every exit path, with three retries. A screw counts as tightened only if a new OK result arrived before the 18 mm travel limit.</p>
          <p className="mt-3 text-ink-soft">The torque target was lowered in steps from 0.20 to 0.10 Nm because the part is not clamped and moves at higher torque.</p>
        </Reveal>
      </div>
    </div>
  )
}
