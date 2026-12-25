import { MoveMode, PokeType } from './types';

export const TYPE_META: Record<PokeType, { cn: string; color: string }> = {
  Normal: { cn: '一般', color: '#a8a878' },
  Fire: { cn: '火', color: '#f08030' },
  Water: { cn: '水', color: '#5890f0' },
  Grass: { cn: '草', color: '#68c850' },
  Electric: { cn: '电', color: '#f8c830' },
  Ice: { cn: '冰', color: '#88d8d8' },
  Fighting: { cn: '格斗', color: '#c83830' },
  Poison: { cn: '毒', color: '#a848a0' },
  Ground: { cn: '地面', color: '#d8b868' },
  Flying: { cn: '飞行', color: '#9888f0' },
  Psychic: { cn: '超能', color: '#f85888' },
  Bug: { cn: '虫', color: '#a8b820' },
  Rock: { cn: '岩石', color: '#b8a038' },
  Ghost: { cn: '幽灵', color: '#785898' },
  Dragon: { cn: '龙', color: '#7038f8' },
  Dark: { cn: '恶', color: '#785848' },
  Steel: { cn: '钢', color: '#b0b0cc' },
  Fairy: { cn: '妖精', color: '#ee99ac' },
};

// Classic chart encoded cleanly: 2 = Super, 0.5 = Resist, 0 = Immune
const RAW_CHART: Partial<Record<PokeType, Partial<Record<PokeType, number>>>> = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Grass: { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Electric: { Water: 2, Grass: 0.5, Electric: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Grass: 0.5, Electric: 2, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Grass: 2, Electric: 0.5, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 },
};

/**
 * Clean, Easy-to-Read SRPG Pokémon Matchups:
 * - Immune (`0x`): `0`
 * - Special Double Super (`4x` dual weakness): `2.10×` (`isDoubleSuper: true`)
 * - Standard Super Effective (`2x`): `1.30×`
 * - Neutral (`1x`): `1.00×`
 * - Resist (`0.5x`): `0.70×`
 * - Double Resist (`0.25x`): `0.50×`
 */
export function getTypeEffectiveness(
  moveType: PokeType,
  defenderTypes: PokeType[],
  defenderMoveMode?: MoveMode
): { mult: number; tag: 'super' | 'normal' | 'resist' | 'immune'; isDoubleSuper?: boolean } {
  if (moveType === 'Ground' && (defenderMoveMode === 'fly' || defenderMoveMode === 'levitate')) {
    return { mult: 0, tag: 'immune', isDoubleSuper: false };
  }

  let rawProduct = 1;
  for (const dt of defenderTypes) {
    const raw = RAW_CHART[moveType]?.[dt] ?? 1;
    if (raw === 0) {
      return { mult: 0, tag: 'immune', isDoubleSuper: false };
    }
    rawProduct *= raw;
  }

  if (rawProduct >= 4) return { mult: 3.15, tag: 'super', isDoubleSuper: true };
  if (rawProduct > 1) return { mult: 1.3, tag: 'super', isDoubleSuper: false };
  if (rawProduct <= 0.25) return { mult: 0.5, tag: 'resist', isDoubleSuper: false };
  if (rawProduct < 1) return { mult: 0.7, tag: 'resist', isDoubleSuper: false };
  return { mult: 1, tag: 'normal', isDoubleSuper: false };
}
