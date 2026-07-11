import { describe, expect, it } from 'vitest'
import { castRay } from '../../src/raycast/castRay'
import type { FacilityMap } from '../../src/world/types'

const map = (tiles: number[][]): FacilityMap => ({
  id: 'test', tiles,
  materials: { 1: { id: 'steel', texture: 'steel' }, 2: { id: 'door', texture: 'door' } },
  doors: [], pickups: [], guards: [], checkpoints: [], objectives: [], requiredObjectives: [], sectors: [],
})

describe('castRay', () => {
  it('hits a cardinal wall and reports its material, side, position, and texture coordinate', () => {
    const result = castRay(map([[1, 1, 1], [1, 0, 2], [1, 1, 1]]), { x: 1.5, y: 1.5 }, 0)

    expect(result).toMatchObject({ hit: true, tile: 2, material: { id: 'door' }, side: 'vertical' })
    if (result.hit) {
      expect(result.distance).toBeCloseTo(0.5)
      expect(result.position).toEqual({ x: 2, y: 1.5 })
      expect(result.textureX).toBeCloseTo(0.5)
    }
  })

  it('traverses diagonally and reports the horizontal face hit', () => {
    const result = castRay(map([[1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 1, 1], [1, 1, 1, 1]]), { x: 1.5, y: 1.5 }, Math.PI / 4)

    expect(result).toMatchObject({ hit: true, tile: 1, side: 'horizontal' })
    if (result.hit) {
      expect(result.distance).toBeCloseTo(Math.SQRT1_2)
      expect(result.position.x).toBeCloseTo(2)
      expect(result.position.y).toBeCloseTo(2)
      expect(result.textureX).toBeCloseTo(0)
    }
  })

  it('returns an explicit bounds miss for an open map edge', () => {
    const result = castRay(map([[0, 0], [0, 0]]), { x: 0.5, y: 0.5 }, Math.PI)
    expect(result).toMatchObject({ hit: false, reason: 'bounds', distance: 0.5 })
    expect(result.position.x).toBeCloseTo(0)
    expect(result.position.y).toBeCloseTo(0.5)
  })

  it('stops at maxDistance before a farther wall', () => {
    const result = castRay(map([[0, 0, 1]]), { x: 0.5, y: 0.5 }, 0, { maxDistance: 1 })
    expect(result).toEqual({ hit: false, reason: 'max-distance', distance: 1, position: { x: 1.5, y: 0.5 } })
  })
})
