import type { FacilityMap, Position } from './types'

function cellBlocks(map: FacilityMap, x: number, y: number, passableDoors: ReadonlySet<string>): boolean {
  if (y < 0 || y >= map.tiles.length || x < 0 || x >= (map.tiles[y]?.length ?? 0)) return true
  if ((map.tiles[y]?.[x] ?? 1) !== 0) return true
  const door = map.doors.find((candidate) => candidate.x === x && candidate.y === y)
  return door !== undefined && (door.openFraction ?? 0) < 1 && !passableDoors.has(door.id)
}

function circleIsClear(map: FacilityMap, position: Position, radius: number, passableDoors: ReadonlySet<string>): boolean {
  const minX = Math.floor(position.x - radius)
  const maxX = Math.floor(position.x + radius)
  const minY = Math.floor(position.y - radius)
  const maxY = Math.floor(position.y + radius)

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (!cellBlocks(map, x, y, passableDoors)) continue
      const closestX = Math.max(x, Math.min(position.x, x + 1))
      const closestY = Math.max(y, Math.min(position.y, y + 1))
      const dx = position.x - closestX
      const dy = position.y - closestY
      if (dx * dx + dy * dy < radius * radius) return false
    }
  }
  return true
}

export function moveWithCollision(
  map: FacilityMap,
  position: Position,
  movement: Position,
  radius: number,
  passableDoors: ReadonlySet<string> = new Set(),
): Position {
  let x = position.x
  let y = position.y
  const xCandidate = { x: x + movement.x, y }
  if (circleIsClear(map, xCandidate, radius, passableDoors)) x = xCandidate.x
  const yCandidate = { x, y: y + movement.y }
  if (circleIsClear(map, yCandidate, radius, passableDoors)) y = yCandidate.y
  return { x, y }
}
