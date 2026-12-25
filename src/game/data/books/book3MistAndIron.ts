import { createMapCanvas, SinnohMapDef } from '../sinnohMapBuilder';

// ============================================================================
// 卷三 · 雾泽铁港与三湖暗流篇（第 13–18 境 · 第 15–20 幕，Lv.29 – Lv.37）
// 涵盖第 3–6 枚神奥战章、阿驯在帷幕货栈门前的无声蜕变、湿原大泽冲浪战、神和壁画竹兰并肩与钢铁岛铁心入列
// ============================================================================
export const BOOK3_MAPS: SinnohMapDef[] = [
  // ==========================================================================
  // MAP 13: 家缘圣都 · 209号失落灵塔 (56×44, 薄雾)
  // ==========================================================================
  {
    id: 'map13_hearthome_tower',
    order: 13,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '家缘圣都 · 209失落灵塔',
    subtitle: '第15幕：异乡来的舞者馆主梅丽莎在灵塔擦拭三百只无名陶瓮，不许银河盗墓兵惊扰冻死边疆的孤魂。',
    weather: 'lake_mist',
    width: 56,
    height: 44,
    defaultSpawn: { x: 3, y: 22, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '卷三 · 第十五幕序 · 无名陶瓮的编号',
        text: '下天冠东麓便是收容各地流民的家缘市。城东209号雾道尽头的失落灵塔里，整齐摆着三百余只没有刻名字的灰陶骨灰瓮——全是三年霜灾里无主收葬的流浪宝可梦，由家缘馆主梅丽莎自掏舞团俸禄逐一编号供奉。',
      },
      {
        charId: 'fantina',
        side: 'right',
        text: '你们从天冠雪道下来辛苦了。银河团冥王的手下昨夜撬开灵塔顶层，想拿声波仪抽取花岩怪的灵魂波长，把整座塔的守墓幽灵都激怒了。随我进塔安抚它们——千万别碰碎龛上的陶瓮。',
      },
    ],
    portals: [
      {
        x: 1,
        y: 22,
        toMapId: 'map12_coronet_foothills',
        toX: 48,
        toY: 22,
        toFacing: 3,
        label: '西返 ► 天冠山腰古道',
      },
      {
        x: 42,
        y: 2,
        toMapId: 'map14_solaceon_fog',
        toX: 25,
        toY: 40,
        toFacing: 0,
        label: '北行 ► 随意古迹 · 210浓雾湿原',
      },
      {
        x: 26,
        y: 42,
        toMapId: 'map16_pastoria_marsh',
        toX: 26,
        toY: 4,
        toFacing: 2,
        label: '南下水泽 ► 湿原大泽 · 洪流浮桥',
      },
    ],
    chests: [
      {
        id: 'c13_hearthome_cathedral',
        x: 12,
        y: 9,
        label: '家缘礼拜堂救济箱',
        items: [
          { itemId: 'shiny_stone', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
      {
        id: 'c13_lost_tower_belfry',
        x: 50,
        y: 8,
        label: '失落灵塔钟楼遗物',
        items: [
          { itemId: 'spell_tag', count: 1 },
          { itemId: 'pp_max_elixir', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm13_hearthome_joy',
        charId: 'nurse',
        nameTag: '家缘疗养院乔伊 [休整]',
        x: 14,
        y: 26,
        facing: 0,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '阿驯那孩子三天前押着黑金发来的两车石炭路过家缘市，给孤儿院卸了半车炭，打听清楚银河军需库的位置就直奔东北方的【帷幕石城】去了。',
          },
        ],
      },
      {
        id: 'm13_move_relearner',
        charId: 'relearner',
        nameTag: '招式回忆爷爷 [旧招找回]',
        x: 16,
        y: 26,
        facing: 0,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '分兵作战最讲究因敌配招——不管哪支分遣队的孩子想换回以前学过的招式，老朽一分钱心之鳞片也不收，尽管挑！',
          },
        ],
      },
      {
        id: 'm13_hearthome_party',
        charId: 'rowan',
        nameTag: '随军参谋 [三路分兵军略]',
        x: 19,
        y: 26,
        facing: 0,
        role: 'party',
        dialogue: [
          {
            charId: 'rowan',
            side: 'left',
            text: '出天冠东麓后战线拉宽，连队已按专长编为多支分遣支队分头执行潜入、攻坚与护坝任务！在营帐名单中可随时查看本线支队主力与他线动向，落后的同伴归建时也会自动补齐实战等级！',
          },
        ],
      },
      {
        id: 'm13_camp_aming_tower',
        charId: 'blacksmith',
        speciesId: 'kricketune',
        nameTag: '石阶试音·阿鸣 [支队夜话]',
        x: 23,
        y: 26,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (音箱蟀)',
            pokemonDexPortrait: 402,
            side: 'left',
            text: '大哥跟浮风先南下湿原勘水闸去了，铁拳前辈也去了东边探帷幕城……这回灵塔和北边雾道由我、夜灯、小星和阿土打头阵。以前在祝庆老爷宅子里关黑橱柜关怕了，一进暗塔腿就软；可刚才夜灯说他在空宅点了三十年灯也没见鬼吃人，我想想也是。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc15_lost_tower_fantina',
        chapterLabel: '第十五幕 · 灵塔安魂试炼',
        name: '没有墓志铭的骨灰瓮',
        subtitle: '【东境分兵·灵塔净化】铁拳与阿憨分赴东、南战线，灵塔镇魂支队独立出击！安抚暴走花岩怪与幽灵守军，赢取【遗迹战章】！',
        recLevel: 29,
        bgm: 'boss',
        triggerX: 31,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 28, maxX: 52, minY: 8, maxY: 31 },
        heroBattlePos: { x: 30, y: 24, facing: 1 },
        enemyTactic: 'ambush_surge',
        splitKind: 'story_split',
        splitBrief: '灵塔浓雾将队伍隔在南塔门与北碑廊两处阶口，幽魂伺机成群反扑，须南北对进净化高坛！',
        splitGroups: [
          {
            label: '北碑廊净化侧翼',
            x: 31,
            y: 11,
            facing: 1,
            companionIds: ['leiya_luxio', 'star_ralts', 'yedeng_gastly'],
            preferArchetypes: ['artillery', 'striker'],
            shareRatio: 0.45,
          },
        ],
        detachment: {
          squadName: '灵塔镇魂轻装支队',
          missionType: '进攻攻坚',
          parallelFrontNote: '他线：铁拳、断风先行东侦帷幕石城；阿憨与浮风南下湿原勘测水闸',
          assignedCompanionIds: [
            'yedeng_gastly',
            'star_ralts',
            'grass_aming',
            'grass_atu',
            'leiya_luxio',
            'shafeng_gible',
          ],
        },
        objective: {
          kind: 'rout',
          title: '协同梅丽莎肃清灵塔三层石阶内的盗墓兵与暴走镇魂灵',
          failHint: '顶层花岩怪无弱点属性且胡地特攻极高，借石柱掩护与传送阵分进合击！',
        },
        badgeReward: { id: 'relic', name: '遗迹战章' },
        introDialogue: [
          {
            charId: 'fantina',
            side: 'left',
            focusActor: 'ally_fantina',
            text: '（弯腰把一只被震到石阶边的七十三号灰陶瓮捧回壁龛，指尖轻轻抹平封泥）七十三号是前年冬天在209号路边捡到的老姆克鸟，翅膀折了还护着半窝空蛋壳。',
          },
          {
            charId: 'grunt_m',
            speakerName: '银河采波官',
            side: 'right',
            focusActor: 'tower_raider_boss',
            text: '几个破泥罐子值得大惊小怪！把楔石里的花岩怪电醒，只要录满三分钟怨念频谱就撤去210号雾道跟运输队汇合！',
          },
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '怒' },
            text: '（平时吊儿郎当的烟雾猛地沉了下来，挡在壁龛前）……拿电针扎睡着的老骨头，你们比洋馆跑路的老爷还缺德。主将，今天别叫我留手！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '保护两侧壁龛，与梅丽莎馆主合击塔顶盗墓队：',
            choices: [
              {
                label: '恶系与幽灵精锐踏南北苍蓝法阵直跃塔顶，先斩后排胡地与采波官【全军攻势+1】',
                flagId: 'b3_c15_sanctum_warp',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'fantina',
                    side: 'left',
                    focusActor: 'ally_fantina',
                    text: '干脆利落的步法！我的梦妖魔替你们在中路压制花岩怪的暗影波！',
                  },
                ],
              },
              {
                label: '依托塔心治愈灵泉稳扎稳打，逐层化解幽灵特攻火力【全军特防守备+1】',
                flagId: 'b3_c15_calm_purify',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'dawn',
                    speakerName: '小星 (奇鲁莉安)',
                    pokemonDexPortrait: 281,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '灵塔里的魂魄只是被电流刺痛了，打掉采集器它们就会安静下来。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            storyShock: {
              allBosses: true,
              hpDropPercent: 18,
              defStageDrop: 2,
              banner: '【剧情共鸣 · 镇魂烛火破除声波盾】',
              detail: '梅丽莎与夜灯、阿鸣稳住镇魂瓮阵，采波官与花岩怪的怨念护盾瓦解（防御-2阶）！',
            },
            dialogue: [
              {
                charId: 'fantina',
                side: 'left',
                focusActor: 'ally_fantina',
                text: '钟楼外檐栖息的波克基斯与大嘴蝠也被声波惊动了——远程防空注意掩护两侧石梯！',
              },
              {
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（见壁龛上七十四号陶瓮被声波震得直晃，顾不上怕黑爬上石沿，咬下一截干芦苇死死垫稳瓮底；夜灯顺势飘过来，弹出一缕微温鬼火烘热它发僵的触角）……垫稳了！夜灯哥，左边石梯那只鬼斯通往你身后摸过来了！',
              },
            ],
            spawns: [
              { speciesId: 'togekiss', level: 28, x: 42, y: 9, facing: 2, aiRole: 'vanguard', trainerTag: '惊飞圣鸟·波克基斯' },
              { speciesId: 'haunter', level: 28, x: 35, y: 29, facing: 0, aiRole: 'vanguard', trainerTag: '护龛幻影·鬼斯通' },
              { speciesId: 'crobat', level: 28, x: 48, y: 28, facing: 3, aiRole: 'vanguard', trainerTag: '盗墓夜蝠·叉字蝠' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'fantina',
                side: 'left',
                text: '塔外接应的盗墓卫队上石阶了——稳住阵线逐层清剿！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 28, x: 48, y: 28, facing: 3, aiRole: 'vanguard', trainerTag: '接应冥犬·黑鲁加' },
              { speciesId: 'haunter', level: 28, x: 35, y: 29, facing: 0, aiRole: 'vanguard', trainerTag: '雾塔幽影·鬼斯通' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'fantina',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（关掉摔碎的声波仪，看着重归寂静的塔顶烛火轻轻行了一礼）三百一十四只陶瓮，一只也没裂。你们队伍里那只鬼斯刚才替我挡了一记暗影球，替我多谢它。',
          },
          {
            charId: 'fantina',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '请收下这枚【遗迹战章】。盗墓官身上的路条写着，银河团正借【210号浓雾湿原】的大雾往帷幕总部偷运湖泊爆破药剂——从灵塔北门出去就能截住他们！',
          },
        ],
        units: [
          {
            actorKey: 'ally_fantina',
            isTrainer: true,
            trainerId: 'fantina',
            speciesId: 'mismagius',
            level: 29,
            x: 31,
            y: 19,
            facing: 1,
            team: 'ally',
          },
          { speciesId: 'mismagius', nickname: '梅丽莎的梦妖魔', level: 29, x: 33, y: 18, facing: 1, team: 'ally', trainerTag: '镇魂舞者' },
          // 11 initial spectral & Galactic units + 3 spawns = 14-unit Lost Tower battle!
          { speciesId: 'haunter', level: 28, x: 36, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '狂躁塔灵·鬼斯通' },
          { speciesId: 'haunter', level: 28, x: 36, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '狂躁塔灵·鬼斯通' },
          { speciesId: 'houndoom', level: 28, x: 38, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '盗墓火犬·黑鲁加' },
          { speciesId: 'toxicroak', level: 28, x: 39, y: 26, facing: 3, aiRole: 'vanguard', trainerTag: '盗墓护卫·毒骷蛙' },
          { speciesId: 'golbat', level: 28, x: 40, y: 14, facing: 3, aiRole: 'vanguard', trainerTag: '塔檐飞蝠·大嘴蝠' },
          { speciesId: 'rotom', level: 29, x: 43, y: 17, facing: 3, aiRole: 'guard', trainerTag: '声波电灵·洛托姆' },
          { speciesId: 'gengar', level: 29, x: 44, y: 23, facing: 3, aiRole: 'guard', trainerTag: '深层魔影·耿鬼' },
          { speciesId: 'alakazam', level: 29, x: 47, y: 15, facing: 3, aiRole: 'guard', trainerTag: '测频大念师·胡地' },
          { speciesId: 'electabuzz', level: 29, x: 47, y: 25, facing: 3, aiRole: 'guard', trainerTag: '供电重卫·电击兽' },
          { speciesId: 'spiritomb', level: 30, x: 48, y: 20, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '百八缚灵·花岩怪' },
          {
            actorKey: 'tower_raider_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '银河采波官',
            speciesId: 'spiritomb',
            level: 30,
            x: 50,
            y: 20,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 2, max: 3 },
          { itemId: 'pp_ether', min: 3, max: 4 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 44, 'town_floor', 1, 'tree_oak', '家缘圣都 · 209失落灵塔');
      m.forest(0, 0, 55, 43, 'tree_oak', 'tree_maple_gold');

      // West Hearthome Cathedral City (`x:3..27`) + East Lost Tower Sanctum (`x:28..53`)
      m.rect(3, 6, 27, 41, 'town_floor', 1);
      m.rect(2, 21, 31, 23, 'road', 1);
      m.rect(25, 23, 28, 41, 'road', 1);
      m.rect(40, 2, 44, 9, 'road', 1);

      m.building(9, 5, 5, 4, 'chateau_grand');
      m.building(12, 21, 5, 4, 'pokecenter');
      m.building(18, 22, 5, 3, 'pokemart');
      m.building(6, 31, 4, 3, 'gym_arena');

      // Lost Tower 3-Tier Ruin Floors + Healing Spring + Sanctum Warp Pads
      m.rect(28, 8, 40, 32, 'ruin', 1);
      m.rect(41, 8, 46, 32, 'ruin', 2);
      m.rect(41, 13, 41, 15, 'stairs', 1);
      m.rect(41, 25, 41, 27, 'stairs', 1);
      m.rect(47, 11, 52, 28, 'ruin', 3);
      m.rect(47, 19, 47, 21, 'stairs', 2);
      m.grid[20][35].terrain = 'heal_spring';
      m.warpPair(32, 11, 48, 12, 'warp_cyan', 1, 3);
      m.prop(37, 15, 'statue_dragon', true);
      m.prop(37, 25, 'statue_dragon', true);

      return m.finalize(BOOK3_MAPS[0], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 14: 随意古迹 · 210号浓雾湿原 (54×44, 大雾)
  // ==========================================================================
  {
    id: 'map14_solaceon_fog',
    order: 14,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '随意古迹 · 210浓雾湿原',
    subtitle: '第16幕：齐腰高的芒草与乳白浓雾遮蔽了整片河滩；草海深处正押运着炸毁三湖用的液态爆破罐。',
    weather: 'lake_mist',
    width: 54,
    height: 44,
    defaultSpawn: { x: 25, y: 40, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十六幕序 · 210号雾原的压草辙印',
        text: '越过随意镇牧场，210号北段常年笼罩着伸手不见五指的山谷白雾。齐腰深的芦芒草海里留着两道深陷泥土的铁轮车辙——负重远超普通粮车。',
      },
      {
        charId: 'blacksmith',
        speakerName: '阿鸣 (圆法师)',
        pokemonDexPortrait: 401,
        side: 'left',
        text: '（学着阿憨平时的样子蹲在泥辙边，折了一截芦苇秆量出三寸半压痕，松了口气）……轮轴抹了防响羊油，压痕比粮车深一倍。里头拉的是液态铁罐，走不快，我们这支轻装侦察队追得上！',
      },
    ],
    portals: [
      {
        x: 25,
        y: 42,
        toMapId: 'map13_hearthome_tower',
        toX: 42,
        toY: 4,
        toFacing: 2,
        label: '南返 ► 209失落灵塔',
      },
      {
        x: 52,
        y: 18,
        toMapId: 'map15_veilstone_depot',
        toX: 3,
        toY: 24,
        toFacing: 1,
        label: '东进石城 ► 帷幕军需栈库 · 武馆',
      },
      {
        x: 2,
        y: 14,
        toMapId: 'map17_celestic_ruins',
        toX: 48,
        toY: 22,
        toFacing: 3,
        label: '西入古镇 ► 神和古镇 · 创世壁画窟',
      },
    ],
    chests: [
      {
        id: 'c14_solaceon_ruin_scroll',
        x: 9,
        y: 36,
        label: '随意石室古文字匣',
        items: [
          { itemId: 'sun_stone', count: 1 },
          { itemId: 'pp_max_elixir', count: 1 },
        ],
      },
      {
        id: 'c14_fog_ridge_supply',
        x: 45,
        y: 7,
        label: '雾原北崖斥候箱',
        items: [
          { itemId: 'full_restore', count: 3 },
          { itemId: 'kings_metal', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm14_ranch_healer',
        charId: 'nurse',
        nameTag: '随意牧场大婶 [鲜奶休整]',
        x: 20,
        y: 36,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '雾原里大片都是【深草丛】，站在草丛里能获得15%闪避减伤！敌军重炮藏在东北高坡雾里，派飞兵和刺客借草丛掩护摸过去直接【斩首】押运督军！',
          },
        ],
      },
      {
        id: 'm14_camp_atu_fog',
        charId: 'blacksmith',
        speciesId: 'staravia',
        nameTag: '雾栏瞭望·阿土 [支队夜话]',
        x: 22,
        y: 37,
        facing: 0,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            text: '浮风和断风刚从西溪摸回来跟咱们侦察队汇合了。嘿，阿憨大哥不在身边，二哥阿鸣倒学会自己拿草秆量车辙了——等会儿我和浮风从北边深草滩直接涉水切过去，给你们把桥头红雷让开！',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc16_r210_fog_convoy',
        chapterLabel: '第十六幕 · 浓雾草海断粮战',
        name: '浓雾里的铁靴声',
        subtitle: '【潜入支队·草海斩首】雾影侦察支队两翼穿插减伤深草丛与涧水！在重装车队驶出山口前突袭东北高坡斩首「爆破押运官」！',
        recLevel: 30,
        bgm: 'battle',
        triggerX: 25,
        triggerY: 26,
        triggerRadius: 2,
        arena: { minX: 14, maxX: 46, minY: 9, maxY: 29 },
        heroBattlePos: { x: 18, y: 26, facing: 1 },
        enemyTactic: 'ambush_surge',
        splitKind: 'terrain_divide',
        splitBrief: '断崖雾涧隔开南山道与北苇滩，敌暗哨于浓雾草丛成组潜伏，宜奇正呼应斩首主官！',
        detachment: {
          squadName: '雾影潜行斩首支队',
          missionType: '潜入斩首',
          parallelFrontNote: '他线：铁拳、苍牙、沙锋、雷牙已抵帷幕西门准备接应阿驯；阿憨留守南堤修桩',
          assignedCompanionIds: [
            'grass_aming',
            'yedeng_gastly',
            'grass_atu',
            'fufeng_buizel',
            'duanfeng',
            'star_ralts',
          ],
          wingSpawns: [
            {
              label: '北苇滩潜渡奇袭组',
              x: 21,
              y: 12,
              facing: 1,
              companionIds: ['fufeng_buizel', 'duanfeng', 'grass_atu'],
            },
          ],
        },
        objective: {
          kind: 'assassinate',
          title: '借深草丛掩护穿插雾原，击破东北高坡上的「爆破押运官」',
          failHint: '河涧两侧架着远程电火重炮，切勿暴露在平地挨轰，贴深草丛推进！',
          targetBossKey: 'fog_quartermaster',
        },
        prelaidMines: [
          { x: 33, y: 19, team: 'enemy' },
          { x: 34, y: 21, team: 'enemy' },
        ],
        introDialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (圆法师)',
            pokemonDexPortrait: 401,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（蹲在草根底下屏住呼吸听了三息）……东北高台上有两台铁轮车，车上铁罐晃起来是半满的油水声。木桥口泥地松了一块，他们也在桥东埋了两颗红雷。',
          },
          {
            charId: 'grunt_f',
            speakerName: '爆破押运官',
            side: 'right',
            focusActor: 'fog_quartermaster',
            text: '雾这么大，走慢点别磕着银河炸弹的引信槽！只要把这批浓缩药剂送进帷幕仓库，镇星大人三天内就能把立志湖炸干！',
          },
          {
            charId: 'wake',
            speakerName: '浮风 (浮潜鼬)',
            pokemonDexPortrait: 419,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '怒' },
            text: '……拿炸药去炸整座湖？那湖底下的鱼虾往哪儿游？主将，中间那条溪水不用走桥，我直接潜水过去咬穿他们的炮架！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '绝不让这批爆破罐完好运抵帷幕市！避开木桥东侧红雷，借深草与溪流奇袭：',
            choices: [
              {
                label: '水系与飞兵跨过中涧溪流绕开桥头雷区，直插东北高台斩首押运官【全军攻势+1】',
                flagId: 'b3_c16_stream_bypass',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'riley',
                    speakerName: '断风·飞天螳螂',
                    pokemonDexPortrait: 123,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '雾天正是快刀手的好日子。阿鸣、小星盯紧南岸飞蝠，我们北翼直接渡溪摸上高台！',
                  },
                ],
              },
              {
                label: '大军潜入两侧深草丛获15%减伤稳步推进，逐个拔掉雾中暗哨【全军守备+1】',
                flagId: 'b3_c16_reed_stealth',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'fantina',
                    speakerName: '夜灯 (鬼斯通)',
                    pokemonDexPortrait: 93,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '踩着高草根走不吃亏，木桥东头那两颗红雷绕着迈步就是了。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'grunt_f',
                speakerName: '爆破押运官',
                side: 'right',
                focusActor: 'fog_quartermaster',
                text: '水里和草丛里有伏兵！南坡护卫骑兵压上来挡住他们，别叫火星溅着药剂车！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 30, x: 43, y: 25, facing: 3, aiRole: 'vanguard', trainerTag: '雾林护骑·黑鲁加' },
              { speciesId: 'crobat', level: 30, x: 38, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '雾顶猎蝠·叉字蝠' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'grunt_f',
                speakerName: '爆破押运官',
                side: 'right',
                focusActor: 'fog_quartermaster',
                text: '后队重甲班快围拢药剂车结成护阵，别让刺客摸近车身！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 30, x: 43, y: 25, facing: 3, aiRole: 'guard', trainerTag: '押运重钢·金属怪' },
              { speciesId: 'crobat', level: 30, x: 38, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '浓雾巡蝠·叉字蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'wake',
            speakerName: '浮风 (浮潜鼬)',
            pokemonDexPortrait: 419,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（和断风合力拧断两只浓缩药剂罐的铜阀门，引着溪水把药液冲进烂泥沟稀释干净；阿鸣趁墨迹没散从鞍袋里夹出押运清单）……毁掉了两车尾货，可单子上写前头两批昨天已经运进东面【帷幕石城】码头栈库了！',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '我刚钻出雾层往东看了一眼——铁拳他们那支攻坚队已经摸到帷幕西街了，东码头货栈浓烟滚滚的，八成又是双叶镇那个黄毛小子！快去汇合！',
          },
        ],
        units: [
          // Heavy Fog Convoy across Tall-Grass Sea & Creek (11 initial + 2 spawns = 13 units!)
          { speciesId: 'graveler', level: 29, x: 25, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '开路重甲·隆隆石' },
          { speciesId: 'toxicroak', level: 29, x: 24, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '雾草毒伏·毒骷蛙' },
          { speciesId: 'skuntank', level: 30, x: 33, y: 23, facing: 3, aiRole: 'vanguard', trainerTag: '护桥重毒·臭鼬坦克' },
          { speciesId: 'metang', level: 30, x: 33, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '铁罐重卫·金属怪' },
          { speciesId: 'sneasel', level: 29, x: 24, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '雾影暗刃·狃拉' },
          { speciesId: 'crobat', level: 29, x: 33, y: 14, facing: 3, aiRole: 'vanguard', trainerTag: '雾空飞哨·叉字蝠' },
          { speciesId: 'roserade', level: 30, x: 36, y: 22, facing: 3, aiRole: 'guard', trainerTag: '草海花炮·罗丝雷朵' },
          { speciesId: 'alakazam', level: 30, x: 38, y: 16, facing: 3, aiRole: 'guard', trainerTag: '探雾念师·胡地' },
          { speciesId: 'electivire', level: 30, x: 40, y: 19, facing: 3, aiRole: 'guard', trainerTag: '护车雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 31, x: 41, y: 13, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '督军重炮·鸭嘴炎兽' },
          {
            actorKey: 'fog_quartermaster',
            isTrainer: true,
            trainerId: 'grunt_f',
            nickname: '爆破押运官',
            speciesId: 'magmortar',
            level: 31,
            x: 43,
            y: 12,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 2, max: 4 },
          { itemId: 'shard_green', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(54, 44, 'grass', 1, 'tree_pine', '随意古迹 · 210浓雾湿原');
      m.forest(0, 0, 53, 43, 'tree_pine', 'tree_oak');

      // Solaceon South Ranch & Ruins (`y:32..41`) + Route 210 Fog Marsh (`y:6..31`)
      m.rect(4, 7, 50, 40, 'grass', 1);
      m.building(7, 31, 4, 3, 'ruin_shrine');
      m.building(18, 31, 5, 4, 'pokecenter');
      m.rect(23, 27, 27, 41, 'road', 1);
      m.rect(2, 13, 18, 15, 'road', 1);
      m.rect(44, 17, 52, 19, 'road', 1);

      // Diagonal Marsh Creek (`water`) + Log Bridges + Vast Tall-Grass Sea + North-East Ridge (`height=2`)
      m.meanderV(7, 30, 29, 2, 16, 1, 'water', 0);
      m.rect(26, 19, 32, 21, 'bridge', 1);
      m.rect(37, 9, 47, 17, 'rock', 2);
      m.rect(36, 14, 36, 16, 'stairs', 1);
      m.rect(41, 18, 43, 18, 'stairs', 1);

      // Sweeping Foggy Tall-Grass Patches
      m.rect(15, 16, 25, 24, 'tall_grass', 1);
      m.rect(32, 21, 42, 27, 'tall_grass', 1);
      m.rect(19, 9, 27, 13, 'tall_grass', 1);

      return m.finalize(BOOK3_MAPS[1], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 15: 帷幕石城 · 军需栈库与武馆 (58×46, 阴风)
  // ==========================================================================
  {
    id: 'map15_veilstone_depot',
    order: 15,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '帷幕石城 · 军需栈库与武馆',
    subtitle: '第17幕：两格宽的粮库破门前，阿驯怀表玻璃碎了也没低头看一眼，一步未挪替身后十二只搬粮伤宠挡了半个时辰。',
    weather: 'clear',
    width: 58,
    height: 46,
    defaultSpawn: { x: 3, y: 24, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十七幕序 · 碎了表蒙子的怀表',
        text: '帷幕市凿陨石岩壁而建，北城区矗立着装有双铁闸的银河团大本营（需集齐北疆情报钥匙方能破锁），南城码头货栈此刻正燃着黑烟。',
      },
      {
        charId: 'blacksmith',
        speakerName: '阿土 (姆克儿)',
        pokemonDexPortrait: 396,
        side: 'left',
        text: '（从高空收翅落下来，语气古怪得像见了鬼）……奇了。我还当那黄毛小子又一个人冲敌将帐篷去了——结果他跟帷幕赤脚女馆主【阿李】并排堵在南粮库两格宽的后门口，后头一帮跛脚大尾狸搬了半天麦袋，他硬是一步没往前抢。',
      },
    ],
    portals: [
      {
        x: 1,
        y: 24,
        toMapId: 'map14_solaceon_fog',
        toX: 50,
        toY: 18,
        toFacing: 3,
        label: '西返 ► 210浓雾湿原',
      },
    ],
    chests: [
      {
        id: 'c15_veilstone_crater',
        x: 14,
        y: 8,
        label: '帷幕陨石坑武道匣',
        items: [
          { itemId: 'kings_metal', count: 2 },
          { itemId: 'full_restore', count: 3 },
        ],
      },
      {
        id: 'c15_depot_backroom',
        x: 52,
        y: 38,
        label: '南货栈截获军需箱',
        items: [
          { itemId: 'pp_max_elixir', count: 2 },
          { itemId: 'guard_charm', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm15_veilstone_joy',
        charId: 'nurse',
        nameTag: '帷幕地下医护所 [休整]',
        x: 12,
        y: 27,
        facing: 0,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '北街那座插着三天线的银河团总部大门被双频电磁锁封死了，没有从三湖干部手里夺取的秘钥根本进不去。眼下先去东南码头货栈帮阿李馆主和阿驯解围吧！',
          },
        ],
      },
      {
        id: 'm15_veilstone_craft',
        charId: 'blacksmith',
        nameTag: '帷幕百货老匠 [炼成工坊]',
        x: 18,
        y: 27,
        facing: 0,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '银河驻城重装营既有大钢蛇般厚实的金属怪，又有东施喵与毒骷蛙督阵。备足伤药与火/格斗克制手再压上去！',
          },
        ],
      },
      {
        id: 'm15_camp_tiequan',
        charId: 'maylene',
        speciesId: 'machoke',
        nameTag: '缠布备战·铁拳 [支队夜话]',
        x: 15,
        y: 28,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'maylene',
            speakerName: '铁拳 (豪力)',
            pokemonDexPortrait: 67,
            side: 'left',
            text: '（低头把磨出毛边的麻布缠手带一圈圈勒紧在指节上）小星和夜灯他们跟着阿憨南下湿原水坝了，这儿全是硬碰硬的铁甲阵，正该咱们攻坚支队啃。……十年没回帷幕武馆街了，没想到替我师父守窄门槛的，会是你们村那个急性子少年。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc17_veilstone_barry_maylene',
        chapterLabel: '第十七幕 · 帷幕货栈重逢战',
        name: '仓库门前的阿驯',
        subtitle: '【攻坚支队·双翼破围】玄铁攻坚支队南北两翼突入陨石广场，与死守粮库窄门的「阿驯」及赤脚拳豪「阿李」里应外合，赢取【铺石战章】！',
        recLevel: 32,
        bgm: 'boss',
        triggerX: 25,
        triggerY: 28,
        triggerRadius: 2,
        arena: { minX: 22, maxX: 52, minY: 16, maxY: 39 },
        heroBattlePos: { x: 24, y: 27, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'pincer_breach',
        splitBrief: '银河重装卫队结成密集铁桶方阵围困阿驯，我军分正西大道与北陨石街双路破阵解围！',
        detachment: {
          squadName: '玄铁师门攻坚支队',
          missionType: '进攻攻坚',
          parallelFrontNote: '他线：阿憨、浮风、阿鸣与夜灯已折返南路赶赴湿原大泽抢固泄洪木桩',
          assignedCompanionIds: [
            'starter_partner',
            'tiequan_machop',
            'cangya_riolu',
            'shafeng_gible',
            'duanfeng',
            'leiya_luxio',
            'grass_atu',
          ],
          wingSpawns: [
            {
              label: '北陨石街夹击翼',
              x: 26,
              y: 20,
              facing: 1,
              companionIds: ['duanfeng', 'grass_atu', 'leiya_luxio'],
            },
          ],
        },
        objective: {
          kind: 'rescue',
          title: '驰援死守东栈库门前的阿驯与阿李，全歼银河驻城围剿队',
          failHint: '阿驯钉在东侧粮库窄口寸步不退，须迅速从西侧撕开包围网分担火力！',
          protectAllyName: '阿驯',
        },
        badgeReward: { id: 'cobble', name: '铺石战章' },
        introDialogue: [
          {
            charId: 'maylene',
            side: 'right',
            focusActor: 'vip_barry_depot',
            text: '（赤脚踩在碎砖上架开毒骷蛙的突刺，偏头瞥了一眼身旁的黄发少年）后巷最后两车麦子已经推过石阶了。你左肩绷带都渗血了，退后一格换我的路卡利欧顶门。',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'vip_barry_depot',
            text: '（看也没看兜里那块表蒙子撞裂的旧怀表，只拿鞋跟抵死门槛石）退一格他们火炮角度就够着巷子里的伤员了。你管北边跳下来的飞蝠，正面这两块铁板我扛得住。',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (豪力)',
            pokemonDexPortrait: 67,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '（盯着阿驯右鞋跟死死抵住门槛石缝的站法，喉结动了动）……后脚跟卡死门缝卸冲力，那是我玄铁师父当年在塌方洞口教的桩功。主将，咱们从西街扑过去替他卸掉一半斤两！',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'vip_barry_depot',
            text: '（听见西街号令声才转过半张沾满煤灰的脸，嘴角扯了一下）……来得不算慢。西广场中间两层石台架着他们的电炮跟念师，你们清高台，东门口不用操心！',
            choices: [
              {
                label: '铁拳、苍牙与沙锋正面凿穿中庭重钢盾墙，最快速度与阿驯合流【强攻斗志+1】',
                flagId: 'b3_c17_crater_breakthrough',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'maylene',
                    side: 'right',
                    focusActor: 'ally_maylene',
                    text: '好凌厉的拳风！那我们东西两头夹击，把银河重装营按在石台下！',
                  },
                ],
              },
              {
                label: '分兵南北石阶先拔高台电击魔兽与胡地，断敌远程火力再救东门【全军铁壁+1】',
                flagId: 'b3_c17_highground_silence',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'barry',
                    side: 'right',
                    focusActor: 'vip_barry_depot',
                    text: '尽管去拆他们高台火炮——东门槛有我和阿李在，一只老鼠也漏不进后巷！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '帷幕卫戍统领',
                side: 'right',
                focusActor: 'veilstone_warden',
                text: '北总部巡逻队增援到了！连同门口那个死不退步的黄毛小子一块轰平！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 31, x: 36, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '总部钢卫·金属怪' },
              { speciesId: 'houndoom', level: 31, x: 42, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '总部火骑·黑鲁加' },
              { speciesId: 'crobat', level: 31, x: 47, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '总部猎蝠·叉字蝠' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'maylene',
                side: 'left',
                text: '仓库北廊第二梯队铁甲卫压下来了！先把阿驯护回内线补血再反推！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 31, x: 36, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '二梯钢卫·金属怪' },
              { speciesId: 'toxicroak', level: 31, x: 42, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '二梯毒斗·毒骷蛙' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（飞过去落在阿驯身旁的破木箱上，歪头瞅了瞅他裂成三瓣的怀表盖）……太阳打西边出来了，今天居然没丢下后头那群瘸腿大尾狸自己去追敌将。',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（把裂了玻璃的怀表随手揣回内袋，铁拳默默走过来把一卷干净的备用麻布缠手带丢在他膝头，阿驯愣了半秒，低头把渗血的左手腕缠紧）……谢了。反正盯着表跑得再快，把身后人漏光了也算输。',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '刚才审了栈库押运员：镇星把主力抽调去南边【湿原大泽】和【立志湖】了，岁星则在往北方【切锋雪原】集结。我去北线替你们先钉住岁星的哨卡——等拿齐三湖线索回来，咱们一起砸北街那座银河总部大门！',
          },
          {
            charId: 'maylene',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '你这位同乡朋友，骨头比帷幕城的陨石还硬。请收下这枚【铺石战章】！往南去湿原大泽记得从家缘市南门走，那边正逢雨季涨大水！',
          },
        ],
        units: [
          {
            actorKey: 'vip_barry_depot',
            isTrainer: true,
            trainerId: 'barry',
            isVipRescue: true,
            speciesId: 'staraptor',
            level: 32,
            x: 48,
            y: 28,
            facing: 3,
            team: 'ally',
            hpMult: 1.45,
          },
          {
            actorKey: 'ally_maylene',
            isTrainer: true,
            trainerId: 'maylene',
            speciesId: 'lucario',
            level: 32,
            x: 48,
            y: 30,
            facing: 3,
            team: 'ally',
          },
          { speciesId: 'lucario', nickname: '阿李的路卡利欧', level: 32, x: 46, y: 29, facing: 3, team: 'ally', trainerTag: '武馆拳魂' },
          // 11 initial Galactic garrison units besieging the East Depot + blocking West Crater Plaza!
          { speciesId: 'metang', level: 31, x: 31, y: 26, facing: 3, aiRole: 'vanguard', trainerTag: '西坪重钢·金属怪' },
          { speciesId: 'graveler', level: 31, x: 31, y: 30, facing: 3, aiRole: 'vanguard', trainerTag: '西坪重甲·隆隆石' },
          { speciesId: 'toxicroak', level: 31, x: 43, y: 27, facing: 1, aiRole: 'vanguard', trainerTag: '攻门毒武·毒骷蛙' },
          { speciesId: 'skuntank', level: 31, x: 43, y: 31, facing: 1, aiRole: 'vanguard', trainerTag: '攻门重毒·臭鼬坦克' },
          { speciesId: 'purugly', level: 31, x: 41, y: 29, facing: 1, aiRole: 'vanguard', trainerTag: '突击快刀·东施喵' },
          { speciesId: 'houndoom', level: 31, x: 35, y: 33, facing: 3, aiRole: 'vanguard', trainerTag: '街巷火骑·黑鲁加' },
          { speciesId: 'alakazam', level: 32, x: 36, y: 22, facing: 2, aiRole: 'guard', trainerTag: '二层念师·胡地' },
          { speciesId: 'electivire', level: 32, x: 39, y: 22, facing: 2, aiRole: 'guard', trainerTag: '二层雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 32, x: 41, y: 34, facing: 0, aiRole: 'guard', trainerTag: '南台火炮·鸭嘴炎兽' },
          { speciesId: 'rampardos', level: 33, x: 38, y: 28, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '破城巨兽·战槌龙' },
          {
            actorKey: 'veilstone_warden',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '帷幕卫戍统领',
            speciesId: 'rampardos',
            level: 33,
            x: 38,
            y: 26,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 4 },
          { itemId: 'kings_metal', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(58, 46, 'town_floor', 1, 'rock_peak', '帷幕石城 · 军需栈库与武馆');

      // Carved Rock Terraces of Veilstone + Locked Galactic HQ in North + Dockside Depot in South-East
      m.rect(3, 6, 54, 42, 'town_floor', 1);
      m.rect(31, 6, 52, 14, 'galactic_floor', 3); // Locked Northern Galactic HQ Terrace
      m.building(39, 6, 4, 3, 'galactic_tower');
      m.building(45, 6, 4, 3, 'galactic_tower');

      m.building(7, 9, 4, 3, 'gym_arena');
      m.building(10, 22, 5, 4, 'pokecenter');
      m.building(16, 23, 5, 3, 'pokemart');

      // Central Elevated Crater Artillery Platform (`x:34..42, y:19..24, height=2`)
      m.rect(34, 19, 42, 24, 'rock', 2);
      m.rect(33, 21, 33, 22, 'stairs', 1);
      m.rect(43, 21, 43, 22, 'stairs', 1);

      // East Grain Depot Compound (`x:48..54, y:24..36`) with narrow 2-tile doorway at `x=48, y=28..30`
      m.rect(49, 25, 54, 39, 'gym_floor', 1);
      m.building(50, 24, 4, 3, 'house_teal');
      m.building(50, 32, 4, 3, 'house_green');
      m.prop(29, 25, 'street_lamp');
      m.prop(29, 32, 'street_lamp');

      return m.finalize(BOOK3_MAPS[2], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 16: 湿原大泽 · 洪流浮桥阵 (56×46, 暴雨)
  // ==========================================================================
  {
    id: 'map16_pastoria_marsh',
    order: 16,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '湿原大泽 · 洪流浮桥阵',
    subtitle: '第18幕：七成疆域皆是暴雨涨水的芦苇大泽；唯有冲浪水军与飞翼奇兵能越过浮桥死角，夺回泄洪总闸。',
    weather: 'marsh_rain',
    width: 56,
    height: 46,
    defaultSpawn: { x: 26, y: 4, facing: 2 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十八幕序 · 淹到栈桥板的湿原大泽',
        text: '南疆湿原市连降三天冷雨，银河团为制造立志湖干涸试验的水位差，强行关闭了大泽东侧的总泄洪闸。浑水漫过木桩，整片战场化作茫茫泽国。',
      },
      {
        charId: 'wake',
        side: 'right',
        text: '哈哈哈，来得正是时候！银河那帮旱鸭子以为拆了两段浮桥就能守住东心岛的水闸——殊不知在大水里，你们队伍里的水系伙伴不仅畅行无阻还能借潮水回血！随老夫杀过去开闸！',
      },
    ],
    portals: [
      {
        x: 26,
        y: 2,
        toMapId: 'map13_hearthome_tower',
        toX: 26,
        toY: 40,
        toFacing: 0,
        label: '北返 ► 家缘圣都',
      },
      {
        x: 53,
        y: 24,
        toMapId: 'map19_lakes_blizzard',
        toX: 3,
        toY: 36,
        toFacing: 1,
        label: '东出湖岸 ► 立志湖干涸坑 · 切锋雪原',
      },
    ],
    chests: [
      {
        id: 'c16_marsh_south_islet',
        x: 12,
        y: 39,
        label: '大泽南苇洲沉船箱（需冲浪）',
        items: [
          { itemId: 'mystic_water', count: 1 },
          { itemId: 'full_restore', count: 3 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm16_pastoria_joy',
        charId: 'nurse',
        nameTag: '湿原高脚屋乔伊 [休整]',
        x: 18,
        y: 10,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '本战70%以上是深水泽！陆地重甲只能走曲折的杉木浮桥，但水系（如浮潜鼬/波皇子）与飞行/飘浮同伴可直接横渡水面奇袭东岛水闸旗台 (46,24)，千万提防敌军电系炮手！',
          },
        ],
      },
      {
        id: 'm16_camp_ahan_marsh',
        charId: 'blacksmith',
        speciesId: 'bibarel',
        nameTag: '敲桩验木·阿憨 [支队夜话]',
        x: 22,
        y: 10,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大尾狸)',
            pokemonDexPortrait: 400,
            side: 'left',
            text: '（拿门牙和宽扁尾轻轻磕了磕高脚屋底下的杉木桩听回音）断风和铁拳他们带重兵往北去神和古道截镇星的山地工兵了，水泽里的活儿归咱们河工支队。浮风刚潜下去给水底暗桩都系了芦苇绳，阿鸣踩桥板再滑也不会掉水里。',
          },
        ],
      },
      {
        id: 'm16_pastoria_relearner',
        charId: 'relearner',
        nameTag: '湿原招式回忆爷爷 [本家祖铺]',
        x: 30,
        y: 10,
        facing: 2,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '呵呵，湿原市湖畔这间高脚木屋就是老朽的老家啦！神奥各路训练家的宝可梦小时候学会的第一招，老朽闭着眼都能背出来，快来给孩子们调配绝活吧！',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc18_pastoria_marsh_wake',
        chapterLabel: '第十八幕 · 大泽水陆两栖夺闸',
        name: '涨水期的浮木桩',
        subtitle: '【水空支队·两栖夺旗】七成战场为深水泽！阿憨与沙锋沿木浮桥牵制电炮，浮风、阿土、夜灯从北苇泽横渡奇袭东岛水闸 (46,24)！',
        recLevel: 34,
        bgm: 'boss',
        triggerX: 24,
        triggerY: 20,
        triggerRadius: 2,
        arena: { minX: 16, maxX: 50, minY: 14, maxY: 36 },
        heroBattlePos: { x: 19, y: 22, facing: 1 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '大湿原泥沼与苇河分割水陆栈道，两栖侧翼涉北泽迂回，迎击敌军多水路分兵包抄！',
        detachment: {
          squadName: '泽国河工两栖支队',
          missionType: '进攻攻坚',
          parallelFrontNote: '他线：断风、铁拳、苍牙与雷牙已北上神和古道迟滞镇星山地爆破队',
          assignedCompanionIds: [
            'fufeng_buizel',
            'grass_ahan',
            'grass_aming',
            'grass_atu',
            'yedeng_gastly',
            'shafeng_gible',
            'starter_partner',
          ],
          wingSpawns: [
            {
              label: '北苇泽渡水奇袭组',
              x: 24,
              y: 17,
              facing: 1,
              companionIds: ['fufeng_buizel', 'grass_atu', 'yedeng_gastly'],
            },
          ],
        },
        objective: {
          kind: 'seize',
          title: '水陆空协同突破浮桥封锁，踏上东心岛总水闸 (46,24) 开闸泄洪！',
          failHint: '敌军在浮桥交汇洲架有电击魔兽与罗丝雷朵，派地面/飞兵拔除电炮掩护水军！',
          seizeTile: { x: 46, y: 24 },
        },
        badgeReward: { id: 'fen', name: '湿地战章' },
        introDialogue: [
          {
            charId: 'wake',
            side: 'left',
            focusActor: 'ally_wake',
            text: '瞧见东心岛那座金闸盘没有？水再涨半尺，下游十几个渔村的苇棚就全泡塌了！我的暴鲤龙替你们吸引中洲电炮，你们水陆并进抢闸盘！',
          },
          {
            charId: 'wake',
            speakerName: '浮风 (浮潜鼬)',
            pokemonDexPortrait: 419,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（把鼻子探进雨水里嗅了嗅水流速，冲桥上的阿憨甩了甩尾巴）阿憨哥，你敲过桩的那排杉木浮桥底下没虫眼，尽管让沙锋踩着过！北边芦苇荡水深四尺，我和阿土、夜灯直接横渡过去摸闸盘！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '发挥河工两栖支队水陆空分工！地面系顺浮桥拆电炮，北翼水空组跨湖夺取东心岛水闸：',
            choices: [
              {
                label: '沙锋与阿憨沿中央浮桥强拆电击魔兽，为北翼水空组扫清渡湖航道【总攻斗志+1】',
                flagId: 'b3_c18_clear_aa_island',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'cynthia',
                    speakerName: '沙锋 (尖牙陆鲨)',
                    pokemonDexPortrait: 444,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '（低吼一声踏上木浮桥，地面属性天生无视电击，径直锁定中洲电炮！）',
                  },
                ],
              },
              {
                label: '在西桥口布雷顶住敌方渡桥先锋，两翼水空机动分队迂回夺取水闸【游击雷火补给】',
                flagId: 'b3_c18_amphibious_flank',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'wake',
                    side: 'left',
                    focusActor: 'ally_wake',
                    text: '好计策！只要有一名队员踏上 (46,24) 水闸盘，这群银河兵自己就得顺水漂走！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '控闸水雷官',
                side: 'right',
                focusActor: 'marsh_gate_boss',
                text: '有人从南北水面游过来了！放水栖毒骷蛙和飞蝠拦在东岛浅滩前！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 33, x: 42, y: 16, facing: 3, aiRole: 'vanguard', trainerTag: '泽空猎蝠·叉字蝠' },
              { speciesId: 'floatzel', level: 33, x: 40, y: 31, facing: 3, aiRole: 'vanguard', trainerTag: '巡泽水猎·浮潜鼬' },
              { speciesId: 'toxicroak', level: 33, x: 43, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '护闸毒蛙·毒骷蛙' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'wake',
                side: 'left',
                text: '东泥滩的水路守备队出巢了！先合力击破守闸主将，再踏上水闸总旗！',
              },
            ],
            spawns: [
              { speciesId: 'floatzel', level: 33, x: 40, y: 31, facing: 3, aiRole: 'vanguard', trainerTag: '水寨急流·浮潜鼬' },
              { speciesId: 'toxicroak', level: 33, x: 43, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '泥沼毒卫·毒骷蛙' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'wake',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '轰隆隆——总泄洪闸开喽！看这漫天积水退得多痛快！这枚【湿地战章】归你们连队了！',
          },
          {
            charId: 'wake',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '不过有桩急事：控闸官逃跑前说镇星已经带爆破工兵去了天冠山北腰的【神和古镇】与东边的【立志湖】。你们先从210雾原西口赶去神和镇帮竹兰小姐守壁画，再去水脉港！',
          },
        ],
        units: [
          {
            actorKey: 'ally_wake',
            isTrainer: true,
            trainerId: 'wake',
            speciesId: 'gyarados',
            level: 34,
            x: 21,
            y: 25,
            facing: 1,
            team: 'ally',
          },
          { speciesId: 'gyarados', nickname: '吉宪的暴鲤龙', level: 34, x: 24, y: 27, facing: 1, team: 'ally', trainerTag: '怒涛海龙' },
          // Island & Boardwalk Garrison (11 initial + 3 spawns = 14-unit amphibious siege!)
          { speciesId: 'toxicroak', level: 33, x: 28, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '浮桥毒卫·毒骷蛙' },
          { speciesId: 'floatzel', level: 33, x: 27, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '泽水突击·浮潜鼬' },
          { speciesId: 'floatzel', level: 33, x: 29, y: 30, facing: 3, aiRole: 'vanguard', trainerTag: '泽水突击·浮潜鼬' },
          { speciesId: 'skuntank', level: 33, x: 33, y: 23, facing: 3, aiRole: 'vanguard', trainerTag: '中洲毒盾·臭鼬坦克' },
          { speciesId: 'crobat', level: 33, x: 35, y: 17, facing: 3, aiRole: 'vanguard', trainerTag: '大泽飞蝠·叉字蝠' },
          { speciesId: 'electivire', level: 34, x: 34, y: 25, facing: 3, aiRole: 'guard', trainerTag: '中洲防空电炮·电击魔兽' },
          { speciesId: 'roserade', level: 34, x: 36, y: 22, facing: 3, aiRole: 'guard', trainerTag: '中洲草炮·罗丝雷朵' },
          { speciesId: 'gyarados', level: 34, x: 40, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '护岛凶龙·暴鲤龙' },
          { speciesId: 'alakazam', level: 34, x: 44, y: 21, facing: 3, aiRole: 'guard', trainerTag: '东岛念师·胡地' },
          { speciesId: 'raichu', level: 35, x: 45, y: 26, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '东岛雷卫·雷丘' },
          {
            actorKey: 'marsh_gate_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '控闸水雷官',
            speciesId: 'raichu',
            level: 35,
            x: 47,
            y: 24,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 4 },
          { itemId: 'shard_blue', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 46, 'water', 0, 'tree_oak', '湿原大泽 · 洪流浮桥阵');
      m.forest(0, 0, 55, 45, 'tree_oak');

      // Vast Water Basin (`x:4..52, y:6..42`) dotted with Wooden Stilt Platforms, Sandbars & Boardwalk Bridges!
      m.rect(4, 14, 51, 41, 'water', 0);
      m.rect(14, 4, 34, 14, 'town_floor', 1); // Pastoria North Stilt Town
      m.rect(24, 2, 28, 14, 'road', 1);
      m.building(16, 5, 5, 4, 'pokecenter');
      m.building(29, 6, 4, 3, 'gym_arena');

      // West Launch Pier (`x:16..23, y:19..26`), Mid Hub Islet (`x:32..37, y:21..26`), East Sluice Island (`x:43..52, y:20..28`)
      m.rect(16, 19, 23, 26, 'sand', 1);
      m.rect(20, 14, 22, 19, 'bridge', 1);
      m.rect(24, 22, 31, 24, 'bridge', 1);
      m.rect(32, 21, 37, 26, 'sand', 1);
      m.rect(38, 23, 42, 25, 'bridge', 1);
      m.rect(43, 20, 52, 28, 'town_floor', 1);
      m.ellipse(12, 39, 3, 2, 'sand', 1);

      // North & South Stepping Sandbars
      m.ellipse(31, 16, 3, 2, 'sand', 1);
      m.ellipse(33, 32, 4, 2, 'sand', 1);

      return m.finalize(BOOK3_MAPS[3], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 17: 神和古镇 · 创世壁画窟 (52×42, 晴雪)
  // ==========================================================================
  {
    id: 'map17_celestic_ruins',
    order: 17,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '神和古镇 · 创世壁画窟',
    subtitle: '第19幕：冠军竹兰穿着胶靴跪在壁画窟底拿石膏填补渗水裂缝，镇星的爆破工兵已逼近石阶顶口。',
    weather: 'snow_flurry',
    width: 52,
    height: 42,
    defaultSpawn: { x: 48, y: 22, facing: 3 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十九幕序 · 渗水的三湖壁画',
        text: '神和镇坐落于天冠北麓的古老凹坑之中。凹坑底部的石窟绘着时空双神与三圣菇的太古壁画，同时也是附近五个山村唯一不冻的地下泉脉总口。',
      },
      {
        charId: 'cynthia',
        side: 'left',
        text: '（袖口挽到肘部，手里还握着抹石膏的小木铲）你们就是山梨博士信里提过的那支连队吧。评议会把冠军卫队扣在内环护城，我只能自己回来帮祖母补石窟顶板的裂缝——西坡下来了一队背炸药包的银河工兵，帮我守住凹坑石阶六回合！',
      },
    ],
    portals: [
      {
        x: 50,
        y: 22,
        toMapId: 'map14_solaceon_fog',
        toX: 4,
        toY: 14,
        toFacing: 1,
        label: '东返 ► 210浓雾湿原',
      },
      {
        x: 2,
        y: 22,
        toMapId: 'map18_canalave_iron',
        toX: 52,
        toY: 22,
        toFacing: 3,
        label: '西赴铁港 ► 水脉铁港 · 钢铁岛磁矿',
      },
    ],
    chests: [
      {
        id: 'c17_celestic_elder_gift',
        x: 26,
        y: 8,
        label: '神和长老传承宝匣',
        items: [
          { itemId: 'dragon_scale', count: 1 },
          { itemId: 'pp_max_elixir', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm17_celestic_elder',
        charId: 'elder',
        nameTag: '神和长老 [古泉休整]',
        x: 38,
        y: 19,
        facing: 2,
        role: 'heal',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '赤日只读了神奥古经的前半卷，以为三湖之心是多余的枷锁；却不知没有三湖均衡时空，整个物质的山河都会崩进虚空裂隙里……快帮竹兰护住下沉神龛！',
          },
        ],
      },
      {
        id: 'm17_camp_shafeng',
        charId: 'cynthia',
        speciesId: 'gabite',
        nameTag: '守泉垒石·沙锋 [支队夜话]',
        x: 35,
        y: 19,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'cynthia',
            speakerName: '沙锋 (尖牙陆鲨)',
            pokemonDexPortrait: 444,
            side: 'left',
            text: '（正用前爪把五颗大小一模一样的鹅卵石整整齐齐码在石阶边，听见竹兰的烈咬陆鲨在坑底低鸣，悄悄挺直了背鳍）……（苍牙和断风已先行西赴水脉铁港联结亚玄，这处太古泉眼交由护脉支队死守！）',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc19_celestic_cynthia_fresco',
        chapterLabel: '第十九幕 · 古镇凹坑护窟战',
        name: '壁画前的裂痕',
        subtitle: '【护脉支队·死守6回合】苍牙与断风先行西赴钢铁岛，北麓护脉支队与冠军「竹兰」扼守下沉石阶 6 回合，保住太古泉眼！',
        recLevel: 35,
        bgm: 'boss',
        triggerX: 31,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 10, maxX: 37, minY: 12, maxY: 32 },
        heroBattlePos: { x: 29, y: 22, facing: 3 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '下沉圣坛盆地与北侧二层神苑高坡上下分隔，敌军两翼分兵突袭壁画窟，须高台与坛前协同阻击！',
        splitGroups: [
          {
            label: '北神苑二层高坡翼',
            x: 25,
            y: 13,
            facing: 2,
            companionIds: ['shafeng_gible', 'leiya_luxio', 'yedeng_gastly'],
            preferArchetypes: ['artillery', 'flier', 'striker'],
            shareRatio: 0.45,
          },
        ],
        detachment: {
          squadName: '北麓护脉死守支队',
          missionType: '防御死守',
          parallelFrontNote: '他线：苍牙与断风先行西赴水脉铁港会合亚玄；浮风与阿土留驻立志湖外围盯梢',
          assignedCompanionIds: [
            'starter_partner',
            'star_ralts',
            'shafeng_gible',
            'grass_ahan',
            'tiequan_machop',
            'leiya_luxio',
            'yedeng_gastly',
          ],
        },
        objective: {
          kind: 'defend_turns',
          title: '死守中央下沉壁画窟口 14 回合，不让任何爆破兵踏入蓝区',
          failHint: '西侧三路高阶敌军居高临下轮番压进，借石阶窄口卡位与地雷阻截！',
          targetTurn: 14,
          defendZone: { minX: 25, maxX: 28, minY: 20, maxY: 24 },
        },
        prelaidMines: [
          { x: 22, y: 21, team: 'player' },
          { x: 22, y: 23, team: 'player' },
        ],
        introDialogue: [
          {
            charId: 'grunt_m',
            speakerName: '银河爆破队长',
            side: 'right',
            focusActor: 'celestic_sapper_boss',
            text: '赤日大人交代过：神和壁画留着旧世界对三湖的迷信记载，今天顺手拿两包矿山炸药把石窟连泉眼一块封死！',
          },
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'ally_cynthia',
            text: '（把小木铲收进风衣口袋，拍了拍泥灰站在石窟最下一级台阶上）泉眼下面连着五个村子的饮水井。我的烈咬陆鲨压住北侧坡道，西面主石阶和南坡劳烦你们连队布防：',
            choices: [
              {
                label: '在西、南两道下坑石阶补满圆柑暗雷，重甲卡住梯口寸步不让【游击雷火补给】',
                flagId: 'b3_c19_stair_sapper_defense',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '下坑台阶只有两格宽，埋上雷谁敢往下跳就炸断谁的护甲！',
                  },
                ],
              },
              {
                label: '主动冲上西侧高台反推爆破炮阵，把战线顶在凹坑之外【全军攻势+1】',
                flagId: 'b3_c19_counter_charge_rim',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'cynthia',
                    side: 'left',
                    focusActor: 'ally_cynthia',
                    text: '很有魄力的反击！那我替你们看紧北路侧翼！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'cynthia',
                side: 'left',
                focusActor: 'ally_cynthia',
                text: '南北两翼树林钻出了高速狃拉与大嘴蝠小队，企图越过台阶直扑窟口——防空回防内圈！',
              },
            ],
            spawns: [
              { speciesId: 'sneasel', level: 34, x: 24, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '越崖快刃·狃拉' },
              { speciesId: 'crobat', level: 34, x: 24, y: 31, facing: 0, aiRole: 'vanguard', trainerTag: '越崖猎蝠·叉字蝠' },
              { speciesId: 'graveler', level: 34, x: 12, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '爆破重甲·隆隆石' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'dawn',
                speakerName: '小星 (沙奈朵)',
                pokemonDexPortrait: 282,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '石窟顶板的石膏已经凝结稳固了！再守住最后一回合就能保住泉脉！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 35, x: 13, y: 17, facing: 1, aiRole: 'vanguard', trainerTag: '督战冥犬·黑鲁加' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'cynthia',
                side: 'left',
                text: '西山道第二梯队爆破兵正在架梯——守住石阶上口，利用高差压制他们！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 34, x: 12, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '攻坚重钢·金属怪' },
              { speciesId: 'houndoom', level: 35, x: 13, y: 17, facing: 1, aiRole: 'vanguard', trainerTag: '攻坚冥火·黑鲁加' },
              { speciesId: 'crobat', level: 34, x: 24, y: 31, facing: 0, aiRole: 'vanguard', trainerTag: '绕侧毒翼·叉字蝠' },
            ],
          },
          {
            turn: 11,
            dialogue: [
              {
                charId: 'cynthia',
                side: 'left',
                text: '联盟巡防骑已在山脚吹响号角，再顶住最后三轮攻势！',
              },
            ],
            spawns: [
              { speciesId: 'sneasel', level: 35, x: 24, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '决死暗刃·狃拉' },
              { speciesId: 'graveler', level: 34, x: 12, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '决死爆破·隆隆石' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（蹲在沙锋面前看了看它塞在你包侧的那枚裂玻璃铜罗盘，眼神柔和下来）……连迷幻洞窟老测量员遗落的罗盘都替它收着。难怪山梨老师说你们这支队伍不一样。',
          },
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '我去评议会强调内环医疗船南下救灾。你们请立刻往西去【水脉铁港】与【钢铁岛】——冥王正在那座磁铁矿岛上锻造束缚时空双神的仿制锁链环，亚玄一个人在岛底下撑不了多久！',
          },
        ],
        units: [
          {
            actorKey: 'ally_cynthia',
            isTrainer: true,
            trainerId: 'cynthia',
            speciesId: 'garchomp',
            level: 36,
            x: 27,
            y: 18,
            facing: 3,
            team: 'ally',
          },
          { speciesId: 'garchomp', nickname: '竹兰的烈咬陆鲨', level: 36, x: 25, y: 17, facing: 3, team: 'ally', trainerTag: '神奥龙骑' },
          // 10 Demolition Corps units + 4 spawns = 14-unit sunken shrine defense!
          { speciesId: 'graveler', level: 34, x: 19, y: 21, facing: 1, aiRole: 'vanguard', trainerTag: '负药重甲·隆隆石' },
          { speciesId: 'graveler', level: 34, x: 19, y: 24, facing: 1, aiRole: 'vanguard', trainerTag: '负药重甲·隆隆石' },
          { speciesId: 'metang', level: 34, x: 17, y: 19, facing: 1, aiRole: 'vanguard', trainerTag: '开山钢卫·金属怪' },
          { speciesId: 'toxicroak', level: 34, x: 18, y: 27, facing: 1, aiRole: 'vanguard', trainerTag: '南坡毒武·毒骷蛙' },
          { speciesId: 'skuntank', level: 34, x: 16, y: 16, facing: 1, aiRole: 'vanguard', trainerTag: '北坡重毒·臭鼬坦克' },
          { speciesId: 'crobat', level: 34, x: 15, y: 25, facing: 1, aiRole: 'vanguard', trainerTag: '爆破飞哨·叉字蝠' },
          { speciesId: 'alakazam', level: 35, x: 14, y: 19, facing: 1, aiRole: 'guard', trainerTag: '测算念师·胡地' },
          { speciesId: 'electivire', level: 35, x: 14, y: 26, facing: 1, aiRole: 'guard', trainerTag: '起爆电炮·电击魔兽' },
          { speciesId: 'magmortar', level: 35, x: 13, y: 22, facing: 1, aiRole: 'boss', isBoss: true, trainerTag: '攻城炎炮·鸭嘴炎兽' },
          {
            actorKey: 'celestic_sapper_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '银河爆破队长',
            speciesId: 'magmortar',
            level: 36,
            x: 11,
            y: 22,
            facing: 1,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 4 },
          { itemId: 'pp_max_elixir', min: 1, max: 2 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(52, 42, 'grass', 2, 'tree_pine', '神和古镇 · 创世壁画窟');
      m.forest(0, 0, 51, 41, 'tree_pine', 'tree_oak');

      // High Rim Town (`height=2`) surrounding Sunken Ancient Fresco Pit (`x:22..32, y:16..28, height=1`)!
      m.rect(3, 7, 49, 35, 'grass', 2);
      m.rect(2, 21, 50, 23, 'road', 2);
      m.rect(22, 16, 32, 28, 'ruin', 1); // Sunken Shrine Pit (`height=1`)
      m.rect(21, 21, 21, 23, 'stairs', 1);
      m.rect(33, 21, 33, 23, 'stairs', 1);
      m.rect(26, 29, 28, 29, 'stairs', 1);

      m.building(26, 19, 3, 2, 'cave_entrance');
      m.building(37, 13, 4, 3, 'ruin_shrine');
      m.building(40, 25, 5, 4, 'pokecenter');
      m.prop(24, 18, 'statue_dragon');
      m.prop(30, 18, 'statue_dragon');

      return m.finalize(BOOK3_MAPS[4], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 18: 水脉铁港 · 钢铁岛磁暴坑 (56×46, 煤烟火星)
  // ==========================================================================
  {
    id: 'map18_canalave_iron',
    order: 18,
    bookTitle: '卷三 · 雾泽铁港与三湖暗流篇',
    name: '水脉铁港 · 钢铁岛磁暴坑',
    subtitle: '第20幕：磁矿井底被扣上算力枷锁的古代罗盘金属怪算出一笔净亏损买卖，却默默横身挡在了阿憨前头。',
    weather: 'ash_embers',
    width: 56,
    height: 46,
    defaultSpawn: { x: 52, y: 22, facing: 3 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第二十幕序 · 水脉古书库与磁矿岛',
        text: '西海岸水脉市图书馆外停满了避难船，西侧海峡对岸的钢铁岛深坑正冒出刺目的蓝紫色磁暴火花——冥王正强驱挖出的古代罗盘核心「金属怪」替红锁链计算时空坐标。',
      },
      {
        charId: 'riley',
        side: 'left',
        text: '我是长期在钢铁岛修行的【亚玄】。我同苍牙一样能听见波导——井底那只金属怪的铁壳被铆死了限制器，每次过载运算都在烧毁它的磁芯。跨过港桥下矿井帮我敲碎它的枷锁吧！',
      },
    ],
    portals: [
      {
        x: 54,
        y: 22,
        toMapId: 'map17_celestic_ruins',
        toX: 4,
        toY: 22,
        toFacing: 1,
        label: '东返 ► 神和古镇',
      },
    ],
    chests: [
      {
        id: 'c18_canalave_library_vault',
        x: 45,
        y: 9,
        label: '水脉古书库秘藏',
        items: [
          { itemId: 'kings_metal', count: 3 },
          { itemId: 'pp_max_elixir', count: 2 },
        ],
      },
      {
        id: 'c18_iron_island_core',
        x: 8,
        y: 39,
        label: '钢铁岛磁脉晶簇箱',
        items: [
          { itemId: 'magnet_core', count: 1 },
          { itemId: 'full_restore', count: 3 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm18_canalave_joy',
        charId: 'nurse',
        nameTag: '水脉港医护所 [休整]',
        x: 43,
        y: 26,
        facing: 0,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '西岛磁矿坑里全是【钢系】与【电系】重装部队——毒系完全无效、一般与飞行系也占不到便宜，务必派火系、格斗系与地面系主力冲阵！',
          },
        ],
      },
      {
        id: 'm18_canalave_craft',
        charId: 'blacksmith',
        nameTag: '水脉造船铁匠 [军械合成]',
        x: 48,
        y: 26,
        facing: 0,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '用王者金属碎片在我这儿能锻出最顶级的护具与进化道具，下井前检查好装备！',
          },
        ],
      },
      {
        id: 'm18_camp_cangya',
        charId: 'riley',
        speciesId: 'lucario',
        nameTag: '港桥听脉·苍牙 [支队夜话]',
        x: 40,
        y: 27,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'riley',
            speakerName: '苍牙 (路卡利欧)',
            pokemonDexPortrait: 448,
            side: 'left',
            text: '小星和雷牙已率东线警戒组折返立志湖与切锋雪道盯防镇星、岁星；西海这座磁矿岛就由我们破枷支队与亚玄老师一鼓作气拿下来。井底那只金属怪的波导很干净，它一直在故意算错小数点拖延红锁链的锻造进度。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc20_iron_island_riley',
        chapterLabel: '第二十幕 · 钢铁岛磁矿破枷战',
        name: '亏损的掩护计算',
        subtitle: '【西海支队·重钢攻坚】东线支队回防三湖，西海破枷支队协同波导剑士「亚玄」攻入双层导电磁矿井，解救「铁心·金属怪」！',
        recLevel: 37,
        bgm: 'boss',
        triggerX: 28,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 7, maxX: 33, minY: 12, maxY: 36 },
        heroBattlePos: { x: 30, y: 22, facing: 3 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '磁暴深坑上下铁轨分隔：主阵同亚玄于东升降梯正面顶住钢铁密集方阵，北翼循北矿道侧击！',
        splitGroups: [
          {
            label: '北矿轨破甲侧翼',
            x: 28,
            y: 14,
            facing: 3,
            companionIds: ['tiequan_machop', 'duanfeng', 'shafeng_gible'],
            preferArchetypes: ['striker', 'flier', 'tank'],
            shareRatio: 0.45,
          },
        ],
        detachment: {
          squadName: '西海破枷攻坚支队',
          missionType: '进攻攻坚',
          parallelFrontNote: '他线：浮风、阿土、小星与雷牙已东返立志湖与切锋雪道布设警戒哨',
          assignedCompanionIds: [
            'cangya_riolu',
            'tiequan_machop',
            'grass_ahan',
            'shafeng_gible',
            'duanfeng',
            'starter_partner',
          ],
        },
        objective: {
          kind: 'rout',
          title: '与亚玄合兵攻破双层磁矿炉台，全歼冥王重钢实验军团',
          failHint: '敌方巨金怪与金属怪物防极高且免疫中毒，善用火系特攻与格斗/地面强攻！',
        },
        badgeReward: { id: 'mine', name: '矿山战章' },
        joinRewards: [
          {
            speciesId: 'metang',
            nickname: '铁心·金属怪',
            companionId: 'tiexin_metang',
            bio: '钢铁岛太古观测站遗留的磁罗盘核心，曾被冥王铆上限制器强算枪之柱坐标。习惯按损益比说话，却在阿憨替它挨了一记电磁炮后把「掩护低防同伴」写入了第一优先级。',
            level: 37,
            reason: '卸下过载枷锁的【铁心·金属怪】（钢超重装壁垒·特性【恒净之躯】）校准罗盘磁针指向你，平稳浮空入列！',
          },
        ],
        introDialogue: [
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'iron_charon',
            text: '（拿着扳手猛敲炉台中央被铁箍锁住的金属怪外壳）再算最后一组枪之柱引力参数！磁芯烧裂了大不了拆废铁——花苑风车那群小鬼怎么追到海外岛上来了？！',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（一眼瞧见炉台旁那只外壳烧得通红的金属怪）主将，那铁疙瘩背上的铆钉跟202山谷大岩蛇脖子上的铁箍是一个模子打出来的，再烧下去里头芯子就化了！',
          },
          {
            charId: 'riley',
            side: 'left',
            focusActor: 'ally_riley',
            text: '苍牙，你已经长成独当一面的波导战士了啊！我和路卡利欧走北铁轨切开前排金属怪，你们分火系与地面主力压上西侧炉台：',
            choices: [
              {
                label: '格斗、地面与火系精锐集中突破中路导电桥，速救炉台受困金属怪【强攻斗志+1】',
                flagId: 'b3_c20_furnace_rescue_rush',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'riley',
                    speakerName: '苍牙 (路卡利欧)',
                    pokemonDexPortrait: 448,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '听见它的波导在发烫了——铁拳大哥，我们两双拳头一起上！',
                  },
                ],
              },
              {
                label: '先清剿南北矿轨两侧的电击魔兽与念师，稳固防线再合围炉心【全军铁壁+1】',
                flagId: 'b3_c20_rail_clear_first',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'riley',
                    side: 'left',
                    focusActor: 'ally_riley',
                    text: '稳妥！重钢军团移动慢，断掉他们的远程电炮就能瓮中捉鳖！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            storyShock: {
              allBosses: true,
              hpDropPercent: 22,
              defStageDrop: 2,
              banner: '【剧情反噬 · 铁心崩断磁力枷锁】',
              detail: '阿憨与铁心崩开过载限制器，磁暴电流倒灌冥王与重钢巨金怪（HP受创且防御-2阶，开启处决窗口）！',
            },
            dialogue: [
              {
                charId: 'charon',
                side: 'right',
                focusActor: 'iron_charon',
                text: '休想碰我的算力核心！电击魔兽朝那只凑过来的大牙狸开火！',
              },
              {
                charId: 'elder',
                speakerName: '铁心 (受困金属怪)',
                pokemonDexPortrait: 375,
                side: 'left',
                focusActor: 'hero_trainer',
                emote: { actor: 'hero_trainer', mark: '!' },
                text: '（阿憨拿扁尾巴硬垫在铁箍铆钉下借力崩开了锁扣，自己后背被电弧燎焦一片；金属怪红眼闪烁两下，突然横移半步用厚钢壳挡住了第二道电光）……',
              },
              {
                charId: 'elder',
                speakerName: '铁心 (金属怪)',
                pokemonDexPortrait: 375,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '观测记录：物防14之大牙狸替物防42之本机承受电击，战术损益比为负3.0，属严重亏损行为。……逻辑校验失败。本机现接管其前方一格掩护任务。',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 36, x: 10, y: 15, facing: 1, aiRole: 'vanguard', trainerTag: '深井钢卫·金属怪' },
              { speciesId: 'electabuzz', level: 36, x: 17, y: 33, facing: 1, aiRole: 'guard', trainerTag: '深井电卫·电击兽' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'riley',
                side: 'left',
                text: '深井升降台又运上来一队重钢守卫——格斗与火系招式准备破甲！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 36, x: 10, y: 15, facing: 1, aiRole: 'vanguard', trainerTag: '深井重钢·金属怪' },
              { speciesId: 'electabuzz', level: 36, x: 17, y: 33, facing: 0, aiRole: 'vanguard', trainerTag: '深井雷卫·电击兽' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '疯了，连没感情的古代磁铁疙瘩都倒戈帮着一只河狸！不跟你们耗了——听见东边天际那声闷雷没有？！',
          },
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '东天闷雷 · 立志湖浩劫',
            text: '话音未落，远隔百里的东方地平线传来一声沉闷如地裂的巨响，水脉港湾的海水剧烈摇晃——镇星在东境【立志湖】引爆了浓缩银河炸弹！',
          },
          {
            charId: 'riley',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '立志湖出大事了！！水脉港守备队托我将这枚【矿山战章】转交你们——快用大地图【飞翔】或东返湿原大泽东口，火速驰援【立志湖】与北方【切锋雪原】！',
          },
        ],
        units: [
          {
            actorKey: 'ally_riley',
            isTrainer: true,
            trainerId: 'riley',
            speciesId: 'lucario',
            level: 37,
            x: 28,
            y: 19,
            facing: 3,
            team: 'ally',
          },
          { speciesId: 'lucario', nickname: '亚玄的路卡利欧', level: 37, x: 26, y: 18, facing: 3, team: 'ally', trainerTag: '钢铁波导' },
          // Heavy Steel/Electric Corps (11 initial + 2 spawns = 13-unit Iron Island furnace battle!)
          { speciesId: 'metang', level: 36, x: 23, y: 21, facing: 1, aiRole: 'vanguard', trainerTag: '磁轨钢卫·金属怪' },
          { speciesId: 'metang', level: 36, x: 23, y: 25, facing: 1, aiRole: 'vanguard', trainerTag: '磁轨钢卫·金属怪' },
          { speciesId: 'onix', level: 36, x: 21, y: 17, facing: 1, aiRole: 'vanguard', trainerTag: '矿道巨岩·大岩蛇' },
          { speciesId: 'graveler', level: 36, x: 21, y: 29, facing: 1, aiRole: 'vanguard', trainerTag: '矿道重甲·隆隆石' },
          { speciesId: 'skuntank', level: 36, x: 18, y: 23, facing: 1, aiRole: 'vanguard', trainerTag: '护炉毒盾·臭鼬坦克' },
          { speciesId: 'crobat', level: 36, x: 19, y: 15, facing: 1, aiRole: 'vanguard', trainerTag: '矿顶猎蝠·叉字蝠' },
          { speciesId: 'electivire', level: 37, x: 15, y: 18, facing: 1, aiRole: 'guard', trainerTag: '高压雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 37, x: 15, y: 28, facing: 1, aiRole: 'guard', trainerTag: '熔炉火炮·鸭嘴炎兽' },
          { speciesId: 'alakazam', level: 37, x: 13, y: 21, facing: 1, aiRole: 'guard', trainerTag: '算力念师·胡地' },
          { speciesId: 'metagross', level: 38, x: 12, y: 24, facing: 1, aiRole: 'boss', isBoss: true, trainerTag: '重钢巨兽·巨金怪' },
          {
            actorKey: 'iron_charon',
            isTrainer: true,
            trainerId: 'charon',
            speciesId: 'metagross',
            level: 38,
            x: 10,
            y: 23,
            facing: 1,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'kings_metal', min: 3, max: 4 },
          { itemId: 'full_restore', min: 3, max: 4 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 46, 'mine_floor', 1, 'rock_peak', '水脉铁港 · 钢铁岛磁暴坑');

      // East Canalave Harbor Town (`x:38..53`) + Strait Iron Bridge (`x:34..37`) + West Iron Island Mine (`x:5..33`)
      m.rect(38, 6, 53, 38, 'town_floor', 1);
      m.rect(34, 4, 37, 42, 'water', 0);
      m.rect(34, 21, 37, 24, 'bridge', 1);
      m.rect(30, 21, 53, 23, 'road', 1);

      m.building(43, 5, 6, 4, 'prof_lab'); // Canalave Library
      m.building(41, 21, 5, 4, 'pokecenter');
      m.building(47, 22, 5, 3, 'pokemart');

      // Iron Island Magnetic Shaft (`x:6..33, y:8..41`) + Elevated Furnace Core (`x:8..16, y:18..29, height=2`)
      m.rect(6, 8, 33, 41, 'mine_floor', 1);
      m.rect(18, 20, 26, 26, 'electric_tile', 1);
      m.rect(8, 17, 16, 29, 'galactic_floor', 2);
      m.rect(17, 21, 17, 24, 'stairs', 1);
      m.rect(10, 31, 15, 34, 'lava', 0);

      return m.finalize(BOOK3_MAPS[5], openedChests, solved);
    },
  },
];
