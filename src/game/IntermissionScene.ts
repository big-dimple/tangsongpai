import {mobileResultViewport} from './MobileSettlementPresentation';
import {pcHeroKey,pcHeroURL} from './PcHeroArt';
import {pcResultViewport} from './PcSettlementPresentation';
import {cardDefinitionName} from './tangsongCardNames';
import {warmNextSceneImages} from './StageImageWarmup';
import {heroText} from './HeroIdentity';
import {formatScoreReview} from './ScoreReview';
import {heroStageContinuity} from './HeroStageContinuity';
import {drawSettlement,mountSettlementMotion,mountReviewBookMotion,settlementFacts,settlementContentHeight} from './SettlementPresentation';
import {ReviewBookCue} from './ReviewBookReceipt';
import {goodsArtKey} from './GoodsArtLoading';
import {loadResultSourceArt} from './ResultStageArt';
import {jokerArtPreviewUrl} from './jokerArt';
import {paperSceneStart,qiyuSceneStart} from './PaperFlow';
import {sealReach,staticSealStamp,SEAL_BEAT} from './SealStamp';
import {beginPaperTransition} from './PaperTransition';
import {bindNoviceGuide} from './NoviceGuideBinding';
import {noviceGuide} from './NoviceGuide';
import {needsGuidedPractice} from './GuidedTutorial';
import {noviceGuideCanvasBox} from './NoviceGuideView';
import {requestTutorialReplay} from './TutorialEntry';
import {skipTutorialToNormal} from './RunMenu';
import {savedTouyeWager} from './TouyeWagerCopy';
import {savedBossImpact} from './SavedBossImpact';
import {stageIdentity} from './StageIdentity';
import {jokerArtKey} from './jokerArt';
import {showBuildJourney} from './BuildJourneyDialog';
import {showDeckInspection} from './DeckInspector';
import {stageGiftReceipt} from './StageGiftReceipt';
import {toolInfo,itemInfo,goodsArtPortrait} from './r2ToolInfo';
import {savedGrowthDiscovery} from './JokerGrowthCausality';
import Phaser from 'phaser';
import {R2_MODE_CATALOG} from '../content/r2Modes';
import {readRunProgress} from '../platform/RunProgress';
import {AudioEngine,type FailureCue} from '../audio/AudioEngine';
import {getR2Stage} from '../domain/r2Run';
import type {R2RunState} from '../domain/r2Run';
import {r2JokerDefinitionFor} from '../domain/r2ContentProfiles';
import {r2BossText} from '../domain/r2Chapter';
import {heatText} from './scoreText';
import {runController,dispatchRun,startRun} from './runAdapter';
import {gameSession} from './session';
import {getCharacter} from './characters';
import {stageOutcome} from './stageOutcome';
import {failureSummary,failureGuidance} from './FailureSummary';
import {lossStreakStore} from './RunHintsPreferences';
import {finaleKeepsake} from './FinaleKeepsake';
import {endlessContinuationCopy} from './EndlessContinuationCopy';
const nextStagePreview=(run:R2RunState)=>{
 const locked=getR2Stage(run.stageIndex,run.tourMode,run.difficulty,run);if(locked)return locked;
 if(run.dynamicEndless?.status!=='active')return;
 const spec=getR2Stage(run.stageIndex,run.tourMode,run.difficulty,{contentVersion:run.contentVersion,contentHash:run.contentHash});
 return spec?{...spec,targetHeat:'待定'}:undefined;
};
import {selectionPortraitKey,selectionPortraitURL} from './portraits';
import {showHeroExplanation} from './HeroExplanation';
import {EffectQueue} from '../core/EffectQueue';
import {REWARD_COIN,RewardCoinCue,loadRewardCoin,addRewardCoin,animateRewardCoin} from './RewardCoin';
import {SceneView} from './SceneView';
import {DetailDialog} from './DetailDialog';
import {SKIP_ITEM_LABELS} from './ConsumableDialog';
import type {Box} from './layout';
import {assetUrl,ATELIER_CSS as AC,ATELIER_THEME as AT} from './theme';
import {resultLayout} from './IntermissionLayout';
import {drawPcSettlementArt} from './PcSettlementArt';
import {mountResultViewport} from './IntermissionScroll';

export interface IntermissionResult {cleared:boolean;stageIndex:number;stageHeat:string;handsLeft:number;goldEarned:number;failureCue?:FailureCue;rewardClearId?:string}

export class IntermissionScene extends Phaser.Scene {
  private result!:IntermissionResult;
  private view!:SceneView;
  private lifecycle=0;
  private sourceArtRequest?:AbortController;
  private paintSourceArt?:()=>void;
  private busy=false;
  private notice='';
  private earlyLossStreak=0;
  private firstRender=true;
  private resultContent?:Phaser.GameObjects.Container;
  private releaseViewport?:()=>void;
  private resultScroll=0;
  private resultReceiptBottom=0;
  private noviceGuideClosed=false;
  private noviceGuideBottom=0;
  private noviceGuideHandle?:import('./NoviceGuideBinding').NoviceGuideUnmount;
  private headerGuard?:Box;
  private readonly rewardCue=new RewardCoinCue();
  private readonly reviewBookCue=new ReviewBookCue();
  private reviewBookMotion?:{dispose:()=>void};
  private readonly rewardEffects=new EffectQueue();
  private outcomeMotion?:{dispose:()=>void};
  private celebrationTimer?:Phaser.Time.TimerEvent;
  private readonly dialog=new DetailDialog();
  private readonly audio=AudioEngine.shared;
  constructor(){super('intermission');}
  init(data:IntermissionResult):void {this.result=data;}
  private get ready():boolean {const session=gameSession();return !this.busy&&runController(this)?.status==='idle'&&session.lease.writable&&!session.pendingRun&&!session.working;}
  private stopSourceArt():void {this.sourceArtRequest?.abort();this.sourceArtRequest=undefined;}
  private requestSourceArt():void {
    // Optional transport belongs to a mounted result view, independent of ending audio.
    if(!this.paintSourceArt)return;
    const {width,height,safe}=this.view.layout,pc=pcResultViewport(width,height,safe)||mobileResultViewport(width,height);
    const controller=runController(this),run=controller?.state;if(!controller||!run?.stage||(run.stage.skipResult&&!pc))return;
    const facts=settlementFacts(run,this.result.cleared,!!run.stage.skipResult),source=facts.card;
    // The PC spread renders only the transparent hero; source and review-book art belong to the legacy view.
    const candidates=[{key:pc?pcHeroKey(run.characterId):selectionPortraitKey(run.characterId),url:pc?pcHeroURL(run.characterId):selectionPortraitURL(run.characterId)},...(!pc&&source?[{key:jokerArtKey(source.id),url:jokerArtPreviewUrl(source.id)}]:[]),...(!pc&&facts.reviewBook?[{key:goodsArtKey('U09'),url:itemInfo('U09').artUrl}]:[])].filter((item):item is {key:string;url:string}=>!!item.key&&!!item.url&&!this.textures.exists(item.key));
    if(!candidates.length)return;
    this.stopSourceArt();const request=this.sourceArtRequest=new AbortController(),lifecycle=this.lifecycle;
    const current=()=>this.sourceArtRequest===request&&!request.signal.aborted&&lifecycle===this.lifecycle&&this.sys.settings.active&&!this.busy&&runController(this)===controller&&controller.state===run;
    for(const item of candidates)void loadResultSourceArt(this,item.key,item.url,request.signal,current).then(loaded=>{
      if(loaded&&current())this.paintSourceArt?.();
    });
  }
  private mobileMenuAvoid():Box {
    const l=this.view.layout,fallback:Box={x:l.width-l.safe.right-64,y:0,width:64+l.safe.right,height:l.safe.top+62};
    if(typeof document==='undefined')return fallback;
    const toggle=document.querySelector<HTMLElement>('.run-menu-toggle'),canvas=this.game.canvas?.getBoundingClientRect?.();
    if(!toggle||!canvas?.width||!canvas?.height)return fallback;
    const r=toggle.getBoundingClientRect();
    if(r.width<=0||r.height<=0)return fallback;
    const sx=l.width/canvas.width,sy=l.height/canvas.height,x=Math.max(0,(r.left-canvas.left)*sx-8),bottom=Math.min(l.height,(r.bottom-canvas.top)*sy+8);
    return {x,y:0,width:Math.max(0,l.width-x),height:Math.max(0,bottom)};
  }
  create():void {
    warmNextSceneImages(this,'shop');
    this.lifecycle++;this.busy=false;this.notice='';this.firstRender=true;this.resultScroll=0;
    this.noviceGuideClosed=false;this.noviceGuideBottom=0;this.noviceGuideHandle=undefined;this.headerGuard=undefined;
    const motion=typeof window==='undefined'?undefined:window.matchMedia('(prefers-reduced-motion: reduce)');
    const preference=()=>{if((gameSession().reducedMotion||motion?.matches)&&this.scene.isActive()){this.firstRender=false;this.render();}};
    const suspend=()=>{if(this.scene.isActive()){this.firstRender=false;this.audio.cancelPresentation();this.render();}};
    const visibility=()=>{if(document.hidden)suspend();};
    if(typeof window!=='undefined')window.addEventListener('tangsongpai-presentation',preference);
    motion?.addEventListener('change',preference);
    if(typeof window!=='undefined')window.addEventListener('blur',suspend);
    if(typeof document!=='undefined')document.addEventListener('visibilitychange',visibility);
    const retire=()=>{if(typeof window!=='undefined'){window.removeEventListener('tangsongpai-presentation',preference);window.removeEventListener('blur',suspend);}if(typeof document!=='undefined')document.removeEventListener('visibilitychange',visibility);motion?.removeEventListener('change',preference);this.events.off('shutdown',retire);this.events.off('destroy',retire);this.releaseViewport?.();this.releaseViewport=undefined;this.noviceGuideHandle=undefined;this.lifecycle++;this.stopSourceArt();this.paintSourceArt=undefined;this.dialog.close();this.stopCelebration();};
    this.events.once('shutdown',retire);this.events.once('destroy',retire);
    const run=runController(this)?.state;if(!run?.stage){this.scene.start('character-select');return;}
    this.earlyLossStreak=lossStreakStore.recordRunOutcome(run);
    this.cameras.main.setBackgroundColor('#100d13');
    const skipped=run.phase==='run-lost'?false:!!run.stage.skipResult;this.audio.setScene(run.stage.index%3===2?'boss':'table');
    this.audio.preloadSceneMusic(run.phase==='run-lost'?'menu':'shop');
    if(!skipped){
      if(this.result.cleared){const outcome=stageOutcome(run.stage,run.lastTrace);if(outcome.intensity>1)this.audio.overkill(outcome.intensity);else this.audio.success();}
      else {
        const cue=this.result.failureCue;
        if(run.phase==='run-lost'&&run.outcome?.reason!=='abandoned'&&cue?.runId===run.runId&&cue.commandSeq===run.commandSeq)this.audio.failure(cue);
      }
    }
    this.view=new SceneView(this,()=>this.render());
    this.view.controllerAction=action=>{
      if(action==='play')return this.view.activatePrimaryControllerTarget();
      return false;
    };
    this.render();this.requestSourceArt();
    const unmountNoviceGuide=this.noviceGuideHandle=bindNoviceGuide(this,{
      kind:'intermission',
      getGeometry:hint=>{
        const l=this.view.layout,canvas=this.game.canvas.getBoundingClientRect(),viewport=this.resultContent?.getData('viewport') as {top:number}|undefined;
        const reserve=hint.step==='complete'||hint.step==='replay'?128:86,top=viewport?.top??0;
        const map=(box:Box)=>noviceGuideCanvasBox(box,canvas,l);
        if(mobileResultViewport(l.width,l.height)){
          if(this.noviceGuideClosed&&this.headerGuard){
            const below=Math.max(top,this.headerGuard.y+this.headerGuard.height+4);
            return {avoid:[map(this.mobileMenuAvoid()),map(this.headerGuard),map({x:0,y:below,width:l.width,height:Math.max(0,l.height-below)})]};
          }
          return {avoid:[map(this.mobileMenuAvoid()),map({x:0,y:top,width:l.width,height:Math.max(0,l.height-top)})]};
        }
        return {avoid:top>reserve?[map({x:0,y:0,width:l.width,height:top-reserve}),map({x:0,y:top,width:l.width,height:l.height-top})]:[]};
      },
      onPresented:presented=>{
        const l=this.view.layout;if(!mobileResultViewport(l.width,l.height))return;
        if(!presented){if(this.noviceGuideBottom>0){this.noviceGuideBottom=0;this.firstRender=false;this.render();}return;}
        if(this.noviceGuideClosed)return;
        const panel=document.querySelector<HTMLElement>('[data-novice-guide-panel]'),canvas=this.game.canvas?.getBoundingClientRect?.();
        if(!panel||!canvas?.height)return;
        const r=panel.getBoundingClientRect(),fullHeight=r.height+Math.max(0,panel.scrollHeight-panel.clientHeight);
        const bottom=Math.min(Math.round(l.height*.32),Math.ceil((r.top+fullHeight-canvas.top)*l.height/canvas.height));
        if(bottom>0&&Math.abs(bottom-this.noviceGuideBottom)>2){
          this.noviceGuideBottom=bottom;this.firstRender=false;this.render();
          requestAnimationFrame(()=>{if(this.sys.settings.active)this.noviceGuideHandle?.refresh();});
        }
      },
      onVisibilityChange:closed=>{
        if(this.noviceGuideClosed===closed)return;
        this.noviceGuideClosed=closed;if(closed)this.noviceGuideBottom=0;
        this.firstRender=false;this.render();
      },
      visible:()=>!this.busy&&!document.querySelector('dialog[open]'),
      onDetails:hint=>{if(hint.details)this.dialog.open('计分与规则',hint.details,[],{closeLabel:'返回练习'});},
      onReplay:()=>requestTutorialReplay(),
      onSkip:()=>skipTutorialToNormal(this.game),
      onComplete:()=>skipTutorialToNormal(this.game,'complete'),
    });
    this.events.once('shutdown',unmountNoviceGuide);
  }
  private render():void {
    if(this.busy)this.stopSourceArt();
    const v=this.view,l=v.layout,bottom=l.safe.bottom;
    const run=runController(this)!.state,resultFacts=settlementFacts(run,this.result.cleared,!!run.stage?.skipResult),stage={...getR2Stage(this.result.stageIndex,run.tourMode,run.difficulty,run)!,targetHeat:run.stage!.targetHeat},character=getCharacter(run.characterId);
    const mobile=mobileResultViewport(l.width,l.height),preferred=mobile?Math.max(200,Math.min(342,l.height-350)):settlementContentHeight(l.width,!!resultFacts.hero,resultFacts.tier>=2);
    const pc=pcResultViewport(l.width,l.height,l.safe);
    let p=resultLayout(l.width,l.height,0,preferred,pc,l.safe.left,l.safe.right);
    const nextStage=this.result.cleared&&run.phase==='stage-cleared'?nextStagePreview(run):undefined,skipped=run.phase==='run-lost'?null:run.stage?.skipResult,won=run.phase==='run-won',capped=this.result.cleared&&run.phase==='stage-cleared'&&!nextStage,lost=!this.result.cleared&&!skipped&&!won;
    const owner=runController(this)!,guidedPractice=!!nextStage&&needsGuidedPractice(owner),rollback=lost&&owner.rollbackAvailable;
    const animateIn=this.firstRender&&!gameSession().reducedMotion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.releaseViewport?.();this.releaseViewport=undefined;this.stopCelebration();v.clear();this.paintSourceArt=undefined;v.paperBackground(pc);if(pc)drawPcSettlementArt(this,v);const backgroundCount=v.root.length;
    const content=this.resultContent=this.add.container(0,0).setName('result/content');
    const identity=stageIdentity(stage.index,run.stage!.boss,run.tourMode,run.difficulty,run)!;
    const stageLabel=v.text(p.x,p.top,(run.tourMode==='endless'?'无尽 · ':'')+stage.name+' · '+character.name,14,identity.isBoss?AC.cinnabarSoft:AC.mist,p.w-116).setName('stage-identity/result');
    if(p.pc)stageLabel.setOrigin(.5,0).setX(p.x+p.w/2);
    const guidance=lost?failureGuidance(run,{earlyLossStreak:this.earlyLossStreak}):undefined;
    const title=capped?'本局暂止于此':skipped?'换一场，再对局':won?(run.mode==='tutorial'?'教学对局完成！':run.mode==='challenge'?'挑战完成！':'八章通关'):this.result.cleared?(identity.isBoss?'压轴过关 · '+identity.title:'本场获胜'):guidance?.title??'此局结束，再来一局';
    const titlePlate=p.pc?v.add(this.add.graphics().setName('result/title-plate')):undefined;
    const titleText=v.displayText(p.x,p.top+(p.short?22:28),title,p.pc?(l.width<1500?40:48):p.short||p.portrait&&identity.isBoss?22:p.portrait?26:34,identity.isBoss&&this.result.cleared?'#ffbfa6':AC.goldBright,p.w).setName('result/title').setFontStyle('bold');
    const mobileRightPad=mobile?60:0,titleMax=p.pc?p.w-36:Math.max(120,p.w-mobileRightPad);
    if(p.pc||mobile){titleText.setWordWrapWidth(0);for(let size=mobile?26:l.width<1500?40:48;titleText.width>titleMax&&size>(mobile?18:24);)titleText.setFontSize(--size);}
    if(p.pc){
      titleText.setOrigin(.5,0).setX(p.x+p.w/2).setAlign('center').setColor(lost||skipped||capped?AC.celadon:AC.goldBright);
      const box=titleText.getBounds(),center=box.x+box.width/2,y=box.y+box.height+2,tone=lost||skipped||capped?AT.celadon:AT.gold;
      titlePlate!.lineStyle(2,tone,.65).lineBetween(center-42,y,center+42,y);
    }
    let headerRight=titleText.x+titleText.width;
    if(this.result.cleared&&!skipped&&!capped){
      // The same seal that signed the table, already dry: an echo beside the title, not a second stamp.
      const box=titleText.getBounds(),size=Math.max(p.pc?40:38,Math.min(p.pc?50:46,box.height*(p.pc?.95:1.2))),reach=sealReach(size),room=p.x+p.w-mobileRightPad-box.right-10;
      if(room>=reach*2){
        const y=p.pc?Math.min(box.centerY,p.score.y-reach-4):box.centerY;
        const seal=staticSealStamp(this,identity.isBoss?'finale':'clear',{x:box.right+10+reach,y,size,angle:SEAL_BEAT.angle},{x:box.x,y:box.y,width:box.width,height:box.height});
        if(seal){v.add(seal.bleed);v.add(seal.face);headerRight=Math.max(headerRight,box.right+10+reach*2);if(animateIn)this.tweens.add({targets:seal.bleed,alpha:{from:0,to:.55},duration:SEAL_BEAT.bleed});}
      }
    }
    const paperHeight=this.drawResultHero(p.score,!!skipped,lost,animateIn);
    p=resultLayout(l.width,l.height,0,paperHeight,pc,l.safe.left,l.safe.right);
    const trace=run.lastTrace;
    const n=p.pc?{...p.nextText,y:Math.max(p.nextText.y,this.resultReceiptBottom+14)}:p.nextText;
    let heading='下一步',body='';
    if(skipped){
      const reward=skipped.kind==='coupon'?'下次买牌减2金券':skipped.kind==='gold'?'库存已满，+1金币':SKIP_ITEM_LABELS[skipped.definitionId];
      heading='跳场所得';body=reward+'。没有过关奖金或利息。'+(nextStage?'\n下一场：'+nextStage.name+' · 目标 '+heatText(nextStage.targetHeat):'');
    }else if(nextStage&&guidedPractice){
      heading='继续练习';body='进入下一手，自己选牌出牌。';
    }else if(nextStage){
      const nextIdentity=stageIdentity(nextStage.index,nextStage.index%3===2?run.boss:null,run.tourMode,run.difficulty,{contentVersion:run.contentVersion,contentHash:run.contentHash})!;
      heading=nextIdentity.isBoss?'下一场压轴 · '+nextIdentity.title:'准备下一场';const hero=heroStageContinuity(run);
      body=nextIdentity.isBoss?'目标 '+heatText(nextStage.targetHeat)+' · '+nextIdentity.scope:`${nextStage.name} · 目标 ${heatText(nextStage.targetHeat)}\n筹备后，出牌与弃牌次数补满。`+(!p.short&&hero?'\n'+hero.next:'');
    }else if(won){
      const progress=readRunProgress(),qualified=run.mode==='standard'&&!!run.normalCompletion;
      heading=run.mode==='challenge'?R2_MODE_CATALOG.challenges.find(row=>row.id===run.challengeId)!.name+' · 通关':run.mode==='tutorial'?'教学对局通关':'八章通关';
      body=`${character.name} · 已过关场次累计得分 ${heatText(run.totalHeat)}\n`+(qualified?'构筑与金币已保留，可自愿继续无尽对局。':'本模式结果已保存，可同种子再试或选择下一次对局。');
      if(qualified&&progress.ok&&progress.progress.standardWins[run.difficulty])body+='\n'+(run.difficulty<3?`D${run.difficulty+1} 与挑战已解锁。`:'四档难度已达最高档；挑战已解锁。');
    }else if(capped){
      heading='已达数值上限';body='进度已保存。可查看本场、在菜单导出，或返回选角。';
    }else if(lost){
      heading=rollback?'起死回生':'本局已结束';
      const retryCopy=rollback?'回到本场第一手之前，重新打整场，保留进场时的构筑、金币与进度；可以换一手再试。':'缺少本场起点，无法重试；原进度保留，可在菜单开始新局。';
      body=p.tight?retryCopy:`${failureSummary(run).resources}\n已过关场次累计得分 ${heatText(run.totalHeat)} · 余额 ${run.gold} 金\n${retryCopy}`;
    }
    const touye=savedTouyeWager(trace,run);if(touye&&!nextStage&&!p.short)body=touye+'\n'+body;
    if(p.short)body=body.replace(/。(?=\n|$)/g,'');
    let nextBottom=n.y+n.height;
    if(lost){
      const secondaryAdvice=guidance?.advice[1];
      const hasTargeted=!!secondaryAdvice&&secondaryAdvice.title!=='升级、做牌或留钱'&&secondaryAdvice.title!=='重新开局再培养';
      const prompt=run.outcome?.reason==='abandoned'?'主动结束，可以重新选择':run.outcome?.reason==='no-legal-cards'?'先查牌组，再准备开局':guidance?.closeLoss&&rollback?'差一步过关 · 查看调整或直接重试本场':hasTargeted?secondaryAdvice.title:'先看末手，再选下一步';
      this.auxiliary({...n,height:52},'再战建议 ›\n'+prompt,'action/failure-guidance',()=>this.inspectFailure(),!this.busy);nextBottom=n.y+52;
    }else {
      v.add(this.add.graphics().lineStyle(1,AT.goldSoft,.45).beginPath().moveTo(p.next.x,n.y-2).lineTo(p.next.x+p.next.width,n.y-2).strokePath());
      const nextHeading=v.displayText(n.x,n.y+2,heading,p.pc?22:p.portrait&&p.tight?16:18,AC.ink,n.width).setFontStyle('bold').setName('result/next-heading');
      const bodyY=nextHeading.y+nextHeading.height+3;
      const nextBody=v.text(n.x,bodyY,body,p.pc?18:14,AC.mist,n.width).setLineSpacing(1).setName('result/next-body');nextBottom=nextBody.y+nextBody.height;
      if(mobile&&nextBottom>n.y+n.height){
        nextBody.setText(nextStage&&!guidedPractice?`${nextStage.name} · 目标 ${heatText(nextStage.targetHeat)}`:body.split('\n')[0]);nextBottom=nextBody.y+nextBody.height;
        nextHeading.setText(heading+' ›');const hit=v.rect({...n,height:Math.max(44,nextBottom-n.y)}).setFillStyle(0,0).setStrokeStyle();v.target(hit,'action/result-next-details',{tap:()=>this.dialog.open(heading,body,[],{closeLabel:'返回结算'})});
      }
    }
    // The PC actions follow the measured destination copy, including long or wrapped states.
    if(p.pc){const gap=l.height<700?4:8;p.primary.y=nextBottom+gap;p.left.y=p.primary.y+p.primary.height+gap;p.right.y=p.left.y;p.noticeY=p.left.y+(l.height<700?44:48);}
    if(!p.pc&&(p.portrait||p.wide||p.short)){const shift=nextBottom+(p.wide?20:8)-p.primary.y;p.primary.y+=shift;p.left.y+=shift;p.right.y+=shift;p.noticeY+=shift;}
    if(nextStage){
      this.auxiliary(p.left,'本场详情','action/result-details',()=>this.inspectResult());
      v.button(p.primary,guidedPractice?'继续练习':'前往筹备商店','action/continue-stage',()=>void this.next(),this.ready,true);
    }else if(won){
      this.auxiliary(p.left,'返回选角','action/return-select',()=>this.returnToSelect(),!this.busy);
      if(run.mode==='standard'&&run.normalCompletion)v.button(p.primary,'继续无尽','action/continue-endless',()=>this.confirmEndless(),this.ready,true);
      else v.button(p.primary,run.mode==='tutorial'?'重温教程':'再挑战一次','action/retry-seed',()=>void this.retrySeed(),this.ready,true);
    }else if(capped){
      this.auxiliary(p.left,'本场详情','action/result-details',()=>this.inspectResult(),!this.busy);
      v.button(p.primary,'返回选角','action/return-select',()=>this.returnToSelect(),!this.busy,true);
    }else {
      this.auxiliary(p.left,'返回选角','action/continue-stage',()=>void this.next(),!this.busy);
      v.button(p.primary,this.busy?'正在回档…':'重试本局','action/retry-seed',()=>void this.rollbackLoss(),this.ready&&rollback,true);
    }
    this.auxiliary(p.right,won||lost?'对局回顾':'回看上手','action/last-hand',()=>{if(won||lost)this.inspectFinale();else this.inspectLastHand();},!this.busy&&(won||lost||!!trace));
    const discovery=this.ready&&!this.notice&&!lost&&!skipped?savedGrowthDiscovery(run):undefined,gift=this.ready&&!this.notice&&!lost&&!skipped?stageGiftReceipt(run):undefined;
    const lostNotice=!lost?'':rollback
      ?(guidance?.closeLoss?`仅差 ${heatText(guidance.closeLoss.remaining)} 分；「重试本局」保留进场构筑与金币，不妨换一手节奏再试。`:guidance?.streakNote?'连番受挫不妨缓步整顿；点「再战建议」查看调整方向，右上角菜单可随时新开。':'回到本场开始；右上角菜单可开始新局。')
      :'缺少本场起点，无法重试；原进度保留，可在菜单开始新局。';
    v.text(p.short||p.wide?p.next.x:p.x,p.noticeY,this.busy?'正在保存…':this.notice||(!this.ready?'当前进度未保存或只读，请查看菜单。':capped?'已达数值上限，进度已保存':won?run.mode==='standard'?'八章通关已保存，继续无尽由你决定。':'本模式结果已保存，可重试或返回选角。':nextStage?gift?'':discovery?.full||'':lostNotice),14,this.notice?'#ffd0b1':AC.mist,p.short||p.wide?p.next.width:p.w).setName(discovery&&!gift&&nextStage?'growth/discovery':'result/notice');
    content.add(v.root.list.slice(backgroundCount));v.add(content);
    const safeTop=l.safe.top,hint=noviceGuide(run,runController(this)!.journal),guideOpen=!!hint&&!this.noviceGuideClosed;
    const minReserve=hint&&(hint.step==='complete'||hint.step==='replay')?92:70;
    const viewportTop=mobile
      ?(guideOpen?Math.max(safeTop+minReserve,this.noviceGuideBottom>0?this.noviceGuideBottom+6:0):safeTop+12)
      :Math.max(l.hud.y,safeTop+60)+(guideOpen?(hint!.step==='complete'||hint!.step==='replay'?128:86):0);
    this.headerGuard=mobile?{x:0,y:viewportTop,width:Math.min(l.width,Math.max(stageLabel.x+stageLabel.width,headerRight)+8),height:titleText.y+titleText.height+6}:undefined;
    this.releaseViewport=mountResultViewport(this,v,content,viewportTop,l.height-bottom-16,this.resultScroll,offset=>{this.resultScroll=offset;});
    this.firstRender=false;if(pc||mobile)this.requestSourceArt();
  }
  private auxiliary(b:Box,label:string,name:string,action:()=>void,enabled=true):void {
    const v=this.view,text=v.text(b.x+b.width/2,b.y+b.height/2,label,pcResultViewport(v.layout.width,v.layout.height,v.layout.safe)?18:14,enabled?AC.goldBright:AC.disabledInk,b.width-4).setOrigin(.5);
    const hit=v.rect(b).setFillStyle(0,0).setStrokeStyle().setData('label',text);
    v.target(hit,name,{tap:()=>{if(enabled){this.audio.select();action();}}});
    if(!enabled)hit.disableInteractive();
  }
  private jokerDefinition(id:string){return r2JokerDefinitionFor(runController(this)!.state,id);}
  private stopCelebration():void {
    this.outcomeMotion?.dispose();this.outcomeMotion=undefined;
    this.reviewBookMotion?.dispose();this.reviewBookMotion=undefined;
    this.rewardEffects.clear();
    this.celebrationTimer?.remove();this.celebrationTimer=undefined;
    this.tweens.killAll();
  }
  private drawResultHero(b:Box,skipped:boolean,lost:boolean,animate:boolean):number {
    const v=this.view,run=runController(this)!.state;
    const formula=lost&&run.outcome?.reason==='abandoned'?(run.stage?.skipResult?'上一场已跳过 · 没有计分记录':run.outcome.stageIndex!==run.stage?.index?'上一场已结束 · 本局主动结束':'本局主动结束 · 目标 '+heatText(run.stage!.targetHeat)):undefined;
    const gift=!lost&&!skipped?stageGiftReceipt(run):undefined,parts=gift?.banner.split(' · '),giftCopy=parts&&parts.length>1&&parts[1].startsWith(parts[0])&&/^\s*×/.test(parts[1].slice(parts[0].length))?parts.slice(1).join(' · '):gift?.banner;
    const interest=!lost&&!skipped?run.lastTrace?.events.find(e=>e.sourceType==='character'&&e.sourceDefinitionId==='xiemu'&&e.phase==='onStageClear'):undefined;
    const rewardCopy=[giftCopy,interest?'含关末息'+interest.value.n+'金':undefined].filter(Boolean).join(' · ');
    const presentation=drawSettlement(this,v,b,run,this.result.cleared,skipped,formula,'奖励  +'+this.result.goldEarned+' 金'+(rewardCopy?' · '+rewardCopy:''));
    this.resultReceiptBottom='receiptBottom' in presentation?presentation.receiptBottom:presentation.reviewBookBand?presentation.reviewBookBand.y+presentation.reviewBookBand.height:presentation.reward.y+presentation.reward.height;
    const explainHero=(image:Phaser.GameObjects.Image|undefined)=>{
      if(!image)return;
      const hit=v.rect(image.getData('bounds')).setFillStyle(0,0).setStrokeStyle();image.parentContainer.add(hit);
      v.target(hit,'result/hero-details',{tap:()=>showHeroExplanation(this.dialog,run.characterId,{run,closeLabel:'返回结算'}),detail:()=>showHeroExplanation(this.dialog,run.characterId,{run,closeLabel:'返回结算'})});
    };
    explainHero(presentation.hero);this.paintSourceArt=()=>{explainHero(presentation.paint());};
    if(animate&&!skipped)this.outcomeMotion=mountSettlementMotion(this,v.root,presentation.stage,presentation.score,presentation.hero,presentation.facts.tier,lost);
    const reviewBookCue=this.firstRender&&this.reviewBookCue.claim(run,this.result);
    if(animate&&reviewBookCue&&presentation.reviewBookBand)this.reviewBookMotion=mountReviewBookMotion(this,v.root,presentation.reviewBookBand);
    if(this.result.cleared&&!skipped){
      const band=presentation.reward,center=band.x+band.width/2;
      v.add(this.add.graphics().lineStyle(1,AT.goldSoft,.48).beginPath().moveTo(band.x,band.y-5).lineTo(band.x+band.width,band.y-5).strokePath());
      const reward=presentation.rewardText!;
      const cue=this.firstRender&&this.rewardCue.claim(run,this.result),size=band.height<30?24:32,diameter=size*.7,gap=6;
      const x=center-(reward.width+diameter+gap)/2+diameter/2,coinY=reward.y+reward.height/2-size*.04;
      const show=()=>{reward.x=center+(diameter+gap)/2;return addRewardCoin(this,this.resultContent?.parentContainer?this.resultContent:v.root,x,coinY,size,run.stage!.clearId!);};
      if(this.result.goldEarned>0&&run.stage?.clearId){
        if(this.textures.exists(REWARD_COIN.key)){const coin=show();if(cue)this.rewardEffects.enqueue(context=>animateRewardCoin(this,coin,context.signal,!animate));}
        else if(cue)this.rewardEffects.enqueue(async context=>{if(!await loadRewardCoin(this,context.signal)||context.signal.aborted)return;const coin=show();await animateRewardCoin(this,coin,context.signal,!animate);});
      }
      if(cue)void this.rewardEffects.drain().catch(()=>{});
    }
    return presentation.stage.height;
  }
  private inspectFailure():void {
    const owner=runController(this)!,run=owner.state,facts=failureGuidance(run,{earlyLossStreak:this.earlyLossStreak}),rollback=owner.rollbackAvailable;if(!facts||this.busy)return;
    const effectLines=[
      `${facts.comfort.speaker}寄语：${facts.comfort.line}`,
      ...(facts.highlight?[`本局亮点：${facts.highlight}`]:[]),
      `${facts.reason} · ${facts.gap}`,
      facts.lastHand,
      facts.resources,
    ];
    const retrySummary=rollback
      ?(facts.closeLoss?`${facts.closeLoss.retryCallout}\n（不消耗额外资源，亦不保证下一手必过。）`:'回到本场第一手之前，重新打整场；保留进场时的金币、构筑、工具、成长与本局进度，不消耗额外资源。')
      :'缺少本场起点，无法重试；原进度保留，可在菜单开始新局。';
    const summaryBody=facts.streakNote?`${retrySummary}\n\n${facts.streakNote}`:retrySummary;
    this.dialog.open(facts.title,facts.shopOptions,[
      {label:'回看最后一手',disabled:!facts.canReview,run:()=>this.inspectLastHand()},
      {label:'返回选角',run:()=>this.returnToSelect()},
      {label:'重试本局',primary:true,disabled:!this.ready||!rollback,run:()=>{this.dialog.close();return this.rollbackLoss();}},
    ],{closeLabel:'返回失败页',effectBody:effectLines.join('\n'),
      summaryBody,
      cards:facts.advice.map((row,index)=>({title:(index+1)+'. '+row.title,body:row.body})),
      collapseRules:true,rulesLabel:'升级与做牌的实际规则',secondaryActions:[{label:'对局回顾',run:()=>this.inspectFinale()}]});
  }
  private inspectFinale():void {
    const run=runController(this)!.state,facts=finaleKeepsake(run);if(!facts||this.busy)return;
    this.dialog.open(run.phase==='run-won'?'通关回顾 · 最终构筑':'本局回顾 · 最终构筑',facts.summary+'\n\n'+facts.continuation,[
      {label:'回看最后一手',disabled:!stageOutcome(run.stage!,run.lastTrace).last,run:()=>this.inspectLastHand()},
      {label:'查看最终牌组',run:()=>showDeckInspection(this.dialog,run)},
      {label:'本场详情',run:()=>this.inspectResult()},
      ...(run.phase==='run-lost'?[{label:'再战建议',run:()=>this.inspectFailure()}]:[]),
    ],{heroRun:run,keepsake:facts.keepsake,cards:facts.cards,summaryBody:facts.summary+'\n'+facts.continuation,collapseRules:true,rulesLabel:'最终持有与成长记录'});
  }
  private inspectJourney():void {
    const run=runController(this)!.state;
    const go=()=>this.next();
    showBuildJourney(this.dialog,run,{ready:this.ready&&run.phase==='stage-cleared',source:()=>this.inspectLastHand(),deck:()=>showDeckInspection(this.dialog,run),tools:()=>this.dialog.open('道具箱 · 过关只读',run.consumables.map(c=>toolInfo(c.definitionId).name).join('、')+'\n过关页只查看；前往筹备商店后再选择工具和对象。',[{label:'前往筹备商店继续培养',run:go}]),tool:id=>{const item=run.consumables.find(c=>c.instanceId===id);if(!item)return;const info=toolInfo(item.definitionId,run);this.dialog.open(info.name+' · 过关只读',info.description+'\n'+info.cost+'\n前往筹备商店后自己选择目标并确认。',[{label:'前往筹备商店继续培养',run:go}],{portrait:goodsArtPortrait(info)});},continueLabel:'前往筹备商店继续培养',continue:go});
  }
  private inspectResult():void {
    const run=runController(this)!.state,stage={...getR2Stage(this.result.stageIndex,run.tourMode,run.difficulty,run)!,targetHeat:run.stage!.targetHeat};
    const last=stageOutcome(run.stage!,run.lastTrace).last,impact=last?savedBossImpact(run,last):'';
    this.dialog.open('本场详情',`${run.tourMode==='endless'?'无尽 · ':''}${stage.name}\n累计得分 ${heatText(this.result.stageHeat)} / 目标分数 ${heatText(stage.targetHeat)}\n${this.result.cleared?'过关收益':'本场收益'} ${this.result.goldEarned} 金 · 余额 ${run.gold} 金\n剩余出牌 ${this.result.handsLeft} · 剩余弃牌 ${run.stage?.discardsLeft??0}\n\n当前构筑：`+(run.jokers.map(j=>cardDefinitionName(this.jokerDefinition(j.definitionId))).join('、')||'空')+'\n\n'+(run.stage?.boss?'本场压轴：'+heroText(r2BossText(run.stage.boss)):'本场为普通场。')+(impact?'\n\n'+impact:''),[...(last?[{label:'回看最后一手',run:()=>this.inspectLastHand()}]:[]),...(run.phase==='run-lost'?[{label:'再战建议',run:()=>this.inspectFailure()}]:[])]);
  }
  private inspectLastHand():void {
    const run=runController(this)!.state,trace=stageOutcome(run.stage!,run.lastTrace).last;if(!trace)return;
    const review=formatScoreReview(run,trace);
    this.dialog.open('最后一手 · 已保存的结算',review.diagnostics,run.phase==='stage-cleared'?[{label:'查看培养路线',disabled:!this.ready,run:()=>this.inspectJourney()},{label:'前往筹备商店继续培养',primary:true,disabled:!this.ready,run:()=>this.next()}]:run.phase==='run-lost'?[{label:'返回再战建议',run:()=>this.inspectFailure()}]:[],{cards:review.cards,scoreTimeline:review.timeline,effectBody:review.summary,collapseRules:true,rulesLabel:'诊断：精确分数与原始事件'});
  }
  private returnToSelect():void {
    if(this.busy)return;this.exitResult('character-select',{freshSeed:true});
  }
  private exitResult(destination:'shop'|'game'|'character-select',data?:{freshSeed:true}|{pokerEncounterEntryId?:string;targetLockCommandId?:string}):void {
    // Phaser queues the switch; retire this view before async finally can repaint a new run.
    this.lifecycle++;this.stopSourceArt();this.rewardEffects.clear();this.dialog.close();this.audio.select();
    if(destination==='shop'&&data&&'pokerEncounterEntryId' in data)qiyuSceneStart(this,destination,data,'奇遇 · 纸上流彩');
    else {beginPaperTransition(this,'page');paperSceneStart(this,destination,data);}
  }
  private confirmEndless():void {
    const controller=runController(this);if(!this.ready||!controller)return;
    const run=controller.state;if(run.phase!=='run-won'||run.tourMode!=='normal'||!run.normalCompletion)return;
    const seq=run.commandSeq,runId=run.runId,lifecycle=this.lifecycle;
    const dialog=this.dialog.open('继续无尽 · 自愿对局',endlessContinuationCopy(run),[
      {label:'确认继续',primary:true,run:async()=>{
        if(!this.dialog.active(dialog)||!this.ready||lifecycle!==this.lifecycle)return;
        const current=runController(this);
        if(!current||current!==controller||current.state.runId!==runId||current.state.phase!=='run-won'||current.state.tourMode!=='normal'){
          this.notice='本局状态已变化，请在菜单继续已保存的进度。';this.dialog.close(dialog);this.render();return;
        }
        this.busy=true;this.notice='';this.render();
        try {
          const result=await dispatchRun(this,{type:'ContinueEndless'},seq);
          if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
          if(result.ok&&result.state.phase==='shop'&&result.state.tourMode==='endless'){
            const row=result.state.dynamicEndless?.records.at(-1);this.exitResult('shop',row&&row.lock.commandId===result.receipt.commandId?{targetLockCommandId:result.receipt.commandId}:undefined);return;
          }
          this.notice=!result.ok&&result.code==='stale-sequence'?'胜利进度已变化，请重新确认继续。':!result.ok&&result.code==='save-failed'?'接续未保存，胜利进度仍保留；请在菜单重试保存。':'接续未完成，胜利进度仍保留；请查看菜单后重试。';
          this.dialog.close(dialog);this.audio.invalid();
        }catch {
          if(lifecycle===this.lifecycle&&this.scene.isActive()){this.notice='接续未保存，胜利进度仍保留；请在菜单重试保存。';this.dialog.close(dialog);this.audio.invalid();}
        }finally {if(lifecycle===this.lifecycle&&this.scene.isActive()){this.busy=false;this.render();}}
      }},
    ],{closeLabel:'留在胜利页'});
    dialog.classList.add('endless-passage');
    const cover=document.createElement('div');cover.className='endless-cover';
    const image=document.createElement('img');image.alt='';image.src=assetUrl('assets/p00/river-market.webp');
    const ledger=document.createElement('dl');ledger.className='mode-resources';ledger.setAttribute('aria-label','接续至第九章的构筑');
    for(const [label,value] of [['金币',run.gold+' 金'],['唐宋牌',run.jokers.length+' 张'],['长期道具',run.longTermItems.length+' 件']]){
      const cell=document.createElement('div'),term=document.createElement('dt'),amount=document.createElement('dd');
      term.textContent=label;amount.textContent=value;cell.append(term,amount);ledger.append(cell);
    }
    cover.append(image,ledger);dialog.querySelector('.dialog-copy')?.prepend(cover);
  }
  private async rollbackLoss():Promise<void> {
    if(!this.ready)return;const owner=runController(this)!,lifecycle=this.lifecycle;this.busy=true;this.notice='';this.render();
    try {
      const result=await owner.rollback();if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
      if(result.ok&&result.state.phase==='await-input'){
        this.registry.set('runState',result.state);this.exitResult('game');return;
      }
      this.notice=!result.ok&&result.code==='save-failed'?'回档尚未保存，原失败进度保留；请在菜单重试保存。':'回档未完成，原失败进度保留；请查看菜单后重试。';this.audio.invalid();
    }finally {if(lifecycle===this.lifecycle&&this.scene.isActive()){this.busy=false;this.render();}}
  }
  private async retrySeed():Promise<void> {
    if(!this.ready)return;const owner=runController(this)!,run=owner.state;
    if(run.phase==='run-lost'){await this.rollbackLoss();return;}
    const lifecycle=this.lifecycle;this.busy=true;this.notice='';this.render();
    try {
      // A guided retry must create a fresh, enrolled visit instead of silently
      // falling back to the legacy tutorial run identity and its opening shop.
      if(!owner.guidedOpeningSuppressed&&noviceGuide(run,owner.journal)){
        if(!await requestTutorialReplay()&&lifecycle===this.lifecycle&&this.scene.isActive()){
          this.notice=gameSession().notice||'重练尚未开始，请检查保存状态。';this.audio.invalid();
        }
        return;
      }
      const controller=await startRun(this,run.seed,run.characterId,{mode:run.mode,difficulty:run.difficulty,challengeId:run.challengeId,programsEnabled:run.programsEnabled},{kind:'retry',run});if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
      if(controller?.status==='idle'){this.exitResult('shop');return;}
      this.notice=gameSession().notice||'新局未保存，请在菜单重试保存。';this.audio.invalid();
    }finally {if(lifecycle===this.lifecycle&&this.scene.isActive()){this.busy=false;this.render();}}
  }
  private async next():Promise<void> {
    if(this.busy)return;this.busy=true;const lifecycle=this.lifecycle,run=runController(this)!.state;this.render();
    try {
      if(this.result.cleared&&run.phase==='stage-cleared'&&nextStagePreview(run)){
        const result=await dispatchRun(this,{type:'OpenShop'},run.commandSeq);if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
        if(result.ok){const o=result.state.pokerEncounter?.opportunities.at(-1),row=result.state.dynamicEndless?.records.at(-1),data={...(!needsGuidedPractice(runController(this)!)&&o?.status==='offered'?{pokerEncounterEntryId:o.id}:{}),...(row&&row.lock.commandId===result.receipt.commandId?{targetLockCommandId:result.receipt.commandId}:{})};this.exitResult('shop',Object.keys(data).length?data:undefined);return;}
        this.notice='商店尚未保存，请在菜单重试保存。';this.audio.invalid();
      }else {this.exitResult('character-select',{freshSeed:true});return;}
    }finally {if(lifecycle===this.lifecycle&&this.scene.isActive()){this.busy=false;this.render();}}
  }
}

