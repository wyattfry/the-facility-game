import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader'
import type { Scene } from '@babylonjs/core/scene'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import '@babylonjs/loaders/glTF'

// Kenney building-kit tiles are authored on a 2m grid, floor centered at origin.
const TILE = 2

interface Placement { file: string; x: number; z: number; rotationY?: number; y?: number }

// Floor tiles are modeled centered on y=0 (spanning -1..1), so they're
// dropped by half a tile to put the top face at y=0. Walls sit on top of the
// floor spanning 0..2.4. Roof tiles are a thin slab spanning 0..0.1 locally,
// so they sit directly at wall-top height with no extra offset.
const WALL_HEIGHT = 2.4
const TILE_HALF_HEIGHT = 1
const Y_OFFSET: Record<string, number> = {
  'floor.glb': -TILE_HALF_HEIGHT,
  'roof-flat-center.glb': WALL_HEIGHT,
}

async function placeTile(scene: Scene, parent: TransformNode, { file, x, z, rotationY, y }: Placement): Promise<void> {
  const result = await ImportMeshAsync(`/assets/building/${file}`, scene)
  const root = new TransformNode(`${file}-${x}-${z}`, scene)
  root.parent = parent
  root.position = new Vector3(x * TILE, y ?? Y_OFFSET[file] ?? 0, z * TILE)
  if (rotationY) root.rotation.y = rotationY
  for (const mesh of result.meshes) {
    if (mesh.parent === null) mesh.parent = root
  }
}

// Builds a simple rectangular room (widthTiles x depthTiles) out of the Kenney
// building kit: floor tiles, perimeter walls with a doorway gap and one window,
// corner posts, and a flat roof. Returns the door's world position so the
// player can spawn there. Perimeter walls run along the inner edge tiles only
// (excluding corners, which get dedicated corner pieces) to avoid overlap.
export async function buildRoom(scene: Scene, widthTiles: number, depthTiles: number): Promise<Vector3> {
  const room = new TransformNode('room', scene)
  const jobs: Promise<void>[] = []
  const doorX = Math.floor(widthTiles / 2)
  const lastX = widthTiles - 1
  const lastZ = depthTiles - 1

  for (let x = 0; x < widthTiles; x++) {
    for (let z = 0; z < depthTiles; z++) {
      jobs.push(placeTile(scene, room, { file: 'floor.glb', x, z }))
      jobs.push(placeTile(scene, room, { file: 'roof-flat-center.glb', x, z }))
    }
  }

  // wall.glb's mesh is a thin panel spanning its local Z axis (X is the thin
  // edge), so walls running along the X axis (front/back) need a 90° yaw to
  // present their long face; walls running along Z (sides) use the default.
  // Corner tiles get a plain wall.glb in each orientation (rather than the
  // dedicated L-shaped corner piece, whose footprint didn't line up cleanly
  // with neighboring wall tiles) — the two thin panels crossing at 90° close
  // the corner with no visible gap.
  for (let x = 0; x <= lastX; x++) {
    const isDoor = x === doorX
    const frontFile = isDoor ? 'wall-doorway-square.glb' : x === 2 ? 'wall-window-square.glb' : 'wall.glb'
    jobs.push(placeTile(scene, room, { file: frontFile, x, z: 0, rotationY: Math.PI / 2 }))
    jobs.push(placeTile(scene, room, { file: 'wall.glb', x, z: lastZ, rotationY: Math.PI / 2 }))
  }
  for (let z = 0; z <= lastZ; z++) {
    jobs.push(placeTile(scene, room, { file: 'wall.glb', x: 0, z }))
    jobs.push(placeTile(scene, room, { file: 'wall.glb', x: lastX, z }))
  }

  await Promise.all(jobs)
  return new Vector3(doorX * TILE, 0, -TILE)
}
