import { assets } from './engine/assets';
import { GBAAudio } from './engine/audio';
import { GBAInput } from './engine/input';
import { renderTitleOpenWorldShowcase, SinnohWorldEngine } from './game/SinnohWorldEngine';
import { CHARACTERS, getCharacterMugshot } from './game/data/characters';
import { CampaignSaveData, saveStore } from './game/state';
import { PlatinumUIManager } from './ui/PlatinumUI';

class PlatinumTacticsApp {
  private mapStage: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private audio: GBAAudio;
  private input: GBAInput;
  private ui: PlatinumUIManager;

  private campaign: CampaignSaveData | null = null;
  private world: SinnohWorldEngine | null = null;
  private lastTime = performance.now();
  private tick = 0;
  private muted = false;

  constructor() {
    assets.ensureManifest();
    assets.preloadSpecies([387, 390, 393, 403, 396, 397, 398, 399, 400, 401, 402, 280, 445, 483, 484, 487]);
    for (const ch of Object.values(CHARACTERS)) {
      assets.getImage(ch.overworldSheet);
      assets.getImage(getCharacterMugshot(ch.id));
    }

    this.mapStage = document.getElementById('map-stage') as HTMLElement;
    this.canvas = document.getElementById('diorama-canvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;

    this.audio = new GBAAudio();
    this.input = new GBAInput(this.canvas, () => this.audio.unlock());

    const uiRoot = document.getElementById('ui-layer') as HTMLElement;
    const sidebarRoot = document.getElementById('gba-sidebar') as HTMLElement;
    this.ui = new PlatinumUIManager(uiRoot, sidebarRoot, {
      getSave: () => this.campaign,
      startWorldWithSave: (save) => this.launchOpenWorld(save),
      getWorld: () => this.world,
      returnToTitle: () => this.exitToTitle(),
      onLayoutChanged: () => this.syncStageCanvasSize(),
      playSfx: (name) => this.audio.sfx(name),
      setBGM: (track) => this.audio.playBGM(track),
      toggleMute: () => {
        this.audio.unlock();
        this.muted = this.audio.toggleMute();
        return this.muted;
      },
      isMuted: () => this.muted,
      toggleFullscreen: () => this.toggleBrowserFullscreen(),
      isFullscreen: () => Boolean(document.fullscreenElement),
    });

    this.syncStageCanvasSize();
    window.addEventListener('resize', () => this.syncStageCanvasSize());
    document.addEventListener('fullscreenchange', () => {
      this.syncStageCanvasSize();
      this.ui.render();
    });
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'F2' || e.code === 'Backquote') && !e.repeat) {
        e.preventDefault();
        this.ui.toggleDevOverlay();
      } else if (e.code === 'KeyF' && !e.repeat) {
        this.toggleBrowserFullscreen();
      } else if (e.code === 'KeyM' && !e.repeat) {
        this.audio.unlock();
        this.muted = this.audio.toggleMute();
        this.ui.render();
      } else if (e.code === 'KeyV' && !e.repeat && this.world) {
        this.world.cycleGameSpeed();
      } else if (
        e.code === 'KeyC' &&
        !e.repeat &&
        this.ui.screen === 'world' &&
        this.ui.overlayModal === 'none' &&
        this.world &&
        this.world.mode !== 'transition' &&
        this.world.mode !== 'dialogue' &&
        this.world.mode !== 'action_anim' &&
        this.world.mode !== 'evolve_anim' &&
        this.world.mode !== 'move_learn'
      ) {
        e.preventDefault();
        this.ui.toggleSidebarFocus();
      } else if (e.code === 'Minus' && this.world && this.ui.overlayModal === 'none') {
        this.world.adjustZoom(-0.08);
      } else if (e.code === 'Equal' && this.world && this.ui.overlayModal === 'none') {
        this.world.adjustZoom(0.08);
      } else if (e.code === 'Digit0' && !e.repeat && this.world && this.ui.overlayModal === 'none') {
        this.world.resetCameraView();
      } else if (e.code === 'Tab' && this.ui.screen === 'world' && this.ui.overlayModal === 'none') {
        e.preventDefault();
        this.ui.toggleSidebarDetail();
      }
    });

    this.campaign = saveStore.load();
    // Auto-resume straight into active map on Vite HMR reloads so rapid development never resets the player back to Stage 1!
    if (this.campaign && sessionStorage.getItem('agy_active_world') === '1') {
      this.launchOpenWorld(this.campaign);
    } else {
      this.ui.showTitle();
    }

    requestAnimationFrame((now) => this.loop(now));
  }

  private syncStageCanvasSize() {
    const rect = this.mapStage.getBoundingClientRect();
    const w = Math.max(540, Math.round(rect.width || window.innerWidth));
    const h = Math.max(480, Math.round(rect.height || window.innerHeight));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private toggleBrowserFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  private launchOpenWorld(save: CampaignSaveData) {
    this.campaign = save;
    try {
      sessionStorage.setItem('agy_active_world', '1');
    } catch {
      // ignore
    }
    this.world?.destroy();
    this.ui.showWorld();
    this.syncStageCanvasSize();
    this.world = new SinnohWorldEngine(
      this.canvas,
      this.input,
      this.audio,
      this.campaign,
      {
        onUIUpdate: () => this.ui.render(),
        onToast: (msg) => this.ui.toast(msg),
        onOpenCampTab: (tab) => this.ui.openCampOverlay(tab),
        onOpenMapTravel: () => this.ui.openTravelOverlay(),
        onToggleStartMenu: () => this.ui.toggleStartMenu(),
      }
    );
    this.ui.render();
  }

  private exitToTitle() {
    try {
      sessionStorage.setItem('agy_active_world', '0');
    } catch {
      // ignore
    }
    this.world?.destroy();
    this.world = null;
    this.ui.showTitle();
  }

  private loop(now: number) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.tick += dt;

    this.input.beginFrame(dt);

    if (this.ui.screen === 'title') {
      if (this.ui.overlayModal === 'dev') {
        if (this.input.justPressedOrRepeated('UP')) this.ui.handleModalKey('UP');
        else if (this.input.justPressedOrRepeated('DOWN')) this.ui.handleModalKey('DOWN');
        else if (this.input.justPressedOrRepeated('LEFT')) this.ui.handleModalKey('LEFT');
        else if (this.input.justPressedOrRepeated('RIGHT')) this.ui.handleModalKey('RIGHT');
        else if (this.input.justPressed('A')) this.ui.handleModalKey('A');
        else if (this.input.justPressed('B')) this.ui.handleModalKey('B');
        else if (this.input.justPressed('SELECT')) this.ui.handleModalKey('SELECT');
      } else {
        if (this.input.justPressedOrRepeated('UP')) this.ui.handleTitleKey('UP');
        else if (this.input.justPressedOrRepeated('DOWN')) this.ui.handleTitleKey('DOWN');
        else if (this.input.justPressedOrRepeated('LEFT')) this.ui.handleTitleKey('LEFT');
        else if (this.input.justPressedOrRepeated('RIGHT')) this.ui.handleTitleKey('RIGHT');
        else if (this.input.justPressed('A') || this.input.justPressed('START')) this.ui.handleTitleKey('A');
        else if (this.input.justPressed('B')) this.ui.handleTitleKey('B');
      }

      renderTitleOpenWorldShowcase(this.ctx, this.canvas.width, this.canvas.height, this.tick);
    } else if (this.world) {
      if (
        this.ui.overlayModal === 'camp' ||
        this.ui.overlayModal === 'travel' ||
        this.ui.overlayModal === 'dev'
      ) {
        if (this.input.justPressedOrRepeated('UP')) this.ui.handleModalKey('UP');
        else if (this.input.justPressedOrRepeated('DOWN')) this.ui.handleModalKey('DOWN');
        else if (this.input.justPressedOrRepeated('LEFT')) this.ui.handleModalKey('LEFT');
        else if (this.input.justPressedOrRepeated('RIGHT')) this.ui.handleModalKey('RIGHT');
        else if (this.input.justPressed('A')) this.ui.handleModalKey('A');
        else if (this.input.justPressed('B')) this.ui.handleModalKey('B');
        else if (this.input.justPressed('L')) this.ui.handleModalKey('L');
        else if (this.input.justPressed('R')) this.ui.handleModalKey('R');
        else if (this.input.justPressed('SELECT')) this.ui.handleModalKey('SELECT');
      } else if (this.ui.sidebarFocusActive) {
        if (
          this.world.mode === 'transition' ||
          this.world.mode === 'dialogue' ||
          this.world.mode === 'action_anim' ||
          this.world.mode === 'evolve_anim' ||
          this.world.mode === 'move_learn'
        ) {
          this.ui.sidebarFocusActive = false;
          this.world.update(dt);
        } else {
          if (this.input.justPressedOrRepeated('UP')) this.ui.handleSidebarFocusKey('UP');
          else if (this.input.justPressedOrRepeated('DOWN')) this.ui.handleSidebarFocusKey('DOWN');
          else if (this.input.justPressedOrRepeated('LEFT')) this.ui.handleSidebarFocusKey('LEFT');
          else if (this.input.justPressedOrRepeated('RIGHT')) this.ui.handleSidebarFocusKey('RIGHT');
          else if (this.input.justPressed('A')) this.ui.handleSidebarFocusKey('A');
          else if (this.input.justPressed('B')) this.ui.handleSidebarFocusKey('B');
          else if (this.input.justPressed('START')) this.ui.handleSidebarFocusKey('START');
        }
      } else {
        if (this.world.worldPhase === 'free_roam' && this.world.mode !== 'dialogue') {
          if (this.input.justPressed('L')) this.ui.cycleRoamInspected(-1);
          else if (this.input.justPressed('R')) this.ui.cycleRoamInspected(1);
        }
        this.world.update(dt);
        if (this.world.worldPhase === 'tactical_battle') {
          this.ui.syncLiveCombatHPBar(this.world);
        }
      }
      this.world.render(this.ctx);
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new PlatinumTacticsApp();
});
