import { createMapCanvas, SinnohMapDef } from '../sinnohMapBuilder';

// ============================================================================
// 卷二 · 百代迷林与幽馆篇（第 7–12 境 · 第 8–14 幕，Lv.18 – Lv.27）
// 每关独有战术地形与任务：河湾断电斩首 → 密林声呐夜守 → 洋馆镜面传送捉鬼 → 百代巷战夺旗 → 高架孤桥突围 → 沙窟护罗盘救龙 → 山腰雪隘阻击
// ============================================================================
export const BOOK2_MAPS: SinnohMapDef[] = [
  // ==========================================================================
  // MAP 7: 花苑花海 · 河谷风车发电所 (54×44, 落英花瓣)
  // ==========================================================================
  {
    id: 'map7_floaroma_windworks',
    order: 7,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '花苑花海 · 河谷风车发电所',
    subtitle: '第8幕：冥王在风车水坝加装抽电闸致使河床改道；咬断三根征粮船缆绳的泳圈鼬正蹲在芦苇水门边磨牙。',
    weather: 'petal_wind',
    width: 54,
    height: 44,
    defaultSpawn: { x: 26, y: 40, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '卷二 · 花苑河谷的逆流水纹',
        text: '出了黑金北山煤谷，迎面是花苑镇漫山遍野耐寒的金盏与粉樱。然而东侧河谷发电所的大风车却被银河首席科学家「冥王」锁死了泄洪叶轮，河水倒灌淹没了半片花田。',
      },
      {
        charId: 'riley',
        speakerName: '断风·飞天螳螂',
        pokemonDexPortrait: 123,
        side: 'left',
        text: '（蹲在水渠边掬了一捧河水闻了闻）水里有变压器漏出来的焦油味。东桥头水草底下藏着个橙色的小水獭，嘴角还挂着麻绳毛刺——怕是刚咬断过银河团的驳船缆绳。',
      },
    ],
    portals: [
      {
        x: 26,
        y: 42,
        toMapId: 'map6_oreburgh_citadel',
        toX: 14,
        toY: 4,
        toFacing: 2,
        label: '南返 ► 黑金炭都 · 三层城塞',
      },
      {
        x: 26,
        y: 2,
        toMapId: 'map8_eterna_forest',
        toX: 26,
        toY: 42,
        toFacing: 0,
        label: '北入古林 ► 百代古森林 · 苔影迷宫',
      },
    ],
    chests: [
      {
        id: 'c7_floaroma_meadow_honey',
        x: 8,
        y: 12,
        label: '花苑北坡花农蜜匣',
        items: [
          { itemId: 'super_potion', count: 3 },
          { itemId: 'berry_leppa', count: 3 },
        ],
      },
      {
        id: 'c7_windworks_capacitor',
        x: 47,
        y: 10,
        label: '风车机房备用电容箱',
        items: [
          { itemId: 'thunder_stone', count: 1 },
          { itemId: 'magnet_core', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm7_floaroma_healer',
        charId: 'nurse',
        nameTag: '花农医护站 [花蜜休整]',
        x: 16,
        y: 33,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '冥王以前是联盟科学院被撤掉经费的老研究员，脾气又酸又贪功。他在风车坪铺了导电地板，前排臭鼬坦克没完没了放毒堵桥，必须派水路或高机动奇兵直接【斩首】他的控制台！',
          },
        ],
      },
      {
        id: 'm7_old_raftsman',
        charId: 'elder',
        nameTag: '独臂老放排人 [浮风往事]',
        x: 12,
        y: 32,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '水闸边那只泳圈鼬叫【浮风】，跟老汉在花苑河放了四年木排。上礼拜银河团征了老汉的排船拉蜂蜜和药材，我胳膊被缆绳绞伤了，那小家伙夜里自己潜下冰水，硬生生咬断三指粗的浸油麻绳把船沉在浅滩里。',
          },
        ],
      },
      {
        id: 'm7_camp_cangya',
        charId: 'riley',
        speciesId: 'riolu',
        nameTag: '花田边·苍牙 [夜话]',
        x: 20,
        y: 35,
        facing: 0,
        role: 'talk',
        dialogue: [
          {
            charId: 'riley',
            speakerName: '苍牙 (利欧路)',
            pokemonDexPortrait: 447,
            side: 'left',
            text: '（伸爪接住一片飘下来的粉花瓣，翻来覆去闻了半天）……在铁筒里十年只闻见过铁锈味。阿憨哥说这叫花瓣，不能当干粮吃，可闻着胸口挺轻快的。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc8_windworks_charon',
        chapterLabel: '第八幕 · 河湾斩首突袭',
        name: '顺风排与断电阀',
        subtitle: '【斩首战 · 击破冥王即胜】风车外坪重毒盾阵层层堵截且后方涡轮不断增援！借河湾水路或花田深草迂回，直接击破东台「冥王」！',
        recLevel: 18,
        bgm: 'boss',
        triggerX: 25,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 19, maxX: 48, minY: 11, maxY: 31 },
        heroBattlePos: { x: 22, y: 23, facing: 1 },
        enemyTactic: 'ambush_surge',
        splitKind: 'terrain_divide',
        splitBrief: '风车引水渠将战场一分为二：主阵由西岸陆桥突进，奇袭翼自上游渡渠至河东北坡花甸侧击！',
        splitGroups: [
          {
            label: '河东北坡渡水奇袭翼',
            x: 35,
            y: 13,
            facing: 2,
            companionIds: ['grass_atu', 'grass_ahan', 'cangya_riolu'],
            preferArchetypes: ['flier', 'striker'],
            shareRatio: 0.42,
          },
        ],
        objective: {
          kind: 'assassinate',
          title: '越过风车水渠封锁，直接击破东侧导电高台上的「冥王」',
          failHint: '敌方机房每数回合涌出巡逻电兵，正面纠缠过久易陷苦战，宜水陆两翼直取冥王！',
          targetBossKey: 'windworks_charon',
        },
        joinRewards: [
          {
            speciesId: 'buizel',
            nickname: '浮风·泳圈鼬',
            companionId: 'fufeng_buizel',
            bio: '花苑河老放排人的搭档，嘴角留着咬断浸油大缆磨出的白痕。对救世大义毫无兴趣，只因冥王锁死水坝毁了老放排人教它认的河道水纹，便顺水跟来拆闸。',
            level: 18,
            reason: '把风车泄洪闸扳回原位的【浮风·泳圈鼬】（水陆两栖刺客·秘传【冲浪】）甩干尾巴水珠，跳进了你的先锋队列！',
          },
        ],
        introDialogue: [
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'windworks_charon',
            text: '（蹲在蓄电箱旁拿螺丝刀敲了敲读数表，头也不抬）咔呵呵……山梨那老顽固当年在评议会批我「滥用活体电流」，也不看看如今这座风车一夜攒下的高纯度电能，抵得上他写十年进化论文！',
          },
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'windworks_charon',
            text: '桥口两尊臭鼬坦克把毒雾封紧些，等这最后两箱电容充满，我就坐气垫船回百代大楼领头功——谁放一只野水獭咬坏电缆，扣光这个月配给票！',
          },
          {
            charId: 'wake',
            speakerName: '浮风 (泳圈鼬)',
            pokemonDexPortrait: 418,
            side: 'left',
            focusActor: 'ally_fufeng',
            emote: { actor: 'ally_fufeng', mark: '怒' },
            text: '（从南河湾芦苇根探出半个脑袋，吐掉嘴里嚼断的铜皮线头）老头子教我认了四年的顺水溜，全叫这破铁闸憋成死水臭沟了！岸上拿旗子的，你们替我吸住桥头那两只臭鼬，我顺水沟摸过去咬他裤腿！',
          },
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '这小水獭懂行。敌军标记了红金【斩】字的就是那贪功老头，只要把他打趴下，外头那些拿配给票干活的卫兵自己就散了：',
            choices: [
              {
                label: '前卫佯攻中桥吸引臭鼬坦克，飞兵与水路从南北河湾绕后斩首冥王【全军攻势+1】',
                flagId: 'b2_c8_river_pincer',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'wake',
                    speakerName: '浮风 (泳圈鼬)',
                    pokemonDexPortrait: 418,
                    side: 'left',
                    focusActor: 'ally_fufeng',
                    text: '痛快！水里归我，天上归那只焦翅膀小雀，看谁先摸到电箱！',
                  },
                ],
              },
              {
                label: '在西岸桥头布雷稳住防线，诱出敌军电击前锋逐层推进【游击雷火补给】',
                flagId: 'b2_c8_bridge_mine_lure',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '风车坪导电板滑得很，先把臭鼬引过木桥炸裂护甲再稳稳推过去！',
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
                charId: 'charon',
                side: 'right',
                focusActor: 'windworks_charon',
                text: '怎么水沟里真钻出东西来了？！机房备用电击兽与勒克猫快出闸护住我的电容车！',
              },
            ],
            spawns: [
              { speciesId: 'luxio', level: 17, x: 44, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '机房电卫·勒克猫' },
              { speciesId: 'luxio', level: 17, x: 44, y: 27, facing: 3, aiRole: 'vanguard', trainerTag: '机房电卫·勒克猫' },
              { speciesId: 'golbat', level: 17, x: 35, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '风车猎蝠·大嘴蝠' },
            ],
          },
          {
            turn: 6,
            dialogue: [
              {
                charId: 'wake',
                speakerName: '浮风 (泳圈鼬)',
                pokemonDexPortrait: 418,
                side: 'left',
                focusActor: 'ally_fufeng',
                text: '那老头已经在收拾图纸准备溜了——别管外围小卒，集中远程招式往【斩】字格上砸！',
              },
            ],
            spawns: [
              { speciesId: 'electabuzz', level: 18, x: 46, y: 21, facing: 3, aiRole: 'guard', trainerTag: '蓄电重卫·电击兽' },
            ],
          },
          {
            turn: 9,
            dialogue: [
              {
                charId: 'charon',
                side: 'right',
                focusActor: 'windworks_charon',
                text: '外闸门警卫队快回来护驾！绝不能叫他们贴近电容主机一步！',
              },
            ],
            spawns: [
              { speciesId: 'luxio', level: 18, x: 44, y: 15, facing: 3, aiRole: 'guard', trainerTag: '贴身电卫·勒克猫' },
              { speciesId: 'graveler', level: 18, x: 44, y: 27, facing: 3, aiRole: 'guard', trainerTag: '贴身岩卫·隆隆石' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '哎哟我的老腰……别砸那台记录仪！电容箱我不要了还不行吗！岁星大人在北边【百代军政署】等着收电呢，你们等着吃她的毒雾吧！',
          },
          {
            charId: 'wake',
            speakerName: '浮风 (泳圈鼬)',
            pokemonDexPortrait: 418,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（一爪子拍落水坝闸杆，听着河水重新哗啦啦顺回老河道，满意地抖了抖胡须）水声顺耳多了。老放排人胳膊没好利索出不了船，北边湿原和百代河汊多，我替你们趟水路吧。',
          },
        ],
        units: [
          {
            actorKey: 'ally_fufeng',
            speciesId: 'buizel',
            nickname: '浮风·泳圈鼬',
            companionId: 'fufeng_buizel',
            level: 18,
            x: 27,
            y: 27,
            facing: 1,
            team: 'ally',
            trainerTag: '放排尖兵',
          },
          // 11 initial enemies + 4 turbine reinforcements = 15-unit Valley Windworks raid!
          { speciesId: 'skuntank', level: 18, x: 30, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '封桥重毒·臭鼬坦克' },
          { speciesId: 'stunky', level: 17, x: 30, y: 23, facing: 3, aiRole: 'vanguard', trainerTag: '桥南毒卫·臭鼬噗' },
          { speciesId: 'graveler', level: 17, x: 33, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '坝口重甲·隆隆石' },
          { speciesId: 'luxio', level: 17, x: 35, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '巡坝电犬·勒克猫' },
          { speciesId: 'croagunk', level: 17, x: 35, y: 25, facing: 3, aiRole: 'vanguard', trainerTag: '护闸毒刃·不良蛙' },
          { speciesId: 'golbat', level: 17, x: 32, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '河湾飞哨·大嘴蝠' },
          { speciesId: 'kadabra', level: 18, x: 39, y: 18, facing: 3, aiRole: 'guard', trainerTag: '测算念师·勇基拉' },
          { speciesId: 'roselia', level: 18, x: 39, y: 25, facing: 3, aiRole: 'guard', trainerTag: '花田毒炮·毒蔷薇' },
          { speciesId: 'magmar', level: 18, x: 42, y: 23, facing: 3, aiRole: 'guard', trainerTag: '烘干火炮·鸭嘴火兽' },
          { speciesId: 'electabuzz', level: 19, x: 43, y: 20, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '冥王护卫·电击兽' },
          {
            actorKey: 'windworks_charon',
            isTrainer: true,
            trainerId: 'charon',
            speciesId: 'electabuzz',
            level: 19,
            x: 45,
            y: 21,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 4 },
          { itemId: 'shard_yellow', min: 3, max: 5 },
          { itemId: 'pp_ether', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(54, 44, 'grass', 1, 'tree_maple_red', '花苑花海 · 河谷风车发电所');
      m.forest(0, 0, 53, 43, 'tree_maple_red', 'tree_maple_gold');

      // Western Floaroma Flower Meadow (`x:4..27`) + Winding North-South River (`x:28..30`) + Eastern Windworks (`x:31..50`)
      m.rect(4, 6, 50, 39, 'grass', 1);
      m.meanderV(4, 40, 29, 1, 20, 1, 'water', 0);
      m.rect(27, 20, 31, 23, 'bridge', 1); // Central Sluice Bridge

      // Floaroma Town & Flowerbeds
      m.rect(10, 31, 24, 36, 'town_floor', 1);
      m.rect(24, 2, 27, 41, 'road', 1);
      m.rect(18, 20, 33, 23, 'road', 1);
      m.building(10, 26, 4, 3, 'house_pink');
      m.building(17, 26, 5, 4, 'pokecenter');
      for (let fx = 6; fx <= 21; fx += 3) {
        m.prop(fx, 14, 'flowerbed');
        m.prop(fx, 18, 'flowerbed');
      }
      m.rect(6, 15, 22, 17, 'tall_grass', 1);

      // Valley Windworks Voltage Deck (`x:36..49, y:14..28`)
      m.rect(36, 14, 49, 28, 'galactic_floor', 1);
      m.rect(41, 17, 47, 25, 'electric_tile', 2);
      m.rect(40, 20, 40, 22, 'stairs', 1);
      m.building(44, 7, 4, 3, 'lighthouse');
      m.prop(37, 15, 'street_lamp');
      m.prop(37, 27, 'street_lamp');

      return m.finalize(BOOK2_MAPS[0], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 8: 百代古森林 · 苔影迷宫 (56×46, 树影微光)
  // ==========================================================================
  {
    id: 'map8_eterna_forest',
    order: 8,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '百代古森林 · 苔影迷宫',
    subtitle: '第9幕：树冠遮蔽天光的古杉迷林里，圆法师阿鸣靠枯枝突然不响的方位听出了三路夜袭毒兵。',
    weather: 'forest_dapple',
    width: 56,
    height: 46,
    defaultSpawn: { x: 26, y: 42, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第九幕序 · 罩黑布笼子的听响虫',
        text: '百代森林古木参天，正午也只有碎金般的光斑落进厚苔。银河岁星部为了搜捕藏在林中的百代馆主菜种，放出了整营擅长无声滑翔的夜蝠与毒蛙。',
      },
      {
        charId: 'blacksmith',
        speakerName: '阿鸣 (圆法师)',
        pokemonDexPortrait: 401,
        side: 'left',
        text: '（走到半明半暗的树荫里反而没那么缩脖子了，触角微微张开）……以前在祝庆老爷家黑布笼子里关久了，看不见亮光俺倒安心。前头三十步苔藓底下有药草味，还有人拿剪刀修树枝的轻响。',
      },
    ],
    portals: [
      {
        x: 26,
        y: 44,
        toMapId: 'map7_floaroma_windworks',
        toX: 26,
        toY: 4,
        toFacing: 2,
        label: '南返 ► 花苑花海 · 风车所',
      },
      {
        x: 8,
        y: 6,
        toMapId: 'map9_old_chateau',
        toX: 25,
        toY: 38,
        toFacing: 0,
        label: '北西幽径 ► 森之洋馆 · 残烛回廊',
      },
      {
        x: 53,
        y: 22,
        toMapId: 'map10_eterna_bastion',
        toX: 3,
        toY: 23,
        toFacing: 1,
        label: '东出林口 ► 百代古都 · 银河军政署',
      },
    ],
    chests: [
      {
        id: 'c8_eterna_moss_rock',
        x: 45,
        y: 37,
        label: '青苔巨岩秘匣（需居合斩）',
        items: [
          { itemId: 'leaf_stone', count: 1 },
          { itemId: 'miracle_seed', count: 1 },
        ],
      },
      {
        id: 'c8_chateau_gate_cache',
        x: 13,
        y: 10,
        label: '洋馆篱外旧银匣',
        items: [
          { itemId: 'pp_ether', count: 3 },
          { itemId: 'super_potion', count: 3 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm8_cheryl_healer',
        charId: 'nurse',
        nameTag: '护林药师芽米 [草药休整]',
        x: 25,
        y: 38,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '菜种馆主为了掩护林中野生含羞苞迁徙，被银河夜袭营围在中央古泉空地了！林道四通八达，开战后北、东、南三个林口都会钻出伏兵，务必把防线收拢在灵泉周围！',
          },
        ],
      },
      {
        id: 'm8_camp_duanfeng',
        charId: 'riley',
        speciesId: 'scyther',
        nameTag: '树荫下·断风 [夜话]',
        x: 30,
        y: 38,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            text: '（正拿那块要回来的桐油磨刀石慢条斯理蹭着右镰刀刃）西北角小树后头有栋荒了三十年的老洋馆，里头倒没银河兵，就是总有股老蜡油味。打完林子里的仗有空可以去瞧瞧，备齐恶系或幽灵招式再去。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc9_eterna_forest_gardenia',
        chapterLabel: '第九幕 · 密林声呐夜守',
        name: '不响的枯枝',
        subtitle: '【多向夜守13回合】岁星麾下夜袭营从三路暗林轮番渗透！依靠阿鸣的听风预警与中央灵泉，与百代守将「菜种」并肩死守幼苗营地 13 回合！',
        recLevel: 20,
        bgm: 'battle',
        triggerX: 28,
        triggerY: 26,
        triggerRadius: 2,
        arena: { minX: 15, maxX: 43, minY: 12, maxY: 32 },
        heroBattlePos: { x: 28, y: 24, facing: 0 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '参天古木将密林隔为三处林间空地：主阵守中央苗圃，东西两哨分扼林径阻敌三路渗透！',
        splitGroups: [
          {
            label: '西苔林护卫哨',
            x: 18,
            y: 27,
            facing: 0,
            companionIds: ['grass_ahan', 'tiequan_machop'],
            preferArchetypes: ['tank', 'striker'],
            shareRatio: 0.3,
          },
          {
            label: '东古道游击哨',
            x: 41,
            y: 26,
            facing: 0,
            companionIds: ['duanfeng', 'grass_atu'],
            preferArchetypes: ['flier', 'striker'],
            shareRatio: 0.3,
          },
        ],
        objective: {
          kind: 'defend_turns',
          title: '与菜种并肩守住中央古泉苗圃 13 回合',
          failHint: '任何敌军踏入中央蓝色古泉苗圃防线，或菜种倒下即告失守！',
          targetTurn: 13,
          defendZone: { minX: 26, maxX: 30, minY: 22, maxY: 25 },
        },
        prelaidMines: [
          { x: 28, y: 18, team: 'player' },
          { x: 34, y: 23, team: 'player' },
        ],
        introDialogue: [
          {
            charId: 'gardenia',
            side: 'left',
            focusActor: 'ally_gardenia',
            text: '（蹲在古泉边拿麻布包好最后一株冻伤的樱花宝根须，抬头压低声音）别踩北边那片白三叶草，底下全是刚挪过来的幼苗。银河团今天换了不挂铃铛的猎蝠营，连我的罗丝雷朵都摸不准他们从哪条树道摸过来。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (圆法师)',
            pokemonDexPortrait: 401,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '（把裂了一道缝的右触角贴在潮湿的树根上，小声开口）北道和西道刚才虫子突然不叫了……是贴地爬的毒骷蛙和臭鼬，西边四双脚，北边五双脚；东边树冠顶上还有三只收着翅膀滑过来的蝠群。',
          },
          {
            charId: 'gardenia',
            side: 'left',
            focusActor: 'ally_gardenia',
            text: '……连虫子停叫的步数都数得清？你这只小圆法师耳朵比老巡林员还毒！',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (圆法师)',
            pokemonDexPortrait: 401,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '以前罩在黑笼子里看不见外头，管家端茶还是端扫帚进来，听错一回就要挨弹脑壳……主将，只要守住中间这片泉眼七个回合，幼苗车就能顺南沟退走：',
            choices: [
              {
                label: '在北西东三处林道窄口加埋圆柑雷，收紧内圈依托灵泉轮换防守【游击雷火补给】',
                flagId: 'b2_c9_three_lane_mines',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '林道窄得很，一颗雷就能卡死一串陆地毒蛙！天上的蝠群交给电系和岩石招式！',
                  },
                ],
              },
              {
                label: '重甲贴身护定中央苗圃蓝区，远程法师藏入深草丛借闪避对射【全军铁壁+1】',
                flagId: 'b2_c9_glade_fortress',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'gardenia',
                    side: 'left',
                    focusActor: 'ally_gardenia',
                    text: '深草丛能减免不少伤害，我的罗丝雷朵在东侧替你们压住毒雾先锋！',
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
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '东林口树枝压弯了——第二拨猎蝠与火犬从东南角钻进来了，当心草丛侧后！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 20, x: 41, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '无声夜蝠·叉字蝠' },
              { speciesId: 'houndoom', level: 20, x: 41, y: 27, facing: 3, aiRole: 'vanguard', trainerTag: '焚林火猎·黑鲁加' },
              { speciesId: 'croagunk', level: 19, x: 17, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '南林潜袭·不良蛙' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'grunt_f',
                speakerName: '岁星麾下夜袭长',
                side: 'right',
                focusActor: 'forest_stalker_cap',
                text: '奇了怪了，明明绕了三条死角暗道，怎么每次刚露头就被他们堵个正着？！全队最后强冲一次古泉！',
              },
            ],
            spawns: [
              { speciesId: 'golbat', level: 20, x: 28, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '北林扑击·大嘴蝠' },
              { speciesId: 'skuntank', level: 20, x: 17, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '西林重毒·臭鼬坦克' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'gardenia',
                side: 'left',
                text: '东北与西南暗林又有火把晃动——贴紧古泉石栏轮换休整，稳住阵脚！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 20, x: 41, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '二梯火猎·黑鲁加' },
              { speciesId: 'golbat', level: 20, x: 17, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '二梯夜蝠·大嘴蝠' },
              { speciesId: 'croagunk', level: 19, x: 28, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '北林潜兵·不良蛙' },
            ],
          },
          {
            turn: 11,
            dialogue: [
              {
                charId: 'grunt_f',
                speakerName: '岁星麾下夜袭长',
                side: 'right',
                text: '天快亮了！预备队最后一次三面合围，攻不下古泉就撤回百代本营！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 20, x: 41, y: 27, facing: 3, aiRole: 'vanguard', trainerTag: '拂晓毒翼·叉字蝠' },
              { speciesId: 'skuntank', level: 20, x: 17, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '拂晓毒卫·坦克臭鼬' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'gardenia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '幼苗车全部平安出南林了！夜袭营见摸不透我们的哨位，已经退回东面的【百代银河军政署】。',
          },
          {
            charId: 'gardenia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '不过直接硬攻百代大楼前，若你们有余力，不妨先去林子西北角那座【森之洋馆】看一眼——岁星派了一支搜查队进去找旧贵族留下的地契密道，里头今晚闹得厉害。我在百代西门接应你们！',
          },
        ],
        units: [
          {
            actorKey: 'ally_gardenia',
            isTrainer: true,
            trainerId: 'gardenia',
            isVipRescue: true,
            speciesId: 'roserade',
            level: 20,
            x: 30,
            y: 23,
            facing: 0,
            team: 'ally',
            hpMult: 1.3,
          },
          { speciesId: 'roserade', nickname: '菜种的罗丝雷朵', level: 20, x: 31, y: 22, facing: 1, team: 'ally', trainerTag: '护林花剑' },
          // Multi-directional forest infiltration force (10 initial + 5 spawns = 15 units!)
          { speciesId: 'golbat', level: 19, x: 27, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '北林飞哨·大嘴蝠' },
          { speciesId: 'toxicroak', level: 20, x: 29, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '北林毒爪·毒骷蛙' },
          { speciesId: 'stunky', level: 19, x: 20, y: 21, facing: 1, aiRole: 'vanguard', trainerTag: '西道毒兵·臭鼬噗' },
          { speciesId: 'croagunk', level: 19, x: 21, y: 25, facing: 1, aiRole: 'vanguard', trainerTag: '西道潜兵·不良蛙' },
          { speciesId: 'golbat', level: 19, x: 36, y: 19, facing: 3, aiRole: 'vanguard', trainerTag: '东冠飞蝠·大嘴蝠' },
          { speciesId: 'skuntank', level: 20, x: 37, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '东道重毒·臭鼬坦克' },
          { speciesId: 'houndour', level: 19, x: 24, y: 14, facing: 2, aiRole: 'guard', trainerTag: '焚叶火铳·戴鲁比' },
          { speciesId: 'roselia', level: 19, x: 38, y: 16, facing: 3, aiRole: 'guard', trainerTag: '暗林毒刺·毒蔷薇' },
          { speciesId: 'crobat', level: 21, x: 33, y: 14, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '夜袭王牌·叉字蝠' },
          {
            actorKey: 'forest_stalker_cap',
            isTrainer: true,
            trainerId: 'grunt_f',
            nickname: '岁星夜袭长',
            speciesId: 'crobat',
            level: 21,
            x: 35,
            y: 13,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 5 },
          { itemId: 'shard_green', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 46, 'grass', 1, 'tree_pine', '百代古森林 · 苔影迷宫');
      m.forest(0, 0, 55, 45, 'tree_pine', 'tree_oak');

      // Four-Way Ancient Forest Glades & Winding Moss Trails
      m.ellipse(28, 23, 14, 10, 'grass', 1);
      m.rect(17, 12, 41, 29, 'grass', 1);
      m.rect(24, 11, 32, 43, 'grass', 1);
      m.rect(15, 19, 53, 27, 'grass', 1);
      m.rect(6, 5, 17, 13, 'grass', 1);
      m.rect(14, 10, 25, 14, 'road', 1);

      // Cut-tree secret shortcut to South-East Moss Rock Chest!
      m.rect(39, 34, 48, 39, 'grass', 1);
      m.rect(39, 27, 41, 34, 'road', 1);
      m.prop(40, 30, 'cut_tree', true);

      // Forest trails & stream
      m.meanderH(25, 52, 23, 1, 18, 1, 'road', 1);
      m.rect(26, 24, 29, 43, 'road', 1);
      m.ellipse(21, 15, 3, 2, 'water', 0);
      m.grid[23][28].terrain = 'heal_spring';

      // Interior ancient cedar clusters creating tactical forest lanes
      m.forest(21, 18, 23, 20, 'tree_pine');
      m.forest(33, 17, 35, 19, 'tree_oak');
      m.forest(33, 26, 35, 28, 'tree_pine');
      m.rect(17, 22, 21, 26, 'tall_grass', 1);
      m.rect(36, 20, 41, 25, 'tall_grass', 1);
      m.rect(25, 14, 31, 17, 'tall_grass', 1);

      return m.finalize(BOOK2_MAPS[1], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 9: 森之洋馆 · 残烛回廊 (52×42, 幽雾)
  // ==========================================================================
  {
    id: 'map9_old_chateau',
    order: 9,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '森之洋馆 · 残烛回廊',
    subtitle: '第10幕：老爷一家三十年前逃税南迁后再没回来，储藏室的小鬼斯却还每天傍晚点亮十二支银烛台。',
    weather: 'lake_mist',
    width: 52,
    height: 42,
    defaultSpawn: { x: 25, y: 38, facing: 0 },
    bgm: 'camp',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十幕序 · 摆了三十年的空餐盘',
        text: '百代洋馆的原主是旧矿业贵族。三十年前矿税暴动那晚，主人带着细软连夜乘船去了城都，把年迈的哑巴老管家锁在宅子里看门。老管家病故后，长桌上十二副银刀叉每天黄昏仍会被擦得一尘不染。',
      },
      {
        charId: 'dawn',
        speakerName: '小星 (拉鲁拉丝)',
        pokemonDexPortrait: 280,
        side: 'left',
        text: '……走廊里有两股不一样的气息。前头是只爱恶作剧吓唬人的小鬼斯，不想伤人；可二楼宴会厅深处有一团被银河搜查队吵醒的狂暴怨念，把小鬼斯也堵在墙角了。',
      },
    ],
    portals: [
      {
        x: 25,
        y: 40,
        toMapId: 'map8_eterna_forest',
        toX: 8,
        toY: 8,
        toFacing: 2,
        label: '南出铁门 ► 百代古森林',
      },
    ],
    chests: [
      {
        id: 'c9_chateau_silverware',
        x: 9,
        y: 9,
        label: '西厢书房暗格',
        items: [
          { itemId: 'dusk_stone', count: 1 },
          { itemId: 'spell_tag', count: 1 },
        ],
      },
      {
        id: 'c9_chateau_cellar',
        x: 42,
        y: 9,
        label: '东厢储酒室木箱',
        items: [
          { itemId: 'pp_max_elixir', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm9_butler_note',
        charId: 'elder',
        nameTag: '老护林人 [洋馆旧闻]',
        x: 21,
        y: 36,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '馆里全是【幽灵属性】与【飘浮特性】的魅影——一般系撞击、格斗系劈瓦和地雷全都会穿过去失效！记得踩大厅两侧的【苍蓝/金黄镜面踏板】直接传送到二楼回廊，切后排主魂！',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc10_old_chateau_phantom',
        chapterLabel: '第十幕 · 洋馆镜面传送战',
        name: '空餐桌上的银烛台',
        subtitle: '【镜面传送斩首】幽灵军团免疫一般/格斗与地雷！踩踏两侧双色【传送踏板】飞跃断廊，击破深处暴走的「古馆怨灵·梦妖魔」！',
        recLevel: 21,
        bgm: 'boss',
        triggerX: 25,
        triggerY: 28,
        triggerRadius: 2,
        arena: { minX: 10, maxX: 41, minY: 8, maxY: 31 },
        heroBattlePos: { x: 25, y: 29, facing: 0 },
        enemyTactic: 'ambush_surge',
        splitKind: 'story_split',
        splitBrief: '踏入洋馆瞬间诡雾锁门，队伍被回廊石壁拆散在正厅与东西两侧画廊，须各自突围北上会合！',
        splitGroups: [
          {
            label: '西烛廊失散组',
            x: 13,
            y: 27,
            facing: 0,
            companionIds: ['cangya_riolu', 'grass_ahan'],
            preferArchetypes: ['striker', 'tank'],
            shareRatio: 0.3,
          },
          {
            label: '东书廊失散组',
            x: 38,
            y: 27,
            facing: 0,
            companionIds: ['duanfeng', 'star_ralts'],
            preferArchetypes: ['flier', 'artillery'],
            shareRatio: 0.3,
          },
        ],
        objective: {
          kind: 'assassinate',
          title: '善用东西两侧传送镜面，击破北厅深处的「古馆主魂·梦妖魔」',
          failHint: '幽灵系免疫一般与格斗系招式！宜派恶/幽灵/超能/元素法师借传送踏板突袭！',
          targetBossKey: 'chateau_phantom',
        },
        joinRewards: [
          {
            speciesId: 'gastly',
            nickname: '夜灯·鬼斯',
            companionId: 'yedeng_gastly',
            bio: '陪伴哑巴老管家在百代洋馆守了三十年空餐桌的鬼斯。嘴上总讥讽人类的誓言保质期不如咸菜，入队后却每晚偷偷替趴在地图上睡着的同伴吹熄烛火。',
            level: 21,
            reason: '吹灭第十二支旧银烛台的【夜灯·鬼斯】（飘浮幽灵诡术师）绕着阿鸣转了两圈，慢悠悠飘进了你的行军队列。',
          },
        ],
        introDialogue: [
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            focusActor: 'ally_yedeng',
            text: '（用一缕紫烟扶正被银河逃兵撞歪的银烛台，瞥了你们一眼）啧，又来一拨踩脏地毯的活人。前面那几个穿太空服的蠢货乱翻老爷的保险柜，把宅子顶楼那位真凶婆娘吵醒了。',
          },
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            focusActor: 'ally_yedeng',
            text: '老管家咽气前让我看好这十二张椅子，可没让我陪疯婆娘拆房子。喂，拿铁拳头那小子，你的【劈瓦】打在鬼影身上连根毛都碰不着，省点力气让玩火玩念力的走东西两头【穿衣镜踏板】过去吧！',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '……拳头打不着影子的仗俺不逞能，俺在下面替小星和法师兄弟挡那些被吓疯的夜蝠跟念力球！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '看清属性克制与走廊传送踏板！正面楼梯被幽灵封锁，立刻制定破馆路线：',
            choices: [
              {
                label: '精锐踏上东西两侧苍蓝/金黄传送镜面，直接跃入北厅斩首梦妖魔【全军攻势+1】',
                flagId: 'b2_c10_mirror_warp_strike',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'fantina',
                    speakerName: '夜灯 (鬼斯)',
                    pokemonDexPortrait: 92,
                    side: 'left',
                    focusActor: 'ally_yedeng',
                    text: '算你识货！西边蓝镜子通左上书房，东边金镜子通右上酒窖，一步就能绕到她背后！',
                  },
                ],
              },
              {
                label: '先在中庭抱团清剿扑来的鬼斯通与电器洛托姆，稳住阵脚再登楼【全军守备+1】',
                flagId: 'b2_c10_hall_exorcism',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'dawn',
                    speakerName: '小星 (拉鲁拉丝)',
                    pokemonDexPortrait: 280,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '它们的特攻念波很疼，大家靠拢一些，我用治愈波动稳住特防薄弱的同伴！',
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
                charId: 'fantina',
                speakerName: '夜灯 (鬼斯)',
                pokemonDexPortrait: 92,
                side: 'left',
                focusActor: 'ally_yedeng',
                text: '厨房旧冰柜里的电精灵也被震出来了！小心洛托姆的电击，水系和飞行系别硬吃它的雷光！',
              },
            ],
            spawns: [
              { speciesId: 'rotom', level: 21, x: 14, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '古宅电灵·洛托姆' },
              { speciesId: 'rotom', level: 21, x: 37, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '古宅电灵·洛托姆' },
              { speciesId: 'haunter', level: 21, x: 25, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '回廊夜影·鬼斯通' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'fantina',
                speakerName: '夜灯 (鬼斯)',
                pokemonDexPortrait: 92,
                side: 'left',
                text: '东西回廊的旧烛台又灭了两盏——还有游荡的幻影从侧厅穿墙过来了，先清掉主怪身边的护卫！',
              },
            ],
            spawns: [
              { speciesId: 'haunter', level: 21, x: 14, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '回廊冥影·鬼斯通' },
              { speciesId: 'haunter', level: 21, x: 37, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '回廊冥影·鬼斯通' },
            ],
          },
          {
            turn: 10,
            dialogue: [
              {
                charId: 'gardenia',
                side: 'left',
                text: '顶楼电流声越来越急了，集中火力突破中庭护阵！',
              },
            ],
            spawns: [
              { speciesId: 'rotom', level: 21, x: 25, y: 16, facing: 2, aiRole: 'guard', trainerTag: '中庭电灵·洛托姆' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（飘到长桌尽头，看着壁炉上那张早就褪色发黄的全家福，呼出一口冷气把十二支银蜡烛挨个吹灭）……三十年喽。连银河团翻出来的城都旧报纸上都登着，那家少爷早在满金市买新庄园了，哪还记得这桌银刀叉。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '……白等三十年才想明白，比阿憨还笨。外头风比这发霉屋子敞亮，要走就自己跟上，没人拿球关你。',
          },
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '呵，被一只焦毛小雀教训了。……行吧，老管家埋在后院松树底，我也没啥要看的门了。跟你们出去瞧瞧外头乱成什么样——顺便捡到了银河搜查队丢下的【百代军政署侧门暗码】！',
          },
        ],
        units: [
          {
            actorKey: 'ally_yedeng',
            speciesId: 'gastly',
            nickname: '夜灯·鬼斯',
            companionId: 'yedeng_gastly',
            level: 21,
            x: 22,
            y: 27,
            facing: 0,
            team: 'ally',
            trainerTag: '守烛旧灵',
          },
          // Ghost / Psychic / Levitate Haunted Legion (10 initial + 3 spawns = 13 units!)
          { speciesId: 'gastly', level: 20, x: 21, y: 23, facing: 2, aiRole: 'vanguard', trainerTag: '烛影游魂·鬼斯' },
          { speciesId: 'gastly', level: 20, x: 29, y: 23, facing: 2, aiRole: 'vanguard', trainerTag: '烛影游魂·鬼斯' },
          { speciesId: 'haunter', level: 21, x: 25, y: 21, facing: 2, aiRole: 'vanguard', trainerTag: '宴厅魅影·鬼斯通' },
          { speciesId: 'golbat', level: 20, x: 16, y: 24, facing: 1, aiRole: 'vanguard', trainerTag: '梁上夜蝠·大嘴蝠' },
          { speciesId: 'golbat', level: 20, x: 34, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '梁上夜蝠·大嘴蝠' },
          { speciesId: 'kadabra', level: 21, x: 15, y: 14, facing: 2, aiRole: 'guard', trainerTag: '西廊幻念·勇基拉' },
          { speciesId: 'kadabra', level: 21, x: 36, y: 14, facing: 2, aiRole: 'guard', trainerTag: '东廊幻念·勇基拉' },
          { speciesId: 'rotom', level: 21, x: 25, y: 14, facing: 2, aiRole: 'guard', trainerTag: '吊灯电灵·洛托姆' },
          { speciesId: 'gengar', level: 22, x: 23, y: 11, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '护厅恶影·耿鬼' },
          {
            actorKey: 'chateau_phantom',
            speciesId: 'mismagius',
            nickname: '古馆主魂·梦妖魔',
            level: 22,
            x: 25,
            y: 10,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
            trainerTag: '暴走主魂',
          },
        ],
        drops: [
          { itemId: 'dusk_stone', min: 1, max: 1 },
          { itemId: 'pp_ether', min: 2, max: 4 },
          { itemId: 'shard_blue', min: 3, max: 4 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(52, 42, 'ruin', 1, 'tree_pine', '森之洋馆 · 残烛回廊');
      m.forest(0, 0, 51, 41, 'tree_pine');

      // Courtyard & Grand Symmetrical Manor Interior
      m.rect(17, 32, 33, 39, 'grass', 1);
      m.rect(24, 29, 27, 39, 'road', 1);
      m.rect(8, 8, 43, 31, 'ruin', 1);

      // Upper North Banquet Gallery (`height=2`) separated by wall except central stairs & twin Mirror Warp Pads!
      m.rect(9, 8, 42, 16, 'galactic_floor', 2);
      m.rect(24, 16, 27, 17, 'stairs', 1);

      // Interior Dividing Pillars & Candelabra Lanterns
      for (const px of [18, 33]) {
        for (let py = 18; py <= 26; py += 3) {
          m.prop(px, py, 'statue_dragon', true);
          m.prop(px, py + 1, 'lantern');
        }
      }
      // Twin Tactical Mirror Warp Pairs (`warp_cyan` West Wing <-> Upper Left; `warp_gold` East Wing <-> Upper Right)!
      m.warpPair(13, 27, 13, 12, 'warp_cyan', 1, 2);
      m.warpPair(38, 27, 38, 12, 'warp_gold', 1, 2);

      m.prop(22, 10, 'lantern');
      m.prop(29, 10, 'lantern');

      return m.finalize(BOOK2_MAPS[2], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 10: 百代古都 · 银河军政大楼 (56×46, 晴阴)
  // ==========================================================================
  {
    id: 'map10_eterna_bastion',
    order: 10,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '百代古都 · 银河军政大楼',
    subtitle: '第11幕：出身偷猎犯猎犬队的干部岁星把城里名门训练家的宝可梦全锁在铁笼里，冷眼看谁肯不带徽章来赎。',
    weather: 'clear',
    width: 56,
    height: 46,
    defaultSpawn: { x: 3, y: 23, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十一幕序 · 偷猎者的账本',
        text: '百代市中央矗立着古代时空神龙石像，北街却已被银河团双塔军政署封锁。驻防此地的是三大干部中最寡言毒辣的「岁星」——她早年曾替百代富商私猎珍稀皮毛，富商东窗事发后反手把猎户全送进了监牢。',
      },
      {
        charId: 'gardenia',
        side: 'right',
        text: '岁星把镇上居民的宝可梦全扣在三楼铁笼里当人质，唯独对从来不进精灵球的野宠不设防。我们从西街花坛与南街石阶两路推进，夺下顶层总控旗台就能打开所有铁笼！',
      },
    ],
    portals: [
      {
        x: 1,
        y: 23,
        toMapId: 'map8_eterna_forest',
        toX: 51,
        toY: 22,
        toFacing: 3,
        label: '西返 ► 百代古森林',
      },
      {
        x: 22,
        y: 44,
        toMapId: 'map11_cycling_wayward',
        toX: 25,
        toY: 4,
        toFacing: 2,
        label: '南上栈桥 ► 206高架桥 · 迷幻沙窟',
      },
      {
        x: 54,
        y: 23,
        toMapId: 'map12_coronet_foothills',
        toX: 3,
        toY: 22,
        toFacing: 1,
        label: '东入雪山口 ► 天冠山腰古道',
      },
    ],
    chests: [
      {
        id: 'c10_eterna_dragon_statue',
        x: 18,
        y: 10,
        label: '百代古龙神像底座秘匣',
        items: [
          { itemId: 'dragon_scale', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
      {
        id: 'c10_galactic_roof_vault',
        x: 50,
        y: 8,
        label: '百代军政署机要箱',
        items: [
          { itemId: 'kings_metal', count: 2 },
          { itemId: 'pp_max_elixir', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm10_eterna_joy',
        charId: 'nurse',
        nameTag: '百代地下医护站 [休整]',
        x: 11,
        y: 27,
        facing: 0,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '岁星的王牌【臭鼬坦克】不仅血厚防高，喷射火焰还专克草系和虫系——千万别让断风或菜种正面硬接她的火招，派地面或岩石格斗好手去拆！',
          },
        ],
      },
      {
        id: 'm10_eterna_craft',
        charId: 'blacksmith',
        nameTag: '百代药草铁匠 [军需合成]',
        x: 16,
        y: 27,
        facing: 0,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '大楼前院导电板上埋着两颗红雷，走南北外廊石梯包抄最稳！需要进化石或满药随时在我这儿合成。',
          },
        ],
      },
      {
        id: 'm10_move_relearner',
        charId: 'relearner',
        nameTag: '招式回忆爷爷 [旧招找回]',
        x: 19,
        y: 27,
        facing: 0,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '不少伙伴进化后学了新大招，但有时候幼年学的先制技或控速技在巷战里反而更趁手。来，看看要替谁找回旧招式吧！',
          },
        ],
      },
      {
        id: 'm10_camp_yedeng',
        charId: 'fantina',
        speciesId: 'gastly',
        nameTag: '街灯下·夜灯 [夜话]',
        x: 14,
        y: 20,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'fantina',
            speakerName: '夜灯 (鬼斯)',
            pokemonDexPortrait: 92,
            side: 'left',
            text: '我刚穿墙飘进三楼瞧了一眼——笼子里有几只名门勋章宠吓得直哆嗦，主人倒先拎着箱子跑去家缘市避难了。呵，跟洋馆以前那位老爷一个德行。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc11_eterna_jupiter',
        chapterLabel: '第十一幕 · 百代军政署夺城',
        name: '配给票与笼中鸟',
        subtitle: '【巷战夺旗】突破岁星布设的导电街垒与毒火交叉防线，与菜种协同攻上三层总控台 (48,15) 打开全城兽笼！',
        recLevel: 23,
        bgm: 'boss',
        triggerX: 25,
        triggerY: 18,
        triggerRadius: 2,
        arena: { minX: 23, maxX: 52, minY: 7, maxY: 25 },
        heroBattlePos: { x: 25, y: 16, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'pincer_breach',
        splitBrief: '军政大楼中庭布满红雷与密集毒钢盾墙：我军分西正街、北钟楼巷、南河街三路钳形破城！',
        splitGroups: [
          {
            label: '北钟楼破垣翼',
            x: 26,
            y: 9,
            facing: 1,
            companionIds: ['duanfeng', 'grass_atu', 'cangya_riolu'],
            preferArchetypes: ['flier', 'striker'],
            shareRatio: 0.3,
          },
          {
            label: '南暗渠攻坚翼',
            x: 26,
            y: 23,
            facing: 1,
            companionIds: ['tiequan_machop', 'fufeng_buizel'],
            preferArchetypes: ['tank', 'striker'],
            shareRatio: 0.3,
          },
        ],
        objective: {
          kind: 'seize',
          title: '突破三层银河军政大楼，踏上总控锁台 (48,15) 解放兽笼！',
          failHint: '中庭导电板埋有红雷且岁星王牌臭鼬坦克携火系招式，宜两翼迂回！',
          seizeTile: { x: 48, y: 15 },
        },
        prelaidMines: [
          { x: 32, y: 14, team: 'enemy' },
          { x: 33, y: 16, team: 'enemy' },
        ],
        badgeReward: { id: 'forest', name: '森林战章' },
        introDialogue: [
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'eterna_jupiter',
            text: '（靠在三层铁笼栏杆边修着指甲，瞥了一眼城下）我当是谁把冥王那老废物从风车所撵回来了。菜种馆主，昨天百代商会那几位老爷来求我发通行证时，可没一个人提过要把留在馆里的搭档领走。',
          },
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'eterna_jupiter',
            text: '平时把『羁绊』挂在嘴上，真到了逃命关头还不是连球带笼子一块扔。我替他们送去天冠山干点实事，反倒省了它们饿死在空屋子里。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '怒' },
            text: '（羽毛根根炸起，死死盯着三楼铁笼里那只左翅撞出血的波波）……跑了的主人是混账，关你拿铁锁链扣它们什么事？！把笼子钥匙给我吐出来！',
          },
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '别叫她激得直冲中庭——那臭鼬坦克肚子底下藏着火囊，专烧草系和虫系。主将，带铁拳和浮风压中北梯，我和小雀从侧翼剪掉她的远程念师：',
            choices: [
              {
                label: '水系与格斗主力正面压上北石阶，克制破除岁星火毒防线【总攻斗志+1】',
                flagId: 'b2_c11_counter_assault',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'gardenia',
                    side: 'left',
                    focusActor: 'ally_gardenia_siege',
                    text: '南走廊的重甲交给我用草系招式清理，你们尽管往三楼总控台冲！',
                  },
                ],
              },
              {
                label: '两翼外廊稳步清扫高台法师，步步推进合围三楼锁台【全军铁壁+1】',
                flagId: 'b2_c11_corridor_clamp',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'jupiter',
                    side: 'right',
                    focusActor: 'eterna_jupiter',
                    text: '呵，不吃激将法么。二层导电回廊全体开火，看他们能护住几个人。',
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
                charId: 'jupiter',
                side: 'right',
                focusActor: 'eterna_jupiter',
                text: '地下看守所的警卫队上楼，堵死南北两个楼梯口！',
              },
            ],
            spawns: [
              { speciesId: 'toxicroak', level: 22, x: 37, y: 9, facing: 3, aiRole: 'vanguard', trainerTag: '内卫毒拳·毒骷蛙' },
              { speciesId: 'houndoom', level: 22, x: 37, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '内卫冥犬·黑鲁加' },
            ],
          },
          {
            turn: 6,
            dialogue: [
              {
                charId: 'blacksmith',
                speakerName: '阿土 (姆克儿)',
                pokemonDexPortrait: 396,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '总控开关就在 (48,15) 那块金砖上——谁腿快直接冲上去踩开笼锁！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 22, x: 44, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '顶楼暗哨·叉字蝠' },
            ],
          },
          {
            turn: 9,
            dialogue: [
              {
                charId: 'jupiter',
                side: 'right',
                focusActor: 'eterna_jupiter',
                text: '顶楼预备卫队全部压去阶梯口！没等总部撤完资料，谁也不许退后半步！',
              },
            ],
            spawns: [
              { speciesId: 'graveler', level: 22, x: 37, y: 9, facing: 3, aiRole: 'vanguard', trainerTag: '城塞重岩·隆隆石' },
              { speciesId: 'toxicroak', level: 22, x: 37, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '城塞毒刃·毒骷蛙' },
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
            text: '（啪嗒一声踩下总控电钮，二十几个铁笼门同时弹开；阿土飞上栏杆把那只伤翅波波拨出笼门，头也不回地飞了下来）……往南林子自己找果子吃去，别再傻乎乎等人来领了。',
          },
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（看着没用精灵球却老老实实落在你肩头旁边的阿土，眯了眯眼）……连球锁都没下，倒肯替你拼命。有意思。百代观测数据我已经发往【帷幕大本营】了，咱们北边冰湖再会。',
          },
          {
            charId: 'gardenia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '百代市总算能喘口气了！这枚【森林战章】交托给你。若要往东穿过天冠山腰去家缘与帷幕市，记得先往南走一趟【206号高架栈桥】——那座长桥上还有一支被切断退路的边防传令驿站！',
          },
        ],
        units: [
          {
            actorKey: 'ally_gardenia_siege',
            isTrainer: true,
            trainerId: 'gardenia',
            speciesId: 'roserade',
            level: 22,
            x: 26,
            y: 19,
            facing: 1,
            team: 'ally',
          },
          // 12 initial defenders + 3 reinforcements = 15-unit Galactic Bastion siege!
          { speciesId: 'graveler', level: 22, x: 31, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '北门重盾·隆隆石' },
          { speciesId: 'graveler', level: 22, x: 31, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '南门重盾·隆隆石' },
          { speciesId: 'luxio', level: 22, x: 34, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '电网巡卫·勒克猫' },
          { speciesId: 'toxicroak', level: 22, x: 35, y: 12, facing: 3, aiRole: 'vanguard', trainerTag: '中庭毒武·毒骷蛙' },
          { speciesId: 'glameow', level: 21, x: 35, y: 19, facing: 3, aiRole: 'vanguard', trainerTag: '中庭快刀·魅力喵' },
          // Tier 2 Electric Balcony (`x:38..44, height=2`)
          { speciesId: 'kadabra', level: 22, x: 40, y: 10, facing: 3, aiRole: 'guard', trainerTag: '北廊念师·勇基拉' },
          { speciesId: 'electabuzz', level: 22, x: 40, y: 21, facing: 3, aiRole: 'guard', trainerTag: '南廊电炮·电击兽' },
          { speciesId: 'golbat', level: 22, x: 42, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '内廊飞蝠·大嘴蝠' },
          { speciesId: 'magmar', level: 22, x: 43, y: 18, facing: 3, aiRole: 'guard', trainerTag: '二层火炮·鸭嘴火兽' },
          // Tier 3 Command Lock (`x:45..51, height=3`)
          { speciesId: 'crobat', level: 23, x: 46, y: 13, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '岁星亲卫·叉字蝠' },
          { speciesId: 'skuntank', level: 24, x: 47, y: 16, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '岁星王牌·臭鼬坦克' },
          {
            actorKey: 'eterna_jupiter',
            isTrainer: true,
            trainerId: 'jupiter',
            speciesId: 'skuntank',
            level: 24,
            x: 49,
            y: 15,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 2, max: 3 },
          { itemId: 'shard_green', min: 3, max: 5 },
          { itemId: 'pp_ether', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 46, 'town_floor', 1, 'tree_oak', '百代古都 · 银河军政大楼');
      m.forest(0, 0, 55, 45, 'tree_oak', 'tree_pine');

      // West Eterna Ancient Plaza + Dragon Monument
      m.rect(3, 6, 26, 43, 'town_floor', 1);
      m.rect(2, 22, 53, 24, 'road', 1);
      m.rect(20, 24, 24, 43, 'road', 1);
      m.ellipse(18, 12, 5, 3, 'ruin', 2);
      m.rect(17, 15, 19, 15, 'stairs', 1);
      m.prop(18, 11, 'statue_dragon');

      m.building(8, 22, 5, 4, 'pokecenter');
      m.building(15, 23, 5, 3, 'pokemart');
      m.building(6, 10, 4, 3, 'gym_arena');

      // Galactic Eterna 3-Tier Command Building (`x:27..52, y:7..25`)
      m.rect(27, 7, 37, 25, 'galactic_floor', 1);
      m.rect(31, 13, 35, 17, 'electric_tile', 1);
      m.rect(38, 7, 44, 25, 'galactic_floor', 2);
      m.rect(38, 9, 38, 11, 'stairs', 1);
      m.rect(38, 20, 38, 22, 'stairs', 1);
      m.rect(45, 10, 52, 20, 'galactic_floor', 3);
      m.rect(45, 14, 45, 16, 'stairs', 2);
      m.building(48, 6, 4, 3, 'galactic_tower');

      return m.finalize(BOOK2_MAPS[3], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 11: 206高架栈桥 · 迷幻沙窟 (56×48, 疾风)
  // ==========================================================================
  {
    id: 'map11_cycling_wayward',
    order: 11,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '206高架栈桥 · 迷幻沙窟',
    subtitle: '第12-13幕：横跨深涧的高空长桥上裂耳老犬死守驿旗；桥底塌方沙窟里，一只圆陆鲨正拿脑袋护着死去旅人的旧铜罗盘。',
    weather: 'clear',
    width: 56,
    height: 48,
    defaultSpawn: { x: 25, y: 4, facing: 2 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十二幕序 · 高架长桥与桥底暗窟',
        text: '206号自行车高架道悬于两山深涧之上，桥面仅六格宽，两侧尽是峭壁长风；而在高架桥桩正下方的迷幻洞窟里，银河炸毁桥墩留下的流沙正困着一只不肯离开旧罗盘的幼龙。',
      },
      {
        charId: 'blacksmith',
        speakerName: '阿土 (姆克儿)',
        pokemonDexPortrait: 396,
        side: 'left',
        text: '桥顶风急得很！走陆地的弟兄只能在桥板正面推，只有我和断风老头、还有那个吹蜡烛的鬼斯能飞出栏杆外头抄侧翼！',
      },
    ],
    portals: [
      {
        x: 25,
        y: 2,
        toMapId: 'map10_eterna_bastion',
        toX: 22,
        toY: 42,
        toFacing: 0,
        label: '北返 ► 百代古都',
      },
    ],
    chests: [
      {
        id: 'c11_viaduct_south_post',
        x: 11,
        y: 41,
        label: '栈桥南驿站军需箱',
        items: [
          { itemId: 'magnet_core', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
      {
        id: 'c11_wayward_deep_relic',
        x: 49,
        y: 9,
        label: '迷幻沙窟深处遗宝',
        items: [
          { itemId: 'kings_metal', count: 2 },
          { itemId: 'soft_sand', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm11_courier_medic',
        charId: 'nurse',
        nameTag: '南驿站老邮差 [休整]',
        x: 16,
        y: 8,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '桥上的【雷牙（勒克猫）】是我们边防传令站退下来的老斥候犬，左耳缺口是被银河弩箭射穿的。打通长桥南下后，还能绕去东侧桥底的【迷幻沙窟】探索！',
          },
        ],
      },
      {
        id: 'm11_camp_fufeng',
        charId: 'wake',
        speciesId: 'buizel',
        nameTag: '桥头试风·浮风 [支队夜话]',
        x: 18,
        y: 8,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'wake',
            speakerName: '浮风 (泳圈鼬)',
            pokemonDexPortrait: 418,
            side: 'left',
            text: '铁拳和阿憨护着百代救出来的伤病篷车先走北山道了，咱们这支轻装机动队替他们把南边高架桥的追骑引开。那条裂耳老狗虽然死板得像块界碑，可他守的桥头风向钟跟俺老爹放木排用的雾锣是一个理儿。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc12_cycling_bridge',
        chapterLabel: '第十二幕 · 高空狭桥突围',
        name: '破风耳与高架桥',
        subtitle: '【高空狭桥突围】南北首次分兵！机动支队诱敌南撤，唯飞行/飘浮单位可越出桥栏绕后，协同裂耳传令犬「雷牙」突破南端绿区！',
        recLevel: 24,
        bgm: 'battle',
        triggerX: 22,
        triggerY: 12,
        triggerRadius: 2,
        arena: { minX: 16, maxX: 30, minY: 9, maxY: 37 },
        heroBattlePos: { x: 22, y: 11, facing: 2 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '高架主桥面与栏外风道双线分隔，敌军快骑分路包抄截击，须两线交替掩护南撤！',
        detachment: {
          squadName: '南线栈桥机动支队',
          missionType: '撤退掩护',
          parallelFrontNote: '他线：铁拳、阿憨、小星等护送百代伤病篷车先行北上天冠西麓',
          assignedCompanionIds: [
            'duanfeng',
            'grass_atu',
            'fufeng_buizel',
            'yedeng_gastly',
            'starter_partner',
          ],
          wingSpawns: [
            {
              label: '栏外飞翼侧击组',
              x: 18,
              y: 12,
              facing: 2,
              companionIds: ['duanfeng', 'grass_atu', 'yedeng_gastly'],
            },
          ],
        },
        objective: {
          kind: 'escape',
          title: '沿高架长桥向南突破截杀，掩护4名伙伴与主将抵达南桥头绿区',
          failHint: '桥面仅6格宽易被重骑卡死，派飞行/飘浮同伴出栏外侧击敌方火炮！',
          escapeZone: { minX: 20, maxX: 25, minY: 34, maxY: 37 },
          minEscapeCount: 4,
        },
        joinRewards: [
          {
            speciesId: 'luxio',
            nickname: '雷牙·勒克猫',
            companionId: 'leiya_luxio',
            bio: '206高架驿站服役六年的裂耳传令老犬。驿卒撤光后仍每天按钟点巡完二十里长桥；极守军纪，宿营永远比别人多站半班岗。',
            level: 24,
            reason: '把驿站最后一封破损公文交清的裂耳老犬【雷牙·勒克猫】（雷霆防空前卫·特性【威吓】）端坐行礼，正式入列！',
          },
        ],
        introDialogue: [
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'ally_leiya',
            text: '（左耳缺了一角，前爪按着半截折断的驿站铜哨蹲在北桥桩旁，毛发在横风里纹丝不乱）口令不对别过白线。……是百代方向下来的义勇军？南头三道桥桩都被银河骑队堵上了。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（落在桥栏铁索上抖了抖羽毛）啧，驿站人都跑光半个月了，你还拿爪子在桥板画条白线守空亭子，给鬼看呐？',
          },
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'ally_leiya',
            text: '（没接阿土的刺话，只用前爪拨响了栏杆下挂着的生锈报风铜铃）……峡谷起雾时，桥底走夜路的菜农听不见这只铃，就不敢过塌方段。南边银河快骑每刻钟巡一趟，陆兵压桥面，长翅膀的从栏杆外头切他们后腰火炮：',
            choices: [
              {
                label: '重甲在桥心结盾墙硬推，断风与阿土飞出桥栏外悬空剪除敌后火炮【全军攻势+1】',
                flagId: 'b2_c12_sky_rail_pincer',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿土 (姆克儿)',
                    pokemonDexPortrait: 396,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '瞧见没，没翅膀的在桥上排队，看爷从桥外头教他们做人！',
                  },
                ],
              },
              {
                label: '雷牙【威吓】削弱敌骑物攻，在桥腰窄口布雷阻断北面追兵稳步南撤【游击雷火补给】',
                flagId: 'b2_c12_bridge_delay_mine',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'volkner',
                    speakerName: '雷牙 (勒克猫)',
                    pokemonDexPortrait: 404,
                    side: 'left',
                    focusActor: 'ally_leiya',
                    text: '明白。我盯紧两侧扑上来的飞禽，你们尽管往南头绿区推！',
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
                charId: 'volkner',
                speakerName: '雷牙 (勒克猫)',
                pokemonDexPortrait: 404,
                side: 'left',
                focusActor: 'ally_leiya',
                text: '北桥头有铁蹄追尾声，两侧峡谷也有大嘴蝠升空——前队莫停，快撕开南桥卡哨！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 24, x: 21, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '追尾火骑·黑鲁加' },
              { speciesId: 'crobat', level: 24, x: 17, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '峡风猎蝠·叉字蝠' },
              { speciesId: 'golbat', level: 23, x: 28, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '峡风飞蝠·大嘴蝠' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'volkner',
                speakerName: '雷牙 (勒克猫)',
                pokemonDexPortrait: 404,
                side: 'left',
                text: '北桥口第二拨追骑又上桥板了！重盾殿后卡住桥宽，掩护同伴逐批撤进南端绿区！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 24, x: 21, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '二梯追骑·黑鲁加' },
              { speciesId: 'golbat', level: 23, x: 17, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '桥侧夜蝠·大嘴蝠' },
            ],
          },
          {
            turn: 10,
            dialogue: [
              {
                charId: 'riley',
                speakerName: '断风 (飞天螳螂)',
                pokemonDexPortrait: 123,
                side: 'left',
                text: '南桥哨卡已撕开口子，莫恋战，凑齐四人护着主将一块过线！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 24, x: 28, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '截击飞蝠·叉字蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（走到南驿站空信箱前，把嘴里衔了半个月的防水邮袋塞进铁槽锁好，转过身朝你低了低头）……最后一班信交讫了。你们军纪严整，若缺夜间巡哨，算我一号。',
          },
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '另外，东侧桥墩底下的【迷幻沙窟】这两天总有银河掘矿兵进出，洞里好像困着一条不肯挪窝的小陆鲨。从南坡绕去东边洞口就能进去。',
          },
        ],
        units: [
          {
            actorKey: 'ally_leiya',
            speciesId: 'luxio',
            nickname: '雷牙·勒克猫',
            companionId: 'leiya_luxio',
            level: 24,
            x: 23,
            y: 14,
            facing: 2,
            team: 'ally',
            trainerTag: '裂耳驿犬',
          },
          // Viaduct Blockade Cavalry + Out-of-Rail Aerial Harassment (10 initial + 3 spawns = 13 units!)
          { speciesId: 'ponyta', level: 23, x: 21, y: 18, facing: 0, aiRole: 'vanguard', trainerTag: '栈桥轻骑·小火马' },
          { speciesId: 'houndoom', level: 24, x: 24, y: 19, facing: 0, aiRole: 'vanguard', trainerTag: '栈桥冥骑·黑鲁加' },
          { speciesId: 'graveler', level: 23, x: 22, y: 23, facing: 0, aiRole: 'vanguard', trainerTag: '封桥重盾·隆隆石' },
          { speciesId: 'toxicroak', level: 24, x: 24, y: 24, facing: 0, aiRole: 'vanguard', trainerTag: '拦路毒武·毒骷蛙' },
          { speciesId: 'staravia', level: 23, x: 17, y: 19, facing: 1, aiRole: 'vanguard', trainerTag: '桥外猎禽·姆克鸟' },
          { speciesId: 'golbat', level: 23, x: 28, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '桥外飞蝠·大嘴蝠' },
          { speciesId: 'magmar', level: 24, x: 21, y: 28, facing: 0, aiRole: 'guard', trainerTag: '桥南火炮·鸭嘴火兽' },
          { speciesId: 'electabuzz', level: 24, x: 24, y: 29, facing: 0, aiRole: 'guard', trainerTag: '桥南电炮·电击兽' },
          { speciesId: 'purugly', level: 25, x: 22, y: 32, facing: 0, aiRole: 'boss', isBoss: true, trainerTag: '守桥猛将·东施喵' },
          {
            actorKey: 'bridge_captain',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '栈桥封锁官',
            speciesId: 'purugly',
            level: 25,
            x: 24,
            y: 32,
            facing: 0,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 5 },
          { itemId: 'shard_yellow', min: 2, max: 4 },
        ],
      },
      {
        id: 'enc13_wayward_cave',
        chapterLabel: '第十三幕 · 地下沙窟救孤龙',
        name: '塌方砂砾下的罗盘',
        subtitle: '【沙窟救援】桥底迷幻洞窟乱石林立！解救死守遇难旅人旧铜罗盘不肯退让的幼龙「沙锋·圆陆鲨」，全歼银河掘矿队！',
        recLevel: 26,
        bgm: 'battle',
        triggerX: 41,
        triggerY: 34,
        triggerRadius: 2,
        arena: { minX: 33, maxX: 52, minY: 14, maxY: 37 },
        heroBattlePos: { x: 41, y: 35, facing: 0 },
        enemyTactic: 'ambush_surge',
        splitKind: 'story_split',
        splitBrief: '洞顶塌方落石将搜救队隔入南主窟与东西双支洞，暗穴伏兵齐涌，须三路向中窟合拢救人！',
        splitGroups: [
          {
            label: '西暗河搜救翼',
            x: 34,
            y: 32,
            facing: 0,
            companionIds: ['fufeng_buizel', 'grass_ahan'],
            preferArchetypes: ['tank', 'striker'],
            shareRatio: 0.32,
          },
          {
            label: '东钟乳突击翼',
            x: 50,
            y: 32,
            facing: 0,
            companionIds: ['duanfeng', 'leiya_luxio'],
            preferArchetypes: ['flier', 'striker'],
            shareRatio: 0.32,
          },
        ],
        detachment: {
          squadName: '沙窟搜救突击支队',
          missionType: '救援突击',
          parallelFrontNote: '他线：小星、阿鸣、夜灯留守北麓山口熬煮姜汤接应百代篷车',
          assignedCompanionIds: [
            'leiya_luxio',
            'fufeng_buizel',
            'duanfeng',
            'tiequan_machop',
            'cangya_riolu',
            'grass_ahan',
          ],
        },
        objective: {
          kind: 'rescue',
          title: '冲入乱石沙窟解救被围的「沙锋·圆陆鲨」并击退掘矿队',
          failHint: '圆陆鲨死守罗盘寸步不退，须迅速派水/草/格斗先锋切开敌方重岩包围圈！',
          protectAllyName: '沙锋·圆陆鲨',
        },
        joinRewards: [
          {
            speciesId: 'gible',
            nickname: '沙锋·圆陆鲨',
            companionId: 'shafeng_gible',
            bio: '桥墩爆破塌方后被困迷幻沙窟的幼年圆陆鲨。守着分过它最后半壶水的老探险家遗落的黄铜罗盘不肯挪窝；平时沉默寡言，习惯把圆石子码成整整齐齐的小堆。',
            level: 26,
            reason: '把那枚摔裂玻璃的旧铜罗盘小心叼进你行囊里的【沙锋·圆陆鲨】（龙地重装战神胚子）用背鳍蹭了蹭阿憨，正式入列！',
          },
        ],
        introDialogue: [
          {
            charId: 'grunt_m',
            speakerName: '银河掘矿头目',
            side: 'right',
            focusActor: 'cave_excavator_boss',
            text: '这小圆陆鲨疯了不成？明明洞顶流沙都快埋到脚脖子了，还死趴在那堆烂帆布包上咬人！大岩蛇、隆隆石围上去拿铁锹拍晕带走！',
          },
          {
            charId: 'riley',
            speakerName: '苍牙 (利欧路)',
            pokemonDexPortrait: 447,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '……帆布包底下压着一只没水的旧水壶和铜罗盘。它不是在护财宝，上个月塌方时有个老旅人把最后半壶水倒进它嘴里了。',
          },
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（低头嗅了嗅沙地里露出的半截白色测绳，默默绕开测绳踏上西侧碎石）……是百代地理所老测量员打的桩绳。那老头以前每次过栈桥都给我的水盆添半瓢凉水。别叫那帮掘矿兵踩烂他的桩子。',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '洞里全是岩石与地面重甲——水系、草系与格斗伙伴冲前排迅速凿开包围圈：',
            choices: [
              {
                label: '浮风与铁拳领衔中路强突，两回合内撕开隆隆石铁桶阵接应幼龙【强攻斗志+1】',
                flagId: 'b2_c13_sand_breaker',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'wake',
                    speakerName: '浮风 (泳圈鼬)',
                    pokemonDexPortrait: 418,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '岩石块泡了水就是酥泥！看我水波动先浇透头排那条大岩蛇！',
                  },
                ],
              },
              {
                label: '分东西两条石柱走廊包抄后排毒火射手，稳步合围解困【全军铁壁+1】',
                flagId: 'b2_c13_pillar_envelop',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'maylene',
                    speakerName: '铁拳 (腕力)',
                    pokemonDexPortrait: 66,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '洞道窄正合俺意，来一块石头俺劈一块！',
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
                speakerName: '沙锋 (圆陆鲨)',
                pokemonDexPortrait: 443,
                side: 'left',
                focusActor: 'vip_shafeng',
                emote: { actor: 'vip_shafeng', mark: '怒' },
                text: '（哪怕鳞片擦出血痕仍死死用前爪按住沙土里的旧铜罗盘，一口龙之怒喷退靠近的不良蛙）嘎呜——！！',
              },
            ],
            spawns: [
              { speciesId: 'golbat', level: 25, x: 35, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '暗窟夜蝠·大嘴蝠' },
              { speciesId: 'graveler', level: 25, x: 50, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '爆破石兵·隆隆石' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'maylene',
                speakerName: '铁拳 (豪力)',
                pokemonDexPortrait: 67,
                side: 'left',
                text: '东侧暗巷又钻出两只掘进岩兵，护紧圆陆鲨别让落石砸着它！',
              },
            ],
            spawns: [
              { speciesId: 'graveler', level: 25, x: 50, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '掘进重岩·隆隆石' },
              { speciesId: 'golbat', level: 25, x: 35, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '暗窟猎蝠·大嘴蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（帮着刨开塌方碎石，把老旅人的旧帆布包端端正正垒上石堆立了个标记，只把那枚挂绳铜罗盘递给圆陆鲨）……包埋妥了，雨水冲不着。',
          },
          {
            charId: 'cynthia',
            speakerName: '沙锋 (圆陆鲨)',
            pokemonDexPortrait: 443,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（低头拿鼻子拱了拱阿憨垒好的三块平石子，又叼起铜罗盘轻轻塞进主将脚边的行囊侧袋，安静地蹲在了队伍最前排）……',
          },
        ],
        units: [
          {
            actorKey: 'vip_shafeng',
            speciesId: 'gible',
            nickname: '沙锋·圆陆鲨',
            companionId: 'shafeng_gible',
            isVipRescue: true,
            level: 25,
            x: 43,
            y: 23,
            facing: 2,
            team: 'ally',
            hpMult: 1.35,
            trainerTag: '护盘幼龙',
          },
          // 10 cave excavators + 2 spawns = 12-unit subterranean cavern rescue!
          { speciesId: 'onix', level: 25, x: 40, y: 26, facing: 1, aiRole: 'vanguard', trainerTag: '掘进巨岩·大岩蛇' },
          { speciesId: 'graveler', level: 25, x: 45, y: 26, facing: 3, aiRole: 'vanguard', trainerTag: '掘进重甲·隆隆石' },
          { speciesId: 'graveler', level: 25, x: 38, y: 29, facing: 2, aiRole: 'vanguard', trainerTag: '拦路重甲·隆隆石' },
          { speciesId: 'geodude', level: 24, x: 46, y: 30, facing: 2, aiRole: 'vanguard', trainerTag: '洞口石兵·小拳石' },
          { speciesId: 'croagunk', level: 25, x: 42, y: 21, facing: 2, aiRole: 'vanguard', trainerTag: '围猎毒刃·不良蛙' },
          { speciesId: 'toxicroak', level: 25, x: 45, y: 20, facing: 2, aiRole: 'vanguard', trainerTag: '围猎毒拳·毒骷蛙' },
          { speciesId: 'golbat', level: 25, x: 36, y: 23, facing: 1, aiRole: 'vanguard', trainerTag: '洞顶飞蝠·大嘴蝠' },
          { speciesId: 'kadabra', level: 25, x: 39, y: 17, facing: 2, aiRole: 'guard', trainerTag: '勘脉念师·勇基拉' },
          { speciesId: 'magmar', level: 26, x: 47, y: 17, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '熔岩火炮·鸭嘴火兽' },
          {
            actorKey: 'cave_excavator_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '掘矿头目',
            speciesId: 'magmar',
            level: 26,
            x: 43,
            y: 16,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'kings_metal', min: 1, max: 2 },
          { itemId: 'shard_red', min: 3, max: 5 },
          { itemId: 'super_potion', min: 3, max: 4 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 48, 'grass', 1, 'rock_peak', '206高架栈桥 · 迷幻沙窟');
      m.forest(0, 0, 31, 47, 'tree_pine', 'tree_oak');

      // West Half: Elevated Route 206 High Viaduct (`x:20..25, y:3..39, height=3`) over Deep Canyon (`height=1`)!
      m.rect(15, 3, 30, 44, 'grass', 1);
      m.rect(20, 3, 25, 38, 'gym_floor', 3); // Elevated Viaduct Deck (`height=3`)!
      m.rect(19, 6, 19, 8, 'stairs', 2); // North Outpost Access Stairs to Nurse Camp `(16..18, 8)`!
      m.rect(21, 39, 24, 39, 'stairs', 2);
      m.rect(21, 40, 24, 40, 'stairs', 1);
      m.rect(9, 39, 33, 43, 'road', 1);
      m.building(10, 35, 4, 3, 'house_teal');

      // East Half: Subterranean Wayward Sand-Cave (`x:32..53, y:6..44, cave_floor`)!
      for (let y = 2; y <= 45; y++) {
        m.rect(32, y, 32, y, 'rock', 2);
        if (y < 39 || y > 42) m.prop(32, y, 'rock_peak', true);
      }
      m.rect(32, 40, 35, 42, 'road', 1);
      m.rect(33, 7, 53, 44, 'cave_floor', 1);
      m.rect(39, 8, 51, 13, 'sand', 1);
      m.rect(37, 21, 49, 27, 'sand', 1);
      m.prop(38, 19, 'boulder', true);
      m.prop(47, 24, 'boulder', true);
      m.prop(41, 29, 'boulder', true);

      return m.finalize(BOOK2_MAPS[4], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 12: 天冠山腰古道 · 碎石祭坛 (52×42, 飘雪)
  // ==========================================================================
  {
    id: 'map12_coronet_foothills',
    order: 12,
    bookTitle: '卷二 · 百代迷林与幽馆篇',
    name: '天冠山腰古道 · 碎石祭坛',
    subtitle: '第14幕：赤日在断壁前给你看刚从黑金城传来的争炭诉状，语气平静得像在核对一道早已算完的算式。',
    weather: 'snow_flurry',
    width: 52,
    height: 42,
    defaultSpawn: { x: 3, y: 22, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第十四幕序 · 横穿天冠山脉的山口',
        text: '天冠山将神奥大陆劈为东西两麓。穿过这条飘着细雪的山腰碎石道，东面便是家缘圣都与帷幕石城；山口断碑旁，赤日正独自站在雪地里翻阅一叠刚截获的地方电报。',
      },
      {
        charId: 'dawn',
        speakerName: '小星 (拉鲁拉丝)',
        pokemonDexPortrait: 280,
        side: 'left',
        text: '……又是心齐湖边那口枯井一样没有回声的胸口。他没有埋伏我们，他好像只是在等我们路过。',
      },
    ],
    portals: [
      {
        x: 1,
        y: 22,
        toMapId: 'map10_eterna_bastion',
        toX: 52,
        toY: 23,
        toFacing: 3,
        label: '西返 ► 百代古都',
      },
      {
        x: 50,
        y: 22,
        toMapId: 'map13_hearthome_tower',
        toX: 3,
        toY: 22,
        toFacing: 1,
        label: '东出山麓 ► 家缘圣都 · 209失落灵塔',
      },
    ],
    chests: [
      {
        id: 'c12_coronet_north_ledge',
        x: 26,
        y: 7,
        label: '天冠断碑供匣',
        items: [
          { itemId: 'moon_stone', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm12_caravan_healer',
        charId: 'nurse',
        nameTag: '东迁商队医护 [热汤休整]',
        x: 9,
        y: 25,
        facing: 0,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '东边山口外还有四十辆逃荒篷车没过完吊桥。一旦银河山地亲卫队冲破西隘口，整支车队都会被堵在悬崖道上！',
          },
        ],
      },
      {
        id: 'm12_camp_aming',
        charId: 'blacksmith',
        speciesId: 'kricketune',
        nameTag: '雪锅旁·阿鸣 [支队夜话]',
        x: 12,
        y: 25,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (音箱蟀)',
            pokemonDexPortrait: 402,
            side: 'left',
            text: '（拿两根长须弦刃轻轻敲着空铁罐边缘试音）断风前辈带着阿土、浮风、夜灯和刚入伙的小陆鲨先去东坡索桥探路了。……过完这座山人就多了，大哥说往后免不了分兵走夜路，我得把听风辨雷的本事练瓷实些，总不能回回都躲在大哥尾巴后头。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc14_coronet_cyrus_vanguard',
        chapterLabel: '第十四幕 · 山腰雪隘阻滞战',
        name: '赤日的不等式',
        subtitle: '【三层雪隘死守6回合】断风分队先行护送篷车过东坡索桥，中军死守支队直面赤日高速山地亲卫！扼守雪阶 6 回合断后！',
        recLevel: 27,
        bgm: 'boss',
        triggerX: 20,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 13, maxX: 43, minY: 11, maxY: 31 },
        heroBattlePos: { x: 18, y: 22, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '天冠断崖将防线分为西洞口与北侧二层覆雪高台：上下两阵互成掎角阻截赤日重装密集方阵！',
        splitGroups: [
          {
            label: '北覆雪二层高台翼',
            x: 25,
            y: 13,
            facing: 2,
            companionIds: ['star_ralts', 'leiya_luxio', 'grass_aming'],
            preferArchetypes: ['artillery', 'striker'],
            shareRatio: 0.45,
          },
        ],
        detachment: {
          squadName: '中线护粮死守支队',
          missionType: '防御死守',
          parallelFrontNote: '他线：断风率阿土、浮风、夜灯、沙锋护送四十辆逃荒篷车抢渡东麓索桥',
          assignedCompanionIds: [
            'starter_partner',
            'grass_ahan',
            'grass_aming',
            'star_ralts',
            'tiequan_machop',
            'cangya_riolu',
            'leiya_luxio',
          ],
        },
        objective: {
          kind: 'defend_turns',
          title: '死守天冠西山口防线 14 回合，掩护山后商队撤向家缘市',
          failHint: '赤日亲卫狃拉与叉字蝠机动极高，切勿让敌军踏入西侧蓝色隘口！',
          targetTurn: 14,
          defendZone: { minX: 13, maxX: 15, minY: 18, maxY: 26 },
        },
        prelaidMines: [
          { x: 24, y: 21, team: 'player' },
          { x: 24, y: 23, team: 'player' },
        ],
        introDialogue: [
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'coronet_vanguard_lead',
            text: '（把一张折得方方正正的抄报单搁在路边界石上，用一块碎雪岩压住边角）黑金一号高炉重燃的第三天，祝庆商会与黑金矿工工会已经在为四成冬季炭价打官司，昨晚还砸伤了两个司磅学徒。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'coronet_vanguard_lead',
            text: '你们在三号井流了血，在百代开了笼子。结果只要人心里的私欲与偏私还在，救下来的人转头又会变成新的剥削者。这道不等式，三十年来没有一次算出过别的解。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（挠了挠冻得发白的后耳根，老老实实接话）……木桥修好了过两年也会朽，水渠清完了明年开春还会淤泥。秦老爹说朽了再拿新楔子补上就是了，哪有怕桥烂就先把河填死的道理。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'coronet_vanguard_lead',
            text: '（垂目看了这只沾着煤灰的大牙狸两秒，没有反驳，转身走向东侧雪岭）……修补匠的算法么。等到了枪之柱顶，我会让你们亲眼看见永远不需要修补的图纸。护卫队，清开山口道路。',
          },
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '（前爪伏低，颈毛迸出细碎电弧）当心！他留下的不是普通杂兵，是天冠山地亲卫——前排全是手快脚快的狃拉与叉字蝠！断风他们还没过完东坡索桥，把西面三格蓝线扎死，撑足六回合：',
            choices: [
              {
                label: '铁拳与重甲并排封死中路石阶，雷牙专职防空点杀扑来的叉字蝠【全军铁壁+1】',
                flagId: 'b2_c14_pass_shieldwall',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'volkner',
                    speakerName: '雷牙 (勒克猫)',
                    pokemonDexPortrait: 404,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '南北两翼悬崖交给我盯防，一只飞蝠也别想越过白线！',
                  },
                ],
              },
              {
                label: '在中阶雪坡连环补雷断狃拉冲刺，主动反击压退前锋【游击雷火补给】',
                flagId: 'b2_c14_snow_mine_trap',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'maylene',
                    speakerName: '铁拳 (腕力)',
                    pokemonDexPortrait: 66,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '冰加恶系的狃拉最怕格斗拳头，敢踩上石阶俺一拳一个！',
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
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '南北高崖雪壳裂了——两只狃拉借高坡跳下来切侧翼，后排小星快往阵心里缩！',
              },
            ],
            spawns: [
              { speciesId: 'sneasel', level: 26, x: 32, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '雪崖暗刃·狃拉' },
              { speciesId: 'sneasel', level: 26, x: 32, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '雪崖暗刃·狃拉' },
              { speciesId: 'crobat', level: 26, x: 39, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '亲卫疾风·叉字蝠' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'riley',
                speakerName: '苍牙 (利欧路)',
                pokemonDexPortrait: 447,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '山后车队的铃铛声已经下东坡了！再顶住最后一轮冲击！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 27, x: 40, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '山地重钢·金属怪' },
              { speciesId: 'houndoom', level: 27, x: 40, y: 25, facing: 3, aiRole: 'vanguard', trainerTag: '山地冥火·黑鲁加' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'blacksmith',
                speakerName: '阿憨 (大牙狸)',
                pokemonDexPortrait: 399,
                side: 'left',
                text: '东坡雪雾里又压上来一队重甲金属怪！把石阶窄口堵严实喽！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 27, x: 40, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '中军重钢·金属怪' },
              { speciesId: 'sneasel', level: 26, x: 32, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '雪崖暗刃·狃拉' },
              { speciesId: 'houndoom', level: 27, x: 40, y: 25, facing: 3, aiRole: 'vanguard', trainerTag: '中军冥火·黑鲁加' },
            ],
          },
          {
            turn: 11,
            dialogue: [
              {
                charId: 'cyrus',
                side: 'right',
                text: '最后一队山地先锋压上去测完他们的阵线深度，随后按原计划转进东麓。',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 27, x: 39, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '亲卫疾风·叉字蝠' },
              { speciesId: 'sneasel', level: 27, x: 32, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '雪崖暗刃·狃拉' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（走过去把界石上那张争炭诉状抄报单捡起来，仔细抖掉雪渣，裹住包里怕潮的备用火石揣好）……纸挺厚实，留着包火石正好。赤日先生没下过矿井，不知道昨天吵完架，黑金送去双叶村的两车炭照样一筐没少。',
          },
          {
            charId: 'volkner',
            speakerName: '雷牙 (勒克猫)',
            pokemonDexPortrait: 404,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（竖起缺角左耳听了听东谷远处传来的三声竹哨）……是断风前辈约定的平安哨，四十辆篷车全过完索桥了。东坡下去就是【家缘圣都】与【209号失落灵塔】，我们下山汇合！',
          },
        ],
        units: [
          // Elite High-Speed Cyrus Mountain Escort (10 initial + 5 spawns = 15-unit mountain pass battle!)
          { speciesId: 'sneasel', level: 26, x: 27, y: 19, facing: 3, aiRole: 'vanguard', trainerTag: '赤日亲卫·狃拉' },
          { speciesId: 'sneasel', level: 26, x: 27, y: 24, facing: 3, aiRole: 'vanguard', trainerTag: '赤日亲卫·狃拉' },
          { speciesId: 'golbat', level: 26, x: 29, y: 16, facing: 3, aiRole: 'vanguard', trainerTag: '雪谷猎蝠·大嘴蝠' },
          { speciesId: 'toxicroak', level: 26, x: 30, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '寒岩毒拳·毒骷蛙' },
          { speciesId: 'metang', level: 27, x: 32, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '护道钢卫·金属怪' },
          { speciesId: 'houndoom', level: 27, x: 33, y: 25, facing: 3, aiRole: 'vanguard', trainerTag: '破冰冥犬·黑鲁加' },
          { speciesId: 'kadabra', level: 26, x: 36, y: 16, facing: 3, aiRole: 'guard', trainerTag: '高崖念师·勇基拉' },
          { speciesId: 'electabuzz', level: 27, x: 36, y: 26, facing: 3, aiRole: 'guard', trainerTag: '高崖电炮·电击兽' },
          { speciesId: 'crobat', level: 27, x: 38, y: 22, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '首领影卫·叉字蝠' },
          {
            actorKey: 'coronet_vanguard_lead',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '山地亲卫统领',
            speciesId: 'crobat',
            level: 28,
            x: 41,
            y: 22,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 2, max: 3 },
          { itemId: 'pp_ether', min: 3, max: 4 },
          { itemId: 'shard_blue', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(52, 42, 'cave_floor', 1, 'rock_peak', '天冠山腰古道 · 碎石祭坛');

      // Three-Tier Stepped Mountain Pass (`West height=1` -> `Mid height=2` -> `East Ridge height=3` -> `East Exit`)
      m.rect(2, 10, 23, 33, 'cave_floor', 1);
      m.rect(24, 9, 35, 34, 'snow', 2);
      m.rect(23, 20, 23, 24, 'stairs', 1);
      m.rect(36, 11, 45, 32, 'rock', 3);
      m.rect(35, 20, 35, 24, 'stairs', 2);
      m.rect(46, 17, 50, 27, 'cave_floor', 2);
      m.rect(45, 21, 45, 23, 'stairs', 2);

      // Northern Altar Plateau
      m.rect(23, 5, 31, 9, 'ruin', 2);
      m.prop(27, 6, 'statue_dragon');
      m.rect(2, 21, 22, 23, 'road', 1);

      // Craggy Mountain Walls framing the narrow snow-chokepoint
      for (let x = 4; x <= 48; x += 2) {
        m.prop(x, 8, 'snow_peak', true);
        m.prop(x, 35, 'snow_peak', true);
      }

      return m.finalize(BOOK2_MAPS[5], openedChests, solved);
    },
  },
];
