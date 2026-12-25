import { ArenaBounds, BattleUnit, Facing, TacticalMove, TileCell } from './types';
import { computeAOETiles, computeMovableTiles, computeTargetableTiles, MovableNode } from './pathfinding';
import { facingFromDelta, getUnitArchetype, MAX_STAT_STAGE, previewDamage } from './combat';

export type EnemyTacticMode = 'phalanx' | 'pincer' | 'ambush_surge';

/** Dynamic AI counter-modifiers driven by the player's recorded combat habit profile! */
export interface AIAdaptiveModifier {
  /** Spreads enemy units >= 2 tiles apart to deny multi-hit AOE wipeouts */
  antiAoeDispersion?: boolean;
  /** Extra priority for enemy Fliers & Strikers to flank and hunt player Ranged Mages/Supports */
  diveBacklineBoost?: number;
  /** Extra focus-fire priority against lone overextended player frontrunners */
  isolatePunishBoost?: number;
  /** Wakes secondary guard/boss echelons N turns earlier to break passive turtling */
  earlyWakeBonus?: number;
}

export const ENEMY_TACTIC_META: Record<
  EnemyTacticMode,
  { tag: string; title: string; color: string; desc: string }
> = {
  phalanx: {
    tag: '密集方阵',
    title: '重甲步坦密集齐推',
    color: '#e0a848',
    desc: '敌军整队步坦协同压上：快骑不孤军冒进，重盾顶前、法师紧随，正面硬拼极易被集火碾压，宜分兵侧击或范围破阵！',
  },
  pincer: {
    tag: '分兵包抄',
    title: '多路两翼散开合围',
    color: '#ff7868',
    desc: '敌军分左右多路拉开间距迂回夹击我军分兵点与后排，缩阵死守极易腹背受敌，宜趁其兵力分散先集中吃掉一翼！',
  },
  ambush_surge: {
    tag: '伏击齐涌',
    title: '据险设伏·多点齐扑',
    color: '#c488ff',
    desc: '敌军依托草丛与高台成组潜伏，一旦踏入警戒圈或号角吹响便全组同时扑出，宜稳步推进、互相策应！',
  },
};

export interface AIDecision {
  destX: number;
  destY: number;
  path: { x: number; y: number }[];
  actionType: 'move' | 'wait';
  moveSlotIndex?: number;
  targetX?: number;
  targetY?: number;
  endFacing: Facing;
}

export function reconstructPath(
  movable: Map<string, MovableNode>,
  destX: number,
  destY: number
): { x: number; y: number }[] {
  const path: { x: number; y: number }[] = [];
  let cur: MovableNode | undefined = movable.get(`${destX},${destY}`);
  let guard = 0;
  while (cur && guard++ < 64) {
    path.unshift({ x: cur.x, y: cur.y });
    cur = cur.parentNode ?? (cur.parent ? movable.get(`${cur.parent.x},${cur.parent.y}`) : undefined);
  }
  return path;
}

/**
 * Determines which lateral wing (-1 = left/north wing, +1 = right/south wing) a unit belongs to
 * relative to its army's centroid and the main battle axis toward opposing forces.
 */
function computeUnitFlankSign(
  unit: BattleUnit,
  comrades: BattleUnit[],
  foes: BattleUnit[]
): -1 | 1 {
  if (comrades.length === 0 || foes.length === 0) return 1;
  const teamAll = [unit, ...comrades];
  const cx = teamAll.reduce((s, u) => s + u.x, 0) / teamAll.length;
  const cy = teamAll.reduce((s, u) => s + u.y, 0) / teamAll.length;
  const fx = foes.reduce((s, u) => s + u.x, 0) / foes.length;
  const fy = foes.reduce((s, u) => s + u.y, 0) / foes.length;
  // Forward vector (team -> foe) = (vx, vy); perpendicular right-hand normal = (-vy, vx)
  const vx = fx - cx;
  const vy = fy - cy;
  const lat = (unit.x - cx) * -vy + (unit.y - cy) * vx;
  if (Math.abs(lat) < 0.25) {
    return unit.uid.charCodeAt(unit.uid.length - 1) % 2 === 0 ? 1 : -1;
  }
  return lat >= 0 ? 1 : -1;
}

export function decideUnitTurn(
  unit: BattleUnit,
  tiles: TileCell[][],
  allUnits: BattleUnit[],
  moveLookup: (id: string) => TacticalMove,
  bounds?: ArenaBounds,
  turnNumber = 1,
  focusCounts?: Map<string, number>,
  enemyPushGoal?: { x: number; y: number },
  enemyTactic: EnemyTacticMode = 'phalanx',
  adaptiveMod?: AIAdaptiveModifier
): AIDecision {
  const isFriendlySide = unit.team === 'player' || unit.team === 'ally';
  const foes = allUnits.filter(
    (u) => u.hp > 0 && !u.hiddenInCutscene && (isFriendlySide ? u.team === 'enemy' : u.team !== 'enemy')
  );
  const comrades = allUnits.filter(
    (u) =>
      u.hp > 0 &&
      !u.hiddenInCutscene &&
      u.uid !== unit.uid &&
      (isFriendlySide ? u.team !== 'enemy' : u.team === 'enemy')
  );

  const faceNearestFoe = (fx: number, fy: number): Facing => {
    if (foes.length === 0) return unit.facing;
    let bestFoe = foes[0];
    let bestD = 999;
    for (const f of foes) {
      const d = Math.abs(f.x - fx) + Math.abs(f.y - fy);
      if (d < bestD) {
        bestD = d;
        bestFoe = f;
      }
    }
    return facingFromDelta(bestFoe.x - fx, bestFoe.y - fy, unit.facing);
  };

  if (foes.length === 0) {
    return {
      destX: unit.x,
      destY: unit.y,
      path: [{ x: unit.x, y: unit.y }],
      actionType: 'wait',
      endFacing: unit.facing,
    };
  }

  // ==========================================================================
  // Coordinated Echelon Activation (`反添油成建制协同唤醒`)
  // Comrades wake up as synchronized battle groups rather than trickling 1-by-1!
  // ==========================================================================
  if (unit.team === 'enemy' && !unit.aiActivated) {
    const maxMoveR = Math.max(1, ...unit.moves.map((s) => moveLookup(s.moveId).maxRange));
    const nearestPlayerDist = Math.min(...foes.map((f) => Math.abs(f.x - unit.x) + Math.abs(f.y - unit.y)));
    const role = unit.aiRole ?? (unit.isBoss ? 'boss' : 'vanguard');

    // Mutual Squad Alert: if a nearby comrade is already under fire or engaged in close combat, rally together!
    const squadUnderFire = comrades.some((c) => {
      const dMe = Math.abs(c.x - unit.x) + Math.abs(c.y - unit.y);
      if (dMe > 6) return false;
      if (c.hp < c.maxHp) return true;
      const sameWave = (c.aiRole ?? 'vanguard') === role;
      if (sameWave && c.aiActivated) return true;
      const dFoe = Math.min(...foes.map((f) => Math.abs(f.x - c.x) + Math.abs(f.y - c.y)));
      return role !== 'boss' && dFoe <= 3;
    });

    if (unit.hp < unit.maxHp || squadUnderFire) {
      unit.aiActivated = true;
    } else if (role === 'vanguard') {
      if (enemyTactic === 'ambush_surge') {
        // Ambushers hold concealed cover on Turn 1 unless an enemy steps into pounce distance, then surge together!
        if (turnNumber >= 2 || nearestPlayerDist <= unit.moveRange + maxMoveR + 2) {
          unit.aiActivated = true;
        }
      } else {
        unit.aiActivated = true;
      }
    } else if (role === 'guard') {
      const anyVanguardLeft = comrades.some((c) => (c.aiRole ?? 'vanguard') === 'vanguard');
      const rawWake =
        enemyTactic === 'pincer'
          ? 3
          : enemyTactic === 'ambush_surge'
          ? 3
          : enemyPushGoal
          ? 3
          : 4;
      const guardWakeTurn = Math.max(2, rawWake - (adaptiveMod?.earlyWakeBonus ?? 0));
      if (
        nearestPlayerDist <= unit.moveRange + maxMoveR + 3 ||
        turnNumber >= guardWakeTurn ||
        !anyVanguardLeft
      ) {
        unit.aiActivated = true;
      }
    } else if (role === 'boss') {
      const nonBossLeft = comrades.some((c) => !c.isBoss && !c.isTrainer);
      const rawBossWake = enemyPushGoal ? 6 : enemyTactic === 'phalanx' ? 7 : 8;
      const bossWakeTurn = Math.max(4, rawBossWake - (adaptiveMod?.earlyWakeBonus ?? 0));
      if (
        nearestPlayerDist <= unit.moveRange + maxMoveR + 2 ||
        turnNumber >= bossWakeTurn ||
        !nonBossLeft
      ) {
        unit.aiActivated = true;
      }
    }

    // Propagate immediate rally to adjacent same-role partners so the whole line moves on the same round!
    if (unit.aiActivated) {
      for (const c of comrades) {
        const cRole = c.aiRole ?? (c.isBoss ? 'boss' : 'vanguard');
        if (cRole === role && Math.abs(c.x - unit.x) + Math.abs(c.y - unit.y) <= 6) {
          c.aiActivated = true;
        }
      }
    } else {
      return {
        destX: unit.x,
        destY: unit.y,
        path: [{ x: unit.x, y: unit.y }],
        actionType: 'wait',
        endFacing: faceNearestFoe(unit.x, unit.y),
      };
    }
  }

  const myArch = getUnitArchetype(unit);
  const alliedTanks = comrades.filter((c) => getUnitArchetype(c) === 'tank');
  const alliedBackline = comrades.filter((c) => {
    const a = getUnitArchetype(c);
    return a === 'artillery' || a === 'support' || Boolean(c.isTrainer);
  });
  const activeComrades = comrades.filter((c) => unit.team !== 'enemy' || c.aiActivated);
  const flankSign = unit.team === 'enemy' ? computeUnitFlankSign(unit, comrades, foes) : 1;

  const movable = computeMovableTiles(unit, tiles, allUnits, bounds);
  let bestScore = -9999;
  let bestDecision: AIDecision | null = null;

  for (const node of movable.values()) {
    const nodeCell = tiles[node.y][node.x];
    // Never step onto own side's landmines!
    if (
      nodeCell.landmine &&
      (nodeCell.landmine.team === 'enemy') === (unit.team === 'enemy') &&
      (node.x !== unit.x || node.y !== unit.y)
    ) {
      continue;
    }
    const posH = nodeCell.height;
    const nearestFoeDist = Math.min(...foes.map((f) => Math.abs(f.x - node.x) + Math.abs(f.y - node.y)));

    // Archetype & Doctrine Formation Positioning Score (`兵种协同 + 敌军战术阵法评分`):
    let formationScore = 0;
    if (enemyPushGoal && unit.team === 'enemy') {
      const curGoalD = Math.abs(enemyPushGoal.x - unit.x) + Math.abs(enemyPushGoal.y - unit.y);
      const nextGoalD = Math.abs(enemyPushGoal.x - node.x) + Math.abs(enemyPushGoal.y - node.y);
      formationScore += (curGoalD - nextGoalD) * 2.4;
    }
    if (myArch === 'tank') {
      if (nearestFoeDist === 1) formationScore += 9;
      if (alliedBackline.length > 0) {
        const nearMageD = Math.min(
          ...alliedBackline.map((m) => Math.abs(m.x - node.x) + Math.abs(m.y - node.y))
        );
        if (nearMageD >= 1 && nearMageD <= 2) formationScore += 6;
      }
    } else if (myArch === 'artillery' || myArch === 'support' || unit.isTrainer) {
      if (nearestFoeDist === 1) formationScore -= 24;
      else if (nearestFoeDist >= 2 && nearestFoeDist <= 3) formationScore += 10;
      if (alliedTanks.length > 0) {
        const nearTankD = Math.min(...alliedTanks.map((t) => Math.abs(t.x - node.x) + Math.abs(t.y - node.y)));
        if (nearTankD >= 1 && nearTankD <= 2) formationScore += 7;
      }
    } else if (myArch === 'flier') {
      const nearAntiAir = foes.some(
        (f) =>
          Math.abs(f.x - node.x) + Math.abs(f.y - node.y) <= 2 &&
          (f.types.includes('Electric') || f.types.includes('Rock') || f.types.includes('Ice'))
      );
      if (nearAntiAir) formationScore -= 14;
    }

    // Enemy Doctrine Spatial Shaping (`密集方阵` vs `分兵包抄` vs `伏击齐涌`):
    const nearbyComrades2 = activeComrades.filter(
      (c) => Math.abs(c.x - node.x) + Math.abs(c.y - node.y) <= 2
    ).length;
    const adjComrades1 = activeComrades.filter(
      (c) => Math.abs(c.x - node.x) + Math.abs(c.y - node.y) === 1
    ).length;
    const foesWithin3 = foes.filter(
      (f) => Math.abs(f.x - node.x) + Math.abs(f.y - node.y) <= 3
    ).length;

    if (unit.team === 'enemy') {
      if (adaptiveMod?.antiAoeDispersion) {
        // Player habitually spams AOE moves: refuse to clump adjacent to comrades!
        if (adjComrades1 >= 1) formationScore -= adjComrades1 * 6.5;
        else if (nearbyComrades2 >= 1) formationScore += 3.0;
      } else if (enemyTactic === 'phalanx') {
        // Phalanx: fight shoulder-to-shoulder in a tight mutual-support wall; never feed solo into 3+ foes!
        formationScore += Math.min(3, nearbyComrades2) * 4.2 + Math.min(2, adjComrades1) * 2.2;
        if (nearbyComrades2 === 0 && activeComrades.length >= 2 && foesWithin3 >= 3) {
          formationScore -= 18;
        }
      } else if (enemyTactic === 'pincer') {
        // Pincer: spread out to avoid AOE wipes and envelop from wide angles!
        if (adjComrades1 >= 2) {
          formationScore -= (adjComrades1 - 1) * 5.5;
        } else if (nearbyComrades2 === 1) {
          formationScore += 3.5;
        }
      } else if (enemyTactic === 'ambush_surge') {
        // Ambush Surge: fight from high ground / tall grass in paired fire-teams!
        if (nodeCell.terrain === 'tall_grass') formationScore += 6;
        if (posH >= 2) formationScore += 4;
        if (nearbyComrades2 >= 1) formationScore += 4.5;
      }
    }

    const terrainBonus =
      nodeCell.terrain === 'heal_spring' && unit.hp < unit.maxHp * 0.7
        ? 16
        : nodeCell.terrain === 'tall_grass'
        ? 5
        : 0;

    for (let slotIdx = 0; slotIdx < unit.moves.length; slotIdx++) {
      const slot = unit.moves[slotIdx];
      if (slot.pp <= 0) continue;
      const move = moveLookup(slot.moveId);
      if (move.placeMine) continue;
      const targets = computeTargetableTiles(node.x, node.y, move, tiles, bounds);

      for (const t of targets) {
        const aoeCells = computeAOETiles(node.x, node.y, t.x, t.y, move, tiles, bounds);
        let actionScore = posH * 1.2 + terrainBonus + formationScore;
        let hitValidTarget = false;

        for (const cell of aoeCells) {
          const occ = allUnits.find((u) => {
            if (u.hp <= 0 || u.hiddenInCutscene) return false;
            if (u.uid === unit.uid) return cell.x === node.x && cell.y === node.y;
            return u.x === cell.x && u.y === cell.y;
          });
          if (!occ) continue;

          const sameSide = isFriendlySide ? occ.team !== 'enemy' : occ.team === 'enemy';
          const targetArch = getUnitArchetype(occ);

          if (move.healPercent && !move.allyBuff) {
            if (sameSide && occ.hp < occ.maxHp * 0.75) {
              const missing = occ.maxHp - occ.hp;
              const tankPriority = targetArch === 'tank' ? 8 : 0;
              actionScore += Math.min(missing, (occ.maxHp * move.healPercent) / 100) * 1.35 + 12 + tankPriority;
              hitValidTarget = true;
            }
          } else if (move.allyBuff) {
            if (sameSide && !occ.isTrainer) {
              if (
                (move.allyBuff === 'atk' || move.allyBuff === 'atk_spd') &&
                occ.atkStage < MAX_STAT_STAGE &&
                occ.atkStage <= 0
              ) {
                actionScore += targetArch === 'striker' || targetArch === 'artillery' ? 38 : 30;
                hitValidTarget = true;
              } else if (move.allyBuff === 'def' && occ.defStage < MAX_STAT_STAGE && occ.defStage <= 0) {
                actionScore += targetArch === 'tank' ? 38 : 30;
                hitValidTarget = true;
              }
            }
          } else if (move.selfBuff && occ.uid === unit.uid) {
            if (myArch === 'tank' && unit.defStage <= 0 && unit.defStage < MAX_STAT_STAGE && nearestFoeDist <= 2) {
              actionScore += 22;
              hitValidTarget = true;
            } else if (unit.atkStage <= 0 && unit.defStage <= 0) {
              actionScore += 15;
              hitValidTarget = true;
            }
          } else if (move.enemyDebuff && move.category === 'Status') {
            if (!sameSide && occ.abilityId !== 'clear_body') {
              const curStage =
                move.enemyDebuff === 'atk'
                  ? occ.atkStage
                  : move.enemyDebuff === 'spd'
                  ? occ.spdStage
                  : occ.defStage;
              if (curStage > -MAX_STAT_STAGE) {
                actionScore += 14;
                hitValidTarget = true;
              }
            }
          } else if (move.category !== 'Status') {
            const isSplash =
              move.aoe === 'ring'
                ? Math.abs(occ.x - node.x) + Math.abs(occ.y - node.y) > 1
                : move.aoe !== 'single' && (occ.x !== t.x || occ.y !== t.y);
            const pv = previewDamage(
              unit,
              occ,
              move,
              tiles,
              node.x,
              node.y,
              false,
              false,
              allUnits,
              isSplash
            );
            if (!sameSide) {
              if (pv.typeTag === 'immune') {
                actionScore -= 45;
              } else {
                hitValidTarget = true;
                actionScore += pv.expectedDamage * 1.2 - pv.counterDamage * 0.45;
                if (pv.isDoubleSuper) actionScore += 22;
                else if (pv.typeTag === 'super') actionScore += 11;
                if (pv.isExecutionWindow) actionScore += 10;
                if (pv.expectedDamage >= occ.hp) actionScore += 22;

                // Archetype Target-Division Synergy (`兵种针对性集火分工`):
                if (myArch === 'artillery' && targetArch === 'tank') {
                  actionScore += 12;
                }
                if (
                  (myArch === 'flier' || myArch === 'striker') &&
                  (targetArch === 'artillery' || targetArch === 'support')
                ) {
                  const dist = Math.abs(occ.x - node.x) + Math.abs(occ.y - node.y);
                  actionScore += (dist === 1 ? 16 : 10) + (unit.team === 'enemy' ? adaptiveMod?.diveBacklineBoost ?? 0 : 0);
                }

                // Adaptive Anti-Rush Trap: punish isolated player frontrunners who sprint ahead without support!
                if (unit.team === 'enemy' && (adaptiveMod?.isolatePunishBoost ?? 0) > 0) {
                  const targetAlliesNear = foes.filter(
                    (f) => f.uid !== occ.uid && Math.abs(f.x - occ.x) + Math.abs(f.y - occ.y) <= 2
                  ).length;
                  if (targetAlliesNear === 0) {
                    actionScore += adaptiveMod!.isolatePunishBoost!;
                  }
                }

                // Pincer Crossfire Bonus (`两翼夹击加成`): reward attacking from opposite/orthogonal side of a comrade!
                if (unit.team === 'enemy' && enemyTactic === 'pincer') {
                  const hasCrossfirePartner = activeComrades.some((c) => {
                    const dc = Math.abs(c.x - occ.x) + Math.abs(c.y - occ.y);
                    if (dc > 3) return false;
                    const dot = (node.x - occ.x) * (c.x - occ.x) + (node.y - occ.y) * (c.y - occ.y);
                    return dot <= 0;
                  });
                  if (hasCrossfirePartner) actionScore += 9;
                }

                if (unit.team === 'enemy' && focusCounts) {
                  const alreadyHit = focusCounts.get(occ.uid) ?? 0;
                  if (alreadyHit === 1) actionScore -= 24;
                  else if (alreadyHit >= 2) actionScore -= 95;
                }
              }
            } else if (pv.expectedDamage > 0) {
              actionScore -= pv.expectedDamage * 1.6;
            }
          } else if (move.inflictStatus && !sameSide && occ.status === 'none') {
            if (!(move.inflictStatus === 'sleep' && occ.abilityId === 'inner_focus')) {
              hitValidTarget = true;
              actionScore += 20;
            }
          }
        }

        if (hitValidTarget && actionScore > bestScore) {
          bestScore = actionScore;
          const endFacing =
            t.x === node.x && t.y === node.y
              ? faceNearestFoe(node.x, node.y)
              : facingFromDelta(t.x - node.x, t.y - node.y, faceNearestFoe(node.x, node.y));
          bestDecision = {
            destX: node.x,
            destY: node.y,
            path: reconstructPath(movable, node.x, node.y),
            actionType: 'move',
            moveSlotIndex: slotIdx,
            targetX: t.x,
            targetY: t.y,
            endFacing,
          };
        }
      }
    }
  }

  if (bestDecision && bestScore > 4) {
    if (
      unit.team === 'enemy' &&
      focusCounts &&
      bestDecision.targetX !== undefined &&
      bestDecision.targetY !== undefined
    ) {
      const hitTarget = foes.find((f) => f.x === bestDecision!.targetX && f.y === bestDecision!.targetY);
      if (hitTarget) {
        focusCounts.set(hitTarget.uid, (focusCounts.get(hitTarget.uid) ?? 0) + 1);
      }
    }
    return bestDecision;
  }

  // ==========================================================================
  // Doctrine-Aware Out-of-Range Advance (`未接敌时的密集方阵齐推 / 多路分翼包抄行军`)
  // Eliminates single-file piecemeal feeding (`添油战术`)!
  // ==========================================================================
  const isRearSupport = unit.isTrainer || myArch === 'support';
  const backlineFoes = foes.filter((f) => {
    const a = getUnitArchetype(f);
    return a === 'artillery' || a === 'support';
  });
  const huntBackline =
    myArch === 'flier' ||
    (unit.team === 'enemy' && myArch === 'striker' && (adaptiveMod?.diveBacklineBoost ?? 0) > 0);
  const anchorTargets =
    isRearSupport && comrades.some((c) => !c.isTrainer)
      ? comrades.filter((c) => !c.isTrainer)
      : huntBackline && backlineFoes.length > 0
      ? backlineFoes
      : foes;

  let desiredGap = isRearSupport ? 2 : myArch === 'artillery' ? 3 : 0;

  // In `phalanx` mode, fast Strikers/Fliers pace their advance alongside allied Tanks / Squad Frontline
  // instead of sprinting 6 tiles ahead alone to get slaughtered!
  const nearbyPhalanxPartners =
    unit.team === 'enemy' && enemyTactic === 'phalanx'
      ? activeComrades.filter((c) => Math.abs(c.x - unit.x) + Math.abs(c.y - unit.y) <= 8)
      : [];

  if (unit.team === 'enemy' && enemyTactic === 'phalanx' && !isRearSupport && nearbyPhalanxPartners.length > 0) {
    const partnerTanks = nearbyPhalanxPartners.filter((c) => getUnitArchetype(c) === 'tank');
    const paceRefs = partnerTanks.length > 0 ? partnerTanks : nearbyPhalanxPartners;
    // Projected frontline distance of slower comrades after their move:
    const refProjectedDist = Math.min(
      ...paceRefs.map((c) => {
        const dNow = Math.min(...foes.map((f) => Math.abs(f.x - c.x) + Math.abs(f.y - c.y)));
        return Math.max(1, dNow - (c.acted ? 0 : c.moveRange));
      })
    );
    const roleBehindOffset = myArch === 'tank' ? 0 : myArch === 'artillery' ? 2 : 1;
    desiredGap = Math.max(desiredGap, refProjectedDist + roleBehindOffset - 1);
  }

  // Compute battle axis for `pincer` wide flanking lanes
  const foeCx = foes.reduce((s, f) => s + f.x, 0) / foes.length;
  const foeCy = foes.reduce((s, f) => s + f.y, 0) / foes.length;
  const teamPool = [unit, ...activeComrades];
  const teamCx = teamPool.reduce((s, u) => s + u.x, 0) / teamPool.length;
  const teamCy = teamPool.reduce((s, u) => s + u.y, 0) / teamPool.length;
  const axisLen = Math.max(1, Math.hypot(foeCx - teamCx, foeCy - teamCy));
  const perpX = -(foeCy - teamCy) / axisLen;
  const perpY = (foeCx - teamCx) / axisLen;

  // In `pincer` mode, assign each wing an outflanking waypoint 4 tiles outside the player's left/right flank
  // while closing distance, then snap the jaws inward once within striking range!
  let pincerTargets = anchorTargets;
  const curMinFoeD = Math.min(...foes.map((f) => Math.abs(f.x - unit.x) + Math.abs(f.y - unit.y)));
  let outflankWaypoint: { x: number; y: number } | null = null;
  if (unit.team === 'enemy' && enemyTactic === 'pincer' && !isRearSupport) {
    if (foes.length >= 2) {
      const wingFoes = foes.filter((f) => {
        const fLat = (f.x - foeCx) * perpX + (f.y - foeCy) * perpY;
        return flankSign > 0 ? fLat >= -0.5 : fLat <= 0.5;
      });
      if (wingFoes.length > 0) pincerTargets = wingFoes;
    }
    if (curMinFoeD > 6) {
      const refFoe = pincerTargets[0] ?? foes[0];
      const rawWx = Math.round(refFoe.x + perpX * flankSign * 4);
      const rawWy = Math.round(refFoe.y + perpY * flankSign * 4);
      outflankWaypoint = bounds
        ? {
            x: Math.max(bounds.minX + 1, Math.min(bounds.maxX - 1, rawWx)),
            y: Math.max(bounds.minY + 1, Math.min(bounds.maxY - 1, rawWy)),
          }
        : { x: rawWx, y: rawWy };
    }
  }

  let bestAdvanceScore = 9999;
  let advanceNode = { x: unit.x, y: unit.y };
  for (const node of movable.values()) {
    const nCell = tiles[node.y][node.x];
    if (
      nCell.landmine &&
      (nCell.landmine.team === 'enemy') === (unit.team === 'enemy') &&
      (node.x !== unit.x || node.y !== unit.y)
    ) {
      continue;
    }
    const minD = outflankWaypoint
      ? Math.abs(outflankWaypoint.x - node.x) + Math.abs(outflankWaypoint.y - node.y)
      : Math.min(...pincerTargets.map((p) => Math.abs(p.x - node.x) + Math.abs(p.y - node.y)));
    const goalPull =
      enemyPushGoal && unit.team === 'enemy'
        ? (Math.abs(enemyPushGoal.x - node.x) + Math.abs(enemyPushGoal.y - node.y)) * 0.45
        : 0;
    let score = (desiredGap > 0 ? Math.abs(minD - desiredGap) * 1.15 : minD) + goalPull;

    if (unit.team === 'enemy') {
      if (adaptiveMod?.antiAoeDispersion) {
        const cramped = activeComrades.filter(
          (c) => Math.abs(c.x - node.x) + Math.abs(c.y - node.y) <= 1
        ).length;
        score += cramped * 1.8;
      }
      if (enemyTactic === 'phalanx' && nearbyPhalanxPartners.length > 0) {
        // Pull units into a cohesive 1..2-tile battle wall alongside advancing partners!
        const nearestPartnerD = Math.min(
          ...nearbyPhalanxPartners.map((c) => Math.abs(c.x - node.x) + Math.abs(c.y - node.y))
        );
        if (nearestPartnerD > 2) score += (nearestPartnerD - 2) * 0.65;
      } else if (enemyTactic === 'pincer') {
        // Bow outward along the assigned left/right flank arc & keep 2+ tile dispersion!
        const nodeLat = ((node.x - foeCx) * perpX + (node.y - foeCy) * perpY) * flankSign;
        score -= Math.min(6, Math.max(-3, nodeLat)) * 0.25;
        const cramped = activeComrades.filter(
          (c) => Math.abs(c.x - node.x) + Math.abs(c.y - node.y) <= 1
        ).length;
        score += cramped * 1.5;
      } else if (enemyTactic === 'ambush_surge') {
        if (nCell.terrain === 'tall_grass') score -= 0.9;
        if (nCell.height >= 2) score -= 0.6;
      }
    }

    if (score < bestAdvanceScore) {
      bestAdvanceScore = score;
      advanceNode = { x: node.x, y: node.y };
    }
  }

  return {
    destX: advanceNode.x,
    destY: advanceNode.y,
    path: reconstructPath(movable, advanceNode.x, advanceNode.y),
    actionType: 'wait',
    endFacing: faceNearestFoe(advanceNode.x, advanceNode.y),
  };
}
