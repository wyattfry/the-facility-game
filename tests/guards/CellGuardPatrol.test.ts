import { describe, expect, it } from 'vitest'
import { CellGuardPatrol } from '../../src/guards/CellGuardPatrol'

describe('CellGuardPatrol', () => {
  it('paces outside the cell and periodically pauses to look in', () => {
    const patrol = new CellGuardPatrol()
    const start = patrol.position
    patrol.advance(1200)
    expect(patrol.position).not.toBe(start)
    patrol.advance(1800)
    expect(patrol.state).toBe('looking-in')
  })
  it('freezes while a minigame is open', () => {
    const patrol = new CellGuardPatrol()
    patrol.setMinigameOpen(true)
    const before = patrol.position
    patrol.advance(2000)
    expect(patrol.position).toBe(before)
  })
  it('warns from the corridor and enters only when investigation is selected', () => {
    const patrol = new CellGuardPatrol()
    patrol.warn(false); expect(patrol.state).toBe('warning')
    patrol.advance(1000); expect(patrol.state).not.toBe('entering')
    patrol.warn(true); expect(patrol.state).toBe('entering')
  })
  it('resets to patrol after the cutscene', () => {
    const patrol = new CellGuardPatrol()
    patrol.warn(true); patrol.resetAfterFight()
    expect(patrol.state).toBe('patrolling')
    expect(patrol.blocksDoor).toBe(false)
  })
})
