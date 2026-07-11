export type MinigameAction = { kind: 'number'; value: number } | { kind: 'timing'; value: number }
export class MinigameInput {
  readonly actions: MinigameAction[] = []
  constructor(readonly success: () => void, readonly failure: () => void, private readonly close: () => void, private readonly onAction?: (action: MinigameAction) => void) {}
  escape(): void { this.close() }
  mouseNumber(value: number): void { const action = { kind: 'number' as const, value }; this.actions.push(action); this.onAction?.(action) }
  mouseTiming(value: number): void { const action = { kind: 'timing' as const, value }; this.actions.push(action); this.onAction?.(action) }
}
