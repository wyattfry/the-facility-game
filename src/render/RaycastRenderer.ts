import Phaser from 'phaser'
import { castView } from '../raycast/castView'
import type { FacilityMap, Position } from '../world/types'
import { materialPalette } from './materials'
import { projectBillboard, projectWallSlice, visibleBillboardSegments, type BillboardProjection, type ProjectionCamera } from './spriteProjection'

export type PropArt = 'transmitter' | 'food' | 'toilet'

export interface Billboard extends Position {
  id?: string
  scale?: number
  color: number
  kind: 'guard' | 'pickup' | 'prop'
  art?: PropArt
}

export class RaycastRenderer {
  readonly depthBuffer: number[] = []
  private readonly graphics: Phaser.GameObjects.Graphics
  private readonly width: number
  private readonly height: number
  private readonly fov = Math.PI / 3

  constructor(scene: Phaser.Scene, width = 320, height = 180) {
    this.width = width
    this.height = height
    this.graphics = scene.add.graphics()
  }

  render(map: FacilityMap, camera: ProjectionCamera, billboards: Billboard[]): void {
    const g = this.graphics
    const horizon = this.height / 2 + (camera.pitch ?? 0)
    g.clear()
    g.fillStyle(0x111d2b).fillRect(0, 0, this.width, horizon)
    g.fillStyle(0x17191d).fillRect(0, horizon, this.width, this.height - horizon)
    g.fillStyle(0x263340, 0.45).fillRect(0, horizon - 2, this.width, 4)

    const rays = castView(map, camera, camera.facing, { columns: this.width, fov: this.fov, maxDistance: 30 })
    for (const ray of rays) {
      this.depthBuffer[ray.column] = ray.perpendicularDistance
      if (!ray.result.hit) continue
      const distance = Math.max(ray.perpendicularDistance, 0.001)
      const { height: wallHeight, top } = projectWallSlice(distance, this.height, camera.pitch)
      const palette = materialPalette(ray.result.material)
      const stripe = Math.floor(ray.result.textureX * 8) % 2 === 0
      const color = stripe ? palette.base : palette.accent
      const shade = ray.result.side === 'horizontal' ? 0.7 : 1
      g.fillStyle(color, shade).fillRect(ray.column, top, 1, wallHeight)
      if (ray.column % 16 === 0) g.fillStyle(0x9bd7de, 0.18).fillRect(ray.column, top, 1, wallHeight)
    }

    const projected = billboards
      .map((sprite) => ({ sprite, projection: projectBillboard(sprite, camera, { width: this.width, height: this.height, fov: this.fov }) }))
      .filter((item): item is typeof item & { projection: NonNullable<typeof item.projection> } => item.projection !== null)
      .sort((a, b) => b.projection.perpendicularDistance - a.projection.perpendicularDistance)

    for (const { sprite, projection } of projected) {
      if (sprite.kind === 'prop' && sprite.art) {
        this.drawVolumetricProp(sprite, projection)
        continue
      }
      const h = Math.min(projection.height * (sprite.scale ?? 1), this.height * 0.8)
      const scale = h / projection.height
      const w = projection.width * scale
      const x = projection.screenX - w / 2
      const y = projection.screenY - h / 2
      const scaledProjection = { ...projection, width: w }
      for (const segment of visibleBillboardSegments(scaledProjection, this.depthBuffer, this.width)) {
        const drawStart = Math.max(segment.start, x)
        const drawEnd = Math.min(segment.end, x + w)
        const stripWidth = drawEnd - drawStart
        if (stripWidth <= 0) continue
        g.fillStyle(0x05080b, 0.8).fillRect(drawStart, y - 2, stripWidth, h + 4)
        g.fillStyle(sprite.color).fillRect(drawStart, y, stripWidth, h)
        const visorStart = Math.max(drawStart, x + w * 0.2)
        const visorEnd = Math.min(drawEnd, x + w * 0.8)
        if (visorEnd > visorStart) {
          g.fillStyle(sprite.kind === 'guard' ? 0x9eeaff : 0xffffff)
            .fillRect(visorStart, y + h * 0.18, visorEnd - visorStart, Math.max(1, h * 0.08))
        }
      }
    }
  }

  // Draw a prop as a chunky volumetric object: each box gets a lit front, a
  // shaded right side, and a lighter top face for a solid 3D read. Camera-facing,
  // so it grows as you approach and never distorts. Occlusion is per-object —
  // skipped entirely if the prop's center column sits behind a nearer wall.
  private drawVolumetricProp(sprite: Billboard, projection: BillboardProjection): void {
    const art = sprite.art
    if (!art) return
    const g = this.graphics
    const h = Math.min(projection.height * (sprite.scale ?? 1), this.height * 0.8)
    const scale = h / projection.height
    const w = projection.width * scale
    const x = projection.screenX - w / 2
    const y = projection.screenY - h / 2

    const centerColumn = Math.round(projection.screenX)
    if (centerColumn < 0 || centerColumn >= this.width) return
    if (projection.perpendicularDistance >= (this.depthBuffer[centerColumn] ?? Infinity)) return

    const dpx = w * 0.24 // isometric depth offset toward the right
    const dpy = h * 0.12 // isometric depth offset upward
    const model = ART_3D[art]

    for (const box of model.boxes) {
      const px = x + box.fx * w
      const py = y + box.fy * h
      const pw = box.fw * w
      const ph = box.fh * h
      g.fillStyle(box.top).fillPoints([
        { x: px, y: py }, { x: px + pw, y: py },
        { x: px + pw + dpx, y: py - dpy }, { x: px + dpx, y: py - dpy },
      ], true)
      g.fillStyle(box.side).fillPoints([
        { x: px + pw, y: py }, { x: px + pw + dpx, y: py - dpy },
        { x: px + pw + dpx, y: py + ph - dpy }, { x: px + pw, y: py + ph },
      ], true)
      g.fillStyle(box.front).fillRect(px, py, pw, ph)
    }
    for (const flat of model.flats) {
      g.fillStyle(flat.color, flat.alpha ?? 1)
        .fillRect(x + flat.fx * w, y + flat.fy * h, flat.fw * w, Math.max(1, flat.fh * h))
    }
  }
}

interface Box3D { fx: number; fy: number; fw: number; fh: number; front: number; top: number; side: number }
interface Flat3D { fx: number; fy: number; fw: number; fh: number; color: number; alpha?: number }
interface Model3D { boxes: Box3D[]; flats: Flat3D[] }

// Volumetric prop models in fractional coords (fx/fw across width, fy/fh down
// height). Boxes are authored back-to-front; flats are decals on the front face.
const ART_3D: Record<PropArt, Model3D> = {
  transmitter: {
    boxes: [
      { fx: 0.46, fy: 0.12, fw: 0.06, fh: 0.36, front: 0x8fdfe8, top: 0xd6faff, side: 0x4f9aa6 }, // antenna
      { fx: 0.26, fy: 0.46, fw: 0.46, fh: 0.4, front: 0x1b6b7a, top: 0x36a4b6, side: 0x0e3d47 },  // router body
    ],
    flats: [
      { fx: 0.32, fy: 0.54, fw: 0.34, fh: 0.06, color: 0x9ff6ff },            // status bar
      { fx: 0.32, fy: 0.66, fw: 0.1, fh: 0.05, color: 0x6be0a0 },             // led
      { fx: 0.6, fy: 0.18, fw: 0.14, fh: 0.05, color: 0xbff4ff, alpha: 0.8 }, // signal arc 1
      { fx: 0.68, fy: 0.1, fw: 0.2, fh: 0.05, color: 0xbff4ff, alpha: 0.5 },  // signal arc 2
    ],
  },
  food: {
    boxes: [
      { fx: 0.12, fy: 0.6, fw: 0.76, fh: 0.18, front: 0xb7bcc4, top: 0xdfe3e8, side: 0x82868d },  // tray
      { fx: 0.22, fy: 0.42, fw: 0.24, fh: 0.2, front: 0xd6675b, top: 0xf08b7f, side: 0x9c4239 },  // red portion
      { fx: 0.54, fy: 0.44, fw: 0.22, fh: 0.18, front: 0x7fbf6a, top: 0xa6e08c, side: 0x53823f }, // green portion
    ],
    flats: [
      { fx: 0.44, fy: 0.5, fw: 0.1, fh: 0.12, color: 0xe6c15a }, // side dish
    ],
  },
  toilet: {
    boxes: [
      { fx: 0.28, fy: 0.1, fw: 0.44, fh: 0.26, front: 0xd7e2e6, top: 0xf1f8fa, side: 0x9fb2b8 }, // tank
      { fx: 0.28, fy: 0.46, fw: 0.44, fh: 0.4, front: 0xc4d2d7, top: 0xe4eef1, side: 0x8ea1a7 }, // bowl
    ],
    flats: [
      { fx: 0.24, fy: 0.42, fw: 0.52, fh: 0.08, color: 0xf3f8fa }, // seat rim
      { fx: 0.36, fy: 0.52, fw: 0.28, fh: 0.18, color: 0x8fb0b8 }, // bowl water
    ],
  },
}
