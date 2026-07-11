import type { PlayerStart, Position } from '../world/types'

export type InteractionKind = 'toilet' | 'food' | 'transmitter'
export interface InteractionTarget extends Position { id: string; kind: InteractionKind; label?: string }

function wrappedAngle(value: number): number {
  return Math.atan2(Math.sin(value), Math.cos(value))
}

export function findInteractionTarget(
  player: Pick<PlayerStart, 'x' | 'y' | 'facing'>,
  targets: readonly InteractionTarget[],
  maxDistance = 1.15,
  maxAngle = 0.38,
): InteractionTarget | null {
  let best: InteractionTarget | null = null
  let bestDistance = Infinity
  for (const target of targets) {
    const dx = target.x - player.x
    const dy = target.y - player.y
    const distance = Math.hypot(dx, dy)
    if (distance > maxDistance || Math.abs(wrappedAngle(Math.atan2(dy, dx) - player.facing)) > maxAngle) continue
    if (distance < bestDistance) { best = target; bestDistance = distance }
  }
  return best
}
