export type GuardFightPhase = 'fade-in' | 'guard-enters' | 'warning' | 'prisoner-punch-one' | 'prisoner-punch-two' | 'guard-blocks' | 'guard-counters' | 'knockdown' | 'fade-out' | 'complete'
export interface FightAdvance { completed: boolean; applyDamage: boolean; skipped: boolean }
const NONE: FightAdvance = { completed: false, applyDamage: false, skipped: false }

export class GuardFightTimeline {
  private elapsed = 0
  private didComplete = false
  constructor(readonly completedViewingCount: number) {}
  get canSkip(): boolean { return this.completedViewingCount >= 3 }
  get nextCompletedViewingCount(): number { return this.completedViewingCount + Number(this.didComplete) }
  get phase(): GuardFightPhase {
    if (this.elapsed >= 5000) return 'complete'
    if (this.elapsed >= 4550) return 'fade-out'
    if (this.elapsed >= 3950) return 'knockdown'
    if (this.elapsed >= 3450) return 'guard-counters'
    if (this.elapsed >= 3000) return 'guard-blocks'
    if (this.elapsed >= 2550) return 'prisoner-punch-two'
    if (this.elapsed >= 2100) return 'prisoner-punch-one'
    if (this.elapsed >= 1300) return 'warning'
    if (this.elapsed >= 500) return 'guard-enters'
    return 'fade-in'
  }
  advance(deltaMs: number): FightAdvance {
    if (this.didComplete) return NONE
    this.elapsed = Math.min(5000, this.elapsed + Math.max(0, deltaMs))
    return this.elapsed >= 5000 ? this.complete(false) : NONE
  }
  skip(): FightAdvance {
    if (!this.canSkip || this.didComplete) return NONE
    this.elapsed = 5000
    return this.complete(true)
  }
  private complete(skipped: boolean): FightAdvance {
    this.didComplete = true
    return { completed: true, applyDamage: true, skipped }
  }
}
