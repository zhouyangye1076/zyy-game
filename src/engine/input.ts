import { GBAKey, PointerState } from './types';

const KEY_BINDINGS: Record<string, GBAKey> = {
  ArrowUp: 'UP',
  KeyW: 'UP',
  ArrowDown: 'DOWN',
  KeyS: 'DOWN',
  ArrowLeft: 'LEFT',
  KeyA: 'LEFT',
  ArrowRight: 'RIGHT',
  KeyD: 'RIGHT',
  KeyZ: 'A',
  Enter: 'A',
  KeyJ: 'A',
  KeyX: 'B',
  Escape: 'B',
  Backspace: 'B',
  KeyK: 'B',
  KeyQ: 'L',
  KeyE: 'R',
  Space: 'START',
  Tab: 'SELECT',
};

const DIR_KEYS: GBAKey[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

export class GBAInput {
  private held = new Set<GBAKey>();
  /** Ordered stack of currently held directional keys (most-recently pressed wins cleanly!) */
  private dirStack: GBAKey[] = [];
  private repeatTimers = new Map<GBAKey, number>();
  private pressedBuffer = new Set<GBAKey>();
  private framePressed = new Set<GBAKey>();
  private frameRepeated = new Set<GBAKey>();

  public pointer: PointerState = {
    x: 560,
    y: 340,
    moved: false,
    justClicked: false,
    justRightClicked: false,
  };

  private pendingClick = false;
  private pendingRightClick = false;
  private pendingMove = false;
  private rightDownPos: { x: number; y: number } | null = null;
  private onFirstInteract?: () => void;
  private interacted = false;

  constructor(canvas: HTMLCanvasElement, onFirstInteract?: () => void) {
    this.onFirstInteract = onFirstInteract;

    window.addEventListener('keydown', (e) => {
      const mapped = KEY_BINDINGS[e.code];
      if (mapped) {
        e.preventDefault();
        this.notifyInteract();
        if (!this.held.has(mapped)) {
          this.pressedBuffer.add(mapped);
          this.held.add(mapped);
          if (DIR_KEYS.includes(mapped)) {
            this.dirStack = this.dirStack.filter((k) => k !== mapped);
            this.dirStack.push(mapped);
            // Authentic GBA cartridge auto-repeat: 0.18s initial delay, then 0.068s rapid repeat!
            this.repeatTimers.set(mapped, 0.18);
          }
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const mapped = KEY_BINDINGS[e.code];
      if (mapped) {
        this.held.delete(mapped);
        this.repeatTimers.delete(mapped);
        if (DIR_KEYS.includes(mapped)) {
          this.dirStack = this.dirStack.filter((k) => k !== mapped);
        }
      }
    });

    window.addEventListener('blur', () => {
      this.held.clear();
      this.dirStack = [];
      this.repeatTimers.clear();
    });

    const updateCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.pointer.x = Math.max(
        0,
        Math.min(canvas.width - 1, ((clientX - rect.left) / rect.width) * canvas.width)
      );
      this.pointer.y = Math.max(
        0,
        Math.min(canvas.height - 1, ((clientY - rect.top) / rect.height) * canvas.height)
      );
    };

    canvas.addEventListener('mousemove', (e) => {
      updateCoords(e.clientX, e.clientY);
      this.pendingMove = true;
    });

    canvas.addEventListener('mousedown', (e) => {
      this.notifyInteract();
      updateCoords(e.clientX, e.clientY);
      if (e.button === 0) {
        this.pendingClick = true;
      } else if (e.button === 2) {
        this.rightDownPos = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 2 && this.rightDownPos) {
        const dist = Math.hypot(e.clientX - this.rightDownPos.x, e.clientY - this.rightDownPos.y);
        this.rightDownPos = null;
        if (dist < 6) {
          this.pendingRightClick = true;
          this.pressedBuffer.add('B');
        }
      }
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private notifyInteract() {
    if (!this.interacted) {
      this.interacted = true;
      this.onFirstInteract?.();
    }
  }

  public triggerKey(key: GBAKey) {
    this.pressedBuffer.add(key);
  }

  public beginFrame(dt = 0.016) {
    this.framePressed.clear();
    this.frameRepeated.clear();

    for (const k of this.pressedBuffer) {
      this.framePressed.add(k);
    }
    this.pressedBuffer.clear();

    // Update active held-direction auto-repeat timer for the latest held directional key!
    const topDir = this.dirStack[this.dirStack.length - 1];
    if (topDir && this.held.has(topDir) && !this.framePressed.has(topDir)) {
      const rem = (this.repeatTimers.get(topDir) ?? 0.18) - dt;
      if (rem <= 0) {
        this.frameRepeated.add(topDir);
        this.repeatTimers.set(topDir, 0.068);
      } else {
        this.repeatTimers.set(topDir, rem);
      }
    }

    this.pointer.justClicked = this.pendingClick;
    this.pointer.justRightClicked = this.pendingRightClick;
    this.pointer.moved = this.pendingMove;
    this.pendingClick = false;
    this.pendingRightClick = false;
    this.pendingMove = false;
  }

  public justPressed(key: GBAKey): boolean {
    return this.framePressed.has(key);
  }

  /** True on initial keydown AND at steady 15Hz GBA auto-repeat while held down! */
  public justPressedOrRepeated(key: GBAKey): boolean {
    return this.framePressed.has(key) || this.frameRepeated.has(key);
  }

  public isHeld(key: GBAKey): boolean {
    return this.held.has(key);
  }

  /** Most-recently pressed active cardinal direction (or null if none held) */
  public getHeldDirection(): 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null {
    for (let i = this.dirStack.length - 1; i >= 0; i--) {
      const k = this.dirStack[i] as 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
      if (this.held.has(k)) return k;
    }
    return null;
  }
}
