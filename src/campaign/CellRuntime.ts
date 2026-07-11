import type { CellEscape, CellTarget } from './CellEscape'

export function visibleCellTargets(escape: CellEscape): CellTarget[] {
  const targets: CellTarget[] = []
  if (!escape.hasMetal) targets.push('toilet')
  if (escape.foodAvailable) targets.push('food')
  targets.push('transmitter')
  return targets
}

export function cellPromptFor(target: CellTarget, escape: CellEscape): string {
  if (target === 'toilet') return 'SEARCH TOILET'
  if (target === 'food') return 'EAT FOOD (+30 HP)'
  if (!escape.hasMetal) return 'INSPECT WI-FI TRANSMITTER'
  if (!escape.casingOpen) return 'BREAK OPEN WI-FI TRANSMITTER'
  const labels = { wire: 'HOT-WIRE TRANSMITTER', frequency: 'TUNE MAINTENANCE FREQUENCY', symbols: 'ENTER ACCESS CODE', pulse: 'OVERLOAD CELL LOCK' }
  return escape.activeMinigame ? `CONTINUE: ${labels[escape.activeMinigame]}` : 'TRANSMITTER HACK COMPLETE'
}
