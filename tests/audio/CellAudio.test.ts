import { describe, expect, it } from 'vitest'
import { cellCue } from '../../src/audio/CellAudio'

describe('cell placeholder audio', () => {
  it.each(['metal-scrape', 'casing-break', 'eat', 'shock', 'fist-impact', 'warning', 'hack-success'])('registers an audible cue for %s', (id) => {
    expect(cellCue(id)).toMatchObject({ frequency: expect.any(Number), duration: expect.any(Number) })
    expect(cellCue(id)!.frequency).toBeGreaterThan(0)
  })
})
