export type TileRow = number[]

export interface WallMaterial { id: string; texture: string }
export interface Position { x: number; y: number }
export interface PlayerStart extends Position { facing: number }
export interface Door { id: string; x: number; y: number; lockedBy?: string; openFraction?: number }
export type PickupKind = 'laser-pistol' | 'keycard' | 'health' | 'energy'
export interface Pickup extends Position { id: string; kind: PickupKind }
export interface Guard extends Position { id: string; facing: number }
export interface Checkpoint extends Position { id: string }
export type ObjectiveKind = 'escape' | 'destroy-reactor' | 'reach-sector'
export interface Objective extends Position { id: string; kind: ObjectiveKind }
export interface Sector {
  id: string
  name: string
  bounds: { x: number; y: number; width: number; height: number }
}

export interface FacilityMap {
  id: string
  tiles: TileRow[]
  materials: Record<number, WallMaterial>
  playerStart?: PlayerStart
  doors: Door[]
  pickups: Pickup[]
  guards: Guard[]
  checkpoints: Checkpoint[]
  objectives: Objective[]
  requiredObjectives: string[]
  sectors: Sector[]
}
