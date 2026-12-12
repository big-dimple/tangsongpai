import {laohuanFindStep,laohuanFindRational,type LaohuanFindIntent,type LaohuanFindTrace} from './r2LaohuanFind';
import {amoExileFacts,type AmoExileIntent,type AmoExileTrace} from './r2AmoExile';
import {stableHash} from './hash';
import {erxiangHandoffStep,type ErxiangHandoffIntent,type ErxiangHandoffTrace} from './r2ErxiangHandoff';
import {touyeWagerStep,touyeMultiplierRational,type TouyeCommit,type TouyeWagerTrace} from './r2TouyeWager';
import {xiemuBurnStep,xiemuMultiplierRational,type XiemuBurnIntent,type XiemuBurnTrace} from './r2XiemuBurn';
import {azaoChargeStep,azaoMultiplierRational,type AzaoChargeIntent,type AzaoChargeTrace} from './r2AzaoCharge';
import {R2_BALATRO_BASE_SCORES} from './r2BalatroBase';
export {R2_BALATRO_BASE_SCORES} from './r2BalatroBase';
import {R2_PUBLISHED_CONTENT} from './r2PublishedContent';
import {r2AssistFacts,AMO_ASSIST_TYPES} from './r2Assist';
import {r2ScoreConditionMatches} from './r2Conditions';
import {r2SelectionFacts} from './r2SelectionFacts';
import { EDITIONS, type Edition, type PlayingCard } from '../cards/types';
import { SeededRng, type RngSnapshot } from '../core/SeededRng';
import {hasR2RouteGrowthDefinitions} from '../content/r2RouteGrowthJokers';
import {validR2RouteProgress,r2RouteFamilies,r2RouteGrowthTrace,R2_ROUTE_HAND_TYPES,type R2RouteFamily,type R2RouteProgress,type R2RouteGrowthTrace} from './r2RouteGrowth';
import { r2GrowthCaps, r2GrowthInitials, r2GrowthMinimums, validR2JokerCounters, validateR2Content, type Condition, type ScoreHookPhase, type R2JokerDefinition, type R2JokerInstance, type ScorePhase } from '../content/r2Schema';
import { R2_EDITIONS, R2_ENHANCEMENTS, R2_TOOL_CATALOG } from '../content/r2Tools';
import { CHARACTER_IDS, type CharacterId } from './characters';
import { R2_HAND_TYPES, validateCardInstances, type HandRules, type R2HandType } from './evaluateR2';
import { MAX_INTEGER_DIGITS, Rational, type Fraction } from './rational';
import {r2BossPlanValid,type R2BossPlan} from './r2Chapter';

export const SCORE_LIMITS = { eventCount: 512, extraRetriggers: 4, retriggerDepth: 1, handLevel: 30,
  handCount: R2_TOOL_CATALOG.limits.handMaximum, jokerCount: R2_TOOL_CATALOG.limits.jokerMaximum } as const;
export const SCORE_OPERATIONS = Object.freeze([
  'route-factor','route-clear','route-clear-family',
  'base', 'add-heat', 'add-multiplier', 'multiply-multiplier', 'read-growth', 'consume-growth',
  'add-growth', 'reset-growth', 'score-growth-baseline', 'increment-hands-scored', 'destroy-joker',
  'rescue-hand', 'add-gold', 'retrigger-card', 'retrigger-cap', 'final-score', 'add-heat-per-gold',
  'add-heat-per-empty-slot', 'ordinary-points-suppressed', 'lucky-multiplier-check', 'lucky-gold-check',
  'lucky-gold-cap', 'glass-check', 'destroy-card', 'upgrade-hand', 'reward-consumable',
  'chance-heat-check', 'read-coefficient', 'add-coefficient', 'reset-coefficient', 'refund-hand', 'increment-clear-cycle',
  'halve-base-heat', 'seal-joker',
  'reward-free-reroll','program-reward-skipped',
  'multiply-coefficient','rescue-multiplier','consume-rescue','add-gold-per-held','add-gold-per-capital',
] as const);
export type ScoreOperation = typeof SCORE_OPERATIONS[number];
export const R2_BASE_SCORES = R2_PUBLISHED_CONTENT.snapshot.hands as unknown as Record<R2HandType, readonly [number, Fraction, number, Fraction]>;
export const r2BaseScores = (balatroMath = false): Record<R2HandType, readonly [number, Fraction, number, Fraction]> => balatroMath ? R2_BALATRO_BASE_SCORES : R2_BASE_SCORES;
export interface ScoreInput {
  amoExile?:AmoExileIntent;
  /** Balanced saved identities opt in; omitted inputs retain historical scoring. */
  heroBalance?:true;
  amoExileKing?:true;
  xiemuFrequent?:true;
  xiemuRevised?:true;
  /** Required for the exact C2 content profile; never inferred from Joker ownership. */
  routeGrowth?:R2RouteProgress;
  boundedClear?:true;
  tightBalance?:true;
  balatroMath?:true;
  /** Only the new saved identity opts into moving explicit active multipliers. */
  activeMultTiming?:'after-route-growth';
  erxiangHandoff?:ErxiangHandoffIntent;
  erxiangGroup?:true;
  touyeWager?:{commit:TouyeCommit|null;newCore?:true;scaled?:true};
  azaoCharge?:AzaoChargeIntent;
  xiemuBurn?:XiemuBurnIntent;
  laohuanTrick?:true;
  laohuanFind?:LaohuanFindIntent;
  rulesVersion: 'r2'; runId: string; rootId: string; characterId: CharacterId | 'neutral';
  bossSuitRescue?:string;
  hand: readonly PlayingCard[]; selectedIds: readonly string[]; disabledIds: readonly string[];
  jokers: readonly R2JokerInstance[]; definitions: readonly R2JokerDefinition[];
  handLevels: Partial<Record<R2HandType, number>>; handRules?: HandRules;
  playIndex: number; handsBeforePlay: number; previousHandType: R2HandType | null; wager: boolean; rng: RngSnapshot;
  /** Omitted direct-score inputs retain the historical contract; saved runs pass their profile. */
  amoScoreTiming?:'before-joker'|'after-joker'|'assist-v1'|'exile-v1';
  assistIds?:readonly string[];
  gold?:number; discardsUsed?:number; ordinaryPointsSuppressedIds?:readonly string[];
  jokerSlots?:number;
  previousHandScore?:string|null;
  stageHeatBefore?:string; stageTargetHeat?:string;
  boss?:R2BossPlan|null; sealedJokerIds?:readonly string[];
  challengeDisabledJokerId?:string|null;
}
export interface Accumulator { H: Fraction; M: Fraction }
export interface ScoreEvent {
  routeFamily?:R2RouteFamily;
  eventId: string; rootId: string; rootEventId: string; phase: ScorePhase;
  sourceType: 'rule' | 'card' | 'character' | 'joker'; sourceDefinitionId: string; sourceInstanceId: string;
  targetCardId?: string; targetJokerInstanceId?:string; operation: string; value: Fraction; before: Accumulator; after: Accumulator;
  reasonKey: string; visibleCondition: Condition; retriggerDepth: number;
  resourceBefore?:number; resourceAfter?:number;
  targetHandType?:R2HandType;
  growthBefore?:Fraction; growthAfter?:Fraction; rewardDefinitionId?:string;
  programGoldBeforeReward?:number; goldBeforeRewards?:number;
}
interface ScoreTraceBase {
  bossSuitRescue?:string;
  laohuanFind?:LaohuanFindTrace;
  erxiangGroup?:true;
  amoExile?:AmoExileTrace;
  routeGrowth?:R2RouteGrowthTrace;
  rulesVersion: 'r2'; rootId: string; handType: R2HandType; level: number;
  sets: { discardedIds?:string[]; playedIds: string[]; scoringIds: string[]; activeScoringIds: string[]; heldIds: string[] };
  finalScore: string; accumulator: Accumulator; events: ScoreEvent[]; jokers: R2JokerInstance[]; rng: RngSnapshot;
  goldDelta:number; destroyedCardIds:string[]; destroyedJokerIds:string[];
  cards:PlayingCard[]; sourceJokers:R2JokerInstance[];
  bossContext:{boss:R2BossPlan|null;previousHandType:R2HandType|null;sealedJokerIds:string[];challengeDisabledJokerId:string|null};
}
/** New-profile traces always carry both fields, including unassisted hands. */
export type ScoreTrace = ScoreTraceBase & ({erxiangHandoff:ErxiangHandoffTrace}|{erxiangHandoff?:never}) & (
  {assist:{ids:string[];kind:'pair'|'three-kind';multiplier:2|4}|null;sets:ScoreTraceBase['sets']&{assistConsumedIds:string[]}} |
  {assist?:never;sets:ScoreTraceBase['sets']&{assistConsumedIds?:never}}
) & ({touyeWager:TouyeWagerTrace}|{touyeWager?:never}) & ({laohuanTrick:true}|{laohuanTrick?:never}) & ({combo:{goldBeforeRewards:number|null}}|{combo?:never}) & ({azaoCharge:AzaoChargeTrace}|{azaoCharge?:never}) & ({xiemuBurn:XiemuBurnTrace}|{xiemuBurn?:never});
export class ScoreFault extends Error {
  constructor(readonly code: string, readonly events: readonly ScoreEvent[]) { super(code); }
}
function immutable<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) immutable(child);
  }
  return value;
}

/** Only scoring hooks are stopped; the complete inventory remains authoritative. */
export function r2ScoringDisabledJokerIds(boss:R2BossPlan|null|undefined,jokers:readonly R2JokerInstance[],definitions:readonly R2JokerDefinition[],sealedIds:readonly string[]=[],challengeDisabledJokerId:string|null=null):string[] {
  return jokers.filter((joker,index)=>{
    if(joker.definitionId===challengeDisabledJokerId)return true;
    if(boss?.definitionId==='B06')return index===1||index===3;
    if(boss?.definitionId==='B15')return sealedIds.includes(joker.instanceId);
    if(boss?.definitionId==='B16')return definitions.find(definition=>definition.id===joker.definitionId)?.rarity==='rare';
    return false;
  }).map(joker=>joker.instanceId);
}

type PublicScoreInput = Omit<ScoreInput, 'rng'>;
type ResolvePolicy = {kind:'rule'; snapshot:RngSnapshot} | {kind:'preview'; bound:'minimum'|'maximum'};
type PreviewTrace = Omit<ScoreTrace, 'rng'>;

/** The rule cursor is cloned; preview branches have no RNG to inspect or consume. */
export function scoreR2Hand(input: ScoreInput): ScoreTrace {
  return resolveScore(input, {kind:'rule', snapshot:input.rng});
}

function resolveScore(input: PublicScoreInput, policy: Extract<ResolvePolicy, {kind:'rule'}>): ScoreTrace;
function resolveScore(input: PublicScoreInput, policy: Extract<ResolvePolicy, {kind:'preview'}>): PreviewTrace;
function resolveScore(input: PublicScoreInput, policy: ResolvePolicy): ScoreTrace | PreviewTrace {
  if (input.rulesVersion !== 'r2' || !input.runId || !input.rootId || ![...CHARACTER_IDS, 'neutral'].includes(input.characterId)) throw new Error('invalid-score-version-or-character');
  if(input.amoScoreTiming!==undefined&&!['before-joker','after-joker','assist-v1','exile-v1'].includes(input.amoScoreTiming))throw new Error('invalid-character-score-timing');
  if (!Array.isArray(input.hand)) throw new Error('invalid-hand');
  if (input.hand.length > SCORE_LIMITS.handCount) throw new ScoreFault('hand-limit', Object.freeze([]));
  validateCardInstances(input.hand);
  if (!Array.isArray(input.jokers) || !Array.isArray(input.selectedIds) || input.selectedIds.length < 1 || input.selectedIds.length > 5 || new Set(input.selectedIds).size !== input.selectedIds.length || input.selectedIds.some(id => !input.hand.some(c => c.id === id))) throw new Error('invalid-selection');
  if (input.disabledIds.some(id => !input.hand.some(c => c.id === id)) || new Set(input.disabledIds).size !== input.disabledIds.length) throw new Error('invalid-disabled-cards');
  if(![input.gold??0,input.discardsUsed??0].every(n=>Number.isSafeInteger(n)&&n>=0))throw new Error('invalid-score-resources');
  if(input.previousHandScore!==undefined&&input.previousHandScore!==null&&(typeof input.previousHandScore!=='string'||!/^(0|[1-9]\d*)$/.test(input.previousHandScore)||input.previousHandScore.length>MAX_INTEGER_DIGITS))throw new Error('invalid-previous-hand-score');
  const ordinarySuppressed=input.ordinaryPointsSuppressedIds??[];
  if(new Set(ordinarySuppressed).size!==ordinarySuppressed.length||ordinarySuppressed.some(id=>!input.selectedIds.includes(id)))throw new Error('invalid-ordinary-point-suppression');
  if (!Number.isSafeInteger(input.playIndex) || input.playIndex < 1 || !Number.isSafeInteger(input.handsBeforePlay) || input.handsBeforePlay < 1 || (input.previousHandType !== null && !R2_HAND_TYPES.includes(input.previousHandType)) || typeof input.wager !== 'boolean' || (input.wager && input.characterId !== 'touye')) throw new Error('invalid-score-context');
  const sealedIds=input.sealedJokerIds===undefined?[]:input.sealedJokerIds;
  // Only Shop creates Jokers; destroyed entry identities remain recorded for this stage.
  const rosterMaximum=SCORE_LIMITS.jokerCount;
  if((input.boss!==undefined&&input.boss!==null&&!r2BossPlanValid(input.boss))||!Array.isArray(sealedIds)||sealedIds.length>rosterMaximum
    ||sealedIds.some(id=>typeof id!=='string'||!id)||new Set(sealedIds).size!==sealedIds.length)throw new Error('invalid-score-boss-context');
  if(input.boss?.definitionId==='B08'&&input.wager)throw new Error('wager-disabled-by-boss');
  const challengeDisabledJokerId=input.challengeDisabledJokerId??null;
  const jokerSlots=input.jokerSlots??SCORE_LIMITS.jokerCount;
  if(!Number.isSafeInteger(jokerSlots)||jokerSlots<1||jokerSlots>SCORE_LIMITS.jokerCount||jokerSlots<input.jokers.length)throw new Error('invalid-score-joker-slots');
  if(challengeDisabledJokerId!==null&&(typeof challengeDisabledJokerId!=='string'||!input.definitions.some(definition=>definition.id===challengeDisabledJokerId)))throw new Error('invalid-score-challenge-ban');
  for (const [type, level] of Object.entries(input.handLevels)) if (!R2_HAND_TYPES.includes(type as R2HandType) || !Number.isInteger(level) || level! < 1 || level! > SCORE_LIMITS.handLevel) throw new Error('invalid-hand-level');
  const routeProfile=hasR2RouteGrowthDefinitions(input.definitions);
  if(input.activeMultTiming!==undefined&&(input.activeMultTiming!=='after-route-growth'||!routeProfile||!['touye','xiemu','azao','laohuan','neutral'].includes(input.characterId)))throw Error('invalid-active-mult-timing');
  if(routeProfile?!validR2RouteProgress(input.routeGrowth):input.routeGrowth!==undefined)throw Error('invalid-route-growth-snapshot');
  if(input.boundedClear!==undefined&&(input.boundedClear!==true||!routeProfile))throw Error('invalid-bounded-clear-profile');
  if(input.tightBalance!==undefined&&(input.tightBalance!==true||!routeProfile))throw Error('invalid-tight-balance-profile');
  if(input.balatroMath!==undefined&&(input.balatroMath!==true||!input.tightBalance))throw Error('invalid-balatro-math-profile');
  const errors = validateR2Content(input.definitions,routeProfile?'route-growth-v1':'published');
  if (errors.length) throw new Error(`invalid-content: ${errors.join('; ')}`);
  const needsStageContext=input.jokers.some(joker=>input.definitions.find(definition=>definition.id===joker.definitionId)?.hooks
    .some(hook=>hook.condition.kind==='stage-score-below-target'||hook.condition.kind==='hand-score-below-target'));
  const hasStageContext=input.stageHeatBefore!==undefined||input.stageTargetHeat!==undefined;
  const stageInteger=(value:unknown):value is string=>typeof value==='string'&&/^(0|[1-9]\d*)$/.test(value)&&value.length<=MAX_INTEGER_DIGITS;
  if((hasStageContext||needsStageContext)&&(!stageInteger(input.stageHeatBefore)||!stageInteger(input.stageTargetHeat)||BigInt(input.stageTargetHeat)<=0n))
    throw new Error('invalid-stage-score-context');
  if (input.jokers.length > SCORE_LIMITS.jokerCount || new Set(input.jokers.map(j => j.instanceId)).size !== input.jokers.length) throw new Error('invalid-joker-instances');
  const jokers = structuredClone(input.jokers) as R2JokerInstance[];
  for (const joker of jokers) {
    if (!joker.instanceId || !Number.isSafeInteger(joker.paidPrice) || joker.paidPrice < 0 || !input.definitions.some(d => d.id === joker.definitionId)) throw new Error('invalid-joker-instance');
    if (joker.edition !== undefined && !EDITIONS.includes(joker.edition)) throw new Error('invalid-joker-edition');
    if(!validR2JokerCounters(joker.definitionId,joker.counters,input.definitions.find(d=>d.id===joker.definitionId)))throw new Error('invalid-joker-counter-state');
    const caps = r2GrowthCaps(input.definitions.find(d => d.id === joker.definitionId)!);
    const minimums = r2GrowthMinimums(input.definitions.find(d => d.id === joker.definitionId)!);
    const initials = r2GrowthInitials(input.definitions.find(d => d.id === joker.definitionId)!);
    if(Object.keys(initials).some(key=>!Object.hasOwn(joker.growth,key)))throw new Error('invalid-growth-state');
    for (const [key, value] of Object.entries(joker.growth)) {
      const growth = Rational.fromJSON(value);
      if (!caps[key] || growth.compare(Rational.fromJSON(minimums[key]??{n:'0',d:'1'}))<0 || growth.compare(Rational.fromJSON(caps[key])) > 0) throw new Error('invalid-growth-state');
    }
  }
  const cards = structuredClone(input.hand) as PlayingCard[];
  const sourceJokers = structuredClone(jokers);
  const bossContext=structuredClone({boss:input.boss??null,previousHandType:input.previousHandType,sealedJokerIds:[...sealedIds],challengeDisabledJokerId});
  const scoringDisabledJokers=new Set(r2ScoringDisabledJokerIds(bossContext.boss,sourceJokers,input.definitions,bossContext.sealedJokerIds,bossContext.challengeDisabledJokerId));
  const played = cards.filter(c => input.selectedIds.includes(c.id));
  if(input.assistIds!==undefined&&(input.amoScoreTiming!=='assist-v1'||input.characterId!=='amo'||input.boss?.definitionId==='B08'))throw Error('assist-unavailable');
  const assist=input.assistIds===undefined?null:r2AssistFacts({hand:cards,selectedIds:input.selectedIds,assistIds:input.assistIds,disabledIds:input.disabledIds,jokers,definitions:input.definitions,handRules:input.handRules});
  let exile:AmoExileTrace|undefined;
  if(input.amoExile){
    const intent=input.amoExile;
    if(input.amoScoreTiming!=='exile-v1'||!['amo','neutral'].includes(input.characterId)||typeof intent.use!=='boolean'||typeof intent.beforeUsed!=='boolean')throw Error('invalid-amo-exile');
    if(intent.use&&(intent.beforeUsed||input.characterId!=='amo'||input.boss?.definitionId==='B08'))throw Error('amo-exile-unavailable');
    const discardedIds=intent.use?amoExileFacts({hand:cards,selectedIds:input.selectedIds,disabledIds:input.disabledIds,jokers,definitions:input.definitions,handRules:input.handRules}).discardedIds:[];
    if(intent.use&&input.amoExileKing&&!discardedIds.some(id=>cards.find(c=>c.id===id)?.rank===13))throw Error('amo-exile-needs-discarded-king');
    exile={...intent,afterUsed:intent.beforeUsed||intent.use,discardedIds,beforeScore:null,afterScore:null};
  }else if(input.amoScoreTiming==='exile-v1')throw Error('missing-amo-exile-context');
  const held = cards.filter(c => !input.selectedIds.includes(c.id)&&!assist?.assistIds.includes(c.id)&&!exile?.discardedIds.includes(c.id));
  const validHeld = held.filter(c => !input.disabledIds.includes(c.id));
  const originalFacts=r2SelectionFacts({hand:cards,selectedIds:input.selectedIds,jokers,definitions:input.definitions,handRules:input.handRules,disabledIds:input.disabledIds,ordinaryPointsSuppressedIds:input.ordinaryPointsSuppressedIds});
  const facts=exile?.use?{...originalFacts,heldIds:[]}:originalFacts;
  const evaluated={type:facts.type,scoringIds:facts.scoringIds};
  if(input.touyeWager?.scaled!==undefined&&(input.touyeWager.scaled!==true||input.touyeWager.newCore!==true))throw Error('invalid-touye-scaling');
  if(input.touyeWager&&(!['touye','neutral'].includes(input.characterId)||input.wager))throw Error('invalid-touye-score');
  const touyeWager=input.touyeWager?touyeWagerStep(evaluated.type,input.touyeWager.commit,input.characterId==='touye'&&input.boss?.definitionId!=='B08',facts.activeScoringIds,input.touyeWager.newCore===true,input.touyeWager.scaled===true,input.balatroMath===true):undefined;
  if(input.touyeWager?.newCore&&input.touyeWager.commit&&stableHash([...cards.map(c=>c.id)].sort())!==stableHash([...input.touyeWager.commit.refill!.handAfter].sort()))throw Error('invalid-touye-refill-hand');
  if(touyeWager?.commit&&touyeWager.commit.duePlayIndex!==input.playIndex)throw Error('invalid-touye-due-play');
  if(input.laohuanTrick!==undefined&&(input.laohuanTrick!==true||!['laohuan','neutral'].includes(input.characterId)))throw Error('invalid-laohuan-character');
  if(input.laohuanFind&&!input.laohuanTrick)throw Error('invalid-laohuan-find');
  const laohuanFind=input.laohuanFind?laohuanFindStep(cards,facts.activeScoringIds,input.laohuanFind,input.characterId==='laohuan'&&input.boss?.definitionId!=='B08',input.balatroMath===true):undefined;
  if(input.amoExileKing!==undefined&&(input.amoExileKing!==true||input.amoScoreTiming!=='exile-v1'||!['amo','neutral'].includes(input.characterId)))throw Error('invalid-amo-king-context');
  if(input.xiemuRevised!==undefined&&(input.xiemuRevised!==true||!input.xiemuFrequent||!['xiemu','neutral'].includes(input.characterId)))throw Error('invalid-xiemu-revised');
  if(input.xiemuFrequent!==undefined&&(input.xiemuFrequent!==true||!['xiemu','neutral'].includes(input.characterId)))throw Error('invalid-xiemu-frequent');
  if(input.heroBalance!==undefined&&(input.heroBalance!==true||!['amo','xiemu','neutral'].includes(input.characterId)))throw Error('invalid-hero-balance');
  if(input.xiemuBurn&&input.characterId!=='xiemu'&&input.characterId!=='neutral')throw Error('invalid-xiemu-character');
  const xiemuBurn=input.xiemuBurn?xiemuBurnStep(evaluated.type,input.xiemuBurn,input.characterId==='xiemu'&&input.boss?.definitionId!=='B08',input.heroBalance,input.xiemuFrequent,input.xiemuRevised,input.tightBalance,input.balatroMath):undefined;
  if(xiemuBurn&&xiemuBurn.goldAfter!==input.gold)throw Error('invalid-xiemu-payment');
  if(input.azaoCharge&&input.characterId!=='azao'&&input.characterId!=='neutral')throw Error('invalid-azao-character');
  const azaoCharge=input.azaoCharge?azaoChargeStep(evaluated.type,input.azaoCharge,input.characterId==='azao'&&input.boss?.definitionId!=='B08',input.balatroMath===true):undefined;
  if(input.erxiangGroup!==undefined&&(input.erxiangGroup!==true||!input.erxiangHandoff||!['erxiang','neutral'].includes(input.characterId)))throw Error('invalid-erxiang-group');
  if(input.erxiangHandoff&&!['erxiang','neutral'].includes(input.characterId))throw Error('invalid-erxiang-character');
  const erxiangHandoff=input.erxiangHandoff?erxiangHandoffStep(evaluated.type,cards,facts.activeScoringIds,facts.ordinaryPointsSuppressedIds,input.erxiangHandoff,input.characterId==='erxiang'&&input.boss?.definitionId!=='B08',input.balatroMath===true):undefined;
  const active=played.filter(c=>facts.activeScoringIds.includes(c.id));
  const erxiangRank=erxiangHandoff?.targetId?cards.find(c=>c.id===erxiangHandoff.targetId)!.rank:null;
  const level = input.handLevels[evaluated.type] ?? 1;
  let H = new Rational(0n), M = new Rational(0n);
  const events: ScoreEvent[] = [];
  const destroyedJokerIds:string[]=[];
  const destroyedCardIds:string[]=[];
  let goldDelta = 0;
  let resolvedFinal:bigint|null=null;
  let extraExecutions=0;
  const rng = policy.kind === 'rule' ? SeededRng.restore(policy.snapshot) : undefined;
  const chance = (probability:{n:number;d:number}):boolean => rng
    ? rng.next() < probability.n / probability.d
    : policy.kind === 'preview' && policy.bound === 'maximum';
  const snapshot = (): Accumulator => ({ H: H.toJSON(), M: M.toJSON() });
  type Source = Pick<ScoreEvent, 'sourceType'|'sourceDefinitionId'|'sourceInstanceId'>;
  type EventDetails = {routeFamily?:R2RouteFamily;reasonKey?:string; resourceBefore?:number; resourceAfter?:number;growthBefore?:Fraction;growthAfter?:Fraction};
  const emit = (phase: ScorePhase, source: Source, operation: ScoreOperation, value: Rational, mutate: () => void, condition: Condition = {kind:'always'}, card?: PlayingCard, depth = 0, rootEventId?: string, details:EventDetails = {}) => {
    if (events.length >= SCORE_LIMITS.eventCount) throw new ScoreFault('event-limit', immutable(structuredClone(events)));
    const before = snapshot(); mutate();
    const eventId = `${input.rootId}/event/${events.length}`;
    events.push({ eventId, rootId: input.rootId, rootEventId: rootEventId ?? eventId, phase, ...source, ...(card ? {targetCardId:card.id} : {}), operation, value: value.toJSON(), before, after: snapshot(), reasonKey: details.reasonKey ?? `${source.sourceDefinitionId}.${operation}`, visibleCondition: structuredClone(condition), retriggerDepth: depth,
      ...(details.routeFamily?{routeFamily:details.routeFamily}:{}),...(details.resourceBefore === undefined ? {} : {resourceBefore:details.resourceBefore,resourceAfter:details.resourceAfter}),...(details.growthBefore===undefined?{}:{growthBefore:details.growthBefore,growthAfter:details.growthAfter}) });
  };
  const cardSource = (card:PlayingCard):Source => ({sourceType:'card',sourceDefinitionId:card.id,sourceInstanceId:card.id});
  type MathOperation = 'add-heat'|'add-multiplier'|'multiply-multiplier';
  const math = (kind:MathOperation, value:Rational) => {
    if (kind === 'add-heat') H = H.add(value);
    else if (kind === 'add-multiplier') M = M.add(value);
    else M = M.multiply(value);
  };
  const edition = (phase:'onCardScore'|'jokerScore', id:Edition|undefined, source:Source, card?:PlayingCard, depth=0, rootEventId?:string) => {
    const effect = R2_EDITIONS.find(entry => entry.id === (id ?? 'none'))!.effect;
    if (!effect) return;
    const value = Rational.fromJSON(effect.value);
    emit(phase, source, effect.kind, value, () => math(effect.kind, value), {kind:'always'}, card, depth, rootEventId,
      {reasonKey:`edition.${id}.${effect.kind}`});
  };
  const enhancement = (phase:'onCardScore'|'onHeldCard', card:PlayingCard, depth=0, rootEventId?:string):number => {
    const definition = R2_ENHANCEMENTS.find(entry => entry.id === card.enhancement);
    if (!definition) return 0;
    const source = cardSource(card);
    const reason = (operation:ScoreOperation) => ({reasonKey:`enhancement.${definition.id}.${operation}`});
    let retriggers = 0;
    for (const effect of definition.effects) {
      if (effect.phase !== phase) continue;
      if (effect.kind === 'add-heat' || effect.kind === 'add-multiplier' || effect.kind === 'multiply-multiplier') {
        const value = Rational.fromJSON(effect.value);
        emit(phase, source, effect.kind, value, () => math(effect.kind, value), {kind:'always'}, card, depth, rootEventId, reason(effect.kind));
      } else if (effect.kind === 'retrigger-card' && depth === 0) {
        emit(phase, source, 'retrigger-card', new Rational(BigInt(effect.count)), () => {retriggers += effect.count;}, {kind:'always'}, card, depth, rootEventId, reason('retrigger-card'));
      } else if (effect.kind === 'chance-add-multiplier') {
        const hit = chance(effect.probability);
        emit(phase, source, 'lucky-multiplier-check', new Rational(hit ? 1n : 0n), () => {}, {kind:'always'}, card, depth, rootEventId, reason('lucky-multiplier-check'));
        if (hit) {
          const value = Rational.fromJSON(effect.value);
          emit(phase, source, 'add-multiplier', value, () => {M = M.add(value);}, {kind:'always'}, card, depth, rootEventId, reason('add-multiplier'));
        }
      } else if (effect.kind === 'chance-add-gold') {
        // Coins cannot affect this hand's math. Public bounds do not simulate payouts.
        if (policy.kind === 'preview') continue;
        // This draw is mandatory even at cap. Jokers still read input.gold.
        const hit = chance(effect.probability), before = (input.gold ?? 0) + goldDelta;
        emit(phase, source, 'lucky-gold-check', new Rational(hit ? 1n : 0n), () => {}, {kind:'always'}, card, depth, rootEventId,
          {...reason('lucky-gold-check'),resourceBefore:before,resourceAfter:before});
        if (hit) {
          const amount = Math.min(effect.amount, effect.capPerHand - goldDelta);
          if (amount > 0) {
            if (!Number.isSafeInteger(before + amount)) throw new ScoreFault('resource-overflow', immutable(structuredClone(events)));
            emit(phase, source, 'add-gold', new Rational(BigInt(amount)), () => {goldDelta += amount;}, {kind:'always'}, card, depth, rootEventId,
              {...reason('add-gold'),resourceBefore:before,resourceAfter:before + amount});
          } else {
            emit(phase, source, 'lucky-gold-cap', new Rational(BigInt(effect.capPerHand)), () => {}, {kind:'always'}, card, depth, rootEventId,
              {...reason('lucky-gold-cap'),resourceBefore:before,resourceAfter:before});
          }
        }
      }
    }
    return retriggers;
  };
  const [heat, mult, heatStep, multStep] = r2BaseScores(input.balatroMath)[evaluated.type];
  const baseH = new Rational(BigInt(heat + heatStep * (level - 1)));
  const baseM = Rational.fromJSON(mult).add(Rational.fromJSON(multStep).multiply(new Rational(BigInt(level - 1))));
  const rule: Source = {sourceType:'rule',sourceDefinitionId:evaluated.type,sourceInstanceId:input.runId};
  emit('base', rule, 'base', baseH, () => { H = baseH; M = baseM; });
  const boss=bossContext.boss;
  if(boss?.definitionId==='B12'||boss?.definitionId==='B05'&&input.previousHandType===evaluated.type){
    const half=new Rational(1n,2n);
    emit('base',{sourceType:'rule',sourceDefinitionId:boss.definitionId,sourceInstanceId:input.runId},'halve-base-heat',half,()=>{H=H.multiply(half);});
  }
  const matches = (c:Condition,card?:PlayingCard):boolean=>r2ScoreConditionMatches(c,{played,held,validHeld,active,scoringIds:evaluated.scoringIds,handType:evaluated.type,previousHandType:input.previousHandType,playIndex:input.playIndex,handsAfter:input.handsBeforePlay-1,gold:input.gold??0,discardsUsed:input.discardsUsed??0,extraExecutions,resolvedFinal,stageHeatBefore:input.stageHeatBefore,stageTargetHeat:input.stageTargetHeat},card);

  const hook = (phase: ScoreHookPhase, card?: PlayingCard, depth = 0, rootEventId?: string, initialRetriggers = 0): number => {
    let retriggers = initialRetriggers;
    const ordered=phase==='jokerScore'&&boss?.definitionId==='B13'?[...jokers].reverse():jokers;
    for (const joker of ordered) {
      if((phase==='onCardScore'||phase==='onHeldCard'||phase==='jokerScore')&&scoringDisabledJokers.has(joker.instanceId))continue;
      const definition = input.definitions.find(d => d.id === joker.definitionId)!;
      const source: Source = {sourceType:'joker',sourceDefinitionId:definition.id,sourceInstanceId:joker.instanceId};
      for (const h of definition.hooks) if (h.phase === phase && matches(h.condition, card)) for (const op of h.operations) {
        if (op.kind === 'retrigger-card' && depth > 0) continue;
        if(op.kind==='chance-add-heat'){
          const hit=chance(op.probability);
          emit(phase,source,'chance-heat-check',new Rational(hit?1n:0n),()=>{},h.condition);
          if(hit){const value=Rational.fromJSON(op.value);emit(phase,source,'add-heat',value,()=>{H=H.add(value);},h.condition);}
        }else if(op.kind==='multiply-coefficient-once'){
          if(joker.counters?.alternationUsed)continue;
          const before=Rational.fromJSON(joker.growth[op.key]),raw=before.multiply(Rational.fromJSON(op.value)),cap=Rational.fromJSON(op.cap),after=raw.compare(cap)>0?cap:raw;
          emit(phase,source,'multiply-coefficient',Rational.fromJSON(op.value),()=>{joker.growth[op.key]=after.toJSON();joker.counters={alternationUsed:true};},h.condition,undefined,0,undefined,{growthBefore:before.toJSON(),growthAfter:after.toJSON(),resourceBefore:0,resourceAfter:1});
        }else if(op.kind==='add-coefficient-once'){
          if(joker.counters?.alternationUsed)continue;
          const before=Rational.fromJSON(joker.growth[op.key]),raw=before.add(Rational.fromJSON(op.value)),cap=Rational.fromJSON(op.cap),after=raw.compare(cap)>0?cap:raw;
          const delta=after.add(before.multiply(new Rational(-1n)));
          emit(phase,source,'add-coefficient',delta,()=>{joker.growth[op.key]=after.toJSON();joker.counters={alternationUsed:true};},h.condition,undefined,0,undefined,{growthBefore:before.toJSON(),growthAfter:after.toJSON(),resourceBefore:0,resourceAfter:1});
        }else if(op.kind==='rescue-multiplier'){
          if(joker.counters?.rescueArmed){const value=Rational.fromJSON(op.value);emit(phase,source,'rescue-multiplier',value,()=>{M=M.multiply(value);},h.condition);}
        }else if(op.kind==='consume-rescue'){
          if(joker.counters?.rescueArmed)emit(phase,source,'consume-rescue',new Rational(1n),()=>{joker.counters={rescueArmed:false};},h.condition,undefined,0,undefined,{resourceBefore:1,resourceAfter:0});
        }else if(op.kind==='read-coefficient'){
          const value=Rational.fromJSON(joker.growth[op.key]);
          emit(phase,source,'read-coefficient',value,()=>{M=M.multiply(value);},h.condition);
        }else if (op.kind === 'read-growth'||op.kind==='consume-growth') {
          const value = Rational.fromJSON(joker.growth[op.key] ?? {n:'0',d:'1'});
          emit(phase, source, op.kind, value, () => {
            if (op.target === 'heat') H = H.add(value); else M = M.add(value);
            if(op.kind==='consume-growth')joker.growth[op.key]={n:'0',d:'1'};
          }, h.condition, card, depth, rootEventId);
        } else if (op.kind === 'add-growth') {
          const previous = Rational.fromJSON(joker.growth[op.key] ?? {n:'0',d:'1'});
          const grown = previous.add(Rational.fromJSON(op.value)), cap = Rational.fromJSON(op.cap);
          const next = grown.compare(cap) > 0 ? cap : grown;
          emit(phase, source, op.kind, next.add(previous.multiply(new Rational(-1n))), () => { joker.growth[op.key] = next.toJSON(); }, h.condition, card, depth, rootEventId);
        } else if(op.kind==='update-score-growth') {
          if(resolvedFinal===null)throw new Error('score-growth-before-final');
          const previous=Rational.fromJSON(joker.growth[op.key]??{n:'0',d:'1'});
          if(input.previousHandScore===undefined||input.previousHandScore===null) {
            emit(phase,source,'score-growth-baseline',new Rational(0n),()=>{},h.condition);
          } else if(resolvedFinal>BigInt(input.previousHandScore)) {
            const grown=previous.add(Rational.fromJSON(op.value)),cap=Rational.fromJSON(op.cap),next=grown.compare(cap)>0?cap:grown;
            emit(phase,source,'add-growth',next.add(previous.multiply(new Rational(-1n))),()=>{joker.growth[op.key]=next.toJSON();},h.condition);
          } else {
            emit(phase,source,'reset-growth',previous,()=>{joker.growth[op.key]={n:'0',d:'1'};},h.condition);
          }
        } else if(op.kind==='expire-after-hands') {
          const count=(joker.counters?.handsScored??0)+1;
          emit(phase,source,'increment-hands-scored',new Rational(BigInt(count)),()=>{joker.counters={...joker.counters,handsScored:count};},h.condition);
          if(count>=op.limit)emit(phase,source,'destroy-joker',new Rational(0n),()=>{destroyedJokerIds.push(joker.instanceId);},h.condition);
        } else if (op.kind === 'retrigger-card') {
          const available = Math.min(op.count, SCORE_LIMITS.extraRetriggers - retriggers);
          emit(phase, source, 'retrigger-card', new Rational(BigInt(available)), () => { retriggers += available; }, h.condition, card, depth, rootEventId);
          if (available < op.count) emit(phase, source, 'retrigger-cap', new Rational(BigInt(SCORE_LIMITS.extraRetriggers)), () => {}, h.condition, card, depth, rootEventId);
        } else if(op.kind==='add-heat-per-gold'||op.kind==='add-heat-per-empty-slot') {
          const amount=op.kind==='add-heat-per-gold'?(input.gold??0):Math.max(0,jokerSlots-jokers.length);
          const raw=Rational.fromJSON(op.value).multiply(new Rational(BigInt(amount))),cap=Rational.fromJSON(op.cap),value=raw.compare(cap)>0?cap:raw;
          emit(phase,source,op.kind,value,()=>{H=H.add(value);},h.condition,card,depth,rootEventId);
        } else if(op.kind==='add-heat'||op.kind==='add-multiplier'||op.kind==='multiply-multiplier') {
          const value = Rational.fromJSON(op.value);
          emit(phase, source, op.kind, value, () => {
            if (op.kind === 'add-heat') H = H.add(value);
            else if (op.kind === 'add-multiplier') M = M.add(value);
            else M = M.multiply(value);
          }, h.condition, card, depth, rootEventId);
        }
      }
      if (phase === 'jokerScore') edition(phase, joker.edition, source);
    }
    return retriggers;
  };
  for (const card of active) {
    const source: Source = {sourceType:'card',sourceDefinitionId:`rank-${card.rank}`,sourceInstanceId:card.id};
    if(ordinarySuppressed.includes(card.id))emit('onCardScore',{sourceType:'rule',sourceDefinitionId:'B02',sourceInstanceId:input.runId},'ordinary-points-suppressed',new Rational(0n),()=>{},{kind:'always'},card);
    const points = new Rational(BigInt(ordinarySuppressed.includes(card.id)?0:card.rank === 14 ? 11 : Math.min(card.rank, 10)));
    const root = `${input.rootId}/event/${events.length}`;
    const transferred=input.erxiangGroup?erxiangRank!==null&&card.rank===erxiangRank&&points.compare(new Rational(0n))>0:erxiangHandoff?.targetId===card.id;
    const transferValue=transferred?(input.balatroMath&&!input.erxiangGroup?new Rational(BigInt(erxiangHandoff!.points)):points):new Rational(0n);
    const ordinary=points.add(transferValue.multiply(new Rational(-1n)));
    emit('onCardScore', source, 'add-heat', ordinary, () => { H = H.add(ordinary); }, {kind:'always'}, card);
    if(transferred)emit('onCardScore',{sourceType:'character',sourceDefinitionId:'erxiang',sourceInstanceId:`${input.runId}/character`},'add-multiplier',transferValue,()=>{M=M.add(transferValue);},{kind:'always'},card,0,input.erxiangGroup?root:undefined,{reasonKey:'erxiang.handoff'});
    const intrinsic = enhancement('onCardScore', card, 0, root);
    edition('onCardScore', card.edition, cardSource(card), card, 0, root);
    const extra = hook('onCardScore', card, 0, root, intrinsic);
    for (let i = 0; i < extra; i++) {
      extraExecutions++;
      const repeatPoints=input.erxiangGroup&&transferred?new Rational(0n):points;
      emit('onCardScore', source, 'add-heat', repeatPoints, () => { H = H.add(repeatPoints); }, {kind:'always'}, card, 1, root);
      if(input.erxiangGroup&&transferred)emit('onCardScore',{sourceType:'character',sourceDefinitionId:'erxiang',sourceInstanceId:`${input.runId}/character`},'add-multiplier',points,()=>{M=M.add(points);},{kind:'always'},card,1,root,{reasonKey:'erxiang.handoff'});
      enhancement('onCardScore', card, 1, root);
      edition('onCardScore', card.edition, cardSource(card), card, 1, root);
      hook('onCardScore', card, 1, root);
    }
  }
  for (const card of validHeld) {
    enhancement('onHeldCard', card);
    hook('onHeldCard', card);
  }
  const character: Source = {sourceType:'character',sourceDefinitionId:input.characterId,sourceInstanceId:`${input.runId}/character`};
  const char = (kind: 'add-heat'|'add-multiplier'|'multiply-multiplier', value: Rational, condition: Condition = {kind:'always'}, reasonKey?:string) => emit('characterScore', character, kind, value, () => {
    if (kind === 'add-heat') H = H.add(value);
    else if (kind === 'add-multiplier') M = M.add(value);
    else M = M.multiply(value);
  }, condition,undefined,0,undefined,reasonKey?{reasonKey}:{});
  const lateActive=input.activeMultTiming==='after-route-growth'&&!!(xiemuBurn?.cost||azaoCharge?.release||touyeWager?.commit||laohuanFind?.multiplier);
  let deferredCharacter:(()=>void)|undefined;
  const activeChar=(value:Rational,reasonKey?:string)=>{
    const apply=()=>char('multiply-multiplier',value,{kind:'always'},reasonKey);
    if(lateActive)deferredCharacter=apply;else apply();
  };
  if(boss?.definitionId!=='B08')switch (input.characterId) {
    case 'amo': if ((input.amoScoreTiming??'before-joker') === 'before-joker' && played.length === 1) char('multiply-multiplier', new Rational(3n), {kind:'played-count',equals:1}); break;
    case 'erxiang': if (!erxiangHandoff&&['pair','two-pair','three-kind'].includes(evaluated.type)) char('add-multiplier', new Rational(3n,2n), {kind:'hand-type-in',values:['pair','two-pair','three-kind']}); break;
    case 'laohuan': if(laohuanFind?.multiplier)activeChar(laohuanFindRational(laohuanFind.multiplier),'laohuan.find'); else if (!input.laohuanTrick&&(['straight','flush','straight-flush'].includes(evaluated.type))) char('add-heat', new Rational(120n), {kind:'hand-type-in',values:['straight','flush','straight-flush']}); break;
    case 'azao': if(azaoCharge){if(azaoCharge.multiplier)activeChar(azaoMultiplierRational(azaoCharge.multiplier));}else if (input.previousHandType !== null && input.previousHandType !== evaluated.type) char('add-multiplier', new Rational(1n)); break;
    case 'touye': if(touyeWager){if(touyeWager.multiplier)activeChar(touyeMultiplierRational(touyeWager.multiplier),'touye.'+touyeWager.outcome+(touyeWager.commit?'.'+touyeWager.commit.target:''));}else char('multiply-multiplier', input.wager ? (chance({n:1,d:2}) ? new Rational(2n) : new Rational(3n,4n)) : new Rational(23n,20n)); break;
    case 'xiemu': if(xiemuBurn){if(xiemuBurn.multiplier)activeChar(xiemuMultiplierRational(xiemuBurn.multiplier));}else if (input.handsBeforePlay === 1) char('multiply-multiplier', new Rational(2n)); break;
  }
  hook('jokerScore');
  const routeGrowth=routeProfile?r2RouteGrowthTrace(input.routeGrowth!,evaluated.type,input.boundedClear,input.tightBalance,input.balatroMath):undefined;
  if(routeGrowth)for(const family of r2RouteFamilies(evaluated.type).filter(f=>routeGrowth.factors[f]!==undefined)){
    const value=Rational.fromJSON(routeGrowth.factors[family]!);
    emit('routeGrowth',{sourceType:'rule',sourceDefinitionId:'route-growth',sourceInstanceId:input.runId},'route-factor',value,()=>{M=M.multiply(value);},{kind:'hand-type-in',values:R2_ROUTE_HAND_TYPES[family]},undefined,0,undefined,{reasonKey:`route-growth.${family}.factor`,routeFamily:family,resourceBefore:routeGrowth.before[family],resourceAfter:routeGrowth.before[family]});
  }
  if(boss?.definitionId!=='B08'&&input.characterId==='amo'&&input.amoScoreTiming==='after-joker'&&played.length===1)char('multiply-multiplier',new Rational(3n),{kind:'played-count',equals:1});
  if(assist){const value=new Rational(BigInt(assist.assistMultiplier));emit('characterScore',character,'multiply-multiplier',value,()=>{M=M.multiply(value);},{kind:'hand-type-in',values:[...AMO_ASSIST_TYPES]},undefined,0,undefined,{reasonKey:`amo.assist.${assist.assistKind}`});}
  deferredCharacter?.();
  if(exile?.use){
    exile.beforeScore=H.multiply(M).floor().toString();
    const factor=input.balatroMath?2n:input.heroBalance?3n:4n;
    exile.afterScore=(BigInt(exile.beforeScore)*factor).toString();
    emit('characterScore',character,'multiply-multiplier',new Rational(factor),()=>{M=M.multiply(new Rational(factor));},{kind:'always'},undefined,0,undefined,{reasonKey:'amo.exile'});
  }
  const final = exile?.use?BigInt(exile.afterScore!):H.multiply(M).floor();
  if (final < 0n) throw new ScoreFault('negative-score', events);
  emit('finalScore', rule, 'final-score', new Rational(final), () => {});
  resolvedFinal=final;
  if (policy.kind === 'rule') for (const card of active) {
    const effect = R2_ENHANCEMENTS.find(entry => entry.id === card.enhancement)?.effects.find(effect => effect.kind === 'chance-destroy');
    if (!effect || effect.kind !== 'chance-destroy') continue;
    const hit = chance(effect.probability), source = cardSource(card);
    emit('afterHand', source, 'glass-check', new Rational(hit ? 1n : 0n), () => {}, {kind:'always'}, card, 0, undefined,
      {reasonKey:`enhancement.${card.enhancement}.glass-check`});
    if (hit) emit('afterHand', source, 'destroy-card', new Rational(0n), () => {destroyedCardIds.push(card.id);}, {kind:'always'}, card, 0, undefined,
      {reasonKey:`enhancement.${card.enhancement}.destroy-card`});
  }
  hook('afterHand');
  return immutable({ ...(input.erxiangGroup?{erxiangGroup:true as const}:{}),...(laohuanFind?{laohuanFind}:{}),...(exile?{amoExile:exile}:{}),...(routeGrowth?{routeGrowth}:{}),...(erxiangHandoff?{erxiangHandoff}:{}),...(touyeWager?{touyeWager}:{}),...(input.laohuanTrick?{laohuanTrick:true as const}:{}),...(xiemuBurn?{xiemuBurn}:{}),...(azaoCharge?{azaoCharge}:{}),rulesVersion:'r2', rootId:input.rootId, handType:evaluated.type, level,
    sets:{playedIds:played.map(c=>c.id),scoringIds:evaluated.scoringIds,activeScoringIds:active.map(c=>c.id),heldIds:held.map(c=>c.id),...(exile?{discardedIds:exile.discardedIds}:{})},
    ...(input.amoScoreTiming==='assist-v1'?{sets:{playedIds:played.map(c=>c.id),scoringIds:evaluated.scoringIds,activeScoringIds:active.map(c=>c.id),heldIds:held.map(c=>c.id),assistConsumedIds:assist?.assistIds??[]},assist:assist?{ids:assist.assistIds,kind:assist.assistKind,multiplier:assist.assistMultiplier}:null}:{}),finalScore:final.toString(),accumulator:snapshot(),events,jokers:jokers.filter(j=>!destroyedJokerIds.includes(j.instanceId)),
    ...(rng ? {rng:rng.snapshot()} : {}),goldDelta,destroyedCardIds,destroyedJokerIds,cards,sourceJokers,bossContext,...(input.bossSuitRescue?{bossSuitRescue:input.bossSuitRescue}:{}) });
}

export type PublicRandomEffect =
  | {kind:'lucky-paper';perExecution:{multiplier:{probability:{n:number;d:number};value:Fraction};gold:{probability:{n:number;d:number};amount:number}};goldCapPerHand:number}
  | {kind:'glass-paper';probability:{n:number;d:number};timing:'after-final-score';checksPerActiveInstance:1}
  | {kind:'joker-heat';sourceDefinitionId:string;sourceInstanceId:string;probability:{n:number;d:number};value:Fraction;timing:'jokerScore'}
  | {kind:'wager';outcomes:{probability:{n:number;d:number};multiplier:Fraction}[]};
export interface ScorePreview {
  routeGrowth?:R2RouteGrowthTrace;
  handType:R2HandType; level:number; base:Accumulator; sets:ScoreTrace['sets'];
  /** With lucky, these are range endpoints, not an exhaustive outcome list. */
  breakdown:{minimum:Accumulator;maximum:Accumulator;events:readonly ScoreEvent[]};
  possibleScores:string[]; scoreRange:{minimum:string;maximum:string}; randomEffects:PublicRandomEffect[];
}

/** Positive score operations make forced low/high branches exact public bounds. */
export function previewR2Hand(input: PublicScoreInput): ScorePreview {
  const minimum = resolveScore(input, {kind:'preview',bound:'minimum'});
  const active = minimum.cards.filter(card => minimum.sets.activeScoringIds.includes(card.id));
  const lucky = active.some(card => card.enhancement === 'lucky-paper');
  const disabledJokers=new Set(r2ScoringDisabledJokerIds(minimum.bossContext.boss,minimum.sourceJokers,input.definitions,minimum.bossContext.sealedJokerIds,minimum.bossContext.challengeDisabledJokerId));
  const chanceJokers=input.jokers.filter(joker=>!disabledJokers.has(joker.instanceId)).flatMap(joker=>input.definitions.find(definition=>definition.id===joker.definitionId)!.hooks
    .filter(hook=>hook.phase==='jokerScore').flatMap(hook=>hook.operations.filter(operation=>operation.kind==='chance-add-heat')
      .map(operation=>({joker,operation}))));
  const randomScore=lucky||input.wager||chanceJokers.length>0;
  const maximum = randomScore ? resolveScore(input, {kind:'preview',bound:'maximum'}) : minimum;
  const randomEffects:PublicRandomEffect[] = [];
  if (lucky) {
    const effects = R2_ENHANCEMENTS.find(entry => entry.id === 'lucky-paper')!.effects;
    const multiplier = effects.find(effect => effect.kind === 'chance-add-multiplier')!;
    const gold = effects.find(effect => effect.kind === 'chance-add-gold')!;
    if (multiplier.kind !== 'chance-add-multiplier' || gold.kind !== 'chance-add-gold') throw new Error('invalid-lucky-contract');
    randomEffects.push({kind:'lucky-paper',perExecution:{multiplier:{probability:multiplier.probability,value:multiplier.value},
      gold:{probability:gold.probability,amount:gold.amount}},goldCapPerHand:gold.capPerHand});
  }
  if (active.some(card => card.enhancement === 'glass-paper')) {
    const glass = R2_ENHANCEMENTS.find(entry => entry.id === 'glass-paper')!.effects.find(effect => effect.kind === 'chance-destroy')!;
    if (glass.kind !== 'chance-destroy') throw new Error('invalid-glass-contract');
    randomEffects.push({kind:'glass-paper',probability:glass.probability,timing:'after-final-score',checksPerActiveInstance:1});
  }
  if (input.wager) randomEffects.push({kind:'wager',outcomes:[
    {probability:{n:1,d:2},multiplier:{n:'3',d:'4'}},{probability:{n:1,d:2},multiplier:{n:'2',d:'1'}},
  ]});
  for(const {joker,operation} of chanceJokers)if(operation.kind==='chance-add-heat')randomEffects.push({kind:'joker-heat',
    sourceDefinitionId:joker.definitionId,sourceInstanceId:joker.instanceId,probability:operation.probability,value:operation.value,timing:'jokerScore'});
  return immutable({...(minimum.routeGrowth?{routeGrowth:minimum.routeGrowth}:{}),handType:minimum.handType,level:minimum.level,base:minimum.events.filter(event=>event.phase==='base').at(-1)!.after,sets:minimum.sets,
    breakdown:{minimum:minimum.accumulator,maximum:maximum.accumulator,events:minimum.events},
    possibleScores:randomScore ? [minimum.finalScore,maximum.finalScore] : [minimum.finalScore],
    scoreRange:{minimum:minimum.finalScore,maximum:maximum.finalScore},randomEffects});
}
