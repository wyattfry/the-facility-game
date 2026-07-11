import type { Position } from '../world/types'

export interface ProjectionCamera extends Position { facing: number }
export interface ProjectionViewport { width: number; height: number; fov: number }
export interface BillboardProjection {
  screenX: number
  screenY: number
  width: number
  height: number
  perpendicularDistance: number
}

export function projectBillboard(
  sprite: Position,
  camera: ProjectionCamera,
  viewport: ProjectionViewport,
): BillboardProjection | null {
  const dx = sprite.x - camera.x
  const dy = sprite.y - camera.y
  const forwardX = Math.cos(camera.facing)
  const forwardY = Math.sin(camera.facing)
  const perpendicularDistance = dx * forwardX + dy * forwardY
  if (perpendicularDistance <= 0) return null

  const rightDistance = -dx * forwardY + dy * forwardX
  const focalLength = viewport.width / (2 * Math.tan(viewport.fov / 2))
  const height = focalLength / perpendicularDistance

  return {
    screenX: viewport.width / 2 + rightDistance * focalLength / perpendicularDistance,
    screenY: viewport.height / 2,
    width: height,
    height,
    perpendicularDistance,
  }
}
