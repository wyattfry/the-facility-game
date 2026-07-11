export type SymbolResult = 'pending' | 'failed' | 'complete'
export class SymbolCode {
  private index = 0
  constructor(readonly sequence: readonly string[]) {}
  enter(symbol: string): SymbolResult {
    if (symbol !== this.sequence[this.index]) { this.index = 0; return 'failed' }
    this.index += 1
    return this.index === this.sequence.length ? 'complete' : 'pending'
  }
}
