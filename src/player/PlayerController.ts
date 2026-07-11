import type Phaser from 'phaser'
import type { FacilityMap, PlayerStart, Position } from '../world/types'
import { moveWithCollision } from '../world/collision'

export interface MovementInput {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  sprint: boolean
}

const WALK_SPEED = 2
const SPRINT_SPEED = 3.4
const MAX_FRAME_SECONDS = 0.05
const MAX_PITCH = 48
const PITCH_SENSITIVITY = 0.12

export function updatePitch(currentPitch: number, movementY: number): number {
  return Math.max(-MAX_PITCH, Math.min(MAX_PITCH, currentPitch - movementY * PITCH_SENSITIVITY))
}

export function movementForInput(input: MovementInput, facing: number, deltaSeconds: number): Position {
  const forward = Number(input.forward) - Number(input.backward)
  const strafe = Number(input.right) - Number(input.left)
  const length = Math.hypot(forward, strafe)
  if (length === 0) return { x: 0, y: 0 }
  const frameSeconds = Math.min(Math.max(deltaSeconds, 0), MAX_FRAME_SECONDS)
  const speed = input.sprint ? SPRINT_SPEED : WALK_SPEED
  const normalizedForward = forward / length
  const normalizedStrafe = strafe / length
  return {
    x: (Math.cos(facing) * normalizedForward - Math.sin(facing) * normalizedStrafe) * speed * frameSeconds,
    y: (Math.sin(facing) * normalizedForward + Math.cos(facing) * normalizedStrafe) * speed * frameSeconds,
  }
}

type ControlKeys = Record<'W' | 'A' | 'S' | 'D' | 'SHIFT' | 'ESC', Phaser.Input.Keyboard.Key>

export class PlayerController {
  readonly position: PlayerStart & { pitch: number }
  private readonly keys: ControlKeys
  private paused = true
  private readonly onPauseChange: (paused: boolean) => void
  private readonly pointerMove: (pointer: Phaser.Input.Pointer) => void
  private readonly pointerDown: () => void
  private readonly pointerLockChange: () => void
  private readonly escapeDown: () => void

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: FacilityMap,
    start: PlayerStart,
    onPauseChange: (paused: boolean) => void,
  ) {
    this.position = { ...start, pitch: 0 }
    const keyboard = scene.input.keyboard
    if (!keyboard) throw new Error('Keyboard input is unavailable')
    this.keys = keyboard.addKeys('W,A,S,D,SHIFT,ESC') as ControlKeys
    this.onPauseChange = onPauseChange

    this.pointerMove = (pointer) => {
      if (!this.paused && scene.input.mouse?.locked) {
        this.position.facing += pointer.movementX * 0.0025
        this.position.pitch = updatePitch(this.position.pitch, pointer.movementY)
      }
    }
    this.pointerDown = () => {
      scene.input.mouse?.requestPointerLock()
    }
    this.pointerLockChange = () => {
      const paused = !scene.input.mouse?.locked
      if (paused !== this.paused) {
        this.paused = paused
        this.onPauseChange(paused)
      }
    }
    this.escapeDown = () => {
      scene.input.mouse?.releasePointerLock()
      this.paused = true
      this.onPauseChange(true)
    }
    scene.input.on('pointermove', this.pointerMove)
    scene.input.on('pointerdown', this.pointerDown)
    document.addEventListener('pointerlockchange', this.pointerLockChange)
    this.keys.ESC.on('down', this.escapeDown)
    scene.events.once('shutdown', () => this.destroy())
  }

  update(deltaMs: number): boolean {
    if (this.paused) return false
    const movement = movementForInput({
      forward: this.keys.W.isDown,
      backward: this.keys.S.isDown,
      left: this.keys.A.isDown,
      right: this.keys.D.isDown,
      sprint: this.keys.SHIFT.isDown,
    }, this.position.facing, deltaMs / 1000)
    const next = moveWithCollision(this.map, this.position, movement, 0.2)
    const moved = next.x !== this.position.x || next.y !== this.position.y || movement.x !== 0 || movement.y !== 0
    this.position.x = next.x
    this.position.y = next.y
    return moved
  }

  returnTo(start: PlayerStart): void {
    this.position.x = start.x
    this.position.y = start.y
    this.position.facing = start.facing
    this.position.pitch = 0
  }

  private destroy(): void {
    this.scene.input.off('pointermove', this.pointerMove)
    this.scene.input.off('pointerdown', this.pointerDown)
    document.removeEventListener('pointerlockchange', this.pointerLockChange)
    this.keys.ESC.off('down', this.escapeDown)
    const keyboard = this.scene.input.keyboard
    if (keyboard) for (const key of Object.values(this.keys)) keyboard.removeKey(key)
  }
}
