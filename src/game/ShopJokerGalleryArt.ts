import type Phaser from 'phaser';
import {decodeArtImage,detailArt,invalidateArt,observeDecodedArt} from './DetailArt';
import {jokerArtKey} from './jokerArt';
import {JOKER_ART_FRAME_MS} from './JokerArtAnimation';
import {HANDDRAWN_ART} from './HanddrawnArt';
import {cardArtSource} from './CardArtSource';
import {GOODS_ART} from './GoodsArt';
import {goodsArtKey} from './GoodsArtLoading';

const keyFor=(id:string)=>(jokerArtKey(id)?'shop-joker-detail/':'shop-goods-detail/')+id;
const RETRY_DELAYS_MS=[1000,2500,6000] as const;
interface Entry {controller:AbortController;status:'loading'|'loaded'|'failed';retryIndex:number;retryable?:boolean;timer?:ReturnType<typeof setTimeout>}
const owners=new WeakMap<Phaser.Scene,GalleryArt>();
/** Only the currently visible PC gallery leases detail textures. The normal thumbnail path stays immediate. */
class GalleryArt {
 private readonly entries=new Map<string,Entry>();
 private disposed=false;
 private refresh=()=>{};
 constructor(private readonly scene:Phaser.Scene){
  scene.events.once('shutdown',this.dispose);scene.events.once('destroy',this.dispose);
  if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',this.onRecover);
  if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',this.onVisibility);
 }
 private readonly onVisibility=()=>{if(typeof document!=='undefined'&&!document.hidden)this.onRecover();};
 private readonly onRecover=()=>{
  if(this.disposed||!this.scene.sys.settings.active)return;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
  const failed=[...this.entries.entries()].filter(([,entry])=>entry.status==='failed'&&entry.retryable!==false).map(([id])=>id);
  for(const id of failed){
   const old=this.entries.get(id);clearTimeout(old?.timer);old?.controller.abort();this.entries.delete(id);
   this.startOne(id,0);
  }
 };
 private startOne(id:string,retryIndex=0):void {
  if(this.disposed||this.entries.has(id))return;
  const source=cardArtSource(id);if(!source)return;
  const controller=new AbortController(),entry:Entry={controller,status:'loading',retryIndex},url=source.detailUrl;this.entries.set(id,entry);
  const publish=(src:string,image:HTMLImageElement)=>{
   if(this.disposed||controller.signal.aborted||this.entries.get(id)!==entry||!this.scene.sys.settings.active||entry.status==='loaded')return;
   clearTimeout(entry.timer);entry.timer=undefined;
   const expected=HANDDRAWN_ART.find(a=>a.id===id&&a.category==='functional-card')?.outputs.find(o=>o.purpose==='detail')??GOODS_ART.find(a=>a.domainId===id)?.outputs.find(o=>o.purpose==='detail');
   if(!expected||image.naturalWidth!==expected.width||image.naturalHeight!==expected.height){invalidateArt(url,src);entry.status='failed';entry.retryable=false;return;}
   if(!this.scene.textures.exists(keyFor(id)))this.scene.textures.addImage(keyFor(id),image);entry.status='loaded';this.refresh();
  };
  observeDecodedArt(url,controller.signal,publish);
  void detailArt(url,true,controller.signal).then(async src=>{
   let image:HTMLImageElement;
   try{image=await decodeArtImage(src,controller.signal);}catch(error){if(!controller.signal.aborted)invalidateArt(url,src);throw error;}
   publish(src,image);
  }).catch(error=>{
   if(this.disposed||controller.signal.aborted||this.entries.get(id)!==entry||entry.status==='loaded')return;
   const retryable=(error as {retryable?:boolean})?.retryable!==false&&!/\b404\b/.test(String((error as Error)?.message??''));
   entry.status='failed';entry.retryable=retryable;
   if(retryable&&entry.retryIndex<RETRY_DELAYS_MS.length){
    const nextRetry=entry.retryIndex+1,delay=RETRY_DELAYS_MS[entry.retryIndex];
    entry.timer=setTimeout(()=>{
     entry.timer=undefined;
     if(this.disposed||!this.scene.sys.settings.active||this.entries.get(id)!==entry||entry.status!=='failed')return;
     if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
     entry.controller.abort();this.entries.delete(id);
     this.startOne(id,nextRetry);
    },delay);
   }
  });
 }
 request(ids:readonly string[],refresh:()=>void):void {
  this.refresh=refresh;const wanted=new Set(ids.filter(id=>!JOKER_ART_FRAME_MS[id]&&cardArtSource(id)));
  for(const [id,entry] of this.entries)if(!wanted.has(id)){clearTimeout(entry.timer);entry.controller.abort();this.entries.delete(id);this.scene.textures.remove(keyFor(id));}
  for(const id of wanted)this.startOne(id);
 }
 private readonly dispose=()=>{
  if(this.disposed)return;this.disposed=true;
  for(const [id,entry] of this.entries){clearTimeout(entry.timer);entry.controller.abort();this.scene.textures.remove(keyFor(id));}
  this.entries.clear();
  if(typeof window!=='undefined'&&typeof window.removeEventListener==='function')window.removeEventListener('online',this.onRecover);
  if(typeof document!=='undefined'&&typeof document.removeEventListener==='function')document.removeEventListener('visibilitychange',this.onVisibility);
  this.scene.events.off('shutdown',this.dispose);this.scene.events.off('destroy',this.dispose);owners.delete(this.scene);
 };
}
export function requestShopGalleryArt(scene:Phaser.Scene,ids:readonly string[],refresh:()=>void):void {
 let owner=owners.get(scene);if(!scene.sys.settings.active)return;if(!owner){if(!ids.length)return;owner=new GalleryArt(scene);owners.set(scene,owner);}owner.request(ids,refresh);
}
export const requestShopJokerGalleryArt=requestShopGalleryArt;
export function shopJokerPictureKey(scene:Phaser.Scene,id:string,box:{width:number;height:number}):string|undefined {
 if(JOKER_ART_FRAME_MS[id])return jokerArtKey(id);
 const detail=keyFor(id);return (box.width>128||box.height>160)&&scene.textures.exists(detail)?detail:jokerArtKey(id);
}
/** Dense displays also benefit when a visible goods face is 128 logical pixels wide. */
export function shopGoodsPictureKey(scene:Phaser.Scene,id:string):string {
 const detail=keyFor(id);return scene.textures.exists(detail)?detail:goodsArtKey(id);
}
