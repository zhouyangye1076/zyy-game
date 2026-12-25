import { AIAdaptiveModifier, EnemyTacticMode } from '../tactics/ai';
import { canStepElevation, isHumanWalkable } from '../tactics/pathfinding';
import { TYPE_META } from '../tactics/typeChart';
import { PokeType, PropType, TacticalMove, TerrainType, TileCell } from '../tactics/types';
import { WorldEncounterDef } from './data/sinnohWorld';
import { SPECIES } from './data/species';
import { PlayerHabitProfile, UnitSpawnSpec } from './state';

/** Fast deterministic Mulberry32 PRNG for reproducible & verifiable per-battle randomization */
export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEmptyHabitProfile(): PlayerHabitProfile {
  return {
    battlesSampled: 0,
    meleeAttacks: 0,
    rangedAttacks: 0,
    aoeAttacks: 0,
    statusBuffMoves: 0,
    defensiveWaits: 0,
    earlyRushHits: 0,
    typeUsage: {},
  };
}

export function ensureHabitProfile(p?: PlayerHabitProfile): PlayerHabitProfile {
  if (!p) return createEmptyHabitProfile();
  return {
    battlesSampled: p.battlesSampled ?? 0,
    meleeAttacks: p.meleeAttacks ?? 0,
    rangedAttacks: p.rangedAttacks ?? 0,
    aoeAttacks: p.aoeAttacks ?? 0,
    statusBuffMoves: p.statusBuffMoves ?? 0,
    defensiveWaits: p.defensiveWaits ?? 0,
    earlyRushHits: p.earlyRushHits ?? 0,
    typeUsage: { ...(p.typeUsage ?? {}) },
  };
}

export function recordPlayerMoveHabit(
  profile: PlayerHabitProfile,
  move: TacticalMove,
  attackDist: number,
  turnNumber: number,
  targetsHit = 1
) {
  if (move.category === 'Status') {
    profile.statusBuffMoves++;
    return;
  }
  if (attackDist >= 2) {
    profile.rangedAttacks++;
  } else {
    profile.meleeAttacks++;
  }
  if (
    move.aoe === 'ring' ||
    move.aoe === 'cross' ||
    (move.aoe !== 'single' && targetsHit >= 2)
  ) {
    profile.aoeAttacks++;
  }
  if (turnNumber <= 2) {
    profile.earlyRushHits++;
  }
  profile.typeUsage[move.type] = (profile.typeUsage[move.type] ?? 0) + 1;
}

export function recordPlayerWaitHabit(profile: PlayerHabitProfile) {
  profile.defensiveWaits++;
}

export function recordBattleCompletedHabit(profile: PlayerHabitProfile) {
  profile.battlesSampled++;
}

export type PlayerHabitKind =
  | 'balanced'
  | 'aoe_bomber'
  | 'ranged_sniper'
  | 'turtle_defense'
  | 'blitz_rusher'
  | 'element_specialist';

export interface EnemyHabitCounterPlan {
  kind: PlayerHabitKind;
  /** Concise player style readout shown in Camp / Sidebar */
  habitSummary: string;
  /** Short enemy counter-tactic badge, e.g. '散兵防轰阵' / '猎法突袭翼' */
  counterTag: string;
  /** Full battle-start intelligence warning */
  counterNotice: string;
  overrideTactic?: EnemyTacticMode;
  aiMod: AIAdaptiveModifier;
  favoredType?: PokeType;
}

/** Counter-species pools (grouped by low / mid / high level tier) that resist or punish the player's overused attack type! */
const TYPE_COUNTER_POOLS: Partial<
  Record<PokeType, { low: string[]; mid: string[]; high: string[] }>
> = {
  Fire: {
    low: ['geodude', 'buizel', 'houndour'],
    mid: ['graveler', 'floatzel', 'onix', 'houndoom'],
    high: ['floatzel', 'houndoom', 'gyarados', 'rampardos'],
  },
  Water: {
    low: ['budew', 'shinx', 'pikachu'],
    mid: ['roselia', 'luxio', 'electabuzz'],
    high: ['roserade', 'luxray', 'electivire', 'abomasnow'],
  },
  Grass: {
    low: ['zubat', 'houndour', 'starly', 'stunky'],
    mid: ['golbat', 'staravia', 'roselia', 'magmar'],
    high: ['crobat', 'houndoom', 'skuntank', 'magmortar'],
  },
  Electric: {
    low: ['geodude', 'gible', 'budew'],
    mid: ['graveler', 'onix', 'gabite', 'roselia'],
    high: ['gabite', 'roserade', 'electivire', 'abomasnow'],
  },
  Ground: {
    low: ['zubat', 'starly', 'gastly'],
    mid: ['golbat', 'staravia', 'haunter', 'scyther'],
    high: ['crobat', 'staraptor', 'gengar', 'gyarados'],
  },
  Fighting: {
    low: ['zubat', 'gastly', 'abra'],
    mid: ['golbat', 'haunter', 'kadabra', 'scyther'],
    high: ['crobat', 'gengar', 'alakazam', 'togekiss'],
  },
  Psychic: {
    low: ['houndour', 'stunky', 'gastly'],
    mid: ['sneasel', 'metang', 'haunter'],
    high: ['weavile', 'skuntank', 'houndoom', 'spiritomb'],
  },
  Rock: {
    low: ['machop', 'buizel', 'croagunk'],
    mid: ['machoke', 'floatzel', 'metang'],
    high: ['toxicroak', 'floatzel', 'lucario'],
  },
  Flying: {
    low: ['geodude', 'shinx', 'pikachu'],
    mid: ['graveler', 'luxio', 'onix', 'sneasel'],
    high: ['luxray', 'electivire', 'rampardos', 'weavile'],
  },
  Ice: {
    low: ['houndour', 'machop', 'beldum'],
    mid: ['monferno', 'machoke', 'metang', 'magmar'],
    high: ['houndoom', 'magmortar', 'lucario'],
  },
};

export function analyzePlayerHabits(
  rawProfile?: PlayerHabitProfile,
  isTutorial = false
): EnemyHabitCounterPlan {
  const p = ensureHabitProfile(rawProfile);
  const totalAttacks = p.meleeAttacks + p.rangedAttacks;

  // Find player's #1 most-used damaging element
  let topType: PokeType | undefined;
  let topTypeCount = 0;
  for (const [k, cnt] of Object.entries(p.typeUsage) as [PokeType, number][]) {
    if ((cnt ?? 0) > topTypeCount) {
      topTypeCount = cnt ?? 0;
      topType = k;
    }
  }
  const topTypeRatio = totalAttacks > 0 ? topTypeCount / totalAttacks : 0;
  const topTypeCn = topType ? TYPE_META[topType]?.cn ?? topType : '';
  const favoredType = topType && topTypeCount >= 3 && topTypeRatio >= 0.36 ? topType : undefined;

  if (isTutorial || totalAttacks < 4) {
    return {
      kind: 'balanced',
      habitSummary:
        totalAttacks === 0
          ? '尚在初战（记录移动、射程、属性与阵型习惯中）'
          : `样本积累中（近战${p.meleeAttacks} / 远程${p.rangedAttacks}${topTypeCn ? ` · 常使${topTypeCn}系` : ''}）`,
      counterTag: '',
      counterNotice: '',
      aiMod: {},
    };
  }

  const aoeRatio = p.aoeAttacks / totalAttacks;
  const rangedRatio = p.rangedAttacks / totalAttacks;
  const waitRatio = p.defensiveWaits / Math.max(1, totalAttacks + p.defensiveWaits);
  const rushRatio = p.earlyRushHits / totalAttacks;

  if (aoeRatio >= 0.28 && p.aoeAttacks >= 3) {
    return {
      kind: 'aoe_bomber',
      habitSummary: `范围轰炸流（AOE 占比 ${Math.round(aoeRatio * 100)}%${topTypeCn ? ` · 主攻${topTypeCn}系` : ''}）`,
      counterTag: '散兵防轰阵',
      counterNotice: `敌军侦知你惯用范围招式清场（占比${Math.round(aoeRatio * 100)}%），已改结【散兵防轰阵】拉开间距并增派免震/抗性前锋！`,
      overrideTactic: 'pincer',
      aiMod: { antiAoeDispersion: true },
      favoredType: favoredType ?? 'Ground',
    };
  }

  if (rangedRatio >= 0.52 && p.rangedAttacks >= 4) {
    return {
      kind: 'ranged_sniper',
      habitSummary: `远程炮台消耗（远程占比 ${Math.round(rangedRatio * 100)}%${topTypeCn ? ` · 主攻${topTypeCn}系` : ''}）`,
      counterTag: '猎法突袭翼',
      counterNotice: `敌军侦知你偏爱远程炮台消耗（占比${Math.round(rangedRatio * 100)}%），已调配【高速猎法侧翼】绕过前排专切后排法师！`,
      aiMod: { diveBacklineBoost: 15 },
      favoredType,
    };
  }

  if (waitRatio >= 0.34 && rushRatio < 0.22) {
    return {
      kind: 'turtle_defense',
      habitSummary: `稳健缩阵反击（待命布防占比 ${Math.round(waitRatio * 100)}%${topTypeCn ? ` · 主攻${topTypeCn}系` : ''}）`,
      counterTag: '步坦强压阵',
      counterNotice: `敌军侦知你习惯缩阵固守待敌，二线主力将提前整队结成【密集步坦盾墙】全线压上！`,
      overrideTactic: 'phalanx',
      aiMod: { earlyWakeBonus: 1 },
      favoredType,
    };
  }

  if (rushRatio >= 0.42 && p.earlyRushHits >= 4) {
    return {
      kind: 'blitz_rusher',
      habitSummary: `闪电突进强攻（开局突击占比 ${Math.round(rushRatio * 100)}%${topTypeCn ? ` · 主攻${topTypeCn}系` : ''}）`,
      counterTag: '诱敌伏击圈',
      counterNotice: `敌军侦知你开局喜率快骑孤军猛冲，已设下【交叉伏击火网】专门集火脱节突进的前锋！`,
      aiMod: { isolatePunishBoost: 14 },
      favoredType,
    };
  }

  if (favoredType) {
    return {
      kind: 'element_specialist',
      habitSummary: `单系精修强攻（${topTypeCn}系招式占比 ${Math.round(topTypeRatio * 100)}%）`,
      counterTag: `抗${topTypeCn}针对卫`,
      counterNotice: `敌军探知你高频仰仗【${topTypeCn}系】招式破敌（占比${Math.round(topTypeRatio * 100)}%），前锋已换装抗${topTypeCn}克制兵种！`,
      aiMod: {},
      favoredType,
    };
  }

  return {
    kind: 'balanced',
    habitSummary: `奇正均衡（近战${Math.round((1 - rangedRatio) * 100)}% / 远程${Math.round(rangedRatio * 100)}%${topTypeCn ? ` · 常使${topTypeCn}系` : ''}）`,
    counterTag: '',
    counterNotice: '',
    aiMod: {},
  };
}

// ============================================================================
// Lore-Safe Same-Tier Biome / Faction Minor Grunt Pools (`次要杂兵同阶生态池`)
// Never touches Bosses, Trainers, Allies, or Dialogue `actorKey` units!
// ============================================================================
const SAME_TIER_POOLS: string[][] = [
  // Rookie Tier (BST ~125..156, Lv 7..16)
  ['zubat', 'stunky', 'glameow', 'croagunk', 'houndour', 'shinx'],
  ['geodude', 'machop', 'cranidos', 'croagunk'],
  ['budew', 'zubat', 'gastly', 'abra'],
  // Mid Tier (BST ~175..224, Lv 17..32)
  ['golbat', 'kadabra', 'luxio', 'haunter', 'sneasel'],
  ['graveler', 'onix', 'machoke', 'metang'],
  ['roselia', 'golbat', 'haunter', 'rotom'],
  ['magmar', 'electabuzz', 'purugly', 'scyther'],
  // Elite Tier (BST ~232..268, Lv 33..46)
  ['crobat', 'toxicroak', 'skuntank', 'houndoom', 'weavile'],
  ['alakazam', 'gengar', 'mismagius', 'froslass', 'spiritomb'],
  ['electivire', 'magmortar', 'luxray', 'rampardos', 'abomasnow'],
  ['floatzel', 'gyarados', 'roserade'],
];

function pickTierPoolForSpecies(speciesId: string): string[] | null {
  for (const pool of SAME_TIER_POOLS) {
    if (pool.includes(speciesId)) return pool;
  }
  return null;
}

function replaceSpeciesTagName(oldTag: string | undefined, newSpeciesId: string): string | undefined {
  if (!oldTag) return undefined;
  const sp = SPECIES[newSpeciesId];
  if (!sp) return oldTag;
  const idx = oldTag.lastIndexOf('·');
  if (idx >= 0) {
    return `${oldTag.slice(0, idx)}·${sp.name}`;
  }
  return `${oldTag}·${sp.name}`;
}

export function randomizeEncounterEnemySpecs(
  enc: WorldEncounterDef,
  baseSpecs: UnitSpawnSpec[],
  tiles: TileCell[][],
  counterPlan: EnemyHabitCounterPlan,
  seed: number
): { specs: UnitSpawnSpec[]; rosterNote: string } {
  if (enc.isTutorial) {
    return {
      specs: baseSpecs.map((s) => ({ ...s })),
      rosterNote: '',
    };
  }

  const rng = createSeededRng(seed ^ 0x9e3779b9);
  const specs = baseSpecs.map((s) => ({ ...s }));
  const occupied = new Set<string>([`${enc.heroBattlePos.x},${enc.heroBattlePos.y}`]);
  for (const s of specs) occupied.add(`${s.x},${s.y}`);
  for (const sg of enc.splitGroups ?? []) occupied.add(`${sg.x},${sg.y}`);
  for (const wg of enc.detachment?.wingSpawns ?? []) occupied.add(`${wg.x},${wg.y}`);

  // Eligible minor grunts: enemy, non-boss, non-trainer, and NO story `actorKey`!
  const minorIndices: number[] = [];
  specs.forEach((s, idx) => {
    if ((s.team ?? 'enemy') === 'enemy' && !s.isBoss && !s.isTrainer && !s.actorKey) {
      minorIndices.push(idx);
    }
  });

  if (minorIndices.length === 0) {
    return { specs, rosterNote: '' };
  }

  let swappedCount = 0;
  let counterInjected = 0;

  // 1. Inject 1–2 targeted elemental counter-grunts if the player overuses a single element!
  if (counterPlan.favoredType && TYPE_COUNTER_POOLS[counterPlan.favoredType]) {
    const tierPools = TYPE_COUNTER_POOLS[counterPlan.favoredType]!;
    const pool =
      enc.recLevel <= 16 ? tierPools.low : enc.recLevel <= 32 ? tierPools.mid : tierPools.high;
    const validPool = pool.filter((id) => Boolean(SPECIES[id]));
    if (validPool.length > 0) {
      for (const mIdx of minorIndices) {
        if (counterInjected >= 2) break;
        const cur = specs[mIdx];
        if ((cur.aiRole ?? 'vanguard') !== 'vanguard' && counterInjected >= 1) continue;
        // Don't swap water-deployed swimmers onto land-only species!
        const tile = tiles[cur.y]?.[cur.x];
        const pickId = validPool[Math.floor(rng() * validPool.length)];
        const pickSp = SPECIES[pickId];
        if (!pickSp) continue;
        if (tile?.terrain === 'water' && pickSp.moveMode === 'walk' && !pickSp.types.includes('Water') && !pickSp.types.includes('Flying')) {
          continue;
        }
        cur.speciesId = pickId;
        const cn = TYPE_META[counterPlan.favoredType]?.cn ?? '';
        cur.trainerTag = `抗${cn}精锐·${pickSp.name}`;
        counterInjected++;
      }
    }
  }

  // 2. Rotate ~35% of remaining minor grunts within their same-tier faction/biome pool
  for (const mIdx of minorIndices) {
    const cur = specs[mIdx];
    if (cur.trainerTag?.startsWith('抗')) continue;
    if (rng() < 0.36) {
      const pool = pickTierPoolForSpecies(cur.speciesId)?.filter((id) => id !== cur.speciesId && Boolean(SPECIES[id]));
      if (pool && pool.length > 0) {
        const pickId = pool[Math.floor(rng() * pool.length)];
        const pickSp = SPECIES[pickId];
        const tile = tiles[cur.y]?.[cur.x];
        const waterBlocked =
          tile?.terrain === 'water' &&
          pickSp.moveMode === 'walk' &&
          !pickSp.types.includes('Water') &&
          !pickSp.types.includes('Flying');
        if (!waterBlocked) {
          cur.speciesId = pickId;
          cur.trainerTag = replaceSpeciesTagName(cur.trainerTag, pickId);
          swappedCount++;
        }
      }
    }

    // 3. Bounded micro-stat combat personality (±7% trade-off: never overpowered or underpowered!)
    const traitRoll = rng();
    if (traitRoll < 0.28) {
      cur.offMult = (cur.offMult ?? 1) * 1.07;
      cur.defMult = (cur.defMult ?? 1) * 0.94;
    } else if (traitRoll < 0.56) {
      cur.defMult = (cur.defMult ?? 1) * 1.08;
      cur.spdMult = (cur.spdMult ?? 1) * 0.94;
    } else if (traitRoll < 0.80) {
      cur.spdMult = (cur.spdMult ?? 1) * 1.07;
      cur.hpMult = (cur.hpMult ?? 1) * 0.95;
    }
    if (counterPlan.kind === 'ranged_sniper' && (cur.aiRole ?? 'vanguard') === 'vanguard' && rng() < 0.4) {
      cur.heldItem = 'swift_plume';
    }

    // 4. Subtle 1-tile tactical formation jitter on same elevation
    if (rng() < 0.45) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      const startD = Math.floor(rng() * 4);
      const baseCell = tiles[cur.y]?.[cur.x];
      for (let k = 0; k < 4; k++) {
        const [dx, dy] = dirs[(startD + k) % 4];
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        const nk = `${nx},${ny}`;
        if (
          nx <= enc.arena.minX ||
          nx >= enc.arena.maxX ||
          ny <= enc.arena.minY ||
          ny >= enc.arena.maxY ||
          occupied.has(nk)
        ) {
          continue;
        }
        const nCell = tiles[ny]?.[nx];
        if (!nCell || !baseCell || nCell.height !== baseCell.height) continue;
        if (!isHumanWalkable(nCell, false) || nCell.terrain === 'stairs' || nCell.warpTo) continue;
        occupied.delete(`${cur.x},${cur.y}`);
        cur.x = nx;
        cur.y = ny;
        occupied.add(nk);
        break;
      }
    }
  }

  // 5. Zero-sum ±1 level variance across minor grunts (keeps total stage power budget 100% balanced!)
  if (minorIndices.length >= 4) {
    const pairs = Math.min(2, Math.floor(minorIndices.length / 3));
    for (let p = 0; p < pairs; p++) {
      const iA = minorIndices[(p * 2) % minorIndices.length];
      const iB = minorIndices[(p * 2 + 1) % minorIndices.length];
      if (iA !== iB && specs[iB].level > 3) {
        specs[iA].level += 1;
        specs[iB].level -= 1;
      }
    }
  }

  const notes: string[] = [];
  if (counterInjected > 0) notes.push(`针对配兵×${counterInjected}`);
  if (swappedCount > 0) notes.push(`巡防轮换×${swappedCount}`);
  return {
    specs,
    rosterNote: notes.join('·'),
  };
}

// ============================================================================
// Connectivity-Verified Procedural Battlefield Terrain Mutator
// Shifts mountain passes (`stairs`), river bends / driftwood bridges, and maze
// obstacles on each battle entry — rolling back ANY mutation that blocks a path!
// ============================================================================
function cloneCell(c: TileCell): TileCell {
  return {
    ...c,
    buildingFootprint: c.buildingFootprint ? [...c.buildingFootprint] : undefined,
    warpTo: c.warpTo ? { ...c.warpTo } : undefined,
    landmine: c.landmine ? { ...c.landmine } : undefined,
  };
}

export function verifyArenaGroundConnectivity(
  tiles: TileCell[][],
  enc: WorldEncounterDef,
  requiredGroundGoals: { x: number; y: number }[]
): boolean {
  const start = enc.heroBattlePos;
  if (!isHumanWalkable(tiles[start.y]?.[start.x], false)) return false;

  const vis = new Set<string>([`${start.x},${start.y}`]);
  const q: [number, number][] = [[start.x, start.y]];
  while (q.length > 0) {
    const [cx, cy] = q.shift()!;
    const cur = tiles[cy]?.[cx];
    if (!cur) continue;
    if (cur.warpTo) {
      const wk = `${cur.warpTo.x},${cur.warpTo.y}`;
      if (!vis.has(wk)) {
        vis.add(wk);
        q.push([cur.warpTo.x, cur.warpTo.y]);
      }
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cx + dx;
      const ny = cy + dy;
      const nk = `${nx},${ny}`;
      if (
        nx < enc.arena.minX ||
        nx > enc.arena.maxX ||
        ny < enc.arena.minY ||
        ny > enc.arena.maxY ||
        vis.has(nk)
      ) {
        continue;
      }
      const nxt = tiles[ny]?.[nx];
      if (!isHumanWalkable(nxt, false)) continue;
      if (!canStepElevation(cur, nxt, 1)) continue;
      vis.add(nk);
      q.push([nx, ny]);
    }
  }

  // Every required ground goal must either be directly reachable or adjacent (within 1 tile) to reachable ground!
  for (const g of requiredGroundGoals) {
    const ok = [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => vis.has(`${g.x + dx},${g.y + dy}`));
    if (!ok) return false;
  }
  return true;
}

export function applyDynamicBattlefieldTerrain(
  enc: WorldEncounterDef,
  tiles: TileCell[][],
  extraProtected: { x: number; y: number }[],
  seed: number
): { mutatedCount: number; terrainNote: string } {
  if (enc.isTutorial || enc.id === 'enc24_galactic_hq_teleporters') {
    return { mutatedCount: 0, terrainNote: '' };
  }

  const rng = createSeededRng(seed ^ 0x517cc1b7);
  const protectedSet = new Set<string>();
  const protectRadius = (cx: number, cy: number, rad: number) => {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        protectedSet.add(`${cx + dx},${cy + dy}`);
      }
    }
  };

  // Protect Hero, split anchors, all units, midEvent spawns, mines, warps, switches, gates & objective zones!
  protectRadius(enc.heroBattlePos.x, enc.heroBattlePos.y, 2);
  for (const sg of enc.splitGroups ?? []) protectRadius(sg.x, sg.y, 2);
  for (const wg of enc.detachment?.wingSpawns ?? []) protectRadius(wg.x, wg.y, 2);
  for (const ep of extraProtected) protectRadius(ep.x, ep.y, 1);
  for (const u of enc.units) protectRadius(u.x, u.y, 1);
  for (const me of enc.midEvents ?? []) {
    for (const sp of me.spawns ?? []) protectRadius(sp.x, sp.y, 1);
    if (me.hatchCompanion) protectRadius(me.hatchCompanion.x, me.hatchCompanion.y, 1);
    if (me.rejoinCompanion) protectRadius(me.rejoinCompanion.x, me.rejoinCompanion.y, 1);
  }
  for (const pm of enc.prelaidMines ?? []) protectRadius(pm.x, pm.y, 1);
  if (enc.objective?.seizeTile) protectRadius(enc.objective.seizeTile.x, enc.objective.seizeTile.y, 1);
  for (const z of [enc.objective?.defendZone, enc.objective?.escapeZone]) {
    if (!z) continue;
    for (let y = z.minY; y <= z.maxY; y++) {
      for (let x = z.minX; x <= z.maxX; x++) protectedSet.add(`${x},${y}`);
    }
  }
  for (let y = enc.arena.minY; y <= enc.arena.maxY; y++) {
    for (let x = enc.arena.minX; x <= enc.arena.maxX; x++) {
      const c = tiles[y]?.[x];
      if (!c) continue;
      if (c.warpTo || c.switchId || c.gateId || c.buildingFootprint || c.terrain === 'portal_mat') {
        protectRadius(x, y, 1);
      }
    }
  }

  // Record baseline ground-reachable goals BEFORE any mutation so we preserve 100% of reachable targets!
  const candidateGoals: { x: number; y: number }[] = [];
  for (const sg of enc.splitGroups ?? []) candidateGoals.push({ x: sg.x, y: sg.y });
  for (const wg of enc.detachment?.wingSpawns ?? []) candidateGoals.push({ x: wg.x, y: wg.y });
  for (const u of enc.units) candidateGoals.push({ x: u.x, y: u.y });
  if (enc.objective?.seizeTile) candidateGoals.push(enc.objective.seizeTile);
  if (enc.objective?.escapeZone) {
    candidateGoals.push({
      x: Math.round((enc.objective.escapeZone.minX + enc.objective.escapeZone.maxX) * 0.5),
      y: Math.round((enc.objective.escapeZone.minY + enc.objective.escapeZone.maxY) * 0.5),
    });
  }

  // Keep only goals that were ALREADY ground-reachable on the base map (excludes deep-water swimmers & sky fliers)
  const requiredGroundGoals = candidateGoals.filter((g) =>
    verifyArenaGroundConnectivity(tiles, enc, [g])
  );

  let mutatedCount = 0;
  let passShifted = 0;
  let riverShifted = 0;
  let mazeWallsAdded = 0;

  const tryMutate = (edits: { x: number; y: number; apply: (cell: TileCell) => void }[]): boolean => {
    const backups = edits.map((e) => ({ x: e.x, y: e.y, prev: cloneCell(tiles[e.y][e.x]) }));
    for (const e of edits) e.apply(tiles[e.y][e.x]);
    if (verifyArenaGroundConnectivity(tiles, enc, requiredGroundGoals)) {
      mutatedCount += edits.length;
      return true;
    }
    for (const b of backups) tiles[b.y][b.x] = b.prev;
    return false;
  };

  // 1. Mountain Cliff Pass Mutation (`山地山口随机开合移位`):
  const cliffCandidates: { x: number; y: number; lowH: number }[] = [];
  const stairTiles: { x: number; y: number; adjMaxH: number; adjTerrain: TerrainType }[] = [];
  for (let y = enc.arena.minY + 1; y <= enc.arena.maxY - 1; y++) {
    for (let x = enc.arena.minX + 1; x <= enc.arena.maxX - 1; x++) {
      if (protectedSet.has(`${x},${y}`)) continue;
      const c = tiles[y]?.[x];
      if (!c || c.blocked || c.deco || c.terrain === 'water' || c.terrain === 'lava') continue;
      const nbs = [
        tiles[y - 1]?.[x],
        tiles[y + 1]?.[x],
        tiles[y]?.[x - 1],
        tiles[y]?.[x + 1],
      ].filter(Boolean) as TileCell[];
      if (c.terrain === 'stairs') {
        const stairNbs = nbs.filter((n) => n.terrain === 'stairs').length;
        const nonStairUpper = nbs.find((n) => n.terrain !== 'stairs' && n.height >= c.height);
        if (stairNbs >= 1 && nonStairUpper) {
          stairTiles.push({ x, y, adjMaxH: nonStairUpper.height, adjTerrain: nonStairUpper.terrain });
        }
      } else {
        const lowerNb = nbs.find(
          (n) =>
            !n.blocked &&
            !n.deco &&
            n.terrain !== 'water' &&
            n.terrain !== 'lava' &&
            n.terrain !== 'stairs' &&
            c.height - n.height === 1
        );
        const nearStair = nbs.some((n) => n.terrain === 'stairs');
        if (lowerNb && !nearStair) {
          cliffCandidates.push({ x, y, lowH: lowerNb.height });
        }
      }
    }
  }

  if (cliffCandidates.length > 0) {
    // Carve 1 new temporary mountain pass along a sheer cliff face!
    const pickIdx = Math.floor(rng() * cliffCandidates.length);
    const cp = cliffCandidates[pickIdx];
    if (
      tryMutate([
        {
          x: cp.x,
          y: cp.y,
          apply: (cell) => {
            cell.terrain = 'stairs';
            cell.height = cp.lowH;
            cell.deco = undefined;
            cell.blocked = false;
          },
        },
      ])
    ) {
      passShifted++;
    }
    // And try sealing 1 tile of an existing wide stair ramp into sheer cliff so the pass shifts!
    if (stairTiles.length >= 2) {
      const st = stairTiles[Math.floor(rng() * stairTiles.length)];
      if (
        tryMutate([
          {
            x: st.x,
            y: st.y,
            apply: (cell) => {
              cell.terrain = st.adjTerrain === 'stairs' ? 'rock' : st.adjTerrain;
              cell.height = st.adjMaxH;
            },
          },
        ])
      ) {
        passShifted++;
      }
    }
  }

  // 2. River / Marsh Channel & Driftwood Plank Ford Mutation (`河流浅滩与断桥改道`):
  const bankToWaterCands: { x: number; y: number }[] = [];
  const narrowFordCands: { x: number; y: number }[] = [];
  for (let y = enc.arena.minY + 1; y <= enc.arena.maxY - 1; y++) {
    for (let x = enc.arena.minX + 1; x <= enc.arena.maxX - 1; x++) {
      if (protectedSet.has(`${x},${y}`)) continue;
      const c = tiles[y]?.[x];
      if (!c) continue;
      if (c.terrain === 'water' && !c.blocked) {
        const nsWalk =
          isHumanWalkable(tiles[y - 1]?.[x], false) && isHumanWalkable(tiles[y + 1]?.[x], false);
        const ewWalk =
          isHumanWalkable(tiles[y]?.[x - 1], false) && isHumanWalkable(tiles[y]?.[x + 1], false);
        if (nsWalk || ewWalk) narrowFordCands.push({ x, y });
      } else if (
        !c.blocked &&
        !c.deco &&
        c.height === 1 &&
        (c.terrain === 'grass' || c.terrain === 'sand' || c.terrain === 'tall_grass')
      ) {
        const adjWater = [
          tiles[y - 1]?.[x],
          tiles[y + 1]?.[x],
          tiles[y]?.[x - 1],
          tiles[y]?.[x + 1],
        ].filter((n) => n?.terrain === 'water').length;
        if (adjWater >= 1 && adjWater <= 2) {
          bankToWaterCands.push({ x, y });
        }
      }
    }
  }

  if (narrowFordCands.length > 0 && rng() < 0.75) {
    const fc = narrowFordCands[Math.floor(rng() * narrowFordCands.length)];
    if (
      tryMutate([
        {
          x: fc.x,
          y: fc.y,
          apply: (cell) => {
            cell.terrain = 'bridge';
            cell.height = 1;
            cell.blocked = false;
          },
        },
      ])
    ) {
      riverShifted++;
    }
  }
  if (bankToWaterCands.length > 0) {
    const tries = Math.min(3, bankToWaterCands.length);
    for (let i = 0; i < tries; i++) {
      const bc = bankToWaterCands[Math.floor(rng() * bankToWaterCands.length)];
      if (protectedSet.has(`${bc.x},${bc.y}`)) continue;
      if (
        tryMutate([
          {
            x: bc.x,
            y: bc.y,
            apply: (cell) => {
              cell.terrain = 'water';
              cell.height = 0;
              cell.deco = undefined;
            },
          },
        ])
      ) {
        protectedSet.add(`${bc.x},${bc.y}`);
        riverShifted++;
      }
    }
  }

  // 3. Dynamic Maze / Canyon / Forest Chokepoint Obstacles (`迷宫障壁·断垣岩脊随机生成`):
  const sampleCell = tiles[enc.heroBattlePos.y]?.[enc.heroBattlePos.x];
  const baseTer = sampleCell?.terrain ?? 'grass';
  const obstacleProp: PropType =
    baseTer === 'galactic_floor' || baseTer === 'electric_tile'
      ? 'fence_h'
      : baseTer === 'ruin' || baseTer === 'gym_floor'
      ? 'stone_well'
      : baseTer === 'snow'
      ? 'snow_peak'
      : baseTer === 'cave_floor' || baseTer === 'mine_floor' || baseTer === 'rock'
      ? 'boulder'
      : rng() < 0.5
      ? 'boulder'
      : 'tree_pine';

  const openMidfield: { x: number; y: number }[] = [];
  for (let y = enc.arena.minY + 2; y <= enc.arena.maxY - 2; y++) {
    for (let x = enc.arena.minX + 2; x <= enc.arena.maxX - 2; x++) {
      if (protectedSet.has(`${x},${y}`)) continue;
      const c = tiles[y]?.[x];
      if (!c || c.blocked || c.deco || c.ledge) continue;
      if (
        c.terrain === 'water' ||
        c.terrain === 'lava' ||
        c.terrain === 'bridge' ||
        c.terrain === 'stairs' ||
        c.terrain === 'heal_spring'
      ) {
        continue;
      }
      openMidfield.push({ x, y });
    }
  }

  const targetWalls = Math.min(5, Math.max(2, Math.floor(openMidfield.length / 38)));
  let attempts = 0;
  while (mazeWallsAdded < targetWalls && openMidfield.length > 0 && attempts++ < 22) {
    const pick = openMidfield[Math.floor(rng() * openMidfield.length)];
    if (protectedSet.has(`${pick.x},${pick.y}`)) continue;
    // Build a 2-tile ridge/maze wall (or raised rock outcrop + adjacent boulder) for real tactical blocking!
    const horiz = rng() < 0.5;
    const p2 = { x: pick.x + (horiz ? 1 : 0), y: pick.y + (horiz ? 0 : 1) };
    const edits: { x: number; y: number; apply: (cell: TileCell) => void }[] = [
      {
        x: pick.x,
        y: pick.y,
        apply: (cell) => {
          if (baseTer === 'grass' || baseTer === 'rock' || baseTer === 'cave_floor') {
            cell.terrain = 'rock';
            cell.height = Math.min(3, cell.height + 1);
            cell.blocked = false;
            cell.deco = undefined;
          } else {
            cell.deco = obstacleProp;
            cell.blocked = true;
          }
        },
      },
    ];
    if (
      !protectedSet.has(`${p2.x},${p2.y}`) &&
      tiles[p2.y]?.[p2.x] &&
      isHumanWalkable(tiles[p2.y][p2.x], false) &&
      tiles[p2.y][p2.x].terrain !== 'stairs' &&
      tiles[p2.y][p2.x].terrain !== 'bridge' &&
      tiles[p2.y][p2.x].height === tiles[pick.y][pick.x].height
    ) {
      edits.push({
        x: p2.x,
        y: p2.y,
        apply: (cell) => {
          cell.deco = rng() < 0.25 ? 'cut_tree' : obstacleProp;
          cell.blocked = true;
        },
      });
    }

    if (tryMutate(edits)) {
      protectRadius(pick.x, pick.y, 2);
      mazeWallsAdded++;
    }
  }

  // Add 2 random tall-grass ambush patches on outdoor maps
  if (baseTer === 'grass' || baseTer === 'road' || baseTer === 'sand') {
    for (let g = 0; g < 2 && openMidfield.length > 0; g++) {
      const gp = openMidfield[Math.floor(rng() * openMidfield.length)];
      if (protectedSet.has(`${gp.x},${gp.y}`)) continue;
      const c = tiles[gp.y]?.[gp.x];
      if (c && !c.blocked && !c.deco && c.terrain === 'grass') {
        c.terrain = 'tall_grass';
        protectedSet.add(`${gp.x},${gp.y}`);
      }
    }
  }

  const tags: string[] = [];
  if (passShifted > 0) tags.push('山口移位');
  if (riverShifted > 0) tags.push('河滩改道');
  if (mazeWallsAdded > 0) tags.push(`岩障迷道×${mazeWallsAdded}`);
  return {
    mutatedCount,
    terrainNote: tags.join('·'),
  };
}
