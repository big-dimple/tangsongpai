import {GAME_NAME,GAME_DESCRIPTION} from './game/Brand';
import {normalizeTextSetter,observePlayerText} from './game/PlayerFacingText';
import Phaser from 'phaser';
import './style.css';
import { BootScene } from './game/BootScene';
import { TitleScene } from './game/TitleScene';
import { CharacterSelectScene } from './game/CharacterSelectScene';
import { GameScene } from './game/GameScene';
import { IntermissionScene } from './game/IntermissionScene';
import { ShopScene } from './game/ShopScene';
import {installRunMenu} from './game/RunMenu';
import {AudioEngine} from './audio/AudioEngine';
import {installOpeningAudio} from './audio/OpeningAudio';
import {installViewport,viewportMetrics} from './platform/Viewport';
import {prefersCanvasRenderer} from './platform/Renderer';
import {installGamepadNavigation} from './game/GamepadNavigation';
import {warmCinematicTransitions} from './game/CinematicTransitions';
import {registerAssetServiceWorker} from './platform/ServiceWorker';

const viewport=viewportMetrics();

const config: Phaser.Types.Core.GameConfig = {
  type: prefersCanvasRenderer()?Phaser.CANVAS:Phaser.AUTO,
  parent: 'app',
  width: Math.ceil(viewport.width*viewport.density),
  height: Math.ceil(viewport.height*viewport.density),
  backgroundColor: '#100d13',
  scene: [BootScene, TitleScene, CharacterSelectScene, GameScene, IntermissionScene, ShopScene],
  scale: {
    mode: Phaser.Scale.NONE,
    zoom: 1/viewport.density,
    autoRound: true,
  },
  render: { antialias: true, pixelArt: false, preserveDrawingBuffer: true },
  audio: {noAudio:true}, // AudioEngine owns the application context; Phaser's unused manager must not block boot.
  callbacks: {postBoot:installViewport},
};

normalizeTextSetter(Phaser.GameObjects.Text.prototype);
observePlayerText(document.body);
const game = new Phaser.Game(config);
game.canvas.tabIndex=0;
document.title=GAME_NAME;document.querySelector('meta[name=description]')?.setAttribute('content',GAME_NAME+' · '+GAME_DESCRIPTION);
game.canvas.setAttribute('aria-label',GAME_NAME+'牌桌，方向键聚焦手牌，空格选牌，Enter 查看详情');
installRunMenu(game);
installGamepadNavigation(game);
registerAssetServiceWorker();
game.events.once('ready',()=>warmCinematicTransitions(game));
const audio=AudioEngine.shared;
const stopOpeningAudio=installOpeningAudio(audio);
const suspendAudio=()=>audio.setSuspended(document.hidden);
const reconnectAudio=()=>audio.retrySamplesAfterReconnect();
document.addEventListener('visibilitychange',suspendAudio);
window.addEventListener('online',reconnectAudio);
game.events.once('destroy',()=>{stopOpeningAudio();audio.setSuspended(true);document.removeEventListener('visibilitychange',suspendAudio);window.removeEventListener('online',reconnectAudio);});

// Read-only browser observers are available only in the explicit E2E build mode.
if (import.meta.env.MODE === 'e2e' && new URLSearchParams(window.location.search).get('harness') === '1') {
  game.registry.set('uiDiagnostics',[]);
  (window as unknown as { __harness: { game: Phaser.Game } }).__harness = { game };
}
