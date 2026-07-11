import type { FacilityMap, Position } from '../world/types'
import type { CastRayOptions, HitSide, RayResult } from './types'

const EPSILON = 1e-12

export function castRay(
  map: FacilityMap,
  origin: Position,
  angle: number,
  options: CastRayOptions = {},
): RayResult {
  const maxDistance = options.maxDistance ?? Number.POSITIVE_INFINITY
  if (maxDistance < 0 || !Number.isFinite(angle)) throw new RangeError('Invalid ray configuration')

  const directionX = Math.cos(angle)
  const directionY = Math.sin(angle)
  let cellX = Math.floor(origin.x)
  let cellY = Math.floor(origin.y)
  const stepX = directionX < 0 ? -1 : 1
  const stepY = directionY < 0 ? -1 : 1
  const deltaX = Math.abs(directionX) < EPSILON ? Infinity : Math.abs(1 / directionX)
  const deltaY = Math.abs(directionY) < EPSILON ? Infinity : Math.abs(1 / directionY)
  let nextX = directionX < 0 ? (origin.x - cellX) * deltaX : (cellX + 1 - origin.x) * deltaX
  let nextY = directionY < 0 ? (origin.y - cellY) * deltaY : (cellY + 1 - origin.y) * deltaY

  while (true) {
    let distance: number
    let side: HitSide
    if (nextX < nextY) {
      distance = nextX
      nextX += deltaX
      cellX += stepX
      side = 'vertical'
    } else {
      distance = nextY
      nextY += deltaY
      cellY += stepY
      side = 'horizontal'
    }

    if (distance > maxDistance) return miss('max-distance', maxDistance, origin, directionX, directionY)
    const position = pointAt(origin, directionX, directionY, distance)
    if (cellY < 0 || cellY >= map.tiles.length || cellX < 0 || cellX >= (map.tiles[cellY]?.length ?? 0)) {
      return { hit: false, reason: 'bounds', distance, position }
    }

    const tile = map.tiles[cellY][cellX]
    if (tile !== 0) {
      const facePosition = side === 'vertical' ? position.y : position.x
      return {
        hit: true, tile, material: map.materials[tile], distance, side,
        textureX: ((facePosition % 1) + 1) % 1,
        position,
      }
    }
  }
}

function pointAt(origin: Position, dx: number, dy: number, distance: number): Position {
  return { x: origin.x + dx * distance, y: origin.y + dy * distance }
}

function miss(reason: 'max-distance', distance: number, origin: Position, dx: number, dy: number): RayResult {
  return { hit: false, reason, distance, position: pointAt(origin, dx, dy, distance) }
}
