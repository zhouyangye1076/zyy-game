import { ABILITIES } from '../game/data/abilities';
import { getMove } from '../game/data/moves';
import { getSpeciesArchetype } from '../game/data/species';
import { BattleUnit, Facing, TacticalMove, TileCell, UnitArchetype } from './types';
import { getTypeEffectiveness } from './typeChart';

export function facingFromDelta(dx: number, dy: number, fallback: Facing = 2): Facing {
  if (dx === 0 && dy === 0) return fallback;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 1 : 3;
  }
  return dy > 0 ? 2 : 0;
}

export function getUnitArchetype(u: {
  isTrainer?: boolean;
  archetype?: UnitArchetype;
  speciesId: string;
}): UnitArchetype {
  if (u.isTrainer) return 'support';
  return u.archetype ?? getSpeciesArchetype(u.speciesId);
}

/**
 * Strict ±2 Tactical Stat-Stage Cap (`最多叠加2层`, never infinite stacking!):
 * +2 = 1.35x (+35%) | +1 = 1.18x (+18%) | 0 = 1.00x | -1 = 0.85x (-15%) | -2 = 0.72x (-28%)
 */
export const MAX_STAT_STAGE = 2;

export function clampStatStage(stage: number): number {
  return Math.max(-MAX_STAT_STAGE, Math.min(MAX_STAT_STAGE, stage));
}

export function stageMultiplier(stage: number): number {
  const s = clampStatStage(stage);
  if (s === 2) return 1.35;
  if (s === 1) return 1.18;
  if (s === -1) return 0.85;
  if (s === -2) return 0.72;
  return 1.0;
}

/**
 * Effective Tactical Speed factoring Speed Stage (`spdStage`), Paralysis (`×0.55`), and `swift_plume` (`×1.25`).
 */
export function getEffectiveSpeed(u: BattleUnit): number {
  let spd = u.spd * stageMultiplier(u.spdStage ?? 0);
  if (u.status === 'paralyze') spd *= 0.55;
  if (u.heldItem === 'swift_plume') spd *= 1.25;
  return Math.max(3, Math.round(spd));
}

/**
 * Clean Speed-Driven Turn Wait-Time (`WT`) Formula:
 * `1000 / (12 + EffSpd * 0.60)` keeps turn order 100% transparent and proportional to Speed
 * without letting fast assassins lap heavy tanks unfairly.
 */
export function getBaseTurnWT(u: BattleUnit): number {
  return Math.max(24, Math.round(1000 / (12 + getEffectiveSpeed(u) * 0.6)));
}

/**
 * Clean, deterministic recovery WT:
 * - Standing Wait: 80% WT
 * - Fast Priority Move (`电光一闪 / 音速拳 / 水流喷射 / 子弹拳 / 冰砾 / 神速`): 85% WT
 * - Standard Move / Item: 100% WT
 */
export function getActionRecoveryWT(
  u: BattleUnit,
  actionKind: 'wait' | 'move' | 'item',
  move?: TacticalMove
): number {
  const base = getBaseTurnWT(u);
  if (actionKind === 'wait') return Math.round(base * 0.8);
  if (actionKind === 'move' && move?.priority === 'fast') return Math.round(base * 0.85);
  return base;
}

export interface CombatPreview {
  expectedDamage: number;
  typeMult: number;
  typeTag: 'super' | 'normal' | 'resist' | 'immune';
  /** True only on rare 4× double-weakness matchups (`四倍特克 ×1.95`) where decisive one-shot counters are earned! */
  isDoubleSuper?: boolean;
  /** True when hitting a 4× weakness OR executing an armor-broken (`defStage < 0`) / sleeping target with a single-target strike */
  isExecutionWindow?: boolean;
  highGround: boolean;
  terrainSynergy: string | null;
  abilityNote: string | null;
  effectNote: string | null;
  counterDamage: number;
  counterNote: string | null;
  absorbedHealPercent?: number;
  critChance: number;
}

/**
 * Counts how many living Sworn Grassroots Brothers (`bondGroup === 'grassroots_trio'`)
 * stand within 2 tiles of `(ux, uy)` to trigger 【草根同心】 (+18% Atk/Def per brother, +36% when all 3 stand together!).
 */
export function countGrassrootsBrothersNearby(
  unit: BattleUnit,
  ux: number,
  uy: number,
  allUnits?: BattleUnit[]
): number {
  if (unit.bondGroup !== 'grassroots_trio' || !allUnits) return 0;
  let bros = 0;
  for (const ally of allUnits) {
    if (ally.uid === unit.uid || ally.hp <= 0 || ally.hiddenInCutscene) continue;
    if ((ally.team === 'enemy') !== (unit.team === 'enemy')) continue;
    if (ally.bondGroup === 'grassroots_trio') {
      const d = Math.abs(ally.x - ux) + Math.abs(ally.y - uy);
      if (d <= 2) bros++;
    }
  }
  return Math.min(2, bros);
}

/**
 * Picks a unit's 1-tile melee counterattack move (0 PP cost, 55% counter power).
 * Pure Skill-Driven Rule: Any unit that carries a 1-tile damaging move can counterattack in melee;
 * pure 2–3 tile ranged mages/artillery/healers naturally carry no 1-tile attack and thus have 0 melee counter!
 */
export function getCounterBasicMove(defender: BattleUnit): TacticalMove | null {
  if (defender.isTrainer) return null;
  for (const sl of defender.moves) {
    const m = getMove(sl.moveId);
    if (m.category !== 'Status' && m.minRange <= 1 && m.maxRange >= 1) {
      return m;
    }
  }
  return null;
}

/**
 * Clean, Deterministic Classic SRPG Combat Formula:
 * Damage = MovePower × (Atk/Def or SpAtk/SpDef) × STAB × TypeMult × TerrainCover(TallGrass / HighGround)
 */
export function previewDamage(
  attacker: BattleUnit,
  defender: BattleUnit,
  move: TacticalMove,
  tiles: TileCell[][],
  ax = attacker.x,
  ay = attacker.y,
  isCriticalRoll = false,
  skipCounterCalc = false,
  allUnits?: BattleUnit[],
  isSplashTarget = false
): CombatPreview {
  if (move.category === 'Status') {
    let effectNote: string | null = null;
    if (move.enemyDebuff === 'spd') effectNote = '速度-1阶';
    else if (move.enemyDebuff === 'atk') effectNote = '攻击-1阶';
    else if (move.enemyDebuff === 'def') effectNote = '防御-1阶';
    else if (move.inflictStatus === 'paralyze') effectNote = '麻痹(降速)';
    else if (move.inflictStatus === 'burn') effectNote = '灼伤(降物攻)';
    else if (move.inflictStatus === 'sleep') effectNote = '催眠控场';
    else if (move.inflictStatus === 'poison') effectNote = '中毒(每回掉血)';

    return {
      expectedDamage: move.healPercent ? -Math.round((defender.maxHp * move.healPercent) / 100) : 0,
      typeMult: 1,
      typeTag: 'normal',
      highGround: false,
      terrainSynergy: null,
      abilityNote: null,
      effectNote,
      counterDamage: 0,
      counterNote: null,
      critChance: 0,
    };
  }

  const ignoreDefAbility = attacker.abilityId === 'mold_breaker';
  const defAb = ignoreDefAbility ? undefined : defender.abilityId;

  // 1. Canonical Defensive Immunities & Absorptions
  if (move.type === 'Ground' && defAb === 'levitate') {
    return {
      expectedDamage: 0,
      typeMult: 0,
      typeTag: 'immune',
      highGround: false,
      terrainSynergy: null,
      abilityNote: '特性【飘浮】免疫地面',
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      critChance: 0,
    };
  }
  if (move.type === 'Water' && (defAb === 'water_absorb' || defAb === 'dry_skin')) {
    return {
      expectedDamage: 0,
      typeMult: 0,
      typeTag: 'immune',
      highGround: false,
      terrainSynergy: null,
      abilityNote: `特性【${ABILITIES[defAb].name}】吸收水流`,
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      absorbedHealPercent: 25,
      critChance: 0,
    };
  }
  if (move.type === 'Electric' && (defAb === 'volt_absorb' || defAb === 'motor_drive')) {
    return {
      expectedDamage: 0,
      typeMult: 0,
      typeTag: 'immune',
      highGround: false,
      terrainSynergy: null,
      abilityNote: `特性【${ABILITIES[defAb].name}】吸收电力`,
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      absorbedHealPercent: defAb === 'volt_absorb' ? 25 : 0,
      critChance: 0,
    };
  }
  if (move.type === 'Fire' && defAb === 'flash_fire') {
    return {
      expectedDamage: 0,
      typeMult: 0,
      typeTag: 'immune',
      highGround: false,
      terrainSynergy: null,
      abilityNote: '特性【引火】吸收火焰',
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      critChance: 0,
    };
  }

  const effMoveMode = ignoreDefAbility && defender.moveMode === 'levitate' ? 'walk' : defender.moveMode;
  const eff = getTypeEffectiveness(move.type, defender.types, effMoveMode);
  if (eff.mult === 0) {
    return {
      expectedDamage: 0,
      typeMult: 0,
      typeTag: 'immune',
      highGround: false,
      terrainSynergy: null,
      abilityNote: null,
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      critChance: 0,
    };
  }

  if (move.fixedDamage) {
    return {
      expectedDamage: move.fixedDamage,
      typeMult: 1,
      typeTag: 'normal',
      highGround: false,
      terrainSynergy: null,
      abilityNote: '固定伤害',
      effectNote: null,
      counterDamage: 0,
      counterNote: null,
      critChance: 0,
    };
  }

  // Single-source-of-truth SRPG Type Multiplier from typeChart.ts (1.5x Super / 1.9x Double Super / 0.65x Resist / 0x Immune)
  const tacTypeMult = eff.mult;

  const isPhys = move.category === 'Physical';
  const effAtkStage = isCriticalRoll ? Math.max(0, attacker.atkStage) : attacker.atkStage;
  const effDefStage = isCriticalRoll ? Math.min(0, defender.defStage) : defender.defStage;
  let offStat = (isPhys ? attacker.atk : attacker.spAtk) * stageMultiplier(effAtkStage);
  let defStat = (isPhys ? defender.def : defender.spDef) * stageMultiplier(effDefStage);

  const abilityNotes: string[] = [];
  const atkBros = countGrassrootsBrothersNearby(attacker, ax, ay, allUnits);
  if (atkBros > 0) {
    offStat *= 1 + atkBros * 0.18;
    abilityNotes.push(`草根同心+${atkBros * 18}%`);
  }
  const defBros = countGrassrootsBrothersNearby(defender, defender.x, defender.y, allUnits);
  if (defBros > 0) {
    defStat *= 1 + defBros * 0.18;
    abilityNotes.push(`兄弟同盾+${defBros * 18}%`);
  }
  if (attacker.abilityId === 'mold_breaker') {
    if (
      defender.abilityId === 'levitate' ||
      defender.abilityId === 'thick_fat' ||
      defender.abilityId === 'water_absorb' ||
      defender.abilityId === 'flash_fire' ||
      defender.abilityId === 'volt_absorb'
    ) {
      abilityNotes.push('破格穿透');
    }
  }

  if (isPhys && attacker.status !== 'none' && attacker.abilityId === 'guts') {
    offStat *= 1.5;
    abilityNotes.push('毅力 ×1.5');
  } else if (isPhys && attacker.status === 'burn') {
    offStat *= 0.65;
  }

  if (attacker.hp <= Math.ceil(attacker.maxHp / 3)) {
    if (attacker.abilityId === 'overgrow' && move.type === 'Grass') {
      offStat *= 1.45;
      abilityNotes.push('茂盛 ×1.45');
    } else if (attacker.abilityId === 'blaze' && move.type === 'Fire') {
      offStat *= 1.45;
      abilityNotes.push('猛火 ×1.45');
    } else if (attacker.abilityId === 'torrent' && move.type === 'Water') {
      offStat *= 1.45;
      abilityNotes.push('激流 ×1.45');
    }
  }

  let movePower = move.power;
  if (attacker.abilityId === 'technician' && move.power > 0 && move.power <= 60) {
    movePower = Math.round(move.power * 1.45);
    abilityNotes.push('技术高手');
  }
  if (attacker.abilityId === 'snow_warning' && move.type === 'Ice') {
    movePower = Math.round(movePower * 1.2);
  }

  let defAbilityMult = 1.0;
  if (defAb === 'thick_fat' && (move.type === 'Fire' || move.type === 'Ice')) {
    defAbilityMult *= 0.52;
    abilityNotes.push('敌厚脂肪');
  } else if (defAb === 'dry_skin' && move.type === 'Fire') {
    defAbilityMult *= 1.25;
  }
  if (defAb === 'pressure') {
    defAbilityMult *= 0.92;
  }

  if (defender.heldItem === 'guard_charm') defStat *= 1.25;
  if (attacker.heldItem === 'charcoal' && move.type === 'Fire') offStat *= 1.2;
  if (attacker.heldItem === 'mystic_water' && (move.type === 'Water' || move.type === 'Ice')) offStat *= 1.2;
  if (attacker.heldItem === 'magnet' && move.type === 'Electric') offStat *= 1.2;
  if (attacker.heldItem === 'miracle_seed' && move.type === 'Grass') offStat *= 1.2;

  const hasStab = attacker.types.includes(move.type);
  const stab = hasStab ? (attacker.abilityId === 'adaptability' ? 1.3 : 1.15) : 1.0;

  // Simple, Classic Fire Emblem Terrain Rules ONLY: High Ground (+15% / -10%) & Tall Grass Cover (-15%)
  const ah = tiles[ay]?.[ax]?.height ?? 1;
  const dh = tiles[defender.y]?.[defender.x]?.height ?? 1;
  const highGround = ah > dh;
  const heightMult = ah > dh ? 1.15 : ah < dh ? 0.9 : 1.0;

  const defTerrain = tiles[defender.y]?.[defender.x]?.terrain ?? 'grass';
  let terrainMult = 1.0;
  let terrainSynergy: string | null = null;
  if (defTerrain === 'tall_grass') {
    terrainMult = 0.85;
    terrainSynergy = '芦苇掩护 -15%';
  } else if (defTerrain === 'gym_floor' || defTerrain === 'ruin') {
    terrainMult = 0.88;
    terrainSynergy = '城塞掩护 -12%';
  }

  // Commander Bodyguard Screen (`亲卫护阵`): enemy Boss with >=2 living comrades within 3 tiles takes -32% damage!
  let escortMult = 1.0;
  if (defender.isBoss && defender.team === 'enemy' && allUnits) {
    let guards = 0;
    for (const u of allUnits) {
      if (u.uid !== defender.uid && u.team === 'enemy' && u.hp > 0 && !u.hiddenInCutscene) {
        if (Math.abs(u.x - defender.x) + Math.abs(u.y - defender.y) <= 3) {
          guards++;
        }
      }
    }
    if (guards >= 2 && !(eff.isDoubleSuper && defender.defStage <= -1)) {
      escortMult = 0.68;
      abilityNotes.push('亲卫护阵');
    }
  }

  // =========================================================================
  // CLEAN, TRANSPARENT 4-TERM SRPG DAMAGE FORMULA (Tuned for 10–30 Turn War Battles!)
  //   Base = Power * 0.106 * (1 + 0.05 * Level) * ((Atk + 18) / (Def + 18))
  //   Final = Base * STAB(1.15) * Type(0.5 / 0.7 / 1.0 / 1.3 / 2.45) * AOE(0.75) * Terrain * Crit(1.30)
  // =========================================================================
  const baseDamage =
    movePower * 0.112 * (1 + attacker.level * 0.05) * ((offStat + 18) / (defStat + 18));
  const critMult = isCriticalRoll ? 1.3 : 1.0;
  const isAoe = move.aoe !== 'single';
  const aoeMult = isAoe ? 0.75 : 1.0;
  const isDoubleSuper = Boolean(eff.isDoubleSuper);
  const hasArmorOrSleepBreak = !isAoe && (defender.defStage < 0 || defender.status === 'sleep');

  let dmg = Math.max(
    1,
    Math.round(
      baseDamage * stab * tacTypeMult * aoeMult * heightMult * terrainMult * critMult * defAbilityMult * escortMult
    )
  );

  // Boss Commander Armor (`主将战甲`): caps single hit at 40% MaxHP (60% on 4× Double-Weakness or -2 Deep Armor-Break)
  if (defender.isBoss) {
    const specialPierce = isDoubleSuper || defender.defStage <= -2;
    const bossCap = Math.max(8, Math.round(defender.maxHp * (specialPierce ? 0.60 : 0.40)));
    if (dmg > bossCap) {
      dmg = bossCap;
      abilityNotes.push(specialPierce ? '特克贯甲' : '主将战甲');
    }
  }

  let critChance = 0.06 + (move.critBonus ?? 0);
  if (attacker.heldItem === 'razor_claw') critChance += 0.2;
  if (attacker.abilityId === 'inner_focus' || attacker.abilityId === 'serene_grace') critChance += 0.1;

  const fxNotes: string[] = [];
  if (isDoubleSuper) fxNotes.push('四倍特克');
  if (isAoe) fxNotes.push('范围×0.75');
  if (highGround) fxNotes.push('高地+15%');
  if (terrainSynergy) fxNotes.push(terrainSynergy);
  if (move.enemyDebuff === 'spd') fxNotes.push('降敌速');

  // 1-Tile Melee Counterattack Preview (100% organic from defender's equipped 1-tile skills!)
  let counterDamage = 0;
  let counterNote: string | null = null;
  if (!skipCounterCalc) {
    const dist = Math.abs(defender.x - ax) + Math.abs(defender.y - ay);
    const willKO = dmg >= defender.hp;
    const counterMv = getCounterBasicMove(defender);
    if (willKO) {
      counterNote = '击倒免反击';
    } else if (dist > 1) {
      counterNote = '远程免反击';
    } else if (move.priority === 'fast') {
      counterNote = '先制免反击';
    } else if (defender.isTrainer || !counterMv) {
      counterNote = '敌无近战反击';
    } else if (defender.status === 'sleep') {
      counterNote = null;
    } else if (move.aoe === 'single') {
      const rawCounter = previewDamage(
        defender,
        attacker,
        counterMv,
        tiles,
        defender.x,
        defender.y,
        false,
        true,
        allUnits
      );
      if (rawCounter.typeTag !== 'immune' && rawCounter.expectedDamage > 0) {
        counterDamage = Math.max(1, Math.round(rawCounter.expectedDamage * 0.5));
        counterNote = `敌近战反击 -${counterDamage}`;
      }
    }
  }

  return {
    expectedDamage: dmg,
    typeMult: Number(tacTypeMult.toFixed(2)),
    typeTag: eff.tag,
    isDoubleSuper,
    isExecutionWindow: isDoubleSuper || hasArmorOrSleepBreak,
    highGround,
    terrainSynergy,
    abilityNote: abilityNotes.length > 0 ? abilityNotes.join(' · ') : null,
    effectNote: fxNotes.length > 0 ? fxNotes.join(' · ') : null,
    counterDamage,
    counterNote,
    critChance: Math.min(0.75, critChance),
  };
}
