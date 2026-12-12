import type {WorkshopFilter} from './WorkshopModel';
import {toolUseCost} from './r2ToolInfo';
import {cardDefinitionName} from './tangsongCardNames';
import {AudioEngine} from '../audio/AudioEngine';
import {routeFitCue,markRouteDetail} from './RouteFitCue';
import {renderToolCard} from './CandidateCardPreview';
import {enhancementText} from './CardSpecialLabels';
import {toolCardChange,renderCardChange,renderHandChange,handLevelChangeText as handChange} from './ToolChangePreview';
import {isR2BalatroMath} from '../domain/r2GroupUpgrade';
import {toolCardTargetStatus,toolCardMatches} from './ToolTargetDirectory';
import {toolPermanentValue} from './ToolPermanentValue';
import {currentBuildFocus,focusedUpgradeTypes} from './BuildJourney';
import type {Action,R2RunState} from '../domain/run';
import {HAND_LABELS} from '../content/handLabels';
import {rankLabel,SUITS,SUIT_SYMBOL,type PlayingCard,type Suit} from '../cards/types';
import {R2_HAND_TYPES,type R2HandType} from '../domain/evaluateR2';
import {R2_ENHANCEMENTS,R2_TOOLS,R2_TOOL_CATALOG,type R2ToolDefinition} from '../content/r2Tools';
import {R2_JOKERS,type R2JokerInstance} from '../content/r2Schema';
import {getR2Stage,r2ConsumableCapacity,r2HandLimit,r2HandsBudget,R2_RESOURCE_CONTRACT} from '../domain/r2Run';
import {r2PaidRerollPrice,r2Pool,r2ToolAcquisitionPool} from '../domain/r2Shop';
import {r2ToolAllowed,r2ToolSupported} from '../domain/r2ToolRuntime';
import {r2JokerCapacity} from '../domain/r2Resources';
import {DetailDialog} from './DetailDialog';
import {handdrawnPath} from './HanddrawnArt';
import {jokerArtPreviewUrl} from './jokerArt';
import {assetUrl} from './theme';
import {cardSpecialText,jokerExtraBonusCopy,editionLabel,itemInfo,toolInfo,goodsArtPortrait} from './r2ToolInfo';
import {r2S04Facts} from '../domain/r2S04';
import {s04IssueText,s04QualificationText} from './S04Qualification';
import {mountForgetTechniqueAttentionElement} from './ForgetTechniqueAttention';

export const SKIP_ITEM_LABELS:Record<string,string>=Object.fromEntries(R2_TOOLS.map(tool=>[tool.id,cardDefinitionName(tool)]));
const SUIT_NAMES:Record<Suit,string>={spades:'黑桃',hearts:'红桃',clubs:'梅花',diamonds:'方片'};
const cardName=(card:PlayingCard)=>rankLabel(card.rank)+SUIT_SYMBOL[card.suit];
const enhancementName=(card:PlayingCard)=>cardDefinitionName(R2_ENHANCEMENTS.find(enhancement=>enhancement.id===card.enhancement))??'无增强';
interface Choice {id:string;name:string;detail:string;card?:PlayingCard;joker?:R2JokerInstance}
interface Selection {ids:Set<string>;sacrificeId?:string;handType?:R2HandType;secondaryHandType?:R2HandType;suit?:Suit;targetKind:'card'|'joker'}
const rarePool=(state:R2RunState)=>r2Pool(state.jokers.map(joker=>joker.definitionId),state.safetyNetUsed?['f07']:[]).filter(joker=>joker.rarity==='rare');

/** Public targets and finite guards only; the command remains the final authority. */
function selectionIssue(tool:R2ToolDefinition,state:R2RunState,selection:Selection,known:readonly PlayingCard[],ready:boolean):string|undefined {
  if(!ready)return '当前正在结算或保存，完成后才能使用。';
  if(!r2ToolSupported(tool.id))return '当前局面不支持使用此工具。';
  if(!r2ToolAllowed(state,tool.id))return state.challengeId==='Q06'?'本次挑战禁止免费和付费换牌。':'本次挑战禁止增强牌的获取与赋予。';
  if(!tool.phases.includes(state.phase as 'shop'|'await-input'))return tool.phases.length===1&&tool.phases[0]==='shop'?'请在商店使用。':'请在待出牌时使用。';
  const target=tool.target,operation=tool.operation,limits=R2_TOOL_CATALOG.limits,ids=[...selection.ids];
  const selected=known.filter(card=>selection.ids.has(card.id)),liveCount=state.deckInstances.length-state.destroyedIds.length;
  switch(target.kind){
    case 'cards':case 'card-sacrifice':
      if(ids.length<target.minimum||ids.length>target.maximum)return `请选择 ${target.minimum===target.maximum?target.minimum:`${target.minimum}～${target.maximum}`} 张受益牌。`;
      if(selected.length!==ids.length)return '所选牌已不可用，请重新选牌。';
      if(target.kind==='card-sacrifice'){
        if(!known.some(card=>card.id===selection.sacrificeId))return '请选择一张牺牲扑克牌。';
        if(ids.includes(selection.sacrificeId!))return '牺牲牌和受益牌不能是同一张牌。';
        if(selected.some(card=>card.enhancement!==undefined))return '受益牌必须没有增强；可以保留已有额外加成。';
      }
      break;
    case 'card-or-joker': {
      if(ids.length!==1)return '请选择一张没有额外加成的牌（普通）。';
      const recipient=selection.targetKind==='card'?selected[0]:state.jokers.find(joker=>joker.instanceId===ids[0]);
      if(!recipient||(recipient.edition??'none')!=='none')return '只有没有闪箔、全息或多彩加成的牌可以镀影。';break;
    }
    case 'discovered-hand': {
      const type=target.selection==='fixed'&&operation.kind==='upgrade-hand'?operation.handType:selection.handType;
      if(!type||state.handLevels[type]===undefined)return type?`${HAND_LABELS[type]}尚未发现。`:'请选择一个已发现牌型。';
      if(state.handLevels[type]!>=limits.handLevelMaximum)return `已达 Lv.${limits.handLevelMaximum}，不能继续升级。`;break;
    }
    case 'suit': {
      const issue=s04IssueText(state,selection.suit);if(issue)return issue;
      if(!selection.suit)return '请选择全副改造后的花色。';break;
    }
    case 'hand-exchange': {
      const {handType:gain,secondaryHandType:loss}=selection;
      if(!gain||!loss)return '请选择收益牌型和遗忘牌型。';
      if(gain===loss)return '收益与遗忘须为两个不同牌型。';
      if(state.handLevels[gain]===undefined||state.handLevels[loss]===undefined)return '两个牌型都须已发现。';
      if(operation.kind==='exchange-hand-levels'&&(state.handLevels[gain]!>operation.targetMaximumBefore||state.handLevels[loss]!<operation.donorMinimumBefore))return '收益型等级过高或遗忘型等级不足。';break;
    }
    case 'joker-sacrifice': {
      if(!state.jokers.some(joker=>joker.instanceId===selection.sacrificeId))return '请选择牺牲唐宋牌。';
      if(ids.length!==1)return '请选择受益唐宋牌。';
      if(ids[0]===selection.sacrificeId)return '牺牲牌与受益牌不能是同一张牌。';
      const recipient=state.jokers.find(joker=>joker.instanceId===ids[0]);
      if(!recipient||recipient.edition===target.excludedEdition)return '受益唐宋牌已经是多彩，或不在当前持有牌中。';
      if(state.consumables.length-1>r2ConsumableCapacity({...state,jokers:state.jokers.filter(joker=>joker.instanceId!==selection.sacrificeId)}))return '牺牲后余下库存会超过容量，请先处理库存。';break;
    }
    case 'none':case 'whole-deck':break;
  }
  for(const cost of tool.costs){
    if(cost.kind==='gold'&&state.gold<cost.amount)return `额外需要 ${cost.amount} 金，当前仅 ${state.gold} 金。`;
    if(cost.kind==='all-gold'&&state.gold<cost.minimum)return `至少持有 ${cost.minimum} 金才能孤注。`;
    if(cost.kind==='permanent-hands-penalty'){
      const modifiers={...state.spectralModifiers,handsPenalty:state.spectralModifiers.handsPenalty+cost.amount};
      if(!getR2Stage(state.stageIndex,state.tourMode,state.difficulty,state))return '已无下一场，无法支付永久出牌代价。';
      if(modifiers.handsPenalty>limits.spectralHandsPenaltyMaximum||r2HandsBudget(state)-r2HandsBudget({...state,spectralModifiers:modifiers})!==cost.amount)return '下场出牌次数不能再减少，请保留此工具。';
    }
    if(cost.kind==='permanent-hand-penalty'){
      const modifiers={...state.spectralModifiers,handPenalty:state.spectralModifiers.handPenalty+cost.amount};
      if(!getR2Stage(state.stageIndex,state.tourMode,state.difficulty,state))return '已无下一场，无法支付永久手牌代价。';
      if(modifiers.handPenalty>limits.spectralHandPenaltyMaximum||r2HandLimit(state)-r2HandLimit({...state,spectralModifiers:modifiers})!==cost.amount)return '下场手牌上限不能再减少，请保留此工具。';
    }
  }
  switch(operation.kind){
    case 'delete-cards':case 'random-enhancement': {
      const floor=state.longTermItems.includes('U08')?limits.minimalDeckFloor:limits.deckDeletionFloor,removed=operation.kind==='delete-cards'?ids.length:1;
      if(liveCount-removed<floor)return `改造后须至少保留 ${floor} 张有效牌，当前 ${liveCount} 张。`;
      if(state.phase==='await-input'&&state.handOrder.every(id=>operation.kind==='delete-cards'?selection.ids.has(id):id===selection.sacrificeId))return '不能清空当前手牌，需保留可行动的牌。';break;
    }
    case 'copy-card':if(liveCount+operation.copies>limits.deckMaximum)return `复制后有效牌组不能超过 ${limits.deckMaximum} 张。`;break;
    case 'set-suit':if(selected.every(card=>card.suit===operation.suit))return '所选牌已经全部是该花色，没有变化。';break;
    case 'shift-rank':if(selected.every(card=>operation.delta>0?card.rank>=operation.maximum:card.rank<=operation.minimum))return '所选点数全部已达边界，没有变化。';break;
    case 'set-enhancement':if(selected.every(card=>card.enhancement===operation.enhancement))return '所选牌已经全部具有相同增强，没有变化。';break;
    case 'set-deck-suit':if(state.deckInstances.filter(card=>!state.destroyedIds.includes(card.id)).every(card=>card.suit===selection.suit))return '有效牌组已全部是该花色，没有变化。';break;
    case 'restore-discard':
      if(!state.stage||state.stage.discardsLeft>=state.stage.initialDiscards)return '本场弃牌次数已达初始预算，无法恢复。';
      if(state.stage.discardGained+operation.amount>R2_RESOURCE_CONTRACT.discardGainMaximum)return '本场恢复弃牌已达上限，无法再次恢复。';break;
    case 'rare-joker-reward':
      if(state.jokers.length>=r2JokerCapacity(state))return '唐宋牌槽已满，请先腾出一个槽位。';
      if(!rarePool(state).length)return '当前没有可获得的未持有稀有唐宋牌。';break;
    case 'clear-deck-specials': {
      if(state.spectralModifiers.cleanSlateBonus)return `本局已使用过${cardDefinitionName(tool)}。`;
      const modified=state.deckInstances.filter(card=>!state.destroyedIds.includes(card.id)&&(card.enhancement!==undefined||(card.edition??'none')!=='none'));
      if(modified.length<operation.minimumModifiedCards)return `至少 ${operation.minimumModifiedCards} 张不同牌有增强或额外加成；当前 ${modified.length} 张。`;
      if(!getR2Stage(state.stageIndex,state.tourMode,state.difficulty,state)||r2HandLimit({...state,spectralModifiers:{...state.spectralModifiers,cleanSlateBonus:state.spectralModifiers.cleanSlateBonus+operation.handBonus}})-r2HandLimit(state)!==operation.handBonus)return '下一场手牌容量不能实际增加，无法使用。';break;
    }
    case 'free-reroll':if(!r2Pool(state.jokers.map(joker=>joker.definitionId),state.safetyNetUsed?['f07']:[]).length&&!r2ToolAcquisitionPool(state).length)return '当前没有可刷新的候选。';break;
    case 'add-gold':if(!Number.isSafeInteger(state.gold+operation.amount))return '金币已达可保存上限，无法继续增加。';break;
    default:break;
  }
}

export function showConsumables(dialog:DetailDialog,state:R2RunState,ready:boolean,send:(action:Action,expectedSeq?:number)=>Promise<boolean>,initialInstanceId?:string,reuseOwner?:HTMLDialogElement,initialFilter?:WorkshopFilter):void {
  const expectedSeq=state.commandSeq,focus=currentBuildFocus(state,state.openingRoute);
  const known=(state.phase==='shop'?state.deckInstances.filter(card=>!state.destroyedIds.includes(card.id)):state.phase==='await-input'?state.handOrder.map(id=>state.deckInstances.find(card=>card.id===id)!):[]);
  const cardChoices:Choice[]=known.map((card,index)=>({id:card.id,name:cardName(card),detail:`${card.enhancement?enhancementName(card):'普通'}${(card.edition??'none')==='none'?'':' · '+editionLabel(card.edition)}\n第 ${index+1} 张`,card}));
  const jokerChoices:Choice[]=state.jokers.map(joker=>({id:joker.instanceId,name:cardDefinitionName(R2_JOKERS.find(definition=>definition.id===joker.definitionId)!),detail:`${editionLabel(joker.edition)} · 原支付 ${joker.paidPrice} 金`,joker}));
  const showItem=(id:string)=>{const info=itemInfo(id);
   const destroyAction={label:'销毁道具',disabled:!ready,run:()=>{
    const confirmation=dialog.open('销毁确认',`销毁「${info.name}」后本局不再生效，不获得金币。`,[{label:'确认销毁',run:async()=>{
     try{if(await send({type:'DestroyLongTermItem',definitionId:id},expectedSeq))dialog.close(confirmation);else {const status=confirmation.querySelector<HTMLParagraphElement>('.dialog-status')!;status.textContent='销毁未完成，请检查保存提示或当前局面后重试。';status.hidden=false;}}
     catch{const status=confirmation.querySelector<HTMLParagraphElement>('.dialog-status')!;status.textContent='销毁未完成，请重试。';status.hidden=false;}
    }}],{closeLabel:'取消'});
   }};
   const d=dialog.open(info.name+' · 长期道具',info.description+'\n\n已持有；本局持续生效，不能出售；不用的道具可以销毁，销毁后不再生效且不退金币。',[destroyAction],{artBackground:{},portrait:goodsArtPortrait(info),effectBody:info.summary,collapseRules:true});d.classList.add('tool-item-detail');};
  const openTool=(instanceId:string)=>{
    const item=state.consumables.find(consumable=>consumable.instanceId===instanceId),definition=item&&R2_TOOLS.find(candidate=>candidate.id===item.definitionId);if(!item||!definition)return;
    const tool=definition;
    const info=toolInfo(tool.id,state),selection:Selection={ids:new Set(),targetKind:'card'};let busy=false;
    const targetless=tool.target.kind==='none'||tool.target.kind==='whole-deck'||tool.target.kind==='discovered-hand'&&tool.target.selection==='fixed';
    const useAction={label:'确认使用',primary:true,disabled:true,run:async()=>{
      if(busy||selectionIssue(tool,state,selection,known,ready))return;
      const action:Extract<Action,{type:'UseConsumable'}>={type:'UseConsumable',instanceId,targetIds:targetChoices().filter(choice=>selection.ids.has(choice.id)).map(choice=>choice.id)};
      switch(tool.target.kind){
        case 'discovered-hand':if(tool.target.selection==='chosen')action.handType=selection.handType;break;
        case 'card-sacrifice':case 'joker-sacrifice':action.sacrificeId=selection.sacrificeId;break;
        case 'card-or-joker':action.targetKind=selection.targetKind;break;
        case 'suit':action.suit=selection.suit;break;
        case 'hand-exchange':action.handType=selection.handType;action.secondaryHandType=selection.secondaryHandType;break;
        default:break;
      }
      busy=true;refresh();
      try{if(await send(action,expectedSeq))dialog.close(d);else showError('使用未完成。目标选择已保留，请检查保存提示或当前局面后重试。');}
      catch{showError('操作未完成，目标选择已保留，请重试。');}
      finally{busy=false;if(dialog.active(d))refresh();}
    }};
    const destroyAction={label:'销毁物品',disabled:!ready,run:()=>{
      if(busy)return;
      const confirmation=dialog.open('销毁确认',`销毁「${info.name}」后不获得金币。`,[{label:'确认销毁',run:async()=>{
        try{if(await send({type:'DestroyConsumable',instanceId},expectedSeq))dialog.close(confirmation);else {const status=confirmation.querySelector<HTMLParagraphElement>('.dialog-status')!;status.textContent='销毁未完成，请检查保存提示或当前局面后重试。';status.hidden=false;}}
        catch{const status=confirmation.querySelector<HTMLParagraphElement>('.dialog-status')!;status.textContent='销毁未完成，请重试。';status.hidden=false;}
      }}],{closeLabel:'取消'});
    }};
    const d=dialog.open(info.name+' · 使用',[info.description,toolUseCost(tool),info.risk].join('\n\n'),[useAction,destroyAction],{closeLabel:'稍后使用',portrait:goodsArtPortrait(info),effectBody:info.summary,collapseRules:true},reuseOwner);d.classList.add('tool-detail');markRouteDetail(d,routeFitCue(state,'tools',tool.id));
    const instruction=document.createElement('p'),target=tool.target;
    if(targetless)d.classList.add('tool-targetless');
    instruction.className='tool-short-instruction';
    const count=target.kind==='cards'||target.kind==='card-sacrifice'?`选 ${target.minimum===target.maximum?target.maximum:target.minimum+'–'+target.maximum} 张` :target.kind==='card-or-joker'?'选 1 张无额外加成的牌':target.kind==='joker-sacrifice'?'选 1 张牺牲牌与 1 张受益牌':target.kind==='discovered-hand'?(target.selection==='fixed'?'固定牌型 · 无需选择':'选已发现牌型'):target.kind==='suit'?'选 1 种花色':target.kind==='hand-exchange'?'选 2 种不同牌型':target.kind==='whole-deck'?'整副有效牌组': '无需选牌';
    instruction.textContent=target.kind==='card-sacrifice'?`受益 ${target.minimum}–${target.maximum} 张 + 牺牲 1 张 → 确认`:target.kind==='joker-sacrifice'?'受益 1 张 + 牺牲 1 张 → 确认':count+' → 确认使用';d.querySelector('.dialog-header')!.append(instruction);
    const scroll=d.querySelector('.dialog-scroll')!,art=d.querySelector('.dialog-card-art');if(art)scroll.prepend(art);
    const panel=document.createElement('section'),preview=document.createElement('p'),hint=document.createElement('p');panel.className='tool-target-panel';preview.className='tool-preview';preview.setAttribute('aria-live','polite');hint.className='tool-validation';hint.setAttribute('role','status');
    const directoryUpdates:(()=>void)[]=[];
    const controls:{input:HTMLInputElement;label:HTMLLabelElement;choice:Choice;role:'target'|'donor';maximum:number}[]=[],selects:HTMLSelectElement[]=[],sortButtons:HTMLButtonElement[]=[];
    const buttons=d.querySelectorAll<HTMLButtonElement>('.dialog-actions button'),confirm=buttons[0],destroy=buttons[1];
    const targetChoices=()=>tool.target.kind==='joker-sacrifice'||tool.target.kind==='card-or-joker'&&selection.targetKind==='joker'?jokerChoices:cardChoices;
    function showError(message:string):void {if(!dialog.active(d))return;const status=d.querySelector<HTMLParagraphElement>('.dialog-status')!;status.textContent=message;status.hidden=false;}
    function gallery(title:string,choices:readonly Choice[],role:'target'|'donor',maximum:number,host=panel):void {
      const field=document.createElement('fieldset'),legend=document.createElement('legend'),grid=document.createElement('div');field.className='tool-target-group';field.setAttribute('aria-label',title);legend.textContent=title;grid.className='tool-choice-grid';field.append(legend,grid);
      const rows:{choice:Choice;label:HTMLLabelElement}[]=[],directory=document.createElement('div'),count=document.createElement('p');directory.className='tool-target-directory';count.className='tool-directory-count';let rankFilter=role==='target'&&initialFilter?.rank?String(initialFilter.rank):'',suitFilter=role==='target'?initialFilter?.suit??'':'',sortMode:'rank'|'suit'|undefined;
      const priority=(choice:Choice)=>{if(!choice.card)return 0;const status=toolCardTargetStatus(tool,choice.card,role,selection.sacrificeId);return !status.eligible?2:status.changes?0:1;};
      // Selection refreshes keep target nodes, focus and scroll in place; only explicit sorting reorders.
      const updateDirectory=(reorder=false)=>{const areas=[d.querySelector<HTMLElement>('.tool-workspace'),d.querySelector<HTMLElement>('.dialog-content')],positions=areas.map(area=>area?.scrollTop??0);if(reorder){const ordered=[...rows].sort((a,b)=>{const legal=priority(a.choice)-priority(b.choice);if(legal)return legal;if(!sortMode||!a.choice.card||!b.choice.card)return 0;const x=a.choice.card,y=b.choice.card,rank=y.rank-x.rank,suit=SUITS.indexOf(x.suit)-SUITS.indexOf(y.suit);return sortMode==='rank'?rank||suit:suit||rank;});grid.append(...ordered.map(row=>row.label));}let shown=0,hiddenSelected=0;for(const row of rows){row.label.hidden=!!row.choice.card&&!toolCardMatches(row.choice.card,rankFilter,suitFilter);if(!row.label.hidden)shown++;else if(role==='donor'?selection.sacrificeId===row.choice.id:selection.ids.has(row.choice.id))hiddenSelected++;}count.textContent=`显示 ${shown}/${rows.length}`+(hiddenSelected?` · 筛选外已选 ${hiddenSelected} 张（保留）`:'');areas.forEach((area,index)=>{if(area)area.scrollTop=positions[index];});};directoryUpdates.push(updateDirectory);
      if(choices.length&&choices.every(choice=>choice.card)){
        const sorting=document.createElement('div');sorting.className='tool-target-sort';sorting.setAttribute('role','group');sorting.setAttribute('aria-label',title+'整理');
        for(const [mode,text] of [['rank','点数整理'],['suit','花色整理']] as const){const button=document.createElement('button');button.type='button';button.textContent=text;button.setAttribute('aria-pressed','false');button.onclick=()=>{if(busy)return;sortMode=mode;updateDirectory(true);for(const b of sorting.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));};sortButtons.push(button);sorting.append(button);}
        field.insertBefore(sorting,grid);
        for(const [kind,text] of [['rank','点数筛选'],['suit','花色筛选']] as const){const label=document.createElement('label'),select=document.createElement('select'),all=document.createElement('option');label.textContent=text;select.setAttribute('aria-label',title+text);all.value='';all.textContent='全部';select.append(all);const values=kind==='rank'?[...new Set(choices.map(choice=>choice.card!.rank))].sort((a,b)=>b-a).map(rank=>[String(rank),rankLabel(rank)]):SUITS.map(suit=>[suit,SUIT_SYMBOL[suit]+' '+SUIT_NAMES[suit]]);for(const [value,text] of values){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}select.value=kind==='rank'?rankFilter:suitFilter;select.onchange=()=>{if(kind==='rank')rankFilter=select.value;else suitFilter=select.value;updateDirectory();};selects.push(select);label.append(select);directory.append(label);}field.insertBefore(directory,grid);field.insertBefore(count,grid);
        if(focus){const mode=focus==='flush'?'suit':'rank';queueMicrotask(()=>{if(grid.isConnected)sorting.querySelector<HTMLButtonElement>(mode==='suit'?'button:last-child':'button:first-child')?.click();});}
      }
      if(!choices.length){const empty=document.createElement('p');empty.textContent='当前没有可选对象。';grid.append(empty);}
      for(const choice of choices){
        const label=document.createElement('label'),input=document.createElement('input'),name=document.createElement('strong'),detail=document.createElement('small');label.className='tool-card-option';label.dataset.sourceId=choice.id;
        input.type=role==='donor'||maximum===1?'radio':'checkbox';input.name=`${instanceId}/${role}`;input.value=choice.id;input.setAttribute('aria-label',choice.card&&role==='target'?choice.id:choice.name+' · '+(role==='donor'?'牺牲':'受益'));
        if(choice.card){label.dataset.enhancement=choice.card.enhancement??'none';label.dataset.suit=choice.card.suit;label.dataset.edition=choice.card.edition??'none';label.title=cardSpecialText(choice.card);}else label.dataset.edition=choice.joker?.edition??'none';
        const path=choice.card&&handdrawnPath(choice.card.rank===11?'j':choice.card.rank===12?'q':choice.card.rank===13?'k':'','court'),url=choice.joker?jokerArtPreviewUrl(choice.joker.definitionId):path?assetUrl(path):undefined;
        name.textContent=choice.name;label.append(input,name);
        if(url){const image=document.createElement('img');image.src=url;image.alt='';image.loading='lazy';image.className='tool-target-art';image.onerror=()=>{image.hidden=true;};label.append(image);}
        detail.textContent=choice.detail;label.append(detail);if(choice.card?.enhancement){const tag=document.createElement('b');tag.className='tool-existing-enhancement';tag.textContent=enhancementText(choice.card);label.append(tag);}grid.append(label);rows.push({choice,label});controls.push({input,label,choice,role,maximum});
        input.onchange=()=>{
          if(role==='donor'){selection.sacrificeId=choice.id;selection.ids.delete(choice.id);}
          else if(input.checked){if(maximum===1)selection.ids.clear();if(selection.ids.size<maximum)selection.ids.add(choice.id);}
          else selection.ids.delete(choice.id);refresh();
        };
      }
      host.append(field);updateDirectory(true);
    }
    function handSelect(labelText:string,types:readonly R2HandType[],choose:(type:R2HandType|undefined)=>void,initial?:R2HandType):void {
      const label=document.createElement('label'),name=document.createElement('span'),select=document.createElement('select'),empty=document.createElement('option');label.className='tool-field';name.textContent=labelText;select.setAttribute('aria-label',labelText);empty.value='';empty.textContent=types.length?'请选择':'没有符合条件的已发现牌型';select.append(empty);
      for(const type of types){const option=document.createElement('option');option.value=type;option.textContent=state.handLevels[type]===undefined?`${HAND_LABELS[type]} · 尚未发现`:`${HAND_LABELS[type]} · Lv.${state.handLevels[type]}`;select.append(option);}
      select.value=initial??'';choose(initial);select.onchange=()=>{choose(select.value?select.value as R2HandType:undefined);refresh();};selects.push(select);label.append(name,select);panel.append(label);
    }
    switch(tool.target.kind){
      case 'cards':gallery(state.phase==='shop'?'持久牌组':'当前手牌',cardChoices,'target',tool.target.maximum);break;
      case 'card-sacrifice':gallery('牺牲扑克牌',cardChoices,'donor',1);gallery('受益扑克牌',cardChoices,'target',tool.target.maximum);break;
      case 'card-or-joker': {
        const label=document.createElement('label'),name=document.createElement('span'),select=document.createElement('select'),host=document.createElement('div');label.className='tool-field';name.textContent='改造对象';select.setAttribute('aria-label','改造对象');
        for(const [value,text] of [['card','扑克牌'],['joker','唐宋牌']] as const){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}
        label.append(name,select);panel.append(label,host);selects.push(select);gallery('没有额外加成的牌（普通）',cardChoices,'target',1,host);
        select.onchange=()=>{selection.targetKind=select.value as 'card'|'joker';selection.ids.clear();for(let index=controls.length-1;index>=0;index--)if(controls[index].role==='target')controls.splice(index,1);host.replaceChildren();gallery('没有额外加成的牌（普通）',targetChoices(),'target',1,host);refresh();};break;
      }
      case 'discovered-hand':if(tool.target.selection==='chosen'){const types=focusedUpgradeTypes(state,focus);handSelect('升级牌型',types,type=>{selection.handType=type;});}break;
      case 'suit': {
        const label=document.createElement('label'),name=document.createElement('span'),select=document.createElement('select'),empty=document.createElement('option');label.className='tool-field';name.textContent='全副花色';select.setAttribute('aria-label','全副花色');empty.value='';empty.textContent='请选择';select.append(empty);
        const facts=r2S04Facts(state);
        for(const suit of SUITS){const option=document.createElement('option'),row=facts.suits.find(row=>row.suit===suit)!;option.value=suit;option.textContent=SUIT_SYMBOL[suit]+' '+SUIT_NAMES[suit]+(facts.restricted?` · ${row.count}/${facts.living}`+(row.eligible?' · 达标':row.count===facts.living?' · 无变化':row.missing?` · 还差${row.missing}张`:` · 第${facts.minimumChapter}章解锁`):'');option.disabled=facts.restricted&&!row.eligible;select.append(option);}
        select.onchange=()=>{selection.suit=select.value?select.value as Suit:undefined;refresh();};selects.push(select);label.append(name,select);panel.append(label);break;
      }
      case 'hand-exchange':if(tool.operation.kind==='exchange-hand-levels'){handSelect('收益牌型',R2_HAND_TYPES,type=>{selection.handType=type;});handSelect('遗忘牌型',R2_HAND_TYPES,type=>{selection.secondaryHandType=type;});}break;
      case 'joker-sacrifice':gallery('牺牲唐宋牌',jokerChoices,'donor',1);gallery('受益唐宋牌',jokerChoices,'target',1);break;
      case 'whole-deck': {const count=state.deckInstances.filter(card=>!state.destroyedIds.includes(card.id)&&(card.enhancement!==undefined||(card.edition??'none')!=='none')).length;const note=document.createElement('p');note.textContent=`整副有效牌组中 ${count} 张有特殊属性；同一张牌的增强与额外加成只计一张。`;panel.append(note);break;}
      case 'none':break;
    }
    if(['cards','card-sacrifice','card-or-joker'].includes(tool.target.kind)){const scope=document.createElement('p');scope.className='tool-scope-note';scope.textContent=state.phase==='shop'?'从现有牌组选择；这里不代表抽牌顺序。整理只改变显示，使用顺序见变化预览。':'从当前手牌选择；整理只改变显示，不改已选目标。';panel.prepend(scope);}
    const selectionHint=document.createElement('p');selectionHint.className='tool-selection-hint';selectionHint.setAttribute('role','status');d.querySelector('.dialog-header')!.append(selectionHint);
    const operation=tool.operation;
    if(operation.kind==='random-enhancement'||operation.kind==='random-edition'){
      const probability=document.createElement('p'),total=operation.choices.reduce((sum,choice)=>sum+choice.weight,0);probability.className='tool-public-probability';
      probability.textContent='概率：'+operation.choices.map(choice=>`${operation.kind==='random-enhancement'?cardDefinitionName(R2_ENHANCEMENTS.find(enhancement=>enhancement.id===choice.id)!):editionLabel(choice.id as 'foil'|'holographic'|'polychrome')} ${choice.weight}/${total}`).join('、')+'。使用后揭晓结果。';panel.append(probability);
    }
    const risks=document.createElement('details'),riskTitle=document.createElement('summary'),riskText=document.createElement('p');risks.className='tool-full-risk';riskTitle.textContent='风险与完整说明';riskText.textContent=info.risk;risks.append(riskTitle,riskText);
    risks.append(destroy);const route=d.querySelector('.route-fit-caption');if(route)risks.append(route);
    // Shop's existing entry appends its receipt synchronously after this selector opens.
    // Keep the full paid receipt available with the rules without expanding the fixed header.
    queueMicrotask(()=>{const receipt=d.querySelector('.make-cards-receipt');if(receipt)risks.append(receipt);});
    panel.append(risks);scroll.prepend(panel);const workspace=document.createElement('div');workspace.className='tool-workspace';workspace.dataset.pane='targets';const dock=document.createElement('section');dock.className='tool-selection-dock';dock.setAttribute('aria-label','已选目标与真实预览');const changes=document.createElement('div'),body=document.createElement('div'),costs=document.createElement('p');changes.className='tool-change-preview';changes.setAttribute('aria-label','确认前后对照');body.className='tool-preview-scroll';costs.className='tool-preview-cost';costs.setAttribute('aria-live','polite');body.append(changes,preview);dock.append(hint,body);workspace.append(d.querySelector('.dialog-content')!,dock);d.insertBefore(workspace,d.querySelector('.dialog-actions'));costs.classList.add('tool-main-costs');d.insertBefore(costs,d.querySelector('.dialog-actions'));
    const panes=document.createElement('div');panes.className='tool-workspace-panes';panes.setAttribute('role','group');panes.setAttribute('aria-label','道具工作面');
    const paneScroll={targets:0,changes:0};
    for(const [pane,label] of [['targets','返回选牌'],['changes','查看预览']] as const){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.pane=pane;b.setAttribute('aria-pressed',String(pane==='targets'));b.onclick=()=>{paneScroll[workspace.dataset.pane as keyof typeof paneScroll]=workspace.scrollTop;workspace.dataset.pane=pane;d.dataset.toolPane=pane;workspace.scrollTop=paneScroll[pane];for(const other of panes.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));};panes.append(b);}d.querySelector('.dialog-header')!.append(panes);
    if(['whole-deck','none'].includes(tool.target.kind))panes.querySelector<HTMLButtonElement>('button:last-child')!.click();
    if(targetless){const direct=document.createElement('section');direct.className='tool-direct-summary';if(art)direct.append(art);direct.append(dock);workspace.prepend(direct);panes.remove();instruction.textContent=info.summary+' · 确认才生效';const rules=d.querySelector('.card-rules');if(rules){for(const text of rules.querySelectorAll('p'))risks.append(text);rules.remove();}}
    function refresh():void {
      const operation=tool.operation;
      for(const button of sortButtons)button.disabled=busy;
      const issue=selectionIssue(tool,state,selection,known,ready);
      if(operation.kind==='exchange-hand-levels'){
        for(const select of selects){
          const gain=select.getAttribute('aria-label')==='收益牌型';
          if(!gain&&select.getAttribute('aria-label')!=='遗忘牌型')continue;
          const other=gain?selection.secondaryHandType:selection.handType;
          for(const option of select.options){
            if(!option.value)continue;
            const type=option.value as R2HandType,level=state.handLevels[type];
            const same=option.value===other,undiscovered=level===undefined;
            const limit=!undiscovered&&(gain?level>operation.targetMaximumBefore:level<operation.donorMinimumBefore);
            option.disabled=same||undiscovered||limit;
            option.textContent=`${HAND_LABELS[type]} · `+(undiscovered?'尚未发现':`Lv.${level}`)+
              (same?'（已作另一目标，不可同选）':limit?gain?`（须不高于${operation.targetMaximumBefore}级）`:`（须至少${operation.donorMinimumBefore}级）`:'');
          }
        }
      }
      const selected=targetChoices().filter(choice=>selection.ids.has(choice.id));
      for(const control of controls){
        const {input,label,choice,role,maximum}=control;let unavailable=false;
        if(role==='target'){
          unavailable=choice.card?!toolCardTargetStatus(tool,choice.card,role,selection.sacrificeId).eligible:choice.id===selection.sacrificeId;
          if(tool.target.kind==='card-sacrifice'&&choice.card?.enhancement!==undefined)unavailable=true;
          if(tool.target.kind==='card-or-joker'&&(choice.card?.edition??choice.joker?.edition??'none')!=='none')unavailable=true;
          if(tool.target.kind==='joker-sacrifice'&&choice.joker?.edition===tool.target.excludedEdition)unavailable=true;
          input.checked=selection.ids.has(choice.id);if(maximum>1&&selection.ids.size>=maximum&&!input.checked)unavailable=true;
        }else input.checked=selection.sacrificeId===choice.id;
        input.disabled=busy||unavailable;label.classList.toggle('is-unavailable',unavailable);label.classList.toggle('is-selected',input.checked);
        const reason=choice.card?toolCardTargetStatus(tool,choice.card,role,selection.sacrificeId).reason:choice.id===selection.sacrificeId?'已作牺牲牌':tool.target.kind==='joker-sacrifice'&&choice.joker?.edition===tool.target.excludedEdition?'多彩牌不能再获得多彩加成':'';
        const detail=label.querySelector('small');if(detail)detail.textContent=choice.detail+(reason?' · '+reason:'');
      }
      directoryUpdates.forEach(update=>update());selects.forEach(select=>{select.disabled=busy;});useAction.disabled=busy||!!issue;destroyAction.disabled=busy||!ready;confirm.disabled=useAction.disabled;destroy.disabled=destroyAction.disabled;
      hint.textContent=busy?'正在使用…':issue??(targetless?'确认后使用并消耗这件工具。':'目标有效。确认后使用物品并支付上述代价。');hint.dataset.valid=String(!issue);
      // Fixed summary rows retain visible selected identities, including targets outside filters.
      const donor=(tool.target.kind==='joker-sacrifice'?jokerChoices:cardChoices).find(choice=>choice.id===selection.sacrificeId);
      selectionHint.textContent=['cards','card-sacrifice','card-or-joker','joker-sacrifice'].includes(tool.target.kind)
        ?`受益：${selected.map(choice=>choice.name).join('、')||'未选'}${tool.target.kind==='cards'||tool.target.kind==='card-sacrifice'?` (${selection.ids.size}/${tool.target.maximum})`:''}`+
          (tool.target.kind==='card-sacrifice'||tool.target.kind==='joker-sacrifice'?`\n牺牲：${donor?.name??'未选'} · 永久移除，不退款`:'')
        :operation.kind==='set-deck-suit'?s04QualificationText(state,selection.suit)??'':'';selectionHint.hidden=!selectionHint.textContent;
      const lines:string[]=[];
      if(selection.sacrificeId){const donor=(tool.target.kind==='joker-sacrifice'?jokerChoices:cardChoices).find(choice=>choice.id===selection.sacrificeId);if(donor)lines.push(`永久牺牲：${donor.name} · ${donor.detail.replace('\n',' · ')}。不作为出售，不退款。`);}
      changes.replaceChildren();if(tool.target.kind==='card-sacrifice'&&selection.sacrificeId){const donor=known.find(c=>c.id===selection.sacrificeId);if(donor)renderCardChange(changes,{before:donor,label:'永久献出',note:'牌组 −1 · 不退款'},0);}selected.forEach((choice,index)=>{if(choice.card){const change=toolCardChange(tool,choice.card);if(change)renderCardChange(changes,tool.id==='T12'?{...change,note:''}:change,index);else if(tool.operation.kind==='random-enhancement'){const row=document.createElement('figure'),title=document.createElement('figcaption'),face=document.createElement('span'),unknown=document.createElement('strong');row.className='tool-change-card';row.dataset.sourceId=choice.card.id;title.textContent=`受益 ${index+1} · 点数／花色／额外加成保留`;renderToolCard(face,choice.card);unknown.textContent='→ 随机增强（使用后揭晓）';unknown.className='tool-change-unknown';row.append(title,face,unknown);changes.append(row);}}});
      if(selected.length)lines.push((tool.target.kind==='card-sacrifice'?'受益顺序：':'目标顺序：')+selected.map((choice,index)=>`${index+1}. ${choice.name} · ${choice.detail.replace('\n',' · ')}`).join(' → '));
      for(const choice of selected)if(choice.card){
        if(operation.kind==='set-suit')lines.push(`${cardName(choice.card)} → ${rankLabel(choice.card.rank)}${SUIT_SYMBOL[operation.suit]}；${cardSpecialText(choice.card)}`);
        else if(operation.kind==='shift-rank')lines.push(`${cardName(choice.card)} → ${rankLabel(Math.max(operation.minimum,Math.min(operation.maximum,choice.card.rank+operation.delta)) as PlayingCard['rank'])}${SUIT_SYMBOL[choice.card.suit]}；${cardSpecialText(choice.card)}`);
        else if(operation.kind==='set-enhancement')lines.push(`${cardName(choice.card)}：${enhancementName(choice.card)} → ${cardDefinitionName(R2_ENHANCEMENTS.find(enhancement=>enhancement.id===operation.enhancement)!)}；${choice.card.enhancement!==undefined&&choice.card.enhancement!==operation.enhancement?'原增强将被替换，其效果不再保留。':'保留其他属性。'}\n当前 ${cardSpecialText(choice.card)}。`);
        else lines.push(`${operation.kind==='delete-cards'?'永久删除：':''}${cardName(choice.card)} · ${cardSpecialText(choice.card)}`);
      }
      for(const choice of selected)if(choice.joker)lines.push(`${choice.name} · ${jokerExtraBonusCopy(choice.joker.edition,{definitionId:choice.joker.definitionId}).detail}\n${operation.kind==='set-joker-edition'?`额外加成 → ${jokerExtraBonusCopy(operation.edition,{definitionId:choice.joker.definitionId}).detail}；原支付 ${choice.joker.paidPrice} 金与已有成长保留。`:'这张牌原有能力、原支付金额与已有成长保留。'}`);
      if(operation.kind==='set-enhancement'){
        const fracture=R2_ENHANCEMENTS.find(row=>row.id===operation.enhancement)!.effects.find(effect=>effect.kind==='chance-destroy');
        if(fracture?.kind==='chance-destroy')lines.push(`破碎风险：有效计分后 ${fracture.probability.n}/${fracture.probability.d} 概率永久破碎；每张原牌只判一次，失败手也判定。`);
      }
      if(operation.kind==='random-enhancement'&&selection.sacrificeId)lines.push(`有效牌组 ${state.deckInstances.length-state.destroyedIds.length} → ${state.deckInstances.length-state.destroyedIds.length-1} 张；永久献出。`);
      if(operation.kind==='delete-cards'&&selected.length)lines.push(`有效牌组 ${state.deckInstances.length-state.destroyedIds.length} → ${state.deckInstances.length-state.destroyedIds.length-selected.length} 张；永久删除，确认使用才生效。`);
      const balatro=isR2BalatroMath(state);
      if(operation.kind==='upgrade-hand'){const type=tool.target.kind==='discovered-hand'&&tool.target.selection==='fixed'?operation.handType:selection.handType;if(type){const level=state.handLevels[type];lines.push(level===undefined?`${HAND_LABELS[type]} · 尚未发现`:level>=R2_TOOL_CATALOG.limits.handLevelMaximum?`${HAND_LABELS[type]} · Lv.${level}（已满级）`:handChange(type,level,level+operation.levels,balatro));if(level!==undefined&&level<R2_TOOL_CATALOG.limits.handLevelMaximum)renderHandChange(changes,type,level,level+operation.levels,balatro);}}
      if(operation.kind==='exchange-hand-levels'&&!issue){for(const [type,delta] of [[selection.handType,operation.gain],[selection.secondaryHandType,-operation.loss]] as const){if(type)renderHandChange(changes,type,state.handLevels[type]!,state.handLevels[type]!+delta,balatro);}if(selection.handType)lines.push(handChange(selection.handType,state.handLevels[selection.handType]!,state.handLevels[selection.handType]!+operation.gain,balatro));if(selection.secondaryHandType)lines.push('遗忘：'+handChange(selection.secondaryHandType,state.handLevels[selection.secondaryHandType]!,state.handLevels[selection.secondaryHandType]!-operation.loss,balatro));}
      for(const cost of tool.costs){
        if(cost.kind==='gold')lines.push(`额外使用代价：${cost.amount} 金；金币 ${state.gold} → ${state.gold-cost.amount}。`);
        if(cost.kind==='all-gold')lines.push(`清空全部金币：${state.gold} → 0。`);
        if(cost.kind==='permanent-hands-penalty')lines.push(`下一场起永久减少出牌次数：${r2HandsBudget(state)} → ${r2HandsBudget({...state,spectralModifiers:{...state.spectralModifiers,handsPenalty:state.spectralModifiers.handsPenalty+cost.amount}})}；原牌保留，复制 ${operation.kind==='copy-card'?operation.copies:0} 张。`);
        if(cost.kind==='permanent-hand-penalty')lines.push(`下一场起永久减少手牌上限：${r2HandLimit(state)} → ${r2HandLimit({...state,spectralModifiers:{...state.spectralModifiers,handPenalty:state.spectralModifiers.handPenalty+cost.amount}})}；整副 ${state.deckInstances.length-state.destroyedIds.length} 张改为${selection.suit?SUIT_NAMES[selection.suit]:'所选花色'}。`);
      }
      if(operation.kind==='rare-joker-reward'){const pool=rarePool(state);lines.push(`当前公开稀有池：${pool.length?pool.map(joker=>cardDefinitionName(joker)).join('、'):'无候选'}。${pool.length?`每张概率 1/${pool.length}。`:''}`);}
      if(operation.kind==='clear-deck-specials')lines.push(`所有增强与额外加成都将清除。下一场起手牌容量：${r2HandLimit(state)} → ${r2HandLimit({...state,spectralModifiers:{...state.spectralModifiers,cleanSlateBonus:state.spectralModifiers.cleanSlateBonus+operation.handBonus}})}。`);
      if(operation.kind==='restore-discard')lines.push(`本场弃牌：${state.stage?.discardsLeft??'尚未入场'} → ${state.stage?Math.min(state.stage.initialDiscards,state.stage.discardsLeft+operation.amount):'须先入场'}；上限为本场初始预算 ${state.stage?.initialDiscards??'待入场确定'}。`);
      if(operation.kind==='add-gold')lines.push(`金币 ${state.gold} → ${state.gold+operation.amount}。`);
      if(operation.kind==='free-reroll')lines.push(state.shop?`本次免费刷新，不扣金币；刷新计数 ${state.shop.rerollCount} → ${state.shop.rerollCount+1}。\n下次收费刷新 ${r2PaidRerollPrice(state)} → ${r2PaidRerollPrice({...state,shop:{...state.shop,rerollCount:state.shop.rerollCount+1}})} 金。长期道具货架保留，不触发成长。`:'请在商店免费刷新货架。');
      const cleared=operation.kind==='clear-deck-specials'?known.filter(c=>c.enhancement||(c.edition??'none')!=='none'):[];
      const clearing=cleared.length?[`清除特效：${cleared.length} 张不同牌；失去 ${cleared.filter(c=>c.enhancement).length} 项增强、${cleared.filter(c=>(c.edition??'none')!=='none').length} 项额外加成。`]:[];
      if(!issue)cleared.forEach((card,index)=>renderCardChange(changes,toolCardChange(tool,card)!,index));
      const replacementNotes=selected.flatMap(choice=>choice.card?toolCardChange(tool,choice.card)?.note.startsWith('替换原增强')?[toolCardChange(tool,choice.card)!.note]:[]:[]);
      const exchangeCost=operation.kind==='exchange-hand-levels'&&!issue&&selection.secondaryHandType?[`遗忘代价：${HAND_LABELS[selection.secondaryHandType]} Lv.${state.handLevels[selection.secondaryHandType]} → ${state.handLevels[selection.secondaryHandType]!-operation.loss}`]:[];
      confirm.textContent=busy?'正在保存…':clearing.length?'清除增强／额外加成':replacementNotes.length?'替换增强':'确认使用';costs.classList.toggle('is-replacement',!!(replacementNotes.length||clearing.length));
      costs.textContent=[...clearing,...new Set(replacementNotes),...exchangeCost,...lines.filter(line=>/^(额外使用代价|清空全部金币|下一场起|破碎风险)/.test(line)||operation.kind==='delete-cards'&&line.startsWith('有效牌组'))].join('\n');costs.hidden=!costs.textContent;
      const compactPreview=tool.id==='S05'||tool.id==='T12';
      const permanent=toolPermanentValue(state,tool.id,issue?undefined:{type:'UseConsumable',instanceId,targetIds:[...selection.ids],...(selection.suit?{suit:selection.suit}:{}),...(selection.sacrificeId?{sacrificeId:selection.sacrificeId}:{})});
      if(permanent)lines.push(permanent);
      preview.hidden=compactPreview;preview.textContent=compactPreview?'':operation.kind==='clear-deck-specials'&&issue?issue:lines.join('\n\n')||'选择目标后，这里会显示变化与代价。';
    }
    if(targetless)selectionHint.remove();
    refresh();
  };
  if(!initialInstanceId)AudioEngine.shared.titleConfirm();
  if(initialInstanceId){openTool(initialInstanceId);return;}
  const available=state.consumables.some(c=>R2_TOOLS.find(t=>t.id===c.definitionId)?.phases.includes(state.phase as 'shop'|'await-input'));
  const inventory=dialog.open('道具箱',state.consumables.length&&!available?'现有工具不在当前使用阶段；库存仍保留，按卡面提示到商店或牌桌使用。':'选择工具，确认后使用。');inventory.classList.add('tool-inventory');
  const content=inventory.querySelector('.dialog-copy')!;
  function inventoryGroup(title:string,entries:readonly {id:string;name:string;label:string;artUrl:string;action:string;run:()=>void}[]):void {
    const section=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div');section.className='tool-inventory-group';heading.textContent=title;grid.className='tool-inventory-grid';section.append(heading,grid);
    content.append(section);
    if(!entries.length){const empty=document.createElement('p');empty.className='tool-empty';empty.textContent=title.startsWith('消耗工具')?'道具箱里还没有工具。到商店购买后，在这里选择目标并确认使用。':'还没有本局道具；持有时持续生效，不会用掉。';grid.append(empty);}
    for(const entry of entries){const button=document.createElement('button'),image=document.createElement('img'),name=document.createElement('strong'),label=document.createElement('span'),action=document.createElement('span');button.className='tool-inventory-card';button.setAttribute('aria-label',entry.name+' · '+entry.action);button.dataset.itemId=entry.id;const owned=state.consumables.find(c=>c.instanceId===entry.id),cue=owned&&routeFitCue(state,'tools',owned.definitionId);if(cue){button.dataset.routeFit=cue.focus;button.style.setProperty('--route-fit',cue.css);}image.src=entry.artUrl;image.alt='';image.loading='lazy';name.textContent=entry.name;label.textContent=entry.label;action.className='tool-inventory-action';action.textContent=entry.action+' ›';button.append(image,name,label,action);button.onclick=entry.run;grid.append(button);if(owned)mountForgetTechniqueAttentionElement(button,owned.definitionId);}
  }
  inventoryGroup(`消耗工具 ${state.consumables.length}/${r2ConsumableCapacity(state)}`,state.consumables.map(item=>{const info=toolInfo(item.definitionId,state),tool=R2_TOOLS.find(tool=>tool.id===item.definitionId)!,current=tool.phases.includes(state.phase as 'shop'|'await-input'),action=!current?(tool.phases.includes('shop')?'商店使用':'牌桌使用'):tool.target.kind==='cards'||tool.target.kind==='card-sacrifice'?'选牌使用':tool.target.kind==='discovered-hand'?'升级牌型':'查看使用';return {id:item.instanceId,name:info.name,label:info.summary,artUrl:info.artUrl,action,run:()=>openTool(item.instanceId)};}));
  inventoryGroup(`本局道具 ${state.longTermItems.length}/${R2_TOOL_CATALOG.limits.longTermSlots}`,state.longTermItems.map(id=>{const info=itemInfo(id);return {id,name:info.name,label:info.summary,artUrl:info.artUrl,action:'查看道具',run:()=>showItem(id)};}));
  if(initialInstanceId)openTool(initialInstanceId);
}
