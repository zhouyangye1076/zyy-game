export * from './sinnohMapBuilder';
import { SinnohMapDef } from './sinnohMapBuilder';
import { BOOK1_MAPS } from './books/book1FrontierFrost';
import { BOOK2_MAPS } from './books/book2EternaShadows';
import { BOOK3_MAPS } from './books/book3MistAndIron';
import { BOOK4_MAPS } from './books/book4CoronetHorizon';

/**
 * 《宝可梦战棋：神奥战记》四卷本完整版（22张有机地貌战区地图 · 28幕特色战役 · 零口号行为化群像小说）
 * - 卷一 · 边霜微火篇（第 1–6 境，第 1–7 幕，Lv.5–16）
 * - 卷二 · 百代迷林与幽馆篇（第 7–12 境，第 8–14 幕，Lv.18–27）
 * - 卷三 · 雾泽铁港与三湖暗流篇（第 13–18 境，第 15–20 幕，Lv.29–37）
 * - 卷四 · 极北风雪与天冠破界终篇（第 19–22 境，第 21–28 幕，Lv.38–46）
 */
export const SINNOH_MAPS: SinnohMapDef[] = [
  ...BOOK1_MAPS,
  ...BOOK2_MAPS,
  ...BOOK3_MAPS,
  ...BOOK4_MAPS,
];

export function getSinnohMap(mapId: string): SinnohMapDef {
  return SINNOH_MAPS.find((m) => m.id === mapId) ?? SINNOH_MAPS[0];
}
