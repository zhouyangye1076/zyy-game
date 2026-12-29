import { assets } from '../engine/assets';
import { analyzePlayerHabits } from '../game/battleRandomizer';
import { resolveLiveCompanionIdentity } from '../game/companionStage';
import { navigateGrid2D, SinnohWorldEngine } from '../game/SinnohWorldEngine';
import { getAbility } from '../game/data/abilities';
import { CHARACTERS, getCharacterMugshot } from '../game/data/characters';
import { ITEMS, RECIPES } from '../game/data/items';
import { formatMoveCategoryShort, formatMovePowerBadge, getMove } from '../game/data/moves';
import { getEffectiveSpeed, getUnitArchetype } from '../tactics/combat';
import { SINNOH_MAPS, StoryDialogueLine } from '../game/data/sinnohWorld';
import {
  getAllRecallableMoves,
  getSpeciesArchetype,
  getSpeciesRoleTendencies,
  getUnlockedMoveIds,
  SPECIES,
} from '../game/data/species';
import {
  addItem,
  calcScaledStats,
  CampaignSaveData,
  CompanionProfileMeta,
  createNewCampaign,
  DIFFICULTY_META,
  evolveRosterMember,
  GameDifficulty,
  getRosterActiveMoveIds,
  MAX_ACTIVE_PARTY,
  recruitStoryPokemon,
  restPartyAtCamp,
  RosterPokemon,
  saveStore,
} from '../game/state';
import { TYPE_META } from '../tactics/typeChart';
import {
  ARCHETYPE_META,
  Facing,
  FIELD_SKILL_META,
  FieldSkill,
  getUnitFieldSkills,
  PokeType,
  ROLE_TENDENCY_META,
  RoleTendency,
  UnitArchetype,
} from '../tactics/types';

function typeTag(t: PokeType): string {
  const m = TYPE_META[t];
  return `<span class="type-tag" style="background:${m.color}">${m.cn}</span>`;
}

function archetypeTag(arch: UnitArchetype): string {
  const m = ARCHETYPE_META[arch];
  return `<span class="type-tag" style="background:${m.color}; border-color:#fff4a8;" title="${m.name}：${m.rule}">${m.tag}</span>`;
}

function roleTendencyTagsHTML(roles: RoleTendency[]): string {
  return roles
    .slice(0, 2)
    .map((r) => {
      const m = ROLE_TENDENCY_META[r];
      return `<span class="type-tag" style="background:${m.color}; border-color:#fff4a8;" title="${m.desc}">${m.tag}</span>`;
    })
    .join('');
}

function hmBadgesHTML(skills: FieldSkill[]): string {
  return skills
    .map((sk) => {
      const meta = FIELD_SKILL_META[sk];
      return `<span class="hm-tag" style="background:${meta.color}" title="${meta.name}">${meta.tag}</span>`;
    })
    .join(' ');
}

function pxCursor(active: boolean): string {
  return active ? '<span class="px-cursor-r"></span>' : '<span class="px-cursor-blank"></span>';
}

function speedLabel(spd: 1 | 1.5 | 2.5): string {
  return spd === 1 ? '1.0×' : spd === 1.5 ? '1.5×' : '2.5×';
}

function feStatCell(label: string, val: number, maxRef = 110, stage = 0): string {
  const pct = Math.max(10, Math.min(100, Math.round((val / maxRef) * 100)));
  const stageStr = stage > 0 ? `▲${stage}` : stage < 0 ? `▼${Math.abs(stage)}` : '';
  return `
    <div class="fe-stat-cell">
      <span class="fe-stat-lbl">${label}</span>
      <span class="fe-stat-val ${stage > 0 ? 'boosted' : ''}" style="${stage < 0 ? 'color:#88c8ff;' : ''}">${val}${stageStr}</span>
      <span class="fe-stat-gauge" style="width:${pct}%;"></span>
    </div>
  `;
}

export class PlatinumUIManager {
  public screen: 'title' | 'world' = 'title';
  public overlayModal: 'none' | 'start_menu' | 'camp' | 'travel' | 'dev' = 'none';

  /** Fire Emblem GBA style `1/2` ↔ `2/2` page toggle (`[Tab]`) */
  public sidebarDetailOpen = false;
  /** Pure-Keyboard Left Sidebar Focus Mode (`[C]` anywhere or `[Space]` Start Menu) */
  public sidebarFocusActive = false;
  private sidebarFocusId = '';
  private roamInspectUid = '';
  private roamCmdIdx = 0;

  /** Developer Stage-Select & Mechanic Sandbox State (`[F2]` / `调试`) */
  private devSelectedEncIdx = 0;
  private devAutoScaleSquad = true;
  private devSkipIntro = false;
  private devFocusZone: 'stages' | 'tools' = 'stages';
  private devToolIdx = 0;

  private titleBtnIdx = 0;
  private showSetup = false;
  private setupRow = 1;
  private setupConfirmCol = 1;
  private chosenHero: 'lucas' | 'dawn' = 'lucas';
  private chosenStarter: 'turtwig' | 'chimchar' | 'piplup' = 'chimchar';
  private chosenDifficulty: GameDifficulty = 'standard';

  private campTab: 'party' | 'relearn' | 'craft' | 'dex' = 'party';
  private selectedRosterUid = '';
  private selectedMovePreviewIdx = 0;
  private partyActionIdx = -1;
  private selectedRecallIdx = 0;
  private relearnPickingSlot = false;
  private relearnSlotIdx = 0;
  private selectedRecipeId = RECIPES[0].id;
  private selectedDexIdx = 0;
  private selectedTravelIdx = 0;

  private toastMsg = '';
  private toastTimer: number | null = null;

  constructor(
    private root: HTMLElement,
    private sidebarRoot: HTMLElement,
    private callbacks: {
      getSave: () => CampaignSaveData | null;
      startWorldWithSave: (s: CampaignSaveData) => void;
      getWorld: () => SinnohWorldEngine | null;
      returnToTitle: () => void;
      onLayoutChanged: () => void;
      playSfx: (name: 'cursor' | 'confirm' | 'cancel' | 'evolve' | 'heal' | 'victory') => void;
      setBGM: (track: 'title' | 'overworld' | 'camp') => void;
      toggleMute: () => boolean;
      isMuted: () => boolean;
      toggleFullscreen: () => void;
      isFullscreen: () => boolean;
    }
  ) {}

  public showTitle() {
    this.screen = 'title';
    this.overlayModal = 'none';
    this.sidebarFocusActive = false;
    this.showSetup = false;
    this.titleBtnIdx = 0;
    this.sidebarRoot.classList.remove('kb-focused');
    this.sidebarRoot.classList.add('hidden');
    this.callbacks.onLayoutChanged();
    this.callbacks.setBGM('title');
    this.render();
  }

  public showWorld() {
    this.screen = 'world';
    this.overlayModal = 'none';
    this.sidebarFocusActive = false;
    this.sidebarRoot.classList.remove('hidden');
    this.callbacks.onLayoutChanged();
    const w = this.callbacks.getWorld();
    if (w) w.uiModalOpen = false;
    this.render();
  }

  public toggleSidebarDetail() {
    this.sidebarDetailOpen = !this.sidebarDetailOpen;
    this.callbacks.playSfx('cursor');
    this.render();
  }

  private getRoamDisplayParty(w: SinnohWorldEngine, save: CampaignSaveData): RosterPokemon[] {
    const nextDetEnc = w.currentMap.encounters.find(
      (e) => !save.clearedEncounters.includes(e.id) && Boolean(e.detachment)
    );
    const activeDet = nextDetEnc?.detachment;
    const nonMissing = save.roster.filter((r) => !r.temporarilyMissing);
    const activeParty = activeDet?.deployAllRoster
      ? nonMissing
      : activeDet?.assignedCompanionIds?.length
      ? nonMissing.filter((r) => activeDet.assignedCompanionIds!.includes(r.companionId ?? ''))
      : nonMissing.filter((r) => r.inParty);
    return activeParty.length > 0 ? activeParty : nonMissing.filter((r) => r.inParty);
  }

  public cycleRoamInspected(delta: -1 | 1) {
    const w = this.callbacks.getWorld();
    const save = this.callbacks.getSave();
    if (!w || !save) return;
    const list = this.getRoamDisplayParty(w, save).slice(0, 15);
    if (list.length === 0) return;
    const curIdx = Math.max(0, list.findIndex((r) => r.uid === this.roamInspectUid));
    const next = list[(curIdx + delta + list.length) % list.length];
    if (next) {
      this.roamInspectUid = next.uid;
      this.callbacks.playSfx('cursor');
      this.render();
    }
  }

  private getSidebarFocusRows(w: SinnohWorldEngine, save: CampaignSaveData): string[][] {
    if (w.worldPhase === 'free_roam') {
      const rows: string[][] = [['sb-diff', 'sb-dev', 'sb-speed']];
      const shown = this.getRoamDisplayParty(w, save).slice(0, 15);
      for (let i = 0; i < shown.length; i += 5) {
        rows.push(shown.slice(i, i + 5).map((rp) => `mon:${rp.uid}`));
      }
      rows.push(['sb-toggle-detail']);
      rows.push(['sb-open-party', 'sb-open-craft']);
      rows.push(['sb-open-map', 'sb-open-dex']);
      rows.push(['sb-rest-now', 'sb-fs', 'sb-go-title']);
      return rows;
    }
    return [
      ['bt-diff', 'bt-dev', 'bt-speed'],
      ['bt-sb-detail'],
      ['bt-next', 'bt-end'],
      ['bt-fs', 'bt-quit'],
    ];
  }

  public toggleSidebarFocus(preferredId?: string) {
    if (this.overlayModal !== 'none') return;
    if (this.sidebarFocusActive) {
      this.sidebarFocusActive = false;
      this.callbacks.playSfx('cancel');
      this.render();
      return;
    }
    const w = this.callbacks.getWorld();
    if (!w) return;
    this.sidebarFocusActive = true;
    this.sidebarFocusId =
      preferredId ?? (w.worldPhase === 'free_roam' ? 'sb-open-party' : 'bt-next');
    if (this.sidebarFocusId === 'sb-open-party') this.roamCmdIdx = 0;
    this.callbacks.playSfx('cursor');
    this.render();
  }

  public handleSidebarFocusKey(
    key: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'A' | 'B' | 'START'
  ) {
    const w = this.callbacks.getWorld();
    const save = this.callbacks.getSave();
    if (!w || !save) {
      this.sidebarFocusActive = false;
      return;
    }
    if (key === 'B' || key === 'START') {
      this.sidebarFocusActive = false;
      this.callbacks.playSfx('cancel');
      this.render();
      return;
    }

    const rows = this.getSidebarFocusRows(w, save);
    let rIdx = 0;
    let cIdx = 0;
    let found = false;
    for (let r = 0; r < rows.length; r++) {
      const c = rows[r].indexOf(this.sidebarFocusId);
      if (c >= 0) {
        rIdx = r;
        cIdx = c;
        found = true;
        break;
      }
    }
    if (!found) {
      this.sidebarFocusId = w.worldPhase === 'free_roam' ? 'sb-open-party' : 'bt-next';
      for (let r = 0; r < rows.length; r++) {
        const c = rows[r].indexOf(this.sidebarFocusId);
        if (c >= 0) {
          rIdx = r;
          cIdx = c;
          break;
        }
      }
    }

    if (key === 'LEFT' || key === 'RIGHT' || key === 'UP' || key === 'DOWN') {
      if (key === 'LEFT') {
        cIdx = (cIdx - 1 + rows[rIdx].length) % rows[rIdx].length;
      } else if (key === 'RIGHT') {
        cIdx = (cIdx + 1) % rows[rIdx].length;
      } else if (key === 'UP') {
        rIdx = (rIdx - 1 + rows.length) % rows.length;
        cIdx = Math.min(cIdx, rows[rIdx].length - 1);
      } else if (key === 'DOWN') {
        rIdx = (rIdx + 1) % rows.length;
        cIdx = Math.min(cIdx, rows[rIdx].length - 1);
      }
      this.sidebarFocusId = rows[rIdx][cIdx];
      if (this.sidebarFocusId.startsWith('mon:')) {
        this.roamInspectUid = this.sidebarFocusId.slice(4);
      }
      const cmdMap: Record<string, number> = {
        'sb-open-party': 0,
        'sb-open-craft': 1,
        'sb-open-map': 2,
        'sb-open-dex': 3,
      };
      if (cmdMap[this.sidebarFocusId] !== undefined) {
        this.roamCmdIdx = cmdMap[this.sidebarFocusId];
      }
      this.callbacks.playSfx('cursor');
      this.render();
      return;
    }

    if (key === 'A') {
      if (this.sidebarFocusId.startsWith('mon:')) {
        const uid = this.sidebarFocusId.slice(4);
        this.roamInspectUid = uid;
        this.selectedRosterUid = uid;
        this.partyActionIdx = -1;
        this.sidebarFocusActive = false;
        this.callbacks.playSfx('confirm');
        this.openCampOverlay('party');
        return;
      }
      const closeAfter = new Set([
        'sb-open-party',
        'sb-open-craft',
        'sb-open-map',
        'sb-open-dex',
        'sb-dev',
        'sb-go-title',
        'bt-dev',
        'bt-next',
        'bt-end',
        'bt-quit',
      ]);
      const targetId = this.sidebarFocusId;
      if (closeAfter.has(targetId)) {
        this.sidebarFocusActive = false;
      }
      this.sidebarRoot.querySelector<HTMLElement>(`#${targetId}`)?.click();
      if (!closeAfter.has(targetId)) {
        this.render();
      }
    }
  }

  private applySidebarFocusHighlight() {
    this.sidebarRoot.classList.toggle('kb-focused', this.sidebarFocusActive);
    if (!this.sidebarFocusActive || !this.sidebarFocusId) return;
    const el = this.sidebarFocusId.startsWith('mon:')
      ? this.sidebarRoot.querySelector<HTMLElement>(`[data-sbmon="${this.sidebarFocusId.slice(4)}"]`)
      : this.sidebarRoot.querySelector<HTMLElement>(`#${this.sidebarFocusId}`);
    if (el) {
      el.classList.add('kb-focus-target');
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  public syncLiveCombatHPBar(b: SinnohWorldEngine) {
    const rawHovered = b.getHoveredUnit();
    const ownFocus =
      b.activeUnit && b.activeUnit.team !== 'enemy'
        ? b.activeUnit
        : rawHovered && rawHovered.team !== 'enemy'
        ? rawHovered
        : b.units.find((u) => u.team === 'player' && u.hp > 0);
    if (!ownFocus) return;
    const fillEl = this.sidebarRoot.querySelector<HTMLElement>('#live-unit-hp-fill');
    const txtEl = this.sidebarRoot.querySelector<HTMLElement>('#live-unit-hp-txt');
    if (!fillEl || !txtEl) return;
    const shownHp = Math.max(0, Math.round(ownFocus.displayHp ?? ownFocus.hp));
    const pct = Math.max(0, Math.min(100, Math.round((shownHp / ownFocus.maxHp) * 100)));
    const barCol = pct > 50 ? 'var(--hp-green)' : pct > 22 ? 'var(--hp-amber)' : 'var(--hp-red)';
    fillEl.style.width = `${pct}%`;
    fillEl.style.backgroundColor = barCol;
    txtEl.textContent = `${shownHp}/${ownFocus.maxHp}`;
  }

  public handleTitleKey(key: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'A' | 'B') {
    const hasSave = saveStore.exists();
    if (!this.showSetup) {
      const btnCount = hasSave ? 2 : 1;
      if (key === 'LEFT' || key === 'UP') {
        this.titleBtnIdx = (this.titleBtnIdx - 1 + btnCount) % btnCount;
        this.callbacks.playSfx('cursor');
        this.render();
      } else if (key === 'RIGHT' || key === 'DOWN') {
        this.titleBtnIdx = (this.titleBtnIdx + 1) % btnCount;
        this.callbacks.playSfx('cursor');
        this.render();
      } else if (key === 'A') {
        if (hasSave && this.titleBtnIdx === 0) {
          const loaded = saveStore.load();
          if (loaded) {
            this.callbacks.playSfx('confirm');
            this.callbacks.startWorldWithSave(loaded);
          }
        } else {
          this.callbacks.playSfx('confirm');
          this.showSetup = true;
          this.setupRow = 1;
          this.setupConfirmCol = 1;
          this.render();
        }
      }
      return;
    }

    const heroes: ('lucas' | 'dawn')[] = ['lucas', 'dawn'];
    const starters: ('turtwig' | 'chimchar' | 'piplup')[] = ['turtwig', 'chimchar', 'piplup'];
    const diffs: GameDifficulty[] = ['story', 'standard', 'veteran', 'lunatic'];

    if (key === 'B') {
      this.callbacks.playSfx('cancel');
      this.showSetup = false;
      this.render();
      return;
    }
    if (key === 'UP') {
      this.setupRow = (this.setupRow + 3) % 4;
      this.callbacks.playSfx('cursor');
      this.render();
      return;
    }
    if (key === 'DOWN') {
      this.setupRow = (this.setupRow + 1) % 4;
      this.callbacks.playSfx('cursor');
      this.render();
      return;
    }
    if (key === 'LEFT' || key === 'RIGHT') {
      if (this.setupRow === 0) {
        const idx = heroes.indexOf(this.chosenHero);
        this.chosenHero = heroes[navigateGrid2D(idx, 2, 2, key)];
      } else if (this.setupRow === 1) {
        const idx = starters.indexOf(this.chosenStarter);
        this.chosenStarter = starters[navigateGrid2D(idx, 3, 3, key)];
      } else if (this.setupRow === 2) {
        const idx = diffs.indexOf(this.chosenDifficulty);
        this.chosenDifficulty = diffs[navigateGrid2D(idx, 4, 4, key)];
      } else {
        this.setupConfirmCol = navigateGrid2D(this.setupConfirmCol, 2, 2, key);
      }
      this.callbacks.playSfx('cursor');
      this.render();
      return;
    }
    if (key === 'A') {
      if (this.setupRow === 3 && this.setupConfirmCol === 0) {
        this.callbacks.playSfx('cancel');
        this.showSetup = false;
        this.render();
      } else if (this.setupRow < 3) {
        this.setupRow++;
        this.setupConfirmCol = 1;
        this.callbacks.playSfx('confirm');
        this.render();
      } else {
        this.callbacks.playSfx('victory');
        const created = createNewCampaign(this.chosenHero, this.chosenStarter, this.chosenDifficulty);
        this.callbacks.startWorldWithSave(created);
      }
    }
  }

  public handleModalKey(
    key: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'A' | 'B' | 'L' | 'R' | 'SELECT'
  ) {
    const save = this.callbacks.getSave();
    const w = this.callbacks.getWorld();

    if (key === 'B') {
      if (this.overlayModal === 'camp' && this.campTab === 'relearn' && this.relearnPickingSlot) {
        this.relearnPickingSlot = false;
        this.callbacks.playSfx('cancel');
        this.render();
        return;
      }
      this.callbacks.playSfx('cancel');
      if (save) saveStore.save(save);
      this.closeOverlay();
      return;
    }

    if (this.overlayModal === 'dev') {
      const flatEncs = this.getFlatEncounterStages();
      const toolEls = Array.from(this.root.querySelectorAll<HTMLElement>('[data-devtool]'));
      if (key === 'LEFT' || key === 'RIGHT' || key === 'SELECT') {
        this.devFocusZone = this.devFocusZone === 'stages' ? 'tools' : 'stages';
        if (this.devToolIdx >= toolEls.length) this.devToolIdx = 0;
        this.callbacks.playSfx('cursor');
        this.render();
      } else if (this.devFocusZone === 'stages') {
        if (key === 'UP') {
          this.devSelectedEncIdx = (this.devSelectedEncIdx - 1 + flatEncs.length) % flatEncs.length;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'DOWN') {
          this.devSelectedEncIdx = (this.devSelectedEncIdx + 1) % flatEncs.length;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'A') {
          const picked = flatEncs[this.devSelectedEncIdx];
          if (picked) this.executeDevJumpEncounter(picked.mapId, picked.encId, true);
        }
      } else if (toolEls.length > 0) {
        if (key === 'UP') {
          this.devToolIdx = (this.devToolIdx - 1 + toolEls.length) % toolEls.length;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'DOWN') {
          this.devToolIdx = (this.devToolIdx + 1) % toolEls.length;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'A') {
          const target = toolEls[this.devToolIdx];
          if (target) {
            target.click();
            if (this.overlayModal === 'dev') this.render();
          }
        }
      }
      return;
    }

    if (!save) return;

    if (this.overlayModal === 'travel' && w) {
      if (key === 'UP' || key === 'LEFT') {
        this.selectedTravelIdx = (this.selectedTravelIdx - 1 + SINNOH_MAPS.length) % SINNOH_MAPS.length;
        this.callbacks.playSfx('cursor');
        this.render();
      } else if (key === 'DOWN' || key === 'RIGHT') {
        this.selectedTravelIdx = (this.selectedTravelIdx + 1) % SINNOH_MAPS.length;
        this.callbacks.playSfx('cursor');
        this.render();
      } else if (key === 'A') {
        const picked = SINNOH_MAPS[this.selectedTravelIdx];
        const pending = w.getPrimaryPendingEncounter();
        if (pending && picked && picked.id !== w.currentMap.id) {
          this.callbacks.playSfx('cancel');
          this.toast(`战线封锁中：请先平定本境【${pending.name}】（调试跳关请按 F2）`);
        } else if (picked && save.unlockedMaps.includes(picked.id) && picked.id !== w.currentMap.id) {
          this.closeOverlay();
          w.travelToMap(picked.id);
        } else {
          this.callbacks.playSfx('cancel');
        }
      }
      return;
    }

    if (this.overlayModal === 'camp') {
      const tabs: ('party' | 'relearn' | 'craft' | 'dex')[] = ['party', 'relearn', 'craft', 'dex'];
      if (key === 'L' || key === 'R') {
        const ti = tabs.indexOf(this.campTab);
        this.campTab = tabs[(ti + (key === 'R' ? 1 : tabs.length - 1)) % tabs.length];
        this.relearnPickingSlot = false;
        this.callbacks.playSfx('cursor');
        this.render();
        return;
      }

      if (this.campTab === 'party') {
        const curIdx = Math.max(0, save.roster.findIndex((r) => r.uid === this.selectedRosterUid));
        const cur = save.roster[curIdx];
        const actBtns = Array.from(
          this.root.querySelectorAll<HTMLButtonElement>('#camp-party-actions button:not([disabled])')
        );
        if (this.partyActionIdx < 0 || this.partyActionIdx >= actBtns.length) {
          const depIdx = actBtns.findIndex((b) => b.id === 'camp-deploy');
          this.partyActionIdx = depIdx >= 0 ? depIdx : 0;
        }

        if (key === 'UP' || key === 'DOWN') {
          const nextIdx = navigateGrid2D(curIdx, save.roster.length, 1, key);
          this.selectedRosterUid = save.roster[nextIdx]?.uid ?? this.selectedRosterUid;
          this.selectedMovePreviewIdx = 0;
          this.selectedRecallIdx = 0;
          this.partyActionIdx = -1;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'LEFT' || key === 'RIGHT') {
          if (actBtns.length > 0) {
            this.partyActionIdx =
              (this.partyActionIdx + (key === 'RIGHT' ? 1 : actBtns.length - 1)) % actBtns.length;
            this.callbacks.playSfx('cursor');
            this.render();
          }
        } else if (key === 'SELECT' && cur) {
          const mLen = Math.max(1, getRosterActiveMoveIds(cur).length);
          this.selectedMovePreviewIdx = (this.selectedMovePreviewIdx + 1) % mLen;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'A') {
          const focusedBtn = actBtns[this.partyActionIdx];
          if (focusedBtn) {
            focusedBtn.click();
          } else {
            this.toggleDeployMember(save, cur);
          }
        }
      } else if (this.campTab === 'relearn') {
        const cur = save.roster.find((r) => r.uid === this.selectedRosterUid) ?? save.roster[0];
        if (!cur) return;
        const activeMoves = getRosterActiveMoveIds(cur);
        const recallList = getAllRecallableMoves(cur.speciesId, cur.level, cur.bonusMoves).filter(
          (e) => !activeMoves.includes(e.moveId)
        );
        if (this.relearnPickingSlot) {
          if (key === 'UP' || key === 'DOWN') {
            this.relearnSlotIdx = navigateGrid2D(
              this.relearnSlotIdx,
              Math.max(1, activeMoves.length),
              1,
              key
            );
            this.callbacks.playSfx('cursor');
            this.render();
          } else if (key === 'A' && recallList.length > 0) {
            const pickedMove = recallList[this.selectedRecallIdx] ?? recallList[0];
            this.relearnPickingSlot = false;
            this.applyRecallMoveToSlot(save, cur, pickedMove.moveId, this.relearnSlotIdx);
          }
          return;
        }
        if (key === 'UP' || key === 'DOWN') {
          if (recallList.length > 0) {
            this.selectedRecallIdx = navigateGrid2D(this.selectedRecallIdx, recallList.length, 1, key);
            this.callbacks.playSfx('cursor');
            this.render();
          }
        } else if (key === 'LEFT' || key === 'RIGHT') {
          const curIdx = Math.max(0, save.roster.findIndex((r) => r.uid === this.selectedRosterUid));
          const nextIdx =
            (curIdx + (key === 'RIGHT' ? 1 : save.roster.length - 1)) % save.roster.length;
          this.selectedRosterUid = save.roster[nextIdx]?.uid ?? this.selectedRosterUid;
          this.selectedRecallIdx = 0;
          this.relearnPickingSlot = false;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'A' && recallList.length > 0) {
          const pickedMove = recallList[this.selectedRecallIdx] ?? recallList[0];
          if (activeMoves.length < 4) {
            this.applyRecallMoveToSlot(save, cur, pickedMove.moveId, activeMoves.length);
          } else {
            this.relearnPickingSlot = true;
            this.relearnSlotIdx = 0;
            this.callbacks.playSfx('confirm');
            this.render();
          }
        }
      } else if (this.campTab === 'craft') {
        const curIdx = Math.max(0, RECIPES.findIndex((r) => r.id === this.selectedRecipeId));
        if (key === 'UP' || key === 'DOWN') {
          const nextIdx = navigateGrid2D(curIdx, RECIPES.length, 1, key);
          this.selectedRecipeId = RECIPES[nextIdx].id;
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'LEFT' || key === 'RIGHT') {
          const ti = tabs.indexOf(this.campTab);
          this.campTab = tabs[(ti + (key === 'RIGHT' ? 1 : tabs.length - 1)) % tabs.length];
          this.callbacks.playSfx('cursor');
          this.render();
        } else if (key === 'A') {
          this.tryCraftSelectedRecipe(save);
        }
      } else if (this.campTab === 'dex') {
        const allCount = Object.keys(SPECIES).length;
        if (key === 'UP' || key === 'DOWN' || key === 'LEFT' || key === 'RIGHT') {
          this.selectedDexIdx = navigateGrid2D(this.selectedDexIdx, allCount, 5, key);
          this.callbacks.playSfx('cursor');
          this.render();
        }
      }
    }
  }

  public toggleStartMenu() {
    if (this.overlayModal !== 'none') {
      this.closeOverlay();
      return;
    }
    const w = this.callbacks.getWorld();
    this.toggleSidebarFocus(w?.worldPhase === 'tactical_battle' ? 'bt-end' : 'sb-open-party');
  }

  public openCampOverlay(tab: 'party' | 'relearn' | 'craft' | 'dex' = 'party') {
    const save = this.callbacks.getSave();
    if (!save) return;
    this.sidebarFocusActive = false;
    this.campTab = tab;
    this.partyActionIdx = -1;
    this.relearnPickingSlot = false;
    this.overlayModal = 'camp';
    if (save.roster.length > 0 && !save.roster.some((r) => r.uid === this.selectedRosterUid)) {
      this.selectedRosterUid = save.roster[0].uid;
    }
    const w = this.callbacks.getWorld();
    if (w) w.uiModalOpen = true;
    this.render();
  }

  public openTravelOverlay() {
    this.sidebarFocusActive = false;
    this.overlayModal = 'travel';
    const w = this.callbacks.getWorld();
    if (w) {
      w.uiModalOpen = true;
      const curIdx = SINNOH_MAPS.findIndex((m) => m.id === w.currentMap.id);
      if (curIdx >= 0) this.selectedTravelIdx = curIdx;
    }
    this.render();
  }

  public toggleDevOverlay() {
    if (this.overlayModal === 'dev') {
      this.callbacks.playSfx('cancel');
      this.closeOverlay();
    } else {
      this.callbacks.playSfx('confirm');
      this.sidebarFocusActive = false;
      this.devFocusZone = 'stages';
      this.overlayModal = 'dev';
      const w = this.callbacks.getWorld();
      if (w) {
        w.uiModalOpen = true;
        const flat = this.getFlatEncounterStages();
        const activeId = w.activeEncounter?.id;
        const matchIdx = activeId
          ? flat.findIndex((f) => f.encId === activeId)
          : flat.findIndex((f) => f.mapId === w.currentMap.id);
        if (matchIdx >= 0) this.devSelectedEncIdx = matchIdx;
      }
      this.render();
    }
  }

  public closeOverlay() {
    this.overlayModal = 'none';
    const w = this.callbacks.getWorld();
    if (w) {
      w.uiModalOpen = false;
      w.refreshFollowerAfterCampChange();
    }
    this.render();
  }

  public toast(msg: string) {
    this.toastMsg = msg;
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.render();
    this.toastTimer = window.setTimeout(() => {
      this.toastMsg = '';
      this.render();
    }, 3200);
  }

  public render() {
    const toastHTML = this.toastMsg
      ? `<div class="poke-white-box retro-toast">${this.toastMsg}</div>`
      : '';

    if (this.screen === 'title') {
      this.sidebarRoot.classList.add('hidden');
      if (this.overlayModal === 'dev') {
        this.renderDevModal(toastHTML);
      } else {
        this.renderTitle(toastHTML);
      }
      return;
    }

    this.sidebarRoot.classList.remove('hidden');
    const w = this.callbacks.getWorld();
    const save = this.callbacks.getSave();
    if (!w || !save) return;

    if (w.worldPhase === 'free_roam') {
      this.renderFreeRoamSidebar(w, save);
    } else {
      this.renderBattleSidebar(w, save);
    }

    if (this.overlayModal === 'dev') {
      this.renderDevModal(toastHTML);
      return;
    }

    if (this.overlayModal === 'camp') {
      this.renderCampModal(toastHTML);
      return;
    }

    if (this.overlayModal === 'travel') {
      this.renderTravelModal(toastHTML);
      return;
    }

    if (w.worldPhase === 'free_roam') {
      this.renderFreeRoamStageOverlay(w, save, toastHTML);
    } else {
      this.renderBattleStageOverlay(w, save, toastHTML);
    }
  }

  // ==========================================================================
  // LEFT GBA TACTICAL SIDEBAR — FREE ROAM (Fire Emblem Blue Stat Card + Emerald 2x2 Menu!)
  // ==========================================================================
  private renderFreeRoamSidebar(w: SinnohWorldEngine, save: CampaignSaveData) {
    const nextDetEnc = w.currentMap.encounters.find(
      (e) => !save.clearedEncounters.includes(e.id) && Boolean(e.detachment)
    );
    const activeDet = nextDetEnc?.detachment;
    const nonMissing = save.roster.filter((r) => !r.temporarilyMissing);
    const activeParty = activeDet?.deployAllRoster
      ? nonMissing
      : activeDet?.assignedCompanionIds?.length
      ? nonMissing.filter((r) => activeDet.assignedCompanionIds!.includes(r.companionId ?? ''))
      : nonMissing.filter((r) => r.inParty);
    const displayParty = activeParty.length > 0 ? activeParty : nonMissing.filter((r) => r.inParty);

    if (!this.roamInspectUid || !displayParty.some((r) => r.uid === this.roamInspectUid)) {
      this.roamInspectUid = displayParty[0]?.uid ?? save.roster[0]?.uid ?? '';
    }
    const inspected = save.roster.find((r) => r.uid === this.roamInspectUid) ?? displayParty[0];

    let unitPanelHTML = '';
    if (inspected) {
      const sp = SPECIES[inspected.speciesId];
      const ab = getAbility(sp.abilityId);
      const st = calcScaledStats(inspected.speciesId, inspected.level);
      const hm = getUnitFieldSkills({
        speciesId: sp.id,
        types: sp.types,
        moveMode: sp.moveMode,
        abilityId: sp.abilityId,
      });
      const shownMoves = getRosterActiveMoveIds(inspected);
      const roleTags = getSpeciesRoleTendencies(sp.id, inspected.bondGroup, false);

      const statRef = Math.max(15, Math.round(inspected.level * 1.55 + 8));
      const fixedMoveSlots = [0, 1, 2, 3].map((i) => shownMoves[i] ?? null);
      unitPanelHTML = `
        <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:5px; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:2px solid #5880d0; padding-bottom:2px;">
            <span class="px-24" style="color:var(--fe-gold); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${inspected.nickname ?? sp.name}</span>
            <span class="px-24" style="flex-shrink:0;">Lv ${inspected.level}</span>
          </div>

          <div style="display:flex; gap:8px; align-items:center;">
            <div class="gba-striped-mug">
              <img src="${assets.getHGSSPortraitUrl(sp.dexNo)}" alt="" />
            </div>
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;">
              <div class="sb-mini-tags">
                ${roleTendencyTagsHTML(roleTags)}
                ${sp.types.map(typeTag).join('')}
                ${hmBadgesHTML(hm)}
              </div>
              <div class="gba-hp-plate" style="padding:2px 5px;">
                <span class="gba-hp-label" style="font-size:20px;">HP</span>
                <div class="gba-hp-track">
                  <div class="gba-hp-fill" style="width:100%; background-color:var(--hp-green);"></div>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:20px; line-height:1.1;">
                <span>${st.maxHp}/${st.maxHp}</span>
                <span style="color:var(--fe-gold);">E ${inspected.exp}</span>
              </div>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; background:#162a64; padding:2px 8px; cursor:pointer; font-size:20px;" id="sb-toggle-detail">
            <span style="color:var(--fe-gold);">◀ ${this.sidebarDetailOpen ? '招式·装备 [Tab]' : '基础能力 [Tab]'} ▶</span>
            <span>${this.sidebarDetailOpen ? '2/2' : '1/2'}</span>
          </div>

          <div class="sb-detail-stage">
            ${
              !this.sidebarDetailOpen
                ? `
                <div class="fe-stat-grid">
                  ${feStatCell('物攻', st.atk, statRef)}
                  ${feStatCell('特攻', st.spAtk, statRef)}
                  ${feStatCell('物防', st.def, statRef)}
                  ${feStatCell('特防', st.spDef, statRef)}
                  ${feStatCell('速度', st.spd, statRef)}
                  ${feStatCell('移动', sp.moveRange, 8)}
                </div>
                <div style="display:flex; justify-content:space-between; font-size:20px; white-space:nowrap;">
                  <span style="color:var(--fe-gold);">特性</span>
                  <span>${ab.name}</span>
                </div>`
                : `
                <div class="gba-move-list">
                  ${fixedMoveSlots
                    .map((mId) => {
                      if (!mId) {
                        return `<div class="gba-move-row" style="opacity:0.45;"><span>—</span><span>—</span></div>`;
                      }
                      const mv = getMove(mId);
                      const pp = inspected.movePPs[mId] ?? mv.maxPP;
                      return `
                      <div class="gba-move-row">
                        <span style="display:flex; align-items:center; gap:4px; min-width:0; overflow:hidden;"><span class="sb-mini-tags">${typeTag(mv.type)}</span><span>${mv.name}</span></span>
                        <span style="flex-shrink:0;">${formatMovePowerBadge(mv, sp.abilityId)}·${formatMoveCategoryShort(mv)} ${pp}/${mv.maxPP}</span>
                      </div>`;
                    })
                    .join('')}
                </div>
                <div style="display:flex; justify-content:space-between; font-size:20px; white-space:nowrap;">
                  <span style="color:var(--fe-gold);">携带</span>
                  <span>${inspected.heldItem ? ITEMS[inspected.heldItem]?.name : '无'}</span>
                </div>`
            }
          </div>
        </div>
      `;
    }

    const shortMapName = w.currentMap.name.split('·')[0].trim();
    const diffKey: GameDifficulty = save.difficulty ?? 'standard';
    const diffInfo = DIFFICULTY_META[diffKey] ?? DIFFICULTY_META.standard;

    this.sidebarRoot.innerHTML = `
      <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:3px; overflow:hidden;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
          <span class="px-24" style="color:var(--fe-gold); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${shortMapName}</span>
          <div style="display:flex; gap:3px; flex-shrink:0;">
            <button class="poke-btn poke-btn-sm" id="sb-diff" style="background:${diffInfo.color}; color:#fff;" title="切换战记难度：${diffInfo.desc}">${diffInfo.shortTag}</button>
            <button class="poke-btn poke-btn-blue poke-btn-sm" id="sb-dev" title="开发者快速选关 [F2]">调试</button>
            <button class="poke-btn poke-btn-sm" id="sb-speed">${speedLabel(w.gameSpeed)}</button>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:20px; line-height:1.15;">
          <span>徽章 ${save.badges.length}/8</span>
          <span>${
            activeDet?.deployAllRoster
              ? `全军会师 ${displayParty.length}骑`
              : activeDet
              ? `支队 ${displayParty.length}骑 / 总${nonMissing.length}`
              : `同行 ${displayParty.length}/${MAX_ACTIVE_PARTY}`
          }</span>
        </div>
        ${
          activeDet
            ? `<div style="border-top:2px solid #486cb8; padding-top:2px; display:flex; justify-content:space-between; align-items:center; font-size:20px; white-space:nowrap;">
                <span style="color:#ffd868; overflow:hidden; text-overflow:ellipsis;">◆ ${activeDet.squadName}</span>
                <span style="color:#98ffc8; flex-shrink:0;">[${activeDet.missionType}]</span>
              </div>`
            : ''
        }
      </div>

      <div class="sb-party-grid">
        ${displayParty
          .slice(0, 15)
          .map((rp) => {
            const rsp = SPECIES[rp.speciesId];
            const sel = rp.uid === inspected?.uid;
            return `
            <div class="sb-party-chip ${sel ? 'selected' : ''}" data-sbmon="${rp.uid}" title="${rp.nickname ?? rsp.name} Lv.${rp.level}">
              <img src="${assets.getHGSSPortraitUrl(rsp.dexNo)}" alt="" />
              <span class="sb-party-lv">${rp.level}</span>
            </div>`;
          })
          .join('')}
      </div>

      ${unitPanelHTML}

      <div class="poke-cmd-box" style="display:flex; flex-direction:column; gap:5px;">
        <div class="poke-2x2-grid">
          <button class="poke-2x2-item" id="sb-open-party" data-rcmd="0">${pxCursor(this.roamCmdIdx === 0)}<span>宝可梦</span></button>
          <button class="poke-2x2-item" id="sb-open-craft" data-rcmd="1">${pxCursor(this.roamCmdIdx === 1)}<span>背包</span></button>
          <button class="poke-2x2-item" id="sb-open-map" data-rcmd="2">${pxCursor(this.roamCmdIdx === 2)}<span>地图</span></button>
          <button class="poke-2x2-item" id="sb-open-dex" data-rcmd="3">${pxCursor(this.roamCmdIdx === 3)}<span>图鉴</span></button>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px; border-top:2px solid #c0cce0; padding-top:4px;">
          <button class="poke-btn poke-btn-green poke-btn-sm" id="sb-rest-now">休整</button>
          <button class="poke-btn poke-btn-sm" id="sb-fs">${this.callbacks.isFullscreen() ? '窗口' : '全屏'}</button>
          <button class="poke-btn poke-btn-red poke-btn-sm" id="sb-go-title">标题</button>
        </div>
        <div style="text-align:center; color:#486078; font-size:18px; line-height:1.1; white-space:nowrap; border-top:1px dashed #b8c8d8; padding-top:2px;">
          ${this.sidebarFocusActive ? '★ 左栏操控 [方向键·Z确定·X返回]' : '[C/空格]操控左栏 · [Q/E]切伙伴'}
        </div>
      </div>
    `;

    this.sidebarRoot.querySelector('#sb-diff')?.addEventListener('click', () => this.cycleCampaignDifficulty(save));
    this.sidebarRoot.querySelector('#sb-dev')?.addEventListener('click', () => this.toggleDevOverlay());
    this.sidebarRoot.querySelector('#sb-speed')?.addEventListener('click', () => w.cycleGameSpeed());
    this.sidebarRoot.querySelector('#sb-toggle-detail')?.addEventListener('click', () => this.toggleSidebarDetail());
    this.sidebarRoot.querySelector('#sb-fs')?.addEventListener('click', () => {
      this.callbacks.toggleFullscreen();
      this.render();
    });

    this.sidebarRoot.querySelectorAll<HTMLElement>('[data-sbmon]').forEach((el) => {
      el.addEventListener('click', () => {
        this.roamInspectUid = el.dataset.sbmon!;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.sidebarRoot.querySelectorAll<HTMLElement>('[data-rcmd]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        this.roamCmdIdx = Number(el.dataset.rcmd);
      });
    });

    this.sidebarRoot.querySelector('#sb-open-party')?.addEventListener('click', () => {
      this.roamCmdIdx = 0;
      this.callbacks.playSfx('confirm');
      this.openCampOverlay('party');
    });
    this.sidebarRoot.querySelector('#sb-open-craft')?.addEventListener('click', () => {
      this.roamCmdIdx = 1;
      this.callbacks.playSfx('confirm');
      this.openCampOverlay('craft');
    });
    this.sidebarRoot.querySelector('#sb-open-map')?.addEventListener('click', () => {
      this.roamCmdIdx = 2;
      this.callbacks.playSfx('confirm');
      this.openTravelOverlay();
    });
    this.sidebarRoot.querySelector('#sb-open-dex')?.addEventListener('click', () => {
      this.roamCmdIdx = 3;
      this.callbacks.playSfx('confirm');
      this.openCampOverlay('dex');
    });
    this.sidebarRoot.querySelector('#sb-rest-now')?.addEventListener('click', () => {
      restPartyAtCamp(save);
      this.callbacks.playSfx('heal');
      this.toast('全队 HP 与 PP 已全部恢复！');
    });
    this.sidebarRoot.querySelector('#sb-go-title')?.addEventListener('click', () => {
      this.callbacks.playSfx('cancel');
      this.callbacks.returnToTitle();
    });
    this.applySidebarFocusHighlight();
  }

  // ==========================================================================
  // LEFT GBA TACTICAL SIDEBAR — BATTLE MODE (Images 1, 2, 3, 5 Exact Typography!)
  // ==========================================================================
  private renderBattleSidebar(b: SinnohWorldEngine, save: CampaignSaveData) {
    const allyAlive = b.units.filter((u) => u.team !== 'enemy' && u.hp > 0).length;
    const enemyAlive = b.units.filter((u) => u.team === 'enemy' && u.hp > 0).length;
    const rawHovered = b.getHoveredUnit();
    // Left Sidebar stays locked on OUR operating unit (Enemy targets display in the Upper-Right Tactical Dock!)
    const hovered =
      b.activeUnit && b.activeUnit.team !== 'enemy'
        ? b.activeUnit
        : rawHovered && rawHovered.team !== 'enemy'
        ? rawHovered
        : b.units.find((u) => u.team === 'player' && u.hp > 0) ?? rawHovered;
    const terrain = b.getHoveredTerrainInfo();
    const shortTerrain = terrain.name.split(' ')[0].slice(0, 4) || '平地';

    let unitCardHTML = '';
    if (hovered) {
      const shownHp = Math.max(0, Math.round(hovered.displayHp ?? hovered.hp));
      const pct = Math.max(0, Math.min(100, Math.round((shownHp / hovered.maxHp) * 100)));
      const barCol = pct > 50 ? 'var(--hp-green)' : pct > 22 ? 'var(--hp-amber)' : 'var(--hp-red)';
      const ab = getAbility(hovered.abilityId);
      const hm = getUnitFieldSkills(hovered);
      const statRef = Math.max(15, Math.round(hovered.level * 1.55 + 8));
      const portraitSrc = hovered.isTrainer
        ? getCharacterMugshot(hovered.trainerId ?? 'lucas')
        : assets.getHGSSPortraitUrl(hovered.dexNo);

      const factionBarCol =
        hovered.team === 'player' ? '#2490ff' : hovered.team === 'ally' ? '#24c868' : '#e8322e';
      const statusLabelMap: Record<string, string> = {
        burn: '灼伤',
        paralyze: '麻痹',
        poison: '中毒',
        sleep: '睡眠',
      };
      const effSpd = getEffectiveSpeed(hovered);
      const fixedBattleMoveSlots = [0, 1, 2, 3].map((i) => hovered.moves[i] ?? null);

      unitCardHTML = `
        <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:5px; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #5880d0; padding-bottom:2px; gap:4px;">
            <span class="px-24" style="display:flex; align-items:center; gap:5px; color:var(--fe-gold); min-width:0; overflow:hidden;">
              <span style="display:inline-block; width:12px; height:12px; flex-shrink:0; background:${factionBarCol}; border:2px solid #ffffff;"></span>
              <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${hovered.name}</span>
            </span>
            <span class="px-24" style="flex-shrink:0;">Lv ${hovered.level}</span>
          </div>

          <div style="display:flex; gap:8px; align-items:center;">
            <div class="gba-striped-mug">
              <img src="${portraitSrc}" alt="" />
            </div>
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;">
              <div class="sb-mini-tags">
                ${
                  hovered.isTrainer
                    ? roleTendencyTagsHTML(['leader', 'healer'])
                    : `${roleTendencyTagsHTML(
                        hovered.roleTags ?? getSpeciesRoleTendencies(hovered.speciesId, hovered.bondGroup, false)
                      )}${hovered.types.map(typeTag).join('')}`
                }
                ${hmBadgesHTML(hm)}
              </div>
              <div class="gba-hp-plate" style="padding:2px 5px;">
                <span class="gba-hp-label" style="font-size:20px;">HP</span>
                <div class="gba-hp-track">
                  <div class="gba-hp-fill" id="live-unit-hp-fill" style="width:${pct}%; background-color:${barCol};"></div>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:20px; line-height:1.1;">
                <span id="live-unit-hp-txt">${shownHp}/${hovered.maxHp}</span>
                ${
                  hovered.status !== 'none'
                    ? `<span style="color:#ffae78;">${statusLabelMap[hovered.status] ?? ''}</span>`
                    : hovered.team === 'player' && !hovered.isTrainer
                    ? `<span style="color:var(--fe-gold);">E ${hovered.exp}</span>`
                    : ''
                }
              </div>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; background:#162a64; padding:2px 8px; cursor:pointer; font-size:20px;" id="bt-sb-detail">
            <span style="color:var(--fe-gold);">◀ ${this.sidebarDetailOpen ? '招式·威力 [Tab]' : '能力数值 [Tab]'} ▶</span>
            <span>${this.sidebarDetailOpen ? '2/2' : '1/2'}</span>
          </div>

          <div class="sb-detail-stage">
            ${
              !this.sidebarDetailOpen
                ? `
                <div class="fe-stat-grid">
                  ${feStatCell('物攻', hovered.atk, statRef, hovered.atkStage)}
                  ${feStatCell('特攻', hovered.spAtk, statRef, hovered.atkStage)}
                  ${feStatCell('物防', hovered.def, statRef, hovered.defStage)}
                  ${feStatCell('特防', hovered.spDef, statRef, hovered.defStage)}
                  ${feStatCell('速度', effSpd, statRef, hovered.spdStage)}
                  ${feStatCell('移动', hovered.moveRange, 8)}
                </div>
                <div style="display:flex; justify-content:space-between; font-size:20px; white-space:nowrap;">
                  <span><span style="color:var(--fe-gold);">地形</span> ${shortTerrain}(高${terrain.height})</span>
                  ${!hovered.isTrainer ? `<span><span style="color:var(--fe-gold);">特性</span> ${ab.name}</span>` : ''}
                </div>`
                : `
                <div class="gba-move-list">
                  ${fixedBattleMoveSlots
                    .map((slot) => {
                      if (!slot) {
                        return `<div class="gba-move-row" style="opacity:0.45;"><span>—</span><span>—</span></div>`;
                      }
                      const mv = getMove(slot.moveId);
                      return `
                      <div class="gba-move-row">
                        <span style="display:flex; align-items:center; gap:4px; min-width:0; overflow:hidden;"><span class="sb-mini-tags">${typeTag(mv.type)}</span><span>${mv.name}</span></span>
                        <span style="flex-shrink:0;">${formatMovePowerBadge(mv, hovered.abilityId)}·${formatMoveCategoryShort(mv)} ${slot.pp}/${slot.maxPP}</span>
                      </div>`;
                    })
                    .join('')}
                </div>
                <div style="display:flex; justify-content:space-between; font-size:20px; white-space:nowrap;">
                  <span style="color:var(--fe-gold);">携带</span>
                  <span>${hovered.heldItem ? ITEMS[hovered.heldItem]?.name : '无'}</span>
                </div>`
            }
          </div>
        </div>`;
    }

    const curTurnName = b.turnOriginUnit?.name ?? (b.currentPhase === 'player' ? '我方' : '敌方');
    const obj = b.activeEncounter?.objective;
    let objProgressBadge = obj?.title ?? '击破敌军主力';
    if (obj?.kind === 'defend_turns' && obj.targetTurn) {
      objProgressBadge = `坚守防线 (${Math.min(b.turnNumber, obj.targetTurn)}/${obj.targetTurn}回合)`;
    } else if (obj?.kind === 'escape') {
      objProgressBadge = `突围撤离 (已撤${b.escapedCount}/${obj.minEscapeCount ?? 2})`;
    } else if (obj?.kind === 'rescue' && obj.protectAllyName) {
      objProgressBadge = `救援护卫：${obj.protectAllyName}`;
    } else if (obj?.kind === 'seize' && obj.seizeTile) {
      const gateBossAlive = b.units.some(
        (u) => u.team === 'enemy' && u.isBoss && u.hp > 0 && !u.hiddenInCutscene
      );
      objProgressBadge = gateBossAlive
        ? `破将夺旗 (${obj.seizeTile.x},${obj.seizeTile.y})`
        : `占领总旗 (${obj.seizeTile.x},${obj.seizeTile.y})`;
    } else if (obj?.kind === 'assassinate') {
      const bossU = obj.targetBossKey ? b.units.find((u) => u.uid === obj.targetBossKey) : undefined;
      objProgressBadge = `斩首目标：${bossU?.name ?? '敌军主将'}`;
    }

    const diffKey: GameDifficulty = save.difficulty ?? 'standard';
    const diffInfo = DIFFICULTY_META[diffKey] ?? DIFFICULTY_META.standard;
    const posture = b.getBattleTacticalPostureSummary();

    const lowerActionHTML = `
      <div class="poke-cmd-box" style="display:flex; flex-direction:column; gap:4px;">
        <div class="poke-2x2-grid">
          <button class="poke-2x2-item" id="bt-next">${pxCursor(!this.sidebarFocusActive || this.sidebarFocusId === 'bt-next')}<span>当前</span></button>
          <button class="poke-2x2-item" id="bt-end">${pxCursor(this.sidebarFocusActive && this.sidebarFocusId === 'bt-end')}<span>待命</span></button>
          <button class="poke-2x2-item" id="bt-fs">${pxCursor(this.sidebarFocusActive && this.sidebarFocusId === 'bt-fs')}<span>${this.callbacks.isFullscreen() ? '窗口' : '全屏'}</span></button>
          <button class="poke-2x2-item" id="bt-quit">${pxCursor(this.sidebarFocusActive && this.sidebarFocusId === 'bt-quit')}<span>撤退</span></button>
        </div>
        <div style="text-align:center; color:#486078; font-size:18px; line-height:1.1; white-space:nowrap; border-top:1px dashed #b8c8d8; padding-top:2px;">
          ${this.sidebarFocusActive ? '★ 左栏操控 [方向键·Z确定·X返回]' : '[C]左栏 · [Q]查敌情 · [E]切友军'}
        </div>
      </div>`;

    this.sidebarRoot.innerHTML = `
      <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:3px; overflow:hidden;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">
          <span class="px-24" style="color:${b.currentPhase === 'player' ? 'var(--fe-gold)' : '#ff9888'}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            轮次${b.turnNumber}·${curTurnName.split('·')[0]}
          </span>
          <div style="display:flex; gap:3px; flex-shrink:0;">
            <button class="poke-btn poke-btn-sm" id="bt-diff" style="background:${diffInfo.color}; color:#fff;" title="战记难度：${diffInfo.desc}">${diffInfo.shortTag}</button>
            <button class="poke-btn poke-btn-blue poke-btn-sm" id="bt-dev" title="开发者快速选关 [F2]">调试</button>
            <button class="poke-btn poke-btn-sm" id="bt-speed">${speedLabel(b.gameSpeed)}</button>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:20px; line-height:1.15; white-space:nowrap; gap:6px;">
          <span style="color:#88d8ff; flex-shrink:0;">蓝${allyAlive} vs 红${enemyAlive}</span>
          <span style="color:#98ffc8; overflow:hidden; text-overflow:ellipsis;">${objProgressBadge}</span>
        </div>
        <div style="border-top:2px solid #486cb8; padding-top:2px; display:flex; justify-content:space-between; align-items:center; font-size:19px; white-space:nowrap; gap:4px;" title="${posture.splitDetail ? `${posture.splitDetail} ｜ ` : ''}${posture.enemyDesc}">
          <span style="color:#98e4ff; overflow:hidden; text-overflow:ellipsis;">我·${posture.ourTag}</span>
          <span style="color:${posture.enemyColor}; flex-shrink:0;">敌·${posture.enemyTag}</span>
        </div>
        ${
          b.activeEncounter?.detachment
            ? `<div style="border-top:2px solid #486cb8; padding-top:2px; display:flex; justify-content:space-between; align-items:center; font-size:20px; white-space:nowrap;">
                <span style="color:#ffd868; overflow:hidden; text-overflow:ellipsis;">◆ ${b.activeEncounter.detachment.squadName}</span>
                <span style="color:#b8dcff; flex-shrink:0;">[${b.activeEncounter.detachment.missionType}]</span>
              </div>`
            : ''
        }
      </div>

      ${unitCardHTML}
      ${lowerActionHTML}
    `;

    this.sidebarRoot.querySelector('#bt-diff')?.addEventListener('click', () => this.cycleCampaignDifficulty(save));
    this.sidebarRoot.querySelector('#bt-dev')?.addEventListener('click', () => this.toggleDevOverlay());
    this.sidebarRoot.querySelector('#bt-speed')?.addEventListener('click', () => b.cycleGameSpeed());
    this.sidebarRoot.querySelector('#bt-sb-detail')?.addEventListener('click', () => this.toggleSidebarDetail());
    this.sidebarRoot.querySelector('#bt-next')?.addEventListener('click', () => b.focusNextReadyPlayer());
    this.sidebarRoot.querySelector('#bt-end')?.addEventListener('click', () => {
      if (b.currentPhase === 'player') b.endPlayerPhase();
    });
    this.sidebarRoot.querySelector('#bt-fs')?.addEventListener('click', () => {
      this.callbacks.toggleFullscreen();
      this.render();
    });
    this.sidebarRoot.querySelector('#bt-quit')?.addEventListener('click', () => b.retreatFromBattleToRoam());
    this.applySidebarFocusHighlight();
  }

  // ==========================================================================
  // GBA BOTTOM DIALOGUE BAR (Image 6 White-Teal Box + Image 1 Bust + 36px 2-Line Page!)
  // ==========================================================================
  private renderFireEmblemDialogueHTML(
    speakerKey: string,
    side: 'left' | 'right',
    pageText: string,
    allowSkip: boolean,
    line?: StoryDialogueLine,
    engine?: SinnohWorldEngine
  ): string {
    const waitingChoice = Boolean(engine?.isWaitingForDialogueChoice());
    const choices = waitingChoice ? line?.choices ?? [] : [];
    const choiceIdx = engine?.dialogueChoiceIdx ?? 0;

    const choiceDockHTML =
      choices.length > 0
        ? `
        <div class="fe-choice-dock interactive">
          <div class="fe-choice-header">◆ 统帅抉择（方向键上下选择 · Z键或点击决断）</div>
          ${choices
            .map(
              (ch, idx) => `
              <button class="fe-choice-btn ${choiceIdx === idx ? 'selected' : ''}" data-dchoice="${idx}">
                ${pxCursor(choiceIdx === idx)}
                <span>${ch.label}</span>
              </button>`
            )
            .join('')}
        </div>`
        : '';

    if (line?.narration) {
      return `
        ${choiceDockHTML}
        <div class="fe-chronicle-plaque interactive" id="fe-dialogue-dock">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #78602c; padding-bottom:6px; margin-bottom:8px;">
            <span class="px-28" style="color:#ffd868;">${line.chapterTitle ?? '◆ 神奥战记 · 编年卷轴'}</span>
            ${
              allowSkip
                ? `<button class="poke-btn" id="fe-dialogue-skip">跳过 [X] ►</button>`
                : ''
            }
          </div>
          <div class="fe-chronicle-text">${pageText}${waitingChoice ? '' : '<span class="px-cursor-down"></span>'}</div>
        </div>
      `;
    }

    const speaker = CHARACTERS[speakerKey] ?? CHARACTERS.rowan;
    let displayName = line?.speakerName ?? speaker.name;
    let resolvedDexPortrait = line?.pokemonDexPortrait;
    const companionInfo = resolveLiveCompanionIdentity(
      line?.speakerName,
      engine?.units ?? [],
      this.callbacks.getSave()
    );
    if (companionInfo) {
      displayName = companionInfo.displayName;
      resolvedDexPortrait = companionInfo.dexNo;
    } else if (resolvedDexPortrait && line?.focusActor && engine) {
      const actorUnit = engine.units.find(
        (u) => !u.isTrainer && (u.uid === line.focusActor || u.npcId === line.focusActor)
      );
      if (actorUnit) {
        resolvedDexPortrait = actorUnit.dexNo;
      }
    }
    const isPokeMug = Boolean(resolvedDexPortrait);
    const mugSrc = isPokeMug
      ? assets.getHGSSPortraitUrl(resolvedDexPortrait!)
      : getCharacterMugshot(speakerKey);
    const mugImgStyle = isPokeMug
      ? 'style="width:132px; height:132px; object-fit:contain; background:rgba(20,38,76,0.92); border:4px solid #f8e898; padding:6px;"'
      : '';
    return `
      ${choiceDockHTML}
      <div class="fe-dialogue-strip ${side === 'right' ? 'side-right' : 'side-left'} interactive" id="fe-dialogue-dock">
        <div class="fe-mugshot-stage">
          <img src="${mugSrc}" alt="${displayName}" ${mugImgStyle} />
        </div>
        <div class="fe-speech-column">
          <div class="fe-nameplate-bar">
            <div class="fe-nameplate">${displayName}</div>
            ${
              allowSkip
                ? `<button class="poke-btn" id="fe-dialogue-skip" style="margin-bottom:6px;">跳过 [X] ►</button>`
                : ''
            }
          </div>
          <div class="poke-white-box fe-speech-box">
            <div class="fe-speech-text">${pageText}${waitingChoice ? '' : '<span class="px-cursor-down"></span>'}</div>
          </div>
        </div>
      </div>
    `;
  }

  private bindDialogueEvents(engine: SinnohWorldEngine, allowSkip: boolean) {
    if (allowSkip) {
      this.root.querySelector('#fe-dialogue-skip')?.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.advanceDialogue(true);
      });
    }
    this.root.querySelectorAll<HTMLElement>('[data-dchoice]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        engine.dialogueChoiceIdx = Number(btn.dataset.dchoice);
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        engine.chooseDialogueOption(Number(btn.dataset.dchoice));
      });
    });
    this.root.querySelector('#fe-dialogue-dock')?.addEventListener('click', () => {
      if (!engine.isWaitingForDialogueChoice()) {
        engine.advanceDialogue(false);
      }
    });
  }

  private renderFreeRoamStageOverlay(w: SinnohWorldEngine, save: CampaignSaveData, toastHTML: string) {
    if (w.isPlayingTransition()) {
      this.root.innerHTML = toastHTML;
      return;
    }
    if (w.mode === 'dialogue' && w.activeDialogue.length > 0) {
      const line = w.activeDialogue[w.dialogueCursor];
      const charKey = line.charId === 'hero' ? save.heroId : line.charId;
      this.root.innerHTML = `
        ${toastHTML}
        ${this.renderFireEmblemDialogueHTML(charKey, line.side, w.getCurrentDialoguePageText(), true, line, w)}
      `;
      this.bindDialogueEvents(w, true);
      return;
    }

    const prompt = w.getNearbyInteractionPrompt();
    const showSlideBanner = w.areaBannerTimer > 0;

    // Place all exploration banners & interaction prompts cleanly in the Upper-Right Tactical Dock so the Hero & surrounding tiles are 100% unobstructed!
    this.root.innerHTML = `
      ${toastHTML}
      <div class="top-right-tactical-dock">
        ${
          showSlideBanner
            ? `<div class="fe-blue-panel" style="padding:4px 12px; text-align:center;">
                <span class="px-28" style="color:var(--fe-gold);">${w.areaBannerTitle}</span>
              </div>`
            : ''
        }
        ${
          prompt && this.overlayModal === 'none'
            ? `<button class="poke-btn interactive" id="roam-interact-btn" style="width:100%; justify-content:flex-start; padding:6px 10px;">
                <span class="px-cursor-r"></span>
                <span style="text-align:left; white-space:normal;">${prompt.label}</span>
              </button>`
            : ''
        }
      </div>
    `;

    this.root.querySelector('#roam-interact-btn')?.addEventListener('click', () => {
      w.triggerContextInteraction();
    });
  }

  private renderBattleStageOverlay(b: SinnohWorldEngine, save: CampaignSaveData, toastHTML: string) {
    if (b.isPlayingTransition()) {
      this.root.innerHTML = toastHTML;
      return;
    }
    if (b.mode === 'dialogue' && b.activeDialogue.length > 0) {
      const line = b.activeDialogue[b.dialogueCursor];
      const charKey = line.charId === 'hero' ? save.heroId : line.charId;
      this.root.innerHTML = `
        ${toastHTML}
        ${this.renderFireEmblemDialogueHTML(charKey, line.side, b.getCurrentDialoguePageText(), true, line, b)}
      `;
      this.bindDialogueEvents(b, true);
      return;
    }

    if (b.mode === 'evolve_anim' && b.activeEvolve) {
      const ev = b.activeEvolve;
      const fromSp = SPECIES[ev.fromId];
      const toSp = SPECIES[ev.toId];
      const done = ev.timer >= 1.5;

      this.root.innerHTML = `
        <div class="center-modal-wrap interactive">
          <div class="poke-white-box" style="width:540px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:16px;">
            <div class="px-28">宝可梦进化</div>
            <div class="gba-hero-sprite-stage" style="width:144px; height:144px;">
              <img src="${assets.getHGSSPortraitUrl(done ? toSp.dexNo : fromSp.dexNo)}"
                   style="width:120px; height:120px; ${!done ? 'filter:brightness(8);' : ''}"
                   alt="" />
            </div>
            <div class="px-24" style="line-height:1.5;">
              ${
                done
                  ? `恭喜！${fromSp.name}进化成了<br/>【${toSp.name}】！`
                  : `什么？！${fromSp.name}的样子……！`
              }
            </div>
          </div>
        </div>`;
      return;
    }

    if (b.mode === 'move_learn' && b.activeMoveLearn) {
      const ml = b.activeMoveLearn;
      const newMv = getMove(ml.newMoveId);
      const skipIdx = ml.unit.moves.length;

      this.root.innerHTML = `
        ${toastHTML}
        <div class="center-modal-wrap interactive">
          <div class="poke-white-box" style="width:660px; max-height:90vh; overflow-y:auto; padding:16px 20px; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; align-items:center; gap:12px; border-bottom:3px solid #98b8b0; padding-bottom:8px;">
              <img src="${assets.getHGSSPortraitUrl(ml.unit.dexNo)}" width="56" height="56" alt="" />
              <div>
                <div class="px-28">【${ml.unit.name}】 Lv.${ml.levelLearned} 领悟了新招式！</div>
                <div style="color:var(--poke-ink-sub);">招式槽已满 (4/4)——请选择要遗忘并替换的旧招式：</div>
              </div>
            </div>

            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="px-28" style="color:var(--fe-gold); display:flex; align-items:center; gap:8px;">
                  <span>★ 新招式：</span>
                  ${typeTag(newMv.type)}
                  <span>${newMv.name}</span>
                </span>
                <span>${formatMovePowerBadge(newMv, ml.unit.abilityId)}·${formatMoveCategoryShort(newMv)} · 射${newMv.minRange}-${newMv.maxRange} · PP ${newMv.maxPP}</span>
              </div>
              <div style="color:#dceeff; line-height:1.35;">${newMv.desc}</div>
            </div>

            <div style="display:flex; flex-direction:column; gap:6px;">
              ${ml.unit.moves
                .map((slot, idx) => {
                  const oldMv = getMove(slot.moveId);
                  const isSel = ml.cursorIdx === idx;
                  return `
                  <button class="poke-2x2-item ${isSel ? 'selected' : ''}" data-mlslot="${idx}" style="width:100%; justify-content:space-between; padding:8px 12px;">
                    <span style="display:flex; align-items:center; gap:8px;">
                      ${pxCursor(isSel)}
                      <span style="color:#783020;">遗忘槽${idx + 1}：</span>
                      ${typeTag(oldMv.type)}
                      <span>${oldMv.name}</span>
                    </span>
                    <span style="color:#304858;">${formatMovePowerBadge(oldMv, ml.unit.abilityId)}·${formatMoveCategoryShort(oldMv)} · 射${oldMv.minRange}-${oldMv.maxRange} · PP ${oldMv.maxPP}</span>
                  </button>`;
                })
                .join('')}

              <button class="poke-btn ${ml.cursorIdx === skipIdx ? 'poke-btn-red' : ''}" data-mlslot="${skipIdx}" style="width:100%; justify-content:center; padding:8px 12px; margin-top:4px;">
                ${pxCursor(ml.cursorIdx === skipIdx)}
                <span>放弃学习【${newMv.name}】（保留现有4招 · 日后可找回忆爷爷免费回忆） [X]</span>
              </button>
            </div>
          </div>
        </div>`;

      this.root.querySelectorAll<HTMLElement>('[data-mlslot]').forEach((btn) => {
        const idx = Number(btn.dataset.mlslot);
        btn.addEventListener('mouseenter', () => {
          if (b.activeMoveLearn) {
            b.activeMoveLearn.cursorIdx = idx;
            this.render();
          }
        });
        btn.addEventListener('click', () => {
          b.confirmMoveLearnChoice(idx);
        });
      });
      return;
    }

    if (b.mode === 'victory_summary' || b.mode === 'defeat') {
      const win = b.mode === 'victory_summary';
      this.root.innerHTML = `
        <div class="center-modal-wrap interactive">
          <div class="poke-white-box" style="width:620px; max-height:88vh; overflow-y:auto; padding:16px 20px; display:flex; flex-direction:column; gap:12px;">
            <div class="px-28" style="text-align:center; border-bottom:3px solid #98b8b0; padding-bottom:8px;">
              ${win ? `战役胜利 · ${b.activeEncounter?.name ?? ''}` : '撤回中心休整（等级已保留）'}
            </div>

            ${
              win
                ? `
                ${
                  b.earnedBadge
                    ? `<div class="fe-blue-panel" style="text-align:center;">
                        <span style="color:var(--fe-gold);">★ 获得【${b.earnedBadge}】！</span>
                      </div>`
                    : ''
                }
                ${
                  b.joinedCompanionsSummary.length > 0
                    ? `<div style="background:#e4f4ec; border:3px solid #387858; padding:10px 12px;">
                        <div style="margin-bottom:6px;">★ 新伙伴入队：</div>
                        ${b.joinedCompanionsSummary
                          .map((jr) => {
                            const jsp = SPECIES[jr.speciesId];
                            return `
                            <div style="display:flex; align-items:center; gap:10px; margin-top:6px;">
                              <img src="${assets.getHGSSPortraitUrl(jsp.dexNo)}" width="52" height="52" alt="" />
                              <div style="display:flex; flex-direction:column; gap:2px;">
                                <span>${jr.nickname ?? jsp.name} Lv ${jr.level} ${roleTendencyTagsHTML(
                                  getSpeciesRoleTendencies(jsp.id, jr.bondGroup, false)
                                )} ${jsp.types.map(typeTag).join(' ')}</span>
                                <span style="color:#285040;">${jr.reason}</span>
                              </div>
                            </div>`;
                          })
                          .join('')}
                      </div>`
                    : ''
                }
                ${
                  b.learnedMovesSummary.length > 0
                    ? `<div style="background:#fff4cc; border:3px solid #b88828; padding:8px 12px;">
                        ${b.learnedMovesSummary
                          .map((lm) => `<div>★ ${lm.unitName} 学会了 ${typeTag(lm.type)} ${lm.moveName}！</div>`)
                          .join('')}
                      </div>`
                    : ''
                }
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  ${b.lootDrops
                    .map((d) => {
                      const it = ITEMS[d.itemId];
                      return `
                      <div style="display:flex; align-items:center; gap:8px; background:#edf6f2; border:2px solid #486860; padding:6px 10px;">
                        <img src="${it.icon}" width="28" height="28" alt="" />
                        <span>${it.name} ×${d.count}</span>
                      </div>`;
                    })
                    .join('')}
                </div>`
                : `
                <div style="text-align:center; line-height:1.55;">
                  <div style="color:#a82820; margin-bottom:6px;">${b.defeatReason}</div>
                  本战获得的经验、等级、进化与新招式<br/>均已 100% 永久保存！
                </div>`
            }

            <button class="poke-btn poke-btn-blue" id="bt-resume-roam" style="align-self:center; padding:6px 24px;">
              ▶ 继续冒险 [Z]
            </button>
          </div>
        </div>`;

      this.root.querySelector('#bt-resume-roam')?.addEventListener('click', () => {
        b.audio.sfx('confirm');
        b.finishBattleAndResumeExploration(win);
      });
      return;
    }

    // Centered Lower-Focal Battle Text Box (STRICT FIXED 720×106px — Auto-paginates multi-line outcomes!)
    let battleBoxHTML = '';
    if (b.activeCombatPresentation) {
      const pres = b.activeCombatPresentation;
      const hasMorePages =
        Boolean(pres.detailPages && pres.detailPageIdx !== undefined && pres.detailPageIdx + 1 < pres.detailPages.length);
      battleBoxHTML = `
        <div class="poke-emerald-box emerald-battle-box">
          <div style="font-size:24px; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${pres.headline}</div>
          <div style="font-size:22px; line-height:1.28; color:#fff4a0; white-space:pre-line; max-height:58px; overflow:hidden;">${pres.detailLine}${pres.stage === 'impact_hold' || hasMorePages ? '<span class="px-cursor-down"></span>' : ''}</div>
        </div>`;
    } else if (b.battleNotice) {
      battleBoxHTML = `
        <div class="poke-emerald-box emerald-battle-box">
          <div style="font-size:24px; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${b.battleNotice.headline}</div>
          ${b.battleNotice.detailLine ? `<div style="font-size:22px; line-height:1.28; color:#fff4a0; max-height:58px; overflow:hidden;">${b.battleNotice.detailLine}</div>` : ''}
        </div>`;
    }

    // Upper-Right Tactical Dock: Action Menus, Move/Item Selectors, Target Enemy Stats & Duel Forecast!
    // Keeps the active unit AND its entire surrounding 7x7 combat/interaction zone 100% unobstructed!
    let topRightWidgetsHTML = '';
    const forecast = b.getDuelForecast();
    const hoveredUnit = b.getHoveredUnit();
    const targetEnemy =
      forecast?.defender ??
      (hoveredUnit && hoveredUnit.team === 'enemy' ? hoveredUnit : null);
    const isTargetingMode = b.mode === 'skill_target' || b.mode === 'item_target';
    const targetIdx = isTargetingMode
      ? b.selectableTargets.findIndex((t) => t.x === b.cursorX && t.y === b.cursorY)
      : -1;
    const targetSnapHint =
      isTargetingMode && b.selectableTargets.length > 0
        ? `<div style="display:flex; justify-content:space-between; color:#ffd878; border-top:2px solid #162a64; padding-top:3px; font-size:20px;">
             <span>${b.selectableTargets.length > 1 ? `▲▼◀▶ 切换目标 (${targetIdx + 1}/${b.selectableTargets.length})` : '已锁定唯一有效目标'}</span>
             <span>[Z]确定 [X]返回</span>
           </div>`
        : '';
    const targetAlly =
      isTargetingMode &&
      (b.activeTargetRule === 'ally' || b.activeTargetRule === 'self') &&
      hoveredUnit &&
      hoveredUnit.team !== 'enemy'
        ? hoveredUnit
        : null;

    if (!b.activeCombatPresentation && forecast) {
      const { defender, move, preview } = forecast;
      const rem =
        preview.typeTag === 'immune'
          ? defender.hp
          : Math.max(0, defender.hp - preview.expectedDamage);
      const effLabel =
        preview.typeTag === 'immune'
          ? preview.abilityNote || '无效'
          : preview.isDoubleSuper
          ? `★四倍特克 ×${preview.typeMult}`
          : preview.typeTag === 'super'
          ? `克制 ×${preview.typeMult}`
          : preview.typeTag === 'resist'
          ? `抵抗 ×${preview.typeMult}`
          : '等倍';

      topRightWidgetsHTML += `
        <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:4px; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #5880d0; padding-bottom:3px; gap:4px;">
            <span class="px-24" style="color:#ff9888; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${defender.name} Lv${defender.level}</span>
            <span class="sb-mini-tags" style="flex-shrink:0;">${
              defender.isTrainer
                ? ''
                : roleTendencyTagsHTML(
                    defender.roleTags ?? getSpeciesRoleTendencies(defender.speciesId, defender.bondGroup, false)
                  )
            }${typeTag(move.type)}</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--fe-gold);">HP</span>
            <span style="color:var(--fe-lime);">${defender.hp} → ${rem}</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--fe-gold);">威力</span>
            <span>${formatMovePowerBadge(move, b.activeUnit?.abilityId)} · ${formatMoveCategoryShort(move)} (会心${Math.round(preview.critChance * 100)}%)</span>
          </div>
          <div style="display:flex; justify-content:space-between;">
            <span style="color:var(--fe-gold);">预计</span>
            <span>${preview.typeTag === 'immune' ? '0' : `-${preview.expectedDamage}`} (${effLabel})</span>
          </div>
          ${
            preview.counterNote
              ? `<div style="display:flex; justify-content:space-between;">
                  <span style="color:var(--fe-gold);">反击</span>
                  <span style="color:${preview.counterDamage > 0 ? '#ff9888' : 'var(--fe-lime)'};">${preview.counterNote}</span>
                </div>`
              : ''
          }
          ${
            forecast.friendlyFireNote
              ? `<div style="color:${forecast.friendlyFireNote.startsWith('⚠') ? '#ff9070' : '#88f8b0'}; border-top:2px solid #162a64; padding-top:2px; font-size:20px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${forecast.friendlyFireNote}
                </div>`
              : ''
          }
          ${
            preview.effectNote || preview.abilityNote
              ? `<div style="color:#fff088; border-top:2px solid #162a64; padding-top:2px; font-size:20px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  ${[preview.abilityNote, preview.effectNote].filter(Boolean).join(' · ')}
                </div>`
              : ''
          }
          ${targetSnapHint}
        </div>`;
    } else if (!b.activeCombatPresentation && targetAlly) {
      const aImg = targetAlly.isTrainer
        ? getCharacterMugshot(targetAlly.trainerId ?? save.heroId)
        : assets.getHGSSPortraitUrl(targetAlly.dexNo);
      let effectPreview = '强化自身战力';
      if (b.mode === 'item_target') {
        const it = ITEMS[b.selectedItemId];
        if (it?.healHp) {
          const afterHp = Math.min(targetAlly.maxHp, targetAlly.hp + it.healHp);
          effectPreview = `HP ${targetAlly.hp} → ${afterHp} (${it.name})`;
        } else if (it) {
          effectPreview = `使用【${it.name}】恢复状态`;
        }
      } else if (b.selectedMove) {
        if (b.selectedMove.healPercent) {
          const gain = Math.max(4, Math.round((targetAlly.maxHp * b.selectedMove.healPercent) / 100));
          const afterHp = Math.min(targetAlly.maxHp, targetAlly.hp + gain);
          effectPreview = `HP ${targetAlly.hp} → ${afterHp} (+${afterHp - targetAlly.hp})`;
        } else {
          effectPreview = b.selectedMove.desc;
        }
      }

      topRightWidgetsHTML += `
        <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:4px; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #5880d0; padding-bottom:3px; gap:4px;">
            <span class="px-24" style="color:#88e0ff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">★ 支援：${targetAlly.name}</span>
            <span class="px-24" style="flex-shrink:0;">Lv ${targetAlly.level}</span>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <div class="gba-striped-mug" style="width:58px; height:58px;">
              <img src="${aImg}" style="width:52px; height:52px;" alt="" />
            </div>
            <div style="flex:1; display:flex; flex-direction:column; gap:4px;">
              <div>当前 HP：${targetAlly.hp}/${targetAlly.maxHp}</div>
              <div style="color:var(--fe-lime); line-height:1.25;">${effectPreview}</div>
            </div>
          </div>
          ${targetSnapHint}
        </div>`;
    } else if (!b.activeCombatPresentation && targetEnemy) {
      const ePct = Math.max(0, Math.min(100, Math.round((targetEnemy.hp / targetEnemy.maxHp) * 100)));
      const eCol = ePct > 50 ? 'var(--hp-green)' : ePct > 22 ? 'var(--hp-amber)' : 'var(--hp-red)';
      const eAb = getAbility(targetEnemy.abilityId);
      const eImg = targetEnemy.isTrainer
        ? getCharacterMugshot(targetEnemy.trainerId ?? 'grunt_m')
        : assets.getHGSSPortraitUrl(targetEnemy.dexNo);

      topRightWidgetsHTML += `
        <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:4px; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #5880d0; padding-bottom:3px; gap:4px;">
            <span class="px-24" style="display:flex; align-items:center; gap:5px; color:#ff9888; min-width:0; overflow:hidden;">
              <span style="display:inline-block; width:12px; height:12px; flex-shrink:0; background:#e8322e; border:2px solid ${targetEnemy.isBoss ? '#ffd848' : '#ffffff'};"></span>
              <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${targetEnemy.name}</span>
            </span>
            <span class="px-24" style="flex-shrink:0;">Lv ${targetEnemy.level}</span>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <div class="gba-striped-mug" style="width:60px; height:60px;">
              <img src="${eImg}" style="width:54px; height:54px;" alt="" />
            </div>
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;">
              <div class="sb-mini-tags">
                ${
                  targetEnemy.isTrainer
                    ? '<span class="type-tag" style="background:#586878">头目</span>'
                    : `${roleTendencyTagsHTML(
                        targetEnemy.roleTags ??
                          getSpeciesRoleTendencies(targetEnemy.speciesId, targetEnemy.bondGroup, false)
                      )}${targetEnemy.types.map(typeTag).join('')}`
                }
              </div>
              <div class="gba-hp-plate">
                <span class="gba-hp-label">HP</span>
                <div class="gba-hp-track">
                  <div class="gba-hp-fill" style="width:${ePct}%; background-color:${eCol};"></div>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span>${targetEnemy.hp}/${targetEnemy.maxHp}</span>
                ${!targetEnemy.isTrainer ? `<span style="color:var(--fe-gold);">${eAb.name}</span>` : ''}
              </div>
            </div>
          </div>
              <div style="display:flex; justify-content:space-between; border-top:2px solid #162a64; padding-top:3px;">
            <span>攻${targetEnemy.atk} 防${targetEnemy.def}</span>
            <span>特${targetEnemy.spAtk} 速${getEffectiveSpeed(targetEnemy)}</span>
          </div>
          ${targetSnapHint}
        </div>`;
    }

    if (!b.activeCombatPresentation && b.activeUnit && b.mode === 'action_menu') {
      const cmds = b.getAvailableCommands();
      const shortLabels: Record<string, string> = {
        skill: b.activeUnit.isTrainer ? '号令' : '战斗',
        medicine: '背包',
        wait: '待命',
        undo: '撤回',
      };
      const fourSlots: { key: 'skill' | 'medicine' | 'wait' | 'undo'; label: string }[] = [
        { key: cmds[0].key, label: shortLabels[cmds[0].key] ?? '战斗' },
        { key: cmds[1].key, label: shortLabels[cmds[1].key] ?? '背包' },
        { key: cmds[2].key, label: shortLabels[cmds[2].key] ?? '待命' },
        { key: 'undo', label: '撤回' },
      ];
      const terrainAct = b.getAdjacentBattleTerrainAction(b.activeUnit);

      topRightWidgetsHTML += `
        <div class="interactive" style="display:flex; flex-direction:column; gap:5px;">
          <div class="poke-emerald-box" style="padding:3px 10px;">
            ${b.activeUnit.name} 行动选择
          </div>
          <div class="poke-cmd-box" style="display:flex; flex-direction:column; gap:8px;">
            <div class="poke-2x2-grid">
              ${fourSlots
                .map(
                  (c, idx) => `
                  <button class="poke-2x2-item ${b.actionIdx === idx ? 'selected' : ''}" data-cmd="${c.key}" data-cmdidx="${idx}">
                    ${pxCursor(b.actionIdx === idx)}
                    <span>${c.label}</span>
                  </button>`
                )
                .join('')}
            </div>
            ${
              terrainAct
                ? `<button class="poke-btn poke-btn-green ${b.actionIdx === 4 ? 'kb-focus-target' : ''}" id="bt-terrain-hm" style="width:100%;">
                    ${pxCursor(b.actionIdx === 4)}
                    <span>${terrainAct.kind === 'cut' ? '居合斩树' : '怪力推石'}</span>
                  </button>`
                : ''
            }
          </div>
        </div>`;
    } else if (!b.activeCombatPresentation && b.activeUnit && b.mode === 'skill_select') {
      const curSlot = b.activeUnit.moves[b.skillIdx] ?? b.activeUnit.moves[0];
      const curMv = curSlot ? getMove(curSlot.moveId) : null;
      const slots4 = [0, 1, 2, 3].map((i) => b.activeUnit!.moves[i] ?? null);

      topRightWidgetsHTML += `
        <div class="interactive" style="display:flex; flex-direction:column; gap:5px; width:100%;">
          <div class="poke-cmd-box" style="overflow:hidden;">
            <div class="poke-2x2-grid">
              ${slots4
                .map((slot, idx) => {
                  if (!slot) {
                    return `<div class="poke-2x2-item" style="opacity:0.35; cursor:default; height:50px;"><span class="px-cursor-blank"></span><span>—</span></div>`;
                  }
                  const mv = getMove(slot.moveId);
                  const pwrTag = formatMovePowerBadge(mv, b.activeUnit!.abilityId);
                  const canHit = b.hasValidTargetForMoveSlot(idx);
                  return `
                  <button class="poke-2x2-item ${b.skillIdx === idx ? 'selected' : ''}" data-skill="${idx}" style="font-family:'GBAPixel12',monospace; font-size:22px; flex-direction:column; align-items:stretch; gap:2px; opacity:${canHit ? '1' : '0.52'}; min-width:0; overflow:hidden;">
                    <span style="display:flex; align-items:center; gap:3px; min-width:0; overflow:hidden;">
                      ${pxCursor(b.skillIdx === idx)}
                      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${mv.name}</span>
                    </span>
                    <span style="padding-left:16px; display:flex; justify-content:space-between; font-size:18px; color:${canHit ? '#285070' : '#884040'}; white-space:nowrap;">
                      <span>${pwrTag}·${formatMoveCategoryShort(mv)}</span>
                      <span>${canHit ? `PP${slot.pp}` : '无目标'}</span>
                    </span>
                  </button>`;
                })
                .join('')}
            </div>
          </div>
          ${
            curSlot && curMv
              ? `<div class="poke-white-box" style="padding:5px 8px; height:106px; min-height:106px; max-height:106px; overflow:hidden; display:flex; flex-direction:column; justify-content:space-between;">
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:20px; white-space:nowrap;">
                    <span style="display:flex; align-items:center; gap:4px;">
                      <span class="sb-mini-tags">${typeTag(curMv.type)}</span>
                      <span>${formatMovePowerBadge(curMv, b.activeUnit.abilityId)}·${formatMoveCategoryShort(curMv)}</span>
                    </span>
                    <span>射${curMv.minRange}-${curMv.maxRange} · PP ${curSlot.pp}/${curSlot.maxPP}</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border-top:2px solid #c8dcd4; padding-top:3px;">
                    <span style="color:var(--poke-ink-sub); font-size:19px; line-height:1.22; max-height:46px; overflow:hidden;">${curMv.desc}</span>
                    <button class="poke-btn poke-btn-sm" id="bt-back-cmd" style="flex-shrink:0;">返回[X]</button>
                  </div>
                </div>`
              : ''
          }
        </div>`;
    } else if (!b.activeCombatPresentation && b.activeUnit && b.mode === 'item_select') {
      topRightWidgetsHTML += `
        <div class="poke-cmd-box interactive" style="display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #c0cce0; padding-bottom:4px;">
            <span>背包伤药</span>
            <button class="poke-btn" id="bt-back-cmd">返回 [X]</button>
          </div>
          <div class="list-scroll" style="max-height:170px;">
            ${b.usableItems
              .map((id, idx) => {
                const it = ITEMS[id];
                return `
                <button class="poke-2x2-item ${b.itemIdx === idx ? 'selected' : ''}" data-item="${id}" style="justify-content:space-between; font-family:'GBAPixel12',monospace; font-size:24px;">
                  <span style="display:flex; align-items:center; gap:6px;">
                    ${pxCursor(b.itemIdx === idx)}
                    <img src="${it.icon}" width="24" height="24" alt="" />
                    <span>${it.name}</span>
                  </span>
                  <span>×${save.inventory[id]}</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>`;
    }

    const topRightDockHTML = topRightWidgetsHTML
      ? `<div class="top-right-tactical-dock">${topRightWidgetsHTML}</div>`
      : '';

    // Tactics Ogre / HOMM5 / Shining Force Bottom Speed Initiative Order Bar!
    const queue = b.getInitiativeQueue(9);
    const initiativeBarHTML =
      queue.length > 0
        ? `
        <div class="initiative-timeline-bar interactive">
          <div class="init-label-badge">行动顺</div>
          <div class="init-slots-track">
            ${queue
              .map((entry, idx) => {
                const u = entry.unit;
                const imgSrc = u.isTrainer
                  ? getCharacterMugshot(u.trainerId ?? 'lucas')
                  : assets.getHGSSPortraitUrl(u.dexNo);
                const hpPct = Math.max(0, Math.min(100, Math.round((u.hp / u.maxHp) * 100)));
                const hpCol =
                  u.team === 'player' ? '#3898ff' : u.team === 'ally' ? '#30d878' : '#f43c38';
                const spdMark =
                  u.status === 'paralyze'
                    ? '麻'
                    : u.status === 'sleep'
                    ? '眠'
                    : u.spdStage > 0
                    ? '▲'
                    : u.spdStage < 0
                    ? '▼'
                    : `${idx + 1}`;
                const spdCol =
                  u.status !== 'none'
                    ? '#ffae58'
                    : u.spdStage > 0
                    ? '#58f478'
                    : u.spdStage < 0
                    ? '#78d8ff'
                    : '#ffe068';
                return `
                <div class="init-unit-card team-${u.team} ${entry.isCurrent ? 'is-current' : ''} ${u.isBoss && u.team === 'enemy' ? 'is-boss' : ''}"
                     data-inituid="${u.uid}"
                     title="${u.name} Lv${u.level} · 速度 ${getEffectiveSpeed(u)}">
                  <span class="init-spd-pip" style="color:${spdCol};">${entry.isCurrent ? '今' : spdMark}</span>
                  <img src="${imgSrc}" alt="${u.name}" />
                  <div class="init-mini-hp">
                    <div class="init-mini-hp-fill" style="width:${hpPct}%; background:${hpCol};"></div>
                  </div>
                </div>
                ${idx === 0 && queue.length > 1 ? '<span style="color:var(--fe-gold); font-size:24px;">►</span>' : ''}`;
              })
              .join('')}
          </div>
        </div>`
        : '';

    const bannerHTML =
      b.mode === 'phase_banner'
        ? `<div class="center-modal-wrap" style="background:transparent; pointer-events:none;">
            <div class="fe-blue-panel px-28" style="padding:10px 28px; color:var(--fe-gold);">
              ${b.bannerText}
            </div>
          </div>`
        : '';

    const coachTip = b.getActiveTutorialCoachTip();
    const tutorialCoachHTML = coachTip
      ? `<div class="fe-blue-panel" style="position:absolute; top:10px; left:12px; width:min(410px, calc(100% - 392px)); padding:5px 10px; z-index:20; pointer-events:none; display:flex; flex-direction:column; gap:3px; overflow:hidden;">
           <div style="color:#ffe068; font-size:21px; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${coachTip.title}</div>
           <div style="color:#e8f4ff; font-size:19px; line-height:1.25;">${coachTip.body}</div>
         </div>`
      : '';

    this.root.innerHTML = `
      ${toastHTML}
      ${tutorialCoachHTML}
      ${topRightDockHTML}
      ${battleBoxHTML}
      ${initiativeBarHTML}
      ${bannerHTML}
    `;

    this.root.querySelectorAll<HTMLElement>('[data-inituid]').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        b.timelineHoverUid = card.dataset.inituid ?? null;
      });
      card.addEventListener('mouseleave', () => {
        b.timelineHoverUid = null;
      });
      card.addEventListener('click', () => {
        const target = b.units.find((u) => u.uid === card.dataset.inituid && u.hp > 0);
        if (target) {
          b.cursorX = target.x;
          b.cursorY = target.y;
          b.audio.sfx('cursor');
          this.render();
        }
      });
    });

    const hmBtn = this.root.querySelector<HTMLElement>('#bt-terrain-hm');
    hmBtn?.addEventListener('mouseenter', () => {
      b.actionIdx = 4;
      this.render();
    });
    hmBtn?.addEventListener('click', () => b.executeBattleTerrainAction());
    this.root.querySelectorAll<HTMLElement>('[data-cmd]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        b.actionIdx = Number(btn.dataset.cmdidx ?? 0);
        this.render();
      });
      btn.addEventListener('click', () => {
        b.chooseCommand(btn.dataset.cmd as 'skill' | 'medicine' | 'wait' | 'undo');
      });
    });
    this.root.querySelector('#bt-back-cmd')?.addEventListener('click', () => {
      b.mode = 'action_menu';
      b.audio.sfx('cancel');
      this.render();
    });
    this.root.querySelectorAll<HTMLElement>('[data-skill]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        b.skillIdx = Number(btn.dataset.skill);
        this.render();
      });
      btn.addEventListener('click', () => b.selectSkillSlot(Number(btn.dataset.skill)));
    });
    this.root.querySelectorAll<HTMLElement>('[data-item]').forEach((btn) => {
      btn.addEventListener('click', () => b.selectUsableItem(btn.dataset.item!));
    });
  }

  // ==========================================================================
  // TITLE SCREEN & STARTER SELECTION (Clean 24px / 28px / 48px Integer Pixel Text!)
  // ==========================================================================
  private renderTitle(toastHTML: string) {
    const hasSave = saveStore.exists();

    const starters: {
      id: 'turtwig' | 'chimchar' | 'piplup';
      chain: [number, number, number];
      summary: string;
    }[] = [
      { id: 'turtwig', chain: [387, 388, 389], summary: '重甲前卫 · 秘传[力/斩]' },
      { id: 'chimchar', chain: [390, 391, 392], summary: '高速格斗 · 秘传[斩/力]' },
      { id: 'piplup', chain: [393, 394, 395], summary: '冲浪渡水 · 秘传[浪/斩]' },
    ];

    const setupHTML = this.showSetup
      ? `
      <div class="setup-modal interactive">
        <div class="fe-blue-panel px-28" style="padding:6px 24px; color:var(--fe-gold);">
          选择主角与最初的宝可梦
        </div>

        <div style="display:flex; gap:18px;">
          ${(['lucas', 'dawn'] as const)
            .map((hid) => {
              const c = CHARACTERS[hid];
              const isChosen = this.chosenHero === hid;
              const isFocus = this.setupRow === 0 && isChosen;
              return `
              <div class="poke-white-box starter-card ${isChosen ? 'selected' : ''} ${isFocus ? 'focus-ring' : ''}"
                   style="width:270px; flex-direction:row; align-items:center;"
                   data-hero="${hid}">
                ${pxCursor(isChosen)}
                <div class="gba-striped-mug">
                  <img src="${getCharacterMugshot(hid)}" alt="" />
                </div>
                <span class="px-28">${c.name}</span>
              </div>`;
            })
            .join('')}
        </div>

        <div class="starter-row">
          ${starters
            .map((s) => {
              const sp = SPECIES[s.id];
              const ab = getAbility(sp.abilityId);
              const isChosen = this.chosenStarter === s.id;
              const isFocus = this.setupRow === 1 && isChosen;
              return `
              <div class="poke-white-box starter-card ${isChosen ? 'selected' : ''} ${isFocus ? 'focus-ring' : ''}" data-starter="${s.id}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="px-28" style="display:flex; align-items:center; gap:4px;">${pxCursor(isChosen)} ${sp.name}</span>
                  ${sp.types.map(typeTag).join('')}
                </div>
                <div class="evo-strip">
                  <img src="${assets.getHGSSPortraitUrl(s.chain[0])}" alt="" />
                  <span>►</span>
                  <img src="${assets.getHGSSPortraitUrl(s.chain[1])}" alt="" />
                  <span>►</span>
                  <img src="${assets.getHGSSPortraitUrl(s.chain[2])}" alt="" />
                </div>
                <div>特性：${ab.name}</div>
                <div style="color:var(--poke-ink-sub);">${s.summary}</div>
              </div>`;
            })
            .join('')}
        </div>

        <div class="fe-blue-panel ${this.setupRow === 2 ? 'setup-diff-focus' : ''}" style="display:flex; align-items:center; gap:10px; padding:6px 14px;">
          <span style="color:var(--fe-gold);">战役难度：</span>
          ${(['story', 'standard', 'veteran', 'lunatic'] as const)
            .map((dk) => {
              const dm = DIFFICULTY_META[dk];
              const act = this.chosenDifficulty === dk;
              return `<button class="poke-btn" data-diff="${dk}" style="background:${act ? dm.color : '#e8f0ec'}; color:${act ? '#fff' : '#1c2826'}; border-color:${act ? '#ffe048' : '#506860'};">${act ? '▶ ' : ''}${dm.name}</button>`;
            })
            .join('')}
        </div>

        <div style="display:flex; gap:18px;">
          <button class="poke-btn ${this.setupRow === 3 && this.setupConfirmCol === 0 ? 'kb-focus-target' : ''}" id="setup-cancel">
            返回 [X]
          </button>
          <button class="poke-btn poke-btn-blue ${this.setupRow === 3 && this.setupConfirmCol === 1 ? 'kb-focus-target' : ''}" id="setup-confirm" style="padding:6px 24px;">
            ▶ 开始冒险 [Z]
          </button>
        </div>
      </div>`
      : '';

    this.root.innerHTML = `
      ${toastHTML}
      <div style="position:absolute; top:14px; right:16px; display:flex; gap:10px; z-index:8;" class="interactive">
        <button class="poke-btn poke-btn-blue" id="title-dev">
          调试选关 [F2]
        </button>
        <button class="poke-btn" id="title-fullscreen">
          ${this.callbacks.isFullscreen() ? '退出全屏 [F]' : '全屏 [F]'}
        </button>
        <button class="poke-btn" id="title-bgm">
          ${this.callbacks.isMuted() ? '静音 [M]' : '音乐 [M]'}
        </button>
      </div>

      <div class="title-overlay">
        <div class="poke-white-box title-banner">
          <h1 class="px-48">宝可梦战棋：白金神奥传</h1>
        </div>

        <div style="display:flex; gap:22px;" class="interactive">
          ${
            hasSave
              ? `<button class="poke-btn poke-btn-green px-28" id="btn-cont" style="padding:8px 26px; ${
                  this.titleBtnIdx === 0 ? 'outline:4px solid #ffe048;' : ''
                }">${this.titleBtnIdx === 0 ? '▶ ' : ''}继续冒险</button>`
              : ''
          }
          <button class="poke-btn poke-btn-blue px-28" id="btn-new" style="padding:8px 26px; ${
            (!hasSave || this.titleBtnIdx === 1) ? 'outline:4px solid #ffe048;' : ''
          }">${(!hasSave || this.titleBtnIdx === 1) ? '▶ ' : ''}新的旅程</button>
        </div>
      </div>
      ${setupHTML}
    `;

    this.root.querySelector('#title-dev')?.addEventListener('click', () => {
      this.toggleDevOverlay();
    });
    this.root.querySelector('#title-fullscreen')?.addEventListener('click', () => {
      this.callbacks.toggleFullscreen();
      this.render();
    });
    this.root.querySelector('#title-bgm')?.addEventListener('click', () => {
      this.callbacks.toggleMute();
      this.render();
    });
    this.root.querySelector('#btn-cont')?.addEventListener('click', () => {
      const loaded = saveStore.load();
      if (loaded) {
        this.callbacks.playSfx('confirm');
        this.callbacks.startWorldWithSave(loaded);
      }
    });
    this.root.querySelector('#btn-new')?.addEventListener('click', () => {
      this.callbacks.playSfx('confirm');
      this.showSetup = true;
      this.setupRow = 1;
      this.render();
    });
    this.root.querySelector('#setup-cancel')?.addEventListener('click', () => {
      this.callbacks.playSfx('cancel');
      this.showSetup = false;
      this.render();
    });
    this.root.querySelectorAll<HTMLElement>('[data-hero]').forEach((el) => {
      el.addEventListener('click', () => {
        this.chosenHero = el.dataset.hero as 'lucas' | 'dawn';
        this.setupRow = 0;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });
    this.root.querySelectorAll<HTMLElement>('[data-starter]').forEach((el) => {
      el.addEventListener('click', () => {
        this.chosenStarter = el.dataset.starter as 'turtwig' | 'chimchar' | 'piplup';
        this.setupRow = 1;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });
    this.root.querySelectorAll<HTMLElement>('[data-diff]').forEach((el) => {
      el.addEventListener('click', () => {
        this.chosenDifficulty = el.dataset.diff as GameDifficulty;
        this.setupRow = 2;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });
    this.root.querySelector('#setup-confirm')?.addEventListener('click', () => {
      this.callbacks.playSfx('victory');
      const created = createNewCampaign(this.chosenHero, this.chosenStarter, this.chosenDifficulty);
      this.callbacks.startWorldWithSave(created);
    });
  }

  // ==========================================================================
  // TRAVEL MAP SCREEN (Clean GBA Two-Column Map Selector + Detail Box!)
  // ==========================================================================
  private renderTravelModal(toastHTML: string) {
    const save = this.callbacks.getSave();
    const w = this.callbacks.getWorld();
    if (!save || !w) return;

    const picked = SINNOH_MAPS[this.selectedTravelIdx] ?? SINNOH_MAPS[0];
    const pickedUnlocked = save.unlockedMaps.includes(picked.id);
    const pickedCurrent = w.currentMap.id === picked.id;

    this.root.innerHTML = `
      ${toastHTML}
      <div class="gba-summary-screen interactive">
        <div class="gba-summary-topbar">
          <span class="px-28" style="color:#ffffff; text-shadow:2px 2px 0 #281040;">神奥大地图</span>
          <button class="poke-btn poke-btn-red" id="travel-close">返回 [X]</button>
        </div>

        <div class="gba-summary-body">
          <div class="poke-white-box list-scroll" style="padding:8px;">
            ${SINNOH_MAPS.map((m, idx) => {
              const unlocked = save.unlockedMaps.includes(m.id);
              const isSel = this.selectedTravelIdx === idx;
              const clearedCnt = m.encounters.filter((e) => save.clearedEncounters.includes(e.id)).length;
              return `
              <div class="gba-slot-row ${isSel ? 'selected' : ''}" data-travelidx="${idx}" style="justify-content:space-between; opacity:${unlocked ? 1 : 0.5};">
                <span style="display:flex; align-items:center; gap:6px;">
                  ${pxCursor(isSel)}
                  <span>${m.order}.${m.name.split('·')[0].trim()}</span>
                </span>
                <span>${clearedCnt}/${m.encounters.length}</span>
              </div>`;
            }).join('')}
          </div>

          <div class="fe-blue-panel" style="display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="px-28" style="color:var(--fe-gold);">第${picked.order}境 · ${picked.name}</div>
              <div style="line-height:1.45;">${picked.subtitle}</div>
              <div style="border-top:2px solid #5880d0; padding-top:8px; display:flex; flex-direction:column; gap:6px;">
                ${picked.encounters
                  .map((enc) => {
                    const done = save.clearedEncounters.includes(enc.id);
                    const detBadge = enc.detachment
                      ? `<span style="color:#ffd878;">【${enc.detachment.squadName}·${enc.detachment.missionType}】</span> `
                      : '';
                    return `
                    <div style="display:flex; justify-content:space-between; gap:8px;">
                      <span>● ${detBadge}${enc.name}</span>
                      <span style="color:${done ? 'var(--fe-lime)' : 'var(--fe-gold)'}; flex-shrink:0;">${done ? '已平定' : `Lv ${enc.recLevel}`}</span>
                    </div>`;
                  })
                  .join('')}
              </div>
            </div>

            ${
              pickedCurrent
                ? `<div class="poke-white-box" style="text-align:center;">当前所在区域</div>`
                : w.getPrimaryPendingEncounter()
                ? `<div class="poke-white-box" style="text-align:center; color:#a82820;">战线封锁中：请先平定本境【${w.getPrimaryPendingEncounter()!.name}】（调试选关请按 F2）</div>`
                : pickedUnlocked
                ? `<button class="poke-btn poke-btn-blue px-28" id="travel-go" style="width:100%; padding:8px;">▶ 飞翔前往 [Z]</button>`
                : `<div class="poke-white-box" style="text-align:center;">尚未抵达该区域</div>`
            }
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#travel-close')?.addEventListener('click', () => {
      this.callbacks.playSfx('cancel');
      this.closeOverlay();
    });
    this.root.querySelectorAll<HTMLElement>('[data-travelidx]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedTravelIdx = Number(el.dataset.travelidx);
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });
    this.root.querySelector('#travel-go')?.addEventListener('click', () => {
      this.closeOverlay();
      w.travelToMap(picked.id);
    });
  }

  private cycleCampaignDifficulty(save: CampaignSaveData) {
    const order: GameDifficulty[] = ['story', 'standard', 'veteran', 'lunatic'];
    const cur = save.difficulty ?? 'standard';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    save.difficulty = next;
    saveStore.save(save);
    const dm = DIFFICULTY_META[next];
    this.callbacks.playSfx('confirm');
    this.toast(`战记难度已切换为【${dm.name}】：${dm.desc}`);
  }

  private toggleDeployMember(save: CampaignSaveData, cur: RosterPokemon | undefined) {
    if (!cur) return;
    const cnt = save.roster.filter((r) => r.inParty).length;
    if (cur.inParty) {
      if (cnt <= 1) {
        this.callbacks.playSfx('cancel');
        this.toast('至少需保留 1 只出战宝可梦！');
        return;
      }
      cur.inParty = false;
    } else {
      if (cnt >= MAX_ACTIVE_PARTY) {
        this.callbacks.playSfx('cancel');
        this.toast(`最多同时编入 ${MAX_ACTIVE_PARTY} 只宝可梦！`);
        return;
      }
      cur.inParty = true;
    }
    saveStore.save(save);
    this.callbacks.playSfx('confirm');
    this.render();
  }

  private applyRecallMoveToSlot(
    save: CampaignSaveData,
    rp: RosterPokemon,
    newMoveId: string,
    slotIdx: number
  ) {
    const active = [...getRosterActiveMoveIds(rp)];
    if (active.includes(newMoveId)) {
      this.callbacks.playSfx('cancel');
      this.toast('该招式已在当前四个招式槽中！');
      return;
    }
    const newMv = getMove(newMoveId);
    const monName = rp.nickname ?? SPECIES[rp.speciesId]?.name ?? rp.speciesId;
    let toastText = '';

    if (active.length < 4) {
      active.push(newMoveId);
      toastText = `回忆爷爷帮【${monName}】想起了【${newMv.name}】！`;
    } else {
      const safeSlot = Math.max(0, Math.min(3, slotIdx));
      const oldMv = getMove(active[safeSlot]);
      active[safeSlot] = newMoveId;
      toastText = `【${monName}】忘记了【${oldMv.name}】，回忆起了【${newMv.name}】！`;
    }

    rp.equippedMoves = active.slice(0, 4);
    const nextPP: Record<string, number> = {};
    for (const mId of rp.equippedMoves) {
      nextPP[mId] = mId === newMoveId ? newMv.maxPP : rp.movePPs[mId] ?? getMove(mId).maxPP;
    }
    rp.movePPs = nextPP;
    saveStore.save(save);
    this.selectedRecallIdx = 0;
    this.callbacks.playSfx('evolve');
    this.toast(toastText);
  }

  private tryCraftSelectedRecipe(save: CampaignSaveData) {
    const rec = RECIPES.find((r) => r.id === this.selectedRecipeId);
    if (!rec) return;
    if (save.badges.length < rec.badgeReq) {
      this.callbacks.playSfx('cancel');
      this.toast(`需要 ${rec.badgeReq} 枚徽章解锁！`);
      return;
    }
    if (!rec.costs.every((c) => (save.inventory[c.itemId] ?? 0) >= c.count)) {
      this.callbacks.playSfx('cancel');
      this.toast('合成素材不足！');
      return;
    }
    for (const c of rec.costs) save.inventory[c.itemId] -= c.count;
    addItem(save, rec.outputId, rec.outputCount);
    saveStore.save(save);
    this.callbacks.playSfx('heal');
    this.toast(`合成获得 ${ITEMS[rec.outputId].name} ×${rec.outputCount}！`);
  }

  // ==========================================================================
  // FULL-SCREEN SUMMARY / BAG / DEX SCREEN (Modeled Directly on Image 2 & Image 5!)
  // ==========================================================================
  private renderCampModal(toastHTML: string) {
    const save = this.callbacks.getSave();
    if (!save) return;

    const tabTitle =
      this.campTab === 'party'
        ? '宝可梦能力 · 编队'
        : this.campTab === 'relearn'
        ? '招式回忆爷爷 · 历代招式录'
        : this.campTab === 'craft'
        ? '背包 · 合成工坊'
        : '神奥宝可梦图鉴';

    let bodyHTML = '';
    if (this.campTab === 'party') {
      const cur = save.roster.find((r) => r.uid === this.selectedRosterUid) ?? save.roster[0];
      const sp = SPECIES[cur.speciesId];
      const ab = getAbility(sp.abilityId);
      const st = calcScaledStats(cur.speciesId, cur.level);
      const hm = getUnitFieldSkills({
        speciesId: sp.id,
        types: sp.types,
        moveMode: sp.moveMode,
        abilityId: sp.abilityId,
      });
      const stoneEvos = (sp.evolutions ?? []).filter((e) => e.stoneId);
      const unlockedMoveIds = getRosterActiveMoveIds(cur);
      const recallableCnt = getAllRecallableMoves(cur.speciesId, cur.level, cur.bonusMoves).filter(
        (e) => !unlockedMoveIds.includes(e.moveId)
      ).length;
      const previewMvId = unlockedMoveIds[this.selectedMovePreviewIdx] ?? unlockedMoveIds[0];
      const previewMv = previewMvId ? getMove(previewMvId) : null;
      const activeList = save.roster.filter((r) => r.inParty && !r.temporarilyMissing);
      const isLeadFollower = activeList[0]?.uid === cur.uid;
      const curRoles = getSpeciesRoleTendencies(sp.id, cur.bondGroup, false);
      const curWorld = this.callbacks.getWorld();
      const mapDet = curWorld?.currentMap.encounters.find(
        (e) => !save.clearedEncounters.includes(e.id) && Boolean(e.detachment)
      )?.detachment;

      bodyHTML = `
        <div class="gba-summary-body">
          <!-- Left Column: Image 5 Mint-Green Pokemon Profile + Roster List -->
          <div class="gba-mint-profile">
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <span class="px-28">No.${sp.dexNo}</span>
              <span>${roleTendencyTagsHTML(curRoles)} ${sp.types.map(typeTag).join(' ')} ${hmBadgesHTML(hm)}</span>
            </div>
            <div class="gba-hero-sprite-stage">
              <img src="${assets.getHGSSPortraitUrl(sp.dexNo)}" alt="" />
            </div>
            <div style="display:flex; justify-content:space-between; align-items:baseline;">
              <span class="px-28">${cur.nickname ?? sp.name}</span>
              <span class="px-28">Lv ${cur.level}</span>
            </div>

            <div class="list-scroll" style="flex:1;">
              ${save.roster
                .map((rp) => {
                  const rsp = SPECIES[rp.speciesId];
                  const isSel = rp.uid === cur.uid;
                  const isDetAssigned = Boolean(
                    mapDet?.deployAllRoster ||
                      (rp.companionId && mapDet?.assignedCompanionIds?.includes(rp.companionId))
                  );
                  const statusStr = rp.temporarilyMissing
                    ? '断后失踪'
                    : mapDet?.deployAllRoster
                    ? `★决战全员 Lv${rp.level}`
                    : mapDet?.assignedCompanionIds?.length
                    ? isDetAssigned
                      ? `★本线支队 Lv${rp.level}`
                      : `他线作战 Lv${rp.level}`
                    : rp.inParty
                    ? `出战 Lv${rp.level}`
                    : `后备 Lv${rp.level}`;
                  const statusCol = rp.temporarilyMissing
                    ? '#b84030'
                    : mapDet
                    ? isDetAssigned
                      ? '#146838'
                      : '#386098'
                    : rp.inParty
                    ? '#187838'
                    : '#687070';
                  return `
                  <div class="gba-slot-row ${isSel ? 'selected' : ''}" data-uid="${rp.uid}" style="justify-content:space-between;">
                    <span style="display:flex; align-items:center; gap:8px;">
                      ${pxCursor(isSel)}
                      <img src="${assets.getHGSSPortraitUrl(rsp.dexNo)}" width="38" height="38" alt="" />
                      <span>${rp.nickname ?? rsp.name}</span>
                    </span>
                    <span style="color:${statusCol};">${statusStr}</span>
                  </div>`;
                })
                .join('')}
            </div>
          </div>

          <!-- Right Column: Image 2 Fire Emblem Stat Grid + Image 5 MOVES & DESCRIPTION -->
          <div style="display:flex; flex-direction:column; gap:10px; min-height:0; overflow-y:auto;">
            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:8px;">
              <div class="fe-stat-grid">
                ${feStatCell('HP', st.maxHp, Math.max(30, cur.level * 3.5 + 15))}
                ${feStatCell('移动', sp.moveRange, 8)}
                ${feStatCell('物攻', st.atk, Math.max(15, Math.round(cur.level * 1.55 + 8)))}
                ${feStatCell('特攻', st.spAtk, Math.max(15, Math.round(cur.level * 1.55 + 8)))}
                ${feStatCell('物防', st.def, Math.max(15, Math.round(cur.level * 1.55 + 8)))}
                ${feStatCell('特防', st.spDef, Math.max(15, Math.round(cur.level * 1.55 + 8)))}
              </div>
              <div style="display:flex; justify-content:space-between; border-top:2px solid #5880d0; padding-top:6px;">
                <span><span style="color:var(--fe-gold);">特性</span> ${ab.name}</span>
                <span><span style="color:var(--fe-gold);">携带</span> ${cur.heldItem ? ITEMS[cur.heldItem]?.name : '无'}</span>
              </div>
            </div>

            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="color:var(--fe-gold);">已学招式（按 [Tab] 或点击切换说明）</div>
              <div class="gba-move-list">
                ${unlockedMoveIds
                  .map((mId, mIdx) => {
                    const mv = getMove(mId);
                    const pp = cur.movePPs[mId] ?? mv.maxPP;
                    return `
                    <div class="gba-move-row" data-mvprev="${mIdx}" style="cursor:pointer; ${
                      this.selectedMovePreviewIdx === mIdx ? 'background:#fff4b8; border-color:#d82820;' : ''
                    }">
                      <span style="display:flex; align-items:center; gap:8px;">${typeTag(mv.type)} ${mv.name}</span>
                      <span>${formatMovePowerBadge(mv, sp.abilityId)}·${formatMoveCategoryShort(mv)} · PP ${pp}/${mv.maxPP}</span>
                    </div>`;
                  })
                  .join('')}
              </div>
            </div>

            <div class="poke-white-box" style="line-height:1.45; display:flex; flex-direction:column; gap:4px;">
              ${(() => {
                const hpInfo = analyzePlayerHabits(save.habitProfile, false);
                return `<div style="color:#5c3410; border-bottom:2px solid #c8dcd4; padding-bottom:3px; font-size:20px;">【统帅战风记录】${hpInfo.habitSummary}${hpInfo.counterTag ? ` → 敌军预警：【${hpInfo.counterTag}】` : ''}</div>`;
              })()}
              ${
                mapDet
                  ? `<div style="color:#184880; border-bottom:2px solid #c8dcd4; padding-bottom:3px;">【分遣军令】本幕由「${mapDet.squadName}」执行【${mapDet.missionType}】——${mapDet.parallelFrontNote}</div>`
                  : ''
              }
              ${cur.bio ? `<div style="color:#1e4c3c; border-bottom:2px solid #c8dcd4; padding-bottom:3px;">【同伴列传】${cur.bio}</div>` : ''}
              ${
                previewMv
                  ? `<div>威力 ${previewMv.power || (previewMv.fixedDamage ? previewMv.fixedDamage : '-')} · 射程 ${previewMv.minRange}-${previewMv.maxRange} · ${previewMv.desc}</div>`
                  : `<div>${ab.desc}</div>`
              }
            </div>

            <div id="camp-party-actions" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:auto;">
              ${stoneEvos
                .map((ev) => {
                  const stone = ITEMS[ev.stoneId!];
                  const targetSp = SPECIES[ev.toSpeciesId];
                  const cnt = save.inventory[ev.stoneId!] ?? 0;
                  return `
                  <button class="poke-btn ${cnt > 0 ? 'poke-btn-blue' : ''}" data-stone="${ev.stoneId}" data-to="${ev.toSpeciesId}" ${cnt <= 0 ? 'disabled' : ''}>
                    <img src="${stone.icon}" width="22" height="22" alt="" />
                    <span>${stone.name}(${cnt})→${targetSp.name}</span>
                  </button>`;
                })
                .join('')}
              ${
                !isLeadFollower
                  ? `<button class="poke-btn poke-btn-blue" id="camp-make-lead">设为领队</button>`
                  : ''
              }
              <button class="poke-btn poke-btn-blue" id="camp-open-relearn">
                回忆招式${recallableCnt > 0 ? `(${recallableCnt})` : ''}
              </button>
              <button class="poke-btn ${cur.inParty ? '' : 'poke-btn-green'}" id="camp-deploy">
                ${cur.inParty ? '移至后备' : '编入出战'}
              </button>
              <button class="poke-btn" id="camp-held">切换携带</button>
              <button class="poke-btn poke-btn-green" id="camp-rest">全队恢复</button>
            </div>
          </div>
        </div>`;
    } else if (this.campTab === 'relearn') {
      const cur = save.roster.find((r) => r.uid === this.selectedRosterUid) ?? save.roster[0];
      const sp = SPECIES[cur.speciesId];
      const activeMoves = getRosterActiveMoveIds(cur);
      const recallPool = getAllRecallableMoves(cur.speciesId, cur.level, cur.bonusMoves).filter(
        (e) => !activeMoves.includes(e.moveId)
      );
      if (this.selectedRecallIdx >= recallPool.length) {
        this.selectedRecallIdx = 0;
      }
      const pickedEntry = recallPool[this.selectedRecallIdx] ?? recallPool[0];
      const pickedMv = pickedEntry ? getMove(pickedEntry.moveId) : null;

      bodyHTML = `
        <div class="gba-summary-body">
          <!-- Left Column: Move Reminder Grandpa Portrait + Companion Selector -->
          <div class="gba-mint-profile">
            <div style="display:flex; align-items:center; gap:10px; background:#1c3268; color:#fff; border:3px solid #f8e898; padding:6px 10px;">
              <img src="${getCharacterMugshot('relearner')}" width="54" height="54" style="object-fit:contain; background:#102048; border:2px solid #ffe078;" alt="" />
              <div style="line-height:1.3;">
                <div style="color:#ffd868;">招式回忆爷爷</div>
                <div style="font-size:20px;">幼年旧招与跳过的新招皆可随时免费找回！</div>
              </div>
            </div>

            <div class="list-scroll" style="flex:1;">
              ${save.roster
                .map((rp) => {
                  const rsp = SPECIES[rp.speciesId];
                  const isSel = rp.uid === cur.uid;
                  const eq = getRosterActiveMoveIds(rp);
                  const rCnt = getAllRecallableMoves(rp.speciesId, rp.level, rp.bonusMoves).filter(
                    (e) => !eq.includes(e.moveId)
                  ).length;
                  return `
                  <div class="gba-slot-row ${isSel ? 'selected' : ''}" data-uid="${rp.uid}" style="justify-content:space-between;">
                    <span style="display:flex; align-items:center; gap:8px;">
                      ${pxCursor(isSel)}
                      <img src="${assets.getHGSSPortraitUrl(rsp.dexNo)}" width="38" height="38" alt="" />
                      <span>${rp.nickname ?? rsp.name}</span>
                    </span>
                    <span style="color:${rCnt > 0 ? '#146838' : '#687070'};">${rCnt > 0 ? `可忆${rCnt}招` : '已满配'}</span>
                  </div>`;
                })
                .join('')}
            </div>
          </div>

          <!-- Right Column: Recallable Move Pool + 4 Slot Replacement Picker -->
          <div style="display:flex; flex-direction:column; gap:10px; min-height:0; overflow-y:auto;">
            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; justify-content:space-between; align-items:baseline;">
                <span style="color:var(--fe-gold);">1. 选择【${cur.nickname ?? sp.name}】要回忆的招式：</span>
                <span>Lv ${cur.level}</span>
              </div>
              ${
                recallPool.length === 0
                  ? `<div class="poke-white-box" style="text-align:center; padding:12px;">
                      该同伴截至 Lv.${cur.level} 解锁的全部招式均已装备在下方槽位中！
                    </div>`
                  : `<div class="gba-move-list" style="max-height:175px; overflow-y:auto;">
                      ${recallPool
                        .map((entry, idx) => {
                          const mv = getMove(entry.moveId);
                          const isSel = idx === this.selectedRecallIdx;
                          return `
                          <div class="gba-move-row" data-recallidx="${idx}" style="cursor:pointer; ${
                            isSel ? 'background:#fff4b8; border-color:#d82820;' : ''
                          }">
                            <span style="display:flex; align-items:center; gap:6px;">
                              ${pxCursor(isSel)}
                              ${typeTag(mv.type)}
                              <span>${mv.name}</span>
                              <span style="color:#586878;">(Lv.${entry.learnLv})</span>
                            </span>
                            <span>${formatMovePowerBadge(mv, sp.abilityId)}·${formatMoveCategoryShort(mv)} · 射${mv.minRange}-${mv.maxRange} · PP ${mv.maxPP}</span>
                          </div>`;
                        })
                        .join('')}
                    </div>`
              }
              ${
                pickedMv
                  ? `<div class="poke-white-box" style="line-height:1.35;">
                      <span style="color:#184880;">【${pickedMv.name}】</span> ${pickedMv.desc}
                    </div>`
                  : ''
              }
            </div>

            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="color:var(--fe-gold);">
                2. ${
                  !pickedMv
                    ? '当前已装备招式：'
                    : activeMoves.length < 4
                    ? `有空闲招式槽，按 [Z] 或点击直接习得【${pickedMv.name}】：`
                    : this.relearnPickingSlot
                    ? `★ 上下键选择要替换的旧招式槽，按 [Z] 确认替换（[X] 返回上一步）：`
                    : `按 [Z] 进入替换槽位选择，或直接点击下方任意旧招式替换为【${pickedMv.name}】：`
                }
              </div>
              <div class="gba-move-list">
                ${activeMoves
                  .map((mId, slotIdx) => {
                    const mv = getMove(mId);
                    const isSlotFocus = this.relearnPickingSlot && this.relearnSlotIdx === slotIdx;
                    return `
                    <div class="gba-move-row ${isSlotFocus ? 'kb-focus-target' : ''}" ${pickedMv ? `data-replaceslot="${slotIdx}"` : ''} style="${
                      pickedMv ? 'cursor:pointer;' : ''
                    } ${isSlotFocus ? 'background:#fff4b8;' : ''}">
                      <span style="display:flex; align-items:center; gap:8px;">
                        ${pxCursor(isSlotFocus)}
                        <span style="color:#305070;">槽${slotIdx + 1}</span>
                        ${typeTag(mv.type)}
                        <span>${mv.name}</span>
                      </span>
                      <span>${
                        pickedMv && activeMoves.length >= 4
                          ? `<span style="color:#c82820;">▶ 替换为 ${pickedMv.name}</span>`
                          : `${formatMovePowerBadge(mv, sp.abilityId)}·${formatMoveCategoryShort(mv)} · PP ${mv.maxPP}`
                      }</span>
                    </div>`;
                  })
                  .join('')}
              </div>
              ${
                pickedMv && activeMoves.length < 4
                  ? `<button class="poke-btn poke-btn-green px-28" id="btn-recall-learn-free" style="width:100%; padding:6px;">
                      ▶ 直接习得【${pickedMv.name}】 [Z]
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>`;
    } else if (this.campTab === 'craft') {
      const rec = RECIPES.find((r) => r.id === this.selectedRecipeId) ?? RECIPES[0];
      const outItem = ITEMS[rec.outputId];
      const badgeOk = save.badges.length >= rec.badgeReq;
      const matOk = rec.costs.every((c) => (save.inventory[c.itemId] ?? 0) >= c.count);

      bodyHTML = `
        <div class="gba-summary-body">
          <div class="poke-white-box list-scroll" style="padding:8px;">
            ${RECIPES.map((r) => {
              const it = ITEMS[r.outputId];
              const unlocked = save.badges.length >= r.badgeReq;
              const isSel = r.id === rec.id;
              return `
              <div class="gba-slot-row ${isSel ? 'selected' : ''}" data-rec="${r.id}" style="justify-content:space-between; opacity:${unlocked ? 1 : 0.55};">
                <span style="display:flex; align-items:center; gap:8px;">
                  ${pxCursor(isSel)}
                  <img src="${it.icon}" width="30" height="30" alt="" />
                  <span>${it.name} ×${r.outputCount}</span>
                </span>
                <span>持有 ${save.inventory[r.outputId] ?? 0}</span>
              </div>`;
            }).join('')}
          </div>

          <div class="fe-blue-panel" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; align-items:center; gap:14px;">
                <div class="gba-striped-mug">
                  <img src="${outItem.icon}" style="width:48px; height:48px;" alt="" />
                </div>
                <div>
                  <div class="px-28" style="color:var(--fe-gold);">${outItem.name} ×${rec.outputCount}</div>
                  <div>背包持有：${save.inventory[rec.outputId] ?? 0}</div>
                </div>
              </div>

              <div class="poke-white-box">${outItem.desc}</div>

              <div style="color:var(--fe-gold);">所需素材：</div>
              <div class="gba-move-list">
                ${rec.costs
                  .map((c) => {
                    const m = ITEMS[c.itemId];
                    const have = save.inventory[c.itemId] ?? 0;
                    return `
                    <div class="gba-move-row">
                      <span style="display:flex; align-items:center; gap:8px;">
                        <img src="${m.icon}" width="24" height="24" alt="" />
                        <span>${m.name}</span>
                      </span>
                      <span style="color:${have >= c.count ? '#187838' : '#d82420'};">${have}/${c.count}</span>
                    </div>`;
                  })
                  .join('')}
              </div>
            </div>

            <button class="poke-btn poke-btn-blue px-28" id="btn-craft" style="width:100%; padding:8px;" ${
              !badgeOk || !matOk ? 'disabled' : ''
            }>
              ${!badgeOk ? `需 ${rec.badgeReq} 枚徽章解锁` : !matOk ? '素材不足' : '▶ 合成道具 [Z]'}
            </button>
          </div>
        </div>`;
    } else {
      const allSp = Object.values(SPECIES);
      const pickedSp = allSp[this.selectedDexIdx] ?? allSp[0];
      const pickedKnown = save.caughtSpecies.includes(pickedSp.id);
      const pickedAb = getAbility(pickedSp.abilityId);

      bodyHTML = `
        <div style="flex:1; min-height:0; padding:12px 16px; display:flex; flex-direction:column; gap:10px;">
          <div class="poke-white-box" style="display:flex; justify-content:space-between; align-items:center;">
            <span>${pickedKnown ? `No.${pickedSp.dexNo} ${pickedSp.name} · 特性:${pickedAb.name}` : `已记录 ${save.caughtSpecies.length}/${allSp.length}`}</span>
            <span>徽章 ${save.badges.length}/8</span>
          </div>
          <div class="dex-grid" style="flex:1;">
            ${allSp
              .map((sp, idx) => {
                const ok = save.caughtSpecies.includes(sp.id);
                return `
                <div class="dex-slot ${ok ? '' : 'unknown'} ${this.selectedDexIdx === idx ? 'selected' : ''}" data-dexidx="${idx}">
                  <img src="${assets.getHGSSPortraitUrl(sp.dexNo)}" height="54" alt="" />
                  <span>${ok ? sp.name : '？？？'}</span>
                </div>`;
              })
              .join('')}
          </div>
        </div>`;
    }

    this.root.innerHTML = `
      ${toastHTML}
      <div class="gba-summary-screen interactive">
        <div class="gba-summary-topbar">
          <div style="display:flex; align-items:center; gap:20px;">
            <span class="px-28" style="color:#ffffff; text-shadow:2px 2px 0 #281040;">${tabTitle}</span>
            <span class="gba-page-dots">
              <span class="gba-dot ${this.campTab === 'party' ? 'active' : ''}" data-tab="party" style="cursor:pointer;"></span>
              <span class="gba-dot ${this.campTab === 'relearn' ? 'active' : ''}" data-tab="relearn" style="cursor:pointer;"></span>
              <span class="gba-dot ${this.campTab === 'craft' ? 'active' : ''}" data-tab="craft" style="cursor:pointer;"></span>
              <span class="gba-dot ${this.campTab === 'dex' ? 'active' : ''}" data-tab="dex" style="cursor:pointer;"></span>
            </span>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <span style="color:#483058; font-size:20px;">[Q ◀ 切页 ▶ E]</span>
            <button class="poke-btn ${this.campTab === 'party' ? 'active' : ''}" data-tab="party">宝可梦</button>
            <button class="poke-btn ${this.campTab === 'relearn' ? 'active' : ''}" data-tab="relearn">回忆爷爷</button>
            <button class="poke-btn ${this.campTab === 'craft' ? 'active' : ''}" data-tab="craft">背包</button>
            <button class="poke-btn ${this.campTab === 'dex' ? 'active' : ''}" data-tab="dex">图鉴</button>
            <button class="poke-btn poke-btn-red" id="camp-close">返回 [X]</button>
          </div>
        </div>
        ${bodyHTML}
      </div>
    `;

    this.root.querySelectorAll<HTMLElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.campTab = btn.dataset.tab as 'party' | 'relearn' | 'craft' | 'dex';
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelector('#camp-close')?.addEventListener('click', () => {
      this.callbacks.playSfx('cancel');
      saveStore.save(save);
      this.closeOverlay();
    });

    this.root.querySelectorAll<HTMLElement>('[data-uid]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedRosterUid = el.dataset.uid!;
        this.selectedMovePreviewIdx = 0;
        this.selectedRecallIdx = 0;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelector('#camp-open-relearn')?.addEventListener('click', () => {
      this.campTab = 'relearn';
      this.selectedRecallIdx = 0;
      this.callbacks.playSfx('confirm');
      this.render();
    });

    this.root.querySelectorAll<HTMLElement>('[data-recallidx]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedRecallIdx = Number(el.dataset.recallidx);
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-replaceslot]').forEach((el) => {
      el.addEventListener('click', () => {
        const cur = save.roster.find((r) => r.uid === this.selectedRosterUid) ?? save.roster[0];
        if (!cur) return;
        const activeMoves = getRosterActiveMoveIds(cur);
        const recallPool = getAllRecallableMoves(cur.speciesId, cur.level, cur.bonusMoves).filter(
          (e) => !activeMoves.includes(e.moveId)
        );
        const picked = recallPool[this.selectedRecallIdx] ?? recallPool[0];
        if (picked) {
          this.applyRecallMoveToSlot(save, cur, picked.moveId, Number(el.dataset.replaceslot));
        }
      });
    });

    this.root.querySelector('#btn-recall-learn-free')?.addEventListener('click', () => {
      const cur = save.roster.find((r) => r.uid === this.selectedRosterUid) ?? save.roster[0];
      if (!cur) return;
      const activeMoves = getRosterActiveMoveIds(cur);
      const recallPool = getAllRecallableMoves(cur.speciesId, cur.level, cur.bonusMoves).filter(
        (e) => !activeMoves.includes(e.moveId)
      );
      const picked = recallPool[this.selectedRecallIdx] ?? recallPool[0];
      if (picked) {
        this.applyRecallMoveToSlot(save, cur, picked.moveId, activeMoves.length);
      }
    });

    this.root.querySelectorAll<HTMLElement>('[data-mvprev]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedMovePreviewIdx = Number(el.dataset.mvprev);
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-dexidx]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedDexIdx = Number(el.dataset.dexidx);
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelector('#camp-rest')?.addEventListener('click', () => {
      restPartyAtCamp(save);
      this.callbacks.playSfx('heal');
      this.toast('全队 HP 与招式 PP 已完全恢复！');
    });

    this.root.querySelector('#camp-make-lead')?.addEventListener('click', () => {
      const idx = save.roster.findIndex((r) => r.uid === this.selectedRosterUid);
      if (idx >= 0) {
        const [picked] = save.roster.splice(idx, 1);
        picked.inParty = true;
        save.roster.unshift(picked);
        saveStore.save(save);
        this.callbacks.playSfx('confirm');
        this.toast(`已将【${SPECIES[picked.speciesId].name}】设为跟随领队！`);
      }
    });

    this.root.querySelector('#camp-deploy')?.addEventListener('click', () => {
      const cur = save.roster.find((r) => r.uid === this.selectedRosterUid);
      this.toggleDeployMember(save, cur);
    });

    this.root.querySelector('#camp-held')?.addEventListener('click', () => {
      const cur = save.roster.find((r) => r.uid === this.selectedRosterUid);
      if (!cur) return;
      const holdables = [
        '',
        ...Object.keys(ITEMS).filter(
          (id) => ITEMS[id].category === 'held' && (save.inventory[id] ?? 0) > 0
        ),
      ];
      const nextIdx = (holdables.indexOf(cur.heldItem ?? '') + 1) % holdables.length;
      cur.heldItem = holdables[nextIdx] || undefined;
      saveStore.save(save);
      this.callbacks.playSfx('cursor');
      this.render();
    });

    this.root.querySelectorAll<HTMLElement>('[data-stone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stoneId = btn.dataset.stone!;
        const toId = btn.dataset.to!;
        const cur = save.roster.find((r) => r.uid === this.selectedRosterUid);
        if (!cur || (save.inventory[stoneId] ?? 0) <= 0) return;
        save.inventory[stoneId]--;
        const oldName = SPECIES[cur.speciesId].name;
        evolveRosterMember(save, cur, toId);
        saveStore.save(save);
        this.callbacks.playSfx('evolve');
        this.toast(`恭喜！${oldName}进化成了【${SPECIES[toId].name}】！`);
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-rec]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedRecipeId = el.dataset.rec!;
        this.callbacks.playSfx('cursor');
        this.render();
      });
    });

    this.root.querySelector('#btn-craft')?.addEventListener('click', () => {
      this.tryCraftSelectedRecipe(save);
    });

    if (this.campTab === 'party') {
      const actBtns = Array.from(
        this.root.querySelectorAll<HTMLButtonElement>('#camp-party-actions button:not([disabled])')
      );
      if (this.partyActionIdx < 0 || this.partyActionIdx >= actBtns.length) {
        const depIdx = actBtns.findIndex((b) => b.id === 'camp-deploy');
        this.partyActionIdx = depIdx >= 0 ? depIdx : 0;
      }
      const focused = actBtns[this.partyActionIdx];
      if (focused) {
        focused.classList.add('kb-focus-target');
      }
    }
    this.root
      .querySelector<HTMLElement>('.list-scroll .selected, .dex-grid .selected')
      ?.scrollIntoView({ block: 'nearest' });
  }

  // ==========================================================================
  // DEVELOPER STAGE-SELECT & MECHANIC SANDBOX MODAL (`[F2]` / `调试`)
  // ==========================================================================
  private getFlatEncounterStages(): {
    index: number;
    mapId: string;
    mapName: string;
    encId: string;
    chapterLabel: string;
    encName: string;
    subtitle: string;
    detachmentTag?: string;
    recLevel: number;
    roamPos: { x: number; y: number; facing: Facing };
    enemyPreviewDex: number[];
  }[] {
    const preBattleRoamSpots: Record<string, { x: number; y: number; facing: Facing }> = {
      enc1_r201_barry: { x: 22, y: 25, facing: 0 },
      enc3_verity_galactic: { x: 31, y: 27, facing: 3 },
      enc4_r202_bend: { x: 14, y: 20, facing: 0 },
      enc5_jubilife_looker: { x: 11, y: 25, facing: 0 },
      enc6_r203_barry: { x: 33, y: 18, facing: 1 },
      enc7_oreburgh_mine: { x: 20, y: 24, facing: 2 },
      enc8_oreburgh_gym_roark: { x: 24, y: 14, facing: 1 },
    };

    const list: ReturnType<PlatinumUIManager['getFlatEncounterStages']> = [];
    let idx = 0;
    for (const m of SINNOH_MAPS) {
      for (const enc of m.encounters) {
        const enemyDex = Array.from(
          new Set(
            enc.units
              .filter((u) => (u.team ?? 'enemy') === 'enemy' && !u.isTrainer)
              .map((u) => SPECIES[u.speciesId]?.dexNo)
              .filter((d): d is number => Boolean(d))
          )
        ).slice(0, 5);

        list.push({
          index: idx++,
          mapId: m.id,
          mapName: m.name,
          encId: enc.id,
          chapterLabel: enc.chapterLabel,
          encName: enc.name,
          subtitle: enc.subtitle,
          detachmentTag: enc.detachment
            ? `${enc.detachment.squadName} · ${enc.detachment.missionType}`
            : undefined,
          recLevel: enc.recLevel,
          roamPos: preBattleRoamSpots[enc.id] ?? {
            x: m.defaultSpawn.x,
            y: m.defaultSpawn.y,
            facing: m.defaultSpawn.facing,
          },
          enemyPreviewDex: enemyDex,
        });
      }
    }
    return list;
  }

  private ensureActiveWorldSave(): { save: CampaignSaveData; world: SinnohWorldEngine } {
    let save = this.callbacks.getSave();
    if (!save) {
      save = saveStore.load() ?? createNewCampaign(this.chosenHero, this.chosenStarter);
    }
    let world = this.callbacks.getWorld();
    if (!world || this.screen === 'title') {
      this.callbacks.startWorldWithSave(save);
      world = this.callbacks.getWorld()!;
    }
    return { save, world };
  }

  private syncSquadForDevTargetLevel(
    save: CampaignSaveData,
    targetLv: number,
    includeStoryPartners = true
  ) {
    for (const m of SINNOH_MAPS) {
      if (!save.unlockedMaps.includes(m.id)) save.unlockedMaps.push(m.id);
    }

    if (includeStoryPartners) {
      const milestonePartners: { minLv: number; speciesId: string; meta: CompanionProfileMeta }[] = [
        {
          minLv: 6,
          speciesId: 'bidoof',
          meta: {
            nickname: '阿憨·大牙狸',
            companionId: 'grass_ahan',
            bondGroup: 'grassroots_trio',
            bonusMoves: ['sapper_mine'],
            bio: '201号草根三结义大哥，擅长工兵埋雷与桥头死守。',
          },
        },
        {
          minLv: 6,
          speciesId: 'kricketot',
          meta: {
            nickname: '阿鸣·圆法师',
            companionId: 'grass_aming',
            bondGroup: 'grassroots_trio',
            bio: '201号草根三结义二哥，与兄弟并肩时爆发草根同心战力。',
          },
        },
        {
          minLv: 6,
          speciesId: 'starly',
          meta: {
            nickname: '阿土·姆克儿',
            companionId: 'grass_atu',
            bondGroup: 'grassroots_trio',
            bio: '201号草根三结义三弟，掠河侦察保护兄长侧翼。',
          },
        },
        {
          minLv: 8,
          speciesId: 'ralts',
          meta: {
            nickname: '小星·拉鲁拉丝',
            companionId: 'star_ralts',
            bio: '心齐湖救下的幼灵，微末起步、历尽战火成长为全队圣愈核心。',
          },
        },
        {
          minLv: 13,
          speciesId: 'machop',
          meta: {
            nickname: '铁拳·腕力',
            companionId: 'tiequan_machop',
            bio: '203荒谷古祠折服的破岩苦修士，专克重甲盾阵。',
          },
        },
        {
          minLv: 15,
          speciesId: 'riolu',
          meta: {
            nickname: '苍牙·利欧路',
            companionId: 'cangya_riolu',
            bio: '玄铁铁筒封存十年的波导遗孤，于三号竖井破壳参战。',
          },
        },
        {
          minLv: 16,
          speciesId: 'scyther',
          meta: {
            nickname: '断风·飞天螳螂',
            companionId: 'duanfeng',
            bio: '左镰折断的老救援队员，顺黑金暗渠死里逃生归队。',
          },
        },
        {
          minLv: 19,
          speciesId: 'buizel',
          meta: {
            nickname: '浮风·泳圈鼬',
            companionId: 'fufeng_buizel',
            bio: '花苑河谷老放排人的搭档，咬断征粮船缆绳的水路尖兵。',
          },
        },
        {
          minLv: 22,
          speciesId: 'gastly',
          meta: {
            nickname: '夜灯·鬼斯',
            companionId: 'yedeng_gastly',
            bio: '在百代洋馆空餐桌前点了三十年蜡烛的旧仆之灵。',
          },
        },
        {
          minLv: 25,
          speciesId: 'luxio',
          meta: {
            nickname: '雷牙·勒克猫',
            companionId: 'leiya_luxio',
            bio: '206高架栈桥边防驿站的裂耳传令老犬。',
          },
        },
        {
          minLv: 27,
          speciesId: 'gible',
          meta: {
            nickname: '沙锋·圆陆鲨',
            companionId: 'shafeng_gible',
            bio: '迷幻沙窟塌方下守着旅人旧罗盘的幼龙。',
          },
        },
        {
          minLv: 37,
          speciesId: 'metang',
          meta: {
            nickname: '铁心·金属怪',
            companionId: 'tiexin_metang',
            bio: '钢铁岛磁矿深处卸下银河算力枷锁的古代罗盘核心。',
          },
        },
        {
          minLv: 40,
          speciesId: 'sneasel',
          meta: {
            nickname: '霜刃·狃拉',
            companionId: 'shuangren_sneasel',
            bio: '217暴风雪道在松树刻爪痕引路的雪山猎户遗伴。',
          },
        },
      ];

      for (const mp of milestonePartners) {
        const alreadyHas = save.roster.some((r) => r.companionId === mp.meta.companionId);
        if (targetLv >= mp.minLv && !alreadyHas) {
          recruitStoryPokemon(save, mp.speciesId, targetLv, mp.meta);
        }
      }
    }

    // Scale every roster member to targetLv (including Grassroots Trio full evolutionary growth!)
    for (const rp of save.roster) {
      rp.level = Math.max(rp.level, targetLv);
      let guard = 0;
      while (guard++ < 3) {
        const sp = SPECIES[rp.speciesId];
        const lvEvo = sp?.evolutions?.find((e) => e.level !== undefined && rp.level >= e.level);
        if (!lvEvo) break;
        evolveRosterMember(save, rp, lvEvo.toSpeciesId);
      }
      const activeMoves = getRosterActiveMoveIds(rp);
      for (const mId of getUnlockedMoveIds(rp.speciesId, rp.level)) {
        if (activeMoves.length >= 4) break;
        if (!activeMoves.includes(mId)) activeMoves.push(mId);
      }
      rp.equippedMoves = activeMoves.slice(0, 4);
      rp.movePPs = {};
      for (const mId of rp.equippedMoves) {
        rp.movePPs[mId] = getMove(mId).maxPP;
      }
    }

    // Ensure adequate potions & PP ethers for testing
    save.inventory.potion = Math.max(save.inventory.potion ?? 0, 8);
    save.inventory.super_potion = Math.max(save.inventory.super_potion ?? 0, 5);
    save.inventory.pp_ether = Math.max(save.inventory.pp_ether ?? 0, 5);
    saveStore.save(save);
  }

  private executeDevJumpEncounter(mapId: string, encId: string, startBattleImmediately: boolean) {
    const flat = this.getFlatEncounterStages();
    const entry = flat.find((e) => e.mapId === mapId && e.encId === encId);
    if (!entry) return;

    const { save, world } = this.ensureActiveWorldSave();
    if (this.devAutoScaleSquad) {
      this.syncSquadForDevTargetLevel(save, entry.recLevel, true);
    }

    this.closeOverlay();
    if (startBattleImmediately) {
      world.devStartEncounterNow(mapId, encId, this.devSkipIntro);
      this.toast(`已直达战役：${entry.encName} (推荐 Lv.${entry.recLevel})`);
    } else {
      const resetMine = encId === 'enc7_oreburgh_mine' ? ['ore_sw_west', 'ore_sw_east'] : undefined;
      world.devTeleportToRoam(mapId, entry.roamPos.x, entry.roamPos.y, entry.roamPos.facing, {
        resetEncounterId: encId,
        resetMechanismIds: resetMine,
      });
      this.toast(`已传送至【${entry.encName}】战前位置，向前即可触发剧情/机关！`);
    }
  }

  private renderDevModal(toastHTML: string) {
    const flatEncs = this.getFlatEncounterStages();
    const picked = flatEncs[this.devSelectedEncIdx] ?? flatEncs[0];
    const w = this.callbacks.getWorld();
    const inBattle = Boolean(w && w.worldPhase === 'tactical_battle');

    this.root.innerHTML = `
      ${toastHTML}
      <div class="gba-summary-screen interactive">
        <div class="gba-summary-topbar">
          <span class="px-28" style="color:#ffffff; text-shadow:2px 2px 0 #281040;">
            开发者快速选关 · 机制测试台 [F2]（左右键/Tab 切换关卡列表↔右侧沙盒）
          </span>
          <button class="poke-btn poke-btn-red" id="dev-close">关闭 [X / F2]</button>
        </div>

        <div class="gba-summary-body">
          <!-- Left Column: All 28 Story & Gym Encounters Direct Jump -->
          <div class="poke-white-box" style="display:flex; flex-direction:column; gap:8px; min-height:0; ${
            this.devFocusZone === 'stages' ? 'outline:3px solid #ffe048;' : ''
          }">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #98b8b0; padding-bottom:4px;">
              <span class="px-28">${this.devFocusZone === 'stages' ? '▶ ' : ''}选择关卡 / 战棋遭遇战</span>
              <span style="color:var(--poke-ink-sub);">共 ${flatEncs.length} 战</span>
            </div>

            <div class="list-scroll" style="flex:1;">
              ${flatEncs
                .map((st, idx) => {
                  const isSel = idx === this.devSelectedEncIdx;
                  return `
                  <div class="gba-slot-row ${isSel ? 'selected' : ''}" data-devenc="${idx}" style="justify-content:space-between; padding:6px 8px;">
                    <span style="display:flex; align-items:center; gap:6px;">
                      ${pxCursor(isSel)}
                      <span>${idx + 1}. ${st.encName}</span>
                    </span>
                    <span style="color:#186838;">Lv ${st.recLevel}</span>
                  </div>`;
                })
                .join('')}
            </div>

            <div style="border-top:2px solid #98b8b0; padding-top:6px; display:flex; flex-direction:column; gap:6px;">
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:2px 4px;">
                <input type="checkbox" id="dev-autoscale" data-devtool="2" ${this.devAutoScaleSquad ? 'checked' : ''} style="width:20px; height:20px;" />
                <span>跳关时自动匹配推荐等级并补齐前序剧情伙伴</span>
              </label>
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer; padding:2px 4px;">
                <input type="checkbox" id="dev-skipintro" data-devtool="3" ${this.devSkipIntro ? 'checked' : ''} style="width:20px; height:20px;" />
                <span>直接开战时跳过战前剧情对话</span>
              </label>
            </div>
          </div>

          <!-- Right Column: Selected Stage Preview + Mechanic Sandboxes & Squad Cheats -->
          <div style="display:flex; flex-direction:column; gap:10px; min-height:0; overflow-y:auto;">
            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:baseline;">
                <span class="px-28" style="color:var(--fe-gold);">${picked.chapterLabel} · ${picked.encName}</span>
                <span>推荐 Lv ${picked.recLevel}</span>
              </div>
              <div style="color:#cce4ff; line-height:1.35;">${picked.subtitle}</div>
              ${
                picked.detachmentTag
                  ? `<div style="color:#ffd878; background:#162a64; padding:3px 8px;">◆ 分遣编制：${picked.detachmentTag}</div>`
                  : ''
              }
              <div style="display:flex; align-items:center; gap:8px; background:#162a64; padding:4px 8px;">
                <span style="color:var(--fe-gold);">敌方阵容：</span>
                ${picked.enemyPreviewDex
                  .map((dex) => `<img src="${assets.getHGSSPortraitUrl(dex)}" width="42" height="42" alt="" />`)
                  .join('')}
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <button class="poke-btn poke-btn-blue px-28" id="dev-fight-now" data-devtool="0" style="padding:8px;">
                  ▶ 直接开战 [Z]
                </button>
                <button class="poke-btn poke-btn-green px-28" id="dev-roam-before" data-devtool="1" style="padding:8px;">
                  传送至战前地图
                </button>
              </div>
            </div>

            <!-- Terrain / Field HM Puzzle Sandboxes -->
            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="color:var(--fe-gold);">地形机关与秘传技能专项测试（一键传送）</div>
              <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
                <button class="poke-btn" id="dev-test-surf" data-devtool="4">心齐湖冲浪登岛</button>
                <button class="poke-btn" id="dev-test-ledge" data-devtool="5">跳台&居合斩树</button>
                <button class="poke-btn" id="dev-test-boulder" data-devtool="6">炭坑怪力推石</button>
              </div>
            </div>

            <!-- Squad Level / Evolution / Item Cheats -->
            <div class="fe-blue-panel" style="display:flex; flex-direction:column; gap:6px;">
              <div style="color:var(--fe-gold);">队伍等级 · 进化 · 全道具沙盒</div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                <button class="poke-btn poke-btn-green" id="dev-lv-plus3" data-devtool="7">全队 +3 级 (学新招/进化)</button>
                <button class="poke-btn" id="dev-lv-16" data-devtool="8">设为 Lv.16 (一阶进化队)</button>
                <button class="poke-btn" id="dev-lv-36" data-devtool="9">设为 Lv.36 (终阶大招队)</button>
                <button class="poke-btn" id="dev-all-items" data-devtool="10">发放全进化石+满药+装备</button>
                <button class="poke-btn" id="dev-all-partners" data-devtool="11">补全测试伙伴(圆陆鲨等)</button>
                ${
                  inBattle
                    ? `<button class="poke-btn poke-btn-blue" id="dev-win-battle" data-devtool="12">★ 一键本战胜利</button>`
                    : `<button class="poke-btn" id="dev-open-party" data-devtool="12">打开宝可梦编队/进化</button>`
                }
              </div>
              ${
                inBattle
                  ? `<button class="poke-btn poke-btn-green" id="dev-heal-battle" data-devtool="13" style="width:100%;">
                      ♥ 战场我方全员满血 · 满PP · 清异常
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#dev-close')?.addEventListener('click', () => {
      this.callbacks.playSfx('cancel');
      this.closeOverlay();
    });

    this.root.querySelector('#dev-autoscale')?.addEventListener('change', (e) => {
      this.devAutoScaleSquad = (e.target as HTMLInputElement).checked;
    });
    this.root.querySelector('#dev-skipintro')?.addEventListener('change', (e) => {
      this.devSkipIntro = (e.target as HTMLInputElement).checked;
    });

    this.root.querySelectorAll<HTMLElement>('[data-devenc]').forEach((row) => {
      row.addEventListener('click', () => {
        this.devSelectedEncIdx = Number(row.dataset.devenc);
        this.callbacks.playSfx('cursor');
        this.render();
      });
      row.addEventListener('dblclick', () => {
        const st = flatEncs[Number(row.dataset.devenc)];
        if (st) this.executeDevJumpEncounter(st.mapId, st.encId, true);
      });
    });

    this.root.querySelector('#dev-fight-now')?.addEventListener('click', () => {
      this.executeDevJumpEncounter(picked.mapId, picked.encId, true);
    });
    this.root.querySelector('#dev-roam-before')?.addEventListener('click', () => {
      this.executeDevJumpEncounter(picked.mapId, picked.encId, false);
    });

    // Special Terrain / HM Sandboxes
    this.root.querySelector('#dev-test-surf')?.addEventListener('click', () => {
      const { save, world } = this.ensureActiveWorldSave();
      if (!save.roster.some((r) => SPECIES[r.speciesId]?.types.includes('Water') && r.inParty)) {
        recruitStoryPokemon(save, 'buizel', 18);
      }
      this.closeOverlay();
      world.devTeleportToRoam('map2_verity_lake', 24, 22, 0);
      this.toast('已传送至心齐湖岸（水系伙伴在队），直接向北走即可下水冲浪登湖心岛！');
    });

    this.root.querySelector('#dev-test-ledge')?.addEventListener('click', () => {
      const { save, world } = this.ensureActiveWorldSave();
      if (!save.roster.some((r) => r.speciesId === 'scyther')) {
        recruitStoryPokemon(save, 'scyther', 16, {
          nickname: '断风·飞天螳螂',
          companionId: 'duanfeng',
          bio: '左镰折断的老救援队员，兼具飞行越障与居合斩秘传绝技。',
        });
      }
      this.closeOverlay();
      world.devTeleportToRoam('map8_eterna_forest', 40, 28, 2, {
        resetMechanismIds: ['map8_eterna_forest_cut_40_30'],
      });
      this.toast('已传送至百代古森林暗道口！向南可测试【居合斩】劈开荆棘小树取青苔秘匣！');
    });

    this.root.querySelector('#dev-test-boulder')?.addEventListener('click', () => {
      const { world } = this.ensureActiveWorldSave();
      this.closeOverlay();
      world.devTeleportToRoam('map6_oreburgh_citadel', 21, 26, 2, {
        resetEncounterId: 'enc7_oreburgh_mine',
        resetMechanismIds: ['ore_sw_west', 'ore_sw_east'],
      });
      this.toast('已重置黑金三号竖井双巨石机关！向东西两侧推动圆形矿石压合石板即可开闸！');
    });

    // Squad Level / Evolution / Item Sandbox Buttons
    const applyLevelAdjust = (mode: 'plus3' | 'set16' | 'set36') => {
      const { save, world } = this.ensureActiveWorldSave();
      for (const rp of save.roster) {
        rp.level =
          mode === 'plus3'
            ? Math.min(50, rp.level + 3)
            : mode === 'set16'
            ? Math.max(16, rp.level)
            : 36;
        let guard = 0;
        while (guard++ < 3) {
          const sp = SPECIES[rp.speciesId];
          const lvEvo = sp?.evolutions?.find((e) => e.level !== undefined && rp.level >= e.level);
          if (!lvEvo) break;
          evolveRosterMember(save, rp, lvEvo.toSpeciesId);
        }
        const activeMoves = getRosterActiveMoveIds(rp);
        for (const mId of getUnlockedMoveIds(rp.speciesId, rp.level)) {
          if (activeMoves.length >= 4) break;
          if (!activeMoves.includes(mId)) activeMoves.push(mId);
        }
        rp.equippedMoves = activeMoves.slice(0, 4);
        rp.movePPs = {};
        for (const mId of rp.equippedMoves) rp.movePPs[mId] = getMove(mId).maxPP;
      }
      saveStore.save(save);

      // If currently inside a tactical battle, also hot-refresh live player units!
      if (world.worldPhase === 'tactical_battle') {
        for (const u of world.units) {
          if (u.team === 'player' && u.rosterUid) {
            const rp = save.roster.find((r) => r.uid === u.rosterUid);
            if (!rp) continue;
            const newSp = SPECIES[rp.speciesId];
            const st = calcScaledStats(rp.speciesId, rp.level);
            u.speciesId = rp.speciesId;
            u.dexNo = newSp.dexNo;
            u.name = rp.nickname ?? newSp.name;
            u.abilityId = newSp.abilityId;
            u.types = [...newSp.types];
            u.moveMode = newSp.moveMode;
            u.moveRange = newSp.moveRange;
            u.jump = newSp.jump;
            u.level = rp.level;
            u.maxHp = st.maxHp;
            u.hp = st.maxHp;
            u.displayHp = st.maxHp;
            u.atk = st.atk;
            u.def = st.def;
            u.spAtk = st.spAtk;
            u.spDef = st.spDef;
            u.spd = st.spd;
            u.moves = getUnlockedMoveIds(rp.speciesId, rp.level).map((mId) => {
              const mv = getMove(mId);
              return { moveId: mId, pp: mv.maxPP, maxPP: mv.maxPP };
            });
          }
        }
      }

      this.callbacks.playSfx('evolve');
      this.toast(
        mode === 'plus3'
          ? '全队等级 +3！已自动习得新招式并完成等级进化！'
          : mode === 'set16'
          ? '全队已升至 Lv.16 一阶进化形态！'
          : '全队已升至 Lv.36 终阶形态（大招与高速先制技已解锁）！'
      );
    };

    this.root.querySelector('#dev-lv-plus3')?.addEventListener('click', () => applyLevelAdjust('plus3'));
    this.root.querySelector('#dev-lv-16')?.addEventListener('click', () => applyLevelAdjust('set16'));
    this.root.querySelector('#dev-lv-36')?.addEventListener('click', () => applyLevelAdjust('set36'));

    this.root.querySelector('#dev-all-items')?.addEventListener('click', () => {
      const { save } = this.ensureActiveWorldSave();
      for (const it of Object.values(ITEMS)) {
        const grant = it.category === 'medicine' ? 25 : it.category === 'stone' ? 8 : 5;
        save.inventory[it.id] = Math.max(save.inventory[it.id] ?? 0, grant);
      }
      saveStore.save(save);
      this.callbacks.playSfx('heal');
      this.toast('已发放全部进化之石×8、全伤药/PP灵药×25 与全部战术携带装备！');
    });

    this.root.querySelector('#dev-all-partners')?.addEventListener('click', () => {
      const { save } = this.ensureActiveWorldSave();
      const beforeCnt = save.roster.length;
      const avgLv = Math.max(40, save.roster[0]?.level ?? 40);
      this.syncSquadForDevTargetLevel(save, avgLv, true);
      const added = save.roster.length - beforeCnt;
      this.callbacks.playSfx('confirm');
      this.toast(
        added > 0
          ? `已集结全部 14 位神奥剧情同伴（补入 ${added} 位）并同步战力！`
          : '全部 14 位剧情有名同伴均已集结在册！'
      );
    });

    this.root.querySelector('#dev-open-party')?.addEventListener('click', () => {
      this.ensureActiveWorldSave();
      this.openCampOverlay('party');
    });

    this.root.querySelector('#dev-win-battle')?.addEventListener('click', () => {
      const curW = this.callbacks.getWorld();
      this.closeOverlay();
      curW?.devWinCurrentBattle();
    });

    this.root.querySelector('#dev-heal-battle')?.addEventListener('click', () => {
      const curW = this.callbacks.getWorld();
      this.closeOverlay();
      curW?.devHealBattleSquad();
    });

    if (this.devFocusZone === 'tools') {
      const toolEls = Array.from(this.root.querySelectorAll<HTMLElement>('[data-devtool]'));
      if (this.devToolIdx >= toolEls.length) this.devToolIdx = 0;
      const focused = toolEls[this.devToolIdx];
      const highlightEl =
        focused?.tagName === 'INPUT' ? focused.parentElement ?? focused : focused;
      highlightEl?.classList.add('kb-focus-target');
      highlightEl?.scrollIntoView({ block: 'nearest' });
    } else {
      this.root
        .querySelector<HTMLElement>('.list-scroll .selected')
        ?.scrollIntoView({ block: 'nearest' });
    }
  }
}
