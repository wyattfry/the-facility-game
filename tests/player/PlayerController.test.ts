import { describe, expect, it, vi } from 'vitest'
import { movementForInput, PlayerController, updatePitch } from '../../src/player/PlayerController'
import type { FacilityMap } from '../../src/world/types'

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

describe('updatePitch', () => {
  it('turns vertical mouse motion into a moderate visual horizon offset', () => {
    expect(updatePitch(0, 100)).toBe(-12)
    expect(updatePitch(-12, -50)).toBe(-6)
  })

  it('clamps vertical look to the approved moderate range', () => {
    expect(updatePitch(0, 1000)).toBe(-24)
    expect(updatePitch(0, -1000)).toBe(24)
  })
})

describe('PlayerController lifecycle', () => {
  it('unregisters every owned input listener and key on scene shutdown', () => {
    let shutdown: (() => void) | undefined
    const keys = Object.fromEntries(['W', 'A', 'S', 'D', 'SHIFT', 'ESC'].map((name) => [name, {
      isDown: false,
      on: vi.fn(),
      off: vi.fn(),
    }]))
    const input = {
      keyboard: { addKeys: vi.fn(() => keys), removeKey: vi.fn() },
      mouse: { locked: false, requestPointerLock: vi.fn(), releasePointerLock: vi.fn() },
      on: vi.fn(),
      off: vi.fn(),
    }
    const scene = {
      input,
      events: { once: vi.fn((_event: string, callback: () => void) => { shutdown = callback }) },
    }
    const map: FacilityMap = {
      id: 'lifecycle', tiles: [[1]], materials: {}, doors: [], pickups: [], guards: [],
      checkpoints: [], objectives: [], requiredObjectives: [], sectors: [],
    }

    new PlayerController(scene as never, map, { x: 0, y: 0, facing: 0 }, vi.fn())
    shutdown?.()

    expect(input.off).toHaveBeenCalledWith('pointermove', expect.any(Function))
    expect(input.off).toHaveBeenCalledWith('pointerdown', expect.any(Function))
    expect(keys.ESC.off).toHaveBeenCalledWith('down', expect.any(Function))
    expect(input.keyboard.removeKey).toHaveBeenCalledTimes(6)
    for (const key of Object.values(keys)) expect(input.keyboard.removeKey).toHaveBeenCalledWith(key)
  })
})
