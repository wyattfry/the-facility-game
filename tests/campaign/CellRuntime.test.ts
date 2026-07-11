import { describe, expect, it } from 'vitest'
import { CellEscape } from '../../src/campaign/CellEscape'
import { cellPromptFor, visibleCellTargets } from '../../src/campaign/CellRuntime'
import { facilityMap } from '../../src/content/facilityMap'
import { moveWithCollision } from '../../src/world/collision'

describe('cell runtime integration state', () => {
  it('removes used toilet and food targets and advances transmitter prompts', () => {
    const escape = new CellEscape(() => 1, { health: 70 })
    expect(visibleCellTargets(escape)).toEqual(['toilet', 'food', 'transmitter'])
    escape.interact('toilet'); escape.interact('food')
    expect(visibleCellTargets(escape)).toEqual(['transmitter'])
    expect(cellPromptFor('transmitter', escape)).toBe('BREAK OPEN WI-FI TRANSMITTER')
    escape.interact('transmitter')
    expect(cellPromptFor('transmitter', escape)).toBe('CONTINUE: HOT-WIRE TRANSMITTER')
  })

  it('mutates the runtime door and changes real collision only after final success', () => {
    const map = structuredClone(facilityMap)
    const escape = new CellEscape(() => 1)
    const sync = () => { map.doors.find((door) => door.id === 'cell-door')!.openFraction = escape.doorOpen ? 1 : 0 }
    escape.interact('toilet'); escape.interact('transmitter'); sync()
    expect(moveWithCollision(map, { x: 2.5, y: 2.5 }, { x: 0.7, y: 0 }, 0.2).x).toBe(2.5)
    for (const game of ['wire', 'frequency', 'symbols', 'pulse'] as const) escape.completeMinigame(game)
    sync()
    expect(moveWithCollision(map, { x: 2.5, y: 2.5 }, { x: 0.7, y: 0 }, 0.2).x).toBe(3.2)
  })

  it('retains the completed cutscene count and restores controls after return', () => {
    const escape = new CellEscape(() => 1, { completedFightViewings: 3 })
    expect(escape.completedFightViewings).toBe(3)
    escape.beginFight(); expect(escape.controlsEnabled).toBe(false)
    escape.finishFight(); expect(escape.controlsEnabled).toBe(true)
    expect(escape.completedFightViewings).toBe(4)
  })
})
