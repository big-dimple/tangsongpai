import type {R2RunState} from '../domain/r2Run';

/** Pure presentation-layer local preferences; never persisted in game saves or checkpoints. */
export const GENTLE_HINTS_KEY='tangsongpai-gentle-hints-v1';
export const LOSS_STREAK_KEY='tangsongpai-loss-streak-v1';

interface StorageLike {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
}

export interface GentleHintsPreferences {
  enabled:boolean;
  orderAcknowledged:boolean;
  dismissed:string[];
}

export interface LossStreakRecord {
  earlyLosses:number;
  lastOutcomeKey?:string;
  lastLossRunId?:string;
}

const MAX_RAW_LENGTH=16384;
const MAX_DISMISSED=24;
const MAX_STREAK=20;
const EARLY_LOSS_STAGE_LIMIT=12; // Chapters 1–4 (stages 0..11)

const emptyHints=():GentleHintsPreferences=>({enabled:true,orderAcknowledged:false,dismissed:[]});
const emptyStreak=():LossStreakRecord=>({earlyLosses:0});

export function decodeGentleHintsPreferences(raw:string|null):GentleHintsPreferences {
  if(!raw||raw.length>MAX_RAW_LENGTH)return emptyHints();
  try {
    const p=JSON.parse(raw);
    if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.enabled!=='boolean')return emptyHints();
    const orderAcknowledged=typeof p.orderAcknowledged==='boolean'?p.orderAcknowledged:false;
    const dismissed=Array.isArray(p.dismissed)
      ?p.dismissed.filter((item:unknown):item is string=>typeof item==='string'&&item.length>0&&item.length<=256).slice(-MAX_DISMISSED)
      :[];
    return {enabled:p.enabled,orderAcknowledged,dismissed};
  }catch {
    return emptyHints();
  }
}

export function decodeLossStreakRecord(raw:string|null):LossStreakRecord {
  if(!raw||raw.length>4096)return emptyStreak();
  try {
    const p=JSON.parse(raw);
    if(!p||typeof p!=='object'||Array.isArray(p)||!Number.isSafeInteger(p.earlyLosses)||p.earlyLosses<0)return emptyStreak();
    const earlyLosses=Math.min(MAX_STREAK,p.earlyLosses);
    const lastOutcomeKey=typeof p.lastOutcomeKey==='string'&&p.lastOutcomeKey.length<=512?p.lastOutcomeKey:undefined;
    const explicitLossRun=typeof p.lastLossRunId==='string'&&p.lastLossRunId.length>0&&p.lastLossRunId.length<=512?p.lastLossRunId:undefined;
    const inferredLossRun=!explicitLossRun&&lastOutcomeKey&&earlyLosses>0?/^(.+)\|lost\|\d+$/.exec(lastOutcomeKey)?.[1]:undefined;
    const lastLossRunId=earlyLosses>0?(explicitLossRun??inferredLossRun):undefined;
    return {
      earlyLosses,
      ...(lastOutcomeKey?{lastOutcomeKey}:{}),
      ...(lastLossRunId?{lastLossRunId}:{}),
    };
  }catch {
    return emptyStreak();
  }
}

export function createGentleHintsStore(storage:()=>StorageLike|undefined) {
  let fallback=emptyHints(),unpersisted=false;
  const listeners=new Set<()=>void>();
  const notify=()=>{for(const listener of [...listeners])try{listener();}catch{/* Listeners are isolated. */}};
  const read=():GentleHintsPreferences=>{
    if(!unpersisted)try {
      const store=storage();
      if(store)fallback=decodeGentleHintsPreferences(store.getItem(GENTLE_HINTS_KEY));
    }catch {/* Retain in-memory preference. */}
    return fallback;
  };
  const write=(next:GentleHintsPreferences)=>{
    fallback={...next,dismissed:next.dismissed.slice(-MAX_DISMISSED)};
    try {
      const store=storage();
      if(store){store.setItem(GENTLE_HINTS_KEY,JSON.stringify(fallback));unpersisted=false;}
      else unpersisted=true;
    }catch {unpersisted=true;}
    notify();
  };
  return {
    enabled():boolean {return read().enabled;},
    setEnabled(enabled:boolean):void {
      const current=read();
      // Explicitly turning hints back on also lets the one-time order tip show again if needed.
      const orderAcknowledged=!current.enabled&&enabled?false:current.orderAcknowledged;
      write({...current,enabled,orderAcknowledged});
    },
    isDismissed(scopeKey:string):boolean {return read().dismissed.includes(scopeKey);},
    dismiss(scopeKey:string,options?:{acknowledgeOrder?:boolean}):void {
      const current=read();
      const dismissed=current.dismissed.includes(scopeKey)?current.dismissed:[...current.dismissed,scopeKey].slice(-MAX_DISMISSED);
      write({...current,dismissed,orderAcknowledged:current.orderAcknowledged||!!options?.acknowledgeOrder});
    },
    isOrderAcknowledged():boolean {return read().orderAcknowledged;},
    acknowledgeOrder():void {
      const current=read();
      if(current.orderAcknowledged)return;
      write({...current,orderAcknowledged:true});
    },
    subscribe(listener:()=>void):()=>void {
      listeners.add(listener);
      return ()=>{listeners.delete(listener);};
    },
  };
}

export type GentleHintsStore=ReturnType<typeof createGentleHintsStore>;

export function createLossStreakStore(storage:()=>StorageLike|undefined) {
  let fallback=emptyStreak(),unpersisted=false;
  const read=():LossStreakRecord=>{
    if(!unpersisted)try {
      const store=storage();
      if(store)fallback=decodeLossStreakRecord(store.getItem(LOSS_STREAK_KEY));
    }catch {/* Retain in-memory streak. */}
    return fallback;
  };
  const write=(next:LossStreakRecord)=>{
    const earlyLosses=Math.max(0,Math.min(MAX_STREAK,next.earlyLosses));
    fallback={
      earlyLosses,
      ...(next.lastOutcomeKey?{lastOutcomeKey:next.lastOutcomeKey}:{}),
      ...(earlyLosses>0&&next.lastLossRunId?{lastLossRunId:next.lastLossRunId}:{}),
    };
    try {
      const store=storage();
      if(store){store.setItem(LOSS_STREAK_KEY,JSON.stringify(fallback));unpersisted=false;}
      else unpersisted=true;
    }catch {unpersisted=true;}
  };
  return {
    count():number {return read().earlyLosses;},
    /** Idempotent per run so reload or stage rollback within the same run never inflates the run streak. */
    recordRunOutcome(run:Pick<R2RunState,'runId'|'phase'|'mode'|'stageIndex'|'stage'|'outcome'|'tourMode'>):number {
      const current=read();
      if(run.mode==='tutorial')return current.earlyLosses;
      if(run.phase==='run-won'){
        const key=`${run.runId}|won`;
        if(current.lastOutcomeKey===key)return current.earlyLosses;
        write({earlyLosses:0,lastOutcomeKey:key});
        return 0;
      }
      if(run.phase==='stage-cleared'){
        const clearedIndex=run.stage?.index??Math.max(0,run.stageIndex-1);
        if(clearedIndex>=EARLY_LOSS_STAGE_LIMIT-1){
          const key=`${run.runId}|cleared|${clearedIndex}`;
          if(current.lastOutcomeKey===key)return current.earlyLosses;
          write({earlyLosses:0,lastOutcomeKey:key});
          return 0;
        }
        return current.earlyLosses;
      }
      if(run.phase!=='run-lost')return current.earlyLosses;
      const reason=run.outcome?.reason;
      if(reason!=='hands-exhausted'&&reason!=='no-legal-cards')return current.earlyLosses;
      const lostStageIndex=run.stage?.index??run.outcome?.stageIndex??run.stageIndex;
      const key=`${run.runId}|lost|${lostStageIndex}`;
      if(current.lastOutcomeKey===key)return current.earlyLosses;
      if(lostStageIndex<EARLY_LOSS_STAGE_LIMIT){
        // Same run losing again after a stage rollback counts as the same run, not a second consecutive failed run.
        if(current.lastLossRunId===run.runId&&current.earlyLosses>0){
          write({earlyLosses:current.earlyLosses,lastOutcomeKey:key,lastLossRunId:run.runId});
          return current.earlyLosses;
        }
        const next=Math.min(MAX_STREAK,current.earlyLosses+1);
        write({earlyLosses:next,lastOutcomeKey:key,lastLossRunId:run.runId});
        return next;
      }
      write({earlyLosses:0,lastOutcomeKey:key});
      return 0;
    },
    reset():void {write(emptyStreak());},
  };
}

export type LossStreakStore=ReturnType<typeof createLossStreakStore>;

const safeLocalStorage=():StorageLike|undefined=>{
  try {return globalThis.localStorage;}catch {return undefined;}
};

export const gentleHintsStore=createGentleHintsStore(safeLocalStorage);
export const lossStreakStore=createLossStreakStore(safeLocalStorage);
