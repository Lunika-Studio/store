declare module 'opentype.js' {
  export interface PathCommand {
    type: 'M' | 'L' | 'Q' | 'C' | 'Z'
    x?: number
    y?: number
    x1?: number
    y1?: number
    x2?: number
    y2?: number
  }
  export interface BoundingBox { x1: number; y1: number; x2: number; y2: number }
  export interface Path { commands: PathCommand[]; getBoundingBox: () => BoundingBox }
  export interface Glyph {
    advanceWidth?: number
    getPath: (x: number, y: number, fontSize: number) => Path
  }
  export interface Font {
    unitsPerEm: number
    getPath: (text: string, x: number, y: number, fontSize: number) => Path
    charToGlyph: (char: string) => Glyph
    /** Selisih kerning dalam unit font; bisa melempar error untuk tabel yang tidak didukung. */
    getKerningValue: (left: Glyph, right: Glyph) => number
  }
  export function parse(buffer: ArrayBuffer): Font
}
