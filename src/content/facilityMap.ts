import type { FacilityMap } from '../world/types'

export const facilityMap: FacilityMap = {
  id: 'enemy-facility',
  tiles: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  materials: {
    1: { id: 'detention-wall', texture: 'detention-wall' },
    2: { id: 'security-door', texture: 'security-door' },
  },
  playerStart: { x: 1.5, y: 2.5, facing: 0 },
  doors: [
    { id: 'cell-door', x: 3, y: 2, openFraction: 0 },
    { id: 'detention-exit-door', x: 6, y: 5, lockedBy: 'detention-keycard' },
  ],
  pickups: [
    { id: 'automatic-laser-pistol', kind: 'laser-pistol', x: 4.5, y: 2.5 },
    { id: 'detention-keycard', kind: 'keycard', x: 2.5, y: 4.5 },
  ],
  guards: [{ id: 'station-guard', x: 4.5, y: 4.5, facing: Math.PI }],
  checkpoints: [{ id: 'detention-start', x: 1.5, y: 1.5 }],
  objectives: [{ id: 'escape-detention', kind: 'reach-sector', x: 7.5, y: 5.5 }],
  requiredObjectives: ['escape-detention'],
  sectors: [{ id: 'detention', name: 'Detention Block', bounds: { x: 0, y: 0, width: 9, height: 7 } }],
}
