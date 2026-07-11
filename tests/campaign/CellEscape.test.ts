import { describe, expect, it } from 'vitest'
import { CellEscape, GUARD_WARNING } from '../../src/campaign/CellEscape'

describe('CellEscape', () => {
  it('requires every escape action in order and keeps the door locked until overload', () => {
    const escape = new CellEscape(() => 1)
    expect(escape.completeMinigame('wire')).toEqual([])
    expect(escape.doorOpen).toBe(false)
    expect(escape.interact('toilet').map((event) => event.type)).toContain('objective')
    expect(escape.interact('transmitter').map((event) => event.type)).toContain('objective')
    for (const game of ['wire', 'frequency', 'symbols', 'pulse'] as const) {
      expect(escape.activeMinigame).toBe(game)
      escape.completeMinigame(game)
      expect(escape.doorOpen).toBe(game === 'pulse')
    }
  })

  it('heals with food once and never above maximum health', () => {
    const escape = new CellEscape(() => 1, { health: 92 })
    escape.interact('food')
    expect(escape.health).toBe(100)
    escape.damage(30)
    escape.interact('food')
    expect(escape.health).toBe(70)
  })

  it('failure shocks, warns, and investigates for random values below exactly 0.25', () => {
    const investigates = new CellEscape(() => 0.249)
    investigates.interact('toilet'); investigates.interact('transmitter')
    const events = investigates.failMinigame('wire')
    expect(investigates.health).toBe(100)
    expect(events.some((event) => event.type === 'damage')).toBe(false)
    expect(events).toContainEqual({ type: 'warning', text: GUARD_WARNING })
    expect(events.some((event) => event.type === 'investigation')).toBe(true)

    const staysOut = new CellEscape(() => 0.25)
    staysOut.interact('toilet'); staysOut.interact('transmitter')
    expect(staysOut.failMinigame('wire').some((event) => event.type === 'investigation')).toBe(false)
  })

  it('guard beating preserves progress, deals damage, and returns the player to the cell', () => {
    const escape = new CellEscape(() => 0, { health: 100 })
    escape.interact('toilet'); escape.interact('transmitter'); escape.completeMinigame('wire')
    escape.failMinigame('frequency')
    const events = escape.resolveInvestigation()
    expect(escape.health).toBe(75)
    expect(escape.activeMinigame).toBe('frequency')
    expect(events.map((event) => event.type)).toContain('return-to-cell')
  })

  it('death resets puzzle progress and restores the food', () => {
    const escape = new CellEscape(() => 0, { health: 30 })
    escape.interact('food'); escape.interact('toilet'); escape.interact('transmitter')
    escape.damage(100)
    expect(escape.health).toBe(100)
    expect(escape.hasMetal).toBe(false)
    expect(escape.foodAvailable).toBe(true)
    expect(escape.doorOpen).toBe(false)
  })

  it('closing a minigame does not count as failure', () => {
    const escape = new CellEscape(() => 0)
    escape.interact('toilet'); escape.interact('transmitter')
    const before = escape.health
    expect(escape.closeMinigame()).toEqual([])
    expect(escape.health).toBe(before)
    expect(escape.activeMinigame).toBe('wire')
  })
})
