import { GBA_WIDTH, GBA_HEIGHT } from './types';

export type WindowTheme = 'dark' | 'parchment' | 'gold' | 'crimson' | 'emerald';

const THEMES: Record<WindowTheme, { bg: string; outer: string; inner: string; text: string }> = {
  dark: { bg: 'rgba(20, 24, 42, 0.94)', outer: '#111424', inner: '#6e7db8', text: '#f4f6ff' },
  parchment: { bg: '#f5f0dc', outer: '#322b22', inner: '#b89f72', text: '#241f18' },
  gold: { bg: 'rgba(34, 28, 18, 0.95)', outer: '#1a1408', inner: '#e8c15a', text: '#fff7dc' },
  crimson: { bg: 'rgba(46, 16, 24, 0.94)', outer: '#1f080e', inner: '#e05a74', text: '#ffeef2' },
  emerald: { bg: 'rgba(16, 38, 32, 0.94)', outer: '#0a1c17', inner: '#4fd19c', text: '#eafff6' },
};

export class GBADisplay {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  public lcdEnabled = true;
  private lcdPatternCanvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = GBA_WIDTH;
    this.canvas.height = GBA_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D not supported');
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;

    // Pre-bake subtle GBA LCD pixel grid overlay
    this.lcdPatternCanvas = document.createElement('canvas');
    this.lcdPatternCanvas.width = GBA_WIDTH;
    this.lcdPatternCanvas.height = GBA_HEIGHT;
    const lctx = this.lcdPatternCanvas.getContext('2d')!;
    lctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
    for (let y = 0; y < GBA_HEIGHT; y += 2) {
      lctx.fillRect(0, y, GBA_WIDTH, 1);
    }
    lctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    for (let x = 0; x < GBA_WIDTH; x += 2) {
      lctx.fillRect(x, 0, 1, GBA_HEIGHT);
    }
  }

  public clear(color = '#121524') {
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, GBA_WIDTH, GBA_HEIGHT);
  }

  public present() {
    if (this.lcdEnabled) {
      this.ctx.drawImage(this.lcdPatternCanvas, 0, 0);
    }
  }
}

export function drawGBAWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: WindowTheme = 'dark'
) {
  const t = THEMES[theme];
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.fillRect(rx + 2, ry + 2, rw, rh);

  // Outer pixel border (clipped corners for authentic GBA look)
  ctx.fillStyle = t.outer;
  ctx.fillRect(rx + 1, ry, rw - 2, rh);
  ctx.fillRect(rx, ry + 1, rw, rh - 2);

  // Inner highlight border
  ctx.fillStyle = t.inner;
  ctx.fillRect(rx + 2, ry + 1, rw - 4, rh - 2);
  ctx.fillRect(rx + 1, ry + 2, rw - 2, rh - 4);

  // Body fill
  ctx.fillStyle = t.bg;
  ctx.fillRect(rx + 3, ry + 3, rw - 6, rh - 6);
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = '#ffffff',
  size = 12,
  align: CanvasTextAlign = 'left',
  shadow = true,
  bold = true
) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Noto Sans SC", "Microsoft YaHei", monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const rx = Math.round(x);
  const ry = Math.round(y);
  if (shadow) {
    ctx.fillStyle = 'rgba(10, 10, 18, 0.88)';
    ctx.fillText(text, rx + 1, ry + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, rx, ry);
}

export function drawHPBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  current: number,
  max: number,
  showLabel = false
) {
  const ratio = Math.max(0, Math.min(1, max > 0 ? current / max : 0));
  const rx = Math.round(x);
  const ry = Math.round(y);

  ctx.fillStyle = '#181a24';
  ctx.fillRect(rx, ry, w, h);
  ctx.fillStyle = '#3a3f54';
  ctx.fillRect(rx + 1, ry + 1, w - 2, h - 2);

  const fillW = Math.round((w - 2) * ratio);
  let barColor = '#3ce068';
  let hiColor = '#7aff9e';
  if (ratio <= 0.22) {
    barColor = '#e83b3b';
    hiColor = '#ff7d7d';
  } else if (ratio <= 0.5) {
    barColor = '#f2be30';
    hiColor = '#ffe47a';
  }

  if (fillW > 0) {
    ctx.fillStyle = barColor;
    ctx.fillRect(rx + 1, ry + 1, fillW, h - 2);
    if (h >= 5) {
      ctx.fillStyle = hiColor;
      ctx.fillRect(rx + 1, ry + 1, fillW, 1);
    }
  }

  if (showLabel) {
    drawText(ctx, `${Math.max(0, Math.ceil(current))}/${max}`, rx + w / 2, ry - 1, '#ffffff', 9, 'center', true);
  }
}

export function drawExpBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  exp: number,
  maxExp = 100
) {
  const ratio = Math.max(0, Math.min(1, exp / maxExp));
  ctx.fillStyle = '#141826';
  ctx.fillRect(x, y, w, h);
  const fillW = Math.round((w - 2) * ratio);
  if (fillW > 0) {
    ctx.fillStyle = '#45c6ff';
    ctx.fillRect(x + 1, y + 1, fillW, h - 2);
  }
}

export function inRect(px: number, py: number, x: number, y: number, w: number, h: number): boolean {
  return px >= x && px <= x + w && py >= y && py <= y + h;
}
