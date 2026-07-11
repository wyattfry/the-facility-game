import type { FacilityMap, Position } from '../world/types'
import { castRay } from './castRay'
import type { CastViewOptions, ViewRay } from './types'

export function castView(
  map: FacilityMap,
  origin: Position,
  facing: number,
  options: CastViewOptions,
): ViewRay[] {
  if (!Number.isInteger(options.columns) || options.columns <= 0) throw new RangeError('columns must be a positive integer')
  if (!(options.fov > 0) || options.fov >= Math.PI) throw new RangeError('fov must be between 0 and PI')

  return Array.from({ length: options.columns }, (_, column) => {
    const offset = ((column + 0.5) / options.columns - 0.5) * options.fov
    const angle = facing + offset
    const result = castRay(map, origin, angle, { maxDistance: options.maxDistance })
    return { column, angle, result, perpendicularDistance: result.distance * Math.cos(offset) }
  })
}
