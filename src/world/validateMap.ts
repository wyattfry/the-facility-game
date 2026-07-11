import type { FacilityMap, Position } from './types'

export function validateMap(map: FacilityMap): string[] {
  const errors: string[] = []
  const width = map.tiles[0]?.length ?? 0

  if (map.tiles.length === 0) errors.push('Map must define at least one tile row.')
  else if (width === 0) errors.push('Tile rows must contain at least one tile.')

  map.tiles.forEach((row, index) => {
    if (row.length !== width) errors.push(`Tile row ${index} has width ${row.length}; expected ${width}.`)
  })

  if (!map.playerStart) errors.push('Map must define a player start.')
  else {
    const x = Math.floor(map.playerStart.x)
    const y = Math.floor(map.playerStart.y)
    if (!isInside(map, map.playerStart)) errors.push(`Player start is outside the map at (${x}, ${y}).`)
    else if (isSolid(map, map.playerStart)) errors.push(`Player start is inside solid tile (${x}, ${y}).`)
  }

  const ids = new Set<string>()
  const entities = [
    ...map.doors.map((entity) => ({ label: 'Door', entity })),
    ...map.pickups.map((entity) => ({ label: 'Pickup', entity })),
    ...map.guards.map((entity) => ({ label: 'Guard', entity })),
    ...map.checkpoints.map((entity) => ({ label: 'Checkpoint', entity })),
    ...map.objectives.map((entity) => ({ label: 'Objective', entity })),
    ...map.sectors.map((entity) => ({ label: 'Sector', entity })),
  ]

  for (const { label, entity } of entities) {
    if (ids.has(entity.id)) errors.push(`Duplicate entity ID "${entity.id}".`)
    else ids.add(entity.id)

    if ('x' in entity && 'y' in entity && isSolid(map, entity)) {
      errors.push(`${label} "${entity.id}" is inside solid tile (${Math.floor(entity.x)}, ${Math.floor(entity.y)}).`)
    }
  }

  const objectiveIds = new Set(map.objectives.map(({ id }) => id))
  for (const requiredId of map.requiredObjectives) {
    if (!objectiveIds.has(requiredId)) errors.push(`Required objective "${requiredId}" is missing.`)
  }

  return errors
}

function isSolid(map: FacilityMap, position: Position): boolean {
  const x = Math.floor(position.x)
  const y = Math.floor(position.y)
  return map.tiles[y]?.[x] !== 0
}

function isInside(map: FacilityMap, position: Position): boolean {
  const x = Math.floor(position.x)
  const y = Math.floor(position.y)
  return y >= 0 && y < map.tiles.length && x >= 0 && x < (map.tiles[y]?.length ?? 0)
}
