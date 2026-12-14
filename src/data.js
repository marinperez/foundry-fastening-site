// One place for links and facts that appear in several sections.
export const REPO = 'https://github.com/marinperez/foundry-fastening-public'
export const REPO_IS_PUBLIC = true

// Only the team's own packages are published. Vendor and course-provided files
// (the robot description, the MoveIt config, the starter kit) stay private, so
// paths outside this list render as plain text instead of a dead link.
const PUBLISHED = [
  'ros_workspace/src/charuco_servo', 'ros_workspace/src/screw_perception',
  'ros_workspace/src/screw_align', 'ros_workspace/src/screw_tightening',
  'ros_workspace/src/tighten_anything', 'ros_workspace/src/tf_listener',
]
const published = (p) => PUBLISHED.some((d) => p === d || p.startsWith(`${d}/`))
export const blob = (p) => (published(p) ? `${REPO}/blob/main/${p}` : undefined)
export const tree = (p) => (published(p) ? `${REPO}/tree/main/${p}` : undefined)
export const asset = (p) => `${import.meta.env.BASE_URL}${p}`

export const TEAM = [
  { name: 'Zora Ehizele Anetor-Ebhabha', photo: 'img/team/zora.jpg', short: 'ZA', email: 'zora.ae@berkeley.edu', role: 'Screw detection & perception',
    bio: 'Zora led screw detection: finding the heads in the camera image and turning them into positions the arm could be sent to. She is a Mechanical Engineering graduate student interested in product design, robotics, and hands-on prototyping, and completed her undergraduate degree in Engineering at Whitworth University.' },
  { name: 'Saar DeSchepper', photo: 'img/team/saar.jpg', short: 'SD', email: 'deschepper.s@berkeley.edu', role: 'Motion planning & integration',
    bio: 'Saar owned motion planning and tied the separate pieces into one command that runs the whole cell. She is a Mechanical Engineering M.Eng student concentrating in robotics and controls. She did her undergrad at Northeastern University in Boston and has worked on 6-DOF warehouse robots, underwater autonomous microscopes, and an assistive hand exoskeleton.' },
  { name: 'Clara Lee', photo: 'img/team/clara.jpg', short: 'CL', email: 'claralee@berkeley.edu', role: 'Perception, verification & CAD',
    bio: 'Clara worked on perception and on verifying the result, checking after a run whether each screw is actually seated, and did the CAD for the parts and fixtures. She is a Mechanical Engineering M.Eng student with a concentration in product design who went to UCLA for undergrad. Her interest in robotics is in hardware design and sensing, and she has worked on constellation satellites, rockets, and humanoid robots.' },
  { name: 'Michelle Lee', photo: 'img/team/michelle.jpg', short: 'ML', email: 'michelle15@berkeley.edu', role: 'Screw states & perception',
    bio: 'Michelle worked on telling the screw states apart (seated, proud or an empty hole) along with the perception behind it and part of the calibration. She is a Mechanical Engineering M.Eng student with a concentration in product design, completed her undergraduate degree in Physics at Emory University, and worked as a product manager at an automotive software startup.' },
  { name: 'Marin Perez', photo: 'img/team/marin.jpg', short: 'MP', email: 'marin_perez@berkeley.edu', role: 'Controls & calibration & website',
    bio: 'Marin worked on controls and calibration (hand-eye, the tool-tip touch-off and the closed loop that lands the bit) and on the perception feeding it. She is a Mechanical Engineering M.Eng student concentrating in Controls and Robotics, completed her B.S. in Biomedical Engineering at Boston University in 2024 and worked for a year at a medical device startup. She is interested in pursuing robotics in the context of exoskeletons and prosthetics.' },
]

export const SECTIONS = [
  ['intro', 'Intro'], ['design', 'Design'], ['implementation', 'Implementation'],
  ['results', 'Results'], ['conclusion', 'Conclusion'], ['team', 'Team'], ['materials', 'Additional Materials'],
]
