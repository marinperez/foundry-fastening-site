import { useEffect, useState } from 'react'
import Calibration from './impl/Calibration.jsx'
import Vision from './impl/Vision.jsx'
import Planning from './impl/Planning.jsx'
import Movement from './impl/Movement.jsx'
import Control from './impl/Control.jsx'
import StateCheck from './impl/StateCheck.jsx'
import { Reveal, SectionHead, Wrap } from './ui.jsx'

const STAGES = [
  ['setup', '01', 'Setup & Calibration', 'Make the camera, the bit, and the arm agree on coordinates in 3D space.', Calibration],
  ['vision', '02', 'Vision', 'From a depth image to a screw pose the arm can be sent to.', Vision],
  ['planning', '03', 'Planning', 'Solve and check every move of a run before the arm is allowed to move.', Planning],
  ['movement', '04', 'Movement', 'Approach, bit engagement, and the −z torque drive, screw after screw.', Movement],
  ['control', '05', 'Control', 'Measure the bit tip and screw head in the same frame.', Control],
  ['state', '06', 'Screw State Classification', 'Check whether each screw is seated or proud.', StateCheck],
]

export default function Implementation() {
  const [active, setActive] = useState('setup')
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.dataset.stage)), { rootMargin: '-40% 0px -55% 0px' })
    document.querySelectorAll('[data-stage]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <section id="implementation" className="bg-white py-24 sm:py-32">
      <Wrap>
        <SectionHead index="03" label="Implementation" title="6 Stages to Driving a Screw"
          lead="Everything below runs on the robot as ROS 2 packages: tf_listener, charuco_servo, screw_perception, screw_align, screw_tightening and tighten_anything." />
        <nav aria-label="Implementation stages" className="sticky top-14 z-30 mt-12 -mx-5 grid grid-cols-3 border-y border-ink bg-white/95 backdrop-blur sm:mx-0 lg:grid-cols-6">
          {STAGES.map(([id, n, t]) => (
            <a key={id} href={`#stage-${id}`}
              className={`border-l border-ink px-2 py-2 transition-colors duration-200 first:border-l-0 sm:px-3 lg:first:border-l-0 ${active === id ? 'bg-orange' : 'hover:bg-silver'}`}>
              <span className="mono block">{n}</span>
              <span className="block truncate text-[0.78rem] font-medium sm:text-[0.84rem]">{t}</span>
            </a>
          ))}
        </nav>
      </Wrap>
      {STAGES.map(([id, n, title, lead, Body]) => (
        <div key={id} id={`stage-${id}`} data-stage={id} data-anchor className="pt-20">
          <Wrap>
            <Reveal className="mb-10 grid items-end gap-4 border-b border-ink pb-5 md:grid-cols-12">
              <p className="text-[clamp(4rem,10vw,8.5rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-orange md:col-span-3" style={{ fontFamily: 'var(--font-mono)' }}>{n}</p>
              <div className="md:col-span-9">
                <h3 className="text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight tracking-[-0.03em]">{title}</h3>
                <p className="mt-2 max-w-[62ch] text-lg text-ink-soft">{lead}</p>
              </div>
            </Reveal>
            <Body />
          </Wrap>
        </div>
      ))}
    </section>
  )
}
