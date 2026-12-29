import { assets } from '../engine/assets';
import { CHARACTERS } from '../game/data/characters';
import { BattleUnit, Facing, PropType, TerrainType, TileCell } from './types';

/**
 * Unified-Texel Fullscreen Nintendo DS (HeartGold/SoulSilver & Platinum) Renderer!
 * - Strict 1:1 Square Tile Grid (`NDS_BASE_TILE = 88px` at zoom=1.0 -> ~3x native 32px HGSS sheet!).
 * - Every ground tile, boulder, tree, cottage, PokéCenter, Lab, Gym, Human Trainer, and Pokémon
 *   renders at ONE unified pixel density (`texelScale = tilePx / 32`) so art style is 100% cohesive
 *   and characters appear large, crisp, and immersive (`120px–160px` tall on fullscreen!).
 */

export const NDS_TILE_SIZE = 88;
export const NDS_ELEV_PX = 34;

export interface NDSCamera {
  focusX: number;
  focusY: number;
  /** Smoothly interpolated elevation focus so camera NEVER snaps 34px vertically when crossing cliff edges! */
  focusH?: number;
  targetFocusX?: number;
  targetFocusY?: number;
  panOffsetX: number;
  panOffsetY: number;
  zoom: number;
  shakeX: number;
  shakeY: number;
}

export const TERRAIN_NAMES: Record<TerrainType, string> = {
  grass: '苍苔古原',
  tall_grass: '荒原芦苇丛 (掩护减伤+15%)',
  road: '古驿车辙道',
  town_floor: '沧桑城塞砖',
  cave_floor: '幽窟岩地',
  mine_floor: '炭坑古矿道',
  ice_slide: '凛冽冰河 (踏上直线滑行)',
  stairs: '古石阶梯',
  bridge: '战地杉木桥',
  water: '寒江沧水',
  rock: '烽燧岩台',
  snow: '朔北冻雪',
  lava: '地脉熔岩',
  sand: '河滩沙洲',
  gym_floor: '城楼演武砖 (城塞减伤+12%)',
  galactic_floor: '黑铁要塞板',
  electric_tile: '烽燧导流板',
  heal_spring: '军营灵泉 (回合回血)',
  ruin: '古神殿石坪 (古砦减伤+12%)',
  distortion: '断界浮岩',
  switch_off: '古石板机关 (未触发)',
  switch_on: '古石板机关 (已激活)',
  warp_cyan: '要塞传送阵 (苍蓝)',
  warp_gold: '要塞传送阵 (古铜)',
  iron_gate: '城塞铁闸门',
  portal_mat: '古道界碑出口',
};

export function preloadNDSTileset() {
  const tileFiles = [
    'grass_0.png', 'grass_1.png', 'grass_2.png',
    'flower_orange.png', 'flower_white.png', 'tall_grass.png',
    'dirt_autotile.png', 'sand_autotile.png', 'sand_0.png', 'sand_1.png',
    'town_autotile.png', 'town_brick.png', 'town_stone.png', 'gym_floor.png',
    'galactic_floor.png', 'electric_tile.png', 'ruin_floor.png',
    'cave_floor.png', 'mine_floor.png', 'ice_slide.png',
    'switch_off.png', 'switch_on.png', 'warp_cyan.png', 'warp_gold.png',
    'iron_gate.png', 'portal_mat.png', 'lava_0.png', 'lava_1.png', 'distortion_0.png',
    'snow_0.png', 'snow_1.png', 'rock_autotile.png', 'rock_0.png',
    'cliff_rock_front.png', 'cliff_grass_front.png',
    'stairs_stone.png', 'stairs_wide.png', 'stairs_gold.png',
    'bridge_v.png', 'bridge_h.png', 'bridge_deck.png',
    'water_autotile.png', 'water_0.png', 'water_deep_0.png', 'water_deep_1.png',
    'heal_spring.png', 'ledge_s.png',
  ];
  for (const f of tileFiles) {
    assets.getImage(`/assets/tiles/${f}`);
  }
}

export function worldToScreenNDS(
  gx: number,
  gy: number,
  height: number,
  viewW: number,
  viewH: number,
  cam: NDSCamera,
  tiles?: TileCell[][]
): { sx: number; sy: number } {
  const z = cam.zoom;
  const ts = Math.round(NDS_TILE_SIZE * z);
  const focusH =
    cam.focusH !== undefined
      ? cam.focusH
      : tiles?.[Math.round(cam.focusY)]?.[Math.round(cam.focusX)]?.height ?? 1;

  const centerSx = Math.round(viewW * 0.5 + cam.panOffsetX + cam.shakeX);
  const centerSy = Math.round(viewH * 0.5 + cam.panOffsetY + cam.shakeY);
  const camPxX = Math.round((cam.focusX + 0.5) * ts);
  const camPxY = Math.round((cam.focusY + 0.5) * ts);

  const sx = centerSx + Math.round(gx * ts) - camPxX;
  const sy =
    centerSy +
    Math.round(gy * ts) -
    camPxY -
    Math.round((height - focusH) * NDS_ELEV_PX * z);

  return { sx, sy };
}

export function pickNDSTileAtScreen(
  px: number,
  py: number,
  tiles: TileCell[][],
  cam: NDSCamera,
  viewW: number,
  viewH: number
): { x: number; y: number } | null {
  const mapH = tiles.length;
  const mapW = tiles[0]?.length || 0;
  const ts = Math.round(NDS_TILE_SIZE * cam.zoom);

  const minX = Math.max(0, Math.floor(cam.focusX - viewW / ts - 2));
  const maxX = Math.min(mapW - 1, Math.ceil(cam.focusX + viewW / ts + 2));
  const minY = Math.max(0, Math.floor(cam.focusY - viewH / ts - 3));
  const maxY = Math.min(mapH - 1, Math.ceil(cam.focusY + viewH / ts + 4));

  for (let y = maxY; y >= minY; y--) {
    for (let x = minX; x <= maxX; x++) {
      const h = tiles[y][x].height;
      const { sx, sy } = worldToScreenNDS(x, y, h, viewW, viewH, cam, tiles);
      if (px >= sx && px < sx + ts && py >= sy && py < sy + ts) {
        return { x, y };
      }
    }
  }
  return null;
}

function hashTile(x: number, y: number): number {
  let n = x * 374761393 + y * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) % 100;
}

function isRoadLike(t: TerrainType | undefined): boolean {
  return (
    t === 'road' ||
    t === 'town_floor' ||
    t === 'stairs' ||
    t === 'bridge' ||
    t === 'gym_floor' ||
    t === 'portal_mat'
  );
}

export type NDSTileHighlight =
  | 'move'
  | 'target'
  | 'aoe'
  | 'threat'
  | 'arena_border'
  | 'arena_grid'
  | 'actor_spot'
  | 'defend_zone'
  | 'escape_zone'
  | 'seize_tile'
  | 'assassinate_target';

export function drawNDSTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  x: number,
  y: number,
  tiles: TileCell[][],
  cam: NDSCamera,
  tick: number,
  highlightType?: NDSTileHighlight
) {
  const cell = tiles[y][x];
  const z = cam.zoom;
  const ts = Math.round(NDS_TILE_SIZE * z);
  const elevStep = Math.round(NDS_ELEV_PX * z);
  const h = hashTile(x, y);

  ctx.imageSmoothingEnabled = false;

  const drawImgTile = (file: string, dx = sx, dy = sy, dw = ts, dh = ts) => {
    const img = assets.getImage(`/assets/tiles/${file}`);
    if (img) {
      ctx.drawImage(img, dx, dy, dw, dh);
      return true;
    }
    return false;
  };

  // Draws the surrounding biome's seamless ground under rounded autotiles so corners NEVER show void or clash!
  const drawBiomeUnderlay = (preferSandNearWater = false) => {
    const nbs = [
      tiles[y - 1]?.[x]?.terrain,
      tiles[y + 1]?.[x]?.terrain,
      tiles[y]?.[x - 1]?.terrain,
      tiles[y]?.[x + 1]?.terrain,
    ];
    if (nbs.includes('snow') || nbs.includes('ice_slide')) {
      drawImgTile('snow_0.png');
    } else if (nbs.includes('cave_floor')) {
      drawImgTile('cave_floor.png');
    } else if (nbs.includes('mine_floor')) {
      drawImgTile('mine_floor.png');
    } else if (nbs.includes('distortion')) {
      drawImgTile('distortion_0.png');
    } else if (preferSandNearWater && nbs.includes('sand')) {
      drawImgTile('sand_0.png');
    } else {
      drawImgTile('grass_0.png');
    }
  };

  const draw9SliceAutotile = (autoFile: string, fallbackFile: string, samePred: (nx: number, ny: number) => boolean) => {
    const auto = assets.getImage(`/assets/tiles/${autoFile}`);
    if (!auto) {
      drawImgTile(fallbackFile);
      return;
    }
    const nSame = samePred(x, y - 1);
    const sSame = samePred(x, y + 1);
    const wSame = samePred(x - 1, y);
    const eSame = samePred(x + 1, y);
    const ax = !wSame && eSame ? 0 : wSame && !eSame ? 2 : 1;
    const ay = !nSame && sSame ? 0 : nSame && !sSame ? 2 : 1;
    ctx.drawImage(auto, ax * 32, ay * 32, 32, 32, sx, sy, ts, ts);
  };

  switch (cell.terrain) {
    case 'grass': {
      // Cohesive 2x2 Pokémon flower garden patches + painterly meadow tufts & forest-edge canopy shading!
      const clusterHash = hashTile(Math.floor(x / 2), Math.floor(y / 2));
      const variant =
        clusterHash < 5
          ? 'flower_orange.png'
          : clusterHash < 10
          ? 'flower_white.png'
          : h < 55
          ? 'grass_0.png'
          : h < 82
          ? 'grass_1.png'
          : 'grass_2.png';
      if (!drawImgTile(variant)) {
        ctx.fillStyle = '#587042';
        ctx.fillRect(sx, sy, ts, ts);
      }
      // Subtle weathered straw & moss flecks (no neon lime highlights)
      const pxG = Math.max(2, Math.round(ts / 32));
      if (clusterHash >= 10 && h % 9 === 0) {
        const bx = sx + ((h * 5) % Math.max(8, ts - pxG * 5)) + pxG * 2;
        const by = sy + ((h * 9) % Math.max(8, ts - pxG * 5)) + pxG * 2;
        ctx.fillStyle = 'rgba(148, 152, 96, 0.34)';
        ctx.fillRect(bx, by, pxG, pxG * 2);
      }
      break;
    }
    case 'tall_grass':
      drawImgTile('grass_0.png');
      drawImgTile('tall_grass.png');
      break;
    case 'road': {
      drawBiomeUnderlay(false);
      draw9SliceAutotile('dirt_autotile.png', 'grass_0.png', (nx, ny) =>
        isRoadLike(tiles[ny]?.[nx]?.terrain)
      );
      // Warm pixel pebble accents on country dirt trails
      if (h % 9 === 0) {
        const pxR = Math.max(2, Math.round(ts / 32));
        ctx.fillStyle = 'rgba(136, 108, 72, 0.42)';
        ctx.fillRect(sx + Math.round(ts * 0.28), sy + Math.round(ts * 0.62), pxR * 2, pxR);
        ctx.fillStyle = 'rgba(244, 226, 188, 0.45)';
        ctx.fillRect(sx + Math.round(ts * 0.64), sy + Math.round(ts * 0.34), pxR, pxR);
      }
      break;
    }
    case 'town_floor': {
      drawBiomeUnderlay(false);
      draw9SliceAutotile('town_autotile.png', 'town_brick.png', (nx, ny) => {
        const t = tiles[ny]?.[nx]?.terrain;
        return t === 'town_floor' || t === 'gym_floor' || t === 'portal_mat';
      });
      // Crisp GBA/NDS stone paving mortar seams & courtyard moss flecks
      const pxT = Math.max(2, Math.round(ts / 32));
      ctx.fillStyle = 'rgba(72, 82, 96, 0.22)';
      ctx.fillRect(sx + pxT * 2, sy + Math.round(ts * 0.5), ts - pxT * 4, pxT);
      ctx.fillRect(sx + Math.round(ts * ((x + y) % 2 === 0 ? 0.35 : 0.65)), sy + pxT * 2, pxT, Math.round(ts * 0.48));
      if (h % 13 === 0) {
        ctx.fillStyle = 'rgba(92, 148, 88, 0.35)';
        ctx.fillRect(sx + pxT * 4, sy + Math.round(ts * 0.5) - pxT, pxT * 2, pxT * 2);
      }
      break;
    }
    case 'cave_floor': {
      drawImgTile('cave_floor.png');
      const pxC = Math.max(2, Math.round(ts / 32));
      if (h % 6 === 0) {
        ctx.fillStyle = 'rgba(52, 40, 30, 0.38)';
        ctx.fillRect(sx + ((h * 3) % Math.max(8, ts - pxC * 6)), sy + ((h * 7) % Math.max(8, ts - pxC * 5)), pxC * 3, pxC);
      }
      if (h % 17 === 0) {
        ctx.fillStyle = 'rgba(184, 156, 118, 0.35)';
        ctx.fillRect(sx + Math.round(ts * 0.58), sy + Math.round(ts * 0.32), pxC * 2, pxC * 2);
      }
      break;
    }
    case 'mine_floor': {
      drawImgTile('mine_floor.png');
      const pxM = Math.max(2, Math.round(ts / 32));
      // Authentic Oreburgh coal-cart wooden sleepers & iron rail tracks along continuous mine shafts!
      const nMine = tiles[y - 1]?.[x]?.terrain === 'mine_floor' && !tiles[y - 1]?.[x]?.blocked;
      const sMine = tiles[y + 1]?.[x]?.terrain === 'mine_floor' && !tiles[y + 1]?.[x]?.blocked;
      if (nMine && sMine && x % 6 === 3) {
        ctx.fillStyle = '#4e3520';
        ctx.fillRect(sx + pxM * 5, sy + pxM * 6, ts - pxM * 10, pxM * 3);
        ctx.fillRect(sx + pxM * 5, sy + ts - pxM * 9, ts - pxM * 10, pxM * 3);
        ctx.fillStyle = '#9aa8b8';
        ctx.fillRect(sx + pxM * 8, sy, pxM * 2, ts);
        ctx.fillRect(sx + ts - pxM * 10, sy, pxM * 2, ts);
      } else if (h % 11 === 0) {
        ctx.fillStyle = 'rgba(32, 26, 24, 0.45)';
        ctx.fillRect(sx + pxM * 6, sy + pxM * 10, pxM * 3, pxM * 2);
        ctx.fillStyle = 'rgba(224, 168, 84, 0.38)';
        ctx.fillRect(sx + ts - pxM * 9, sy + pxM * 7, pxM * 2, pxM);
      }
      break;
    }
    case 'ice_slide': {
      drawImgTile('ice_slide.png');
      const pxI = Math.max(2, Math.round(ts / 32));
      const glint = (x + y + Math.floor(tick * 2)) % 5 === 0;
      ctx.fillStyle = glint ? 'rgba(255, 255, 255, 0.65)' : 'rgba(216, 246, 255, 0.35)';
      ctx.fillRect(sx + pxI * 5, sy + pxI * 7, pxI * 6, pxI);
      ctx.fillRect(sx + pxI * 9, sy + pxI * 11, pxI * 5, pxI);
      break;
    }
    case 'switch_off':
      drawBiomeUnderlay(false);
      drawImgTile('switch_off.png');
      break;
    case 'switch_on':
      drawBiomeUnderlay(false);
      drawImgTile('switch_on.png');
      break;
    case 'warp_cyan':
      drawBiomeUnderlay(false);
      drawImgTile('warp_cyan.png');
      break;
    case 'warp_gold':
      drawBiomeUnderlay(false);
      drawImgTile('warp_gold.png');
      break;
    case 'iron_gate':
      drawImgTile('galactic_floor.png');
      drawImgTile('iron_gate.png');
      break;
    case 'portal_mat':
      drawBiomeUnderlay(false);
      drawImgTile('portal_mat.png');
      break;
    case 'stairs': {
      drawBiomeUnderlay(false);
      const isGold = cell.regionId?.includes('spear') || cell.regionId?.includes('temple');
      drawImgTile(isGold ? 'stairs_gold.png' : 'stairs_wide.png');
      break;
    }
    case 'bridge': {
      drawImgTile('water_0.png');
      const horiz = tiles[y]?.[x - 1]?.terrain === 'bridge' || tiles[y]?.[x + 1]?.terrain === 'bridge';
      drawImgTile(horiz ? 'bridge_h.png' : 'bridge_v.png');
      // Wooden bridge pixel guardrail posts along river edges!
      const pxB = Math.max(2, Math.round(ts / 32));
      ctx.fillStyle = '#5c3a1e';
      if (horiz) {
        if (tiles[y - 1]?.[x]?.terrain !== 'bridge') {
          ctx.fillRect(sx, sy + pxB, ts, pxB * 2);
          ctx.fillStyle = '#a87848';
          ctx.fillRect(sx + pxB * 2, sy, pxB * 3, pxB * 3);
          ctx.fillRect(sx + ts - pxB * 5, sy, pxB * 3, pxB * 3);
        }
        if (tiles[y + 1]?.[x]?.terrain !== 'bridge') {
          ctx.fillStyle = '#482c14';
          ctx.fillRect(sx, sy + ts - pxB * 3, ts, pxB * 2);
        }
      } else {
        if (tiles[y]?.[x - 1]?.terrain !== 'bridge') {
          ctx.fillRect(sx + pxB, sy, pxB * 2, ts);
        }
        if (tiles[y]?.[x + 1]?.terrain !== 'bridge') {
          ctx.fillRect(sx + ts - pxB * 3, sy, pxB * 2, ts);
        }
      }
      break;
    }
    case 'water': {
      drawBiomeUnderlay(true);
      const isWaterOrBridge = (nx: number, ny: number) => {
        if (nx < 0 || ny < 0 || ny >= tiles.length || nx >= (tiles[0]?.length ?? 0)) return true;
        const t = tiles[ny]?.[nx]?.terrain;
        return t === 'water' || t === 'bridge' || t === 'heal_spring';
      };
      const nW = isWaterOrBridge(x, y - 1);
      const sW = isWaterOrBridge(x, y + 1);
      const wW = isWaterOrBridge(x - 1, y);
      const eW = isWaterOrBridge(x + 1, y);
      if (nW && sW && wW && eW) {
        const anim = Math.floor(tick * 1.8 + (x + y) * 0.25) % 2 === 0;
        drawImgTile(anim ? 'water_0.png' : 'water_deep_0.png');
      } else {
        draw9SliceAutotile('water_autotile.png', 'water_0.png', isWaterOrBridge);
      }
      // Muted historical river surf & slate shimmer (no neon swimming-pool white/cyan!)
      const pxW = Math.max(2, Math.round(ts / 32));
      const foamPulse = Math.floor(tick * 1.8 + x + y) % 2 === 0;
      ctx.fillStyle = foamPulse ? 'rgba(176, 188, 186, 0.42)' : 'rgba(128, 152, 164, 0.32)';
      if (!nW) ctx.fillRect(sx + pxW * 3, sy + pxW * 2, ts - pxW * 6, pxW);
      if (!sW) ctx.fillRect(sx + pxW * 3, sy + ts - pxW * 3, ts - pxW * 6, pxW);
      if ((x * 7 + y * 13 + Math.floor(tick * 1.6)) % 13 === 0) {
        ctx.fillStyle = 'rgba(186, 198, 196, 0.36)';
        ctx.fillRect(sx + Math.round(ts * 0.35), sy + Math.round(ts * 0.45), pxW * 3, pxW);
      }
      break;
    }
    case 'sand': {
      drawBiomeUnderlay(false);
      draw9SliceAutotile('sand_autotile.png', 'sand_0.png', (nx, ny) => {
        const t = tiles[ny]?.[nx]?.terrain;
        return t === 'sand' || t === 'water';
      });
      const pxS = Math.max(2, Math.round(ts / 32));
      if (h % 8 === 0) {
        ctx.fillStyle = 'rgba(184, 148, 92, 0.38)';
        ctx.fillRect(sx + pxS * 7, sy + pxS * 14, pxS * 4, pxS);
        ctx.fillStyle = 'rgba(255, 244, 214, 0.48)';
        ctx.fillRect(sx + pxS * 17, sy + pxS * 9, pxS * 2, pxS);
      }
      break;
    }
    case 'rock': {
      drawBiomeUnderlay(false);
      draw9SliceAutotile('rock_autotile.png', 'rock_0.png', (nx, ny) => {
        const nb = tiles[ny]?.[nx];
        if (!nb) return true;
        return nb.height >= cell.height && (nb.terrain === 'rock' || nb.terrain === 'stairs');
      });
      const pxRk = Math.max(2, Math.round(ts / 32));
      if (h % 7 === 0) {
        ctx.fillStyle = 'rgba(72, 54, 38, 0.32)';
        ctx.fillRect(sx + pxRk * 6, sy + pxRk * 12, pxRk * 4, pxRk);
        ctx.fillStyle = 'rgba(232, 208, 172, 0.32)';
        ctx.fillRect(sx + pxRk * 7, sy + pxRk * 11, pxRk * 2, pxRk);
      }
      break;
    }
    case 'snow': {
      drawImgTile(h < 60 ? 'snow_0.png' : 'snow_1.png');
      const pxSn = Math.max(2, Math.round(ts / 32));
      if (h % 6 === 0) {
        ctx.fillStyle = 'rgba(182, 210, 238, 0.45)';
        ctx.fillRect(sx + pxSn * 5, sy + pxSn * 16, pxSn * 8, pxSn * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillRect(sx + pxSn * 6, sy + pxSn * 14, pxSn * 6, pxSn * 2);
      }
      break;
    }
    case 'gym_floor': {
      drawImgTile('gym_floor.png');
      const pxGy = Math.max(2, Math.round(ts / 32));
      ctx.strokeStyle = 'rgba(48, 62, 88, 0.24)';
      ctx.lineWidth = Math.max(1, pxGy);
      ctx.strokeRect(sx + pxGy, sy + pxGy, ts - pxGy * 2, ts - pxGy * 2);
      if ((x + y) % 4 === 0) {
        ctx.fillStyle = 'rgba(232, 198, 112, 0.22)';
        ctx.fillRect(sx + pxGy * 6, sy + pxGy * 6, ts - pxGy * 12, ts - pxGy * 12);
      }
      break;
    }
    case 'galactic_floor': {
      drawImgTile('galactic_floor.png');
      const pxGa = Math.max(2, Math.round(ts / 32));
      ctx.fillStyle = 'rgba(32, 52, 74, 0.28)';
      ctx.fillRect(sx, sy + ts - pxGa, ts, pxGa);
      ctx.fillRect(sx + ts - pxGa, sy, pxGa, ts);
      if ((x + y) % 5 === 0) {
        const pulseG = Math.floor(tick * 2.5 + x) % 2 === 0;
        ctx.fillStyle = pulseG ? 'rgba(96, 224, 240, 0.42)' : 'rgba(64, 156, 188, 0.24)';
        ctx.fillRect(sx + pxGa * 4, sy + pxGa * 4, pxGa * 3, pxGa * 2);
      }
      break;
    }
    case 'electric_tile': {
      drawImgTile('electric_tile.png');
      const pxEl = Math.max(2, Math.round(ts / 32));
      const spark = Math.floor(tick * 4 + x * 3 + y) % 3 === 0;
      ctx.fillStyle = spark ? 'rgba(255, 236, 96, 0.55)' : 'rgba(96, 196, 255, 0.28)';
      ctx.fillRect(sx + pxEl * 4, sy + Math.round(ts * 0.48), ts - pxEl * 8, pxEl * 2);
      break;
    }
    case 'heal_spring': {
      drawImgTile('heal_spring.png');
      const pxHs = Math.max(2, Math.round(ts / 32));
      const shimmer = Math.floor(tick * 3 + x + y) % 2 === 0;
      ctx.fillStyle = shimmer ? 'rgba(184, 255, 228, 0.65)' : 'rgba(120, 232, 255, 0.45)';
      ctx.fillRect(sx + Math.round(ts * 0.34), sy + Math.round(ts * 0.36), pxHs * 3, pxHs * 3);
      break;
    }
    case 'ruin': {
      drawImgTile('ruin_floor.png');
      const pxRu = Math.max(2, Math.round(ts / 32));
      ctx.strokeStyle = 'rgba(92, 78, 56, 0.28)';
      ctx.lineWidth = pxRu;
      ctx.strokeRect(sx + pxRu, sy + pxRu, ts - pxRu * 2, ts - pxRu * 2);
      if ((x * 3 + y * 5) % 9 === 0) {
        ctx.fillStyle = 'rgba(224, 188, 96, 0.32)';
        ctx.fillRect(sx + Math.round(ts * 0.38), sy + Math.round(ts * 0.38), pxRu * 4, pxRu * 4);
      }
      break;
    }
    case 'lava': {
      const f = Math.floor(tick * 2.2 + (x + y)) % 2;
      drawImgTile(`lava_${f}.png`);
      const pxLv = Math.max(2, Math.round(ts / 32));
      if ((x * 7 + y * 11 + Math.floor(tick * 3)) % 5 === 0) {
        ctx.fillStyle = 'rgba(255, 240, 128, 0.78)';
        ctx.fillRect(sx + Math.round(ts * 0.42), sy + Math.round(ts * 0.36), pxLv * 2, pxLv * 2);
      }
      break;
    }
    case 'distortion': {
      drawImgTile('distortion_0.png');
      const pxDs = Math.max(2, Math.round(ts / 32));
      ctx.strokeStyle = 'rgba(168, 112, 232, 0.32)';
      ctx.lineWidth = pxDs;
      ctx.strokeRect(sx + pxDs, sy + pxDs, ts - pxDs * 2, ts - pxDs * 2);
      if ((x * 5 + y * 9 + Math.floor(tick * 2.5)) % 7 === 0) {
        ctx.fillStyle = 'rgba(232, 176, 255, 0.65)';
        ctx.fillRect(sx + Math.round(ts * 0.45), sy + Math.round(ts * 0.45), pxDs * 2, pxDs * 2);
      }
      break;
    }
  }

  // Authentic Pokémon Platinum One-Way Grassy Jump Ledge ('S')
  if (cell.ledge === 'S') {
    drawImgTile('ledge_s.png');
  }

  // NDS Pseudo-3D Mountain & High-Ground Front Cliff Wall below southern drops
  const southCell = tiles[y + 1]?.[x];
  const southH = southCell ? southCell.height : 0;
  if (cell.height > southH && cell.terrain !== 'stairs') {
    const dropLevels = cell.height - southH;
    const cliffH = dropLevels * elevStep;
    const cliffTopY = sy + ts;
    const pxUnit = Math.max(2, Math.round(ts / 32));

    if (cell.terrain === 'bridge') {
      ctx.fillStyle = '#573a1d';
      ctx.fillRect(sx, cliffTopY, ts, pxUnit * 3);
      ctx.fillStyle = '#3d2712';
      ctx.fillRect(sx + pxUnit * 3, cliffTopY, pxUnit * 4, cliffH);
      ctx.fillRect(sx + ts - pxUnit * 7, cliffTopY, pxUnit * 4, cliffH);
    } else {
      const cliffImg = assets.getImage(
        cell.terrain === 'grass' || cell.terrain === 'tall_grass'
          ? './assets/tiles/cliff_grass_front.png'
          : './assets/tiles/cliff_rock_front.png'
      );
      const wLower = (tiles[y]?.[x - 1]?.height ?? 0) < cell.height;
      const eLower = (tiles[y]?.[x + 1]?.height ?? 0) < cell.height;
      const cxIdx = wLower && !eLower ? 0 : !wLower && eLower ? 2 : 1;

      // Weathered pixel cliff lip at top edge of southern drop
      ctx.fillStyle = cell.terrain === 'snow' ? '#ccd4d8' : cell.terrain === 'grass' ? '#4a5e36' : '#a89272';
      ctx.fillRect(sx, cliffTopY - pxUnit * 2, ts, pxUnit * 2);
      ctx.fillStyle = '#2c221a';
      ctx.fillRect(sx, cliffTopY - pxUnit, ts, pxUnit);

      for (let lv = 0; lv < dropLevels; lv++) {
        const wy = cliffTopY + lv * elevStep;
        if (cliffImg) {
          // Row 2 (y=64..96) of cliff_*_front.png is the genuine 32x32 HGSS craggy rock cliff face!
          ctx.drawImage(cliffImg, cxIdx * 32, 64, 32, 32, sx, wy, ts, elevStep + pxUnit);
        } else {
          ctx.fillStyle = '#78583c';
          ctx.fillRect(sx, wy, ts, elevStep);
        }
        // Pixel rock strata horizontal crack
        ctx.fillStyle = 'rgba(32, 20, 12, 0.35)';
        ctx.fillRect(sx + pxUnit * 2, wy + Math.round(elevStep * 0.55), ts - pxUnit * 4, pxUnit);
      }
      // Deep ground ambient shadow at cliff base
      ctx.fillStyle = 'rgba(14, 18, 16, 0.42)';
      ctx.fillRect(sx, cliffTopY + cliffH - pxUnit, ts, pxUnit * 3);
    }
  }

  // Crisp Sheer-Cliff Parapet Rim & Side Escarpment Walls on Elevated Mountain Plateaus (Impassable without Stairs!)
  const northCell = tiles[y - 1]?.[x];
  const westCell = tiles[y]?.[x - 1];
  const eastCell = tiles[y]?.[x + 1];
  const northH = northCell?.height ?? cell.height;
  const westH = westCell?.height ?? cell.height;
  const eastH = eastCell?.height ?? cell.height;
  const pxStep = Math.max(2, Math.round(ts / 32));

  if (cell.height > northH && cell.terrain !== 'stairs' && northCell?.terrain !== 'stairs') {
    ctx.fillStyle = cell.terrain === 'snow' ? '#dce6ec' : '#c6ae86';
    ctx.fillRect(sx, sy + pxStep * 2, ts, pxStep * 2);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(sx, sy, ts, pxStep * 2);
  } else if (northH > cell.height && cell.terrain !== 'stairs' && northCell?.terrain !== 'stairs') {
    ctx.fillStyle = 'rgba(16, 16, 14, 0.34)';
    ctx.fillRect(sx, sy, ts, pxStep * 3);
  }
  if (cell.height > westH && cell.terrain !== 'stairs' && westCell?.terrain !== 'stairs') {
    ctx.fillStyle = '#bca27c';
    ctx.fillRect(sx + pxStep * 2, sy, pxStep * 2, ts);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(sx, sy, pxStep * 2, ts);
  } else if (westH > cell.height && cell.terrain !== 'stairs' && westCell?.terrain !== 'stairs') {
    ctx.fillStyle = 'rgba(16, 20, 18, 0.26)';
    ctx.fillRect(sx, sy, pxStep * 3, ts);
  }
  if (cell.height > eastH && cell.terrain !== 'stairs' && eastCell?.terrain !== 'stairs') {
    ctx.fillStyle = '#6c4e36';
    ctx.fillRect(sx + ts - pxStep * 4, sy, pxStep * 2, ts);
    ctx.fillStyle = '#20160e';
    ctx.fillRect(sx + ts - pxStep * 2, sy, pxStep * 2, ts);
  }

  // Soft Dappled Forest-Canopy Shadow along woodland edges so tree lines blend organically into clearings!
  if (!cell.blocked && cell.terrain !== 'water') {
    const northTree = Boolean(tiles[y - 1]?.[x]?.blocked && !tiles[y - 1]?.[x]?.buildingFootprint);
    const westTree = Boolean(tiles[y]?.[x - 1]?.blocked && !tiles[y]?.[x - 1]?.buildingFootprint);
    if (northTree) {
      ctx.fillStyle = 'rgba(18, 42, 24, 0.20)';
      ctx.fillRect(sx, sy, ts, pxStep * 4);
    }
    if (westTree) {
      ctx.fillStyle = 'rgba(18, 42, 24, 0.14)';
      ctx.fillRect(sx, sy, pxStep * 3, ts);
    }
  }

  // Tactical Guerrilla Landmine Rendering (`地雷战` — buried pixel Apricorn Charge!)
  if (cell.landmine) {
    const isPlayerMine = cell.landmine.team === 'player';
    const cx = Math.round(sx + ts * 0.5);
    const cy = Math.round(sy + ts * 0.56);
    const r = Math.max(8, Math.round(12 * z));
    const blink = Math.floor(tick * 3.5) % 2 === 0;

    ctx.fillStyle = 'rgba(20, 20, 18, 0.48)';
    ctx.fillRect(cx - r - 2, cy - Math.round(r * 0.65) - 2, (r + 2) * 2, Math.round(r * 1.3) + 4);
    ctx.fillStyle = isPlayerMine ? '#485838' : '#683028';
    ctx.fillRect(cx - r, cy - Math.round(r * 0.65), r * 2, Math.round(r * 1.3));
    ctx.strokeStyle = isPlayerMine ? '#ffe068' : '#ff7868';
    ctx.lineWidth = Math.max(2, Math.round(2 * z));
    ctx.strokeRect(cx - r, cy - Math.round(r * 0.65), r * 2, Math.round(r * 1.3));

    ctx.fillStyle = blink ? (isPlayerMine ? '#fff068' : '#ff3828') : '#984020';
    ctx.fillRect(cx - Math.max(2, Math.round(3 * z)), cy - Math.max(2, Math.round(3 * z)), Math.max(4, Math.round(6 * z)), Math.max(4, Math.round(6 * z)));
  }

  // Tactical Grid & War-Objective Zone Highlights
  if (highlightType) {
    if (highlightType === 'arena_grid') {
      ctx.strokeStyle = 'rgba(24, 36, 28, 0.16)';
      ctx.lineWidth = Math.max(1, Math.round(z));
      ctx.strokeRect(sx + 1, sy + 1, ts - 2, ts - 2);
    } else {
      const pulse = 0.85 + Math.sin(tick * 5) * 0.12;
      const styles: Record<Exclude<NDSTileHighlight, 'arena_grid'>, { fill: string; border: string; badge?: string; badgeCol?: string }> = {
        move: { fill: `rgba(56, 144, 240, ${0.36 * pulse})`, border: '#a8dcff' },
        target: { fill: `rgba(228, 72, 64, ${0.42 * pulse})`, border: '#ffc0b0' },
        aoe: { fill: `rgba(240, 192, 48, ${0.50 * pulse})`, border: '#fff4a8' },
        threat: { fill: 'rgba(208, 64, 96, 0.28)', border: '#f090a8' },
        arena_border: { fill: 'rgba(72, 160, 216, 0.10)', border: 'rgba(120, 208, 248, 0.72)' },
        actor_spot: { fill: `rgba(255, 224, 72, ${0.45 * pulse})`, border: '#fff8b8' },
        defend_zone: {
          fill: `rgba(40, 128, 248, ${0.30 * pulse})`,
          border: '#78d8ff',
          badge: '守',
          badgeCol: '#88e8ff',
        },
        escape_zone: {
          fill: `rgba(36, 208, 108, ${0.36 * pulse})`,
          border: '#88ffbc',
          badge: '撤',
          badgeCol: '#98ffc8',
        },
        seize_tile: {
          fill: `rgba(248, 192, 36, ${0.42 * pulse})`,
          border: '#fff088',
          badge: '旗',
          badgeCol: '#ffe868',
        },
        assassinate_target: {
          fill: `rgba(224, 48, 72, ${0.38 * pulse})`,
          border: '#ffd088',
          badge: '斩',
          badgeCol: '#ffd878',
        },
      };
      const st = styles[highlightType];

      const pad = Math.max(2, Math.round(3 * z));
      ctx.fillStyle = st.fill;
      ctx.fillRect(sx + pad, sy + pad, ts - pad * 2, ts - pad * 2);
      ctx.strokeStyle = st.border;
      ctx.lineWidth = Math.max(2, Math.round(2.5 * z));
      ctx.strokeRect(sx + pad, sy + pad, ts - pad * 2, ts - pad * 2);

      if (st.badge) {
        ctx.font = '24px "GBAPixel12", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#101820';
        ctx.fillText(st.badge, sx + pad + 5, sy + pad + 4);
        ctx.fillStyle = st.badgeCol ?? '#ffffff';
        ctx.fillText(st.badge, sx + pad + 3, sy + pad + 2);
      }
    }
  }
}

export function drawNDSCursor(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  cam: NDSCamera,
  tick: number
) {
  const z = cam.zoom;
  const ts = Math.round(NDS_TILE_SIZE * z);
  const pad = Math.round((3 + Math.sin(tick * 7) * 2) * z);
  const corner = Math.round(18 * z);

  ctx.strokeStyle = '#202830';
  ctx.lineWidth = Math.max(5, Math.round(6 * z));
  drawCornerBrackets(ctx, sx + pad, sy + pad, ts - pad * 2, ts - pad * 2, corner);

  ctx.strokeStyle = '#f8e058';
  ctx.lineWidth = Math.max(2.5, Math.round(3 * z));
  drawCornerBrackets(ctx, sx + pad, sy + pad, ts - pad * 2, ts - pad * 2, corner);
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number
) {
  ctx.beginPath();
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);

  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);

  ctx.moveTo(x + w, y + h - len);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - len, y + h);

  ctx.moveTo(x + len, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + h - len);
  ctx.stroke();
}

const PROP_FILES: Record<PropType, { file: string; mult?: number }> = {
  tree_oak: { file: 'tree_oak.png', mult: 0.92 },
  tree_maple_red: { file: 'tree_maple_red.png', mult: 0.92 },
  tree_maple_gold: { file: 'tree_maple_gold.png', mult: 0.92 },
  tree_pine: { file: 'tree_pine.png', mult: 0.90 },
  rock_peak: { file: 'rock_peak.png', mult: 0.92 },
  snow_peak: { file: 'snow_peak.png', mult: 0.95 },
  boulder: { file: 'boulder.png' },
  signpost: { file: 'signpost.png' },
  item_ball: { file: 'item_ball.png', mult: 0.85 },
  stone_well: { file: 'stone_well.png', mult: 0.92 },
  wood_bridge: { file: 'wood_bridge.png' },
  street_lamp: { file: 'street_lamp.png', mult: 0.90 },
  lantern: { file: 'lantern.png', mult: 0.92 },
  statue_dragon: { file: 'statue_dragon.png', mult: 0.92 },
  cave_entrance: { file: 'cave_entrance.png' },
  flowerbed: { file: 'flowerbed.png' },
  fence_h: { file: 'fence_h.png' },
  house_pink: { file: 'house_pink.png' },
  house_teal: { file: 'house_teal.png' },
  house_green: { file: 'house_green.png' },
  dojo_small: { file: 'dojo_small.png' },
  pokecenter: { file: 'pokecenter.png' },
  pokemart: { file: 'pokemart.png' },
  ruin_shrine: { file: 'ruin_shrine.png', mult: 0.84 },
  prof_lab: { file: 'prof_lab.png' },
  gym_arena: { file: 'gym_arena.png' },
  ruin_temple: { file: 'ruin_temple.png', mult: 0.72 },
  chateau_grand: { file: 'chateau_grand.png' },
  galactic_tower: { file: 'galactic_tower.png' },
  lighthouse: { file: 'lighthouse.png' },
  cut_tree: { file: 'cut_tree.png' },
};

/**
 * Draws any Fire Emblem War Fortification, Camp Tent, or Battlefield Prop at unified 32px-tile texel scale,
 * with automatic X-Ray Cutaway (`occludeAlpha`) whenever a Pokémon or Trainer stands behind it!
 */
export function drawNDSProp(
  ctx: CanvasRenderingContext2D,
  deco: PropType,
  centerX: number,
  bottomY: number,
  cam: NDSCamera,
  occludeAlpha = 1.0
) {
  const entry = PROP_FILES[deco] ?? PROP_FILES.tree_oak;
  const img = assets.getImage(`/assets/props/${entry.file}`);
  if (!img) return;

  const texelScale = ((NDS_TILE_SIZE * cam.zoom) / 32) * (entry.mult ?? 1.0);
  const dw = Math.round(img.width * texelScale);
  const dh = Math.round(img.height * texelScale);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(14, 14, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    bottomY - 4 * cam.zoom,
    Math.min(dw * 0.44, dw * 0.5),
    Math.max(8 * cam.zoom, Math.min(22 * cam.zoom, dw * 0.13)),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  if (occludeAlpha < 0.99) {
    ctx.globalAlpha = occludeAlpha;
  }
  ctx.drawImage(
    img,
    Math.round(centerX - dw / 2),
    Math.round(bottomY - dh),
    dw,
    dh
  );
  ctx.restore();
}

export function resolveNDSCardinalRows(facing: Facing): {
  humanRow: number;
  pmdRow: number;
} {
  switch (facing) {
    case 2: // 正面 (Down)
      return { humanRow: 0, pmdRow: 0 };
    case 3: // 左 (Left)
      return { humanRow: 1, pmdRow: 6 };
    case 1: // 右 (Right)
      return { humanRow: 2, pmdRow: 2 };
    case 0: // 北面 (Up)
      return { humanRow: 3, pmdRow: 4 };
  }
}

export interface NDSUnitRenderOpts {
  isCurrentTurn?: boolean;
  isTimelineHovered?: boolean;
  isSpeaking?: boolean;
  occludeAlpha?: number;
  offsetPxX?: number;
}

export function drawNDSUnit(
  ctx: CanvasRenderingContext2D,
  unit: BattleUnit,
  tileLeftSx: number,
  tileTopSy: number,
  jumpArcPx: number,
  cam: NDSCamera,
  tick: number,
  opts?: NDSUnitRenderOpts
) {
  if (unit.hiddenInCutscene) return;
  const z = cam.zoom;
  const ts = NDS_TILE_SIZE * z;
  const texelScale = ts / 32;

  const lungePxX = Math.round((unit.lungeX ?? 0) * ts);
  const lungePxY = Math.round((unit.lungeY ?? 0) * ts);
  const staggerX = Math.round(opts?.offsetPxX ?? 0);
  const centerX = Math.round(tileLeftSx + ts * 0.5 + lungePxX + staggerX);
  const standY = Math.round(tileTopSy + ts * 0.79 + lungePxY);

  // Crisp pixel dust puffs under feet while walking
  if (unit.animState === 'walk') {
    const puffPhase = ((unit.walkCycle ?? tick * 6) % 1);
    const puffSz = Math.max(4, Math.round(6 * z * (1 - puffPhase * 0.5)));
    ctx.fillStyle = 'rgba(232, 224, 196, 0.65)';
    ctx.fillRect(
      Math.round(centerX - 10 * z + Math.sin(tick * 18) * 6 * z),
      Math.round(standY - 2 * z),
      puffSz,
      puffSz
    );
  }

  // Clean natural ground shadow + active-turn / timeline-hover pixel ring (NO noisy [我]/[敌] plates!)
  const pxU = Math.max(2, Math.round(ts / 32));
  ctx.fillStyle = 'rgba(12, 18, 14, 0.36)';
  ctx.beginPath();
  ctx.ellipse(centerX, standY, 24 * z, 9 * z, 0, 0, Math.PI * 2);
  ctx.fill();

  if (opts?.isSpeaking) {
    const pulse = Math.round(Math.sin(tick * 9) * 3 * z);
    const rw = Math.round(60 * z) + pulse;
    const rh = Math.round(22 * z);
    const rx = Math.round(centerX - rw / 2);
    const ry = Math.round(standY - rh * 0.5);
    ctx.fillStyle = 'rgba(255, 232, 112, 0.24)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#fff078';
    ctx.lineWidth = Math.max(2, pxU + 1);
    ctx.strokeRect(rx, ry, rw, rh);
  } else if (!unit.hideOverheadBar && (opts?.isCurrentTurn || opts?.isTimelineHovered)) {
    const pulse = Math.round(Math.sin(tick * 7) * 2 * z);
    const rw = Math.round(56 * z) + pulse;
    const rh = Math.round(20 * z);
    const rx = Math.round(centerX - rw / 2);
    const ry = Math.round(standY - rh * 0.5);
    ctx.strokeStyle = opts?.isTimelineHovered ? '#78f4ff' : '#ffe048';
    ctx.lineWidth = Math.max(2, pxU);
    ctx.strokeRect(rx, ry, rw, rh);
  }

  const { humanRow, pmdRow } = resolveNDSCardinalRows(unit.facing);
  const footY = Math.round(standY + 1 * z - jumpArcPx * z);
  let headTopY = footY - 88 * z;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts?.occludeAlpha !== undefined && opts.occludeAlpha < 0.99) {
    ctx.globalAlpha = opts.occludeAlpha;
  }
  if (!unit.hideOverheadBar && unit.acted && !opts?.isCurrentTurn) {
    ctx.filter = 'brightness(0.64) saturate(0.45)';
  }
  if ((unit.flashFrames ?? 0) > 0 && unit.flashFrames! % 2 === 0) {
    ctx.filter = 'brightness(3.0)';
  }

  if (unit.isTrainer) {
    const charProfile = CHARACTERS[unit.trainerId ?? 'lucas'] ?? CHARACTERS.lucas;
    const sheet = assets.getImage(charProfile.overworldSheet);

    if (sheet && sheet.width >= 64) {
      const fw = Math.floor(sheet.width / 4);
      const fh = Math.floor(sheet.height / 4);
      let col = 0;
      if (unit.animState === 'walk') {
        const phase = unit.walkCycle !== undefined ? unit.walkCycle : tick * 6.5;
        col = Math.floor(phase * 2) % 4;
      } else if (unit.animState === 'throw' || unit.animState === 'attack') {
        col = 1;
      }
      const strideBob =
        unit.animState === 'walk'
          ? Math.round(Math.abs(Math.sin(((unit.walkCycle ?? tick * 6.5) * Math.PI))) * 3 * z)
          : 0;

      // Heroic side-by-side trainer scale (~1.08x tile height!)
      const is64Box = fh >= 60;
      const scale = texelScale * (is64Box ? 0.82 : 0.94);
      const bottomPad = (is64Box ? 6 : 2) * scale;
      const dw = Math.round(fw * scale);
      const dh = Math.round(fh * scale);

      ctx.drawImage(
        sheet,
        col * fw,
        humanRow * fh,
        fw,
        fh,
        Math.round(centerX - dw / 2),
        Math.round(footY - dh + bottomPad - strideBob),
        dw,
        dh
      );
      headTopY = Math.round(footY - (is64Box ? 46 : 41) * scale - strideBob);
    }
  } else {
    const animKey: 'Walk' | 'Attack' | 'Hurt' =
      unit.animState === 'attack'
        ? 'Attack'
        : unit.animState === 'hurt'
        ? 'Hurt'
        : 'Walk';

    const meta = assets.getAnimMeta(unit.dexNo, animKey);
    const walkMeta = assets.getAnimMeta(unit.dexNo, 'Walk') ?? meta;
    const sheet = assets.getSheet(unit.dexNo, animKey);

    if (meta && sheet) {
      const totalFrames = Math.max(1, meta.frames);
      let frameIdx = 0;
      if (unit.animState === 'attack') {
        const prog = Math.max(0, Math.min(0.99, 1 - (unit.animTimer ?? 0) / 0.45));
        frameIdx = Math.floor(prog * totalFrames);
      } else if (unit.animState === 'hurt') {
        frameIdx = 0;
      } else {
        const speed = unit.animState === 'walk' ? 7.5 : unit.acted ? 0 : 2.6;
        const cycleSrc =
          unit.animState === 'walk' && unit.walkCycle !== undefined
            ? unit.walkCycle * 2.2
            : tick * speed + unit.x * 0.7;
        frameIdx = speed === 0 ? 0 : Math.floor(cycleSrc) % totalFrames;
      }

      const srcX = frameIdx * meta.fw;
      const srcY = pmdRow * meta.fh;

      // Exact per-species, per-direction pixel bounding-box anchor [centerX, footY, bodyH]
      const anc = meta.anchors?.[pmdRow] ?? meta.anchors?.[0];
      const trueCx = anc ? anc[0] : meta.fw * 0.5;
      const trueFootY = anc ? anc[1] : meta.fh * 0.72;
      const curBodyH = anc ? anc[2] : meta.fh * 0.55;

      // Heroic side-by-side scale ("并肩作战" ~0.85x-1.05x tile height), paired with lateral stagger & X-ray cutaway!
      const walkAnc = walkMeta?.anchors?.[pmdRow] ?? walkMeta?.anchors?.[0];
      const refBodyH = Math.max(14, walkAnc ? walkAnc[2] : curBodyH);
      let pScale = texelScale * (unit.isBoss ? 1.48 : 1.35);
      const maxBodyPx = ts * (unit.isBoss ? 1.16 : 1.02);
      if (refBodyH * pScale > maxBodyPx) {
        pScale = maxBodyPx / refBodyH;
      }

      const hoverLift =
        unit.moveMode === 'levitate'
          ? Math.round((4 + (unit.acted ? 0 : Math.sin(tick * 3.8 + unit.x) * 1.8)) * z)
          : unit.moveMode === 'fly' && unit.animState === 'walk'
          ? Math.round((3 + Math.sin(tick * 6 + unit.x) * 1.5) * z)
          : 0;

      const dw = Math.round(meta.fw * pScale);
      const dh = Math.round(meta.fh * pScale);
      const drawX = Math.round(centerX - trueCx * pScale);
      const drawY = Math.round(footY - trueFootY * pScale - hoverLift);

      ctx.drawImage(
        sheet,
        srcX,
        srcY,
        meta.fw,
        meta.fh,
        drawX,
        drawY,
        dw,
        dh
      );
      headTopY = Math.round(footY - curBodyH * pScale - hoverLift);
    } else {
      const hg = assets.getImage(assets.getHGSSPortraitUrl(unit.dexNo));
      if (hg) {
        const sz = Math.round(74 * z);
        ctx.drawImage(hg, Math.round(centerX - sz / 2), Math.round(footY - sz + 4 * z), sz, sz);
        headTopY = footY - sz + 4 * z;
      }
    }
  }
  ctx.restore();

  // Clean Color-Coded Faction HP Bar at Feet (Player = Azure Blue, Enemy = Crimson Red, Ally = Emerald Green — ZERO [我]/[敌] text!)
  if (!unit.hideOverheadBar) {
    const isPlayer = unit.team === 'player';
    const isAlly = unit.team === 'ally';
    const isEnemyBoss = unit.team === 'enemy' && Boolean(unit.isBoss);

    const barW = Math.round(58 * z);
    const barH = Math.max(7, Math.round(8 * z));
    const fx = Math.round(centerX - barW / 2);
    const fy = Math.round(standY + 4 * z);

    // Outer pixel border (Gold trim for Enemy Boss, crisp dark pixel rim for regular units)
    if (isEnemyBoss) {
      ctx.fillStyle = '#101820';
      ctx.fillRect(fx - 3, fy - 3, barW + 6, barH + 6);
      ctx.fillStyle = '#ffd848';
      ctx.fillRect(fx - 2, fy - 2, barW + 4, barH + 4);
    } else {
      ctx.fillStyle = opts?.isCurrentTurn ? '#ffe048' : '#101820';
      ctx.fillRect(fx - 2, fy - 2, barW + 4, barH + 4);
    }

    // Depleted inner track tinted by faction
    ctx.fillStyle = isPlayer ? '#102038' : isAlly ? '#102c1e' : '#361216';
    ctx.fillRect(fx, fy, barW, barH);

    // Filled HP bar: Vivid Blue for Player, Vivid Red for Enemy, Vivid Green for Ally!
    const shownHp = unit.displayHp !== undefined ? unit.displayHp : unit.hp;
    const ratio = Math.max(0, Math.min(1, shownHp / unit.maxHp));
    const fillW = Math.round(barW * ratio);
    ctx.fillStyle = isPlayer ? '#2490ff' : isAlly ? '#24c868' : '#e8322e';
    ctx.fillRect(fx, fy, fillW, barH);

    // Crisp top specular highlight + discrete GBA pixel segment dividers
    if (fillW > 0) {
      ctx.fillStyle = isPlayer ? '#90dcff' : isAlly ? '#98f8b8' : '#ffa098';
      ctx.fillRect(fx, fy, fillW, Math.max(1, Math.round(2 * z)));
    }
    ctx.fillStyle = 'rgba(12, 18, 24, 0.50)';
    const segStep = Math.max(6, Math.round(8 * z));
    for (let sxTick = fx + segStep; sxTick < fx + barW - 2; sxTick += segStep) {
      ctx.fillRect(sxTick, fy, 1, barH);
    }

    // Compact Pixel Stat-Stage Arrow Pip on Left of HP Bar (▲ buff / ▼ debuff, NO text clutter!)
    const netStage = (unit.atkStage ?? 0) + (unit.defStage ?? 0) + (unit.spdStage ?? 0);
    if (netStage !== 0 || unit.atkStage !== 0 || unit.defStage !== 0 || unit.spdStage !== 0) {
      const isUp = netStage >= 0 && (unit.atkStage > 0 || unit.defStage > 0 || unit.spdStage > 0);
      const ax = fx - Math.round(11 * z);
      const ay = fy;
      const uPx = Math.max(1, Math.round(1.5 * z));
      ctx.fillStyle = '#101820';
      ctx.fillRect(ax - uPx, ay - uPx, uPx * 7, barH + uPx * 2);
      ctx.fillStyle = isUp ? '#ffae28' : '#68a8ff';
      if (isUp) {
        ctx.fillRect(ax + uPx * 2, ay + uPx, uPx, uPx);
        ctx.fillRect(ax + uPx, ay + uPx * 2, uPx * 3, uPx);
        ctx.fillRect(ax, ay + uPx * 3, uPx * 5, uPx);
      } else {
        ctx.fillRect(ax, ay + uPx, uPx * 5, uPx);
        ctx.fillRect(ax + uPx, ay + uPx * 2, uPx * 3, uPx);
        ctx.fillRect(ax + uPx * 2, ay + uPx * 3, uPx, uPx);
      }
    }

    // Compact Pixel Status Icon Pip on Right of HP Bar (⚡ Paralyze / 🔥 Burn / ☠ Poison / Z Sleep)
    if (unit.status !== 'none') {
      const sxPip = fx + barW + 4;
      const pipSz = barH + 2;
      ctx.fillStyle = '#101820';
      ctx.fillRect(sxPip - 1, fy - 2, pipSz + 2, pipSz + 2);
      const stBg: Record<string, string> = {
        burn: '#e84820',
        paralyze: '#e8b010',
        poison: '#9838c8',
        sleep: '#4878b8',
      };
      ctx.fillStyle = stBg[unit.status] ?? '#587088';
      ctx.fillRect(sxPip, fy - 1, pipSz, pipSz);
      ctx.fillStyle = '#ffffff';
      const inner = Math.max(2, Math.round(pipSz * 0.4));
      ctx.fillRect(
        Math.round(sxPip + (pipSz - inner) * 0.5),
        Math.round(fy - 1 + (pipSz - inner) * 0.5),
        inner,
        inner
      );
    }
  } else if (unit.overheadQuestTag) {
    // Crisp 2x (24px) GBA Pixel Signplate for Free-Roam NPCs & Boss Leaders
    ctx.font = '24px "GBAPixel12", monospace';
    const twText = ctx.measureText(unit.overheadQuestTag).width;
    const pw = Math.round(twText + 18);
    const ph = 30;
    const px = Math.round(centerX - pw / 2);
    const py = Math.round(headTopY - ph - 4);

    ctx.fillStyle = '#1c2428';
    ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
    ctx.fillStyle = unit.team === 'enemy' ? '#fff0ec' : '#f8fcf8';
    ctx.fillRect(px, py, pw, ph);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c8d0c8';
    ctx.fillText(unit.overheadQuestTag, centerX + 2, Math.round(py + ph / 2) + 2);
    ctx.fillStyle = unit.team === 'enemy' ? '#b82018' : '#242c30';
    ctx.fillText(unit.overheadQuestTag, centerX, Math.round(py + ph / 2));
  }

  // GBA Pixel Emote Bubble (24px 2x crisp pixel glyph!)
  if (unit.emote && (unit.emoteTimer ?? 0) > 0) {
    const popY = headTopY - 24 * z - Math.abs(Math.sin(tick * 9)) * 4 * z;
    const ew = 34;
    const eh = 30;
    ctx.fillStyle = '#1c2428';
    ctx.fillRect(Math.round(centerX - ew / 2 - 2), Math.round(popY - eh - 2), ew + 4, eh + 4);
    ctx.fillStyle = '#f8fcf8';
    ctx.fillRect(Math.round(centerX - ew / 2), Math.round(popY - eh), ew, eh);
    ctx.fillStyle =
      unit.emote === '!' || unit.emote === '怒'
        ? '#d82820'
        : unit.emote === '♥'
        ? '#d83878'
        : unit.emote === '汗'
        ? '#2878c8'
        : '#242c30';
    ctx.font = '24px "GBAPixel12", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unit.emote, centerX, Math.round(popY - eh / 2));
  }
}

/**
 * Crisp GBA/NDS Regional Pixel Atmosphere & Weather Layer
 * Renders authentic subtle pixel snow flurries, lake mist ribbons, Floaroma petals,
 * forest sun-motes, Oreburgh coal sparks, marsh rain, blizzard gusts, or Distortion stars!
 */
export function drawNDSWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  weather: string | undefined,
  W: number,
  H: number,
  tick: number
) {
  if (!weather || weather === 'clear') return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (weather === 'lake_mist') {
    for (let i = 0; i < 6; i++) {
      const bandY = Math.round(((i * 157 + tick * 14) % (H + 120)) - 60);
      const bandX = Math.round(Math.sin(tick * 0.45 + i * 1.7) * 80);
      ctx.fillStyle = 'rgba(216, 236, 248, 0.08)';
      ctx.fillRect(bandX - 60, bandY, W + 120, 38);
    }
    ctx.restore();
    return;
  }

  const count =
    weather === 'blizzard'
      ? 56
      : weather === 'marsh_rain'
      ? 48
      : weather === 'snow_flurry'
      ? 28
      : 22;

  for (let i = 0; i < count; i++) {
    const seedX = (i * 197 + 43) % 997;
    const seedY = (i * 313 + 71) % 991;

    if (weather === 'snow_flurry' || weather === 'blizzard') {
      const spdX = weather === 'blizzard' ? -220 : -32;
      const spdY = weather === 'blizzard' ? 185 : 54;
      const px = Math.round((((seedX / 997) * W + tick * spdX + Math.sin(tick * 1.8 + i) * 18) % W + W) % W);
      const py = Math.round((((seedY / 991) * H + tick * spdY) % H + H) % H);
      const sz = i % 3 === 0 ? 5 : 4;
      ctx.fillStyle = weather === 'blizzard' ? 'rgba(240, 250, 255, 0.78)' : 'rgba(245, 252, 255, 0.64)';
      ctx.fillRect(px, py, sz, sz);
    } else if (weather === 'marsh_rain') {
      const px = Math.round((((seedX / 997) * W - tick * 140) % W + W) % W);
      const py = Math.round((((seedY / 991) * H + tick * 420) % H + H) % H);
      ctx.fillStyle = 'rgba(168, 214, 248, 0.45)';
      ctx.fillRect(px, py, 3, 14);
    } else if (weather === 'petal_wind') {
      const px = Math.round((((seedX / 997) * W + tick * 64 + Math.sin(tick * 2 + i) * 24) % W + W) % W);
      const py = Math.round((((seedY / 991) * H + tick * 38) % H + H) % H);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 120, 0.75)' : 'rgba(255, 164, 196, 0.75)';
      ctx.fillRect(px, py, 6, 4);
    } else if (weather === 'forest_dapple') {
      const px = Math.round(((seedX / 997) * W + Math.sin(tick * 0.7 + i) * 22 + W) % W);
      const py = Math.round(((seedY / 991) * H + Math.cos(tick * 0.6 + i) * 16 + H) % H);
      const alpha = 0.22 + Math.abs(Math.sin(tick * 1.4 + i)) * 0.35;
      ctx.fillStyle = `rgba(196, 248, 156, ${alpha.toFixed(2)})`;
      ctx.fillRect(px, py, 5, 5);
    } else if (weather === 'ash_embers') {
      const px = Math.round((((seedX / 997) * W + Math.sin(tick * 1.6 + i) * 26) % W + W) % W);
      const py = Math.round((((seedY / 991) * H - tick * 48) % H + H) % H);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 168, 72, 0.72)' : 'rgba(255, 224, 112, 0.58)';
      ctx.fillRect(px, py, 4, 4);
    } else if (weather === 'distortion_void') {
      const px = Math.round(((seedX / 997) * W + Math.sin(tick * 0.8 + i) * 30 + W) % W);
      const py = Math.round((((seedY / 991) * H - tick * 24) % H + H) % H);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(192, 136, 255, 0.68)' : 'rgba(112, 228, 255, 0.62)';
      ctx.fillRect(px, py, 5, 5);
    }
  }

  ctx.restore();
}

/**
 * Historical War-Chronicle Atmospheric Patina (`古卷沙盘岁月沉淀光影层`):
 * Lays a subtle aged-parchment / dusk-amber directional warmth and weathered iron-sepia edge vignette
 * across the battlefield so the scene feels like an epic Fire Emblem / Tactics Ogre war chronicle.
 */
export function drawWarChroniclePatina(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  weather?: string
) {
  ctx.save();
  // 1. Subtle aged-sepia / slate atmospheric wash so Pokémon & terrain share one historical color temperature
  const wash =
    weather === 'blizzard' || weather === 'snow_flurry'
      ? 'rgba(34, 44, 54, 0.08)'
      : weather === 'distortion_void'
      ? 'rgba(26, 18, 38, 0.12)'
      : 'rgba(56, 44, 24, 0.08)';
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft diagonal torchlight / dusk-sun warmth from top-left + deep slate-sepia corner vignette
  const vig = ctx.createRadialGradient(
    W * 0.46,
    H * 0.46,
    Math.min(W, H) * 0.30,
    W * 0.5,
    H * 0.5,
    Math.max(W, H) * 0.74
  );
  vig.addColorStop(0, 'rgba(240, 214, 158, 0.03)');
  vig.addColorStop(0.68, 'rgba(24, 20, 16, 0.08)');
  vig.addColorStop(1, 'rgba(12, 10, 8, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
