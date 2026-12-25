/**
 * Reusable GBA Retro SDK - Core Types
 * Designed to be game-agnostic so future GBA-style games can reuse display, input, audio & scene stack.
 */

export type GBAKey = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'A' | 'B' | 'L' | 'R' | 'START' | 'SELECT';

export const GBA_WIDTH = 480;
export const GBA_HEIGHT = 320;

export interface PointerState {
  x: number;
  y: number;
  moved: boolean;
  justClicked: boolean;
  justRightClicked: boolean;
}

export interface GBAScene {
  onEnter?(): void;
  onExit?(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
}
