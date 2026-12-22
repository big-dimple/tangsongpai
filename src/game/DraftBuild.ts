import {Rational,type Fraction} from '../domain/rational';
import type {ScoreEvent,ScorePreview} from '../domain/scoreR2';
import {scoreContributions} from './ScoreContribution';
import {heatText,readableFractionText} from './scoreText';

export type DraftMarkTone='heat'|'add'|'multiply'|'other';
/** Widest copy first; a narrow rack falls back to the bare number. */
export interface DraftMark {tone:DraftMarkTone;labels:string[]}
interface Part {target:'H'|'M';multiply:boolean;value:Rational}

const difference=(after:Fraction,before:Fraction)=>Rational.fromJSON(after).add(Rational.fromJSON(before).multiply(new Rational(-1n)));
const quotient=(after:Fraction,before:Fraction)=>{const b=Rational.fromJSON(before);return Rational.fromJSON(after).multiply(new Rational(b.d,b.n));};
const partText=({multiply,value}:Part)=>(multiply?'×':value.n>0n?'+':'')+readableFractionText(value.toJSON());

/** Adjacent changes of one kind merge; the order of + and × is never rearranged. */
function scoreParts(events:readonly ScoreEvent[]):Part[] {
  const parts:Part[]=[];
  for(const event of events)for(const {target,kind,before,after} of scoreContributions(event)){
    const multiply=kind==='multiply',value=(multiply?quotient:difference)(after,before),last=parts.at(-1);
    if(last&&last.target===target&&last.multiply===multiply)last.value=multiply?last.value.multiply(value):last.value.add(value);
    else parts.push({target,multiply,value});
  }
  return parts;
}
const amount=(events:readonly ScoreEvent[],match:(event:ScoreEvent)=>boolean)=>events.filter(match).reduce((sum,event)=>sum+BigInt(event.value.n)/BigInt(event.value.d),0n);

/** What each owned card adds to this public preview. Chance results stay marked as chance. */
export function draftMarks(preview:{breakdown:Pick<ScorePreview['breakdown'],'events'>;randomEffects:ScorePreview['randomEffects']}):Map<string,DraftMark> {
  const groups=new Map<string,ScoreEvent[]>(),marks=new Map<string,DraftMark>();
  for(const event of preview.breakdown.events)if(event.sourceType==='joker'){
    const group=groups.get(event.sourceInstanceId);if(group)group.push(event);else groups.set(event.sourceInstanceId,[event]);
  }
  for(const [id,events] of groups){
    const parts=scoreParts(events),numbers=parts.map(partText).join(' ');
    if(parts.length){
      const unit=parts.every(p=>p.target==='M')?'倍率 ':parts.every(p=>p.target==='H')?'筹码 ':'';
      marks.set(id,{tone:parts.some(p=>p.multiply)?'multiply':parts.some(p=>p.target==='M')?'add':'heat',labels:[...new Set([unit+numbers,numbers])]});
      continue;
    }
    const again=amount(events,e=>e.operation==='retrigger-card');
    const gold=events.reduce((sum,e)=>e.operation.startsWith('add-gold')?sum+Math.max(0,(e.resourceAfter??0)-(e.resourceBefore??0)):sum,0);
    const label=again>0n?'再计 '+again+' 次':gold?'+'+gold+' 金':events.some(e=>e.operation==='add-growth'||e.operation==='add-coefficient')?'成长':'';
    if(label)marks.set(id,{tone:'other',labels:[label]});
  }
  for(const effect of preview.randomEffects)if(effect.kind==='joker-heat'&&!marks.has(effect.sourceInstanceId)){
    const value='+'+readableFractionText(effect.value);marks.set(effect.sourceInstanceId,{tone:'other',labels:['或 '+value,value+'?']});
  }
  return marks;
}

/** The hand's own base, plus a chosen hero skill. Owned cards carry their parts on the rack. */
export function draftOrigin(preview:Pick<ScorePreview,'base'|'breakdown'>):string {
  const hero=scoreParts(preview.breakdown.events.filter(e=>e.sourceType==='character')).map(partText).join(' ');
  return '底 '+readableFractionText(preview.base.H)+'×'+readableFractionText(preview.base.M)+(hero?' · 英雄 '+hero:'');
}

export function draftRecallLines(preview:Pick<ScorePreview,'scoreRange'|'breakdown'>):string[] {
  const {minimum,maximum}=preview.scoreRange,{H,M}=preview.breakdown.minimum,score=heatText(minimum);
  return minimum===maximum?[readableFractionText(H)+' × '+readableFractionText(M)+' = '+score,score+'分']:[score+'–'+heatText(maximum)+'分',score+'分起'];
}

export interface DraftTrail {ids:readonly string[];peak:readonly string[];compared?:readonly string[]}
export const EMPTY_DRAFT_TRAIL:DraftTrail={ids:[],peak:[]};
/** Remember the last hand the player assembled and then took apart. Correcting one card keeps the older idea. */
export function trackDraft(trail:DraftTrail,ids:readonly string[]):DraftTrail {
  const removed=trail.ids.some(id=>!ids.includes(id)),added=ids.some(id=>!trail.ids.includes(id));
  if(!removed)return {...trail,ids,peak:added?ids:trail.peak};
  const replaced=trail.peak.length>1&&(added||!trail.compared||trail.peak.length-ids.length>1);
  return {ids,peak:added?ids:trail.peak,compared:replaced?trail.peak:trail.compared};
}
