import {r2HouseProfile,isR2BoundedClear,isR2CoreBuild,isR2FreshRestock,isR2TightBalance,isR2BalatroMath,R2_ROUTE_STARTERS,type R2OpeningRoute} from './r2GroupUpgrade';
import {isR2VoiceChoice,isR2ToolSupply,isR2BasicChoice,isR2SuitChoice,r2BasicChoiceIds,R2_BASIC_TOOL_IDS} from './r2GroupUpgrade';
import {r2JokerDefinitionsForContext,type R2ContentIdentity} from './r2ContentProfiles';
import {R2_JOKERS,readR2Modifiers,supportsR2Joker,type R2JokerDefinition,type R2JokerInstance} from '../content/r2Schema';
import {R2_EDITIONS,R2_LONG_TERM_ITEMS,R2_TOOLS,R2_TOOL_CATALOG,type R2Edition,type R2ToolDefinition} from '../content/r2Tools';
import type {SeededRng} from '../core/SeededRng';
import type {R2RunState} from './r2Run';
import {r2RunModeConfig,R2_MODE_CATALOG,type R2ModeConfig,type R2ModeSelection} from '../content/r2Modes';
import {r2ConsumableCapacity,r2HandLimit,r2HandsBudget,r2ItemAmount,r2JokerCapacity} from './r2Resources';
import {r2ItemSupported,r2ToolAllowed} from './r2ToolRuntime';
import {r2StageSpec} from './r2Chapter';
import {r2S04Issue} from './r2S04';
export const R2_ECONOMY={initialGold:6,shelfSlots:3,prices:{common:4,uncommon:6,rare:8},weights:{common:5,uncommon:3,rare:2},rerollStart:2,rerollCap:10} as const;
export interface R2Offer {offerId:string;definitionId:string;price:number;consumed:boolean;edition?:R2Edition}
export type R2BasicPurchase={definitionId:string;commandId:string;paidPrice:number;seq:number;handType?:never;levelBefore?:never}|{definitionId:'T01';commandId:string;paidPrice:number;seq:number;handType:import('./evaluateR2').R2HandType;levelBefore:number};
export interface R2BasicChoice {shopSeq:number;purchase:null|R2BasicPurchase}
export interface R2ShopState {visitIndex:number;rerollCount:number;freeRerolls:number;purchases:number;soldJoker:boolean;offers:R2Offer[];toolOffers:R2Offer[];itemOffers:R2Offer[];basicChoice?:R2BasicChoice}
interface PurchaseContext extends R2ContentIdentity {purchaseCoupons:number;jokers?:readonly R2JokerInstance[];longTermItems?:readonly string[];shop?:Pick<R2ShopState,'purchases'>|null}
export function getR2Joker(id:string,identity:R2ContentIdentity={}):R2JokerDefinition {
  const definition=r2JokerDefinitionsForContext(identity).find(d=>d.id===id);if(!definition)throw new Error(`unknown-joker: ${id}`);return definition;
}
export const r2Price=(id:string,edition:R2Edition='none',identity:R2ContentIdentity={}):number=>R2_ECONOMY.prices[getR2Joker(id,identity).rarity]+(id==='a11'&&r2HouseProfile(identity)?1:0)+R2_EDITIONS.find(row=>row.id===edition)!.priceDelta;
export const r2InitialGold=(config:Pick<R2ModeConfig,'mode'|'difficulty'|'initialGold'>,identity:R2ContentIdentity):number=>config.mode==='standard'&&isR2TightBalance(identity)?([5,5,4,4] as const)[config.difficulty]:config.initialGold;
export const r2StageClearBaseGold=(state:R2ContentIdentity&{mode?:unknown;difficulty?:unknown},stageInChapter:number):number=>state.mode==='standard'&&isR2TightBalance(state)?((Number(state.difficulty)>=1?[0,4,5]:[3,4,5]) as readonly number[])[stageInChapter]:[4,5,7][stageInChapter];
export const r2ProgramGoldAmount=(state:R2ContentIdentity&{mode?:unknown},baseAmount:number):number=>state.mode==='standard'&&isR2TightBalance(state)?Math.min(baseAmount,3):baseAmount;
export const r2RerollBounds=(config:Pick<R2ModeConfig,'mode'|'difficulty'|'reroll'>,identity:R2ContentIdentity):{start:number;cap:number}=>config.mode==='standard'&&isR2TightBalance(identity)?(config.difficulty===3?{start:5,cap:13}:{start:4,cap:12}):{start:config.reroll.start,cap:config.reroll.cap};
/** The first shelf's ordinary chosen starter is the one price anchored to the opening purse. */
export function r2ShelfPrice(id:string,edition:R2Edition|undefined,state:R2ContentIdentity&{mode?:unknown;difficulty?:unknown;openingRoute?:unknown},visit:number,rerolls:number):number {
 const normal=r2Price(id,edition,state);
 if(visit!==0||rerolls!==0||(edition??'none')!=='none'||state.mode!=='standard'||!isR2FreshRestock(state))return normal;
 if(typeof state.openingRoute!=='string'||!Object.hasOwn(R2_ROUTE_STARTERS,state.openingRoute)||R2_ROUTE_STARTERS[state.openingRoute as R2OpeningRoute]!==id)return normal;
 const diff=R2_MODE_CATALOG.difficulties.find(d=>d.id===state.difficulty);
 const initialGold=diff?r2InitialGold({mode:'standard',difficulty:diff.id,initialGold:diff.initialGold},state):normal;
 return Math.min(normal,initialGold);
}
export const r2ToolPrice=(id:string,identity:R2ContentIdentity={}):number=>isR2ToolSupply(identity)&&R2_BASIC_TOOL_IDS.includes(id)?2:R2_TOOLS.find(row=>row.id===id)!.price;
export const r2ToolShelfCapacity=(identity:R2ContentIdentity):number=>isR2ToolSupply(identity)?2:1;
export const r2ItemPrice=(id:string):number=>R2_LONG_TERM_ITEMS.find(row=>row.id===id)!.price;
export const r2PurchaseDiscount=(state:PurchaseContext):number=>(state.purchaseCoupons>0?2:0)+(state.shop?.purchases===0?readR2Modifiers(state.jokers??[],r2JokerDefinitionsForContext(state)).firstPurchaseDiscount+R2_LONG_TERM_ITEMS.reduce((sum,item)=>sum+(state.longTermItems?.includes(item.id)&&item.operation.kind==='first-purchase-discount'?item.operation.amount:0),0):0);
export const r2PurchasePrice=(state:PurchaseContext,offer:R2Offer):number=>Math.max(1,offer.price-r2PurchaseDiscount(state));
export const salePrice=(paidPrice:number):number=>Math.max(1,Math.floor(paidPrice/2));
export const rerollPrice=(count:number):number=>Math.min(R2_ECONOMY.rerollCap,R2_ECONOMY.rerollStart+count);
export function r2PaidRerollPrice(state:R2ModeSelection&R2ContentIdentity&Pick<R2RunState,'shop'|'longTermItems'>):number {
  const {start,cap}=r2RerollBounds(r2RunModeConfig(state),state);
  return Math.max(1,Math.min(cap,start+state.shop!.rerollCount)-R2_LONG_TERM_ITEMS.reduce((sum,item)=>sum+(state.longTermItems.includes(item.id)&&item.operation.kind==='paid-reroll-discount'?item.operation.amount:0),0));
}
export const r2Pool=(owned:readonly string[],excluded:readonly string[]=[],identity:R2ContentIdentity={}):R2JokerDefinition[]=>r2JokerDefinitionsForContext(identity).filter(d=>!owned.includes(d.id)&&!excluded.includes(d.id)&&supportsR2Joker(d));
function pick<T>(rng:SeededRng,pool:readonly T[],weight:(entry:T)=>number):T {
  let ticket=rng.integer(1,pool.reduce((sum,row)=>sum+weight(row),0));
  for(const row of pool){ticket-=weight(row);if(ticket<=0)return row;}
  throw new Error('invalid-weighted-pool');
}
export function drawR2Shelf(rng:SeededRng,pool:readonly R2JokerDefinition[],initialGold?:number,slots:number=R2_ECONOMY.shelfSlots):string[] {
  const available=[...pool],shelf:R2JokerDefinition[]=[];
  while(available.length&&shelf.length<slots){const definition=pick(rng,available,d=>R2_ECONOMY.weights[d.rarity]);shelf.push(definition);available.splice(available.indexOf(definition),1);}
  if(initialGold!==undefined&&shelf.length&&!shelf.some(d=>R2_ECONOMY.prices[d.rarity]<=initialGold)){
    const affordable=pool.filter(d=>R2_ECONOMY.prices[d.rarity]<=initialGold&&!shelf.includes(d));
    if(affordable.length)shelf[shelf.length-1]=pick(rng,affordable,d=>R2_ECONOMY.weights[d.rarity]);
  }
  return shelf.map(d=>d.id);
}
export const drawR2Edition=(rng:SeededRng):R2Edition=>pick(rng,R2_EDITIONS,row=>row.shopWeight).id;
export const usesPaidRestock=(state:R2RunState):boolean=>state.mode==='standard'&&isR2FreshRestock(state);
function newStock(state:R2RunState,pool:readonly R2JokerDefinition[]){
  const seen=new Set(state.shop?.offers.map(o=>o.definitionId));
  return pool.filter(d=>!seen.has(d.id));
}
export function minimumRestockPrice(state:R2RunState):number|undefined{
  const pool=r2Pool(state.jokers.map(j=>j.definitionId),state.safetyNetUsed?['f07']:[],state);
  const slots=R2_ECONOMY.shelfSlots+r2ItemAmount(state,'joker-offer-count');
  const fresh=newStock(state,pool),eligible=fresh.length>=slots?fresh:pool,discount=r2PurchaseDiscount(state);
  if(eligible.length)return Math.max(1,Math.min(...eligible.map(d=>r2Price(d.id,undefined,state)))-discount);
}
export function shelfOffers(rng:SeededRng,ids:readonly string[],prefix:string,state:R2RunState):R2Offer[]{
  return ids.map((id,slot)=>{const edition=drawR2Edition(rng);return {offerId:prefix+'/joker/'+slot,definitionId:id,price:r2Price(id,edition,state),edition,consumed:false};});
}
export function paidRestockOffers(state:R2RunState,rng:SeededRng,pool:readonly R2JokerDefinition[],slots:number,prefix:string):R2Offer[]{
  const fresh=newStock(state,pool),ids=drawR2Shelf(rng,fresh,undefined,slots);
  if(ids.length<slots){
    const used=new Set(ids);ids.push(...drawR2Shelf(rng,pool.filter(d=>!used.has(d.id)),undefined,slots-ids.length));
  }
  const offers=shelfOffers(rng,ids,prefix,state);
  if(!offers.length||offers.some(o=>r2PurchasePrice(state,o)<=state.gold))return offers;

  // Preserve every natural edition unless it prices the whole shelf out of reach.
  const discount=r2PurchaseDiscount(state),affordable=(id:string)=>Math.max(1,r2Price(id,undefined,state)-discount)<=state.gold;
  let slot=offers.find(o=>affordable(o.definitionId));
  if(!slot){
    const eligible=(fresh.length>=slots?fresh:pool).filter(d=>affordable(d.id));
    if(!eligible.length)return offers;
    slot=offers[offers.length-1];slot.definitionId=pick(rng,eligible,d=>R2_ECONOMY.weights[d.rarity]).id;
  }
  slot.edition='none';slot.price=r2Price(slot.definitionId,undefined,state);
  return offers;
}
/** Acquisition checks use public persistent targets. Buying a tool never applies its additional use cost. */
export function r2ToolAcquisitionPool(state:R2RunState):R2ToolDefinition[] {
  const live=state.deckInstances.filter(card=>!state.destroyedIds.includes(card.id)),limits=R2_TOOL_CATALOG.limits;
  const floor=state.longTermItems.includes('U08')?limits.minimalDeckFloor:limits.deckDeletionFloor;
  const config=r2RunModeConfig(state),discovered=Object.values(state.handLevels),nextStage=!!r2StageSpec(state.stageIndex,state.tourMode,state.difficulty,isR2BoundedClear(state),isR2CoreBuild(state),isR2TightBalance(state),isR2BalatroMath(state));
  return R2_TOOLS.filter(tool=>{
    if(!r2ToolAllowed(state,tool.id)||!tool.shopWeight)return false;
    const op=tool.operation;
    switch(op.kind){
      case 'upgrade-hand':return op.handType===undefined?discovered.some(level=>level!<limits.handLevelMaximum):Object.hasOwn(state.handLevels,op.handType)&&state.handLevels[op.handType]!<limits.handLevelMaximum;
      case 'delete-cards':return live.length>floor;
      case 'set-suit':return live.some(card=>card.suit!==op.suit);
      case 'copy-card':return live.some(card=>config.enhancementsAllowed||card.enhancement===undefined)&&live.length+op.copies<=limits.deckMaximum&&(op.copies===1||nextStage&&state.spectralModifiers.handsPenalty<limits.spectralHandsPenaltyMaximum&&r2HandsBudget(state)>limits.handsMinimum);
      case 'shift-rank':return live.some(card=>op.delta>0?card.rank<op.maximum:card.rank>op.minimum);
      case 'set-enhancement':return live.some(card=>card.enhancement!==op.enhancement);
      case 'restore-discard':return true;
      case 'add-gold':return true;
      case 'free-reroll':return r2Pool(state.jokers.map(j=>j.definitionId),state.safetyNetUsed?['f07']:[],state).length>0;
      case 'random-enhancement':return live.length>floor&&live.some(card=>card.enhancement===undefined);
      case 'random-edition':return live.some(card=>(card.edition??'none')==='none')||state.jokers.some(j=>(j.edition??'none')==='none');
      case 'set-deck-suit':return !r2S04Issue(state)&&live.length>0&&nextStage&&state.spectralModifiers.handPenalty<limits.spectralHandPenaltyMaximum&&r2HandLimit(state)>limits.handMinimum&&r2HandLimit({...state,spectralModifiers:{...state.spectralModifiers,handPenalty:state.spectralModifiers.handPenalty+1}})===r2HandLimit(state)-1;
      case 'exchange-hand-levels':return Object.entries(state.handLevels).some(([gain,level])=>level!<=op.targetMaximumBefore&&Object.entries(state.handLevels).some(([loss,value])=>loss!==gain&&value!>=op.donorMinimumBefore));
      case 'rare-joker-reward':return state.jokers.length<r2JokerCapacity(state)&&r2Pool(state.jokers.map(j=>j.definitionId),state.safetyNetUsed?['f07']:[],state).some(d=>d.rarity==='rare');
      case 'set-joker-edition':return state.jokers.length>=2&&state.jokers.some(j=>j.edition!==op.edition&&state.consumables.length<=r2ConsumableCapacity(state));
      case 'clear-deck-specials':return !state.spectralModifiers.cleanSlateBonus&&nextStage&&live.filter(card=>card.enhancement!==undefined||(card.edition??'none')!=='none').length>=op.minimumModifiedCards&&r2HandLimit({...state,spectralModifiers:{...state.spectralModifiers,cleanSlateBonus:1}})===r2HandLimit(state)+1;
    }
  });
}
/** Public persistent legality; voice choice remains independent of same-name random stock. */
export function r2BasicChoicePool(state:R2RunState):R2ToolDefinition[]{
 if(!isR2BasicChoice(state)||state.phase!=='shop'||!state.shop||state.shop.basicChoice?.purchase)return [];
 return r2ToolAcquisitionPool(state).filter(t=>r2BasicChoiceIds(state).includes(t.id)&&((isR2VoiceChoice(state)&&t.id==='T13')||!state.shop!.toolOffers.some(o=>o.definitionId===t.id)));
}
export function drawR2Tool(rng:SeededRng,pool:readonly R2ToolDefinition[]):string|undefined {
  const families=Object.entries(R2_TOOL_CATALOG.acquisition.familyWeights).filter(([family])=>pool.some(tool=>tool.family===family));
  if(!families.length)return undefined;
  const family=pick(rng,families,entry=>entry[1])[0];
  return pick(rng,pool.filter(tool=>tool.family===family),tool=>tool.shopWeight).id;
}
export function drawR2Items(rng:SeededRng,owned:readonly string[],count:number):string[] {
  if(owned.length>=R2_TOOL_CATALOG.limits.longTermSlots)return [];
  const available=R2_LONG_TERM_ITEMS.filter(item=>r2ItemSupported(item.id)&&!owned.includes(item.id)),ids:string[]=[];
  while(available.length&&ids.length<count){const item=pick(rng,available,row=>row.shopWeight);ids.push(item.id);available.splice(available.indexOf(item),1);}
  return ids;
}

/** The basic shelf never turns an empty legal pool into a different product or a reroll. */
export function drawR2BasicTool(rng:SeededRng,pool:readonly R2ToolDefinition[],excluded?:string):string|undefined {
 const eligible=pool.filter(tool=>R2_BASIC_TOOL_IDS.includes(tool.id)&&tool.id!==excluded);
 return eligible.length?pick(rng,eligible,tool=>tool.shopWeight).id:undefined;
}
export function r2BasicToolShelfStatus(state:R2RunState):string|undefined {
 const basicPrice=isR2TightBalance(state)?3:2;
 if(isR2BasicChoice(state)&&state.shop)return state.shop.basicChoice?.purchase?'基础改牌已售罄 · 刷新不重开，下一店恢复':isR2SuitChoice(state)?isR2VoiceChoice(state)?`改牌${basicPrice}金／染色或留声纸4金 · 共选1件 · 每店一次`:`改牌${basicPrice}金／染色4金 · 共选1件 · 每店一次`:`基础改牌 · 自选1件 · 每店一次，标价${basicPrice}金`;
 if(!isR2ToolSupply(state)||!state.shop)return;
 const basic=state.shop.toolOffers.find(offer=>offer.offerId.endsWith('/tool/1'));
 return basic?basic.consumed?'基础改牌已售罄 · 本店不补货':'基础改牌 2 金 · 买后不补货':state.shop.toolOffers.some(offer=>R2_BASIC_TOOL_IDS.includes(offer.definitionId))?'无其他合法且不同的基础工具；保留现有货品':'当前没有合法基础改牌工具；该位缺货';
}
