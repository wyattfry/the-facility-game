import { describe, expect, it } from 'vitest'
import { movementForInput } from '../../src/player/PlayerController'

describe('movementForInput', () => {
  it('moves forward relative to the direction the player faces', () => {
    const movement = movementForInput({ forward: true, backward: false, left: false, right: false, sprint: false }, Math.PI / 2, 0.05)
    expect(movement.x).toBeCloseTo(0)
    expect(movement.y).toBeCloseTo(0.1)
  })

  it('normalizes diagonal movement and applies sprint speed', () => {
    const movement = movementForInput({ forward: true, backward: false, left: false, right: true, sprint: true }, 0, 0.05)
    expect(Math.hypot(movement.x, movement.y)).toBeCloseTo(0.17)
  })

  it('clamps long frame deltas to prevent tab-return teleporting', () => {
    const movement = movementForInput({ forward: true, backward: false, left: false, right: false, sprint: false }, 0, 10)
    expect(movement.x).toBeCloseTo(0.1)
  })
})
