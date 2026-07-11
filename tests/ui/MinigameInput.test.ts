import { describe, expect, it } from 'vitest'
import { MinigameInput } from '../../src/ui/MinigameInput'

describe('MinigameInput integration', () => {
  it('closes safely on Escape without reporting failure', () => {
    const events: string[] = []
    const input = new MinigameInput(() => events.push('success'), () => events.push('failure'), () => events.push('close'))
    input.escape()
    expect(events).toEqual(['close'])
  })
  it('routes mouse number buttons and timing-track clicks through gameplay controls', () => {
    const events: string[] = []
    const input = new MinigameInput(() => events.push('success'), () => events.push('failure'), () => events.push('close'))
    input.mouseNumber(2); input.mouseTiming(0.63)
    expect(input.actions).toEqual([{ kind: 'number', value: 2 }, { kind: 'timing', value: 0.63 }])
    expect(events).toEqual([])
  })
})
