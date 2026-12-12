import {heroSkillName} from '../src/game/HeroSkillPresentation';
import {completeControlledRouteHistory} from './fixtures/route-growth-history';
import {it,expect,vi} from 'vitest';
vi.mock('phaser',()=>({default:{Scene:class {}}}));
import {GameScene} from '../src/game/GameScene';
import {touyeChoice} from '../src/game/TouyeWagerCopy';
import {numberImpact} from '../src/game/ScoreEnergy';
import {scoreBeat} from '../src/game/scorePresentation';
import {scorePhrase} from '../src/game/ScorePhrase';
import {createRun,applyCommand,type R2RunState,type Action} from '../src/domain/run';
import {newRunIdentity as legacyIdentity} from '../harness/fixtures/legacy-assist-launch';
import {newRunIdentity} from '../src/game/RunLaunch';
import {CHARACTER_IDS,type CharacterId} from '../src/domain/characters';
import {heroAbilityCue,savedHeroResult} from '../src/game/HeroAbilityCue';
import {r2SelectionFacts} from '../src/domain/r2SelectionFacts';
import {r2JokerDefinitionsFor} from '../src/domain/r2ContentProfiles';
import {makeCheckpoint,readCheckpoint} from '../src/application/checkpoint';
import {savedBenefit} from '../src/game/JokerExperience';
const cards=['spades-8','hearts-8','clubs-7','diamonds-7','spades-13','hearts-13','clubs-2','diamonds-4'];
const main=cards.slice(0,4);
function send(s:R2RunState,action:Action){const r=applyCommand(s,{runId:s.runId,commandId:'cue/'+s.commandSeq,expectedSeq:s.commandSeq,action});if(!r.ok)throw Error(r.code);expect(readCheckpoint(makeCheckpoint(r.state,[])).ok).toBe(true);return r.state;}
function arrange(s:R2RunState,ids=cards){s=structuredClone(s);s.handOrder=[...ids];s.drawPile=s.deckInstances.map(c=>c.id).filter(id=>!ids.includes(id)&&!s.playedPile.includes(id)&&!s.discardPile.includes(id));expect(readCheckpoint(makeCheckpoint(s,[])).ok).toBe(true);return s;}
function entered(id:CharacterId,legacy=false){return arrange(send(send(createRun({rulesVersion:'r2',characterId:id,runId:'cue-'+id,seed:'group-natural-17',r2Identity:legacy?legacyIdentity(id,'group'):newRunIdentity(id,'group'),openingRoute:'group'}),{type:'LeaveShop'}),{type:'EnterStage'}));}
function facts(s:R2RunState,ids=main){return r2SelectionFacts({hand:s.handOrder.map(id=>s.deckInstances.find(c=>c.id===id)!),selectedIds:ids,disabledIds:s.stage!.disabledIds,jokers:s.jokers,definitions:r2JokerDefinitionsFor(s)});}
it('six public legal inputs only advertise the current valid operation, without mutation or guesses',()=>{
 for(const id of CHARACTER_IDS){let s=entered(id);if(id==='azao'){s=arrange(s,['spades-2','hearts-2','clubs-3','diamonds-3',...cards.slice(4)]);s=arrange(send(s,{type:'PlayHand',selectedIds:s.handOrder.slice(0,4)}));}if(id==='xiemu'){s.gold=10;expect(readCheckpoint(makeCheckpoint(s,[])).ok).toBe(true);}
  const before=structuredClone(s),ids=id==='erxiang'?cards.slice(0,2):main;
  if(id==='laohuan')expect(heroAbilityCue(s,facts(s,ids),ids)).toMatchObject({label:'寻得',status:'条件未满足',state:'unavailable',available:false,opportunity:false,actionable:true,attention:false,detail:'下一手用至少两张刚换的同点牌计分'});else{
  expect(heroAbilityCue(s,facts(s,ids),ids,id==='amo')).toMatchObject({label:heroSkillName(id),status:'可用',state:'available'});
  expect(heroAbilityCue(s,facts(s,ids),ids,id==='amo')?.detail).toContain(id==='touye'?'弃牌前':'出牌前');}
  expect(heroAbilityCue(s)?.available).toBe(false);expect(s).toEqual(before);
 }
});
it('money, qualification, no discard budget, used handoff and old identities never get a ready accent',()=>{
 const x=entered('xiemu');x.gold=1;expect(heroAbilityCue(x,facts(x),main)).toMatchObject({available:false,label:'赏赐',status:'条件未满足',detail:'不足5金'});
 const e=entered('erxiang');expect(heroAbilityCue(e,facts(e,[cards[0]]),[cards[0]])?.available).toBe(false);
 const a=send(e,{type:'PlayHand',selectedIds:cards.slice(0,2),erxiangTargetId:cards[0]});expect(heroAbilityCue(a)?.available).toBe(false);
 const l=entered('laohuan');l.stage!.discardsLeft=0;expect(heroAbilityCue(l,facts(l),[cards[0]])?.available).toBe(false);
 const legacy=structuredClone(e);delete legacy.stage!.erxiangHandoffUsed;legacy.contentVersion='legacy';expect(heroAbilityCue(legacy,facts(e),main)).toBeUndefined();
});
it('selected, used and pending states are read-only projections of real drafts and saved actions',()=>{
 const s=entered('erxiang'),before=structuredClone(s),selected=heroAbilityCue(s,facts(s),main,false,{erxiangTargetId:cards[0]});
 expect(selected).toMatchObject({label:'垂帘听政',status:'已选择',state:'selected',available:true});expect(s).toEqual(before);
 const used=send(s,{type:'PlayHand',selectedIds:cards.slice(0,2),erxiangTargetId:cards[0]});expect(used.phase).toBe('await-input');expect(used.stage!.erxiangHandoffUses).toBe(1);expect(used.stage!.erxiangHandoffUsed).toBe(false);expect(heroAbilityCue(used)).toMatchObject({label:'垂帘听政',status:'条件未满足',state:'unavailable',available:false});const old=send(entered('erxiang',true),{type:'PlayHand',selectedIds:cards.slice(0,2),erxiangTargetId:cards[0]});expect(old.stage!.erxiangHandoffUsed).toBe(true);expect(heroAbilityCue(old)).toMatchObject({status:'已用',state:'used',available:false});
 const t=entered('touye'),ids=cards.slice(6),copy=touyeChoice(t,ids),pending=send(t,{type:'DiscardHand',selectedIds:ids,touyeBet:{target:'three-kind',snapshotToken:copy.snapshotToken}}),snapshot=structuredClone(pending);
 expect(heroAbilityCue(pending)).toMatchObject({label:'跃马冲阵',status:'已押三条进阶类',state:'locked',detail:'出牌后结算',available:false,actionable:false,attention:false});expect(pending).toEqual(snapshot);
 const l=entered('laohuan'),refill=send(l,{type:'DiscardHand',selectedIds:cards.slice(6),laohuanTrick:true});
 expect(refill.pendingRefill).not.toBeNull();expect(heroAbilityCue(refill)).toMatchObject({status:'待完成',state:'pending',detail:'请选择保留的牌',available:false,actionable:true,attention:true});
});
it('committed handoff and wager results explain actual sources; promises and altered events cannot become receipts',()=>{
 const s=entered('erxiang'),a=send(s,{type:'PlayHand',selectedIds:cards.slice(0,2),erxiangTargetId:cards[0]}),t=a.lastTrace!,e=t.events.find(e=>e.reasonKey==='erxiang.handoff')!;
 expect(savedHeroResult(a)).toContain('4点热度 → 倍率（首次普通计分）');expect(savedBenefit(a,t,e)).toMatchObject({title:'刘娥 · 垂帘听政 · 已兑现',effect:'4点热度改加倍率（首次普通计分）'});
 expect(savedBenefit(a,t,{...e,eventId:'not-saved'})).toBeUndefined();
 const amo=entered('amo',true),b=send(amo,{type:'PlayAssistedHand',selectedIds:main,assistIds:cards.slice(4,6)}),bt=b.lastTrace!,be=bt.events.find(e=>e.reasonKey==='amo.assist.pair')!;
 expect(savedBenefit(b,bt,be)?.effect).toBe('副组2张已用 · 实际×2');expect(savedHeroResult(b)).toBe('苏轼 · 余音袅袅 · 副组2张已用 · 实际×2');
});

it('B08 respects the non-scoring Laohuan exception and never advertises disabled scoring abilities',()=>{
 for(const id of CHARACTER_IDS){let s=createRun({rulesVersion:'r2',characterId:id,runId:'boss-cue-'+id,seed:'group-natural-17',modeConfig:{mode:'standard',difficulty:0,challengeId:null,programsEnabled:false},r2Identity:newRunIdentity(id,'group'),openingRoute:'group'});s=send(s,{type:'LeaveShop'});s.shop=null;s.chapter=3;s.stageIndex=8;s.seenBossIds=['B02','B03','B08'];s.boss={definitionId:'B08',disabledSuit:null};completeControlledRouteHistory(s);s=arrange(send(s,{type:'EnterStage'}));const cue=heroAbilityCue(s,facts(s),main,id==='amo');expect(cue?.available).toBe(false);if(id==='laohuan')expect(cue).toMatchObject({state:'disabled',status:'已停用',detail:'本场寻得停用'});else expect(cue?.status).toBe('已停用');}
});
it('Q01 public current states disable every ability cue without a game mutation',()=>{
 for(const id of CHARACTER_IDS){const s=arrange(send(send(createRun({rulesVersion:'r2',characterId:id,runId:'q-cue-'+id,seed:'challenge/q01/0',r2Identity:newRunIdentity(id,'group'),openingRoute:'group',modeConfig:{mode:'challenge',difficulty:0,challengeId:'Q01',programsEnabled:false}}),{type:'LeaveShop'}),{type:'EnterStage'}));expect(heroAbilityCue(s,facts(s),main,id==='amo')).toMatchObject({available:false});}
});

it('actual lost wager keeps its recorded result and routes the existing character cue without positive score impact',async()=>{
 let s=entered('touye');const ids=cards.slice(6),incoming=['clubs-8','diamonds-6'];s.drawPile=[...s.drawPile.filter(id=>!incoming.includes(id)),...[...incoming].reverse()];const pending=send(s,{type:'DiscardHand',selectedIds:ids,touyeBet:{target:'three-kind',snapshotToken:touyeChoice(s,ids).snapshotToken}}),after=send(pending,{type:'PlayHand',selectedIds:['diamonds-6']}),trace=after.lastTrace!,event=trace.events.find(e=>e.sourceType==='character')!;
 expect(trace.touyeWager!.outcome).toBe('lost');expect(numberImpact(event,after.stage!.targetHeat)).toBeUndefined();expect(savedBenefit(after,trace,event)?.effect).toContain('未成×0.85');expect(savedBenefit(after,trace,event)?.title).toBe('秦琼 · 跃马冲阵 · 已结算');
 const text=()=>{const data=new Map<string,unknown>(),n:any={active:true,width:0,text:'',setText(v:string){n.text=v;return n;},setData(k:string,v:unknown){data.set(k,v);return n;},getData(k:string){return data.get(k);}};for(const key of ['setName','setVisible','setColor','setFontSize','setWordWrapWidth','setScale','setPosition','setOrigin'])n[key]=()=>n;return n;};
 const game=Object.create(GameScene.prototype) as any;Object.defineProperty(game,'reducedMotion',{value:true});Object.assign(game,{run:after,presentation:{state:after,score:trace,replay:false,gifts:[]},view:{layout:{mode:'portrait',status:{width:1000},scoreBoard:{x:0,y:0,width:366,height:132}}},scoreLabels:[text(),text().setText('当前倍率'),text()],statusText:text(),resultText:text(),breakdownText:text(),scoreTotal:text(),scoreMult:text(),scoreHeat:text(),settledCards:new Map(),cardViews:[],jokerViews:new Map(),audio:{scoreImpact:vi.fn(),sourceCue:vi.fn()},ensureTraceSource:vi.fn(),animateRole:vi.fn(async()=>{}),setAccumulator:vi.fn(),wait:vi.fn(async()=>{}),transferToAccumulator:vi.fn(async()=>{}),rollAccumulator:vi.fn(async()=>{}),pulseAccumulator:vi.fn(async()=>{}),impactAccumulator:vi.fn(async()=>{}),updateTraceSource:vi.fn()});
 await game.showScoreEvent(event,0,scoreBeat(event),{signal:new AbortController().signal});expect(game.audio.scoreImpact).not.toHaveBeenCalled();expect(game.audio.sourceCue).toHaveBeenCalledExactlyOnceWith('character');expect(game.resultText.text).toContain('输约');expect(game.resultText.text).toContain('本次倍率 ×0.85');expect(game.resultText.getData('exactMultiplierCaption').text).toContain('实际 ×0.85');expect(game.scoreLabels[1].text).toBe('当前倍率');expect(game.resultText.getData('scoreSourceProcess')).toBeUndefined();expect(game.statusText.text).toContain('未成×0.85');
 // The full-action batch keeps this actual lost result in its notice beat, with the original quiet cue.
 game.audio.sourceCue.mockClear();const actualBeat=scorePhrase(trace.events,after.stage!.targetHeat,1,trace).get(event.eventId)!;
 expect(actualBeat.phrase?.role).toBe('notice');await game.showScoreEvent(event,0,actualBeat,{signal:new AbortController().signal});
 expect(game.audio.sourceCue).toHaveBeenCalledExactlyOnceWith('character');expect(game.audio.scoreImpact).not.toHaveBeenCalled();
 // A real loss keeps its quiet cue; replay, canceled work and unrecorded lookalikes cannot synthesize one.
 game.audio.sourceCue.mockClear();
 for(const kind of ['replay','aborted','forged','uncommitted'] as const){
  const abort=new AbortController();if(kind==='aborted')abort.abort();
  game.presentation.replay=kind==='replay';game.presentation.score=kind==='uncommitted'?{...trace,touyeWager:undefined}:trace;
  await game.showScoreEvent(kind==='forged'?{...event,eventId:'not-recorded'}:event,0,scoreBeat(event),{signal:abort.signal});
  expect(game.audio.sourceCue,kind).not.toHaveBeenCalled();expect(game.audio.scoreImpact,kind).not.toHaveBeenCalled();
 }
});
