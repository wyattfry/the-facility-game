import Phaser from 'phaser'
import { castView } from '../raycast/castView'
import type { FacilityMap, Position } from '../world/types'
import { materialPalette } from './materials'
import { projectBillboard, projectWallSlice, visibleBillboardSegments, type ProjectionCamera } from './spriteProjection'

export interface Billboard extends Position {
  id?: string
  scale?: number
  color: number
  kind: 'guard' | 'pickup' | 'prop'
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
}
