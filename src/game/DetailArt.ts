import {assertCharacterArtDimensions} from './CharacterArt';
import {artTransfer} from './ArtTextureLoading';
/** Bounded, same-origin detail upgrade queue. Thumbnails remain visible on every failure. */
const MAX_ACTIVE=2,MAX_CACHED=4,MAX_BYTES=2*1024*1024,DEADLINE_MS=12000,DECODE_DEADLINE_MS=6000;
const TRANSIENT_RETRY_DELAYS_MS=[500,1500,3500] as const;
const PROGRESSIVE_RETRY_DELAYS_MS=[1000,2500,6000] as const;
function sleepAbortable(ms:number,signal:AbortSignal):Promise<void> {
  if(signal.aborted)return Promise.reject(new Error('detail-image-aborted'));
  return new Promise((resolve,reject)=>{
    const abort=()=>{clearTimeout(timer);reject(new Error('detail-image-aborted'));};
    const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},ms);
    signal.addEventListener('abort',abort,{once:true});
  });
}
type Work={url:string;promise:Promise<string>;resolve:(value:string)=>void;reject:(reason:Error)=>void;controller:AbortController;consumers:number;retained:boolean};
const cache=new Map<string,string>(),pending=new Map<string,Work>(),queue:Work[]=[],decodedCache=new Map<string,HTMLImageElement>();
type DecodedObserver=(src:string,image:HTMLImageElement)=>void;
const decodedObservers=new Map<string,Set<DecodedObserver>>();
let active=0;
function deliverDecoded(ready:DecodedObserver,src:string,image:HTMLImageElement):void {try{ready(src,image);}catch{/* A presentation consumer cannot fail another consumer's valid decode. */}}
/** A visible owner may reuse an explicit appreciation retry; observing never starts a transfer. */
export function observeDecodedArt(url:string,signal:AbortSignal,ready:DecodedObserver):()=>void {
 if(signal.aborted)return ()=>{};
 const observers=decodedObservers.get(url)??new Set<DecodedObserver>();decodedObservers.set(url,observers);observers.add(ready);
 const stop=()=>{observers.delete(ready);if(!observers.size&&decodedObservers.get(url)===observers)decodedObservers.delete(url);signal.removeEventListener('abort',stop);};signal.addEventListener('abort',stop,{once:true});
 const src=cache.get(url),image=src?decodedCache.get(src):undefined;
 if(src&&image)queueMicrotask(()=>{if(!signal.aborted&&observers.has(ready)&&cache.get(url)===src)deliverDecoded(ready,src,image);});
 return stop;
}
function abandon(work:Work):void {
  if(work.retained||work.consumers||pending.get(work.url)!==work)return;
  pending.delete(work.url);work.controller.abort();
  const index=queue.indexOf(work);if(index>=0){queue.splice(index,1);work.reject(new Error('detail-image-aborted'));}
}
function subscribe(work:Work,signal?:AbortSignal):Promise<string> {
  if(!signal){work.retained=true;return work.promise;}
  work.consumers++;
  return new Promise((resolve,reject)=>{
    let settled=false;
    const finish=()=>{if(settled)return false;settled=true;signal.removeEventListener('abort',abort);work.consumers--;return true;};
    const abort=()=>{if(finish()){abandon(work);reject(new Error('detail-image-aborted'));}};
    signal.addEventListener('abort',abort,{once:true});
    work.promise.then(value=>{if(finish())resolve(value);},error=>{if(finish())reject(error);});
  });
}
function pump():void {
  while(active<MAX_ACTIVE&&queue.length){
    const work=queue.shift()!,controller=work.controller;active++;
    void (async()=>{
      let result:string|undefined,retryable=true;
      try {
        const blob=await artTransfer(async signal=>{
          let lastError:unknown;
          for(let attempt=0;attempt<=TRANSIENT_RETRY_DELAYS_MS.length;attempt++){
            if(signal.aborted)throw new Error('detail-image-aborted');
            let timedOut=false;
            const timer=setTimeout(()=>{timedOut=true;controller.abort();},DEADLINE_MS),stopDeadline=()=>clearTimeout(timer);
            signal.addEventListener('abort',stopDeadline,{once:true});
            try {
              const response=await fetch(work.url,{signal,credentials:'same-origin',priority:'low'});
              if(!response.ok)throw Object.assign(new Error('detail-image-http-'+response.status),{retryable:response.status===408||response.status===429||response.status>=500});
              if(Number(response.headers?.get('content-length'))>MAX_BYTES)throw Object.assign(new Error('detail-image-budget'),{retryable:false});
              // Read incrementally in browsers; the fallback also supports simple Response adapters.
              let blob:Blob;
              if(response.body){
                const reader=response.body.getReader(),chunks:Uint8Array[]=[];let bytes=0;
                try{while(true){const next=await reader.read();if(next.done)break;bytes+=next.value.byteLength;if(bytes>MAX_BYTES){await reader.cancel();throw Object.assign(Error('detail-image-budget'),{retryable:false});}chunks.push(next.value);}}finally{reader.releaseLock();}
                blob=new Blob(chunks as BlobPart[],{type:response.headers.get('content-type')??'image/webp'});
              }else blob=await response.blob();
              if(blob.size>MAX_BYTES)throw Object.assign(new Error('detail-image-budget'),{retryable:false});
              if(signal.aborted)throw new Error('detail-image-aborted');
              const bitmap=await createImageBitmap(blob);const pixels=bitmap.width*bitmap.height;
              try{assertCharacterArtDimensions(work.url,bitmap.width,bitmap.height);}finally{bitmap.close();}
              if(signal.aborted)throw new Error('detail-image-aborted');
              if(pixels>1_600_000)throw Object.assign(new Error('detail-image-pixels'),{retryable:false});return blob;
            }catch(error){
              if(timedOut){retryable=true;throw Object.assign(new Error('detail-image-timeout'),{retryable:true});}
              if(signal.aborted)throw error;
              const canRetry=(error as {retryable?:boolean})?.retryable!==false;
              retryable=canRetry;
              lastError=error;
              if(!canRetry||attempt>=TRANSIENT_RETRY_DELAYS_MS.length)throw error;
              clearTimeout(timer);signal.removeEventListener('abort',stopDeadline);
              await sleepAbortable(TRANSIENT_RETRY_DELAYS_MS[attempt],signal);
              continue;
            }finally{clearTimeout(timer);signal.removeEventListener('abort',stopDeadline);}
          }
          throw lastError??new Error('detail-image-unavailable');
        },1,controller.signal);
        if(!controller.signal.aborted){result=URL.createObjectURL(blob);cache.set(work.url,result);
          while(cache.size>MAX_CACHED){const oldest=cache.keys().next().value!,src=cache.get(oldest)!;decodedCache.delete(src);URL.revokeObjectURL(src);cache.delete(oldest);}}
      }catch(error) {
        if((error as {retryable?:boolean})?.retryable===false)retryable=false;
        /* An explicit retry can recover without replacing an available face. */
      }
      finally {if(pending.get(work.url)===work)pending.delete(work.url);active--;pump();}
      if(result)work.resolve(result);else work.reject(Object.assign(new Error('detail-image-unavailable'),{retryable}));
    })();
  }
}
/** Decode offscreen so failed/retried upgrades never replace an available card face. */
export function decodeArtImage(src:string,signal?:AbortSignal):Promise<HTMLImageElement> {
  if(signal?.aborted)return Promise.reject(new Error('detail-image-aborted'));
  const ready=decodedCache.get(src);if(ready){decodedCache.delete(src);decodedCache.set(src,ready);return Promise.resolve(ready);}
  return new Promise<HTMLImageElement>((resolve,reject)=>{
    const decoded=new Image();let settled=false;
    const finish=(error?:Error)=>{
      if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);decoded.onerror=null;
      if(error){decoded.removeAttribute('src');reject(error);}else{decodedCache.set(src,decoded);while(decodedCache.size>MAX_CACHED)decodedCache.delete(decodedCache.keys().next().value!);for(const [url,value]of cache)if(value===src)for(const ready of decodedObservers.get(url)??[])deliverDecoded(ready,src,decoded);resolve(decoded);}
    };
    const abort=()=>finish(new Error('detail-image-aborted'));
    const timer=setTimeout(()=>finish(new Error('detail-image-timeout')),DECODE_DEADLINE_MS);
    signal?.addEventListener('abort',abort,{once:true});decoded.onerror=()=>finish(new Error('detail-image-decode'));
    try {decoded.src=src;void decoded.decode().then(()=>{try{assertCharacterArtDimensions(src,decoded.naturalWidth,decoded.naturalHeight);finish();}catch{finish(Object.assign(new Error('character-art-dimensions'),{retryable:false}));}},()=>finish(new Error('detail-image-decode')));}
    catch {finish(new Error('detail-image-decode'));}
  });
}
export function detailArt(url:string,foreground=true,signal?:AbortSignal):Promise<string> {
  if(signal?.aborted)return Promise.reject(new Error('detail-image-aborted'));
  const ready=cache.get(url);if(ready){cache.delete(url);cache.set(url,ready);return Promise.resolve(ready);}
  const existing=pending.get(url);if(existing){if(foreground){const index=queue.indexOf(existing);if(index>0)queue.unshift(...queue.splice(index,1));}return subscribe(existing,signal);}
  if(!foreground&&queue.length>=4)return Promise.reject(new Error('detail-prefetch-budget'));
  let resolve!:(value:string)=>void,reject!:(reason:Error)=>void;
  const promise=new Promise<string>((yes,no)=>{resolve=yes;reject=no;});
  const work:Work={url,promise,resolve,reject,controller:new AbortController(),consumers:0,retained:false};
  pending.set(url,work);if(foreground)queue.unshift(work);else queue.push(work);
  const subscribed=subscribe(work,signal);pump();return subscribed;
}
/** A consumer-side decode failure must not poison a later explicit retry. */
export function invalidateArt(url:string,src:string):void {
  decodedCache.delete(src);
  if(cache.get(url)===src){cache.delete(url);URL.revokeObjectURL(src);}
}
export function prefetchDetailArt(urls:readonly string[],signal?:AbortSignal):void {
  const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
  if(signal?.aborted||connection?.saveData||connection?.effectiveType?.includes('2g'))return;
  let cancelSchedule:()=>void;
  const abort=()=>cancelSchedule();
  const schedule=()=>{signal?.removeEventListener('abort',abort);if(!signal?.aborted)for(const url of urls.slice(0,2))void detailArt(url,false,signal).catch(()=>{});};
  if('requestIdleCallback' in window){const id=window.requestIdleCallback(schedule,{timeout:1200});cancelSchedule=()=>window.cancelIdleCallback(id);}
  else {const id=setTimeout(schedule,400);cancelSchedule=()=>clearTimeout(id);}
  signal?.addEventListener('abort',abort,{once:true});
}
export function progressiveArt(frame:HTMLElement,image:HTMLImageElement,url:string,onReady:()=>void):()=>void {
  let closed=false,failed=false,attempt=0,retryIndex=0,decode:AbortController|undefined,retryTimer:ReturnType<typeof setTimeout>|undefined;
  const status=document.createElement('div'),retry=document.createElement('button');status.className='detail-art-status';status.setAttribute('role','status');retry.type='button';retry.textContent='重试高清';retry.hidden=true;frame.append(status,retry);
  const clearRetryTimer=()=>{clearTimeout(retryTimer);retryTimer=undefined;};
  const load=(fromBackoff=false)=>{
    if(closed)return;clearRetryTimer();if(!fromBackoff)retryIndex=0;
    failed=false;const id=++attempt;decode?.abort();decode=new AbortController();const signal=decode.signal;
    status.hidden=false;status.textContent='高清细节加载中…';retry.hidden=true;
    void detailArt(url,true,signal).then(async src=>{
      if(closed||id!==attempt)return;
      try {await decodeArtImage(src,signal);}
      catch(error){
        if(!signal.aborted&&cache.get(url)===src){cache.delete(url);URL.revokeObjectURL(src);}throw error;
      }
      if(closed||id!==attempt)return;retryIndex=0;image.src=src;onReady();status.textContent='';status.hidden=true;
    }).catch(error=>{
      if(closed||id!==attempt)return;failed=true;status.hidden=false;
      status.textContent='高清暂未加载，可重试';retry.hidden=false;
      const msg=String((error as Error)?.message??'');
      const retryable=(error as {retryable?:boolean})?.retryable!==false&&msg!=='detail-image-decode'&&msg!=='character-art-dimensions';
      if(retryable&&retryIndex<PROGRESSIVE_RETRY_DELAYS_MS.length){
        const delay=PROGRESSIVE_RETRY_DELAYS_MS[retryIndex++];
        retryTimer=setTimeout(()=>{
          retryTimer=undefined;
          if(closed||!failed||id!==attempt)return;
          if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
          load(true);
        },delay);
      }
    });
  };
  const onOnline=()=>{if(!closed&&failed)load(false);};
  if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('online',onOnline);
  retry.className='detail-art-retry';retry.onclick=()=>load(false);load(false);
  return ()=>{
    closed=true;++attempt;clearRetryTimer();decode?.abort();retry.onclick=null;
    if(typeof window!=='undefined'&&typeof window.removeEventListener==='function')window.removeEventListener('online',onOnline);
  };
}
