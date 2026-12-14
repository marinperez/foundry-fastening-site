/** The frame tree, drawn top-down: what publishes each transform and what measured it. */
const OURS = '#f0660a'
const MONO = 'var(--font-mono)'

function Node({ x, y, w, label, sub, tone = 'white' }) {
  const h = sub ? 44 : 32
  const fill = tone === 'ink' ? '#0b0b0c' : tone === 'silver' ? '#e2e8f0' : tone === 'ours' ? '#fff5ee' : '#ffffff'
  const stroke = tone === 'ours' ? OURS : '#0b0b0c'
  const text = tone === 'ink' ? '#ffffff' : '#0b0b0c'
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2}
        fill={fill} stroke={stroke} strokeWidth={tone === 'ours' ? 2 : 1.2} />
      <text x={x} y={sub ? y - 2 : y + 4} textAnchor="middle" fill={text}
        style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600 }}>{label}</text>
      {sub && <text x={x} y={y + 14} textAnchor="middle" fill={tone === 'ink' ? '#cbd5e1' : '#5c6472'}
        style={{ fontFamily: MONO, fontSize: 9.5 }}>{sub}</text>}
    </g>
  )
}

/** lx nudges the label clear of the dashed column divider. */
function Edge({ x1, y1, x2, y2, label, accent, lx = 10 }) {
  const my = (y1 + y2) / 2
  const d = x1 === x2 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`
  return (
    <g>
      <path d={d} fill="none" stroke={accent ? OURS : '#94a3b8'} strokeWidth={accent ? 1.8 : 1.3}
        markerEnd={accent ? 'url(#tfA)' : 'url(#tfG)'} />
      {label && (
        <text x={(x1 + x2) / 2 + lx} y={my + 3} textAnchor={lx < 0 ? 'end' : 'start'}
          fill={accent ? '#b84a00' : '#5c6472'} style={{ fontFamily: MONO, fontSize: 9.5 }}>{label}</text>
      )}
    </g>
  )
}

export default function TfTree() {
  //  rows:        world 36 | 170 | 288 | 392 | 474
  const R1 = 36, R2 = 170, R3 = 288, R4 = 392, R5 = 474
  return (
    <svg viewBox="0 0 980 536" className="h-auto w-full" role="img"
      aria-label="Frame tree: world splits into the controller pose, which carries the camera and the bit, and the URDF chain through the arm to tool0">
      <defs>
        <marker id="tfG" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#94a3b8" /></marker>
        <marker id="tfA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={OURS} /></marker>
      </defs>

      {/* column headings, on the top row so they clear every node and edge label */}
      <text x="18" y={R1 + 4} style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '.09em' }} fill="#b84a00">WHAT WE PUBLISH</text>
      <text x="962" y={R1 + 4} textAnchor="end" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '.09em' }} fill="#5c6472">URDF · MOVEIT ONLY</text>

      {/* edges, drawn first so the bubbles sit on top */}
      <Edge x1={470} y1={R1 + 16} x2={280} y2={R2 - 22} label="200 Hz" accent lx={-30} />
      <Edge x1={470} y1={R1 + 16} x2={790} y2={R2 - 22} label="joint states, 19 Hz" lx={34} />
      <Edge x1={196} y1={R2 + 22} x2={150} y2={R3 - 22} label="hand-eye" accent />
      <Edge x1={372} y1={R2 + 22} x2={430} y2={R3 - 22} label="touch cal." accent />
      <Edge x1={150} y1={R3 + 22} x2={150} y2={R4 - 16} label="ZED driver" />
      <Edge x1={150} y1={R4 + 16} x2={150} y2={R5 - 16} label="solvePnP" />
      <Edge x1={790} y1={R2 + 22} x2={790} y2={R3 - 22} />
      <Edge x1={790} y1={R3 + 22} x2={790} y2={R4 - 22} />

      <Node x={470} y={R1} w={124} label="world" tone="ink" />
      <Node x={280} y={R2} w={234} label="tool0_ctrl" sub="pose the controller reports" tone="ours" />
      <Node x={790} y={R2} w={208} label="base_link" sub="robot model root" tone="silver" />

      <Node x={150} y={R3} w={224} label="camera_1_camera_link" sub="1.76 mm · 0.18° RMS" tone="ours" />
      <Node x={430} y={R3} w={208} label="screwdriver_frame" sub="bit tip · σ 0.005 mm" tone="ours" />
      <Node x={790} y={R3} w={218} label="shoulder → wrist_3" sub="six joints" tone="silver" />

      <Node x={150} y={R4} w={246} label="left_camera_frame_optical" />
      <Node x={790} y={R4} w={214} label="tool0" sub="4–5 mm from tool0_ctrl" tone="silver" />

      <Node x={150} y={R5} w={178} label="charuco_board" />

      {/* the point of the diagram, clear of the divider and of every bubble */}
      <g transform="translate(666 440)">
        <rect x="0" y="0" width="252" height="66" rx="6" fill="#fff5ee" stroke={OURS} strokeWidth="1.2" />
        <text x="14" y="22" style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.08em' }} fill="#b84a00">WHY IT MATTERS</text>
        <text x="14" y="40" style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5 }} fill="#0b0b0c">The URDF wrist is rotated 90° and drifts,</text>
        <text x="14" y="55" style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5 }} fill="#0b0b0c">so the tools hang off tool0_ctrl.</text>
      </g>
    </svg>
  )
}
