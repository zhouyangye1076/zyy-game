/**
 * HGSS / NDS Overworld Animated Multi-Directional Sprite Manager
 * Loads 8-directional Walk/Attack/Hurt sprite sheets (Rows: 0=S, 1=SE, 2=E, 3=NE, 4=N, 5=NW, 6=W, 7=SW)
 * plus HeartGold/SoulSilver portraits and trainer portraits.
 */

export interface PMDAnimSpec {
  fw: number;
  fh: number;
  frames: number;
  /** Per-direction (rows 0..7) calibrated [centerX, footY, bodyH] in native sprite pixels */
  anchors?: [number, number, number][];
}

export interface PMDSpeciesManifest {
  Walk?: PMDAnimSpec;
  Attack?: PMDAnimSpec;
  Hurt?: PMDAnimSpec;
}

const SPRITE_ASSET_REV = 'v2';

/** Normalizes public asset paths so they resolve under `/` AND GitHub Pages `/<repo>/` subpaths! */
export function resolvePublicAssetUrl(path: string): string {
  if (/^(https?:|data:|blob:|\.\/)/.test(path)) return path;
  return `./${path.replace(/^\/+/, '')}`;
}

class RetroAssetManager {
  private manifest: Record<string, PMDSpeciesManifest> | null = null;
  private manifestLoading = false;
  private images = new Map<string, HTMLImageElement>();
  private loading = new Set<string>();

  public ensureManifest() {
    if (this.manifest || this.manifestLoading) return;
    this.manifestLoading = true;
    fetch(resolvePublicAssetUrl(`assets/pmd/manifest.json?${SPRITE_ASSET_REV}`))
      .then((r) => r.json())
      .then((data) => {
        this.manifest = data;
      })
      .catch(() => {
        this.manifest = {};
      });
  }

  public getAnimMeta(dexNo: number, anim: 'Walk' | 'Attack' | 'Hurt'): PMDAnimSpec | null {
    this.ensureManifest();
    if (!this.manifest) return null;
    const entry = this.manifest[String(dexNo)];
    if (!entry) return null;
    return entry[anim] ?? entry.Walk ?? null;
  }

  public getSheet(dexNo: number, anim: 'Walk' | 'Attack' | 'Hurt'): HTMLImageElement | null {
    const meta = this.getAnimMeta(dexNo, anim);
    const actualAnim =
      this.manifest?.[String(dexNo)]?.[anim] ? anim : 'Walk';
    if (!meta) return null;
    return this.getImage(`assets/pmd/${dexNo}/${actualAnim}.png?${SPRITE_ASSET_REV}`);
  }

  public getHGSSPortraitUrl(dexNo: number): string {
    return resolvePublicAssetUrl(`assets/hgss/${dexNo}.png?${SPRITE_ASSET_REV}`);
  }

  public getImage(rawPath: string): HTMLImageElement | null {
    const path = resolvePublicAssetUrl(rawPath);
    const existing = this.images.get(path);
    if (existing) {
      return existing.complete && existing.naturalWidth > 0 ? existing : null;
    }
    if (!this.loading.has(path)) {
      this.loading.add(path);
      const img = new Image();
      img.src = path;
      this.images.set(path, img);
    }
    return null;
  }

  public preloadSpecies(dexNumbers: number[]) {
    this.ensureManifest();
    for (const d of dexNumbers) {
      this.getImage(`assets/pmd/${d}/Walk.png?${SPRITE_ASSET_REV}`);
      this.getImage(`assets/pmd/${d}/Attack.png?${SPRITE_ASSET_REV}`);
      this.getImage(this.getHGSSPortraitUrl(d));
    }
  }
}

export const assets = new RetroAssetManager();
