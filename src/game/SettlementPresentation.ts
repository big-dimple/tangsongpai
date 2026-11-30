import {mobileResultViewport,drawMobileSettlement} from './MobileSettlementPresentation';
import {pcResultViewport,drawPcSettlement,mountPcSettlementMotion} from './PcSettlementPresentation';
import {cardDefinitionName} from './tangsongCardNames';
import type Phaser from 'phaser';
import type {R2RunState} from '../domain/r2Run';
import type {ScoreEvent} from '../domain/scoreR2';
import {isR2BoundedClear} from '../domain/r2GroupUpgrade';
import {scoreSourceProcess} from './ScoreSourceProcess';
import {Rational} from '../domain/rational';
import {r2JokerDefinitionFor} from '../domain/r2ContentProfiles';
import {HAND_LABELS} from '../content/handLabels';
import {rankLabel,SUIT_SYMBOL} from '../cards/types';
import {resultStageFacts} from './ResultStage';
import {stageOutcome} from './stageOutcome';
import {getCharacter} from './characters';
import {selectionPortraitKey,avatarKey} from './portraits';
import {jokerArtKey} from './jokerArt';
import {animateJokerImage} from './JokerArtPlayback';
import {heatText,readableFractionText,readableScoreFormula} from './scoreText';
import {failureSummary,failureGuidance} from './FailureSummary';
import {PAPER_THEME as T,PAPER_CSS as C,SCORE_FONT} from './theme';
import {paperGrainSprite,SHEET_GRAIN} from './PaperStock';
import type {SceneView} from './SceneView';
import type {Box} from './layout';
import {savedSkillName,strongestJokerFactor,settlementBeat} from './SettlementHighlights';
import {reviewBookReceipt} from './ReviewBookReceipt';
import {goodsArtKey} from './GoodsArtLoading';
import {drawSettlementHand} from './SettlementHand';

const scoring=(e:ScoreEvent)=>!['base','finalScore','afterHand','onStageClear','beforeFailure'].includes(e.phase);
const increased=(e:ScoreEvent,metric:'H'|'M')=>Rational.fromJSON(e.after[metric]).compare(Rational.fromJSON(e.before[metric]))>0;
const multiplicative=(e:ScoreEvent)=>scoring(e)&&increased(e,'M')&&['multiply-multiplier','read-coefficient','rescue-multiplier','route-factor'].includes(e.operation);
const retriggered=(e:ScoreEvent)=>scoring(e)&&e.operation==='retrigger-card'&&BigInt(e.value.n)>0n;
const benefited=(e:ScoreEvent)=>scoring(e)&&(increased(e,'H')||increased(e,'M')||retriggered(e));
/** Event value is a source factor. The final accumulator belongs to the entire hand. */
export function settlementFacts(run:R2RunState,cleared:boolean,skipped=false){
 const saved=resultStageFacts(run,cleared,skipped),trace=saved.trace;
 const factors=trace?.events.filter(multiplicative)??[];
 const score=BigInt(trace?.finalScore??'0');
 const retriggers=trace?.events.filter(e=>scoring(e)&&e.operation==='retrigger-card'&&BigInt(e.value.n)>0n).length??0;
 const tier=score>=100000000n?3:score>=1000000n?2:factors.length>=2||retriggers>=2?1:0;
 const tag=skipped?'换场留影':!cleared?'本局结束':tier===3?'亿分落定':tier===2?(score>=10000000n?'千万喝彩':'百万喝彩'):tier===1?'连锁成势':'本场结算';
 const hero=trace?.events.find(e=>scoring(e)&&e.sourceType==='character'&&e.sourceDefinitionId===run.characterId&&(increased(e,'H')||increased(e,'M')));
 const cardEvent=(trace&&strongestJokerFactor(trace,factors))??trace?.events.find(e=>e.sourceType==='joker'&&benefited(e));
 const card=cardEvent?{id:cardEvent.sourceDefinitionId,name:cardDefinitionName(r2JokerDefinitionFor(run,cardEvent.sourceDefinitionId)),event:cardEvent}:undefined;
 const operation=(e:ScoreEvent)=>multiplicative(e)?'×'+readableFractionText(scoreSourceProcess(trace!,e,'')?.factor??e.value):increased(e,'H')?'热度 +'+readableFractionText(e.value):'倍率 +'+readableFractionText(e.value);
 const cardEvents=card?trace!.events.filter(e=>e.sourceType==='joker'&&e.sourceInstanceId===card.event.sourceInstanceId&&benefited(e)):[];
 const reads=new Map<string,number>();
 for(const e of cardEvents.filter(e=>!retriggered(e))){const copy=e.operation==='read-growth'?'读取 +'+readableFractionText(e.value)+(increased(e,'H')?' 热度':' 倍率'):operation(e);reads.set(copy,(reads.get(copy)??0)+1);}
 const repeatCount=cardEvents.filter(retriggered).reduce((sum,e)=>sum.add(Rational.fromJSON(e.value)),new Rational(0n));
 const labels=[...(repeatCount.compare(new Rational(0n))>0?['再计分'+readableFractionText(repeatCount.toJSON())+'次']:[]),...[...reads].map(([copy,count])=>count>1?copy.replace('热度 +','热+').replace('倍率 +','倍+').replaceAll(' ','')+'·'+count+'次':copy)];
 const cardCopy=card?(labels.length>2?labels[0]+'\n另'+(cardEvents.length-[...reads.values()][0])+'笔':labels.join('\n')):undefined;
 const heroCopy=hero?(trace?.xiemuBurn?.cost?'燃'+trace.xiemuBurn.cost+'金 · ':trace?.azaoCharge?.release?'释放'+trace.azaoCharge.before.charge+'层 · ':'本手兑现 · ')+operation(hero):'本局角色';
 const heroSkill=hero&&savedSkillName(run,trace!,hero);
 const routes=trace?.events.filter(e=>e.operation==='route-factor'&&multiplicative(e))??[];
 const routeCopy=routes.length?'本局资历 '+routes.map(route=>route.routeFamily+String(route.resourceBefore)+' · ×'+readableFractionText(route.value)).join(' · '):undefined;
 const routeSummary=isR2BoundedClear(run)&&routes.length?'过关加成 · '+routes.map(route=>'×'+readableFractionText(route.value)).join(' · '):routes.length?'本局'+routes.map(route=>({G:'同点',S:'顺子',F:'同花'}[route.routeFamily!])+route.resourceBefore+'场').join(' · '):undefined;
 // Keep the complete ordered trace in the existing inspection. This line is a subset, never a claimed total.
 const jokerFactorSourceCount=new Set(factors.filter(e=>e.sourceType==='joker').map(e=>e.sourceInstanceId)).size;
 const chain=factors.filter(e=>e.sourceType==='joker').slice(0,3).map(e=>cardDefinitionName(r2JokerDefinitionFor(run,e.sourceDefinitionId))+' ×'+readableFractionText(e.value));
 const handLabel=trace?HAND_LABELS[trace.handType]:undefined;
 const handCards=trace?trace.sets.playedIds.map(id=>trace.cards.find(card=>card.id===id)).filter((card):card is NonNullable<typeof card>=>!!card).map(card=>rankLabel(card.rank)+SUIT_SYMBOL[card.suit]).join('  '):undefined;
 const scoreExplanation=trace?readableScoreFormula(trace.accumulator.H,trace.accumulator.M,trace.finalScore):undefined;
 return {...saved,reviewBook:reviewBookReceipt(run,cleared,skipped),stageTotal:run.stage?.heat??'0',tier,tag,hero,heroSkill,heroCopy,card,cardCopy,operation,routeCopy,routeSummary,chain,jokerFactorSourceCount,factorCount:factors.length,handLabel,handCards,scoreExplanation};
}

/** Initial viewport budget. The rendered paper is then shortened to its actual content. */
export function settlementContentHeight(width:number,heroCaption=false,highScore=false){
 return width>=600?344:highScore||heroCaption?322:302;
}

export function settlementPlan(b:Box,short=false){
 const desktop=b.width>=600&&!short,compact=short||b.height<290,pad=desktop?24:12;
 const heroWidth=desktop?176:compact?80:96;
 const scoreX=b.x+pad+heroWidth+(desktop?32:14),scoreWidth=b.x+b.width-pad-scoreX;
 const topHeight=desktop?142:compact?108:138,sourceY=b.y+pad+topHeight+8;
 const reward={x:b.x+pad,y:b.y+b.height-(compact?34:44),width:b.width-pad*2,height:compact?26:32};
 return {desktop,short,compact,
  hero:{x:b.x+pad,y:b.y+pad,width:heroWidth,height:desktop?b.height-74:topHeight},
  score:{x:scoreX,y:b.y+pad,width:scoreWidth,height:topHeight},
  source:{x:desktop?scoreX:b.x+pad,y:sourceY,width:desktop?scoreWidth:b.width-pad*2,height:Math.max(40,reward.y-sourceY-10)},reward};
}

function fit(view:SceneView,x:number,y:number,text:string,size:number,width:number,color=C.ink,name='',center=false){
 const item=view.text(x,y,text,size,color).setName(name);
 if(center)item.setOrigin(.5,0);
 for(let font=size;item.width>width&&font>14;)item.setFontSize(--font);
 if(item.width>width)item.setWordWrapWidth(width,true);
 return item;
}

/** Read only: every caption comes from the saved trace; optional art never moves a fact. */
export function drawSettlement(scene:Phaser.Scene,view:SceneView,b:Box,run:R2RunState,cleared:boolean,skipped:boolean,formulaOverride?:string,rewardLabel?:string){
 const facts=settlementFacts(run,cleared,skipped);
 if(pcResultViewport(view.layout.width,view.layout.height,view.layout.safe))return drawPcSettlement(scene,view,b,run,cleared,skipped,facts,formulaOverride,rewardLabel);
 if(mobileResultViewport(view.layout.width,view.layout.height))return drawMobileSettlement(scene,view,b,run,cleared,skipped,facts,formulaOverride,rewardLabel);
 const lost=!cleared&&!skipped,p=settlementPlan(b,view.layout.height<500);
 const paper=scene.add.graphics().setName('result-art/stage').setData('bounds',b);
 view.add(paper);
 const grain=paperGrainSprite(scene,{x:b.x+3,y:b.y+3,width:b.width-6,height:b.height-6},SHEET_GRAIN),paperTexture=grain?view.add(grain):undefined;
 const main=p.score,compact=p.compact;
 const hand=skipped?'本场跳过':'本场总得分';
 const tag=fit(view,main.x,main.y,hand,14,main.width,C.jade,'result/hand');
 // The stage total is the result. The last trace explains one contributing hand only.
 const exactScore=facts.stageTotal,scoreLabel=(exactScore.length>15&&/[1-9]/.test(exactScore.slice(3))?'≈':'')+heatText(exactScore);
 const size=p.desktop?(facts.tier>=2?66:60):compact?34:44;
 const score=view.text(main.x,tag.y+tag.height+3,scoreLabel,size,facts.tier?C.red:C.ink).setName('result/score').setWordWrapWidth(0).setFontFamily(SCORE_FONT).setFontStyle('bold').setData('exactScore',exactScore);
 for(let font=size;score.width>main.width&&font>24;)score.setFontSize(--font);
 if(score.width>main.width)score.setScale(main.width/score.width);
 const formula=formulaOverride??(lost?'目标 '+heatText(run.stage!.targetHeat)+' · 差 '+heatText((BigInt(run.stage!.targetHeat)-BigInt(facts.stageTotal)).toString()):facts.trace?'目标 '+heatText(run.stage!.targetHeat)+' · 已过关':skipped?'本场跳过':'本场累计 '+heatText(facts.stageTotal));
 const formulaText=fit(view,main.x,score.y+score.displayHeight+3,formula,14,main.width,C.jade,'result/formula');
 const receipt=lost?failureSummary(run).lastHand:facts.handLabel?'本手牌型 · '+facts.handLabel:'末手记录不可用';
 const receiptText=fit(view,main.x,formulaText.y+formulaText.height+3,skipped?'没有本场计分':receipt,14,main.width,C.jade,'result/gap');
 // The played combination and whole-hand calculation remain visible even
 // when a joker owns the separate contribution panel below.
 let receiptBottom=receiptText.y+receiptText.height;
 if(facts.handLabel){
  const combination=drawSettlementHand(view,facts.trace!,main.x,receiptBottom+3,main.width,14);
  const calculation=fit(view,main.x,combination.bottom+3,'末手计算 · '+facts.scoreExplanation,14,main.width,C.jade,'result/score-explanation');
  receiptBottom=calculation.y+calculation.height;
 }
 if(p.desktop&&facts.tier>=2)fit(view,main.x+main.width,main.y,facts.tag,14,main.width*.45,C.red,'result/tier').setOrigin(1,0);
 const artLayer=scene.add.container(0,0).setName('result-art/source-layer');view.add(artLayer);
 let contentBottom=receiptBottom,reviewBookBand:Box|undefined;
 const paint=()=>{
  artLayer.removeAll(true);const start=view.root.length;
  const addArt=(key:string,box:Box,name:string,id:string)=>{const image=animateJokerImage(scene,scene.add.image(box.x+box.width/2,box.y+box.height/2,key)).setName(name).setData('assetId',id).setData('bounds',box);image.setScale(Math.min(box.width/image.width,box.height/image.height));view.add(image);return image;};
  const hero=p.hero,artHeight=p.desktop?168:compact?(facts.hero?40:64):facts.hero?76:96,key=selectionPortraitKey(run.characterId),box={...hero,height:artHeight};
  let heroImage:Phaser.GameObjects.Image|undefined;
  if(scene.textures.exists(key))heroImage=addArt(key,box,'result-art/hero',run.characterId+'.selection');
  else if(scene.textures.exists(avatarKey(run.characterId)))heroImage=addArt(avatarKey(run.characterId),box,'result-art/hero',run.characterId+'.avatar');
  else fit(view,hero.x+hero.width/2,hero.y+10,getCharacter(run.characterId).name,18,hero.width,C.ink,'result-art/hero-fallback',true);
  const name=fit(view,hero.x+hero.width/2,hero.y+artHeight+3,getCharacter(run.characterId).name,p.desktop?20:16,hero.width,C.ink,'result/hero-name',true).setFontStyle('bold');
  let heroBottom=name.y+name.height;
  if(facts.hero){
   const skill=fit(view,hero.x+hero.width/2,name.y+name.height+2,facts.heroSkill??'',14,hero.width,C.red,'result/hero-skill',true).setFontStyle('bold');
   // The exact source operation remains directly attached to its owner.
   const effect=fit(view,hero.x+hero.width/2,skill.y+skill.height+2,facts.heroCopy.replace('本手兑现 · ',''),14,hero.width,C.red,'result/hero-effect',true).setData('ownerCharacter',run.characterId);
   heroBottom=effect.y+effect.height;
  }
  const topBottom=p.desktop?receiptBottom:Math.max(receiptBottom,heroBottom);
  const source={...p.source,y:topBottom+(compact?8:12)};let sourceBottom=topBottom;
  if(lost){
   const lostGuidance=failureGuidance(run);
   const reason=fit(view,source.x,source.y,failureSummary(run).reason,14,source.width,C.ink,'result/failure-reason');sourceBottom=reason.y+reason.height;
   if(lostGuidance){
    const comfort=view.text(source.x,sourceBottom+3,`${lostGuidance.comfort.speaker}：${lostGuidance.comfort.line}`,14,C.jade,source.width).setName('result/comfort');sourceBottom=comfort.y+comfort.height;
    if(!p.short&&lostGuidance.highlight){const hi=view.text(source.x,sourceBottom+2,lostGuidance.highlight,13,C.mutedInk,source.width).setName('result/run-highlight');sourceBottom=hi.y+hi.height;}
   }
  }else if(facts.card){
   const card=facts.card,cardWidth=compact?32:p.desktop?52:40,cardBox={x:source.x,y:source.y,width:cardWidth,height:cardWidth*1.4},cardKey=jokerArtKey(card.id),textX=source.x+cardWidth+12,textWidth=source.width-cardWidth-12;
   if(cardKey&&scene.textures.exists(cardKey))addArt(cardKey,cardBox,'result-art/source',card.id+'.thumbnail');
   else {view.material(cardBox,T.paper,T.paper,3);fit(view,cardBox.x+cardWidth/2,cardBox.y+5,'来源',14,cardWidth-4,C.jade,'result-art/source-fallback',true);}
   const label=fit(view,textX,source.y,'末手来源 · '+card.name,p.desktop?17:14,textWidth,C.ink,'result/source-continuity').setFontStyle('bold');
   const effect=fit(view,textX,label.y+label.height+2,p.short?facts.cardCopy!.replaceAll('\n',' · '):facts.cardCopy!,14,textWidth,C.red,'result/source-effect');
   sourceBottom=Math.max(cardBox.y+cardBox.height,effect.y+effect.height);
   const growth=facts.growth?.definitionId===card.id&&facts.growth.instanceId===card.event.sourceInstanceId?facts.growth:undefined;
   if(growth){const saved=fit(view,textX,effect.y+effect.height+2,'手后 '+growth.before+' → '+growth.after,14,textWidth,C.jade,'result/growth-saved').setData('ownerSourceInstance',card.event.sourceInstanceId);sourceBottom=Math.max(sourceBottom,saved.y+saved.height);}
  }
  if(sourceBottom>topBottom)view.add(scene.add.graphics().lineStyle(1,facts.tier?T.red:T.jade,.32).beginPath().moveTo(source.x,source.y-5).lineTo(source.x+source.width,source.y-5).strokePath()).setName('result-art/contribution-rule');
  contentBottom=Math.max(heroBottom,sourceBottom,receiptBottom);
  if(facts.reviewBook){
   const receipt=facts.reviewBook,x=b.x+(p.desktop?24:12),y=contentBottom+12,width=b.width-(p.desktop?48:24),imageSize=36,textX=x+imageSize+16,textWidth=width-imageSize-24;
   const panel=scene.add.graphics().setName('result-art/review-book-band');view.add(panel);
   const label=fit(view,textX,y+7,receipt.label,p.desktop?18:16,textWidth,C.jade,'result/review-book').setFontStyle('bold').setData('sourceEventId',receipt.eventId).setData('clearId',receipt.clearId);
   const saved=fit(view,textX,label.y+label.height+2,'本章最常用牌型 · 升级已保存',14,textWidth,C.jade,'result/review-book-saved');
   reviewBookBand={x,y,width,height:Math.max(imageSize+12,saved.y+saved.height+7-y)};
   panel.fillStyle(T.jadeSoft,.85).fillRoundedRect(x,y,width,reviewBookBand.height,5).lineStyle(1,T.jade,.4).strokeRoundedRect(x,y,width,reviewBookBand.height,5);
   const key=goodsArtKey('U09');
   if(scene.textures.exists(key))addArt(key,{x:x+6,y:y+(reviewBookBand.height-imageSize)/2,width:imageSize,height:imageSize},'result-art/review-book','U09');
   else fit(view,x+imageSize/2+6,y+reviewBookBand.height/2,'本',20,imageSize,C.jade,'result-art/review-book-fallback',true).setOrigin(.5);
   contentBottom=y+reviewBookBand.height;
  }
  artLayer.add(view.root.list.slice(start));return heroImage;
 };
 const hero=paint();
 const reward={...p.reward,y:contentBottom+(compact?12:16)};
 let rewardText:Phaser.GameObjects.Text|undefined;
 if(cleared&&!skipped&&rewardLabel){
  const size=compact?14:rewardLabel.includes(' · ')?16:20;
  rewardText=fit(view,reward.x+reward.width/2,reward.y+7,rewardLabel,size,reward.width-32,C.ink,'result/reward',true).setFontStyle('bold');
  // Bold metrics can add a line; include the final measured height in the paper.
  if(rewardText.width>reward.width-32)rewardText.setWordWrapWidth(reward.width-32,true);
  reward.height=Math.max(reward.height,rewardText.height+10);
 }
 const bottom=cleared&&!skipped?reward.y+reward.height:contentBottom;
 const stage={...b,height:bottom-b.y+(compact?8:16)};
 paper.setData('bounds',stage).clear().fillStyle(T.paperLight).fillRoundedRect(stage.x,stage.y,stage.width,stage.height,6).lineStyle(1,T.divider,.65).strokeRoundedRect(stage.x+.5,stage.y+.5,stage.width-1,stage.height-1,6);
 paperTexture?.setSize(stage.width-6,stage.height-6);
 return {facts,score,reward,rewardText,paint,hero,stage,reviewBookBand};
}

/** One local ink glow; receipt text and art stay still and readable throughout. */
export function mountReviewBookMotion(scene:Phaser.Scene,root:Phaser.GameObjects.Container,b:Box){
 const glow=scene.add.graphics().lineStyle(3,T.jade,.65).strokeRoundedRect(b.x+2,b.y+2,b.width-4,b.height-4,5).setName('result/review-book-motion');
 root.add(glow);const start=performance.now();let disposed=false;
 const dispose=()=>{if(disposed)return;disposed=true;scene.events.off('update',update);if(glow.active)glow.destroy();};
 const update=()=>{const t=Math.min(1,(performance.now()-start)/900);glow.setAlpha(Math.sin(Math.PI*t));if(t===1)dispose();};
 scene.events.on('update',update);update();return {dispose};
}

/** One real second, independent of Phaser's acceleration. No input or command callback. */
export function mountSettlementMotion(scene:Phaser.Scene,root:Phaser.GameObjects.Container,stage:Box,score:Phaser.GameObjects.Text,hero:Phaser.GameObjects.Image|undefined,tier:number,lost:boolean){
 // Mobile cutouts touch the screen edge: animate only the score, never slide
 // the full source frame outside the viewport. Desktop keeps its own entrance.
 if(score.getData('mobilePoster'))return mountPcSettlementMotion(scene,score,undefined,lost);
 if(score.getData('pcPoster'))return mountPcSettlementMotion(scene,score,hero,lost);
 const group=scene.add.container(0,0).setName(lost?'result/failure-motion':'result/victory-motion').setData('startedAt',performance.now());
 // Insert behind every fact; geometry stays strictly inside the result paper.
 const paperIndex=root.list.findIndex(o=>o.name==='result-art/stage');root.addAt(group,Math.max(0,paperIndex+2));const strokes=scene.add.graphics();group.add(strokes);
 const color=lost?T.ink:tier?T.red:T.jade,count=lost?2:tier+1;
 for(let i=0;i<count;i++){const y=stage.y+stage.height*(.3+i*.10);strokes.fillStyle(color,.035+i*.012).fillPoints([{x:stage.x+18,y:y+8},{x:stage.x+stage.width-18,y:y-3},{x:stage.x+stage.width-24,y:y+7},{x:stage.x+22,y:y+17}],true);}
 const number=score.getBounds(),landInk=scene.add.graphics().setName('result-art/landing-ink');group.add(landInk);
 if(!lost&&tier>=1){for(let i=0;i<tier;i++){const y=number.y+number.height+3+i*3;landInk.lineStyle(i===0?3:1,color,.65-i*.15).beginPath().moveTo(number.x+number.width*.04,y).lineTo(number.x+number.width*.96,y-2).strokePath();}}
 const started=performance.now(),sx=score.scaleX,sy=score.scaleY,hx=hero?.x,hy=hero?.y;let disposed=false;
 const restore=()=>{if(score.active)score.setScale(sx,sy);if(hero?.active)hero.setPosition(hx!,hy!);};
 const dispose=()=>{if(disposed)return;disposed=true;scene.events.off('update',update);restore();if(group.active)group.destroy();};
 const update=()=>{const beat=settlementBeat(performance.now()-started,tier,lost);group.setData('phase',beat.phase).setData('elapsedMs',performance.now()-started);
  if(score.active)score.setScale(sx*beat.scale,sy*beat.scale);
  if(hero?.active)hero.y=hy!+(lost?-1:1)*7*(1-beat.scale);
  strokes.setAlpha(beat.alpha);landInk.setAlpha(beat.alpha).setScale(beat.phase==='charge'?.7:1,1);
  if(beat.progress===1)dispose();
 };
 scene.events.on('update',update);update();return {dispose};
}

