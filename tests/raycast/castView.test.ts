import { describe, expect, it } from 'vitest'
import { castView } from '../../src/raycast/castView'
import type { FacilityMap } from '../../src/world/types'

const room: FacilityMap = {
  id: 'room', tiles: [
    [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1],
  ],
  materials: { 1: { id: 'wall', texture: 'wall' } },
  doors: [], pickups: [], guards: [], checkpoints: [], objectives: [], requiredObjectives: [], sectors: [],
}

describe('castView', () => {
  it('casts one ray through each column center across the field of view', () => {
    const rays = castView(room, { x: 1.5, y: 2.5 }, 0, { columns: 3, fov: Math.PI / 2 })
    expect(rays).toHaveLength(3)
    expect(rays.map((ray) => ray.angle)).toEqual([
      expect.closeTo(-Math.PI / 6), expect.closeTo(0), expect.closeTo(Math.PI / 6),
    ])
  })

  it('provides fish-eye-corrected perpendicular hit distances', () => {
    const rays = castView(room, { x: 1.5, y: 2.5 }, 0, { columns: 3, fov: Math.PI / 2 })
    for (const ray of rays) {
      expect(ray.result.hit).toBe(true)
      expect(ray.perpendicularDistance).toBeCloseTo(1.5)
    }
  })
})
