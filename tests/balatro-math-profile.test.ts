import {describe,expect,it} from 'vitest';
import {applyCommand,createRun,type Action,type R2RunState} from '../src/domain/run';
import {CHARACTER_IDS} from '../src/domain/characters';
import {R2_BALATRO_BASE_SCORES} from '../src/domain/r2BalatroBase';
import {R2_BASE_SCORES,r2BaseScores,scoreR2Hand} from '../src/domain/scoreR2';
import {R2_BALATRO_TARGETS,lockR2ChapterTargets,r2StageSpec} from '../src/domain/r2Chapter';
import {R2_BALATRO_ROUTE_RULE,r2RouteFactor} from '../src/domain/r2RouteGrowth';
import {R2_BALATRO_JOKERS,R2_PURCHASE_VALUE_JOKERS} from '../src/content/r2RouteGrowthJokers';
import {r2JokerDefinitionsFor} from '../src/domain/r2ContentProfiles';
import {isR2BalatroMath,isR2TightBalance,r2BalatroMathBase} from '../src/domain/r2GroupUpgrade';
import {r2PracticeBasePriceFor} from '../src/domain/r2Practice';
import {r2CreateJoker,r2ScoreContext,R2_LEGACY_CONTENT_HASH,R2_LEGACY_CONTENT_VERSION} from '../src/domain/r2Run';
import {xiemuTiersFor} from '../src/domain/r2XiemuBurn';
import {azaoChargeTiersFor} from '../src/domain/r2AzaoCharge';
import {erxiangTransferPoints,usesErxiangGroup} from '../src/domain/r2ErxiangHandoff';
import {amoExileMultiplier} from '../src/domain/r2AmoExile';
import {laohuanFindMultiplier} from '../src/domain/r2LaohuanFind';
import {touyeWagerStep} from '../src/domain/r2TouyeWager';
import {makeCheckpoint,readCheckpoint} from '../src/application/checkpoint';
import {launchIdentity,newRunIdentity} from '../src/game/RunLaunch';
import {validateR2Content} from '../src/content/r2Schema';
import type {PlayingCard} from '../src/cards/types';

const send=(s:R2RunState,action:Action)=>{
  const r=applyCommand(s,{runId:s.runId,commandId:`${s.runId}/balatro/${s.commandSeq}`,expectedSeq:s.commandSeq,action});
  if(!r.ok)throw Error(r.code);
  return r.state;
};
const round=(s:R2RunState)=>{
  const cp=makeCheckpoint(s,[]);
  const parsed=readCheckpoint(JSON.parse(JSON.stringify(cp)));
  expect(parsed.ok,parsed.ok?'':parsed.code).toBe(true);
};

describe('balatro-math-v1 scoring, targets, heroes, jokers & economy contract',()=>{
  it('applies exact Balatro base hand scores and level increments while preserving legacy R2_BASE_SCORES',()=>{
    expect(r2BaseScores(true)).toBe(R2_BALATRO_BASE_SCORES);
    expect(r2BaseScores(false)).toBe(R2_BASE_SCORES);
    expect(R2_BALATRO_BASE_SCORES['high-card']).toEqual([5,{n:'1',d:'1'},10,{n:'1',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES.pair).toEqual([10,{n:'2',d:'1'},15,{n:'1',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['two-pair']).toEqual([20,{n:'2',d:'1'},20,{n:'1',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['three-kind']).toEqual([30,{n:'3',d:'1'},20,{n:'2',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES.straight).toEqual([30,{n:'4',d:'1'},30,{n:'3',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES.flush).toEqual([35,{n:'4',d:'1'},15,{n:'2',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['full-house']).toEqual([40,{n:'4',d:'1'},25,{n:'2',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['four-kind']).toEqual([60,{n:'7',d:'1'},30,{n:'3',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['straight-flush']).toEqual([100,{n:'8',d:'1'},40,{n:'4',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['five-kind']).toEqual([120,{n:'12',d:'1'},35,{n:'3',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['flush-house']).toEqual([140,{n:'14',d:'1'},40,{n:'4',d:'1'}]);
    expect(R2_BALATRO_BASE_SCORES['flush-five']).toEqual([160,{n:'16',d:'1'},50,{n:'3',d:'1'}]);
    // Legacy base scores remain untouched for old checkpoints.
    expect(R2_BASE_SCORES.pair[0]).toBe(35);
    expect(R2_BASE_SCORES.flush[0]).toBe(140);
  });

  it('uses Balatro-aligned D0-D3 chapter targets, fixes routeGrowth at x1, and prices PracticeHand at 5 + 3*(L-1)',()=>{
    for(const d of [0,1,2,3] as const){
      for(let chapter=1;chapter<=8;chapter++){
        const base=R2_BALATRO_TARGETS[d][chapter-1];
        const plan=lockR2ChapterTargets(chapter,'normal',d,{definitionId:'B01',disabledSuit:null},true,true);
        expect(plan.targets).toEqual([String(base),String((base*3)/2),String(base*2)]);
        expect(r2StageSpec((chapter-1)*3,'normal',d,true,true,true,true)?.targetHeat).toBe(String(base));
      }
    }
    expect(R2_BALATRO_TARGETS[0]).toEqual([300,800,2000,5000,10000,18000,30000,45000]);
    expect(R2_BALATRO_TARGETS[3][7]*2).toBe(320000);
    expect(R2_BALATRO_ROUTE_RULE.cap).toEqual({n:'1',d:'1'});
    for(const family of ['G','S','F'] as const){
      for(const clears of [0,1,4,8,20])expect(r2RouteFactor(family,clears,true,true,true).toJSON()).toEqual({n:'1',d:'1'});
    }
    const id=newRunIdentity('erxiang','group');
    expect([1,2,3,4,5,10].map(l=>r2PracticeBasePriceFor(l,id))).toEqual([5,8,11,14,17,32]);
  });

  it('rebalances all six heroes to Balatro scale and makes Liu E transfer half-ceil once at depth 0',()=>{
    for(const hero of CHARACTER_IDS){
      const id=newRunIdentity(hero,'group');
      expect(isR2BalatroMath(id)).toBe(true);
      expect(isR2TightBalance(id)).toBe(true);
      const run=createRun({rulesVersion:'r2',seed:'balatro-hero-'+hero,runId:'balatro-hero-'+hero,characterId:hero,openingRoute:'group',r2Identity:id});
      expect(r2JokerDefinitionsFor(run)).toBe(R2_BALATRO_JOKERS);
      round(run);
    }
    expect(amoExileMultiplier(newRunIdentity('amo','group'))).toBe(2);
    expect(xiemuTiersFor(newRunIdentity('xiemu','group')).map(t=>[t.cost,t.multiplier])).toEqual([[5,1.25],[10,1.5],[15,2],[20,2.5]]);
    expect(azaoChargeTiersFor(newRunIdentity('azao','group'))).toEqual(['1.25','1.75','2.25']);
    expect([2,3,4,5].map(n=>laohuanFindMultiplier(n,true))).toEqual([1.5,2,2.5,2.5]);
    expect(touyeWagerStep('pair',null,true,[],true,true,true).multiplier).toBe('1.05');
    expect(usesErxiangGroup(newRunIdentity('erxiang','group'))).toBe(false);
    expect([2,5,8,9,10,14].map(rank=>erxiangTransferPoints({id:'c',rank:rank as PlayingCard['rank'],suit:'hearts'},true))).toEqual([1,3,4,5,5,6]);

    // Liu E with encore-paper retrigger must transfer only once at depth 0 (never doubling on retrigger).
    let erx=createRun({rulesVersion:'r2',seed:'balatro-erx',runId:'balatro-erx',characterId:'erxiang',openingRoute:'group',r2Identity:newRunIdentity('erxiang','group')});
    erx=send(send(erx,{type:'LeaveShop'}),{type:'EnterStage'});
    erx.deckInstances.find(c=>c.id==='spades-14')!.enhancement='encore-paper';
    erx.handOrder=['spades-14','hearts-14','clubs-2','diamonds-3','spades-4','hearts-5','clubs-6','diamonds-7'];
    erx.drawPile=erx.deckInstances.map(c=>c.id).filter(id=>!erx.handOrder.includes(id));
    erx=send(erx,{type:'PlayHand',selectedIds:['spades-14','hearts-14'],erxiangTargetId:'spades-14'});
    const handoffs=erx.lastTrace!.events.filter(e=>e.reasonKey==='erxiang.handoff');
    expect(handoffs).toHaveLength(1);
    expect(handoffs[0]).toMatchObject({targetCardId:'spades-14',retriggerDepth:0,value:{n:'6',d:'1'}});
    // Remaining 5 heat on depth 0 + full 11 heat on depth 1 retrigger + 11 on hearts-14.
    const aceEvents=erx.lastTrace!.events.filter(e=>e.sourceType==='card'&&e.targetCardId==='spades-14'&&e.operation==='add-heat');
    expect(aceEvents.map(e=>[e.retriggerDepth,e.value.n])).toEqual([[0,'5'],[1,'11']]);
    round(erx);
  });

  it('replaces a06 exponential growth with linear +0.15x capped at x4 and enforces restored f10 cold opening x2',()=>{
    expect(validateR2Content(R2_BALATRO_JOKERS,'route-growth-v1')).toEqual([]);
    let s=createRun({rulesVersion:'r2',seed:'balatro-a06',runId:'balatro-a06',characterId:'azao',openingRoute:'group',r2Identity:newRunIdentity('azao','group')});
    s=send(send(s,{type:'LeaveShop'}),{type:'EnterStage'});
    s.jokers=[r2CreateJoker('a06','a06-linear',9,'none',s)];
    s.stage!.initialJokerIds=[s.jokers[0].instanceId];
    expect(s.jokers[0].growth.coefficient).toEqual({n:'5',d:'4'}); // starts at x1.25
    // Play two-pair -> three-kind (two distinct qualified types) -> linear +0.15x => 1.40 (7/5)
    s.handOrder=['spades-5','hearts-5','clubs-6','diamonds-6','spades-7','hearts-7','clubs-7','diamonds-2'];
    s.drawPile=s.deckInstances.map(c=>c.id).filter(id=>!s.handOrder.includes(id));
    s=send(s,{type:'PlayHand',selectedIds:['spades-5','hearts-5','clubs-6','diamonds-6']});
    expect(s.jokers[0].growth.coefficient).toEqual({n:'5',d:'4'});
    s=send(s,{type:'PlayHand',selectedIds:['spades-7','hearts-7','clubs-7']});
    expect(s.jokers[0].growth.coefficient).toEqual({n:'7',d:'5'}); // 1.25 + 0.15 = 1.40
    round(s);
    // Cap at x4 on a fresh stage (two-pair of 2s+3s scores 234 < 300, leaving stage open for three-kind)
    let sCap=createRun({rulesVersion:'r2',seed:'balatro-a06-cap',runId:'balatro-a06-cap',characterId:'azao',openingRoute:'group',r2Identity:newRunIdentity('azao','group')});
    sCap=send(send(sCap,{type:'LeaveShop'}),{type:'EnterStage'});
    sCap.jokers=[{...r2CreateJoker('a06','a06-cap',9,'none',sCap),growth:{coefficient:{n:'39',d:'10'}}}];
    sCap.stage!.initialJokerIds=[sCap.jokers[0].instanceId];
    sCap.handOrder=['spades-2','hearts-2','clubs-3','diamonds-3','spades-9','hearts-9','clubs-9','diamonds-4'];
    sCap.drawPile=sCap.deckInstances.map(c=>c.id).filter(id=>!sCap.handOrder.includes(id));
    sCap=send(sCap,{type:'PlayHand',selectedIds:['spades-2','hearts-2','clubs-3','diamonds-3']});
    sCap=send(sCap,{type:'PlayHand',selectedIds:['spades-9','hearts-9','clubs-9']});
    expect(sCap.jokers[0].growth.coefficient).toEqual({n:'4',d:'1'});
    round(sCap);

    // f10 requires cold opening (no two-pair+ before first discard) and grants x2 (not x3).
    let f=createRun({rulesVersion:'r2',seed:'balatro-f10',runId:'balatro-f10',characterId:'azao',openingRoute:'group',r2Identity:newRunIdentity('azao','group')});
    f=send(send(f,{type:'LeaveShop'}),{type:'EnterStage'});
    f.jokers=[r2CreateJoker('f10','f10-cold',8,'none',f)];
    f.stage!.initialJokerIds=[f.jokers[0].instanceId];
    f.handOrder=['spades-2','hearts-4','clubs-6','diamonds-8','spades-10','hearts-12','clubs-14','diamonds-14'];
    const incoming=['spades-14','hearts-9','clubs-9'];
    f.drawPile=[...f.deckInstances.map(c=>c.id).filter(id=>!f.handOrder.includes(id)&&!incoming.includes(id)),...incoming.slice().reverse()];
    f=send(f,{type:'DiscardHand',selectedIds:['spades-2','hearts-4','clubs-6']});
    expect(f.jokers[0].counters?.rescueArmed).toBe(true);
    f=send(f,{type:'PlayHand',selectedIds:['spades-14','clubs-14','diamonds-14']});
    const f10Event=f.lastTrace!.events.find(e=>e.sourceDefinitionId==='f10'&&e.operation==='rescue-multiplier')!;
    expect(f10Event.value).toEqual({n:'2',d:'1'});
    round(f);
  });

  it('keeps end-game scores in Balatro range (not multi-million runaway) while preserving tight-balance-v1 & v10 saves',()=>{
    const s=createRun({rulesVersion:'r2',seed:'balatro-sanity',runId:'balatro-sanity',characterId:'azao',openingRoute:'group',r2Identity:newRunIdentity('azao','group')});
    const flushHand:PlayingCard[]=[2,5,8,11,13].map((rank,i)=>({id:`h-${i}`,rank:rank as PlayingCard['rank'],suit:'hearts'}));
    const jokers=[
      {...r2CreateJoker('c06','j0',5,'none',s),growth:{multiplier:{n:'6',d:'1'}}},
      {...r2CreateJoker('a06','j1',9,'none',s),growth:{coefficient:{n:'3',d:'1'}}},
      r2CreateJoker('e08','j2',8,'none',s),
    ];
    const ch8=scoreR2Hand({rulesVersion:'r2',runId:s.runId,rootId:'ch8',characterId:'neutral',hand:flushHand,selectedIds:flushHand.map(c=>c.id),disabledIds:[],jokers,definitions:r2JokerDefinitionsFor(s),handLevels:{flush:8},playIndex:1,handsBeforePlay:4,previousHandType:null,wager:false,rng:s.rng.rule,gold:25,routeGrowth:{clears:21,G:0,S:0,F:21},tightBalance:true,balatroMath:true});
    expect(BigInt(ch8.finalScore)).toBeGreaterThan(10000n);
    expect(BigInt(ch8.finalScore)).toBeLessThan(80000n);

    // Legacy tight-balance-v1 and v10 checkpoints & retry identities remain untouched.
    const tightId=r2BalatroMathBase(newRunIdentity('erxiang','group')) as {contentVersion:string;contentHash:string};
    expect(isR2BalatroMath(tightId)).toBe(false);
    expect(isR2TightBalance(tightId)).toBe(true);
    const tightRun=createRun({rulesVersion:'r2',seed:'legacy-tight',runId:'legacy-tight',characterId:'erxiang',openingRoute:'group',r2Identity:tightId});
    expect(r2JokerDefinitionsFor(tightRun)).toBe(R2_PURCHASE_VALUE_JOKERS);
    expect(tightRun.chapterTargetPlan?.targets).toEqual(['400','600','800']);
    expect(launchIdentity('erxiang',{kind:'retry',run:tightRun})).toEqual(tightId);
    round(tightRun);

    const v10=createRun({rulesVersion:'r2',seed:'legacy-v10',runId:'legacy-v10',characterId:'amo',r2Identity:{contentVersion:R2_LEGACY_CONTENT_VERSION,contentHash:R2_LEGACY_CONTENT_HASH}});
    expect(v10.contentHash).toBe(R2_LEGACY_CONTENT_HASH);
    round(v10);
  });
});
