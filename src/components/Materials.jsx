import { REPO, REPO_IS_PUBLIC, blob, tree } from '../data.js'
import { Reveal, SectionHead, Wrap } from './ui.jsx'

const GROUPS = [
  ['a', 'Code, URDFs and launch files', [
    ['screw_tightening', 'the full cell: screw_cell', tree('ros_workspace/src/screw_tightening')],
    ['tighten_anything', 'any part shape: screw_anything', tree('ros_workspace/src/tighten_anything')],
    ['screw_perception', 'part, heads, order, seating check', tree('ros_workspace/src/screw_perception')],
    ['screw_align', 'live tracker and alignment servo', tree('ros_workspace/src/screw_align')],
    ['charuco_servo', 'calibration, tap test, tip checks', tree('ros_workspace/src/charuco_servo')],
    ['tf_listener', 'tool0_ctrl and static tool frames', tree('ros_workspace/src/tf_listener')],
    ['ro1_core.urdf', 'arm model used by MoveIt', blob('ros_workspace/src/standard_bots_description/urdf/ro1_core.urdf'), 'vendor file'],
    ['sbot.srdf', 'MoveIt semantic description', blob('ros_workspace/src/ro1_moveit_config/config/sbot.srdf'), 'from the vendor model'],
    ['screw_cell.launch.py', 'cameras, MoveIt, TF, tracker, Foxglove', blob('ros_workspace/src/screw_tightening/launch/screw_cell.launch.py')],
    ['screw_anything.launch.py', 'same stack for any part', blob('ros_workspace/src/tighten_anything/launch/screw_anything.launch.py')],
    ['charuco_servo.launch.py', 'calibration stack', blob('ros_workspace/src/charuco_servo/launch/charuco_servo.launch.py')],
    ['move_group.launch.py', 'MoveIt for the RO1', blob('ros_workspace/src/ro1_moveit_config/launch/move_group.launch.py'), 'from the vendor model'],
  ]],
  ['b', 'CAD models', [
    ['Camera + screwdriver mount', 'atlas_camera_assembly_no_force_sensor.stl', null, 'not in the repo'],
    ['Printed part tops', 'square, round and five-sided test tops', null, 'not in the repo'],
    ['RO1 link meshes', 'the arm’s own geometry, used by the URDF', tree('ros_workspace/src/standard_bots_description/meshes/sbot/ro1'), 'vendor file'],
  ]],
  ['c', 'Component datasheets', [
    ['Standard Bots RO1', 'specifications', 'https://www.standardbots.com/ro1'],
    ['RO1 user manual', 'Standard Bots help center', 'https://help.standardbots.com/'],
    ['ZED X Mini', 'Stereolabs product page and datasheet', 'https://www.stereolabs.com/en-ca/store/products/zed-x-mini-stereo-camera'],
    ['Power Focus 6000', 'Atlas Copco pocket guide (confirm our model)', 'https://atlascopco.com/content/dam/atlas-copco/local-countries/united-states/documents/Pocket_Guide_-_Power_Focus_6000_2.3.pdf'],
  ]],
  ['d', 'More videos, images and data', [
    ['calibration_results.md', 'transforms, method, all 12 taps', blob('ros_workspace/docs/calibration_results.md')],
    ['tcp_tap_results.csv', 'raw tap-test log', blob('docs/tcp_tap_results.csv')],
    ['screw_align_log.csv', 'alignment loop log', blob('docs/screw_align_log.csv')],
    ['TF tree (PDF)', 'view_frames, 9 Dec', blob('ros_workspace/docs/frames_2026-12-09_04.15.25.pdf')],
    ['screw_order_demo/', 'detection and drive-order images, video', tree('screw_order_demo')],
  ]],
]

export default function Materials() {
  return (
    <section id="materials" className="bg-white py-24 sm:py-32">
      <Wrap>
        <SectionHead index="07" label="Additional Materials" title="Code, CAD, datasheets and data"
          lead="Our six ROS 2 packages are public. The robot description, the MoveIt config generated from it and the course starter kit belong to the vendor and the course, so those rows are listed for reference without a link." />
        <div className="mt-14 grid gap-x-10 lg:grid-cols-2">
          {GROUPS.map(([k, title, rows]) => (
            <Reveal key={k} className="mb-12">
              <p className="eyebrow">({k}) {title}</p>
              <ul className="mt-3 border-t border-ink">
                {rows.map(([name, note, href, why]) => (
                  <li key={name} className="border-b border-ink/20">
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" className="group grid grid-cols-[1fr_auto] gap-3 py-2.5 transition-colors duration-200 hover:bg-orange/15">
                        <span><span className="mono font-semibold">{name}</span><span className="block text-sm text-ink-soft">{note}</span></span>
                        <span aria-hidden="true" className="self-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                      </a>
                    ) : (
                      <div className="grid grid-cols-[1fr_auto] gap-3 py-2.5 opacity-70"><span><span className="mono font-semibold">{name}</span><span className="block text-sm">{note}</span></span><span className="mono self-center whitespace-nowrap opacity-80">{why || 'not published'}</span></div>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Reveal className="grid gap-6 border border-ink p-5 sm:p-8 md:grid-cols-12">
          <p className="eyebrow md:col-span-3">(e) GitHub repository</p>
          <div className="md:col-span-9">
            <a href={REPO} target="_blank" rel="noreferrer" className="mono link-u text-lg font-semibold">{REPO.replace('https://', '')} ↗</a>
            <p className="mt-2 text-ink-soft">{REPO_IS_PUBLIC ? 'Our own ROS 2 packages, with setup notes in the README. The vendor robot description, the MoveIt config generated from it and the course starter kit are not ours to publish, so files under those paths are listed above without a link.' : 'Private while we remove robot credentials and course-only files.'}</p>
          </div>
        </Reveal>
      </Wrap>
    </section>
  )
}
