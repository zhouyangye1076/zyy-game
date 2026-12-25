/**
 * Namespaced Save Storage Manager for GBA Retro SDK
 */

export class SaveManager<T> {
  private storageKey: string;

  constructor(namespace: string) {
    this.storageKey = `gba_sdk_${namespace}`;
  }

  public exists(): boolean {
    try {
      return localStorage.getItem(this.storageKey) !== null;
    } catch {
      return false;
    }
  }

  public save(data: T): boolean {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  public load(): T | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  public clear() {
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // ignore
    }
  }
}
