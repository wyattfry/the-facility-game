import type { Position, WallMaterial } from '../world/types'

export type HitSide = 'vertical' | 'horizontal'

export interface RayHit {
  hit: true
  tile: number
  material?: WallMaterial
  distance: number
  side: HitSide
  textureX: number
  position: Position
}

export interface RayMiss {
  hit: false
  reason: 'bounds' | 'max-distance'
  distance: number
  position: Position
}

export type RayResult = RayHit | RayMiss

export interface CastRayOptions { maxDistance?: number }

export interface ViewRay {
  column: number
  angle: number
  result: RayResult
  perpendicularDistance: number
}

export interface CastViewOptions extends CastRayOptions {
  columns: number
  fov: number
}
