import ScrewDriveSide from './ScrewDrive.jsx'
import { Reveal, Wrap } from './ui.jsx'

const WHY = 'Driving a screw is easy for a person and surprisingly hard for a robot. Anyone can spot the screw, line up the drive, drop the bit in, and turn until seated without thinking. A robot has to turn camera pixels into a physical position accurately enough to put a spinning bit into a small recess. Our project tackles the full stack, from seeing the screw to driving it, on a real robot arm using classical methods.'

const PROBLEMS = [
  ['Millimeter-scale alignment', 'Engaging the 4 mm hex recess at the center of an 8 mm fastener head leaves negligible lateral tolerance. Open-loop calibration errors of 1.2 to 3.8 mm were large enough to seat the bit on the crown of the head rather than inside the socket.'],
  ['Shiny, tiny targets', 'Metal heads reflect light and give noisy depth, so detection leans on viewpoint, lighting and color combined with 3D geometry.'],
  ['Contact and thread engagement', 'A tilted or off-center bit can slip or cross-thread. The bit has to follow the screw axis down as it turns and stop at the right torque.'],
  ['Errors that stack', 'A small error in any coordinate frame can compound into a significant tool position error and cause the bit to miss the screw head, so each link has to be validated.'],
]

const APPLICATIONS = [
  ['Electronics and EV battery packs', 'Many small fasteners, where position and torque affect quality.'],
  ['Aerospace assembly', 'Repetitive fastening that needs a traceable record of each joint.'],
  ['Remanufacturing and repair', 'Parts arrive in varying positions and conditions, so fixed programs fall short.'],
  ['High-mix, low-volume', 'Vision reduces the need for a custom fixture for every part.'],
]

function Bullets({ items }) {
  return (
    <ul className="mt-4">
      {items.map(([k, v]) => (
        <li key={k} className="border-t border-ink/20 py-2.5">
          <p className="text-[0.95rem] font-semibold leading-snug">{k}</p>
          <p className="mt-0.5 text-[0.9rem] leading-snug text-ink-soft">{v}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Intro() {
  return (
    <section id="intro" className="py-24 sm:py-32">
      <Wrap>
        <Reveal className="grid gap-6 border-t border-ink pt-6 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-2">
            <p className="eyebrow">§ 01</p>
            <p className="eyebrow mt-1 opacity-70">Intro</p>
          </div>
          <div className="md:col-span-6">
            <h2 className="text-[clamp(1.95rem,3.4vw,3.1rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
              Precision comes easy to people. For a robot, every movement must be calculated.
            </h2>
            <p className="mt-5 max-w-[52ch] text-lg text-ink-soft">
              Our project was to command a robot arm to fasten a screw using full stack robotics.
            </p>
          </div>
          <figure className="md:col-span-4">
            <div className="border border-ink bg-white p-4">
              <ScrewDriveSide />
            </div>
            <figcaption className="mono mt-2">FIG. 01 · Driving a screw, side view</figcaption>
          </figure>
        </Reveal>

        <div className="mt-16 grid md:grid-cols-12">
          <Reveal className="border-t border-ink py-6 md:col-span-4 md:pl-0 md:pr-6">
            <p className="eyebrow">(a) Why this project</p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em]">Small Task, Difficult Problem</h3>
            <p className="mt-3 text-[0.95rem] text-ink-soft">{WHY}</p>
          </Reveal>
          <Reveal delay={0.04} className="border-t border-ink py-6 md:col-span-4 md:border-l md:px-6">
            <p className="eyebrow">(b) Core problems</p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em]">Four ways a screw can be missed.</h3>
            <Bullets items={PROBLEMS} />
          </Reveal>
          <Reveal delay={0.08} className="border-t border-ink py-6 md:col-span-4 md:border-l md:pl-6 md:pr-0">
            <p className="eyebrow">(c) Real-world applications</p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em]">Where we can apply it.</h3>
            <Bullets items={APPLICATIONS} />
          </Reveal>
        </div>
      </Wrap>
    </section>
  )
}
