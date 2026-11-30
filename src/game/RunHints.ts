import type {PlayingCard} from '../cards/types';
import type {R2RunState} from '../domain/r2Run';
import {readR2Modifiers,type R2JokerInstance} from '../content/r2Schema';
import {R2_TOOLS,R2_TOOL_CATALOG,type R2ToolDefinition} from '../content/r2Tools';
import {R2_HAND_TYPES,type R2HandType} from '../domain/evaluateR2';
import {r2RunModeConfig} from '../content/r2Modes';
import {r2JokerDefinitionsFor} from '../domain/r2ContentProfiles';
import {r2ScoringDisabledJokerIds} from '../domain/scoreR2';
import {r2DiscardCost,r2InterestCap,r2UsesAssist,R2_RESOURCE_CONTRACT} from '../domain/r2Run';
import {r2AssistAvailability} from '../domain/r2Assist';
import {usesAmoExile,amoExileRequiresKing} from '../domain/r2AmoExile';
import {usesErxiangHandoff,erxiangHandoffLimit} from '../domain/r2ErxiangHandoff';
import {usesAzaoCharge} from '../domain/r2AzaoCharge';
import {usesXiemuBurn,xiemuTiersFor} from '../domain/r2XiemuBurn';
import {usesTouyeNewCore,usesTouyeWager} from '../domain/r2TouyeWager';
import {usesLaohuanFind} from '../domain/r2LaohuanFind';
import {usesLaohuanRefill,laohuanRefillRepeats,laohuanRefillUsed} from '../domain/r2LaohuanRefill';
import {r2CardSpecialsAllowed,r2ToolAllowed,r2ToolSupported} from '../domain/r2ToolRuntime';
import {ownedOrderReversed} from './OwnedJokerDragVisual';
import {cardDefinitionName} from './tangsongCardNames';
import {characterForRun} from './CharacterRunCopy';
import {touyeChoice} from './TouyeWagerCopy';
import type {GentleHintsStore} from './RunHintsPreferences';

export type RunHintKind='final-hands'|'joker-order'|'chapter4-shop';

export interface RunHint {
  kind:RunHintKind;
  scopeKey:string;
  title:string;
  body:string;
  acknowledgeOrder?:boolean;
}

export interface JokerMultRole {
  hasAdd:boolean;
  hasMul:boolean;
  hasAnyMul:boolean;
}

export interface JokerOrderSuggestion {
  reversed:boolean;
  mulCardName:string;
  addCardName:string;
  mulIndex:number;
  addIndex:number;
}

export interface UnusedHeroSkillInfo {
  heroName:string;
  skillName:string;
  /** Present for Wencheng (azao) when accumulated charge layers can be released. */
  charge?:number;
}

export type GentleHintPrefs=Pick<GentleHintsStore,'enabled'|'isDismissed'|'isOrderAcknowledged'>;

const MUL_OPS=new Set(['multiply-multiplier','read-coefficient','rescue-multiplier']);

/** Read-only classification of an owned joker's multiplier operations and edition. */
export function classifyJokerMultRole(run:R2RunState,joker:R2JokerInstance):JokerMultRole {
  const definition=r2JokerDefinitionsFor(run).find(d=>d.id===joker.definitionId);
  let hasAdd=joker.edition==='holographic';
  let hasMul=joker.edition==='polychrome';
  let hasAnyMul=hasMul;
  if(definition){
    for(const hook of definition.hooks){
      for(const op of hook.operations){
        if(MUL_OPS.has(op.kind)){
          if(hook.phase==='jokerScore')hasMul=true;
          if(hook.phase==='jokerScore'||hook.phase==='onCardScore'||hook.phase==='onHeldCard')hasAnyMul=true;
        }
        if(hook.phase==='jokerScore'&&(op.kind==='add-multiplier'||(op.kind==='read-growth'||op.kind==='consume-growth')&&op.target==='multiplier')){
          hasAdd=true;
        }
      }
    }
  }
  return {hasAdd,hasMul,hasAnyMul};
}

/** Public-state check: whether the committed build already has a multiplicative source. */
export function hasMultiplicativeBuildSource(run:R2RunState):boolean {
  if(run.jokers.some(joker=>classifyJokerMultRole(run,joker).hasAnyMul))return true;
  let cardMultSources=0;
  for(const card of run.deckInstances){
    if(run.destroyedIds.includes(card.id))continue;
    if(card.enhancement==='glass-paper'||card.edition==='polychrome')cardMultSources++;
    if(cardMultSources>=3)return true;
  }
  return false;
}

/** Whether B13 reversed jokerScore order applies to the current active/lost stage or upcoming shop boss. */
export function isOrderReversedForRun(run:R2RunState):boolean {
  if(run.phase==='run-lost'||run.phase==='await-input'||run.phase==='pending-refill'){
    return run.stage?.boss?.definitionId==='B13';
  }
  return ownedOrderReversed(run);
}

/** True when Qin Qiong has locked a pending wager that blocks reordering and tool use until next play. */
function isTouyeWagerLocked(run:R2RunState):boolean {
  return usesTouyeWager(run)&&run.stage?.touyeWager?.resolution==='pending';
}

/** Detect owned joker ordering where a ×倍率 card executes before a +倍率 card, respecting Boss B13. */
export function findSuboptimalJokerOrder(run:R2RunState):JokerOrderSuggestion|undefined {
  if(run.jokers.length<2)return undefined;
  const definitions=r2JokerDefinitionsFor(run);
  const activeStage=['await-input','pending-refill','run-lost'].includes(run.phase)&&run.stage;
  const disabled=new Set<string>();
  if(activeStage&&run.stage){
    for(const id of r2ScoringDisabledJokerIds(run.stage.boss,run.jokers,definitions,run.stage.sealedJokerIds))disabled.add(id);
    if(run.stage.challengeDisabledJokerId){
      for(const joker of run.jokers)if(joker.definitionId===run.stage.challengeDisabledJokerId)disabled.add(joker.instanceId);
    }
  }else if(run.chapterDisabledJokerId){
    for(const joker of run.jokers)if(joker.definitionId===run.chapterDisabledJokerId)disabled.add(joker.instanceId);
  }
  const entries=run.jokers.map((joker,index)=>{
    const definition=definitions.find(d=>d.id===joker.definitionId);
    const role=classifyJokerMultRole(run,joker);
    return {index,instanceId:joker.instanceId,name:definition?cardDefinitionName(definition):joker.definitionId,...role};
  }).filter(entry=>!disabled.has(entry.instanceId));
  if(entries.length<2)return undefined;
  const reversed=isOrderReversedForRun(run);
  const ordered=reversed?[...entries].reverse():entries;
  for(let i=0;i<ordered.length-1;i++){
    const earlier=ordered[i];
    if(!earlier.hasMul)continue;
    for(let j=i+1;j<ordered.length;j++){
      const later=ordered[j];
      if(!later.hasAdd)continue;
      // Skip only when both cards are hybrid (+ and ×), where relative advantage depends on runtime values.
      if(earlier.hasAdd&&earlier.hasMul&&later.hasAdd&&later.hasMul)continue;
      return {
        reversed,
        mulCardName:earlier.name,
        addCardName:later.name,
        mulIndex:earlier.index,
        addIndex:later.index,
      };
    }
  }
  return undefined;
}

function handCardsFor(run:R2RunState):PlayingCard[] {
  return run.handOrder.map(id=>run.deckInstances.find(card=>card.id===id)).filter((c):c is PlayingCard=>!!c);
}

function canFormStraightRun(cards:readonly PlayingCard[],minLen:number,disabledIds?:ReadonlySet<string>):boolean {
  const byRank=new Map<number,PlayingCard[]>();
  const add=(rank:number,card:PlayingCard)=>{const list=byRank.get(rank);if(list)list.push(card);else byRank.set(rank,[card]);};
  for(const card of cards){add(card.rank,card);if(card.rank===14)add(1,card);}
  const ranks=[...byRank.keys()].sort((a,b)=>a-b);
  let start=0;
  for(let i=0;i<=ranks.length;i++){
    if(i===ranks.length||(i>start&&ranks[i]!==ranks[i-1]+1)){
      if(i-start>=minLen){
        if(!disabledIds)return true;
        // Any window of length minLen containing at least one non-disabled card qualifies.
        for(let w=start;w<=i-minLen;w++){
          for(let k=w;k<w+minLen;k++){
            if(byRank.get(ranks[k])!.some(c=>!disabledIds.has(c.id)))return true;
          }
        }
      }
      start=i;
    }
  }
  return false;
}

function canFormPairOrHigherWithActiveCard(cards:readonly PlayingCard[],disabledIds:readonly string[],rules:{fourStraight:boolean;fourFlush:boolean}):boolean {
  const disabled=new Set(disabledIds);
  const byRank=new Map<number,PlayingCard[]>(),bySuit=new Map<string,PlayingCard[]>();
  for(const card of cards){
    const r=byRank.get(card.rank);if(r)r.push(card);else byRank.set(card.rank,[card]);
    const s=bySuit.get(card.suit);if(s)s.push(card);else bySuit.set(card.suit,[card]);
  }
  for(const group of byRank.values())if(group.length>=2&&group.some(c=>!disabled.has(c.id)))return true;
  const flushMin=rules.fourFlush?4:5;
  for(const group of bySuit.values())if(group.length>=flushMin&&group.some(c=>!disabled.has(c.id)))return true;
  return canFormStraightRun(cards,rules.fourStraight?4:5,disabled);
}

function canFormTwoPairOrHigher(cards:readonly PlayingCard[],rules:{fourStraight:boolean;fourFlush:boolean}):boolean {
  const rankCounts=new Map<number,number>(),suitCounts=new Map<string,number>();
  for(const card of cards){
    rankCounts.set(card.rank,(rankCounts.get(card.rank)??0)+1);
    suitCounts.set(card.suit,(suitCounts.get(card.suit)??0)+1);
  }
  let pairs=0;
  for(const count of rankCounts.values()){
    if(count>=3)return true;
    if(count>=2)pairs++;
  }
  if(pairs>=2)return true;
  const flushMin=rules.fourFlush?4:5;
  for(const count of suitCounts.values())if(count>=flushMin)return true;
  return canFormStraightRun(cards,rules.fourStraight?4:5);
}

function hasReadyLaohuanFindBatch(run:R2RunState):boolean {
  const stage=run.stage,batch=stage?.laohuanFindBatch;
  if(!stage||!batch||batch.length<2)return false;
  const inHand=new Set(run.handOrder),disabled=new Set(stage.disabledIds);
  const rankCounts=new Map<number,number>();
  for(const id of batch){
    if(!inHand.has(id)||disabled.has(id))continue;
    const card=run.deckInstances.find(c=>c.id===id);
    if(!card)continue;
    const next=(rankCounts.get(card.rank)??0)+1;
    if(next>=2)return true;
    rankCounts.set(card.rank,next);
  }
  return false;
}

const HAND_RESHAPE_OPS=new Set(['restore-discard','set-suit','shift-rank']);

function hasHandReshapingConsumable(run:R2RunState):boolean {
  if(run.phase!=='await-input'||!run.stage||run.pendingRefill||isTouyeWagerLocked(run)||run.stage.wagerSelected)return false;
  return run.consumables.some(item=>{
    const tool=R2_TOOLS.find(candidate=>candidate.id===item.definitionId);
    return !!tool&&HAND_RESHAPE_OPS.has(tool.operation.kind)&&isTableConsumableUsable(run,tool);
  });
}

/** Public-state check: whether this hero's active skill is still unused and genuinely usable this stage. */
export function hasUnusedHeroSkill(run:R2RunState):UnusedHeroSkillInfo|undefined {
  if(run.phase!=='await-input'||!run.stage||run.pendingRefill)return undefined;
  if(!r2RunModeConfig(run).characterAbilityEnabled)return undefined;
  const stage=run.stage,bossId=stage.boss?.definitionId;
  const hero=characterForRun(run);
  const info=(skillName=hero.passiveName,charge?:number):UnusedHeroSkillInfo=>({heroName:hero.name,skillName,...(charge===undefined?{}:{charge})});
  const discardGold=bossId==='B07'?1:0;
  const canDiscard=run.handOrder.length>0&&stage.discardsLeft>=r2DiscardCost(run)&&run.gold>=discardGold&&run.drawPile.length>0;
  const handCards=handCardsFor(run);
  const modifiers=readR2Modifiers(run.jokers,r2JokerDefinitionsFor(run));
  const handRules={fourStraight:modifiers.fourStraight,fourFlush:modifiers.fourFlush};
  const canAdjustHand=()=>canDiscard||hasHandReshapingConsumable(run);

  if(usesAmoExile(run)){
    if(bossId==='B08'||stage.amoExileUsed||run.handOrder.length<2)return undefined;
    if(amoExileRequiresKing(run)){
      const hasKingInHand=handCards.some(card=>card.rank===13);
      if(!hasKingInHand&&!canDiscard)return undefined;
    }
    return info();
  }
  if(r2UsesAssist(run)){
    return bossId!=='B08'&&r2AssistAvailability(run).available?info():undefined;
  }
  if(usesErxiangHandoff(run)){
    if(bossId==='B08')return undefined;
    const limit=erxiangHandoffLimit(run);
    const usedCount=limit===2?(stage.erxiangHandoffUses??0):(stage.erxiangHandoffUsed?1:0);
    if(usedCount>=limit)return undefined;
    if(!canAdjustHand()&&!canFormPairOrHigherWithActiveCard(handCards,stage.disabledIds,handRules))return undefined;
    return info();
  }
  if(usesAzaoCharge(run)){
    if(bossId==='B08')return undefined;
    const charge=stage.azaoCharge?.charge??0;
    if(charge<=0)return undefined;
    if(!canAdjustHand()&&!canFormTwoPairOrHigher(handCards,handRules))return undefined;
    return info(hero.passiveName,charge);
  }
  if(usesXiemuBurn(run)){
    if(bossId==='B08'||stage.xiemuBurnUsed)return undefined;
    const minCost=xiemuTiersFor(run)[0]?.cost??Infinity;
    if(run.gold<minCost)return undefined;
    if(!canAdjustHand()&&!canFormTwoPairOrHigher(handCards,handRules))return undefined;
    return info();
  }
  if(usesTouyeWager(run)){
    if(bossId==='B08'||stage.touyeWager?.resolution!=='unused'||!canDiscard)return undefined;
    if(!usesTouyeNewCore(run)&&!touyeChoice(run,[run.handOrder[0]]).choices.some(choice=>choice.available))return undefined;
    return info();
  }
  if(run.characterId==='touye'){
    if(bossId==='B08'||stage.wagerUsed||stage.wagerSelected)return undefined;
    return info();
  }
  if(usesLaohuanFind(run)){
    if(bossId==='B08'||stage.laohuanFindUsed)return undefined;
    if(hasReadyLaohuanFindBatch(run))return info('寻得');
    const maxRefillGap=Math.max(0,stage.handLimit-run.handOrder.length)+Math.min(5,run.handOrder.length);
    const canRefillToFind=(laohuanRefillRepeats(run)||!laohuanRefillUsed(run))&&canDiscard&&run.drawPile.length>=2&&maxRefillGap>=2;
    return canRefillToFind?info('寻得'):undefined;
  }
  if(usesLaohuanRefill(run)&&!laohuanRefillRepeats(run)){
    if(laohuanRefillUsed(run))return undefined;
    return canDiscard?info():undefined;
  }
  return undefined;
}

function isTableConsumableUsable(run:R2RunState,tool:R2ToolDefinition):boolean {
  if(!r2ToolSupported(tool.id)||!r2ToolAllowed(run,tool.id))return false;
  if(!tool.phases.includes('await-input'))return false;
  const stage=run.stage;if(!stage)return false;
  const limits=R2_TOOL_CATALOG.limits;
  for(const cost of tool.costs){
    if(cost.kind==='gold'&&run.gold<cost.amount)return false;
    if(cost.kind==='all-gold'&&run.gold<cost.minimum)return false;
    if(cost.kind==='permanent-hands-penalty'||cost.kind==='permanent-hand-penalty')return false;
  }
  const handCards=run.handOrder.map(id=>run.deckInstances.find(card=>card.id===id)).filter((c):c is NonNullable<typeof c>=>!!c);
  const liveCount=run.deckInstances.length-run.destroyedIds.length;
  const floor=run.longTermItems.includes('U08')?limits.minimalDeckFloor:limits.deckDeletionFloor;
  const op=tool.operation;
  switch(op.kind){
    case 'restore-discard':
      return stage.discardsLeft<stage.initialDiscards&&stage.discardGained+op.amount<=R2_RESOURCE_CONTRACT.discardGainMaximum;
    case 'add-gold':
      return Number.isSafeInteger(run.gold+op.amount);
    case 'upgrade-hand': {
      if(tool.target.kind==='discovered-hand'&&tool.target.selection==='fixed'&&op.handType){
        const level=run.handLevels[op.handType];
        return level!==undefined&&level<limits.handLevelMaximum;
      }
      return Object.values(run.handLevels).some(level=>level!==undefined&&level<limits.handLevelMaximum);
    }
    case 'delete-cards':
      return tool.target.kind==='cards'&&handCards.length>tool.target.minimum&&liveCount-tool.target.minimum>=floor;
    case 'copy-card':
      return tool.target.kind==='cards'&&handCards.length>=tool.target.minimum&&liveCount+op.copies<=limits.deckMaximum&&handCards.some(card=>r2CardSpecialsAllowed(run,card));
    case 'set-suit':
      return handCards.some(card=>card.suit!==op.suit);
    case 'shift-rank':
      return handCards.some(card=>op.delta>0?card.rank<op.maximum:card.rank>op.minimum);
    case 'set-enhancement':
      return handCards.some(card=>card.enhancement!==op.enhancement);
    case 'random-enhancement':
      return liveCount-1>=floor&&handCards.length>=2&&handCards.some(card=>card.enhancement===undefined);
    case 'random-edition':
      return handCards.some(card=>(card.edition??'none')==='none')||run.jokers.some(joker=>(joker.edition??'none')==='none');
    case 'exchange-hand-levels': {
      const discovered=R2_HAND_TYPES.filter((type):type is R2HandType=>run.handLevels[type]!==undefined);
      return discovered.some(gain=>run.handLevels[gain]!<=op.targetMaximumBefore&&discovered.some(loss=>loss!==gain&&run.handLevels[loss]!>=op.donorMinimumBefore));
    }
    default:
      return false;
  }
}

/** Public-state check: names of inventory consumables genuinely usable right now on the table. */
export function usableTableConsumables(run:R2RunState):string[] {
  if(run.phase!=='await-input'||!run.stage||run.pendingRefill||isTouyeWagerLocked(run)||run.stage.wagerSelected)return [];
  const names:string[]=[];
  for(const item of run.consumables){
    const tool=R2_TOOLS.find(candidate=>candidate.id===item.definitionId);
    if(!tool||!isTableConsumableUsable(run,tool))continue;
    const display=cardDefinitionName(tool);
    if(!names.includes(display))names.push(display);
  }
  return names;
}

function buildOrderHint(run:R2RunState,order:JokerOrderSuggestion):RunHint {
  const scopeKey=order.reversed?`${run.runId}/joker-order-b13/${run.stageIndex}`:`${run.runId}/joker-order`;
  return order.reversed
    ?{
      kind:'joker-order',
      scopeKey,
      title:'压轴「逆着来」· 自右而左',
      body:`本场整手唐宋牌自右而左计分，可将「${order.addCardName}」（+倍率）暂移至「${order.mulCardName}」（×倍率）之右。`,
    }
    :{
      kind:'joker-order',
      scopeKey,
      title:'牌序小笺 · 先加后乘',
      body:`整手唐宋牌通常自左而右结算，「${order.addCardName}」（+倍率）在「${order.mulCardName}」（×倍率）之右；将其移至左侧往往更能放大倍率。`,
      acknowledgeOrder:true,
    };
}

/** Subtle non-blocking table hint (priority: final 1–2 hands reserve > one-time joker order). */
export function activeTableHint(run:R2RunState,prefs:GentleHintPrefs):RunHint|undefined {
  if(!prefs.enabled()||run.mode==='tutorial'||run.phase!=='await-input'||!run.stage||run.pendingRefill)return undefined;
  const stage=run.stage;
  if(stage.clearId!==null||stage.skipResult!==null)return undefined;

  if(stage.handsLeft>=1&&stage.handsLeft<=2&&BigInt(stage.heat)<BigInt(stage.targetHeat)){
    const scopeKey=`${run.runId}/final-hands/${stage.index}`;
    if(!prefs.isDismissed(scopeKey)){
      const skill=hasUnusedHeroSkill(run);
      const tools=usableTableConsumables(run);
      const handsLabel=stage.handsLeft===1?'仅余末手':'尚余两手';
      if(skill&&tools.length){
        const list=tools.slice(0,2).join('、')+(tools.length>2?' 等':'');
        const skillClause=skill.charge!==undefined
          ?`${skill.heroName}「${skill.skillName}」已蓄 ${skill.charge} 层可释`
          :`${skill.heroName}「${skill.skillName}」本场尚可使用`;
        return {
          kind:'final-hands',
          scopeKey,
          title:`${handsLabel} · 尚有余招可依`,
          body:`${skillClause}，道具箱内亦备有 ${list}，出牌前不妨酌情启用。`,
        };
      }
      if(skill){
        return {
          kind:'final-hands',
          scopeKey,
          title:skill.charge!==undefined?`${handsLabel} · 蓄势尚可释放`:`${handsLabel} · 英雄技尚未使用`,
          body:skill.charge!==undefined
            ?`${skill.heroName}「${skill.skillName}」已蓄 ${skill.charge} 层，若逢两对及以上牌型，出牌前不妨释放。`
            :`${skill.heroName}「${skill.skillName}」本场尚有余次，若逢趁手牌型，出牌前不妨一试。`,
        };
      }
      if(tools.length){
        const list=tools.slice(0,2).join('、')+(tools.length>2?' 等':'');
        return {
          kind:'final-hands',
          scopeKey,
          title:`${handsLabel} · 囊中尚有工具`,
          body:`道具箱内尚有可在牌桌启用的 ${list}，不妨按需取用，补足这一手。`,
        };
      }
    }
  }

  if(!isTouyeWagerLocked(run)&&!stage.wagerSelected){
    const order=findSuboptimalJokerOrder(run);
    if(order){
      const hint=buildOrderHint(run,order);
      if(!prefs.isDismissed(hint.scopeKey)&&(order.reversed||!prefs.isOrderAcknowledged())){
        return hint;
      }
    }
  }
  return undefined;
}

/** Subtle non-blocking shop hint (priority: Chapter 4 progression notice > one-time joker order). */
export function activeShopHint(run:R2RunState,prefs:GentleHintPrefs):RunHint|undefined {
  if(!prefs.enabled()||run.mode==='tutorial'||run.phase!=='shop'||!run.shop)return undefined;

  if(run.tourMode==='normal'&&run.stageIndex===9&&run.shop.visitIndex===9){
    const scopeKey=`${run.runId}/chapter4-shop`;
    if(!prefs.isDismissed(scopeKey)){
      const hasMul=hasMultiplicativeBuildSource(run);
      const hasInterest=r2InterestCap(run)>0;
      const economyTail=hasInterest?'与余钱生息':'与预留资金';
      const missingTail=hasInterest?'，亦不妨留钱生息':'，亦不妨留足余钱以备筹备';
      return {
        kind:'chapter4-shop',
        scopeKey,
        title:'步入第四章 · 渐入深境',
        body:hasMul
          ?`自第四章起各场目标渐次抬升；构筑中已有倍率倍增之势，本店不妨兼顾牌型升级、手牌修整${economyTail}。`
          :`自第四章起各场目标渐次抬升，单靠基础加分易显吃力；筹备店可多留意「×倍率」唐宋牌、多彩版次或高阶牌型${missingTail}。`,
      };
    }
  }

  const order=findSuboptimalJokerOrder(run);
  if(order){
    const hint=buildOrderHint(run,order);
    if(!prefs.isDismissed(hint.scopeKey)&&(order.reversed||!prefs.isOrderAcknowledged())){
      return hint;
    }
  }
  return undefined;
}
