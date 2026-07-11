import { describe, expect, it } from 'vitest'
import { GuardFightTimeline } from '../../src/cutscenes/GuardFightTimeline'
import { loadFightViewings, saveFightViewings } from '../../src/cutscenes/GuardFightCutscene'

describe('GuardFightTimeline', () => {
  it('runs the approved five-second fight phases in order', () => {
    const fight = new GuardFightTimeline(0)
    expect(fight.phase).toBe('fade-in')
    fight.advance(600); expect(fight.phase).toBe('guard-enters')
    fight.advance(900); expect(fight.phase).toBe('warning')
    fight.advance(800); expect(fight.phase).toBe('prisoner-punch-one')
    fight.advance(450); expect(fight.phase).toBe('prisoner-punch-two')
    fight.advance(450); expect(fight.phase).toBe('guard-blocks')
    fight.advance(450); expect(fight.phase).toBe('guard-counters')
    fight.advance(500); expect(fight.phase).toBe('knockdown')
    fight.advance(500); expect(fight.phase).toBe('fade-out')
    expect(fight.advance(350).completed).toBe(true)
  })

  it('makes the first three completed viewings unskippable and the fourth skippable', () => {
    expect(new GuardFightTimeline(0).canSkip).toBe(false)
    expect(new GuardFightTimeline(2).skip()).toEqual({ completed: false, applyDamage: false, skipped: false })
    const fourth = new GuardFightTimeline(3)
    expect(fourth.canSkip).toBe(true)
    expect(fourth.skip()).toEqual({ completed: true, applyDamage: true, skipped: true })
  })

  it('applies damage and increments count exactly once on completion', () => {
    const fight = new GuardFightTimeline(2)
    expect(fight.advance(5000)).toEqual({ completed: true, applyDamage: true, skipped: false })
    expect(fight.advance(1000)).toEqual({ completed: false, applyDamage: false, skipped: false })
    expect(fight.nextCompletedViewingCount).toBe(3)
  })

  it('retains completed viewing count across scene restarts', () => {
    localStorage.clear()
    saveFightViewings(4)
    expect(loadFightViewings()).toBe(4)
  })
})
