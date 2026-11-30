import {pcHeroKey,pcHeroURL} from './PcHeroArt';
import {sceneResources} from './SceneResources';
import type Phaser from 'phaser';
import type {R2RunState} from '../domain/r2Run';
import {ImageWarmupQueue,type WarmImage} from './ImageWarmupQueue';
import {imageWarmupStatus} from './ImageWarmupStatus';
import {CHARACTERS,type CharacterId} from './characters';
import {avatarKey,avatarURL,selectionPortraitKey,selectionPortraitURL,portraitURL,portraitKey,portraitFocusKey,portraitFocusURL,heroEyesKey,heroEyesURL} from './portraits';
import {COURT_ART} from './HanddrawnArt';
import {JOKER_ART} from './jokerArt';
import {assetUrl} from './theme';
import {hasActiveForegroundArt,loadArtTexture} from './ArtTextureLoading';
import {goodsArtKey} from './GoodsArtLoading';
import {goodsArtUrl,GOODS_ART} from './GoodsArt';
import {AudioEngine,type AudioScene} from '../audio/AudioEngine';
import {areThumbnailAtlasesReady,ensureThumbnailAtlases} from './ThumbnailAtlasLoader';
const queues=new WeakMap<Phaser.Game,ImageWarmupQueue>();
const shops=new WeakMap<Phaser.Game,{identity:string;controller:AbortController}>();
const deferredBgm=new WeakMap<Phaser.Game,{timer?:ReturnType<typeof setTimeout>;target?:AudioScene}>();
function shopIdentity(game:Phaser.Game):string|undefined {
  const run=game.registry.get('runController')?.state as R2RunState|undefined;
  return run?.phase==='shop'&&run.shop?`${run.runId}/${run.shop.visitIndex}/${run.shop.rerollCount}`:undefined;
}
function retireShop(game:Phaser.Game):void {const old=shops.get(game);if(old&&old.identity!==shopIdentity(game)){old.controller.abort();shops.delete(game);}}

const speculative=()=>{const c=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;return !c?.saveData&&!c?.effectiveType?.includes('2g');};
/** Defer speculative BGM prefetch behind visible screen art & thumbnail atlases so multi-MB audio never starves card faces. */
function scheduleDeferredSceneMusic(game:Phaser.Game,target:AudioScene):void {
  let state=deferredBgm.get(game);
  if(!state){
    state={};deferredBgm.set(game,state);
    game.events?.once?.('destroy',()=>{clearTimeout(state!.timer);deferredBgm.delete(game);});
  }
  state.target=target;
  clearTimeout(state.timer);
  const run=()=>{
    if(deferredBgm.get(game)!==state||!state.target)return;
    if(hasActiveForegroundArt()){
      state.timer=setTimeout(run,450);return;
    }
    const next=state.target;state.target=undefined;
    AudioEngine.shared.preloadSceneMusic(next);
  };
  if(areThumbnailAtlasesReady(game)&&!hasActiveForegroundArt()){
    state.timer=setTimeout(run,150);
    return;
  }
  void ensureThumbnailAtlases(game,undefined,{timeoutMs:1800}).then(()=>{
    if(deferredBgm.get(game)!==state)return;
    clearTimeout(state.timer);
    state.timer=setTimeout(run,200);
  });
}

/** Shares each texture transfer with visible scene demand, including cold restore. */
async function loadImage(game:Phaser.Game,asset:WarmImage,signal:AbortSignal):Promise<void> {
  if(game.textures?.exists?.(asset.key))return;
  try{await loadArtTexture(game,asset.key,asset.url,asset.scope?AbortSignal.any([signal,asset.scope]):signal,asset.visible??false);}
  catch(error){if(asset.scope?.aborted)throw Object.assign(Error('warmup-retired-shop'),{canceled:true,retryable:false});throw error;}
}
function queue(scene:Phaser.Scene):ImageWarmupQueue {
  const game=scene.game;let q=queues.get(game);if(q)return q;
  let status:ReturnType<typeof imageWarmupStatus>|undefined;
  q=new ImageWarmupQueue((asset,signal)=>loadImage(game,asset,signal),()=>status?.refresh(),200);queues.set(game,q);const lowLoad=()=>['title','character-select','shop'].some(key=>game.scene.isActive(key));const diagnostics=import.meta.env.MODE==='e2e'&&new URLSearchParams(globalThis.location?.search??'').get('imageDebug')==='1';status=diagnostics?imageWarmupStatus(q,lowLoad):undefined;
  const recovered=(key:string)=>q!.markLoaded(key);game.textures.on('addtexture',recovered);
  let visible=lowLoad();const stageChanged=()=>{retireShop(game);const next=lowLoad();if(next!==visible){visible=next;status?.refresh();}};game.events.on('poststep',stageChanged);
  game.events.once('destroy',()=>{game.events.off('poststep',stageChanged);game.textures.off('addtexture',recovered);shops.get(game)?.controller.abort();shops.delete(game);q!.dispose();status?.destroy();queues.delete(game);});return q;
}
const missingOnly=(game:Phaser.Game,assets:readonly WarmImage[]):WarmImage[]=>assets.filter(a=>!game.textures?.exists?.(a.key));
/** Fixed portrait/table catalog plus only the actual saved shop and held assets. */
function warmRunImages(scene:Phaser.Scene):void {
  const run=scene.game.registry.get('runController')?.state as R2RunState|undefined;
  if(!run||run.phase!=='shop')return;
  retireShop(scene.game);let current=shops.get(scene.game);if(!current){current={identity:shopIdentity(scene.game)!,controller:new AbortController()};shops.set(scene.game,current);}const scope=current.controller.signal;
  const jokerIds=new Set<string>([...run.jokers.map((j:{definitionId:string})=>j.definitionId),...(run.phase==='shop'?run.shop?.offers.map((o:{definitionId:string})=>o.definitionId)??[]:[])]);
  const jokers=JOKER_ART.filter(art=>jokerIds.has(art.id)).map(art=>({key:art.key,url:assetUrl(art.path)}));
  const goods=[...run.consumables,...run.longTermItems,...(run.phase==='shop'?[...run.shop!.toolOffers,...run.shop!.itemOffers]:[])].flatMap(entry=>{
    const id=typeof entry==='string'?entry:entry.definitionId,url=goodsArtUrl(id,id.startsWith('U')?'item-card':'tool-card','thumbnail');return url?[{key:goodsArtKey(id),url}]:[];
  });
  const pending=missingOnly(scene.game,[...jokers,...goods].map(asset=>({...asset,visible:true,scope})));
  if(pending.length)queue(scene).request(pending,true);
}

const pendingCatalogFallback=new WeakSet<Phaser.Game>();
const destroyedGames=new WeakSet<Phaser.Game>();

export function warmCatalogBackground(scene:Phaser.Scene):void {
  if(!speculative())return;
  const game=scene.game;
  if(destroyedGames.has(game))return;
  const court=missingOnly(game,COURT_ART.map(a=>({key:a.key,url:assetUrl(a.path)})));
  if(court.length)queue(scene).request(court,false);
  // Wait for active P1 thumbnail atlases before queueing 123 individual fallback fetches so slow networks are never flooded.
  const queueMissingThumbnails=()=>{
    if(destroyedGames.has(game)||!game.textures)return;
    const jokers=JOKER_ART.map(art=>({key:art.key,url:assetUrl(art.path)}));
    const goods=GOODS_ART.flatMap(a=>{const url=goodsArtUrl(a.domainId,a.category as 'tool-card'|'item-card','thumbnail');return url?[{key:goodsArtKey(a.domainId),url}]:[];});
    const pending=missingOnly(game,[...jokers,...goods]);
    if(pending.length)queue(scene).request(pending,false);
  };
  if(areThumbnailAtlasesReady(game))return;
  if(pendingCatalogFallback.has(game))return;
  pendingCatalogFallback.add(game);
  game.events?.once?.('destroy',()=>{destroyedGames.add(game);pendingCatalogFallback.delete(game);});
  void ensureThumbnailAtlases(game).then(()=>{
    pendingCatalogFallback.delete(game);
    if(!destroyedGames.has(game)&&!areThumbnailAtlasesReady(game))queueMissingThumbnails();
  });
}

export function warmOpeningImages(scene:Phaser.Scene):void {
  void ensureThumbnailAtlases(scene.game);
  queue(scene).request(missingOnly(scene.game,CHARACTERS.flatMap(c=>[{key:selectionPortraitKey(c.id),url:selectionPortraitURL(c.id)},{key:avatarKey(c.id),url:avatarURL(c.id)}]).filter(a=>!!a.url)));
  scheduleDeferredSceneMusic(scene.game,scene.scene.key==='character-select'?'shop':'menu');
  if(speculative()){warmRunImages(scene);warmCatalogBackground(scene);}
  warmNextSceneImages(scene,'character-select');
}
export function warmPcHeroImage(scene:Phaser.Scene,id:CharacterId):void {queue(scene).request(missingOnly(scene.game,[{key:pcHeroKey(id),url:pcHeroURL(id),visible:true}]),true);}
export function warmHeroImage(scene:Phaser.Scene,id:CharacterId):void {if(!portraitURL(id))return;queue(scene).request(missingOnly(scene.game,[{key:heroEyesKey(id),url:heroEyesURL(id),visible:true},{key:portraitKey(id),url:portraitURL(id),visible:true},{key:portraitFocusKey(id),url:portraitFocusURL(id),visible:true}].filter(a=>!!a.url)),true);}
export function warmTableImages(scene:Phaser.Scene,id:CharacterId):void {
  void ensureThumbnailAtlases(scene.game);
  warmRunImages(scene);
  queue(scene).request(missingOnly(scene.game,COURT_ART.map(a=>({key:a.key,url:assetUrl(a.path)}))),true);
  warmHeroImage(scene,id);
  // Shop chooses table/boss after its own music handoff in render; do not evict
  // the shop recording already prepared by character selection before it plays.
  if(scene.scene.key!=='shop')scheduleDeferredSceneMusic(scene.game,'shop');
  warmCatalogBackground(scene);
  warmNextSceneImages(scene,'game');
}

export function warmNextSceneImages(scene:Phaser.Scene,target:string):void {
 if(!speculative())return;const run=scene.game.registry.get('runController')?.state as R2RunState|undefined;
 const pending=missingOnly(scene.game,sceneResources(target,run).map(a=>({key:a.key,url:a.url})));
 if(pending.length)queue(scene).request(pending,true);
}
