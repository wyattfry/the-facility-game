import type { Position } from '../world/types'

export interface ProjectionCamera extends Position { facing: number; pitch?: number }
export interface ProjectionViewport { width: number; height: number; fov: number }
export interface BillboardProjection {
  screenX: number
  screenY: number
  width: number
  height: number
  perpendicularDistance: number
}

export interface ColumnSegment { start: number; end: number }

export function projectWallSlice(distance: number, viewportHeight: number, pitch = 0): { top: number; height: number } {
  const height = Math.min(viewportHeight * 2, viewportHeight / Math.max(distance, 0.001))
  return { top: viewportHeight / 2 + pitch - height / 2, height }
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
    screenY: viewport.height / 2 + (camera.pitch ?? 0),
    width: height * 0.48,
    height,
    perpendicularDistance,
  }
}

export function visibleBillboardSegments(
  projection: BillboardProjection,
  depthBuffer: readonly number[],
  viewportWidth: number,
): ColumnSegment[] {
  const start = Math.max(0, Math.floor(projection.screenX - projection.width / 2))
  const end = Math.min(viewportWidth, Math.ceil(projection.screenX + projection.width / 2))
  const segments: ColumnSegment[] = []
  let segmentStart: number | undefined

  for (let column = start; column < end; column += 1) {
    const visible = projection.perpendicularDistance < (depthBuffer[column] ?? Infinity)
    if (visible && segmentStart === undefined) segmentStart = column
    if (!visible && segmentStart !== undefined) {
      segments.push({ start: segmentStart, end: column })
      segmentStart = undefined
    }
  }
  if (segmentStart !== undefined) segments.push({ start: segmentStart, end })
  return segments
}
