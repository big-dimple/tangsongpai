import type Phaser from 'phaser';
import {JOKER_ART} from './jokerArt';
import {assetUrl} from './theme';
import {loadArtTexture} from './ArtTextureLoading';

export interface JokerArtLoadState {status:'unregistered'|'idle'|'loading'|'loaded'|'failed';attempts:number;reason?:string}
interface Entry extends JokerArtLoadState {retried:boolean;retryable?:boolean;controller?:AbortController;promise?:Promise<boolean>;timer?:ReturnType<typeof setTimeout>}
const loaders=new WeakMap<Phaser.Scene,ThumbnailLoads>();
const registered=(id:string)=>JOKER_ART.find(art=>art.id===id);
const registeredByKey=(key:string)=>JOKER_ART.find(art=>art.key===key);
class ThumbnailLoads {
  readonly entries=new Map<string,Entry>();
  private wanted=new Set<string>();
  private disposed=false;
  private refresh=()=>{};
  private refreshTimer?:ReturnType<typeof setTimeout>;
  constructor(private readonly scene:Phaser.Scene){
    scene.events.once('shutdown',this.shutdown);scene.events.once('destroy',this.shutdown);
    scene.textures?.on?.('addtexture',this.onTextureAdded);
    if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',this.onRecover);
    if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',this.onVisibility);
  }
  private readonly onTextureAdded=(key:string)=>{
    if(this.disposed)return;
    const art=registeredByKey(key);if(!art)return;
    const entry=this.entries.get(art.id);
    if(entry){
      if(entry.status==='loaded')return;
      clearTimeout(entry.timer);entry.timer=undefined;
      entry.status='loaded';entry.reason=undefined;this.notify();
    }else if(this.wanted.has(art.id)){
      this.entries.set(art.id,{status:'loaded',attempts:0,retried:false});this.notify();
    }
  };
  private readonly onVisibility=()=>{if(typeof document!=='undefined'&&!document.hidden)this.onRecover();};
  private readonly onRecover=()=>{
    if(this.disposed||!this.scene.sys?.settings?.active)return;
    if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
    for(const id of this.wanted){
      const entry=this.entries.get(id);
      if(entry&&entry.status==='failed'&&entry.retryable!==false&&!this.scene.textures.exists(registered(id)!.key)){
        void this.requestOne(id,true);
      }
    }
  };
  request(ids:readonly string[],refresh:()=>void,manual=false):Promise<boolean> {
    this.refresh=refresh;const wanted=[...new Set(ids)].filter(id=>registered(id));
    if(!manual)this.wanted=new Set(wanted);else wanted.forEach(id=>this.wanted.add(id));
    // Old rerolled offers release their request; a shared warmup/other scene lease survives.
    for(const [id,entry] of this.entries)if(!this.wanted.has(id)&&(entry.status==='loading'||entry.timer!==undefined)){entry.controller?.abort();clearTimeout(entry.timer);this.entries.delete(id);}
    return Promise.all(wanted.map(id=>this.requestOne(id,manual))).then(values=>!!values.length&&values.every(Boolean));
  }
  private requestOne(id:string,manual=false):Promise<boolean> {
    if(this.disposed)return Promise.resolve(false);
    const art=registered(id)!;
    let entry=this.entries.get(id);if(!entry){entry={status:'idle',attempts:0,retried:false};this.entries.set(id,entry);}
    if(this.scene.textures.exists(art.key)){entry.status='loaded';entry.reason=undefined;return Promise.resolve(true);}
    if(entry.status==='loading'||entry.timer!==undefined)return entry.promise!;
    if(entry.status==='failed'&&!manual)return Promise.resolve(false);
    clearTimeout(entry.timer);entry.timer=undefined;entry.status='loading';entry.reason=undefined;entry.retryable=undefined;entry.attempts++;
    const controller=new AbortController();entry.controller=controller;const current=entry;
    return entry.promise=loadArtTexture(this.scene.game,art.key,assetUrl(art.path),controller.signal).then(()=>{
      if(this.disposed||controller.signal.aborted)return false;
      current.status='loaded';current.reason=undefined;this.notify();return true;
    },error=>{
      if(this.disposed||controller.signal.aborted)return false;
      if(this.scene.textures.exists(art.key)){current.status='loaded';current.reason=undefined;this.notify();return true;}
      current.status='failed';current.reason=String(error?.message??'network');current.retryable=error?.retryable!==false;this.notify();
      if(!current.retried&&current.retryable&&this.wanted.has(id)){
        current.retried=true;
        return new Promise<boolean>(resolve=>{
          const abort=()=>{clearTimeout(current.timer);current.timer=undefined;resolve(false);};controller.signal.addEventListener('abort',abort,{once:true});
          current.timer=setTimeout(()=>{current.timer=undefined;controller.signal.removeEventListener('abort',abort);
            if(this.disposed||!this.wanted.has(id)){resolve(false);return;}
            current.status='idle';resolve(this.requestOne(id));
          },300);
        });
      }
      this.notify();return false;
    });
  }
  private notify():void {
    if(this.refreshTimer!==undefined)return;
    this.refreshTimer=setTimeout(()=>{this.refreshTimer=undefined;if(!this.disposed&&this.scene.scene.isActive())this.refresh();},0);
  }
  private readonly shutdown=()=>{
    if(this.disposed)return;this.disposed=true;clearTimeout(this.refreshTimer);
    for(const entry of this.entries.values()){entry.controller?.abort();clearTimeout(entry.timer);}
    this.entries.clear();
    this.scene.textures?.off?.('addtexture',this.onTextureAdded);
    if(typeof window!=='undefined'&&typeof window.removeEventListener==='function')window.removeEventListener('online',this.onRecover);
    if(typeof document!=='undefined'&&typeof document.removeEventListener==='function')document.removeEventListener('visibilitychange',this.onVisibility);
    this.scene.events.off('shutdown',this.shutdown);this.scene.events.off('destroy',this.shutdown);loaders.delete(this.scene);
  };
}
export function jokerArtLoadState(scene:Phaser.Scene,id:string):JokerArtLoadState {
  const art=registered(id);if(!art)return {status:'unregistered',attempts:0};
  const entry=loaders.get(scene)?.entries.get(id),attempts=entry?.attempts??0;
  if(scene.textures.exists(art.key))return {status:'loaded',attempts};
  return {status:entry?.status==='loaded'?'idle':entry?.status??'idle',attempts,...(entry?.reason?{reason:entry.reason}:{})};
}
function loader(scene:Phaser.Scene):ThumbnailLoads {let value=loaders.get(scene);if(!value){value=new ThumbnailLoads(scene);loaders.set(scene,value);}return value;}
export function requestJokerArt(scene:Phaser.Scene,ids:readonly string[],refresh:()=>void):void {
  if(!scene.sys.settings.active||!ids.some(id=>registered(id)))return;
  void loader(scene).request(ids,refresh);
}
export function retryJokerArt(scene:Phaser.Scene,ids:readonly string[],refresh:()=>void):Promise<boolean> {
  if(!scene.sys.settings.active)return Promise.resolve(false);return loader(scene).request(ids,refresh,true);
}
