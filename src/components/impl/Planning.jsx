import Preflight from './Preflight.jsx'
import { Code, Fact, Reveal } from '../ui.jsx'

export default function Planning() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <Reveal className="lg:col-span-6">
        <h4 className="text-2xl font-semibold tracking-[-0.02em]">Everything is checked before the first move</h4>
        <p className="mt-3 text-ink-soft">MoveIt’s <Code>move_group</Code> solves inverse kinematics, seeded from the current joints and with the wrist turned as little as possible about the bit. Straight lines (descend, feed, retract) are built as IK’d waypoints along the screw axis (<Code>Axis</Code>) once, before the tool spins, so no planner call happens while the driver runs.</p>
        <p className="mt-3 text-ink-soft">Every plan is replayed through <Code>/compute_fk</Code>: the tip, driver ends, camera corners and flange must stay at least 30 mm above the part, and the tip may not sag more than 10 mm mid-move. Anything else is refused before the arm is allowed to move at all.</p>
        <div className="mt-5 grid gap-x-8 sm:grid-cols-2">
          <Fact k="Clearance" v="≥ 30 mm" />
          <Fact k="Tip sag" v="≤ 10 mm" />
          <Fact k="Home move joint limit" v="200°" />
          <Fact k="Planner calls while driving" v="none" />
        </div>
      </Reveal>
      <Reveal className="lg:col-span-6" delay={0.05}>
        <div className="border border-ink bg-white p-5 sm:p-6">
          <p className="eyebrow">Pre-run check</p>
          <Preflight />
        </div>
      </Reveal>
    </div>
  )
}
