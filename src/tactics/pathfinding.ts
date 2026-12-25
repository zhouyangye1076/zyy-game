import { ArenaBounds, BattleUnit, TacticalMove, TileCell } from './types';

/** True if a unit can END its move and stand on `cell` */
export function isTilePassable(unit: BattleUnit, cell: TileCell): boolean {
  if (cell.blocked || cell.deco || cell.pushBoulder || cell.ledge || cell.terrain === 'iron_gate') return false;
  const floats =
    unit.moveMode === 'fly' ||
    unit.moveMode === 'levitate' ||
    unit.abilityId === 'levitate' ||
    unit.types.includes('Flying');
  if (floats) return true;
  if (cell.terrain === 'water') {
    return unit.moveMode === 'swim' || unit.types.includes('Water');
  }
  if (cell.terrain === 'lava') {
    return unit.types.includes('Fire');
  }
  return true;
}

/**
 * True if a unit can PASS THROUGH `cell` mid-flight!
 * Flying / Levitating Pokémon can soar right over boulders, fences, saplings, trees, rocks, and rivers!
 */
export function canUnitTraverseTile(unit: BattleUnit, cell: TileCell): boolean {
  if (cell.terrain === 'iron_gate') return false;
  const floats =
    unit.moveMode === 'fly' ||
    unit.moveMode === 'levitate' ||
    unit.abilityId === 'levitate' ||
    unit.types.includes('Flying');
  if (floats) {
    // Cannot fly through solid multi-tile roofs/buildings or map outer border wall, CAN fly over terrain props!
    if (cell.buildingFootprint) return false;
    if (cell.blocked && !cell.deco) return false;
    return true;
  }
  return isTilePassable(unit, cell);
}

export function isHumanWalkable(cell: TileCell | undefined, allowSurf = false): boolean {
  if (!cell) return false;
  if (cell.blocked || cell.deco || cell.pushBoulder || cell.terrain === 'iron_gate') return false;
  if (cell.terrain === 'lava') return false;
  if (cell.terrain === 'water') return allowSurf;
  return true;
}

export function canStepElevation(curCell: TileCell, nextCell: TileCell, maxJump: number): boolean {
  if (maxJump >= 4) return true; // Flying / Levitate Pokémon soar freely over sheer cliffs!
  const diff = Math.abs(nextCell.height - curCell.height);
  if (diff === 0) return true;
  if (curCell.terrain === 'stairs' || nextCell.terrain === 'stairs') {
    return diff <= 2;
  }
  // Surfing/wading between water (height=0) and shoreline/sandbank (height=1)
  if ((curCell.terrain === 'water' || nextCell.terrain === 'water') && diff <= 1) {
    return true;
  }
  // Sheer mountain cliffs & elevated ramparts are strictly impassable without stairs!
  return false;
}

export function getMoveCost(unit: BattleUnit, cell: TileCell): number {
  const floats =
    unit.moveMode === 'fly' || unit.moveMode === 'levitate' || unit.abilityId === 'levitate';
  if (floats) return 1;
  if (
    cell.terrain === 'water' &&
    !unit.types.includes('Water') &&
    unit.moveMode !== 'swim'
  ) {
    return 99;
  }
  return 1;
}

export interface MovableNode {
  x: number;
  y: number;
  cost: number;
  parent?: { x: number; y: number };
  /** Direct in-memory parent link so deleting ally-occupied landing tiles NEVER breaks path walking! */
  parentNode?: MovableNode;
}

function inArena(x: number, y: number, mapW: number, mapH: number, bounds?: ArenaBounds): boolean {
  if (x < 0 || x >= mapW || y < 0 || y >= mapH) return false;
  if (!bounds) return true;
  return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
}

export function computeMovableTiles(
  unit: BattleUnit,
  tiles: TileCell[][],
  allUnits: BattleUnit[],
  bounds?: ArenaBounds
): Map<string, MovableNode> {
  const mapH = tiles.length;
  const mapW = tiles[0]?.length || 0;
  const plumeBonus = unit.heldItem === 'swift_plume' ? 1 : 0;
  const rawRange = unit.moveRange + plumeBonus;
  const effectiveMove = unit.status === 'paralyze' ? Math.max(2, Math.floor(rawRange * 0.6)) : rawRange;
  const floats =
    unit.moveMode === 'fly' ||
    unit.moveMode === 'levitate' ||
    unit.abilityId === 'levitate' ||
    unit.types.includes('Flying');
  const effectiveJump = floats ? 5 : 1;

  const occupiedByEnemy = new Set<string>();
  const occupiedByAlly = new Set<string>();
  /** Zone of Control (ZOC 前排拦截区): Ground units pay +2 move cost entering tiles adjacent to awake enemy Pokémon! */
  const enemyZocSet = new Set<string>();
  const zocDirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  for (const u of allUnits) {
    if (u.hp <= 0 || u.uid === unit.uid || u.hiddenInCutscene) continue;
    const key = `${u.x},${u.y}`;
    const sameSide = (u.team === 'enemy') === (unit.team === 'enemy');
    if (sameSide) {
      occupiedByAlly.add(key);
    } else {
      occupiedByEnemy.add(key);
      if (!u.isTrainer && u.status !== 'sleep') {
        for (const [zdx, zdy] of zocDirs) {
          enemyZocSet.add(`${u.x + zdx},${u.y + zdy}`);
        }
      }
    }
  }

  const best = new Map<string, MovableNode>();
  const queue: MovableNode[] = [{ x: unit.x, y: unit.y, cost: 0 }];
  best.set(`${unit.x},${unit.y}`, queue[0]);

  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift()!;
    const curCell = tiles[cur.y][cur.x];

    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inArena(nx, ny, mapW, mapH, bounds)) continue;
      const key = `${nx},${ny}`;
      if (occupiedByEnemy.has(key)) continue;

      const nextCell = tiles[ny][nx];
      if (!canUnitTraverseTile(unit, nextCell)) continue;
      if (!canStepElevation(curCell, nextCell, effectiveJump)) continue;

      const zocPenalty = !floats && enemyZocSet.has(key) ? 2 : 0;
      const nextCost = cur.cost + getMoveCost(unit, nextCell) + zocPenalty;
      if (nextCost > effectiveMove) continue;

      const prev = best.get(key);
      if (!prev || nextCost < prev.cost) {
        const node: MovableNode = {
          x: nx,
          y: ny,
          cost: nextCost,
          parent: { x: cur.x, y: cur.y },
          parentNode: cur,
        };
        best.set(key, node);
        queue.push(node);
      }
    }
  }

  // Remove tiles where the unit cannot STOP (teammates or mid-flight obstacle props), preserving parentNode links!
  for (const [k, node] of Array.from(best.entries())) {
    if (node.x === unit.x && node.y === unit.y) continue;
    if (occupiedByAlly.has(k) || !isTilePassable(unit, tiles[node.y][node.x])) {
      best.delete(k);
    }
  }

  return best;
}

export function computeTargetableTiles(
  ox: number,
  oy: number,
  move: TacticalMove,
  tiles: TileCell[][],
  bounds?: ArenaBounds
): { x: number; y: number }[] {
  const mapH = tiles.length;
  const mapW = tiles[0]?.length || 0;
  const originH = tiles[oy][ox].height;
  const maxR = move.maxRange;
  const result: { x: number; y: number }[] = [];

  if (move.aoe === 'self' || move.maxRange === 0) {
    return [{ x: ox, y: oy }];
  }

  if (move.aoe === 'line') {
    const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    for (const [dx, dy] of dirs) {
      for (let step = move.minRange; step <= maxR; step++) {
        const nx = ox + dx * step;
        const ny = oy + dy * step;
        if (!inArena(nx, ny, mapW, mapH, bounds)) break;
        if (tiles[ny][nx].blocked || tiles[ny][nx].terrain === 'iron_gate') break;
        if (Math.abs(tiles[ny][nx].height - originH) <= move.vTolerance) {
          result.push({ x: nx, y: ny });
        }
      }
    }
    return result;
  }

  const minY = bounds ? Math.max(0, bounds.minY) : Math.max(0, oy - maxR);
  const maxY = bounds ? Math.min(mapH - 1, bounds.maxY) : Math.min(mapH - 1, oy + maxR);
  const minX = bounds ? Math.max(0, bounds.minX) : Math.max(0, ox - maxR);
  const maxX = bounds ? Math.min(mapW - 1, bounds.maxX) : Math.min(mapW - 1, ox + maxR);

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.abs(x - ox) + Math.abs(y - oy);
      if (dist < move.minRange || dist > maxR) continue;
      if ((tiles[y][x].deco || tiles[y][x].blocked) && move.maxRange === 1) continue;
      if (Math.abs(tiles[y][x].height - originH) > move.vTolerance) continue;
      result.push({ x, y });
    }
  }
  return result;
}

export function computeAOETiles(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  move: TacticalMove,
  tiles: TileCell[][],
  bounds?: ArenaBounds
): { x: number; y: number }[] {
  const mapH = tiles.length;
  const mapW = tiles[0]?.length || 0;

  if (move.aoe === 'single' || move.aoe === 'self') {
    return [{ x: tx, y: ty }];
  }

  if (move.aoe === 'line') {
    const dx = Math.sign(tx - ox);
    const dy = Math.sign(ty - oy);
    if (dx === 0 && dy === 0) return [{ x: ox, y: oy }];
    const out: { x: number; y: number }[] = [];
    const originH = tiles[oy][ox].height;
    for (let s = 1; s <= move.maxRange; s++) {
      const nx = ox + dx * s;
      const ny = oy + dy * s;
      if (!inArena(nx, ny, mapW, mapH, bounds)) break;
      if (tiles[ny][nx].deco || tiles[ny][nx].blocked || tiles[ny][nx].terrain === 'iron_gate') break;
      if (Math.abs(tiles[ny][nx].height - originH) <= move.vTolerance) {
        out.push({ x: nx, y: ny });
      }
    }
    return out;
  }

  if (move.aoe === 'ring') {
    const r = move.aoeRadius ?? 2;
    const out: { x: number; y: number }[] = [];
    const centerH = tiles[oy][ox].height;
    for (let y = oy - r; y <= oy + r; y++) {
      for (let x = ox - r; x <= ox + r; x++) {
        if (!inArena(x, y, mapW, mapH, bounds)) continue;
        const d = Math.abs(x - ox) + Math.abs(y - oy);
        if (d >= 1 && d <= r && Math.abs(tiles[y][x].height - centerH) <= move.vTolerance) {
          out.push({ x, y });
        }
      }
    }
    return out;
  }

  const radius = move.aoeRadius ?? 1;
  const targetH = tiles[ty][tx].height;
  const out: { x: number; y: number }[] = [];
  for (let y = ty - radius; y <= ty + radius; y++) {
    for (let x = tx - radius; x <= tx + radius; x++) {
      if (!inArena(x, y, mapW, mapH, bounds)) continue;
      const d = Math.abs(x - tx) + Math.abs(y - ty);
      if (move.aoe === 'cross' && d <= radius && (x === tx || y === ty)) {
        if (Math.abs(tiles[y][x].height - targetH) <= 2) out.push({ x, y });
      } else if (move.aoe === 'diamond' && d <= radius) {
        if (Math.abs(tiles[y][x].height - targetH) <= 2) out.push({ x, y });
      }
    }
  }
  return out;
}

export function findWorldWalkPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  tiles: TileCell[][],
  occupiedSet: Set<string>,
  maxSteps = 34,
  allowSurf = false
): { x: number; y: number }[] {
  const mapH = tiles.length;
  const mapW = tiles[0]?.length || 0;
  if (sx === tx && sy === ty) return [];

  // Do not pathfind across sliding ice automatically (let player step onto ice edge to slide!)
  const targetBlocked = !isHumanWalkable(tiles[ty]?.[tx], allowSurf) || occupiedSet.has(`${tx},${ty}`);
  const parent = new Map<string, { x: number; y: number } | null>();
  const distMap = new Map<string, number>();
  const startKey = `${sx},${sy}`;
  parent.set(startKey, null);
  distMap.set(startKey, 0);

  const queue: { x: number; y: number }[] = [{ x: sx, y: sy }];
  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  let reachedKey: string | null = null;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curKey = `${cur.x},${cur.y}`;
    const d = distMap.get(curKey)!;

    if (!targetBlocked && cur.x === tx && cur.y === ty) {
      reachedKey = curKey;
      break;
    }
    if (targetBlocked && Math.abs(cur.x - tx) + Math.abs(cur.y - ty) === 1) {
      const curH = tiles[cur.y][cur.x].height;
      const th = tiles[ty]?.[tx]?.height ?? curH;
      if (Math.abs(curH - th) <= 2) {
        reachedKey = curKey;
        break;
      }
    }
    if (d >= maxSteps) continue;

    const curCell = tiles[cur.y][cur.x];
    if (curCell.terrain === 'ice_slide' && d > 0) continue;

    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= mapW || ny < 0 || ny >= mapH) continue;
      const nKey = `${nx},${ny}`;
      if (parent.has(nKey)) continue;
      const cell = tiles[ny][nx];
      if (cell.ledge === 'S' && !(dx === 0 && dy === 1)) continue;
      if (curCell.ledge === 'S' && !(dx === 0 && dy === 1)) continue;
      if (!isHumanWalkable(cell, allowSurf)) continue;
      if (occupiedSet.has(nKey)) continue;
      if (!canStepElevation(curCell, cell, 1)) continue;

      parent.set(nKey, cur);
      distMap.set(nKey, d + 1);
      queue.push({ x: nx, y: ny });
    }
  }

  if (!reachedKey) return [];
  const path: { x: number; y: number }[] = [];
  let k: string | null = reachedKey;
  while (k) {
    const [px, py] = k.split(',').map(Number);
    path.unshift({ x: px, y: py });
    const p = parent.get(k);
    k = p ? `${p.x},${p.y}` : null;
  }
  return path;
}
