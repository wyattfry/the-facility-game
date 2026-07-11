import { describe, expect, it } from 'vitest'
import { findInteractionTarget } from '../../src/interactions/InteractionTarget'

const targets = [
  { id: 'toilet', kind: 'toilet' as const, x: 1.3, y: 1.5 },
  { id: 'food', kind: 'food' as const, x: 1.5, y: 2.3 },
]

describe('findInteractionTarget', () => {
  it('selects the nearby target centered in the view', () => {
    expect(findInteractionTarget({ x: 1.5, y: 1.5, facing: Math.PI }, targets)?.id).toBe('toilet')
  })
  it('ignores targets behind or too far from the player', () => {
    expect(findInteractionTarget({ x: 1.5, y: 1.5, facing: 0 }, targets)).toBeNull()
  })
})
