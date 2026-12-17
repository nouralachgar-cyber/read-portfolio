import { doorX, DOOR_Z } from './doors'

// نقط التفاعل الثابتة (ماشي مشاريع)
export const STATIC_SPOTS = [
  { id: 'about', kind: 'about', label: 'About me', x: 0, z: 13.9 },
  { id: 'skills', kind: 'skills', label: 'Skills', x: 14, z: 0 },
  { id: 'experience', kind: 'experience', label: 'Experience & CV', x: -14, z: 0 },
  { id: 'contact', kind: 'contact', label: 'Contact', x: 4.8, z: 14 },
]

export function buildHotspots(projects) {
  const doors = projects.map((p, i) => ({
    id: `p-${p._id}`,
    kind: 'project',
    label: p.title,
    data: p,
    x: doorX(i, projects.length),
    z: DOOR_Z,
  }))
  return [...doors, ...STATIC_SPOTS]
}