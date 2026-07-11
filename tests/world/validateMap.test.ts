import { describe, expect, it } from 'vitest'

import type { FacilityMap } from '../../src/world/types'
import { validateMap } from '../../src/world/validateMap'
import { facilityMap } from '../../src/content/facilityMap'

const validMap = (): FacilityMap => ({
  id: 'test-map',
  tiles: [
    [1, 1, 1, 1],
    [1, 0, 0, 1],
    [1, 0, 0, 1],
    [1, 1, 1, 1],
  ],
  materials: { 1: { id: 'wall', texture: 'wall' } },
  playerStart: { x: 1.5, y: 1.5, facing: 0 },
  doors: [{ id: 'door-a', x: 2, y: 1, lockedBy: 'key-a' }],
  pickups: [{ id: 'key-a', kind: 'keycard', x: 1.5, y: 2.5 }],
  guards: [{ id: 'guard-a', x: 2.5, y: 2.5, facing: Math.PI }],
  checkpoints: [{ id: 'checkpoint-a', x: 1.5, y: 1.5 }],
  objectives: [{ id: 'escape', kind: 'escape', x: 2.5, y: 1.5 }],
  requiredObjectives: ['escape'],
  sectors: [{ id: 'detention', name: 'Detention', bounds: { x: 0, y: 0, width: 4, height: 4 } }],
})

describe('validateMap', () => {
  it('accepts the initial detention-block map', () => {
    expect(validateMap(facilityMap)).toEqual([])
  })

  it('frames the starting cell door on both sides without blocking its opening', () => {
    const door = facilityMap.doors.find(({ id }) => id === 'cell-door')
    expect(door).toBeDefined()
    if (!door) return

    expect(facilityMap.tiles[door.y]?.[door.x]).toBe(0)
    expect(facilityMap.tiles[door.y - 1]?.[door.x]).toBe(1)
    expect(facilityMap.tiles[door.y + 1]?.[door.x]).toBe(1)
    expect(facilityMap.playerStart).toMatchObject({ x: 1.5, y: 2.5, facing: 0 })
  })

  it('accepts a valid map', () => {
    expect(validateMap(validMap())).toEqual([])
  })

  it('reports a missing player start', () => {
    const map = validMap()
    map.playerStart = undefined
    expect(validateMap(map)).toContain('Map must define a player start.')
  })

  it('reports a player start inside a solid tile', () => {
    const map = validMap()
    map.playerStart = { x: 0.5, y: 0.5, facing: 0 }
    expect(validateMap(map)).toContain('Player start is inside solid tile (0, 0).')
  })

  it('reports a player start outside the map', () => {
    const map = validMap()
    map.playerStart = { x: -0.5, y: 1.5, facing: 0 }
    expect(validateMap(map)).toContain('Player start is outside the map at (-1, 1).')
  })

  it('reports an empty tile grid', () => {
    const map = validMap()
    map.tiles = []
    expect(validateMap(map)).toContain('Map must define at least one tile row.')
  })

  it('reports zero-width tile rows', () => {
    const map = validMap()
    map.tiles = [[], []]
    expect(validateMap(map)).toContain('Tile rows must contain at least one tile.')
  })

  it('reports non-rectangular tile rows', () => {
    const map = validMap()
    map.tiles[2] = [1, 0, 1]
    expect(validateMap(map)).toContain('Tile row 2 has width 3; expected 4.')
  })

  it('reports entities placed inside solid tiles', () => {
    const map = validMap()
    map.guards[0] = { ...map.guards[0], x: 0.5, y: 0.5 }
    expect(validateMap(map)).toContain('Guard "guard-a" is inside solid tile (0, 0).')
  })

  it('reports duplicate entity IDs', () => {
    const map = validMap()
    map.pickups.push({ id: 'guard-a', kind: 'health', x: 1.5, y: 2.5 })
    expect(validateMap(map)).toContain('Duplicate entity ID "guard-a".')
  })

  it('reports missing required objectives', () => {
    const map = validMap()
    map.requiredObjectives = ['escape', 'destroy-reactor']
    expect(validateMap(map)).toContain('Required objective "destroy-reactor" is missing.')
  })
})
