import type Phaser from 'phaser';
import {assertCharacterArtReference,assertCharacterArtDimensions,characterArtByKey} from './CharacterArt';

/** At most four transfers (original separate pools allowed six), two per lane: visible faces > optional detail > speculative stage images.
 * Preempted optional/speculative work keeps its subscribers and resumes after the visible faces.
 */
type Transfer<T>={lane:string;priority:number;run:(signal:AbortSignal)=>Promise<T>;resolve:(value:T)=>void;reject:(reason:unknown)=>void;signal?:AbortSignal;controller?:AbortController;preempted?:boolean;cancel:()=>void};
const waiting:Transfer<any>[]=[],running=new Set<Transfer<any>>();
const FETCH_DEADLINE_MS=10000;
const DECODE_DEADLINE_MS=4500;
const TRANSIENT_RETRY_DELAYS_MS=[400,1200,2500,5000] as const;

export function hasActiveForegroundArt():boolean {
  for(const work of running)if(work.priority>=1)return true;
  return false;
}

export function artTransfer<T>(run:(signal:AbortSignal)=>Promise<T>,priority:number,signal?:AbortSignal,lane='optional'):Promise<T> {
  if(signal?.aborted)return Promise.reject(Error('art-aborted'));
  return new Promise((resolve,reject)=>{
    const work:Transfer<T>={run,priority,lane,signal,resolve,reject,cancel:()=>{
      const index=waiting.indexOf(work);if(index>=0){waiting.splice(index,1);signal?.removeEventListener('abort',work.cancel);reject(Error('art-aborted'));}
      work.controller?.abort();
    }};
    signal?.addEventListener('abort',work.cancel,{once:true});waiting.push(work);
    schedule(priority,lane);
  });
}
/** All newly visible demand, including shared-job promotion, uses the same preemption rule. */
function schedule(priority:number,lane='optional'):void {
  // Never interrupt an already preempted transfer again while its abort settles.
  if(priority===2){
    const preemptSpeculative=lane==='joker'||lane==='goods';
    for(const active of running){
      if(active.preempted||active.controller?.signal.aborted)continue;
      const yieldHd=active.priority===1;
      const yieldBg=preemptSpeculative&&active.priority===0&&(active.lane===lane||running.size>=4);
      if(yieldHd||yieldBg){active.preempted=true;active.controller?.abort();}
    }
  }
  pump();
}
function pump():void {
  waiting.sort((a,b)=>b.priority-a.priority);
  while(running.size<4&&waiting.length){
    const index=waiting.findIndex(candidate=>[...running].filter(work=>work.lane===candidate.lane).length<2);
    if(index<0)break;
    const work=waiting.splice(index,1)[0],controller=new AbortController();work.controller=controller;work.preempted=false;running.add(work);
    let abort!:()=>void;
    const canceled=new Promise<never>((_,reject)=>{abort=()=>reject(Error('art-aborted'));controller.signal.addEventListener('abort',abort,{once:true});});
    void Promise.race([work.run(controller.signal),canceled]).then(value=>{
      if(controller.signal.aborted)throw Error('art-aborted');work.resolve(value);
    }).catch(error=>{
      if(work.preempted&&!work.signal?.aborted)waiting.push(work);else work.reject(error);
    }).finally(()=>{
      controller.signal.removeEventListener('abort',abort);running.delete(work);
      if(!waiting.includes(work))work.signal?.removeEventListener('abort',work.cancel);pump();
    });
  }
}

function sleepAbortable(ms:number,signal:AbortSignal):Promise<void> {
  if(signal.aborted)return Promise.reject(Error('art-aborted'));
  return new Promise((resolve,reject)=>{
    const abort=()=>{clearTimeout(timer);reject(Error('art-aborted'));};
    const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},ms);
    signal.addEventListener('abort',abort,{once:true});
  });
}

async function fetchArtBlob(url:string,maxBytes:number,transferSignal:AbortSignal,priority:{value:number}):Promise<Blob> {
  let lastError:unknown;
  for(let attempt=0;attempt<=TRANSIENT_RETRY_DELAYS_MS.length;attempt++){
    if(transferSignal.aborted)throw Error('art-aborted');
    const attemptController=new AbortController();
    const requestSignal=typeof AbortSignal!=='undefined'&&typeof AbortSignal.any==='function'
      ?AbortSignal.any([transferSignal,attemptController.signal])
      :attemptController.signal;
    const forwardAbort=()=>attemptController.abort();
    if(requestSignal===attemptController.signal)transferSignal.addEventListener('abort',forwardAbort,{once:true});
    let timedOut=false;
    const fetchDeadline=setTimeout(()=>{timedOut=true;attemptController.abort();},FETCH_DEADLINE_MS);
    try {
      const response=await fetch(url,{signal:requestSignal,credentials:'same-origin',priority:priority.value===2?'high':'low'});
      if(!response.ok)throw Object.assign(Error('art-http-'+response.status),{retryable:response.status===408||response.status===429||response.status>=500});
      if(Number(response.headers.get('content-length'))>maxBytes)throw Object.assign(Error('art-budget'),{retryable:false});
      const reader=response.body?.getReader();if(!reader)throw Error('art-body');
      const chunks:Uint8Array[]=[];let bytes=0;
      try{
        while(true){
          const next=await reader.read();
          if(next.done)break;
          bytes+=next.value.byteLength;
          if(bytes>maxBytes){await reader.cancel();throw Object.assign(Error('art-budget'),{retryable:false});}
          chunks.push(next.value);
        }
      }finally{reader.releaseLock();}
      if(transferSignal.aborted)throw Error('art-aborted');
      return new Blob(chunks as BlobPart[],{type:response.headers.get('content-type')??'image/webp'});
    }catch(error){
      if(transferSignal.aborted)throw Error('art-aborted');
      const normalized=timedOut?Object.assign(Error('art-fetch-timeout'),{retryable:true}):error;
      lastError=normalized;
      const retryable=(normalized as {retryable?:boolean})?.retryable!==false;
      if(!retryable||attempt>=TRANSIENT_RETRY_DELAYS_MS.length)throw normalized;
      await sleepAbortable(TRANSIENT_RETRY_DELAYS_MS[attempt],transferSignal);
    }finally{
      clearTimeout(fetchDeadline);
      transferSignal.removeEventListener('abort',forwardAbort);
    }
  }
  throw lastError??Error('art-fetch-failed');
}

type TextureWork={url:string;controller:AbortController;consumers:number;promise?:Promise<void>;priority:{value:number}};
const games=new WeakMap<Phaser.Game,Map<string,TextureWork>>();
/** Promote without adding a subscriber, restarting a transfer, or spending a retry. */
export function promoteArtTexture(game:Phaser.Game,key:string):void {
  const work=games.get(game)?.get(key);if(!work||work.controller.signal.aborted||work.priority.value===2)return;
  work.priority.value=2;
  const transfer=[...waiting,...running].find(candidate=>candidate.signal===work.controller.signal);
  if(transfer){transfer.priority=2;schedule(2,transfer.lane);}
}
/** Texture manager is the only thumbnail cache. Jobs are shared across scene/warmup owners. */
export function loadArtTexture(game:Phaser.Game,key:string,url:string,signal:AbortSignal,visible=true):Promise<void> {
  if(signal.aborted)return Promise.reject(Error('art-aborted'));
  const cutout=characterArtByKey(key)?.purpose==='pc',maxBytes=cutout?400000:128*1024,maxPixels=cutout?896*1120:600000;
  try{assertCharacterArtReference(key,url);}catch(error){return Promise.reject(error);}
  if(game.textures.exists(key))return Promise.resolve();
  let jobs=games.get(game);if(!jobs){jobs=new Map();games.set(game,jobs);}
  let work=jobs.get(key);
  if(work&&work.url!==url)return Promise.reject(Error('art-key-url-mismatch'));
  if(!work){
    const controller=new AbortController(),priority={value:visible?2:0};
    work={url,controller,consumers:0,priority,promise:undefined};jobs.set(key,work);
    const current=work;
    work.promise=artTransfer(async transferSignal=>{
      let source:string|undefined;let image:HTMLImageElement|undefined;let decodeDeadline:ReturnType<typeof setTimeout>|undefined;
      const cleanup=()=>{image?.removeAttribute('src');if(source){URL.revokeObjectURL(source);source=undefined;}};
      transferSignal.addEventListener('abort',cleanup,{once:true});
      try {
        const blob=await fetchArtBlob(url,maxBytes,transferSignal,priority);
        if(transferSignal.aborted)throw Error('art-aborted');
        decodeDeadline=setTimeout(()=>controller.abort(),DECODE_DEADLINE_MS);
        source=URL.createObjectURL(blob);
        image=new Image();image.decoding='async';image.src=source;
        try{await image.decode();}catch{throw Object.assign(Error('art-decode'),{retryable:false});}
        if(transferSignal.aborted)throw Error('art-aborted');
        assertCharacterArtDimensions(url,image.naturalWidth,image.naturalHeight);
        if(image.naturalWidth*image.naturalHeight>maxPixels)throw Object.assign(Error('art-pixels'),{retryable:false});
        if(!game.textures.exists(key))game.textures.addImage(key,image);
      }finally{clearTimeout(decodeDeadline);transferSignal.removeEventListener('abort',cleanup);if(source)URL.revokeObjectURL(source);}
    },priority.value,controller.signal,key.startsWith('goods-art/')?'goods':key.includes('joker-')?'joker':'optional').finally(()=>{if(jobs!.get(key)===current)jobs!.delete(key);});
  }else if(visible)promoteArtTexture(game,key);
  const current=work;current.consumers++;
  return new Promise((resolve,reject)=>{
    let settled=false;
    const finish=()=>{if(settled)return false;settled=true;signal.removeEventListener('abort',abort);current.consumers--;return true;};
    const abort=()=>{if(finish()){if(!current.consumers){if(jobs!.get(key)===current)jobs!.delete(key);current.controller.abort();}reject(Error('art-aborted'));}};
    signal.addEventListener('abort',abort,{once:true});
    current.promise!.then(()=>{if(finish())resolve();},error=>{if(finish())reject(error);});
  });
}
