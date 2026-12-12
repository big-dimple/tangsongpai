import {usesErxiangGroup} from './r2ErxiangHandoff';
import {assertDynamicEndless,dynamicTarget,type DynamicEndlessRuntime} from './r2DynamicEndlessRuntime';
import {isR2ErxiangGroup} from './r2GroupUpgrade';
import {isR2TouyeScaling,isR2LaohuanFind} from './r2GroupUpgrade';
import {usesTouyeScaling} from './r2TouyeWager';
import {isR2XiemuRevision} from './r2GroupUpgrade';
import {usesLaohuanFind,validLaohuanFindProof,findProofRetained,type LaohuanFindProof} from './r2LaohuanFind';
import {bossSuitRescueEntry,bossSuitRescueEntryToken,bossSuitRescueActive,bossSuitDisabledCards,bossSuitRescueAvailability,usesBossSuitRescue,type BossSuitRescue} from './r2BossSuitRescue';
import {usesPokerEncounter,freshPokerEncounter,assertPokerEncounter,pokerEncounterOnClear,pokerEncounterOpenShop,pokerEncounterClose,buyPokerEncounter,currentPokerOpportunity,type PokerEncounter} from './r2PokerEncounter';
import {R2_HOUSE_PROFILES,R2_HERO_FREQUENCY_VERSION,R2_HERO_FREQUENCY_HASH} from './r2GroupUpgrade';
import {R2_AMO_KING_VERSION,R2_AMO_KING_HASH,R2_XIEMU_FREQUENT_VERSION,R2_XIEMU_FREQUENT_HASH,isR2AmoKing,isR2XiemuFrequent} from './r2GroupUpgrade';
import {R2_AMO_BALANCE_VERSION,R2_AMO_BALANCE_HASH,R2_XIEMU_BALANCE_VERSION,R2_XIEMU_BALANCE_HASH,isR2HeroBalance,isR2XiemuBalance} from './r2GroupUpgrade';
import {usesAmoExile,amoExileChoice} from './r2AmoExile';
import {R2_AMO_EXILE_VERSION,R2_AMO_EXILE_HASH,isR2AmoExile} from './r2GroupUpgrade';
import {assertTouyeCoreFacts} from './r2TouyeCoreFacts';
import {isR2CoreBuild,R2_CORE_BUILD_VERSION,R2_CORE_BUILD_HASH} from './r2GroupUpgrade';
import {R2_S04_FINISH_VERSION,R2_S04_FINISH_HASH} from './r2GroupUpgrade';
import {lockR2ChapterTargets,type R2ChapterTargetPlan} from './r2Chapter';
import {r2PracticeQuotes} from './r2Practice';
import {isR2TightBalance,isR2BalatroMath} from './r2GroupUpgrade';
import {R2_BOUNDED_CLEAR_VERSION,R2_BOUNDED_CLEAR_HASH,isR2BoundedClear,R2_ACTIVE_MULT_VERSION,R2_ACTIVE_MULT_HASH,R2_ACTIVE_MULT_CHARACTERS,isR2ActiveMultTiming,R2_TOUYE_CORE_VERSION,R2_TOUYE_CORE_HASH,isR2TouyeNewCore} from './r2GroupUpgrade';
import {R2_ROUTE_GROWTH_VERSION,R2_ROUTE_GROWTH_HASH,isR2RouteGrowth} from './r2GroupUpgrade';
import {freshR2RouteHistory,freshR2RouteStage,r2RouteSnapshot,validR2RouteHistory,validR2RouteStage,recordR2RouteHand,settleR2RouteGrowth,R2_ROUTE_FAMILIES,type R2RouteHistory,type R2RouteStage} from './r2RouteGrowth';
import {usesErxiangHandoff,erxiangHandoffLimit} from './r2ErxiangHandoff';
import {R2_SUIT_CHOICE_VERSION,R2_SUIT_CHOICE_HASH,r2BasicChoiceBasePrice,R2_BASIC_CHOICE_VERSION,R2_BASIC_CHOICE_HASH,isR2BasicChoice} from './r2GroupUpgrade';
import {r2BasicChoicePool} from './r2Shop';
import {validR2BasicChoice} from './r2BasicChoice';
import {R2_ERXIANG_HANDOFF_VERSION,R2_ERXIANG_HANDOFF_HASH} from './r2GroupUpgrade';
import {R2_TOOL_SUPPLY_VERSION,R2_TOOL_SUPPLY_HASH,isR2ToolSupply} from './r2GroupUpgrade';
import {usesTouyeWager,usesTouyeNewCore,emptyTouyeWager,validTouyeCommit,touyeSnapshotToken,touyeReachableTypes,touyeTargetReached,TOUYE_TARGETS,type TouyeWager,type TouyeCommit,type TouyeRefillProof} from './r2TouyeWager';
import {R2_TOUYE_WAGER_VERSION,R2_TOUYE_WAGER_HASH} from './r2GroupUpgrade';
import {usesLaohuanRefill,laohuanRefillRepeats,type PendingRefill} from './r2LaohuanRefill';
import {R2_LAOHUAN_REFILL_VERSION,R2_LAOHUAN_REFILL_HASH} from './r2GroupUpgrade';
import {usesXiemuBurn,xiemuInterest,xiemuTiersFor,type XiemuBurnCost} from './r2XiemuBurn';
import {usesAzaoCharge,validAzaoCharge,emptyAzaoCharge,type AzaoCharge} from './r2AzaoCharge';
import {R2_XIEMU_BURN_VERSION,R2_XIEMU_BURN_HASH,R2_AZAO_CHARGE_VERSION,R2_AZAO_CHARGE_HASH} from './r2GroupUpgrade';
import {freshOpeningShow,recordOpeningShow,type OpeningShow} from './openingShow';
import {hasR2ComboGrowthContract,R2_GROUP_UPGRADE_VERSION,R2_GROUP_UPGRADE_HASH,isR2RouteStarter,R2_ROUTE_STARTER_VERSION,R2_ROUTE_STARTER_HASH,R2_ROUTE_STARTERS,type R2OpeningRoute} from './r2GroupUpgrade';
import {routeStarterStartCommand,routeStarterScoreEvent,type R2StarterRecord} from './r2RouteStarter';
import {r2ColdOpening,type R2OpeningDiscard,R2_COMBO_GROWTH_VERSION,R2_COMBO_GROWTH_HASH} from './r2ComboGrowth';
import {r2JokerDefinitionsFor} from './r2ContentProfiles';
import {r2AssistAvailability,r2AssistFacts,R2_ASSIST_VERSION,R2_ASSIST_HASH} from './r2Assist';
import {R2_PUBLISHED_CONTENT,R2_PUBLISHED_JOKERS} from './r2PublishedContent';
import {r2TransactionConditionMatches} from './r2Conditions';
import { createDeck } from '../cards/deck';
import { R2_JOKERS as SHARED_R2_JOKERS,R2_IMPLEMENTED_FEATURES,readR2Modifiers,r2GrowthCaps,r2GrowthInitials,r2GrowthMinimums,validR2JokerCounters,supportsR2Joker,type Condition,type R2JokerInstance,type TransactionHookPhase } from '../content/r2Schema';
import { SeededRng } from '../core/SeededRng';
import {R2_MODE_CATALOG,resolveR2ModeConfig,r2RunModeConfig,r2ModeSeedAllowed,type R2ModeId,type R2Difficulty,type R2ChallengeId} from '../content/r2Modes';
import {lockR2ProgramChapter,chooseR2Program,abandonR2Program,sealR2ProgramChoice,r2ProgramQualified,r2ProgramUpgradeCandidates,r2ProgramStateValid,type R2ProgramState} from './r2Programs';
import { CHARACTER_IDS, type CharacterId } from './characters';
import { R2_HAND_TYPES,validateCardInstances, type R2HandType } from './evaluateR2';
import { stableHash } from './hash';
import { MAX_INTEGER_DIGITS,Rational } from './rational';
import type {PlayingCard} from '../cards/types';
import {EDITIONS,type Edition} from '../cards/types';
import {R2_LIMITS,R2_RESOURCE_CONTRACT,r2HandLimit,r2HandsBudget,r2DiscardBudget,r2ConsumableCapacity,r2InterestCap,r2JokerCapacity,r2ItemAmount as itemAmount} from './r2Resources';
export {R2_LIMITS,R2_RESOURCE_CONTRACT,r2HandLimit,r2HandsBudget,r2DiscardBudget,r2ConsumableCapacity,r2InterestCap} from './r2Resources';
import {R2_ENHANCEMENTS,R2_LONG_TERM_ITEMS,R2_TOOLS,R2_TOOL_CATALOG} from '../content/r2Tools';
import {R2_IMPLEMENTED_TOOL_FEATURES,R2_IMPLEMENTED_ITEM_IDS,r2CardSpecialsSupported,r2CardSpecialsAllowed,r2ToolAllowed,r2EditionSupported,r2ItemSupported,r2ToolSupported} from './r2ToolRuntime';
import {applyR2Tool,upgradeR2HandLevel} from './r2ToolCommands';
import {R2_TARGETS,R2_AVAILABLE_CHAPTERS,R2_ENDLESS_MAX_CHAPTER,R2_ENDLESS_CONTRACT,R2_BOSSES,R2_SKIP_CONSUMABLES,r2StageSpec,drawR2Boss,r2BossHistoryValid,r2BossPlanValid,r2DisabledCards,r2OrdinarySuppression,type R2TourMode,type R2BossPlan,type R2SkipConsumable,type R2SkipResult} from './r2Chapter';
export {R2_TARGETS} from './r2Chapter';
import { scoreR2Hand, ScoreFault, SCORE_LIMITS, R2_BASE_SCORES, type ScoreTrace, type ScoreEvent } from './scoreR2';
import type { Command, DomainEvent, RunState, StageState } from './run';
import {drawR2BasicTool,r2ToolShelfCapacity,drawR2Shelf,shelfOffers,paidRestockOffers,usesPaidRestock,drawR2Tool,drawR2Items,R2_ECONOMY,r2Price,r2ShelfPrice,r2ToolPrice,r2ItemPrice,r2ToolAcquisitionPool,r2Pool,r2PaidRerollPrice,salePrice,r2PurchasePrice,r2InitialGold,r2StageClearBaseGold,r2ProgramGoldAmount,type R2ShopState} from './r2Shop';

const R2_JOKERS=R2_PUBLISHED_JOKERS;
export const R2_STARTING_HAND_LEVELS:Partial<Record<CharacterId,Partial<Record<R2HandType,number>>>> = R2_PUBLISHED_CONTENT.snapshot.startingHandLevels;
export const R2_MODE_RUNTIME_CONTRACT=Object.freeze({version:'explicit-v10',programStream:'seed/r2/program/0',challengeStream:'seed/r2/challenge/0',
  programChoice:'once-before-first-stage',programPayout:'once-on-chapter-boss-success',programCoupon:'next-shop-only',challengeBan:'published72-definition-scoring-and-edition',
  legacy:'preserve-original-no-migration',partition:'mode-challenge-difficulty-program-flag'});
export const R2_LEGACY_CONTENT_VERSION = 'quality-r2-content-v10';
export const R2_CONTENT_VERSION = 'quality-r2-content-v11';
export const R2_LEGACY_CONTENT_HASH = R2_PUBLISHED_CONTENT.v10.hash;
export const R2_CONTENT_HASH=R2_PUBLISHED_CONTENT.v11.hash;
// Resource/shop/tool modules are still shared. Fail closed if a future edit changes those
// published definitions without first introducing an explicit profile implementation.
const sharedRuntimeHash=stableHash({jokers:SHARED_R2_JOKERS,features:R2_IMPLEMENTED_FEATURES,tools:R2_TOOL_CATALOG,toolFeatures:R2_IMPLEMENTED_TOOL_FEATURES,itemIds:R2_IMPLEMENTED_ITEM_IDS,resources:R2_RESOURCE_CONTRACT,limits:R2_LIMITS,economy:R2_ECONOMY,targets:R2_TARGETS,hands:R2_BASE_SCORES,startingHandLevels:R2_STARTING_HAND_LEVELS,score:SCORE_LIMITS,bosses:R2_BOSSES,chapters:R2_AVAILABLE_CHAPTERS,endless:R2_ENDLESS_CONTRACT,skip:R2_SKIP_CONSUMABLES,modes:R2_MODE_CATALOG,modeRuntime:R2_MODE_RUNTIME_CONTRACT});
if(sharedRuntimeHash!==R2_LEGACY_CONTENT_HASH)throw Error('published-r2-contract-drift');

export const R2_RULESETS=Object.freeze([
  ...R2_HOUSE_PROFILES,
  Object.freeze({contentVersion:R2_HERO_FREQUENCY_VERSION,contentHash:R2_HERO_FREQUENCY_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_AMO_KING_VERSION,contentHash:R2_AMO_KING_HASH,amoScoreTiming:'exile-v1' as const}),
  Object.freeze({contentVersion:R2_XIEMU_FREQUENT_VERSION,contentHash:R2_XIEMU_FREQUENT_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_AMO_BALANCE_VERSION,contentHash:R2_AMO_BALANCE_HASH,amoScoreTiming:'exile-v1' as const}),
  Object.freeze({contentVersion:R2_XIEMU_BALANCE_VERSION,contentHash:R2_XIEMU_BALANCE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_AMO_EXILE_VERSION,contentHash:R2_AMO_EXILE_HASH,amoScoreTiming:'exile-v1' as const}),
  Object.freeze({contentVersion:R2_S04_FINISH_VERSION,contentHash:R2_S04_FINISH_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_CORE_BUILD_VERSION,contentHash:R2_CORE_BUILD_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_BOUNDED_CLEAR_VERSION,contentHash:R2_BOUNDED_CLEAR_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_ACTIVE_MULT_VERSION,contentHash:R2_ACTIVE_MULT_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_TOUYE_CORE_VERSION,contentHash:R2_TOUYE_CORE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_ROUTE_GROWTH_VERSION,contentHash:R2_ROUTE_GROWTH_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_SUIT_CHOICE_VERSION,contentHash:R2_SUIT_CHOICE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_BASIC_CHOICE_VERSION,contentHash:R2_BASIC_CHOICE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_ERXIANG_HANDOFF_VERSION,contentHash:R2_ERXIANG_HANDOFF_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_TOOL_SUPPLY_VERSION,contentHash:R2_TOOL_SUPPLY_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_TOUYE_WAGER_VERSION,contentHash:R2_TOUYE_WAGER_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_LAOHUAN_REFILL_VERSION,contentHash:R2_LAOHUAN_REFILL_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_XIEMU_BURN_VERSION,contentHash:R2_XIEMU_BURN_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_AZAO_CHARGE_VERSION,contentHash:R2_AZAO_CHARGE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_ROUTE_STARTER_VERSION,contentHash:R2_ROUTE_STARTER_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_GROUP_UPGRADE_VERSION,contentHash:R2_GROUP_UPGRADE_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_COMBO_GROWTH_VERSION,contentHash:R2_COMBO_GROWTH_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_ASSIST_VERSION,contentHash:R2_ASSIST_HASH,amoScoreTiming:'assist-v1' as const}),
  Object.freeze({contentVersion:R2_CONTENT_VERSION,contentHash:R2_CONTENT_HASH,amoScoreTiming:'after-joker' as const}),
  Object.freeze({contentVersion:R2_LEGACY_CONTENT_VERSION,contentHash:R2_LEGACY_CONTENT_HASH,amoScoreTiming:'before-joker' as const}),
]);
export function r2RulesetFor(identity:{contentVersion?:unknown;contentHash?:unknown}) {
  return R2_RULESETS.find(profile=>identity.contentVersion===profile.contentVersion&&identity.contentHash===profile.contentHash);
}

export function r2UsesAssist(state:{contentVersion?:unknown;contentHash?:unknown;characterId?:unknown}):boolean {return state.characterId==='amo'&&r2RulesetFor(state)?.amoScoreTiming==='assist-v1';}
export function r2ScoreTimingFor(state:{contentVersion?:unknown;contentHash?:unknown;characterId?:unknown}) {const profile=r2RulesetFor(state);if(!profile)throw Error('incompatible-version');return profile.amoScoreTiming==='assist-v1'&&!r2UsesAssist(state)?'after-joker' as const:profile.amoScoreTiming;}

interface R2StageBase extends Omit<StageState,'targetHeat'|'heat'|'previousHandType'> {
  targetHeat:string; heat:string; previousHandType:R2HandType|null; disabledIds:string[]; wagerSelected:boolean; wagerUsed:boolean;
  discardsUsed:number;skipResult:R2SkipResult|null;handLimit:number;previousHandScore:string|null;rescueUsed:boolean;
  initialHands:number;initialDiscards:number;discardSpent:number;discardGained:number;doubleDiscardBeforeFirstPlay:boolean;
  maxPlayedCount:number;ordinaryStraightSeen:boolean;ordinaryFlushSeen:boolean;quadRefundUsed:boolean;jokerSold:boolean;
  boss:R2BossPlan|null;initialTargetHeat:string;initialHandLimit:number;initialJokerIds:string[];sealedJokerIds:string[];
  challengeDisabledJokerId:string|null;
}
/** Profile parsing requires assistUsed for the prototype and forbids it for published runs. */
export type R2StageState = R2StageBase & {bossSuitRescue?:BossSuitRescue} & {amoExileUsed?:boolean} & {routeGrowth?:R2RouteStage} & {erxiangHandoffUsed?:boolean;erxiangHandoffUses?:number} & {touyeWager?:TouyeWager} & {laohuanTrickUsed?:boolean;laohuanFindUsed?:boolean;laohuanFindBatch?:string[];laohuanFindProof?:LaohuanFindProof|null;laohuanFindLastProof?:LaohuanFindProof|null} & ({assistUsed:boolean}|{assistUsed?:never}) & ({openingDiscard:R2OpeningDiscard|null}|{openingDiscard?:never}) & ({azaoCharge:AzaoCharge}|{azaoCharge?:never}) & ({xiemuBurnUsed:boolean}|{xiemuBurnUsed?:never});
export interface R2RunState extends Omit<RunState,'schemaVersion'|'rulesVersion'|'stage'|'totalHeat'|'jokers'|'lastScore'|'shop'|'boss'|'outcome'|'difficulty'|'program'|'rng'> {
  dynamicEndless?:DynamicEndlessRuntime;
  pokerEncounter?:PokerEncounter;
  chapterTargetPlan?:R2ChapterTargetPlan;
  routeGrowth?:R2RouteHistory;
  pendingRefill?:PendingRefill|null;
  openingRoute?:R2OpeningRoute;
  openingShow?:OpeningShow;
  routeStarter?:R2StarterRecord;
  schemaVersion:2; rulesVersion:'r2'; stage:R2StageState|null; totalHeat:string; jokers:R2JokerInstance[];
  lastTrace:ScoreTrace|null; handLevels:Partial<Record<R2HandType,number>>;shop:R2ShopState|null;
  boss:R2BossPlan;seenBossIds:string[];chapterSkipConsumable:R2SkipConsumable;purchaseCoupons:number;safetyNetUsed:boolean;
  spectralModifiers:{handsPenalty:number;handPenalty:number;cleanSlateBonus:number};supplyRewardClaimed:boolean;
  chapterHandUsage:Partial<Record<R2HandType,number>>;normalClearClaimed:boolean;
  tourMode:R2TourMode;normalCompletion:{clearId:string;totalHeat:string}|null;
  mode:R2ModeId;difficulty:R2Difficulty;challengeId:R2ChallengeId|null;programsEnabled:boolean;
  program:R2ProgramState|null;programRerollCoupon:boolean;chapterDisabledJokerId:string|null;
  rng:RunState['rng']&{program:RunState['rng']['rule'];challenge:RunState['rng']['rule']};
  outcome:{reason:NonNullable<RunState['outcome']>['reason']|'graybox-complete';stageIndex:number}|null;
}
type Transaction = {ok:true;state:R2RunState;events:DomainEvent[]} | {ok:false;code:string;diagnostic?:{code:string;events:readonly unknown[]}};
const integer = (n:number) => Number.isSafeInteger(n) && n >= 0;
const scoreString = (n:string) => typeof n==='string' && /^(0|[1-9]\d*)$/.test(n) && n.length<=MAX_INTEGER_DIGITS;
const permutation = (a:readonly string[],b:readonly string[]) => a.length===b.length && new Set(a).size===a.length && a.every(id=>b.includes(id));

// Played cards cannot be targeted by stage tools. Shop edits occur only after
// the clear has committed, so a retained old stage must keep its old snapshots.
function routeCardsMatchDeck(state:R2RunState):boolean {
  return state.stage!.routeGrowth!.sources.every(source=>source.cards.every(card=>stableHash(card)===stableHash(state.deckInstances.find(current=>current.id===card.id))));
}
function routeRulesMatchTrace(state:R2RunState):boolean {
  const trace=state.lastTrace,route=state.stage!.routeGrowth!;
  if(!trace)return route.sources.length===0;
  // c08/c09 are static inventory modifiers, never destroyed by a stage hook.
  // The last actual scorer input remains authoritative after shop replacement.
  const modifiers=readR2Modifiers(trace.sourceJokers,r2JokerDefinitionsFor(state));
  return route.sources.every(source=>source.rules.fourStraight===modifiers.fourStraight&&source.rules.fourFlush===modifiers.fourFlush);
}

/** Initial values belong to creation, never restoration of an incomplete instance. */
export function r2CreateJoker(definitionId:string,instanceId:string,paidPrice:number,edition?:Edition,identity?:{contentVersion?:unknown;contentHash?:unknown}):R2JokerInstance {
  const definition=(identity?r2JokerDefinitionsFor(identity):R2_JOKERS).find(definition=>definition.id===definitionId);
  if(!definition||!supportsR2Joker(definition))throw Error('unavailable-joker-definition');
  return {instanceId,definitionId,paidPrice,growth:structuredClone(r2GrowthInitials(definition)),
    ...(definitionId==='e10'?{counters:{stageClears:0 as const}}:definition.hooks.some(h=>h.operations.some(o=>o.kind==='multiply-coefficient-once'||o.kind==='add-coefficient-once'))?{counters:{alternationUsed:false}}:definition.hooks.some(h=>h.operations.some(o=>o.kind==='arm-rescue'))?{counters:{rescueArmed:false}}:{}),...(edition===undefined?{}:{edition})};
}

export function assertR2Invariants(state:R2RunState):void {
  assertDynamicEndless(state);
  assertPokerEncounter(state);
  if(isR2AmoExile(state)&&state.characterId!=='amo')throw Error('exile character identity');
  if(isR2XiemuBalance(state)&&state.characterId!=='xiemu')throw Error('xiemu character identity');
  const activeStage=state.phase==='await-input'||state.phase==='pending-refill';
  const R2_JOKERS=r2JokerDefinitionsFor(state);
  const check=(condition:boolean,label:string)=>{if(!condition)throw new Error(`Run invariant: ${label}`);};
  if(state.stage){
    check(usesBossSuitRescue(state)?!!state.stage.bossSuitRescue:!Object.hasOwn(state.stage,'bossSuitRescue'),'boss rescue profile');
    const r=state.stage.bossSuitRescue;
    if(r){check(r.entry.seq<=state.commandSeq&&new Set(r.entry.cards.map(c=>c.id)).size===r.entry.cards.length&&r.entry.cards.every(c=>state.deckInstances.some(d=>d.id===c.id)),'boss rescue entry');check(r.status==='unbought'?!r.purchase&&!r.play:r.status==='pending'?!!r.purchase&&!r.play:r.status==='used'&&!!r.purchase&&!!r.play,'boss rescue state');
      // A successful play advances this clock; a later trace or missing journal cannot re-arm the purchase.
      if(r.purchase)check(r.status==='pending'?state.stage.playIndex===r.purchase.playIndex:state.stage.playIndex>r.purchase.playIndex,'boss rescue purchase clock');if(activeStage)check(permutation(state.stage.disabledIds,bossSuitDisabledCards(state.stage.boss,state.stage.index,state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),bossSuitRescueActive(state.stage))),'boss rescue effective cards');}
  }
  if(state.stage){if(usesTouyeWager(state)){
    const w=state.stage.touyeWager;check(!!w&&['unused','pending','played','abandoned'].includes(w.resolution)&&((w.resolution==='unused')===(w.commit===null))&&!state.stage.wagerSelected&&!state.stage.wagerUsed,'touye wager shape');
    if(w?.commit){const c=w.commit;check(validTouyeCommit(c,usesTouyeNewCore(state))&&c.stageIndex===state.stage.index&&c.expectedSeq<state.commandSeq&&state.stage.discardsUsed>0&&r2RunModeConfig(state).characterAbilityEnabled&&state.stage.boss?.definitionId!=='B08','touye source qualification');
      check(w.resolution==='pending'?state.phase==='await-input'&&c.duePlayIndex===state.stage.playIndex+1:w.resolution==='played'?c.duePlayIndex<=state.stage.playIndex:w.resolution==='abandoned'&&state.phase==='run-lost'&&state.outcome?.reason==='abandoned'&&state.stageIndex===state.stage.index&&c.duePlayIndex===state.stage.playIndex+1,'touye due stage');
      const source={runId:state.runId,commandId:c.discardCommandId,expectedSeq:c.expectedSeq,action:{type:'DiscardHand',selectedIds:c.selectedIds,touyeBet:{target:c.target,snapshotToken:c.snapshotToken}}};
      check(state.receipts.some(r=>r.commandId===c.discardCommandId&&r.seq===c.expectedSeq+1&&r.fingerprint===stableHash(source)),'touye source receipt');
      if(w.resolution==='pending'){const m=readR2Modifiers(state.jokers,r2JokerDefinitionsFor(state));check(c.rules.fourStraight===m.fourStraight&&c.rules.fourFlush===m.fourFlush&&c.handBefore.every(card=>stableHash(card)===stableHash(state.deckInstances.find(v=>v.id===card.id)))&&c.handBefore.filter(card=>!c.selectedIds.includes(card.id)).every(card=>state.handOrder.includes(card.id))&&c.selectedIds.every(id=>state.discardPile.includes(id)),'touye locked public snapshot');}
    }
  }else check(!Object.hasOwn(state.stage,'touyeWager'),'touye profile shape');}
  assertTouyeCoreFacts(state);
  check(isR2BoundedClear(state)||!isR2TouyeNewCore(state)||(isR2ActiveMultTiming(state)?(R2_ACTIVE_MULT_CHARACTERS as readonly string[]).includes(state.characterId):state.characterId==='touye'),'touye core character identity');
  check(state.schemaVersion===2 && state.rulesVersion==='r2' && !!r2RulesetFor(state),'r2 versions');
  check(isR2RouteStarter(state)?!!state.openingRoute&&Object.hasOwn(R2_ROUTE_STARTERS,state.openingRoute):!Object.hasOwn(state,'openingRoute'),'opening route identity');
  check(isR2RouteStarter(state)?!!state.routeStarter:!Object.hasOwn(state,'routeStarter'),'starter identity');
  check(state.contentVersion!==R2_ASSIST_VERSION||state.characterId==='amo','assist character identity');
  const config=r2RunModeConfig(state);
  check((!isR2ErxiangGroup(state)||state.characterId==='erxiang')&&(!isR2TouyeScaling(state)||state.characterId==='touye')&&(!isR2LaohuanFind(state)||state.characterId==='laohuan'),'hero revision identity');
  check(isR2CoreBuild(state)?stableHash(state.chapterTargetPlan)===stableHash(lockR2ChapterTargets(state.chapter,state.tourMode,state.difficulty,state.boss,isR2TightBalance(state),isR2BalatroMath(state))):!Object.hasOwn(state,'chapterTargetPlan'),'chapter public target lock');
  check(isR2RouteGrowth(state)?validR2RouteHistory(state.routeGrowth,config.startingStageIndex,state.stageIndex):!Object.hasOwn(state,'routeGrowth'),'route history identity/ledger');
  if(state.stage){
    const route=state.stage.routeGrowth;
    check(isR2RouteGrowth(state)?validR2RouteStage(route,state.stage.playIndex,state.runId,state.commandSeq,state.receipts,state.stage.bossSuitRescue?.entry.token):!Object.hasOwn(state.stage,'routeGrowth'),'route stage qualification');
    if(route){
      check(route.entry.type===(state.stage.skipResult?'SkipStage':'EnterStage'),'route stage entry');
      check(routeRulesMatchTrace(state),'route main rule facts');
      if(state.stage.index===state.stageIndex||state.phase==='stage-cleared'||state.phase==='run-won')check(routeCardsMatchDeck(state),'route main card facts');
      check(state.stage.previousHandType===(route.handTypes.at(-1)??null)&&state.stage.ordinaryStraightSeen===route.handTypes.includes('straight')&&state.stage.ordinaryFlushSeen===route.handTypes.includes('flush')&&state.stage.maxPlayedCount===Math.max(0,...route.sources.map(s=>s.cards.length)),'route main history');
      if(state.lastTrace){
        const source=route.sources.at(-1)!,trace=state.lastTrace,modifiers=readR2Modifiers(trace.sourceJokers,r2JokerDefinitionsFor(state));
        check(route.handTypes.at(-1)===trace.handType&&trace.bossContext.previousHandType===(route.handTypes.at(-2)??null)&&trace.rootId===`${state.runId}/hand/${source.command.commandId}`&&stableHash(source.cards)===stableHash(trace.cards.filter(c=>trace.sets.playedIds.includes(c.id)))&&source.rules.fourStraight===modifiers.fourStraight&&source.rules.fourFlush===modifiers.fourFlush,'route main hand snapshot');
      }
    }
    if(route&&state.stage.clearId&&state.stage.skipResult===null){const last=state.routeGrowth!.settlements.at(-1);check(last?.stageIndex===state.stage.index&&JSON.stringify(last.families)===JSON.stringify(route.eligible),'route clear settlement');}
  }
  if(state.stage&&usesErxiangHandoff(state)&&erxiangHandoffLimit(state)===2)check(Number.isInteger(state.stage.erxiangHandoffUses)&&state.stage.erxiangHandoffUses!>=0&&state.stage.erxiangHandoffUses!<=2&&state.stage.erxiangHandoffUses!<=state.stage.playIndex&&state.stage.erxiangHandoffUsed===(state.stage.erxiangHandoffUses===2),'handoff uses');
  if(state.stage)check(usesErxiangHandoff(state)?typeof state.stage.erxiangHandoffUsed==='boolean'&&(!state.stage.erxiangHandoffUsed||state.stage.playIndex>0&&config.characterAbilityEnabled&&state.stage.boss?.definitionId!=='B08'):!Object.hasOwn(state.stage,'erxiangHandoffUsed'),'erxiang handoff state');
  if(state.stage)check(usesXiemuBurn(state)?typeof state.stage.xiemuBurnUsed==='boolean'&&(!state.stage.xiemuBurnUsed||state.stage.playIndex>0&&config.characterAbilityEnabled&&state.stage.boss?.definitionId!=='B08'):!Object.hasOwn(state.stage,'xiemuBurnUsed'),'xiemu burn state');
  if(state.stage)check(usesAzaoCharge(state)?validAzaoCharge(state.stage.azaoCharge)&&((state.phase==='await-input'&&config.characterAbilityEnabled&&state.stage.boss?.definitionId!=='B08')||state.stage.azaoCharge!.charge===0):!Object.hasOwn(state.stage,'azaoCharge'),'azao charge state');
  check(r2ModeSeedAllowed(config,state.seed)&&(config.mode!=='tutorial'||state.characterId==='erxiang'),'mode seed/identity');
  check(state.mode==='standard'||state.tourMode==='normal','mode tour');
  check(r2ProgramStateValid(state.program,config,state.chapter),'program snapshot');
  check(typeof state.programRerollCoupon==='boolean'&&(!state.programRerollCoupon||config.reroll.allowed),'program coupon');
  check(config.chapterJokerBanCount===1?R2_JOKERS.some(definition=>definition.id===state.chapterDisabledJokerId):state.chapterDisabledJokerId===null,'chapter challenge ban');
  if(usesLaohuanRefill(state)){check(state.stage===null||typeof state.stage.laohuanTrickUsed==='boolean'&&(!state.stage.laohuanTrickUsed||state.stage.discardsUsed>0&&config.characterAbilityEnabled),'trick used');check(Object.hasOwn(state,'pendingRefill'),'trick pending identity');const p=state.pendingRefill;check(!!p===(state.phase==='pending-refill'),'pending phase');if(p)check(!!state.stage&&state.stage.laohuanTrickUsed===true&&p.candidateIds.length>p.required&&p.required===p.gap&&p.gap===state.stage.handLimit-state.handOrder.length&&p.gap>0&&p.candidateIds.length<=p.gap+2&&!!p.discardCommandId,'pending candidates');}else check(!Object.hasOwn(state,'pendingRefill')&&!Object.hasOwn(state.stage??{},'laohuanTrickUsed')&&state.phase!=='pending-refill','trick identity');
  if(state.stage&&usesLaohuanFind(state)){
    const stage=state.stage,batch=stage.laohuanFindBatch,proof=stage.laohuanFindProof,last=stage.laohuanFindLastProof;
    check(typeof stage.laohuanFindUsed==='boolean'&&Array.isArray(batch)&&new Set(batch).size===batch.length&&batch.every(id=>state.deckInstances.some(c=>c.id===id)),'find batch');
    check((proof===null||!!proof&&validLaohuanFindProof(proof,state))&&(last===null||!!last&&validLaohuanFindProof(last,state)),'find proof');
    check(stableHash(batch)===stableHash(proof?findProofRetained(proof):[]),'find proof batch');
    if(state.lastTrace){check(!!state.lastTrace.laohuanFind&&stage.laohuanFindUsed===state.lastTrace.laohuanFind.afterUsed&&stableHash(state.lastTrace.laohuanFind.batchIds)===stableHash(last?findProofRetained(last):[])&&(!last||last.playIndex===stage.playIndex-1),'find trace proof');}
  }
  const ids=state.deckInstances.map(c=>c.id), zones=[...(state.pendingRefill?.candidateIds??[]),...state.drawPile,...state.handOrder,...state.playedPile,...state.discardPile];
  validateCardInstances(state.deckInstances);
  check(state.deckInstances.length-state.destroyedIds.length<=R2_RESOURCE_CONTRACT.deckMaximum&&state.deckInstances.every(card=>r2CardSpecialsSupported(card)&&r2CardSpecialsAllowed(state,card)),'executable card specials/deck maximum');
  check(new Set(ids).size===ids.length && new Set(zones).size===zones.length && zones.every(id=>ids.includes(id)) && ids.every(id=>zones.includes(id)||state.destroyedIds.includes(id)),'card conservation');
  check(new Set(state.destroyedIds).size===state.destroyedIds.length && state.destroyedIds.every(id=>ids.includes(id)&&!zones.includes(id)),'destroyed IDs');
  check(state.handOrder.length<=(state.stage?.handLimit??config.baseHandSize) && integer(state.gold)&&integer(state.commandSeq)&&scoreString(state.totalHeat),'r2 resources');
  check(state.jokers.length<=r2JokerCapacity(state) && new Set(state.jokers.map(j=>j.instanceId)).size===state.jokers.length && new Set(state.jokers.map(j=>j.definitionId)).size===state.jokers.length,'joker slots/IDs');
  check(state.jokers.every(j=>R2_JOKERS.some(d=>d.id===j.definitionId)&&integer(j.paidPrice)&&(j.edition===undefined||EDITIONS.includes(j.edition))&&r2EditionSupported(j.edition)),'joker references/edition');
  for(const j of state.jokers){const caps=r2GrowthCaps(R2_JOKERS.find(d=>d.id===j.definitionId)!);
    for(const [key,fraction] of Object.entries(j.growth)){const value=Rational.fromJSON(fraction);check(Object.hasOwn(caps,key)&&value.n>=0n&&value.compare(Rational.fromJSON(caps[key]))<=0,'joker growth/cap');}
    check(validR2JokerCounters(j.definitionId,j.counters,R2_JOKERS.find(d=>d.id===j.definitionId)),'joker counters/cap');
    const definition=R2_JOKERS.find(d=>d.id===j.definitionId)!,initials=r2GrowthInitials(definition);
    for(const [key,minimum] of Object.entries(r2GrowthMinimums(definition))){
      check(!Object.hasOwn(initials,key)||Object.hasOwn(j.growth,key),'joker required growth');
      if(Object.hasOwn(j.growth,key))check(Rational.fromJSON(j.growth[key]).compare(Rational.fromJSON(minimum))>=0,'joker growth/minimum');
    }
  }
  if(hasR2ComboGrowthContract(state))for(const joker of state.jokers){
    if(joker.definitionId==='f10')check(joker.counters?.rescueArmed===(activeStage&&!!state.stage&&state.stage.playIndex===0&&state.stage.discardsUsed>0&&(isR2RouteGrowth(state)&&!isR2BalatroMath(state)?state.stage.openingDiscard!==null:r2ColdOpening(state.stage.openingDiscard))),'armed rescue stage');
    if(joker.definitionId==='a06'&&joker.counters?.alternationUsed&&activeStage)check(!!state.stage&&state.stage.playIndex>=2,'alternation stage');
  }
  check(typeof state.safetyNetUsed==='boolean'&&(!state.safetyNetUsed||state.jokers.every(j=>j.definitionId!=='f07')),'safety-net lifetime');
  check(state.consumables.length<=r2ConsumableCapacity(state)&&new Set(state.consumables.map(c=>c.instanceId)).size===state.consumables.length&&state.consumables.every(c=>!!c.instanceId&&r2ToolSupported(c.definitionId)&&r2ToolAllowed(state,c.definitionId)),'consumable schema/slots/capability');
  check(state.tourMode==='normal'||state.tourMode==='endless','tour mode');
  const chapterMaximum=state.tourMode==='endless'?R2_ENDLESS_MAX_CHAPTER:R2_AVAILABLE_CHAPTERS;
  check(integer(state.purchaseCoupons)&&state.purchaseCoupons<=chapterMaximum&&R2_SKIP_CONSUMABLES.includes(state.chapterSkipConsumable),'chapter reward/coupon');
  check(state.chapter<=chapterMaximum&&r2BossHistoryValid(state.seenBossIds,state.chapter,state.tourMode)&&state.seenBossIds.at(-1)===state.boss.definitionId,'chapter boss history');
  check(r2BossPlanValid(state.boss),'boss parameter');
  check(state.longTermItems.length<=R2_LIMITS.longTermSlots&&new Set(state.longTermItems).size===state.longTermItems.length&&state.longTermItems.every(r2ItemSupported),'long-term schema/slots/capability');
  const m=state.spectralModifiers;
  check(!!m&&integer(m.handsPenalty)&&m.handsPenalty<=2&&integer(m.handPenalty)&&m.handPenalty<=2&&integer(m.cleanSlateBonus)&&m.cleanSlateBonus<=1,'spectral modifier bounds');
  check(R2_IMPLEMENTED_TOOL_FEATURES.includes('permanent-resources')||Object.values(m).every(value=>value===0),'executable spectral modifiers');
  check(typeof state.supplyRewardClaimed==='boolean'&&typeof state.normalClearClaimed==='boolean','saved reward qualifications');
  check(R2_IMPLEMENTED_TOOL_FEATURES.includes('first-boss-supply')||!state.supplyRewardClaimed,'executable first-boss reward');
  check(Object.entries(state.chapterHandUsage).every(([type,count])=>R2_HAND_TYPES.includes(type as R2HandType)&&integer(count)&&Object.hasOwn(state.handLevels,type)),'chapter hand usage');
  check(Object.values(state.chapterHandUsage).reduce((sum,count)=>sum+BigInt(count!),0n)<=BigInt(state.commandSeq),'chapter use count budget');
  check(integer(state.stageIndex)&&state.stageIndex<=chapterMaximum*3&&(!(['shop','stage-ready'].includes(state.phase)||activeStage)||state.stageIndex<chapterMaximum*3),'available stage/phase');
  if(state.phase==='stage-cleared')check(state.stageIndex<chapterMaximum*3||state.tourMode==='endless','available cleared stage');
  const completion=state.normalCompletion;
  if(completion!==null)check(!!completion&&Object.keys(completion).length===2&&completion.clearId===`${state.runId}/clear/23`&&scoreString(completion.totalHeat)&&BigInt(completion.totalHeat)>0n&&BigInt(completion.totalHeat)<=BigInt(state.totalHeat),'normal clear qualification');
  if(state.tourMode==='endless')check(completion!==null&&state.chapter>=9&&state.stageIndex>=24&&state.phase!=='run-won','qualified endless tour');
  else check(state.phase==='run-won'&&state.mode==='standard'?completion!==null&&completion.totalHeat===state.totalHeat:completion===null,'normal completion lifetime');
  if(activeStage||state.phase==='run-lost'&&state.outcome?.reason!=='abandoned')check(state.stage?.index===state.stageIndex,'active stage pointer');
  if(['stage-cleared','run-won'].includes(state.phase))check(state.stage!==null&&state.stage.index+1===state.stageIndex,'completed stage pointer');
  if(state.phase==='run-won')check(state.tourMode==='normal'&&state.stageIndex===R2_AVAILABLE_CHAPTERS*3&&state.outcome?.reason==='all-stages-cleared'&&!!state.stage?.clearId&&(state.mode!=='standard'||state.stage.clearId===completion?.clearId),'normal completion');
  if(state.stage) {
    check(hasR2ComboGrowthContract(state)?Object.hasOwn(state.stage,'openingDiscard'):!Object.hasOwn(state.stage,'openingDiscard'),'opening discard profile');
    check(scoreString(state.stage.heat)&&scoreString(state.stage.targetHeat)&&[state.stage.handsLeft,state.stage.discardsLeft,state.stage.playIndex,state.stage.goldEarned,state.stage.discardsUsed].every(integer),'stage resources');
    check(integer(state.stage.initialHandLimit)&&state.stage.initialHandLimit>=R2_RESOURCE_CONTRACT.handMinimum&&state.stage.initialHandLimit<=R2_RESOURCE_CONTRACT.handMaximum,'initial hand limit');
    check(state.stage.handLimit===(state.stage.boss?.definitionId==='B11'?Math.max(R2_RESOURCE_CONTRACT.handMinimum,state.stage.initialHandLimit-state.stage.playIndex):state.stage.initialHandLimit),'stage hand limit');
    check(integer(state.stage.initialHands)&&state.stage.initialHands>=2&&state.stage.initialHands<=5&&integer(state.stage.initialDiscards)&&state.stage.initialDiscards>=config.baseDiscards&&state.stage.initialDiscards<=4,'entry budgets');
    check(config.chapterJokerBanCount===1?R2_JOKERS.some(definition=>definition.id===state.stage!.challengeDisabledJokerId):state.stage.challengeDisabledJokerId===null,'stage challenge ban');
    if(activeStage)check(state.stage.challengeDisabledJokerId===state.chapterDisabledJokerId,'active challenge snapshot');
    check(typeof state.stage.doubleDiscardBeforeFirstPlay==='boolean','discard rule snapshot');
    check(state.stage.index%3===2?r2BossPlanValid(state.stage.boss)&&state.stage.boss.definitionId===state.seenBossIds[Math.floor(state.stage.index/3)]:state.stage.boss===null,'entry boss snapshot');
    if(state.stage.index===state.stageIndex&&activeStage&&state.stage.boss)check(stableHash(state.stage.boss)===stableHash(state.boss),'active boss snapshot');
    check(state.stage.doubleDiscardBeforeFirstPlay===(state.stage.boss?.definitionId==='B01'),'active discard rule');
    const validIds=(values:readonly string[],maximum:number)=>Array.isArray(values)&&values.length<=maximum&&new Set(values).size===values.length&&values.every(id=>typeof id==='string'&&id.length>0&&id.length<=512);
    check(validIds(state.stage.initialJokerIds,r2JokerCapacity(state)),'entry joker identities');
    check(validIds(state.stage.sealedJokerIds,state.stage.playIndex)&&state.stage.sealedJokerIds.every(id=>state.stage!.initialJokerIds.includes(id))&&(state.stage.boss?.definitionId==='B15'||state.stage.sealedJokerIds.length===0),'sealed joker ledger');
    if(activeStage)check(state.jokers.every(joker=>state.stage!.initialJokerIds.includes(joker.instanceId)),'live stage joker identities');
    check(state.stage.boss?.definitionId!=='B08'||!state.stage.wagerSelected&&!state.stage.wagerUsed,'disabled character wager');
    check(usesAmoExile(state)?typeof state.stage.amoExileUsed==='boolean'&&(!state.stage.amoExileUsed||state.stage.playIndex>0):!Object.hasOwn(state.stage,'amoExileUsed'),'exile stage shape');
    check(r2UsesAssist(state)?typeof state.stage.assistUsed==='boolean'&&(!state.stage.assistUsed||state.stage.playIndex>0):!Object.hasOwn(state.stage,'assistUsed'),'assist stage shape');
    check(typeof state.stage.rescueUsed==='boolean'&&(!state.stage.rescueUsed||state.safetyNetUsed),'stage rescue');
    check(state.stage.previousHandScore===null||scoreString(state.stage.previousHandScore),'previous hand score');
    check(integer(state.stage.maxPlayedCount)&&state.stage.maxPlayedCount<=R2_LIMITS.maxSelected&&(state.stage.playIndex===0?state.stage.maxPlayedCount===0:state.stage.maxPlayedCount>=1),'stage played qualification');
    check([state.stage.ordinaryStraightSeen,state.stage.ordinaryFlushSeen,state.stage.quadRefundUsed,state.stage.jokerSold].every(value=>typeof value==='boolean'),'stage saved qualifications');
    check(state.stage.playIndex>0||!state.stage.ordinaryStraightSeen&&!state.stage.ordinaryFlushSeen&&!state.stage.quadRefundUsed,'unused stage qualifications');
    check(state.stage.initialTargetHeat===getR2Stage(state.stage.index,state.tourMode,state.difficulty,state)?.targetHeat&&scoreString(state.stage.initialTargetHeat),'initial target');
    const target=BigInt(state.stage.initialTargetHeat),targetIncrease=state.stage.boss?.definitionId==='B14'?((target+19n)/20n)*BigInt(state.stage.discardsUsed):0n;
    check(state.stage.targetHeat===(target+targetIncrease).toString()&&state.stage.handsLeft<=state.stage.initialHands&&state.stage.handsLeft+state.stage.playIndex===state.stage.initialHands+(state.stage.rescueUsed?1:0)+(state.stage.quadRefundUsed?1:0),'stage target/play budget');
    const s=state.stage;
    check(integer(s.discardSpent)&&integer(s.discardGained)&&s.discardGained<=5&&s.discardsLeft<=s.initialDiscards&&s.discardsLeft+s.discardSpent===s.initialDiscards+s.discardGained,'discard budget with exact refund ledger');
    check(s.discardSpent>=s.discardsUsed&&s.discardSpent<=(s.doubleDiscardBeforeFirstPlay?2:1)*s.discardsUsed&&(!s.doubleDiscardBeforeFirstPlay||s.playIndex>0||s.discardSpent===2*s.discardsUsed),'discard action/spending ledger');
    if(state.stage.skipResult){const s=state.stage,r=s.skipResult!;
      check(s.index%3===0?r.kind==='coupon':s.index%3===1&&r.kind!=='coupon','skip reward stage');
      check(s.heat==='0'&&s.goldEarned===0&&s.clearId===null&&s.playIndex===0&&s.discardsUsed===0&&s.discardSpent===0&&s.discardGained===0&&s.discardsLeft===s.initialDiscards&&state.stageIndex===s.index+1&&(['stage-cleared','shop','stage-ready'].includes(state.phase)||state.phase==='run-lost'&&state.outcome?.reason==='abandoned'),'skip has no success effects');
    }
    check(state.stage.disabledIds.every(id=>ids.includes(id)),'disabled IDs');
  }
  for(const [type,level] of Object.entries(state.handLevels))check(R2_HAND_TYPES.includes(type as R2HandType)&&Number.isInteger(level)&&level!>=1&&level!<=30,'hand levels');
  check(!activeStage||state.stage!==null,'play stage');
  check(state.phase!=='shop'||state.shop!==null,'shop shelf');
  if(state.shop){
    const s=state.shop,offers=[...s.offers,...s.toolOffers,...s.itemOffers];
    check(validR2BasicChoice(state),'basic choice visit/receipt/quota');
    check(!isR2BasicChoice(state)||s.toolOffers.length<=1&&s.toolOffers.every(o=>o.offerId.endsWith('/tool/0')),'basic choice random shelf');
    check(typeof s.soldJoker==='boolean','shop sales qualification');
    check(integer(s.rerollCount)&&integer(s.purchases)&&integer(s.visitIndex)&&s.visitIndex===state.stageIndex&&s.offers.length<=4&&s.toolOffers.length<=r2ToolShelfCapacity(state)&&s.itemOffers.length<=2&&new Set(offers.map(o=>o.offerId)).size===offers.length&&offers.every(o=>!!o.offerId&&typeof o.consumed==='boolean'),'shelf references/capacity');
    check(s.offers.every(o=>R2_JOKERS.some(d=>d.id===o.definitionId&&supportsR2Joker(d))&&(o.edition===undefined||EDITIONS.includes(o.edition))&&o.price===r2ShelfPrice(o.definitionId,o.edition,state,s.visitIndex,s.rerollCount)),'joker shelf prices/edition');
    check(!isR2ToolSupply(state)||new Set(s.toolOffers.map(o=>o.definitionId)).size===s.toolOffers.length,'distinct tool shelf');
    check(s.toolOffers.every(o=>r2ToolSupported(o.definitionId)&&r2ToolAllowed(state,o.definitionId)&&R2_TOOLS.some(t=>t.id===o.definitionId&&t.shopWeight>0)&&o.edition===undefined&&o.price===r2ToolPrice(o.definitionId,state)),'tool shelf prices');
    check([0,1].includes(s.freeRerolls)&&(!s.freeRerolls||config.reroll.allowed),'shop program coupon');
    check(s.itemOffers.every(o=>r2ItemSupported(o.definitionId)&&o.edition===undefined&&o.price===r2ItemPrice(o.definitionId)),'item shelf prices');
  }
  check(!['run-won','run-lost'].includes(state.phase)||state.outcome!==null,'terminal reason');
  for(const cursor of Object.values(state.rng))SeededRng.restore(cursor);
}
function refill(state:R2RunState):string[] {const refilled:string[]=[];while(state.handOrder.length<(state.stage?.handLimit??r2RunModeConfig(state).baseHandSize)&&state.drawPile.length){const id=state.drawPile.pop()!;state.handOrder.push(id);refilled.push(id);}return refilled;}
export function getR2Stage(index:number,tourMode:R2TourMode='normal',difficulty:number=0,identity:{contentVersion?:unknown;contentHash?:unknown;chapterTargetPlan?:R2ChapterTargetPlan;dynamicEndless?:DynamicEndlessRuntime}={}):{index:number;name:string;intro:string;targetHeat:string}|undefined {
  const spec=r2StageSpec(index,tourMode,difficulty,isR2BoundedClear(identity),isR2CoreBuild(identity),isR2TightBalance(identity),isR2BalatroMath(identity));
  if(spec&&identity.dynamicEndless?.status==='active'&&index>=identity.dynamicEndless.fromStage){const target=dynamicTarget(identity,index);return target===undefined?undefined:{...spec,targetHeat:target};}
  if(spec&&isR2CoreBuild(identity)&&identity.chapterTargetPlan?.chapter===Math.floor(index/3)+1)return {...spec,targetHeat:identity.chapterTargetPlan.targets[index%3]};
  return spec;
}
export function r2ChapterTargetPreview(state:R2RunState):R2ChapterTargetPlan|undefined {return isR2CoreBuild(state)&&state.dynamicEndless?.status!=='active'?structuredClone(state.chapterTargetPlan):undefined;}
function makeChapter(state:R2RunState):void {
  const rule=SeededRng.restore(state.rng.rule),reward=SeededRng.restore(state.rng.reward);
  state.chapter=Math.floor(state.stageIndex/3)+1;state.chapterHandUsage={};state.normalClearClaimed=false;state.boss=drawR2Boss(rule,state.seenBossIds,state.chapter,state.tourMode);state.seenBossIds.push(state.boss.definitionId);
  state.chapterSkipConsumable=R2_SKIP_CONSUMABLES[reward.integer(0,R2_SKIP_CONSUMABLES.length-1)];state.rng.rule=rule.snapshot();state.rng.reward=reward.snapshot();
  const config=r2RunModeConfig(state),locked=lockR2ProgramChapter(config,state.chapter,state.rng.program);
  state.program=locked.program;state.rng.program=locked.cursor;
  if(config.chapterJokerBanCount){const challenge=SeededRng.restore(state.rng.challenge);state.chapterDisabledJokerId=R2_JOKERS[challenge.integer(0,R2_JOKERS.length-1)].id;state.rng.challenge=challenge.snapshot();}
  else state.chapterDisabledJokerId=null;
  if(isR2CoreBuild(state))state.chapterTargetPlan=lockR2ChapterTargets(state.chapter,state.tourMode,state.difficulty,state.boss,isR2TightBalance(state),isR2BalatroMath(state));
}
function refreshDisabled(state:R2RunState):void {if(state.stage)state.stage.disabledIds=bossSuitDisabledCards(state.stage.boss,state.stage.index,state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),bossSuitRescueActive(state.stage));}
export function r2ScoreContext(state:Pick<R2RunState,'gold'|'stage'|'boss'|'stageIndex'|'jokers'|'characterId'|'mode'|'difficulty'|'challengeId'|'programsEnabled'|'contentVersion'|'contentHash'|'routeGrowth'>,hand:readonly PlayingCard[],ids:readonly string[]) {
  const modifiers=readR2Modifiers(state.jokers,r2JokerDefinitionsFor(state));
  const config=r2RunModeConfig(state),profile=r2RulesetFor(state);
  if(!profile)throw Error('incompatible-version');
  return {...(bossSuitRescueActive(state.stage)?{bossSuitRescue:state.stage!.bossSuitRescue!.purchase!.commandId}:{}),...(isR2AmoKing(state)?{amoExileKing:true as const}:{}),...(isR2XiemuFrequent(state)?{xiemuFrequent:true as const}:{}),...(isR2XiemuRevision(state)&&state.characterId==='xiemu'?{xiemuRevised:true as const}:{}),...(isR2HeroBalance(state)?{heroBalance:true as const}:{}),...(usesAmoExile(state)?{amoExile:{use:false,beforeUsed:state.stage?.amoExileUsed??false}}:{}),...(isR2BoundedClear(state)?{boundedClear:true as const}:{}),...(isR2TightBalance(state)?{tightBalance:true as const}:{}),...(isR2BalatroMath(state)?{balatroMath:true as const}:{}),...(isR2ActiveMultTiming(state)&&((R2_ACTIVE_MULT_CHARACTERS as readonly string[]).includes(state.characterId)||usesLaohuanFind(state))?{activeMultTiming:'after-route-growth' as const}:{}),...(isR2RouteGrowth(state)?{routeGrowth:r2RouteSnapshot(state.routeGrowth)}:{}),...(usesErxiangHandoff(state)?{erxiangHandoff:{targetId:null,beforeUsed:state.stage?.erxiangHandoffUsed??false}}:{}),...(usesErxiangGroup(state)?{erxiangGroup:true as const}:{}),...(usesTouyeWager(state)?{touyeWager:{commit:state.stage?.touyeWager?.resolution==='pending'?state.stage.touyeWager.commit:null,...(usesTouyeNewCore(state)?{newCore:true as const}:{}),...(usesTouyeScaling(state)?{scaled:true as const}:{})}}:{}),...(usesLaohuanRefill(state)?{laohuanTrick:true as const}:{}),...(usesLaohuanFind(state)?{laohuanFind:{batchIds:state.stage?.laohuanFindBatch??[],beforeUsed:state.stage?.laohuanFindUsed??false,rank:null}}:{}),...(usesXiemuBurn(state)?{xiemuBurn:{cost:0 as XiemuBurnCost,goldBefore:state.gold,beforeUsed:state.stage?.xiemuBurnUsed??false}}:{}),...(usesAzaoCharge(state)?{azaoCharge:{before:state.stage?.azaoCharge??emptyAzaoCharge(),release:false}}:{}),amoScoreTiming:r2ScoreTimingFor(state),characterId:config.characterAbilityEnabled?state.characterId:'neutral' as const,jokerSlots:config.jokerSlots,gold:state.gold,discardsUsed:state.stage?.discardsUsed??0,previousHandScore:state.stage?.previousHandScore??null,boss:state.stage?.boss??null,sealedJokerIds:state.stage?.sealedJokerIds??[],challengeDisabledJokerId:state.stage?.challengeDisabledJokerId??null,
    ...(state.stage?{stageHeatBefore:state.stage.heat,stageTargetHeat:state.stage.targetHeat}:{}),
    handRules:{fourStraight:modifiers.fourStraight,fourFlush:modifiers.fourFlush},ordinaryPointsSuppressedIds:r2OrdinarySuppression(state.boss,state.stage?.index??state.stageIndex,hand,ids)};
}
function entryStage(state:R2RunState,command:Command,targetHeat:string,skipResult:R2SkipResult|null=null):R2StageState {
  const handLimit=r2HandLimit(state),hands=r2HandsBudget(state),discards=r2DiscardBudget(state),initialJokerIds=state.jokers.map(joker=>joker.instanceId);
  const boss=state.stageIndex%3===2?structuredClone(state.boss):null;
  return {...(usesBossSuitRescue(state)?{bossSuitRescue:bossSuitRescueEntry(state.deckInstances,state.destroyedIds,command.commandId,state.commandSeq+1,command.action.type==='EnterStage'?command.action.bossSuitRescueEntryToken??null:null)}:{}),...(usesAmoExile(state)?{amoExileUsed:false}:{}),...(isR2RouteGrowth(state)?{routeGrowth:freshR2RouteStage(command)}:{}),...(usesErxiangHandoff(state)?{erxiangHandoffUsed:false,...(erxiangHandoffLimit(state)===2?{erxiangHandoffUses:0}:{})}:{}),...(usesTouyeWager(state)?{touyeWager:emptyTouyeWager(usesTouyeNewCore(state))}:{}),...(usesLaohuanRefill(state)?{laohuanTrickUsed:false as boolean}:{}),...(usesLaohuanFind(state)?{laohuanFindUsed:false,laohuanFindBatch:[],laohuanFindProof:null,laohuanFindLastProof:null}:{}),...(usesXiemuBurn(state)?{xiemuBurnUsed:false}:{}),...(usesAzaoCharge(state)?{azaoCharge:emptyAzaoCharge()}:{}),...(hasR2ComboGrowthContract(state)?{openingDiscard:null}:{}),...(r2UsesAssist(state)?{assistUsed:false}:{}),index:state.stageIndex,targetHeat,initialTargetHeat:targetHeat,heat:'0',handsLeft:hands,initialHands:hands,discardsLeft:discards,initialDiscards:discards,
    discardSpent:0,discardGained:0,doubleDiscardBeforeFirstPlay:boss?.definitionId==='B01',discardsUsed:0,skipResult,playIndex:0,previousHandType:null,previousHandScore:null,
    handLimit,initialHandLimit:handLimit,boss,initialJokerIds,sealedJokerIds:[],challengeDisabledJokerId:state.chapterDisabledJokerId,rescueUsed:false,clearId:null,goldEarned:0,disabledIds:[],wagerSelected:false,wagerUsed:false,
    maxPlayedCount:0,ordinaryStraightSeen:false,ordinaryFlushSeen:false,quadRefundUsed:false,jokerSold:state.shop?.soldJoker??false};
}
/** Records the actual post-hand survivor; the trace keeps the distinct start-of-hand seal list. */
function sealBossJoker(state:R2RunState):void {
  if(state.stage?.boss?.definitionId!=='B15')return;
  const target=state.jokers.find(joker=>!state.stage!.sealedJokerIds.includes(joker.instanceId));if(!target)return;
  const trace=state.lastTrace!;if(trace.events.length+1>SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  const resourceBefore=state.stage.sealedJokerIds.length;state.stage.sealedJokerIds.push(target.instanceId);
  const eventId=`${trace.rootId}/event/${trace.events.length}`;
  const event:ScoreEvent=Object.freeze({eventId,rootId:trace.rootId,rootEventId:eventId,phase:'afterHand',sourceType:'rule',sourceDefinitionId:'B15',sourceInstanceId:state.runId,
    operation:'seal-joker',value:Object.freeze({n:'1',d:'1'}),before:trace.accumulator,after:trace.accumulator,reasonKey:'B15.seal-joker',visibleCondition:Object.freeze({kind:'always'}),retriggerDepth:0,
    targetJokerInstanceId:target.instanceId,resourceBefore,resourceAfter:state.stage.sealedJokerIds.length});
  const scoreEvents=[...trace.events,event];Object.freeze(scoreEvents);
  state.lastTrace=Object.freeze({...trace,events:scoreEvents});
}
export const r2DiscardCost=(state:Pick<R2RunState,'stage'|'boss'>):number=>state.stage?.doubleDiscardBeforeFirstPlay&&state.stage.playIndex===0?2:1;
function transactionMatches(state:R2RunState,condition:Condition,discarded:readonly PlayingCard[],coldOpeningDiscard=false):boolean {
 const stage=state.stage;
 return r2TransactionConditionMatches(condition,{openingDiscard:isR2RouteGrowth(state)&&!isR2BalatroMath(state)&&!!stage&&stage.playIndex===0&&stage.discardsUsed===1&&stage.openingDiscard!==null,coldOpeningDiscard,gold:state.gold,handsAfter:stage?.handsLeft,playIndex:stage?.playIndex,discardsUsed:stage?.discardsUsed,handType:stage?.previousHandType??null,heldCount:state.lastTrace?.sets.heldIds.length,discarded,hasStage:!!stage,maxPlayedCount:stage?.maxPlayedCount??0,ordinaryStraightSeen:stage?.ordinaryStraightSeen??false,ordinaryFlushSeen:stage?.ordinaryFlushSeen??false,jokerSold:stage?.jokerSold??false,traceType:state.lastTrace?.handType??null,heat:stage?.heat??'0',target:stage?.targetHeat??'0'});
}

function economicHooks(state:R2RunState,phase:TransactionHookPhase,events:DomainEvent[],sources=state.jokers,discarded:readonly PlayingCard[]=[],context:{coldOpeningDiscard?:boolean;goldBeforeRewards?:number}={}):void {
  const R2_JOKERS=r2JokerDefinitionsFor(state);
  for(const j of sources)for(const hook of R2_JOKERS.find(d=>d.id===j.definitionId)!.hooks){
    if(hook.phase!==phase||!transactionMatches(state,hook.condition,discarded,context.coldOpeningDiscard))continue;
    type Source=Extract<DomainEvent,{type:'joker-transaction'}>;
    const emit=(operation:string,amount:string,details:Partial<Pick<Source,'resourceBefore'|'resourceAfter'|'growthBefore'|'growthAfter'|'rewardDefinitionId'>>={})=>events.push({type:'joker-transaction',phase,definitionId:j.definitionId,instanceId:j.instanceId,operation,amount,visibleCondition:structuredClone(hook.condition),...details});
    const grantGold=(amount:number,rewardDefinitionId?:string):void=>{
      const resourceBefore=state.gold;state.gold+=amount;if(phase==='onStageClear')state.stage!.goldEarned+=amount;
      emit('add-gold',String(amount),{resourceBefore,resourceAfter:state.gold,...(rewardDefinitionId?{rewardDefinitionId}:{})});
    };
    const grantTool=(definitionId:string,fallbackGold:number):void=>{
      if(!r2ToolSupported(definitionId))throw Error('unavailable-reward-tool');
      if(state.consumables.length>=r2ConsumableCapacity(state)){grantGold(fallbackGold,definitionId);return;}
      const resourceBefore=state.consumables.length;
      state.consumables.push({instanceId:`${state.stage!.clearId}/joker-reward/${j.instanceId}/${definitionId}`,definitionId});
      emit('reward-consumable','1',{resourceBefore,resourceAfter:state.consumables.length,rewardDefinitionId:definitionId});
    };
    for(const op of hook.operations){let amount='0',resourceBefore:number|undefined,resourceAfter:number|undefined;
      if(op.kind==='arm-rescue'){
        if(j.counters?.rescueArmed)continue;j.counters={rescueArmed:true};emit('arm-rescue','1',{resourceBefore:0,resourceAfter:1});continue;
      }
      else if(op.kind==='add-gold-per-held'||op.kind==='add-gold-per-capital'){
        const held=state.lastTrace!.sets.heldIds.length;
        if(op.kind==='add-gold-per-capital'&&context.goldBeforeRewards===undefined)throw Error('missing-clear-capital');
        const amount=op.kind==='add-gold-per-held'?(held>=op.minimum?Math.min(held,op.cap):0):Math.min(Math.floor(context.goldBeforeRewards!/op.divisor),op.cap);
        if(amount){const before=state.gold;state.gold+=amount;state.stage!.goldEarned+=amount;events.push({type:'joker-transaction',phase,definitionId:j.definitionId,instanceId:j.instanceId,operation:op.kind,amount:String(amount),visibleCondition:structuredClone(hook.condition),resourceBefore:before,resourceAfter:state.gold,...(op.kind==='add-gold-per-capital'?{goldBeforeRewards:context.goldBeforeRewards!}:{})});}continue;
      }
      else if(op.kind==='add-gold'){grantGold(op.amount);continue;}
      else if(op.kind==='add-gold-limited'){
        const count=j.counters?.singleDiscards??0;if(count>=op.limit)continue;
        j.counters={...j.counters,singleDiscards:count+1};resourceBefore=state.gold;state.gold+=op.amount;resourceAfter=state.gold;amount=String(op.amount);
      }
      else if(op.kind==='refund-discard'){resourceBefore=state.stage!.discardsLeft;state.stage!.discardsLeft=Math.min(state.stage!.initialDiscards,resourceBefore+op.amount);resourceAfter=state.stage!.discardsLeft;state.stage!.discardGained+=resourceAfter-resourceBefore;amount=String(resourceAfter-resourceBefore);}
      else if(op.kind==='add-growth'){const before=Rational.fromJSON(j.growth[op.key]??{n:'0',d:'1'}),raw=before.add(Rational.fromJSON(op.value)),cap=Rational.fromJSON(op.cap),next=raw.compare(cap)>0?cap:raw;j.growth[op.key]=next.toJSON();const delta=next.add(before.multiply(new Rational(-1n))).toJSON();if(phase==='onReroll'&&delta.n==='0')continue;amount=`${delta.n}/${delta.d}`;}
      else if(op.kind==='reward-consumable-pool'){
        const rng=SeededRng.restore(state.rng.reward),definitionId=op.definitionIds[rng.integer(0,op.definitionIds.length-1)];
        state.rng.reward=rng.snapshot();grantTool(definitionId,op.fallbackGold);continue;
      }
      else if(op.kind==='reward-consumable-every-clears'){
        const resourceBefore=j.counters?.stageClears;if(resourceBefore!==0&&resourceBefore!==1)throw Error('missing-clear-cycle');
        const resourceAfter=resourceBefore===0?1:0;j.counters={...j.counters,stageClears:resourceAfter};
        emit('increment-clear-cycle','1',{resourceBefore,resourceAfter});
        if(resourceAfter===0)grantTool(op.definitionId,op.fallbackGold);continue;
      }
      else if(op.kind==='add-coefficient'||op.kind==='reset-coefficient'){
        if(!Object.hasOwn(j.growth,op.key))throw Error('missing-joker-coefficient');
        const before=Rational.fromJSON(j.growth[op.key]);let next: Rational;
        if(op.kind==='reset-coefficient')next=Rational.fromJSON(op.initial);
        else {const raw=before.add(Rational.fromJSON(op.value)),cap=Rational.fromJSON(op.cap);next=raw.compare(cap)>0?cap:raw;}
        const delta=next.add(before.multiply(new Rational(-1n))).toJSON();if(delta.n==='0')continue;
        const growthBefore=before.toJSON(),growthAfter=next.toJSON();j.growth[op.key]=growthAfter;
        emit(op.kind,`${delta.n}/${delta.d}`,{growthBefore,growthAfter});continue;
      }
      else throw Error('invalid-economic-operation');
      emit(op.kind,amount,resourceBefore===undefined?{}:{resourceBefore,resourceAfter:resourceAfter!});
    }
  }
}
function clearStageEffects(state:R2RunState):void {
  if(usesTouyeWager(state)&&state.stage?.touyeWager?.resolution==='pending')state.stage.touyeWager.resolution='abandoned';
  if(usesAzaoCharge(state)&&state.stage)state.stage.azaoCharge=emptyAzaoCharge();
  if(hasR2ComboGrowthContract(state))for(const joker of state.jokers)if(joker.definitionId==='f10')joker.counters={rescueArmed:false};
  for(const joker of state.jokers)if(joker.definitionId==='c05')joker.growth.pendingHeat={n:'0',d:'1'};
}
export function makeR2Shop(state:R2RunState,reset:boolean,paidRefresh=false):void {
  const rng=reset?new SeededRng(`${state.seed}/r2/shop/${state.stageIndex}`):SeededRng.restore(state.rng.shop);
  const count=reset?0:state.shop!.rerollCount+1;
  const initial=reset&&state.stageIndex===0;
  const pool=r2Pool(state.jokers.map(j=>j.definitionId),state.safetyNetUsed?['f07']:[],state);
  const slots=R2_ECONOMY.shelfSlots+itemAmount(state,'joker-offer-count'),prefix=`${state.runId}/shop/${state.stageIndex}/${count}`;
  const offers=paidRefresh&&usesPaidRestock(state)?paidRestockOffers(state,rng,pool,slots,prefix)
    :shelfOffers(rng,drawR2Shelf(rng,pool,initial?state.gold:undefined,slots),prefix,state);
  if(initial&&offers.length&&!offers.some(offer=>offer.price<=state.gold&&offer.edition==='none')){
    const ordinary=offers.find(offer=>r2Price(offer.definitionId,undefined,state)<=state.gold);if(ordinary){ordinary.edition='none';ordinary.price=r2Price(ordinary.definitionId,undefined,state);}
  }
  if(initial&&isR2RouteStarter(state)&&state.openingRoute&&r2ShelfPrice(R2_ROUTE_STARTERS[state.openingRoute],undefined,state,0,0)<=state.gold){
    const definitionId=R2_ROUTE_STARTERS[state.openingRoute],existing=offers.find(o=>o.definitionId===definitionId),offer=existing??offers.at(-1);
    if(offer){offer.definitionId=definitionId;offer.edition='none';offer.price=r2ShelfPrice(definitionId,undefined,state,0,0);}
  }
  const toolId=drawR2Tool(rng,r2ToolAcquisitionPool(state));
  const toolOffers=toolId?[{offerId:`${prefix}/tool/0`,definitionId:toolId,price:r2ToolPrice(toolId,state),consumed:false}]:[];
  const itemOffers=reset?drawR2Items(rng,state.longTermItems,1+itemAmount(state,'item-offer-count')).map((id,slot)=>({offerId:`${prefix}/item/${slot}`,definitionId:id,price:r2ItemPrice(id),consumed:false})):state.shop!.itemOffers;
  if(isR2ToolSupply(state)){const basicId=drawR2BasicTool(rng,r2ToolAcquisitionPool(state),toolId);if(!isR2BasicChoice(state)&&basicId)toolOffers.push({offerId:`${prefix}/tool/1`,definitionId:basicId,price:r2ToolPrice(basicId,state),consumed:false});}
  const freeRerolls=reset?(state.programRerollCoupon?1:0):state.shop!.freeRerolls;
  if(reset)state.programRerollCoupon=false;
  const basicChoice=isR2BasicChoice(state)?reset?{shopSeq:state.commandSeq+1,purchase:null}:state.shop!.basicChoice:undefined;
  state.shop={visitIndex:state.stageIndex,rerollCount:count,purchases:reset?0:state.shop!.purchases,soldJoker:reset?false:state.shop!.soldJoker,freeRerolls,offers,toolOffers,itemOffers,...(isR2BasicChoice(state)?{basicChoice}:{})};
  state.rng.shop=rng.snapshot();
}
function noCards(state:R2RunState,events:DomainEvent[]):void {
  if(!state.handOrder.length&&!state.drawPile.length){clearStageEffects(state);state.phase='run-lost';state.outcome={reason:'no-legal-cards',stageIndex:state.stageIndex};events.push({type:'stage-ended',cleared:false,stage:structuredClone(state.stage!)});}
}
function rescueHand(state:R2RunState,events:DomainEvent[]):boolean {
  if(state.stage!.handsLeft!==0||state.safetyNetUsed)return false;
  const joker=state.jokers.find(j=>R2_JOKERS.find(d=>d.id===j.definitionId)!.hooks.some(h=>h.phase==='beforeFailure'&&h.condition.kind==='exhausted-hands'&&h.operations.some(o=>o.kind==='rescue-hand')));
  if(!joker)return false;
  refill(state);refreshDisabled(state);
  // Disabled cards can still be legally played for their hand's base score.
  if(!state.handOrder.length)return false;
  const trace=state.lastTrace!;
  if(trace.events.length+2>SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  state.stage!.handsLeft=1;state.stage!.rescueUsed=true;state.safetyNetUsed=true;state.jokers=state.jokers.filter(j=>j.instanceId!==joker.instanceId);
  const condition=Object.freeze({kind:'exhausted-hands' as const}),source={sourceType:'joker' as const,sourceDefinitionId:joker.definitionId,sourceInstanceId:joker.instanceId},eventId=`${trace.rootId}/event/${trace.events.length}`;
  const rescue=Object.freeze({eventId,rootId:trace.rootId,rootEventId:eventId,phase:'beforeFailure' as const,...source,operation:'rescue-hand',value:Object.freeze({n:'1',d:'1'}),before:trace.accumulator,after:trace.accumulator,reasonKey:`${joker.definitionId}.rescue-hand`,visibleCondition:condition,retriggerDepth:0,resourceBefore:0,resourceAfter:1});
  const destroy=Object.freeze({...rescue,eventId:`${trace.rootId}/event/${trace.events.length+1}`,operation:'destroy-joker',value:Object.freeze({n:'0',d:'1'}),reasonKey:`${joker.definitionId}.destroy-joker`,resourceBefore:1,resourceAfter:1});
  const rescuedTrace={...trace,events:[...trace.events,rescue,destroy],jokers:trace.jokers.filter(j=>j.instanceId!==joker.instanceId),destroyedJokerIds:[...trace.destroyedJokerIds,joker.instanceId]};
  Object.freeze(rescuedTrace.events);Object.freeze(rescuedTrace.jokers);Object.freeze(rescuedTrace.destroyedJokerIds);state.lastTrace=Object.freeze(rescuedTrace);
  events.push({type:'joker-transaction',phase:'beforeFailure',definitionId:joker.definitionId,instanceId:joker.instanceId,operation:'rescue-hand',amount:'1',resourceBefore:0,resourceAfter:1},{type:'joker-transaction',phase:'beforeFailure',definitionId:joker.definitionId,instanceId:joker.instanceId,operation:'destroy-joker',amount:'0'});
  return true;
}
function refundHand(state:R2RunState,events:DomainEvent[]):void {
  if(state.stage!.quadRefundUsed)return;
  for(const joker of state.jokers)for(const hook of R2_JOKERS.find(definition=>definition.id===joker.definitionId)!.hooks){
    if(hook.phase!=='afterHand')continue;
    const op=hook.operations.find(operation=>operation.kind==='refund-hand-limited');
    if(!op||op.kind!=='refund-hand-limited'||!transactionMatches(state,hook.condition,[]))continue;
    const resourceBefore=state.stage!.handsLeft;state.stage!.handsLeft+=op.amount;state.stage!.quadRefundUsed=true;
    events.push({type:'joker-transaction',phase:'afterHand',definitionId:joker.definitionId,instanceId:joker.instanceId,operation:'refund-hand',amount:String(op.amount),resourceBefore,resourceAfter:state.stage!.handsLeft,visibleCondition:structuredClone(hook.condition)});
    persistJokerSources(state,events,'afterHand');return;
  }
}
function persistJokerSources(state:R2RunState,events:readonly DomainEvent[],phase:'afterHand'|'onStageClear'):void {
  const sources=events.filter((event):event is Extract<DomainEvent,{type:'joker-transaction'}>=>event.type==='joker-transaction'&&event.phase===phase);
  if(!sources.length)return;
  const trace=state.lastTrace!;
  if(trace.events.length+sources.length>SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  const rewards=sources.map((source,index)=>{
    if(!source.visibleCondition)throw Error('missing-transaction-source');
    const visibleCondition=structuredClone(source.visibleCondition);if(visibleCondition.kind==='hand-type-in'||visibleCondition.kind==='hand-type-unfinished'||visibleCondition.kind==='stage-hand-types-all')Object.freeze(visibleCondition.values);Object.freeze(visibleCondition);
    const eventId=`${trace.rootId}/event/${trace.events.length+index}`;
    let value:import('./rational').Fraction;
    if(source.operation==='add-coefficient'){
      if(!source.growthBefore||!source.growthAfter)throw Error('missing-coefficient-source');
      value=Rational.fromJSON(source.growthAfter).add(Rational.fromJSON(source.growthBefore).multiply(new Rational(-1n))).toJSON();
    }else {const [n,d='1']=source.amount.split('/');value=Rational.fromJSON({n,d}).toJSON();}
    const growth=source.growthBefore&&source.growthAfter?{growthBefore:Object.freeze({...source.growthBefore}),growthAfter:Object.freeze({...source.growthAfter})}:{};
    return Object.freeze({eventId,rootId:trace.rootId,rootEventId:eventId,phase,sourceType:'joker' as const,sourceDefinitionId:source.definitionId,sourceInstanceId:source.instanceId,operation:source.operation,value:Object.freeze(value),before:trace.accumulator,after:trace.accumulator,reasonKey:`${source.definitionId}.${source.operation}`,visibleCondition,retriggerDepth:0,
      ...(source.resourceBefore===undefined?{}:{resourceBefore:source.resourceBefore,resourceAfter:source.resourceAfter!}),...(source.goldBeforeRewards===undefined?{}:{goldBeforeRewards:source.goldBeforeRewards}),...growth,...(source.rewardDefinitionId?{rewardDefinitionId:source.rewardDefinitionId}:{})});
  });
  const jokers=structuredClone(state.jokers);
  for(const joker of jokers){for(const value of Object.values(joker.growth))Object.freeze(value);Object.freeze(joker.growth);if(joker.counters)Object.freeze(joker.counters);Object.freeze(joker);}Object.freeze(jokers);
  const rewardedTrace={...trace,events:[...trace.events,...rewards],jokers};Object.freeze(rewardedTrace.events);state.lastTrace=Object.freeze(rewardedTrace);
}
function grantHeldGoldPaper(state:R2RunState):void {
  const trace=state.lastTrace!,stage=state.stage!;
  const effect=R2_ENHANCEMENTS.find(entry=>entry.id==='gold-paper')!.effects.find(effect=>effect.kind==='add-gold');
  if(!effect||effect.kind!=='add-gold')throw Error('invalid-gold-paper-contract');
  const sources=trace.cards.filter(card=>trace.sets.heldIds.includes(card.id)&&!stage.disabledIds.includes(card.id)&&card.enhancement==='gold-paper').slice(0,Math.floor(effect.capPerStage/effect.amount));
  if(trace.events.length+sources.length>SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  const grants:ScoreEvent[]=sources.map((card,index)=>{
    const resourceBefore=state.gold;state.gold+=effect.amount;stage.goldEarned+=effect.amount;
    const eventId=`${trace.rootId}/event/${trace.events.length+index}`;
    return Object.freeze({eventId,rootId:trace.rootId,rootEventId:eventId,phase:'onStageClear' as const,sourceType:'card' as const,
      sourceDefinitionId:card.id,sourceInstanceId:card.id,targetCardId:card.id,operation:'add-gold',value:Object.freeze({n:String(effect.amount),d:'1'}),
      before:trace.accumulator,after:trace.accumulator,reasonKey:'enhancement.gold-paper.add-gold',visibleCondition:Object.freeze({kind:'always' as const}),
      retriggerDepth:0,resourceBefore,resourceAfter:state.gold});
  });
  if(grants.length){const rewardedTrace={...trace,events:[...trace.events,...grants]};Object.freeze(rewardedTrace.events);state.lastTrace=Object.freeze(rewardedTrace);}
}

function clearResourceSource(state:R2RunState,definitionId:string,operation:'add-gold'|'upgrade-hand'|'reward-consumable'|'reward-free-reroll'|'program-reward-skipped',amount:number,before:number,after:number,jokerId?:string,targetHandType?:R2HandType,rewardDefinitionId?:string,programGoldBeforeReward?:number,goldBeforeRewards?:number):void {
  const trace=state.lastTrace!;
  if(trace.events.length>=SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  const eventId=`${trace.rootId}/event/${trace.events.length}`;
  const event:ScoreEvent=Object.freeze({eventId,rootId:trace.rootId,rootEventId:eventId,phase:'onStageClear',sourceType:definitionId==='xiemu'?'character':jokerId?'joker':'rule',sourceDefinitionId:definitionId,sourceInstanceId:definitionId==='xiemu'?`${state.runId}/character`:jokerId??state.runId,operation,value:Object.freeze({n:String(amount),d:'1'}),before:trace.accumulator,after:trace.accumulator,reasonKey:`${definitionId}.${operation}`,visibleCondition:Object.freeze({kind:'always'}),retriggerDepth:0,resourceBefore:before,resourceAfter:after,...(targetHandType?{targetHandType}:{}),...(rewardDefinitionId?{rewardDefinitionId}:{}),...(programGoldBeforeReward===undefined?{}:{programGoldBeforeReward}),...(goldBeforeRewards===undefined?{}:{goldBeforeRewards})});
  const events=[...trace.events,event];Object.freeze(events);state.lastTrace=Object.freeze({...trace,events});
}
function clearGoldSource(state:R2RunState,definitionId:string,amount:number,jokerId?:string,rewardDefinitionId?:string):void {
  if(!amount)return;
  const before=state.gold;state.gold+=amount;state.stage!.goldEarned+=amount;
  clearResourceSource(state,definitionId,'add-gold',amount,before,state.gold,jokerId,undefined,rewardDefinitionId);
}
function grantClearItems(state:R2RunState):void {
  if(state.stageIndex%3!==2){
    const opener=R2_LONG_TERM_ITEMS.find(item=>item.id==='U12')!.operation;
    if(!state.normalClearClaimed&&state.longTermItems.includes('U12')&&opener.kind==='first-normal-clear-per-chapter')clearGoldSource(state,'U12',opener.gold);
    state.normalClearClaimed=true;return;
  }
  if(state.longTermItems.includes('U09')){
    const max=Math.max(0,...Object.values(state.chapterHandUsage).map(count=>count!));
    const type=R2_HAND_TYPES.find(type=>max>0&&state.chapterHandUsage[type]===max);
    if(type&&state.handLevels[type]!<R2_TOOL_CATALOG.limits.handLevelMaximum){
      const before=state.handLevels[type]!;state.handLevels[type]=before+1;clearResourceSource(state,'U09','upgrade-hand',1,before,before+1,undefined,type);
    }
  }
  if(!state.supplyRewardClaimed){
    const source=R2_TOOLS.find(tool=>tool.id==='T16')!.rewardSources.find(source=>source.source==='first-boss-clear')!;
    state.supplyRewardClaimed=true;
    if(state.consumables.length<r2ConsumableCapacity(state)){
      const before=state.consumables.length;state.consumables.push({instanceId:`${state.runId}/first-boss/supply`,definitionId:'T16'});
      clearResourceSource(state,'T16','reward-consumable',1,before,state.consumables.length,undefined,undefined,'T16');
    }else clearGoldSource(state,'T16',source.overflowGold,undefined,'T16');
  }
}

function grantProgramReward(state:R2RunState,goldBeforeRewards:number):void {
  const program=state.program;
  if(state.stageIndex%3!==2||!program||!r2ProgramQualified(program,state.chapterHandUsage,goldBeforeRewards))return;
  const definition=R2_MODE_CATALOG.programs.find(row=>row.id===program.selectedId)!;
  program.claimed=true;
  switch(definition.reward.kind){
    case 'gold':{
      const amount=r2ProgramGoldAmount(state,definition.reward.amount),before=state.gold;state.gold+=amount;state.stage!.goldEarned+=amount;
      clearResourceSource(state,definition.id,'add-gold',amount,before,state.gold,undefined,undefined,undefined,goldBeforeRewards);break;
    }
    case 'used-hand-upgrade':{
      const candidates=r2ProgramUpgradeCandidates(state.chapterHandUsage,state.handLevels);
      if(!candidates.length){clearResourceSource(state,definition.id,'program-reward-skipped',0,0,0,undefined,undefined,undefined,goldBeforeRewards);break;}
      const rng=SeededRng.restore(state.rng.program),type=candidates[rng.integer(0,candidates.length-1)],before=state.handLevels[type]??1;
      state.rng.program=rng.snapshot();state.handLevels[type]=before+definition.reward.levels;
      clearResourceSource(state,definition.id,'upgrade-hand',1,before,state.handLevels[type]!,undefined,type,undefined,goldBeforeRewards);break;
    }
    case 'next-shop-free-reroll':
      state.programRerollCoupon=true;clearResourceSource(state,definition.id,'reward-free-reroll',1,0,1,undefined,undefined,undefined,goldBeforeRewards);break;
  }
}

function settleRouteClear(state:R2RunState):void {
  const trace=state.lastTrace!,history=state.routeGrowth!,stage=state.stage!,before=r2RouteSnapshot(history),eligible=stage.routeGrowth!.eligible;
  if(!routeCardsMatchDeck(state)||!routeRulesMatchTrace(state))throw Error('invalid-route-main-facts');
  if(trace.events.length+1+eligible.length>SCORE_LIMITS.eventCount)throw new ScoreFault('event-limit',trace.events);
  settleR2RouteGrowth(history,stage.index,stage.routeGrowth!);
  const additions:ScoreEvent[]=[];
  const emit=(operation:'route-clear'|'route-clear-family',resourceBefore:number,resourceAfter:number,routeFamily?:typeof R2_ROUTE_FAMILIES[number])=>{
    const eventId=`${trace.rootId}/event/${trace.events.length+additions.length}`;
    additions.push({eventId,rootId:trace.rootId,rootEventId:eventId,phase:'onStageClear',sourceType:'rule',sourceDefinitionId:'route-growth',sourceInstanceId:state.runId,operation,value:{n:'1',d:'1'},before:structuredClone(trace.accumulator),after:structuredClone(trace.accumulator),visibleCondition:{kind:'always'},retriggerDepth:0,reasonKey:routeFamily?`route-growth.${routeFamily}.clear`:'route-growth.clear',resourceBefore,resourceAfter,...(routeFamily?{routeFamily}:{})});
  };
  emit('route-clear',before.clears,history.clears);
  for(const f of eligible)emit('route-clear-family',before[f],history[f],f);
  state.lastTrace=Object.freeze({...trace,events:Object.freeze([...trace.events,...additions]) as unknown as ScoreEvent[]});
}

/** r2 transactions; the caller appends the receipt and publishes only complete states. */
export function transactR2(input:R2RunState|null,command:Command):Transaction {
  const fail=(code:string):Transaction=>({ok:false,code});
  const action=command.action, events:DomainEvent[]=[];
  let state:R2RunState;
  if(action.type==='StartRun') {
    if(input)return fail('wrong-phase');
    if(action.rulesVersion!=='r2'||typeof action.seed!=='string'||!action.seed||!CHARACTER_IDS.includes(action.characterId))return fail('invalid-start');
    const selection=resolveR2ModeConfig(action.modeConfig===undefined?{mode:'standard'}:action.modeConfig);
    if(!selection.ok)return fail(selection.code);
    const config=selection.config;
    if(action.r2Profile!==undefined&&(action.r2Profile!=='group-upgrade-v1'&&action.r2Profile!=='combo-growth-v1'&&(action.r2Profile!=='amo-assist-v1'||action.characterId!=='amo')))return fail('invalid-r2-profile');
    const identity=action.r2Identity;
    if(identity!==undefined&&(!identity||typeof identity!=='object'||Object.getPrototypeOf(identity)!==Object.prototype||Object.keys(identity).sort().join(',')!=='contentHash,contentVersion'||action.r2Profile!==undefined||!r2RulesetFor(identity)))return fail('invalid-r2-identity');
    const profile=r2RulesetFor(identity??(action.r2Profile==='group-upgrade-v1'?{contentVersion:R2_GROUP_UPGRADE_VERSION,contentHash:R2_GROUP_UPGRADE_HASH}:action.r2Profile==='combo-growth-v1'?{contentVersion:R2_COMBO_GROWTH_VERSION,contentHash:R2_COMBO_GROWTH_HASH}:action.r2Profile==='amo-assist-v1'?{contentVersion:R2_ASSIST_VERSION,contentHash:R2_ASSIST_HASH}:{contentVersion:R2_CONTENT_VERSION,contentHash:R2_CONTENT_HASH}))!;
    if(isR2RouteStarter(profile)?!action.openingRoute||!Object.hasOwn(R2_ROUTE_STARTERS,action.openingRoute):Object.hasOwn(action,'openingRoute'))return fail('invalid-opening-route');
    if(!isR2BoundedClear(profile)&&isR2TouyeNewCore(profile)&&(isR2ActiveMultTiming(profile)?!(R2_ACTIVE_MULT_CHARACTERS as readonly string[]).includes(action.characterId):action.characterId!=='touye'))return fail('invalid-r2-profile');
    if(isR2ErxiangGroup(profile)&&action.characterId!=='erxiang'||isR2TouyeScaling(profile)&&action.characterId!=='touye'||isR2LaohuanFind(profile)&&action.characterId!=='laohuan'||isR2AmoExile(profile)&&action.characterId!=='amo'||isR2XiemuBalance(profile)&&action.characterId!=='xiemu')return fail('invalid-r2-profile');
    const assisted=['assist-v1','exile-v1'].includes(profile.amoScoreTiming)&&action.characterId==='amo';
    if(profile.contentVersion===R2_ASSIST_VERSION&&action.characterId!=='amo')return fail('invalid-r2-profile');
    if(!r2ModeSeedAllowed(config,action.seed)||config.mode==='tutorial'&&action.characterId!=='erxiang')return fail('invalid-mode-seed-or-character');
    const cards=createDeck().filter(card=>config.startingRanks.includes(card.rank));
    state={...(isR2RouteGrowth(profile)?{routeGrowth:freshR2RouteHistory()}:{}),schemaVersion:2,rulesVersion:'r2',contentVersion:profile.contentVersion,contentHash:profile.contentHash,runId:command.runId,seed:action.seed,commandSeq:0,difficulty:config.difficulty,characterId:action.characterId,
      ...(isR2RouteStarter(profile)?{openingRoute:action.openingRoute,openingShow:freshOpeningShow(),routeStarter:{instanceId:null,rootId:null,eventId:null}}:{}),
      mode:config.mode,challengeId:config.challengeId,programsEnabled:config.programsEnabled,programRerollCoupon:false,chapterDisabledJokerId:null,
      ...(usesLaohuanRefill({characterId:action.characterId,...profile})?{pendingRefill:null}:{}),chapter:config.startingChapter,stageIndex:config.startingStageIndex,phase:'shop',deckInstances:cards,drawPile:cards.map(c=>c.id),handOrder:[],playedPile:[],discardPile:[],destroyedIds:[],stage:null,totalHeat:'0',gold:r2InitialGold(config,profile),jokers:config.startingJokers.map((joker,index)=>r2CreateJoker(joker.definitionId,`${command.runId}/initial/${index}`,joker.paidPrice,joker.edition,profile)),consumables:[],longTermItems:[],program:null,boss:{definitionId:'B01',disabledSuit:null},seenBossIds:[],chapterSkipConsumable:'T01',purchaseCoupons:0,safetyNetUsed:false,shop:null,
      spectralModifiers:{handsPenalty:0,handPenalty:0,cleanSlateBonus:0},supplyRewardClaimed:false,chapterHandUsage:{},normalClearClaimed:false,tourMode:'normal',normalCompletion:null,
      rng:{deck:new SeededRng(`${action.seed}/r2/deck/0`).snapshot(),rule:new SeededRng(`${action.seed}/r2/rule/0`).snapshot(),shop:new SeededRng(`${action.seed}/r2/shop/0`).snapshot(),reward:new SeededRng(`${action.seed}/r2/reward/0`).snapshot(),program:new SeededRng(`${action.seed}/r2/program/0`).snapshot(),challenge:new SeededRng(`${action.seed}/r2/challenge/0`).snapshot()},
      receipts:[],lastTrace:null,handLevels:config.characterAbilityEnabled&&!assisted?structuredClone(R2_STARTING_HAND_LEVELS[action.characterId]??{}):{},outcome:null};
    if(usesPokerEncounter(state))state.pokerEncounter=freshPokerEncounter(state.seed);
    if(isR2RouteStarter(state)&&stableHash(command)!==stableHash(routeStarterStartCommand(state)))return fail('invalid-opening-initialization');
    if(config.startingChapter>1){const rule=SeededRng.restore(state.rng.rule);for(let chapter=1;chapter<config.startingChapter;chapter++)state.seenBossIds.push(drawR2Boss(rule,state.seenBossIds,chapter).definitionId);state.rng.rule=rule.snapshot();}
    makeChapter(state);makeR2Shop(state,true);
  } else {
    if(!input)return fail('run-not-started');
    state=structuredClone(input);
    if(usesTouyeNewCore(state)){try{assertR2Invariants(state);}catch{return fail('touye-invalid-core-facts');}}
    if(state.phase==='pending-refill'&&!['ChooseRefill','AbandonRun'].includes(action.type))return fail('refill-pending');
    if(state.longTermItems.some(id=>!r2ItemSupported(id))&&action.type!=='AbandonRun')return fail('long-term-not-enabled');
    if(usesTouyeWager(state)&&state.stage?.touyeWager?.resolution==='pending'&&!['PlayHand','ReorderHand','AbandonRun'].includes(action.type))return fail('touye-next-hand-locked');
    switch(action.type) {
      case 'LeaveShop':
        if(state.phase!=='shop')return fail('wrong-phase');pokerEncounterClose(state,command,events);if(state.shop)state.shop.freeRerolls=0;state.phase='stage-ready';break;
      case 'OpenShop':
        if(state.phase!=='stage-cleared')return fail('wrong-phase');
        if(!r2StageSpec(state.stageIndex,state.tourMode,state.difficulty,isR2BoundedClear(state),isR2CoreBuild(state),isR2TightBalance(state)))return fail('numeric-length-limit');
        state.phase='shop';if(state.stageIndex%3===0)makeChapter(state);makeR2Shop(state,true);pokerEncounterOpenShop(state);break;
      case 'ActivateDynamicEndless': {
        if(state.tourMode!=='endless'||state.mode!=='standard'||state.phase!=='shop'||state.dynamicEndless||action.stageIndex!==state.stageIndex)return fail('dynamic-endless-unavailable');
        const fromStage=(Math.floor(state.stageIndex/3)+1)*3;
        if(!r2StageSpec(fromStage,'endless',state.difficulty,isR2BoundedClear(state),isR2CoreBuild(state),isR2TightBalance(state)))return fail('numeric-length-limit');
        state.dynamicEndless={version:'dynamic-endless-v1',origin:'choice',activation:structuredClone(command),fromStage,status:'pending',anchor:null,bootstrap:null,previousNormal:null,hands:[],frontier:null,records:[]};break;
      }
      case 'ContinueEndless': {
        const completion=state.normalCompletion;
        if(state.mode!=='standard'||state.tourMode!=='normal'||state.phase!=='run-won'||state.stageIndex!==24||state.chapter!==8||state.stage?.index!==23||state.stage.clearId!==`${state.runId}/clear/23`||state.outcome?.reason!=='all-stages-cleared'||!completion||completion.clearId!==state.stage.clearId||completion.totalHeat!==state.totalHeat)return fail('not-normal-win');
        state.tourMode='endless';state.outcome=null;makeChapter(state);makeR2Shop(state,true);state.phase='shop';break;
      }
      case 'BuyBossSuitRescue': {
        const available=bossSuitRescueAvailability(state);if(!available.available)return fail('boss-rescue-unavailable');
        if(action.entryToken!==state.stage!.bossSuitRescue!.entry.token||action.purchasePlayIndex!==state.stage!.playIndex)return fail('boss-rescue-stale-proof');
        state.gold-=5;state.stage!.bossSuitRescue!.status='pending';state.stage!.bossSuitRescue!.purchase={commandId:command.commandId,seq:state.commandSeq+1,playIndex:state.stage!.playIndex};refreshDisabled(state);break;
      }
      case 'BuyPokerPolychrome': {const issue=buyPokerEncounter(state,command,events);if(issue)return fail(issue);break;}
      case 'SkipPokerEncounter': {
        const o=currentPokerOpportunity(state);if(!usesPokerEncounter(state)||state.phase!=='shop'||o?.status!=='offered'||o.id!==action.opportunityId||o.shopSeq!==action.shopSeq||state.shop?.basicChoice?.shopSeq!==action.shopSeq)return fail('poker-encounter-unavailable');
        pokerEncounterClose(state,command,events);break;
      }
      case 'BuyBasicTool': {
        if(!isR2BasicChoice(state))return fail('basic-choice-unavailable');
        if(state.phase!=='shop'||!state.shop)return fail('wrong-phase');
        if(!Number.isSafeInteger(action.shopSeq)||action.shopSeq!==state.shop.basicChoice?.shopSeq)return fail('stale-shop');
        if(state.shop.basicChoice.purchase)return fail('basic-choice-consumed');
        if(!r2BasicChoicePool(state).some(t=>t.id===action.definitionId))return fail('basic-choice-not-legal');
        if(state.consumables.length>=r2ConsumableCapacity(state))return fail('consumable-slots-full');
        const price=r2PurchasePrice(state,{definitionId:action.definitionId,offerId:'',price:r2BasicChoiceBasePrice(action.definitionId,state),consumed:false});
        if(state.gold<price)return fail('not-enough-gold');
        state.gold-=price;state.shop.purchases++;if(state.purchaseCoupons>0)state.purchaseCoupons--;
        state.consumables.push({instanceId:`${state.runId}/tool/${command.commandId}`,definitionId:action.definitionId});
        state.shop.basicChoice.purchase={definitionId:action.definitionId,commandId:command.commandId,paidPrice:price,seq:state.commandSeq+1};
        break;
      }
      case 'PracticeHand': {
        if(!isR2CoreBuild(state))return fail('practice-unavailable');
        if(state.phase!=='shop'||!state.shop)return fail('wrong-phase');
        if(action.shopSeq!==state.shop.basicChoice?.shopSeq)return fail('stale-shop');
        if(state.shop.basicChoice.purchase)return fail('basic-choice-consumed');
        if(!Object.hasOwn(state.handLevels,action.handType))return fail('undiscovered-hand-type');
        const level=state.handLevels[action.handType]!;
        if(level>=R2_TOOL_CATALOG.limits.handLevelMaximum)return fail('hand-level-cap');
        if(action.expectedLevel!==level)return fail('stale-practice-level');
        const quote=r2PracticeQuotes(state).find(q=>q.handType===action.handType);if(!quote)return fail('practice-unavailable');
        if(!quote.available)return fail('not-enough-gold');
        const goldBefore=state.gold,code=upgradeR2HandLevel(state,action.handType,1);if(code)return fail(code);
        state.gold-=quote.price;state.shop.purchases++;if(state.purchaseCoupons>0)state.purchaseCoupons--;
        state.shop.basicChoice.purchase={definitionId:'T01',handType:action.handType,levelBefore:level,commandId:command.commandId,paidPrice:quote.price,seq:state.commandSeq+1};
        events.push({type:'hand-practiced',handType:action.handType,levelBefore:level,levelAfter:level+1,paidPrice:quote.price,goldBefore,goldAfter:state.gold});
        break;
      }
      case 'BuyOffer': {
        if(state.phase!=='shop'||!state.shop)return fail('wrong-phase');
        const shelves=['offers','toolOffers','itemOffers'] as const;
        const matches=shelves.flatMap(shelf=>state.shop![shelf].filter(o=>o.offerId===action.offerId).map(offer=>({shelf,offer})));
        if(matches.length!==1)return fail(matches.length?'duplicate-offer':'unknown-offer');
        const {shelf,offer}=matches[0];
        if(offer.consumed)return fail('consumed-offer');
        if(shelf==='offers'){
          if(!R2_JOKERS.some(d=>d.id===offer.definitionId&&supportsR2Joker(d))||state.safetyNetUsed&&offer.definitionId==='f07')return fail('joker-unavailable');
          if(state.jokers.length>=r2JokerCapacity(state))return fail('slots-full');
          if(state.jokers.some(j=>j.definitionId===offer.definitionId))return fail('already-owned');
          if(offer.edition!==undefined&&!EDITIONS.includes(offer.edition)||offer.price!==r2ShelfPrice(offer.definitionId,offer.edition,state,state.shop.visitIndex,state.shop.rerollCount))return fail('invalid-offer');
        }else if(shelf==='toolOffers'){
          if(!r2ToolAllowed(state,offer.definitionId))return fail('tool-disabled-in-mode');
          if(offer.edition!==undefined||!r2ToolAcquisitionPool(state).some(t=>t.id===offer.definitionId)||offer.price!==r2ToolPrice(offer.definitionId,state))return fail('invalid-offer');
          if(state.consumables.length>=r2ConsumableCapacity(state))return fail('consumable-slots-full');
        }else{
          if(offer.edition!==undefined||!r2ItemSupported(offer.definitionId)||offer.price!==r2ItemPrice(offer.definitionId))return fail('invalid-offer');
          if(state.longTermItems.length>=R2_LIMITS.longTermSlots)return fail('long-term-slots-full');
          if(state.longTermItems.includes(offer.definitionId))return fail('already-owned');
        }
        const price=r2PurchasePrice(state,offer);if(state.gold<price)return fail('not-enough-gold');
        state.gold-=price;offer.consumed=true;state.shop.purchases++;if(state.purchaseCoupons>0)state.purchaseCoupons--;
        if(shelf==='offers'){
          economicHooks(state,'onBuyOffer',events,[...state.jokers]);
          state.jokers.push(r2CreateJoker(offer.definitionId,`${state.runId}/joker/${command.commandId}`,price,offer.edition,state));
          if(state.routeStarter&&state.routeStarter.instanceId===null&&state.stageIndex===0&&state.shop.rerollCount===0&&state.openingRoute&&offer.definitionId===R2_ROUTE_STARTERS[state.openingRoute])state.routeStarter.instanceId=state.jokers.at(-1)!.instanceId;
        }else if(shelf==='toolOffers')state.consumables.push({instanceId:`${state.runId}/tool/${command.commandId}`,definitionId:offer.definitionId});
        else state.longTermItems.push(offer.definitionId);
        break;
      }
      case 'SellJoker': {
        if(state.phase!=='shop')return fail('wrong-phase');
        const index=state.jokers.findIndex(j=>j.instanceId===action.instanceId);if(index<0)return fail('unknown-joker-instance');
        const remaining=state.jokers.filter((_,slot)=>slot!==index);
        if(state.consumables.length>r2ConsumableCapacity({...state,jokers:remaining}))return fail('over-capacity-after-sale');
        state.gold+=salePrice(state.jokers[index].paidPrice);state.jokers=remaining;state.shop!.soldJoker=true;economicHooks(state,'onSellJoker',events);break;
      }
      case 'RerollShop': {
        if(state.phase!=='shop'||!state.shop)return fail('wrong-phase');
        if(!r2RunModeConfig(state).reroll.allowed)return fail('reroll-disabled');
        if(!r2Pool(state.jokers.map(j=>j.definitionId),state.safetyNetUsed?['f07']:[],state).length)return fail('no-reroll-candidates');
        const cost=state.shop.freeRerolls?0:r2PaidRerollPrice(state);if(state.gold<cost)return fail('not-enough-gold');
        if(state.shop.freeRerolls)state.shop.freeRerolls--;
        state.gold-=cost;makeR2Shop(state,false,cost>0);if(cost>0)economicHooks(state,'onReroll',events);break;
      }
      case 'ChooseProgram':{
        if(!state.program)return fail('programs-disabled');
        if(!['shop','stage-ready'].includes(state.phase))return fail('program-choice-closed');
        const result=chooseR2Program(state.program,action.programId);if(!result.ok)return fail(result.code);
        state.program=result.program;break;
      }
      case 'AbandonProgram':{
        if(!state.program||['run-won','run-lost'].includes(state.phase))return fail('no-active-program');
        const result=abandonR2Program(state.program);if(!result.ok)return fail(result.code);
        state.program=result.program;break;
      }
      case 'EnterStage': {
        if(state.phase!=='stage-ready')return fail('wrong-phase');
        if(action.bossSuitRescueEntryToken!==undefined&&(!usesBossSuitRescue(state)||action.bossSuitRescueEntryToken!==bossSuitRescueEntryToken(state.deckInstances,state.destroyedIds)))return fail('boss-rescue-invalid-entry-proof');
        const chapter=Math.floor(state.stageIndex/3),definition=getR2Stage(state.stageIndex,state.tourMode,state.difficulty,state);
        if(!definition)return fail('unknown-stage');
        if(state.program)state.program=sealR2ProgramChoice(state.program);
        const rng=new SeededRng(`${state.seed}/r2/deck/${state.stageIndex}`);
        state.drawPile=rng.shuffle(state.deckInstances.filter(c=>!state.destroyedIds.includes(c.id))).map(c=>c.id);
        state.handOrder=[];state.playedPile=[];state.discardPile=[];
        state.rng.deck=rng.snapshot();
        state.stage=entryStage(state,command,definition.targetHeat);
        clearStageEffects(state);for(const joker of state.jokers){if(joker.definitionId==='a07')joker.counters={singleDiscards:0};if(hasR2ComboGrowthContract(state)&&joker.definitionId==='a06')joker.counters={alternationUsed:false};}refill(state);
        refreshDisabled(state);
        state.chapter=chapter+1;state.phase='await-input';state.shop=null;state.lastTrace=null;break;
      }
      case 'SetWager':
        if(usesTouyeWager(state))return fail('touye-use-discard-bet');
        if(state.phase!=='await-input'||!state.stage)return fail('wrong-phase');
        if(state.characterId!=='touye'||typeof action.enabled!=='boolean')return fail('invalid-wager');
        if(state.stage.boss?.definitionId==='B08')return fail('wager-disabled-by-boss');
        if(!r2RunModeConfig(state).characterAbilityEnabled)return fail('character-ability-disabled');
        if(state.stage.wagerUsed)return fail('wager-used');
        state.stage.wagerSelected=action.enabled;break;
      case 'ReorderHand':
        if(state.phase!=='await-input')return fail('wrong-phase');
        if(!Array.isArray(action.ids)||!permutation(action.ids,state.handOrder))return fail('invalid-order');
        state.handOrder=[...action.ids];break;
      case 'ReorderJokers':
        if(!['shop','await-input'].includes(state.phase))return fail('wrong-phase');
        if(!Array.isArray(action.ids)||!permutation(action.ids,state.jokers.map(j=>j.instanceId)))return fail('invalid-order');
        state.jokers=action.ids.map(id=>state.jokers.find(j=>j.instanceId===id)!);break;
      case 'DiscardHand': {
        if(state.phase!=='await-input'||!state.stage)return fail('wrong-phase');
        const ids=action.selectedIds;
        if(action.laohuanTrick!==undefined&&(!usesLaohuanRefill(state)||typeof action.laohuanTrick!=='boolean'))return fail('invalid-laohuan-trick');
        const trick=action.laohuanTrick===true||laohuanRefillRepeats(state)&&r2RunModeConfig(state).characterAbilityEnabled;
        if(trick&&!r2RunModeConfig(state).characterAbilityEnabled)return fail('laohuan-disabled');
        if(trick&&state.stage.laohuanTrickUsed&&!laohuanRefillRepeats(state))return fail('laohuan-already-used');
        if(!Array.isArray(ids)||!ids.length)return fail('empty-selection');
        if(ids.length>R2_LIMITS.maxSelected)return fail('too-many-cards');
        if(new Set(ids).size!==ids.length)return fail('duplicate-card');
        if(ids.some(id=>!state.handOrder.includes(id)))return fail('unknown-card');
        if(state.stage.discardsLeft<=0)return fail('no-discards-left');
        const bet=action.touyeBet;let commitment:TouyeCommit|undefined,refillProof:TouyeRefillProof|undefined;
        if(bet!==undefined){
          if(!usesTouyeWager(state)||!bet||typeof bet!=='object'||Object.keys(bet).sort().join(',')!=='snapshotToken,target'||!TOUYE_TARGETS.includes(bet.target))return fail('invalid-touye-bet');
          if(!r2RunModeConfig(state).characterAbilityEnabled||state.stage.boss?.definitionId==='B08')return fail('touye-disabled');
          if(state.stage.touyeWager!.resolution!=='unused')return fail('touye-already-used');
          if(state.stage.handsLeft<=0||!state.drawPile.length)return fail('touye-no-next-hand');
          const hand=state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),mods=readR2Modifiers(state.jokers,r2JokerDefinitionsFor(state)),rules={fourStraight:mods.fourStraight,fourFlush:mods.fourFlush};
          const snapshotToken=touyeSnapshotToken(hand,rules,state.stage.index,state.stage.playIndex+1,command.expectedSeq);
          if(bet.snapshotToken!==snapshotToken)return fail('touye-stale-snapshot');
          if(!usesTouyeNewCore(state)&&touyeReachableTypes(hand,rules).some(type=>touyeTargetReached(bet.target,type)))return fail('touye-target-already-reachable');
          commitment={...bet,stageIndex:state.stage.index,duePlayIndex:state.stage.playIndex+1,discardCommandId:command.commandId,expectedSeq:command.expectedSeq,handBefore:structuredClone(hand),rules,selectedIds:[...ids],...(usesTouyeNewCore(state)?{refill:{handLimit:state.stage.handLimit,handAfter:[],refilledIds:[]}}:{})};
          if(usesTouyeNewCore(state))refillProof={drawBefore:[...state.drawPile],drawAfter:[],discardBefore:[...state.discardPile],playedBefore:[...state.playedPile]};
        }
        const discardCost=r2DiscardCost(state);
        if(state.stage.discardsLeft<discardCost)return fail('not-enough-discards');
        if(state.stage.boss?.definitionId==='B07'){
          if(state.gold<1)return fail('not-enough-gold');
          const before=state.gold;state.gold--;
          events.push({type:'boss-transaction',definitionId:'B07',operation:'charge-discard',amount:'1',resourceBefore:String(before),resourceAfter:String(state.gold)});
        }
        const firstOpening=hasR2ComboGrowthContract(state)&&state.stage.playIndex===0&&state.stage.discardsUsed===0&&state.jokers.some(j=>j.definitionId==='f10');
        if(firstOpening)state.stage.openingDiscard=structuredClone({hand:state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),discardedIds:state.handOrder.filter(id=>ids.includes(id)),jokers:state.jokers});
        const coldOpeningDiscard=firstOpening&&r2ColdOpening(state.stage.openingDiscard);
        const findProof:LaohuanFindProof|null=trick&&usesLaohuanFind(state)?{source:structuredClone(command),handBefore:[...state.handOrder],drawBefore:[...state.drawPile],handLimit:state.stage.handLimit,stageIndex:state.stage.index,playIndex:state.stage.playIndex,candidateIds:[],choice:null,pending:false}:null;
        const ordered=state.handOrder.filter(id=>ids.includes(id));state.handOrder=state.handOrder.filter(id=>!ids.includes(id));
        state.discardPile.push(...ordered);state.stage.discardsLeft-=discardCost;state.stage.discardSpent+=discardCost;state.stage.discardsUsed++;economicHooks(state,'onDiscard',events,state.jokers,ordered.map(id=>state.deckInstances.find(c=>c.id===id)!),{coldOpeningDiscard});
        if(commitment)state.stage.touyeWager={commit:commitment,resolution:'pending',...(usesTouyeNewCore(state)?{corePlay:null,refillProof:refillProof!}:{})};
        if(usesLaohuanFind(state)){state.stage.laohuanFindBatch=[];state.stage.laohuanFindProof=findProof;}
        if(trick){const gap=state.stage.handLimit-state.handOrder.length;if(gap<=0)return fail('no-refill-gap');state.stage.laohuanTrickUsed=true;const candidateIds:string[]=[];while(candidateIds.length<gap+2&&state.drawPile.length)candidateIds.push(state.drawPile.pop()!);if(findProof){findProof.candidateIds=[...candidateIds];findProof.pending=candidateIds.length>gap;}if(candidateIds.length>gap){state.pendingRefill={discardCommandId:command.commandId,candidateIds,required:gap,gap};state.phase='pending-refill';}else {state.handOrder.push(...candidateIds);if(usesLaohuanFind(state))state.stage.laohuanFindBatch=[...candidateIds];}}else {const refilledIds=refill(state);if(commitment?.refill){commitment.refill.refilledIds=refilledIds;refillProof!.drawAfter=[...state.drawPile];commitment.refill.handAfter=[...state.handOrder];}}refreshDisabled(state);
        if(state.stage.boss?.definitionId==='B14'){
          const before=state.stage.targetHeat,amount=(BigInt(state.stage.initialTargetHeat)+19n)/20n;
          state.stage.targetHeat=(BigInt(before)+amount).toString();
          events.push({type:'boss-transaction',definitionId:'B14',operation:'increase-target',amount:amount.toString(),resourceBefore:before,resourceAfter:state.stage.targetHeat});
        }
        events.push({type:'cards-discarded',cardIds:ordered,discardsLeft:state.stage.discardsLeft});if(!state.pendingRefill)noCards(state,events);break;
      }
      case 'ChooseRefill': {
        const p=state.pendingRefill,ids=action.selectedIds;if(!usesLaohuanRefill(state)||state.phase!=='pending-refill'||!p)return fail('wrong-phase');
        if(!Array.isArray(ids)||ids.length!==p.required||new Set(ids).size!==ids.length||ids.some(id=>!p.candidateIds.includes(id)))return fail('invalid-refill-selection');
        state.handOrder.push(...p.candidateIds.filter(id=>ids.includes(id)));if(usesLaohuanFind(state)){state.stage!.laohuanFindBatch=p.candidateIds.filter(id=>ids.includes(id));state.stage!.laohuanFindProof!.choice=structuredClone(command);state.stage!.laohuanFindProof!.pending=false;}state.playedPile.push(...p.candidateIds.filter(id=>!ids.includes(id)));state.pendingRefill=null;state.phase='await-input';refreshDisabled(state);noCards(state,events);break;
      }
      case 'UseConsumable': {
        const code=applyR2Tool(state,command,events);if(code)return fail(code);break;
      }
      case 'DestroyConsumable': {
        if(!['shop','await-input'].includes(state.phase))return fail('wrong-phase');
        const index=state.consumables.findIndex(c=>c.instanceId===action.instanceId);if(index<0)return fail('unknown-consumable');
        state.consumables.splice(index,1);break;
      }
      case 'DestroyLongTermItem': {
        if(!['shop','await-input'].includes(state.phase))return fail('wrong-phase');
        const index=state.longTermItems.indexOf(action.definitionId);if(index<0)return fail('unknown-item');
        state.longTermItems.splice(index,1);break;
      }
      case 'PlayAssistedHand':
      case 'PlayHand': {
        if(state.phase!=='await-input'||!state.stage)return fail('wrong-phase');
        const ids=action.selectedIds;
        if(!Array.isArray(ids)||!ids.length)return fail('empty-selection');
        if(ids.length>R2_LIMITS.maxSelected)return fail('too-many-cards');
        if(new Set(ids).size!==ids.length)return fail('duplicate-card');
        if(ids.some(id=>!state.handOrder.includes(id)))return fail('unknown-card');
        if(state.stage.handsLeft<=0)return fail('no-hands-left');
        const R2_JOKERS=r2JokerDefinitionsFor(state);
        const assisted=action.type==='PlayAssistedHand';
        if(assisted&&!r2AssistAvailability(state).available)return fail('assist-unavailable');
        let assistIds:string[]=[];
        if(assisted){try{assistIds=r2AssistFacts({hand:state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),selectedIds:ids,assistIds:action.assistIds,disabledIds:state.stage.disabledIds,jokers:state.jokers,definitions:R2_JOKERS}).assistIds;}catch(error){return fail(error instanceof Error?error.message:'invalid-assist');}}
        const exile=action.type==='PlayHand'?action.amoExile:undefined;
        if(Object.hasOwn(action,'amoExile')&&(!usesAmoExile(state)||typeof exile!=='boolean'))return fail('invalid-amo-exile');
        if(exile){const choice=amoExileChoice(state,ids);if(!choice.available)return fail(!choice.discardedIds.length?'amo-exile-empty-cost':choice.used?'amo-exile-already-used':!choice.enabled?'amo-exile-disabled':choice.requiresKing&&!choice.hasKing?'amo-exile-needs-discarded-king':'amo-exile-disabled');}
        const findRank=action.type==='PlayHand'?action.laohuanFindRank:undefined;
        if(Object.hasOwn(action,'laohuanFindRank')&&(!usesLaohuanFind(state)||!Number.isInteger(findRank)||findRank!<2||findRank!>14))return fail('invalid-laohuan-find');
        const handoff=action.type==='PlayHand'?action.erxiangTargetId:undefined;
        if(Object.hasOwn(action,'erxiangTargetId')&&(!usesErxiangHandoff(state)||typeof handoff!=='string'||!handoff))return fail('invalid-erxiang-handoff');
        const release=action.type==='PlayHand'&&Object.hasOwn(action,'azaoRelease')?action.azaoRelease:undefined;
        if(release!==undefined&&(!usesAzaoCharge(state)||typeof release!=='boolean'))return fail('invalid-azao-release');
        const burn=action.type==='PlayHand'&&Object.hasOwn(action,'xiemuBurn')?action.xiemuBurn:undefined;
        if(burn!==undefined&&(!usesXiemuBurn(state)||!xiemuTiersFor(state).some(t=>t.cost===burn)))return fail('invalid-xiemu-burn');
        if(burn&&(!r2RunModeConfig(state).characterAbilityEnabled||state.stage.boss?.definitionId==='B08'))return fail('xiemu-disabled');
        if(burn&&state.stage.xiemuBurnUsed)return fail('xiemu-already-used');
        if(burn&&state.gold<burn)return fail('insufficient-gold');
        const goldBeforeBurn=state.gold;if(burn)state.gold-=burn;
        let scoreContext:ReturnType<typeof r2ScoreContext>;
        let trace:ScoreTrace;
        try {scoreContext=r2ScoreContext(state,state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),ids);trace=scoreR2Hand({rulesVersion:'r2',runId:state.runId,rootId:`${state.runId}/hand/${command.commandId}`,
          hand:state.handOrder.map(id=>state.deckInstances.find(c=>c.id===id)!),selectedIds:ids,disabledIds:state.stage.disabledIds,jokers:state.jokers,definitions:R2_JOKERS,
          ...(assisted?{assistIds}:{}),handLevels:state.handLevels,playIndex:state.stage.playIndex+1,handsBeforePlay:state.stage.handsLeft,previousHandType:state.stage.previousHandType,wager:state.stage.wagerSelected,rng:state.rng.rule,...scoreContext,...(usesLaohuanFind(state)?{laohuanFind:{batchIds:state.stage.laohuanFindBatch!,beforeUsed:state.stage.laohuanFindUsed!,rank:findRank??null}}:{}),...(usesAmoExile(state)?{amoExile:{use:exile??false,beforeUsed:state.stage.amoExileUsed!}}:{}),...(usesErxiangHandoff(state)?{erxiangHandoff:{targetId:handoff??null,beforeUsed:state.stage.erxiangHandoffUsed!}}:{}),...(usesXiemuBurn(state)?{xiemuBurn:{cost:burn??0,goldBefore:goldBeforeBurn,beforeUsed:state.stage.xiemuBurnUsed!}}:{}),...(usesAzaoCharge(state)?{azaoCharge:{before:state.stage.azaoCharge!,release:release??false}}:{})});}
        catch(error) {return {ok:false,code:'score-diagnostic',diagnostic:{code:error instanceof ScoreFault?error.code:error instanceof Error?error.message:'score-error',events:error instanceof ScoreFault?error.events:[]}};}
        if(hasR2ComboGrowthContract(state))trace=Object.freeze({...trace,combo:Object.freeze({goldBeforeRewards:null})});
        if(usesLaohuanFind(state)){state.stage.laohuanFindUsed=trace.laohuanFind!.afterUsed;state.stage.laohuanFindLastProof=state.stage.laohuanFindProof!;state.stage.laohuanFindProof=null;state.stage.laohuanFindBatch=[];}
        if(usesErxiangHandoff(state)){if(erxiangHandoffLimit(state)===2){state.stage.erxiangHandoffUses!+=trace.erxiangHandoff!.targetId===null?0:1;state.stage.erxiangHandoffUsed=state.stage.erxiangHandoffUses!>=2;}else state.stage.erxiangHandoffUsed=trace.erxiangHandoff!.afterUsed;}
        if(usesXiemuBurn(state))state.stage.xiemuBurnUsed=trace.xiemuBurn!.afterUsed;
        if(usesAzaoCharge(state))state.stage.azaoCharge={...trace.azaoCharge!.after};
        if(usesAmoExile(state))state.stage.amoExileUsed=trace.amoExile!.afterUsed;
        if(assisted)state.stage.assistUsed=true;
        state.rng.rule={...trace.rng};state.lastTrace=trace;state.jokers=structuredClone(trace.jokers);state.gold+=trace.goldDelta;
        if(state.routeStarter&&!state.routeStarter.eventId){const first=routeStarterScoreEvent(state,trace);if(first){state.routeStarter.rootId=trace.rootId;state.routeStarter.eventId=first.eventId;}}
        state.destroyedIds.push(...trace.destroyedCardIds);state.handLevels[trace.handType]??=1;
        state.chapterHandUsage[trace.handType]=(state.chapterHandUsage[trace.handType]??0)+1;
        const heat=(BigInt(state.stage.heat)+BigInt(trace.finalScore)).toString();
        if(!scoreString(heat))return {ok:false,code:'score-diagnostic',diagnostic:{code:'numeric-length-limit',events:trace.events}};
        state.stage.heat=heat;
        if(isR2RouteGrowth(state))recordR2RouteHand(state.stage.routeGrowth!,trace.handType,{command,cards:trace.cards.filter(c=>trace.sets.playedIds.includes(c.id)),rules:scoreContext.handRules});
        state.stage.handsLeft--;state.stage.playIndex++;state.stage.previousHandType=trace.handType;state.stage.previousHandScore=trace.finalScore;
        state.stage.maxPlayedCount=Math.max(state.stage.maxPlayedCount,trace.sets.playedIds.length);
        state.stage.ordinaryStraightSeen ||= trace.handType==='straight';state.stage.ordinaryFlushSeen ||= trace.handType==='flush';
        if(state.stage.wagerSelected)state.stage.wagerUsed=true;
        state.stage.wagerSelected=false;
        if(usesTouyeWager(state)&&state.stage.touyeWager?.resolution==='pending'){if(usesTouyeNewCore(state))state.stage.touyeWager.corePlay={command:structuredClone(command),hand:structuredClone(trace.cards),disabledIds:[...state.stage.disabledIds]};state.stage.touyeWager.resolution='played';}
        if(trace.amoExile?.use)state.discardPile.push(...trace.amoExile.discardedIds);
        state.handOrder=[...trace.sets.heldIds];state.playedPile.push(...trace.cards.filter(card=>trace.sets.playedIds.includes(card.id)||assistIds.includes(card.id)).map(card=>card.id).filter(id=>!trace.destroyedCardIds.includes(id)));
        if(state.stage.boss?.definitionId==='B11')state.stage.handLimit=Math.max(R2_RESOURCE_CONTRACT.handMinimum,state.stage.initialHandLimit-state.stage.playIndex);
        const scoredEvent:Extract<DomainEvent,{type:'hand-scored-r2'}>={type:'hand-scored-r2',score:trace,playedIds:trace.sets.playedIds,playIndex:state.stage.playIndex};events.push(scoredEvent);
        if(BigInt(state.stage.heat)>=BigInt(state.stage.targetHeat)) {
          const goldBeforeRewards=state.gold;
          if(hasR2ComboGrowthContract(state))state.lastTrace=Object.freeze({...state.lastTrace!,combo:Object.freeze({goldBeforeRewards})});
          if(state.program)state.program.lastOpportunityClear ||= state.stage.handsLeft===0;
          const total=(BigInt(state.totalHeat)+BigInt(state.stage.heat)).toString();
          if(!scoreString(total))return {ok:false,code:'score-diagnostic',diagnostic:{code:'numeric-length-limit',events:trace.events}};
          try {sealBossJoker(state);scoredEvent.score=state.lastTrace!;}
          catch(error){return {ok:false,code:'score-diagnostic',diagnostic:{code:error instanceof ScoreFault?error.code:error instanceof Error?error.message:'score-error',events:error instanceof ScoreFault?error.events:[]}};}
          const config=r2RunModeConfig(state),interest=Math.floor(state.gold/5),baseInterest=Math.min(config.baseInterestCap,interest),jokerBonus=readR2Modifiers(state.jokers,R2_JOKERS).interestCapBonus;
          const jokerInterest=Math.min(config.baseInterestCap+jokerBonus,interest)-baseInterest,itemInterest=Math.min(r2InterestCap(state),interest)-baseInterest-jokerInterest;
          const reward=r2StageClearBaseGold(state,state.stageIndex%3)+state.stage.handsLeft+baseInterest+(config.characterAbilityEnabled&&state.characterId==='xiemu'&&!usesXiemuBurn(state)&&state.stage.handsLeft===0?2:0);
          state.stage.goldEarned=reward;state.stage.clearId=`${state.runId}/clear/${state.stageIndex}`;
          state.gold+=reward;
          try{
            if(usesXiemuBurn(state)&&config.characterAbilityEnabled){const amount=xiemuInterest(goldBeforeRewards);if(amount){const before=state.gold;state.gold+=amount;state.stage.goldEarned+=amount;clearResourceSource(state,'xiemu','add-gold',amount,before,state.gold,undefined,undefined,undefined,undefined,goldBeforeRewards);}}
            const interestJoker=state.jokers.find(j=>j.definitionId==='e04');
            if(interestJoker&&!hasR2ComboGrowthContract(state))clearGoldSource(state,'e04',jokerInterest,interestJoker.instanceId);
            clearGoldSource(state,'U04',itemInterest);grantHeldGoldPaper(state);grantClearItems(state);
            economicHooks(state,'onStageClear',events,state.jokers,[],{goldBeforeRewards});persistJokerSources(state,events,'onStageClear');scoredEvent.score=state.lastTrace!;
            grantProgramReward(state,goldBeforeRewards);
            if(isR2RouteGrowth(state))settleRouteClear(state);
            pokerEncounterOnClear(state,command,events);
            scoredEvent.score=state.lastTrace!;
          }
          catch(error){return {ok:false,code:'score-diagnostic',diagnostic:{code:error instanceof ScoreFault?error.code:error instanceof Error?error.message:'score-error',events:error instanceof ScoreFault?error.events:[]}};}
          clearStageEffects(state);state.totalHeat=total;state.stageIndex++;
          state.phase=state.tourMode==='normal'&&state.stageIndex===R2_AVAILABLE_CHAPTERS*3?'run-won':'stage-cleared';
          if(state.phase==='run-won'){
            state.outcome={reason:'all-stages-cleared',stageIndex:state.stage.index};
            if(state.mode==='standard')state.normalCompletion={clearId:state.stage.clearId,totalHeat:state.totalHeat};
          }
          events.push({type:'stage-ended',cleared:true,stage:structuredClone(state.stage)});
        } else {
          try {
            refundHand(state,events);if(state.stage.handsLeft===0)rescueHand(state,events);
            sealBossJoker(state);scoredEvent.score=state.lastTrace!;
            if(state.stage.handsLeft===0){clearStageEffects(state);state.phase='run-lost';state.outcome={reason:'hands-exhausted',stageIndex:state.stage.index};events.push({type:'stage-ended',cleared:false,stage:structuredClone(state.stage)});}
            else{refill(state);refreshDisabled(state);noCards(state,events);}
          }
          catch(error){return {ok:false,code:'score-diagnostic',diagnostic:{code:error instanceof ScoreFault?error.code:error instanceof Error?error.message:'score-error',events:error instanceof ScoreFault?error.events:[]}};}
        }
        if(bossSuitRescueActive(state.stage)){state.stage!.bossSuitRescue!.status='used';state.stage!.bossSuitRescue!.play={commandId:command.commandId,seq:state.commandSeq+1};refreshDisabled(state);}
        if(state.openingShow)state.openingShow=recordOpeningShow(state.openingShow,state.lastTrace!,routeStarterScoreEvent(state,state.lastTrace!),state.stage.targetHeat,state.phase==='run-lost'||state.phase==='run-won');
        break;
      }
      case 'SkipStage': {
        if(!['shop','stage-ready'].includes(state.phase))return fail('wrong-phase');
        if(state.stageIndex%3===2)return fail('boss-cannot-skip');
        pokerEncounterClose(state,command,events);
        const definition=getR2Stage(state.stageIndex,state.tourMode,state.difficulty,state);if(!definition)return fail('unknown-stage');
        let skipResult:R2SkipResult;
        if(state.stageIndex%3===0){state.purchaseCoupons++;skipResult={kind:'coupon',amount:2};}
        else if(state.consumables.length<r2ConsumableCapacity(state)){state.consumables.push({instanceId:`${state.runId}/skip/${state.stageIndex}`,definitionId:state.chapterSkipConsumable});skipResult={kind:'consumable',definitionId:state.chapterSkipConsumable};}
        else{state.gold++;skipResult={kind:'gold',amount:1};}
        state.discardPile.push(...state.handOrder);state.handOrder=[];clearStageEffects(state);
        state.stage=entryStage(state,command,definition.targetHeat,skipResult);
        state.stageIndex++;state.phase='stage-cleared';state.shop=null;state.lastTrace=null;events.push({type:'stage-skipped',stage:structuredClone(state.stage)});break;
      }
      case 'AbandonRun':
        if(['run-won','run-lost'].includes(state.phase))return fail('wrong-phase');
        pokerEncounterClose(state,command,events);
        if(state.pendingRefill){state.playedPile.push(...state.pendingRefill.candidateIds);state.pendingRefill=null;}if(usesLaohuanFind(state)&&state.stage){state.stage.laohuanFindBatch=[];state.stage.laohuanFindProof=null;}clearStageEffects(state);state.phase='run-lost';state.outcome={reason:'abandoned',stageIndex:state.stageIndex};events.push({type:'run-abandoned'});break;
      default:return fail('r2-interaction-not-enabled');
    }
  }
  if(!integer(state.gold))return fail('resource-overflow');
  return {ok:true,state,events};
}
