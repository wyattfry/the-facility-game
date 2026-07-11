import type { WallMaterial } from '../world/types'

export interface MaterialPalette {
  base: number
  accent: number
}

const palettes: Record<string, MaterialPalette> = {
  'detention-wall': { base: 0x38546b, accent: 0x6d91a3 },
  'security-door': { base: 0x69464d, accent: 0xd6675b },
}

export function materialPalette(material?: WallMaterial): MaterialPalette {
  return palettes[material?.id ?? ''] ?? { base: 0x48515c, accent: 0x7c8a98 }
}
