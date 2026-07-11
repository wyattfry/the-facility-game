import { describe, expect, it } from 'vitest'
import type { FacilityMap } from '../../src/world/types'
import { moveWithCollision } from '../../src/world/collision'
import { facilityMap } from '../../src/content/facilityMap'

const map: FacilityMap = {
  id: 'collision-test',
  tiles: [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1],
  ],
  materials: { 1: { id: 'wall', texture: 'wall' } },
  doors: [{ id: 'locked-door', x: 2, y: 1, lockedBy: 'key' }],
  pickups: [], guards: [], checkpoints: [], objectives: [], requiredObjectives: [], sectors: [],
}

describe('moveWithCollision', () => {
  it('allows free movement through open floor', () => {
    expect(moveWithCollision(map, { x: 1.5, y: 3.5 }, { x: 0.5, y: -0.25 }, 0.2))
      .toEqual({ x: 2, y: 3.25 })
  })

  it('blocks movement through a wall', () => {
    const moved = moveWithCollision(map, { x: 1.5, y: 2.5 }, { x: 0.6, y: 0 }, 0.2)
    expect(moved.x).toBe(1.5)
    expect(moved.y).toBe(2.5)
  })

  it('uses the player radius and slides along a blocking wall', () => {
    const moved = moveWithCollision(map, { x: 1.7, y: 2.5 }, { x: 0.2, y: 0.4 }, 0.2)
    expect(moved.x).toBe(1.7)
    expect(moved.y).toBe(2.9)
  })

  it('blocks locked doors until the door is passable', () => {
    const blocked = moveWithCollision(map, { x: 1.5, y: 1.5 }, { x: 0.6, y: 0 }, 0.2)
    const open = moveWithCollision(map, { x: 1.5, y: 1.5 }, { x: 0.6, y: 0 }, 0.2, new Set(['locked-door']))

    expect(blocked.x).toBe(1.5)
    expect(open.x).toBe(2.1)
  })

  it('blocks the cell door before the puzzle and allows actual traversal after it opens', () => {
    const cellDoor = facilityMap.doors.find((door) => door.id === 'cell-door')!
    const original = cellDoor.openFraction
    cellDoor.openFraction = 0
    const beforePuzzle = moveWithCollision(facilityMap, { x: 2.5, y: 2.5 }, { x: 0.7, y: 0 }, 0.2)
    cellDoor.openFraction = 1
    const afterPuzzle = moveWithCollision(facilityMap, { x: 2.5, y: 2.5 }, { x: 0.7, y: 0 }, 0.2)
    const throughLockedExit = moveWithCollision(facilityMap, { x: 5.5, y: 5.5 }, { x: 0.7, y: 0 }, 0.2)
    cellDoor.openFraction = original

    expect(beforePuzzle.x).toBe(2.5)
    expect(afterPuzzle.x).toBe(3.2)
    expect(throughLockedExit.x).toBe(5.5)
  })
})
