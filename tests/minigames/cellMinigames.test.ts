import { describe, expect, it } from 'vitest'
import { WireMatch } from '../../src/minigames/WireMatch'
import { FrequencyTune } from '../../src/minigames/FrequencyTune'
import { SymbolCode } from '../../src/minigames/SymbolCode'
import { PowerPulse } from '../../src/minigames/PowerPulse'

describe('cell minigames', () => {
  it('matches each wire to the same colored socket', () => {
    const game = new WireMatch(['cyan', 'amber', 'violet'])
    expect(game.connect('cyan', 'amber')).toBe(false)
    expect(game.connect('cyan', 'cyan')).toBe(true)
    game.connect('amber', 'amber'); game.connect('violet', 'violet')
    expect(game.complete).toBe(true)
  })

  it('accepts frequency tuning only inside the signal band', () => {
    const game = new FrequencyTune(0.6, 0.1)
    expect(game.submit(0.49)).toBe(false)
    expect(game.submit(0.55)).toBe(true)
    expect(game.submit(0.71)).toBe(false)
  })

  it('requires the three-symbol sequence and resets an incorrect attempt', () => {
    const game = new SymbolCode(['triangle', 'circle', 'bolt'])
    expect(game.enter('triangle')).toBe('pending')
    expect(game.enter('bolt')).toBe('failed')
    expect(game.enter('triangle')).toBe('pending')
    expect(game.enter('circle')).toBe('pending')
    expect(game.enter('bolt')).toBe('complete')
  })

  it('accepts a power pulse inside its timing window', () => {
    const game = new PowerPulse(0.8, 0.08)
    expect(game.submit(0.7)).toBe(false)
    expect(game.submit(0.76)).toBe(true)
  })
})
