import {pcResultViewport} from './PcSettlementPresentation';
import {mountDynamicTargetReveal} from './DynamicTargetReveal';
import {type WorkshopIntent,type WorkshopTab} from './WorkshopModel';
import {shopBossPreparation,currentShopNotice} from './ShopBossPreparation';
import {syncBossAtmosphere} from './BossAtmosphere';
import {canCarryTool,type ToolCarryIntent} from './ToolCarryIntent';
import {showShopComparison,type ShopComparisonView} from './ShopComparisonDialog';
import {createShopOfferValue,createShopIdentityTags,styleShopMobileOfferInk} from './ShopJokerPresentation';
import {warmTableImages} from './StageImageWarmup';
import {warmShopToolImages,warmShopToolPanel} from './ShopToolImageWarmup';
import {showHeroExplanation} from './HeroExplanation';
import {bossRulesSeen,presentBossPreparation} from './BossPreparationPresentation';
import {isR2CoreBuild,isR2SuitChoice,R2_SUIT_DYE_IDS,r2BasicChoiceBasePrice} from '../domain/r2GroupUpgrade';
import type {R2PracticeQuote} from '../domain/r2Practice';
import {shopPracticeServices,shopPracticeQuota,shopPracticeConfirmation,shopPracticeAction,shopPracticeSavedReceipt,shopPracticeEffect,type ShopPracticeReceipt} from './ShopPracticeService';
import {showShopServiceConfirmation} from './ShopServiceDialog';
import {pokerEncounterServices,showPokerEncounter} from './PokerEncounterDialog';
import {pokerEncounterView} from './PokerEncounterView';
import {mountHeroEntranceBurst} from './QiyuAnimationPresentation';
import {showShopRefreshConfirmation} from './ShopRefreshConfirmation';
import {shopToolbarGlyph} from './ShopToolbarArt';
import {mountWorkshopGoals} from './WorkshopGoals';
import './ShopToolbar.css';
import {HAND_LABELS} from '../content/handLabels';
import {routeFrame} from './RouteFrame';
import {routeFitCue,markRouteDetail} from './RouteFitCue';
import {toolPermanentValue} from './ToolPermanentValue';
import {showMakeCards,type MakeCardsView} from './MakeCardsDialog';
import {inventoryFeedback} from './InventoryFeedback';
import {showSavedToolResult} from './SavedToolResult';
import {transactionGrowthChange} from './SavedGrowthChange';
import {paperSceneStart} from './PaperFlow';
import {beginPaperTransition} from './PaperTransition';
import {bindNoviceGuide} from './NoviceGuideBinding';
import {mountNoviceGestureDemo,type NoviceGestureDemoHandle} from './NoviceGestureDemo';
import {noviceGuide,type NoviceGuideHint} from './NoviceGuide';
import {advanceNoviceSecondOffer,armNoviceOwnedLesson,attemptNoviceOwnedReorder,closeNoviceOwnedLesson,noviceOwnedLesson,noviceOwnedLessonPcAvoid,openNoviceOwnedLesson,presentNoviceOwnedLesson,recordNoviceOwnedLift} from './NoviceOwnedLesson';
import {needsGuidedPractice} from './GuidedTutorial';
import {noviceGuideCanvasBox,placeNoviceGuide} from './NoviceGuideView';
import {requestTutorialReplay} from './TutorialEntry';
import {skipTutorialToNormal} from './RunMenu';
import {drawShopArt,drawShopBackdrop,shopSheet} from './ShopArt';
import {r2BasicToolShelfStatus} from '../domain/r2Shop';
import {starterShopCue} from './RouteStarter';
import {firstChapterGuide,firstChapterShopPrompt,dismissFirstChapterGuide,attachFirstChapterGuide} from './FirstChapterGuide';
import {activeShopHint,findSuboptimalJokerOrder,isOrderReversedForRun} from './RunHints';
import {gentleHintsStore} from './RunHintsPreferences';
import {isBlockingOverlayVisible,RunHintBanner,type RunHintPlacement} from './RunHintBanner';
import {shopRouteRelation,shopOfferRelation,shopSaleConsequences,shopPurchaseConditionLosses} from './ShopRouteRelations';
import {buildGrowthProgress} from './BuildGrowthProgress';
import {publicRepairExample} from './BuildFallback';
import {shopInvestment} from './ShopInvestment';
import {currentBuildFocus,BUILD_LABEL,cashDecision} from './BuildJourney';
import {showBuildJourney} from './BuildJourneyDialog';
import {groupGrowthCausality,savedGrowthDiscovery} from './JokerGrowthCausality';
import {purchaseDiscountStatus} from './PurchasePaymentFacts';
import {shopPurchaseReceipt,shopPurchaseReceiptExists,type ShopPurchaseReceipt} from './ShopPurchaseReceipt';
import {pcShopOfferGeometry,shopHeldGeometry,shopIdentityText,shopShelfIdentityText,shopOfferSynopsis} from './ShopOfferLayout';
import {mountPolychromeCardIridescence,mountForgetTechniqueAttention} from './PolychromeCardIridescence';
import {shopAnchoredTip} from './ShopAnchoredTip';
import {shopToolContinuation} from './ShopPurchaseFlow';
import {r2ScoringDisabledJokerIds} from '../domain/scoreR2';
import {r2JokerDefinitionsFor,r2JokerDefinitionFor} from '../domain/r2ContentProfiles';
import {jokerAbilityCopyForRun,publicJokerMemoryContext} from './JokerMemory';
import type {R2JokerInstance} from '../content/r2Schema';
import {shopLayout,shopFirstGuideLayout,shopSummaryWrap,shopOfferSummary,shopOfferCopy,shopOwnedHitBox,shopOwnedNameArea,shopDecisionBox,shopPortraitHeader,shopSharedContent,shopNoticeArea} from './ShopLayout';
import {shopOfferGuidance,jokerRouteCaption,jokerApplicableRoutes} from './ShopOfferGuidance';
import {goodsArtKey,goodsArtLoadState,requestGoodsArt,retryGoodsArt} from './GoodsArtLoading';
import {ShopResultFeedback,shopResultBox,shopResultPages,type ShopResultLine} from './ShopResultFeedback';
import {requestJokerArt,jokerArtLoadState,retryJokerArt} from './JokerArtLoading';
import {requestShopGalleryArt,shopJokerPictureKey,shopGoodsPictureKey} from './ShopJokerGalleryArt';
import {mountShopMobileOffers,type MobileShopOffer} from './ShopMobileOffers';
import {createJokerRarityBadge,type JokerRarity} from './JokerRarity';
import {findShopSynergy,shopCandidateTradeoff} from './ShopSynergy';
import {ShopSynergyPreview} from './ShopSynergyPreview';
import {cardDisplayName} from './tangsongCardNames';
import Phaser from 'phaser';
import {r2JokerCapacity} from '../domain/r2Resources';
import {r2RunModeConfig} from '../content/r2Modes';
import {programEntryLabel,programStatus,showPrograms} from './ProgramDialog';
import {AudioEngine} from '../audio/AudioEngine';
import {r2PaidRerollPrice,r2Price,salePrice,r2Pool,r2PurchasePrice,r2PurchaseDiscount,r2ToolAcquisitionPool,type R2Offer} from '../domain/r2Shop';
import {s04IssueText,s04QualificationText} from './S04Qualification';
import type {R2RunState,Action,DomainEvent} from '../domain/run';
import {getR2Stage,R2_LIMITS,r2InterestCap,r2ConsumableCapacity,r2CreateJoker} from '../domain/r2Run';
import {dispatchRun,runController} from './runAdapter';
import {Haptics,type HapticScope} from '../haptics/Haptics';
import {reorderJokerIds,ownedJokerDropIndex} from './JokerReorder';
import {OwnedJokerInput} from './OwnedJokerInput';
import {OwnedJokerDragVisual,ownedOrderReversed} from './OwnedJokerDragVisual';
import {heatText,fractionText} from './scoreText';
import {toolInfo,itemInfo,goodsArtPortrait,jokerExtraBonusCopy} from './r2ToolInfo';
import {SceneView} from './SceneView';
import {getCharacter} from './characters';
import {avatarKey} from './portraits';
import {DetailDialog} from './DetailDialog';
import {showDeckInspection} from './DeckInspector';
import type {RunMenuActions} from './RunMenu';
import {gameSession} from './session';
import {showConsumables} from './ConsumableDialog';
import {presentStageSelection} from './BlindSelectPresentation';
import {shopToolInventoryRow} from './ToolInventoryEntry';
import type {IntermissionResult} from './IntermissionScene';
import type {Box} from './layout';
import {jokerArtKey,jokerArtUrl,jokerArtPreviewUrl} from './jokerArt';
import {animateJokerImage} from './JokerArtPlayback';
import {UI_FONT,DISPLAY_FONT,PAPER_THEME,PAPER_CSS,ATELIER_THEME as A,ATELIER_CSS as AC} from './theme';
import {drawJokerMotif} from './JokerMotif';
import {r2MechanismBadge as mechanismBadge,r2JokerStateText,r2JokerExtraHelp,r2TransactionText} from './r2Help';

type ShelfKind='jokers'|'tools'|'items';
type JourneyPracticeOrigin={all:boolean;scrollTop:number;handType:R2PracticeQuote['handType']};
const SHELF_FIELDS={jokers:'offers',tools:'toolOffers',items:'itemOffers'} as const;

export class ShopScene extends Phaser.Scene {
  private run!:R2RunState;
  private ownedInput?:OwnedJokerInput;
  private ownedArts=new Map<string,Phaser.GameObjects.Container>();
  private ownedDrag?:OwnedJokerDragVisual;
  private ownedHint?:Phaser.GameObjects.Text;
  private ownedHintText='';
  private ownedDragStatus?:HTMLElement;
  private dragObscuredGuide?:HTMLElement;
  private ownedContentLayout?:{content:HTMLElement;top:number;height:number;guide?:HTMLElement;inset:number;resize:()=>void};
  private get jokerDefinitions(){return r2JokerDefinitionsFor(this.run);}
  private jokerDefinition(id:string){const d=r2JokerDefinitionFor(this.run,id);return {...d,name:cardDisplayName(d.id,d.name)};}
  private busy=false;
  private lifecycle=0;
  private pokerEntryId?:string;
  init(data?:{pokerEncounterEntryId?:string}):void {this.pokerEntryId=data?.pokerEncounterEntryId;}
  private selectedOfferId?:string;
  private shelfKind:ShelfKind='jokers';
  private workshopSelected=false;
  private inlineWorkshop?:{host:HTMLElement;dispose:()=>void};
  private mobileOffers?:{host:HTMLElement;dispose:()=>void};
  private ownedLessonHost?:{host:HTMLElement;dispose:()=>void};
  /** Native mobile shelves are presentation-only, but their scroll position is part of the user's task context. */
  private mobileOffersKind?:ShelfKind;
  private mobileOfferFocus?:{kind:ShelfKind;id:string;zoom:boolean};
  private mobileOffersScrollTop:Record<ShelfKind,number>={jokers:0,tools:0,items:0};
  private refreshDialog?:HTMLDialogElement;
  private shelfPage=0;
  private makeCardsView:MakeCardsView={pane:'purchase',positions:{owned:0,purchase:0}};
  private comparisonView:ShopComparisonView={scrollTop:0};
  private savedPractice?:ShopPracticeReceipt;
  private practiceOrigin?:JourneyPracticeOrigin;
  private pcPages={jokers:0,tools:0,items:0};
  private pcOfferBoxes=new Map<string,Box>();
  private artRefreshListeners=new Map<string,()=>void>();
  private artTargets=new Map<string,{holder:Phaser.GameObjects.Container;box:Box;alpha:number}[]>();
  private jokerArtTargets=new Map<Phaser.GameObjects.Container,{definitionId:string;box:Box;alpha:number}>();
  private notice='';
  private get shopNotice(){return currentShopNotice(this.run,this.notice);}
  private view!:SceneView;
  private offerArts:Phaser.GameObjects.Container[]=[];
  private hoverPreview?:Phaser.GameObjects.Container;
  private hoverDelay?:Phaser.Time.TimerEvent;
  private pendingTransactions:Extract<DomainEvent,{type:'joker-transaction'}>[]=[];
  private lastTransactionNotes:string[]=[];
  private transactionGrowthLines=new WeakMap<Extract<DomainEvent,{type:'joker-transaction'}>,string>();
  private pendingPayment?:string;
  private lastPurchaseReceipt?:ShopPurchaseReceipt;
  /** The purchased rail is intentionally folded after a new card lands. */
  private ownedCollapsed=false;

  private pendingRerollFlip=false;
  private pendingPurchaseFlight?:{from:Box;to:Box;name:string};
  private pendingToolCue?:{instanceId:string;label:string};
  private resultFeedback=new ShopResultFeedback();
  private resultNote?:Phaser.GameObjects.Text;
  private resultPlate?:Phaser.GameObjects.Graphics;
  private resultLayer?:Phaser.GameObjects.Container;
  private noticeLabel?:Phaser.GameObjects.Text;
  private resultKey?:string;
  private readonly dialog=new DetailDialog();
  private pendingDynamicTarget?:string;
  private deferredDynamicTarget?:{target:Phaser.GameObjects.Text;box:Box};
  private menuActions?:RunMenuActions;
  private readonly audio=AudioEngine.shared;
  private hapticLife?:AbortController;
  private transactionHaptic?:HapticScope;
  private readonly synergyPreview=new ShopSynergyPreview();
  private synergyOfferId?:string;
  private gentleHintBanner?:RunHintBanner;
  private lastHintGate='';

  private clearSynergyHighlights(): void {
    this.synergyPreview.clear();this.synergyOfferId=undefined;
  }

  private highlightSynergies(offerId:string,touch=false):void {
    this.clearSynergyHighlights();
    const found=this.findOffer(offerId);if(!found||found.kind!=='jokers'||found.offer.consumed||this.busy)return;
    const synergy=findShopSynergy(this.run,found.offer.definitionId);if(!synergy.matches.length&&!synergy.tradeoff)return;
    const p=this.geometry(),held=new Map(this.run.jokers.flatMap((j,i)=>p.slots[i]&&!p.inventoryCollapsed?[[j.instanceId,p.slots[i]] as const]:[]));
    const index=this.visibleOffers().findIndex(o=>o.offerId===offerId),source=p.pc?this.pcOfferBoxes.get(offerId):p.shelf[index];
    if(!source)return;
    const region=p.pc?{x:p.pc.ownedRail.x,y:p.top+4,width:p.pc.ownedRail.width,height:this.view.layout.height-p.top-20}
      :{x:p.x,y:p.top+48,width:p.w,height:p.reroll.y-p.top-56};
    const placed=shopAnchoredTip(source,{width:Math.min(300,region.width),height:80},region,p.pc?[p.pc.actionRail]:[]);
    const bubble=placed?.box;
    this.synergyOfferId=offerId;
    this.synergyPreview.show(this,offerId,this.jokerDefinition(found.offer.definitionId).name,synergy,held,bubble,this.resultReduced,touch,{view:this.view,details:()=>this.inspectOffer(offerId),copy:shopOfferGuidance(this.run,found.offer).decision,anchor:source});
  }
  private selectOffer(offerId:string):void {
    const found=this.findOffer(offerId);if(!found||found.offer.consumed||this.busy)return;
    this.inspectOffer(offerId);
  }
  constructor(){super('shop');}
  private get ready():boolean {const session=gameSession();return this.run?.phase==='shop'&&!this.busy&&runController(this)?.status==='idle'&&session.lease.writable&&!session.pendingRun&&!session.working;}
  entryDiagnosticSnapshot(){const session=gameSession(),controller=runController(this);return{ready:this.ready,busy:this.busy,inputEnabled:this.input?.enabled,phase:this.run?.phase,seq:this.run?.commandSeq,controller:controller?.status,controllerSeq:controller?.state.commandSeq,controllerPhase:controller?.state.phase,sessionWorking:session.working,pendingRun:!!session.pendingRun,leaseWritable:session.lease.writable,notice:this.notice,sessionNotice:session.notice,dialog:this.dialog.current?{open:this.dialog.current.open,className:this.dialog.current.className}:undefined,ownedInput:this.ownedInput?.diagnosticState()};}
  private shelfOffers(kind=this.shelfKind):R2Offer[]{return this.run.shop![SHELF_FIELDS[kind]];}
  private get pageSize():number{
    const l=this.view.layout,width=l.width-l.safe.left-l.safe.right;
    return l.height<500&&width<640?2:3;
  }
  private visibleOffers():R2Offer[]{return this.shelfOffers().slice(this.shelfPage*this.pageSize,(this.shelfPage+1)*this.pageSize);}
  private geometry(ownedCollapsed=this.ownedCollapsed){
    const l=this.view.layout;
    const cols=this.shelfKind==='jokers'?this.pageSize:Math.max(1,Math.min(2,this.shelfOffers().length));
    const menu=document.querySelector('.run-menu-dock,.run-menu-toggle')?.getBoundingClientRect(),app=document.getElementById('app')!.getBoundingClientRect();
    const menuBox=menu&&menu.width&&menu.height?{x:(menu.x-app.x)*l.width/app.width,y:(menu.y-app.y)*l.height/app.height,width:menu.width*l.width/app.width,height:menu.height*l.height/app.height}:undefined;
    // Decoration never changes the functional shop bounds.
    return shopLayout(l.width,l.height,l.hud.y,l.safe.bottom,cols,this.run.jokers.some(j=>!!this.jokerCopy(j.definitionId)),!!firstChapterShopPrompt(this.run)&&this.ready,l.safe.left,l.safe.right,this.run.jokers.length,menuBox,ownedCollapsed,typeof window!=='undefined'&&!window.matchMedia('(pointer: coarse)').matches);
  }
  private noviceSecondOffer(p=this.geometry()):{secondOffer?:{id:string;name:string};secondLocation:'tab'|'more'|'none'} {
    const available=this.shelfOffers('jokers').filter(o=>!o.consumed&&!this.purchaseReason(o,true));
    if(!available.length)return {secondLocation:'none'};
    if(this.workshopSelected||this.shelfKind!=='jokers')return {secondLocation:'tab'};
    const visible=p.portrait?available:this.visibleOffers().filter(o=>available.some(a=>a.offerId===o.offerId));
    const offer=visible[0];
    return offer?{secondOffer:{id:offer.offerId,name:this.jokerDefinition(offer.definitionId).name},secondLocation:'more'}:{secondLocation:'more'};
  }
  private ownedLessonPresentation(hint:NoviceGuideHint,p=this.geometry()){
    const owner=runController(this),lesson=owner&&!owner.guidedOpeningSuppressed?noviceOwnedLesson(this.run,owner.journal,hint):undefined;
    if(lesson&&this.ownedDrag){
      const {cue,body}=this.ownedDrag.feedback;
      return {hint:{...hint,cue,body,gesture:undefined},focus:'none' as const};
    }
    const expanded=lesson&&p.inventoryCollapsed?this.geometry(false):p;
    const second=lesson?.secondPrompt&&this.run.jokers.length===1?this.noviceSecondOffer(p):undefined;
    return presentNoviceOwnedLesson(hint,lesson,{collapsed:p.inventoryCollapsed,canExpand:!expanded.inventoryCollapsed&&expanded.slots.length===5,count:this.run.jokers.length,
      finePointer:window.matchMedia('(pointer: fine)').matches,reverse:ownedOrderReversed(this.run),swipedBeforeLift:this.ownedInput?.swipedBeforeLift,
      names:lesson?.reordered?this.run.jokers.map(j=>this.jokerDefinition(j.definitionId).name):undefined,...second});
  }
  create(data:{targetLockCommandId?:string}={}):void {
    this.hapticLife?.abort();this.hapticLife=new AbortController();
    const stopHaptics=()=>{this.hapticLife?.abort();this.transactionHaptic?.cancel();};
    const cancelHaptics=()=>this.transactionHaptic?.cancel(),cancelHapticKey=(event:KeyboardEvent)=>{if(event.key==='Escape')cancelHaptics();};
    window.addEventListener('keydown',cancelHapticKey,true);this.game.canvas.addEventListener('pointercancel',cancelHaptics);
    this.events.once('destroy',stopHaptics);
    this.events.once('shutdown',()=>{stopHaptics();this.events.off('destroy',stopHaptics);window.removeEventListener('keydown',cancelHapticKey,true);this.game.canvas.removeEventListener('pointercancel',cancelHaptics);});
    this.makeCardsView={pane:'purchase',positions:{owned:0,purchase:0}};
    this.comparisonView={scrollTop:0};
    this.savedPractice=undefined;this.practiceOrigin=undefined;
    this.busy=false;this.selectedOfferId=undefined;this.shelfKind='jokers';this.shelfPage=0;this.pcPages={jokers:0,tools:0,items:0};this.notice='';this.ownedCollapsed=false;this.deferredDynamicTarget=undefined;this.lifecycle++;
    this.workshopSelected=false;this.refreshDialog=undefined;
    this.mobileOffersKind=undefined;this.mobileOffersScrollTop={jokers:0,tools:0,items:0};
    this.events.once('shutdown',()=>{this.clearInlineWorkshop();this.clearMobileOffers();this.clearOwnedLessonHost();});
    let lateJokerRefresh:ReturnType<typeof setTimeout>|undefined;
    const onLateTexture=(key:string)=>{
      if(!this.scene.isActive())return;
      if(this.artTargets.has(key)){this.paintGoodsArt(key);this.dialog.refreshArtLoad();return;}
      if(key.startsWith('shop-goods-detail/')){
        const baseKey=goodsArtKey(key.slice('shop-goods-detail/'.length));
        if(this.artTargets.has(baseKey)){this.paintGoodsArt(baseKey);this.dialog.refreshArtLoad();}
        return;
      }
      if(key.startsWith('p08-joker-')||key.startsWith('shop-joker-detail/')){
        if(lateJokerRefresh===undefined)lateJokerRefresh=setTimeout(()=>{lateJokerRefresh=undefined;if(this.scene.isActive())this.refreshJokerPictures();},0);
      }
    };
    this.textures.on('addtexture',onLateTexture);
    this.events.once('shutdown',()=>{clearTimeout(lateJokerRefresh);lateJokerRefresh=undefined;this.textures.off('addtexture',onLateTexture);});
    this.pendingRerollFlip=false;this.pendingPurchaseFlight=undefined;this.pendingToolCue=undefined;this.pendingTransactions=[];this.lastTransactionNotes=[];this.lastPurchaseReceipt=undefined;this.pendingPayment=undefined;
    this.resultFeedback=new ShopResultFeedback();this.resultKey=undefined;this.resultNote=undefined;this.resultPlate=undefined;
    this.events.once('shutdown',()=>{this.resultFeedback.dispose();this.resultLayer?.destroy(true);this.resultLayer=undefined;this.resultNote=undefined;this.resultPlate=undefined;this.resultKey=undefined;});
    this.events.once('shutdown',()=>{this.lifecycle++;this.clearSynergyHighlights();this.hideHoverPicture();this.dialog.close();for(const [key,listener] of this.artRefreshListeners)this.textures.off('addtexture-'+key,listener);this.artRefreshListeners.clear();this.artTargets.clear();this.jokerArtTargets.clear();});
    this.events.once('shutdown',()=>{if(this.registry.get('runMenuActions')===this.menuActions)this.registry.remove('runMenuActions');this.menuActions=undefined;});
    const owner=runController(this),run=owner?.state;if(!owner||!run||run.phase!=='shop'){this.scene.start('character-select');return;}this.run=run;
    if(run.stageIndex>=2&&run.shop?.purchases===0&&needsGuidedPractice(owner)){
      // Only pass through a fresh shop. A player who already bought a replacement
      // should return to that same shop when restoring the run.
      this.cameras.main.setBackgroundColor(AC.lacquer);
      const previousLabel=this.game.canvas.getAttribute('aria-label');this.game.canvas.setAttribute('aria-label','继续教学练习');
      this.events.once('shutdown',()=>{if(previousLabel===null)this.game.canvas.removeAttribute('aria-label');else this.game.canvas.setAttribute('aria-label',previousLabel);});
      let pending=false;
      const render=()=>{
        const v=this.view,l=v.layout,w=Math.min(400,l.width-32),x=(l.width-w)/2,y=Math.max(40,(l.height-180)/2);
        v.clear();v.paperBackground();v.displayText(x,y,'继续练习',24,AC.ivory,w);
        v.text(x,y+42,this.notice||'正在准备下一手。',16,AC.mist,w);
        v.button({x,y:y+90,width:w,height:52},pending?'正在保存…':'继续练习','action/guided-continue',()=>void proceed(),this.ready&&!pending,true);
      };
      this.view=new SceneView(this,render);
      const lifecycle=this.lifecycle;
      const proceed=async()=>{
        if(pending||!this.scene.isActive()||this.lifecycle!==lifecycle||runController(this)!==owner||!this.ready||!needsGuidedPractice(owner))return;
        pending=true;render();
        try{
          const result=await dispatchRun(this,{type:'LeaveShop'},owner.state.commandSeq);
          if(this.lifecycle!==lifecycle||!this.scene.isActive()||runController(this)!==owner)return;
          if(result.ok&&result.state.phase==='stage-ready'){beginPaperTransition(this,'unroll');paperSceneStart(this,'game');return;}
          this.notice='进度尚未保存，请在菜单重试保存。';
        }catch{this.notice='暂时无法继续，请在菜单重试。';}
        pending=false;if(this.lifecycle===lifecycle&&this.scene.isActive())render();
      };
      render();if(this.scene.isActive())queueMicrotask(proceed);else this.events.once('create',proceed);
      return;
    }
    const lock=run.dynamicEndless?.records.at(-1),freshTarget=!!data.targetLockCommandId&&lock?.lock.commandId===data.targetLockCommandId&&lock.index===run.stageIndex;
    this.pendingDynamicTarget=freshTarget?data.targetLockCommandId:undefined;
    // Portrait shops open with the bottom owned-card rail folded. The entry
    // button carries its reversible affordance so the primary action remains
    // available without spending a separate row on an arrow control.
    this.menuActions={viewDeck:()=>this.inspectDeck(),viewRules:()=>this.inspectChapter()};this.registry.set('runMenuActions',this.menuActions);
    this.cameras.main.setBackgroundColor(AC.lacquer);this.view=new SceneView(this,()=>this.render());
    this.ownedCollapsed=this.view.layout.width<700&&this.view.layout.height>this.view.layout.width;
    const ownedLesson=!owner.guidedOpeningSuppressed&&noviceOwnedLesson(run,owner.journal,noviceGuide(run,owner.journal));
    if(ownedLesson)this.ownedCollapsed=!ownedLesson.expanded;
    this.view.controllerAction=(action,targetId)=>{
      if(action==='play'){if(!this.ready)return true;return this.view.activateControllerTarget('action/start-stage');}
      if(action==='discard'){if(!this.ready)return true;return this.view.activateControllerTarget('action/reroll');}
      if(action!=='previous'&&action!=='next')return false;
      if(!this.ready)return true;
      if(targetId?.startsWith('joker/')){
        const from=this.run.jokers.findIndex(j=>j.instanceId===targetId.slice(6)),to=from+(action==='previous'?-1:1);
        if(from>=0&&to>=0&&to<this.run.jokers.length)void this.reorder(from,to,this.run.commandSeq);
        return true;
      }
      const tabs=['jokers','tools','workshop','items'] as const;
      const current=this.workshopSelected?'workshop':this.shelfKind;
      const next=tabs[(tabs.indexOf(current)+(action==='previous'?3:1))%4];
      this.audio.select();
      if(next==='workshop'){this.openWorkshop();}
      else{this.workshopSelected=false;this.shelfKind=next;this.shelfPage=0;this.selectedOfferId=undefined;this.render();}
      return true;
    };
    const clearPreview=()=>this.clearSynergyHighlights(),outside=(event:PointerEvent)=>{if(event.target!==this.game.canvas)clearPreview();},visibility=()=>{if(document.hidden)clearPreview();};
    const otherTarget=(_pointer:Phaser.Input.Pointer,over:Phaser.GameObjects.GameObject[])=>{if(!over.some(o=>o.name==='offer/'+this.synergyOfferId||o.name==='shop/selected-details'))clearPreview();};
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');motion.addEventListener('change',clearPreview);
    document.addEventListener('pointerdown',outside,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',clearPreview);this.input.on('pointerdown',otherTarget);this.input.keyboard?.on('keydown-ESC',clearPreview);this.game.canvas.addEventListener('pointercancel',clearPreview);
    this.events.once('shutdown',()=>{motion.removeEventListener('change',clearPreview);document.removeEventListener('pointerdown',outside,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',clearPreview);this.input.off('pointerdown',otherTarget);this.input.keyboard?.off('keydown-ESC',clearPreview);this.game.canvas.removeEventListener('pointercancel',clearPreview);});
    const canvasLabel=this.game.canvas.getAttribute('aria-label');this.events.once('shutdown',()=>{if(canvasLabel===null)this.game.canvas.removeAttribute('aria-label');else this.game.canvas.setAttribute('aria-label',canvasLabel);});
    this.ownedInput=new OwnedJokerInput(this,{ready:()=>this.ready,inspectable:()=>!this.busy&&this.run?.phase==='shop',cards:()=>{const p=this.geometry();return p.inventoryCollapsed?[]:this.run.jokers.map((j,i)=>({...p.slots[i],id:j.instanceId}));},cancelCanvas:()=>this.view.cancelInteraction(),tap:id=>this.inspectJoker(id),lift:(id,x,y)=>this.liftOwned(id,x,y),move:(x,y)=>this.previewOwned(x,y),drop:(id,x,y)=>this.moveJoker(id,x,y),cancel:()=>this.cancelOwned()});
    this.events.once('shutdown',()=>{this.ownedInput?.destroy();this.ownedInput=undefined;if(this.ownedDrag?.saving)this.input.enabled=true;this.ownedDrag?.destroy();this.ownedDrag=undefined;this.clearOwnedDragStatus();});
    warmTableImages(this,this.run.characterId);this.render();this.pendingDynamicTarget=undefined;this.prepareBossEntrance(owner,run,this.lifecycle);
    let ownedGesture:NoviceGestureDemoHandle|undefined,gestureKey='',dismissedGestureKey='';
    const stopOwnedGesture=()=>{ownedGesture?.destroy();ownedGesture=undefined;gestureKey='';};
    const updateOwnedGesture=(hint:NoviceGuideHint|undefined)=>{
      if(!hint||(hint.gesture!=='hold'&&hint.gesture!=='hold-drag')){stopOwnedGesture();dismissedGestureKey='';return;}
      const mode=hint.gesture;
      const count=mode==='hold'?1:2,p=this.geometry(),ids=this.run.jokers.slice(0,count).map(j=>j.instanceId),key=JSON.stringify([this.run.runId,mode,hint.cue,...ids]);
      if(p.inventoryCollapsed||ids.length<count||p.slots.length<count){stopOwnedGesture();return;}
      if(ownedGesture&&gestureKey===key)return;
      stopOwnedGesture();if(dismissedGestureKey===key)return;
      gestureKey=key;
      ownedGesture=mountNoviceGestureDemo({mode,reducedMotion:()=>gameSession().reducedMotion,
        points:()=>{
          if(!this.scene.isActive()||!this.ready||this.ownedDrag||ids.some((id,index)=>this.run.jokers[index]?.instanceId!==id))return;
          const current=this.geometry();if(current.inventoryCollapsed||current.slots.length<count)return;
          const canvas=this.game.canvas.getBoundingClientRect(),l=this.view.layout;
          const points:{x:number;y:number}[]=[];
          for(const slot of current.slots.slice(0,count)){
            const box=noviceGuideCanvasBox(slot,canvas,l);
            // In the portrait rail the name sits below the artwork, so keep the
            // small hand entirely above it. If scaling leaves no room, hide it.
            let y=box.y+Math.min(box.height-34,Math.max(22,box.height*.35));
            if(current.portrait){
              const name=noviceGuideCanvasBox(shopHeldGeometry(slot,true).name,canvas,l);
              if(name.y-box.y<33)return;
              y=Math.min(box.y+8,name.y-32);
            }
            points.push({x:box.x+box.width/2,y});
          }
          return points;
        },
        onDismiss:()=>{dismissedGestureKey=key;ownedGesture=undefined;gestureKey='';},
      });
    };
    const disposeOwnedGesture=()=>{stopOwnedGesture();this.events.off('destroy',disposeOwnedGesture);};
    this.events.once('shutdown',disposeOwnedGesture);this.events.once('destroy',disposeOwnedGesture);
    const unmountNoviceGuide=bindNoviceGuide(this,{
      kind:'shop',
      // Owned-card cues reserve their own visible space above the scrollable merchandise.
      getInlineHost:()=>{
        const owner=runController(this),hint=owner&&noviceGuide(this.run,owner.journal);
        const lesson=owner&&!owner.guidedOpeningSuppressed&&noviceOwnedLesson(this.run,owner.journal,hint);
        return this.geometry().portrait?(lesson?this.ownedLessonHost?.host:this.mobileOffers?.host):undefined;
      },
      presentHint:hint=>this.ownedLessonPresentation(hint).hint,
      onChoice:id=>{
        const owner=runController(this),hint=owner&&noviceGuide(this.run,owner.journal);
        if(!owner||owner.guidedOpeningSuppressed||!hint)return;
        if(id==='novice-try-card'&&this.run.phase==='shop'){
          void this.send({type:'LeaveShop'},this.run.commandSeq);return;
        }
        if(id!=='novice-second-card')return;
        if(this.geometry().inventoryCollapsed&&!this.geometry(false).inventoryCollapsed){
          this.ownedCollapsed=false;
          openNoviceOwnedLesson(this.run,owner.journal,hint);
          this.render();
        }
        advanceNoviceSecondOffer(this.run,owner.journal,hint);
        const offer=this.noviceSecondOffer().secondOffer,host=this.mobileOffers?.host;
        if(offer&&host){
          const row=Array.from(host.querySelectorAll<HTMLElement>('.shop-mobile-offer')).find(node=>node.dataset.offerId===offer.id);
          if(row){const target=host.scrollTop+row.getBoundingClientRect().top-host.getBoundingClientRect().top-8;
            host.scrollTo({top:Math.max(0,target),behavior:this.resultReduced?'auto':'smooth'});}
        }
        unmountNoviceGuide.refresh();
      },
      onPresented:updateOwnedGesture,
      getGeometry:hint=>{
        const l=this.view.layout,p=this.geometry(),canvas=this.game.canvas.getBoundingClientRect();
        const map=(box:import('./layout').Box)=>noviceGuideCanvasBox(box,canvas,l);
        const focus=this.ownedLessonPresentation(hint,p).focus;
        const highlights=(hint.offerIds??[]).slice(0,1).flatMap(id=>{
          const index=this.visibleOffers().findIndex(offer=>offer.offerId===id);
          const box=p.portrait?this.mobileOfferBox(id):p.pc?this.pcOfferBoxes.get(id):index>=0?p.shelf[index]:undefined;
          if(!box)return [];
          const placed=map(box),host=p.portrait?this.mobileOffers?.host.getBoundingClientRect():undefined;
          if(!host)return [placed];
          const x=Math.max(placed.x,host.left),y=Math.max(placed.y,host.top),right=Math.min(placed.x+placed.width,host.right),bottom=Math.min(placed.y+placed.height,host.bottom);
          return right>x&&bottom>y?[{x,y,width:right-x,height:bottom-y}]:[];
        });
        if(focus==='play')highlights.push(map(p.play));
        else if(focus==='reroll')highlights.push(map(p.reroll));
        else if(focus==='tab')highlights.push(map({...p.tabs,width:p.tabs.width/4}));
        else if(focus==='shelf')highlights.push(map({...p.tabs,x:p.tabs.x+Math.max(0,p.tabs.width-44),width:Math.min(44,p.tabs.width)}));
        else if(focus==='toggle'&&'ownedToggle' in p&&p.ownedToggle)highlights.push(map(p.ownedToggle));
        else if(focus==='slots'&&p.slots.length===5){
          const first=p.slots[0],last=p.slots[hint.gesture==='hold'?0:hint.gesture==='hold-drag'?1:4];highlights.push(map({x:first.x,y:first.y,width:last.x+last.width-first.x,height:first.height}));
        }
        const owner=runController(this),lesson=owner&&!owner.guidedOpeningSuppressed&&noviceOwnedLesson(this.run,owner.journal,hint);
        const protectedOffers=lesson&&!p.portrait?(p.pc?noviceOwnedLessonPcAvoid(p):p.shelf.map(b=>shopOfferCopy(p,b,true).tile)):[];
        const avoid=[p.play,p.tabs,...protectedOffers].map(map),dragged=this.ownedDrag&&this.ownedArts.get(this.ownedDrag.id);
        if(dragged?.active){const b=dragged.getBounds();avoid.push(map({x:b.x,y:b.y,width:b.width,height:b.height}));}
        return {highlights:highlights.slice(0,1),avoid};
      },
      visible:()=>!this.busy&&!document.querySelector('dialog[open]'),
      onDetails:hint=>{if(hint.details)this.dialog.open('计分与规则',hint.details,[],{closeLabel:'返回练习'});},
      onReplay:()=>requestTutorialReplay(),
      onSkip:()=>skipTutorialToNormal(this.game),
      onComplete:()=>skipTutorialToNormal(this.game,'complete'),
    });
    this.events.once('shutdown',unmountNoviceGuide);
    this.lastHintGate='';
    this.gentleHintBanner=new RunHintBanner({
      onDismiss:hint=>{gentleHintsStore.dismiss(hint.scopeKey,{acknowledgeOrder:hint.acknowledgeOrder});this.syncGentleHint();},
      onDisableAll:()=>{gentleHintsStore.setEnabled(false);this.syncGentleHint();},
      reducedMotion:()=>this.resultReduced,
    });
    const unsubscribeHints=gentleHintsStore.subscribe(()=>this.syncGentleHint());
    const syncDragStatus=()=>{
      this.syncOwnedDragStatus();
      const gate=`${isBlockingOverlayVisible()}|${!!this.ownedDrag}|${this.busy}|${this.ready}|${this.workshopSelected}|${this.run?.commandSeq??0}|${window.innerWidth}x${window.innerHeight}`;
      if(gate!==this.lastHintGate){this.lastHintGate=gate;this.syncGentleHint();}
    };
    this.events.on('postupdate',syncDragStatus);
    this.events.once('shutdown',()=>{this.events.off('postupdate',syncDragStatus);unsubscribeHints();this.gentleHintBanner?.dispose();this.gentleHintBanner=undefined;});
    this.syncGentleHint();
    if(!freshTarget&&!gameSession().reducedMotion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.view.root.setAlpha(.35);this.tweens.add({targets:this.view.root,alpha:1,duration:220,ease:'Cubic.easeOut'});
      if(!this.dialog.current){
        const stopBurst=mountHeroEntranceBurst(document.body,this.run.characterId,{context:'shop',stageIndex:this.run.stageIndex,reducedMotion:false});
        this.events.once('shutdown',stopBurst);
      }
    }
  }
  /** Present only the saved owner snapshot; defer across existing modals without changing music. */
  private prepareBossEntrance(owner:NonNullable<ReturnType<typeof runController>>,run:R2RunState,lifecycle:number):void {
    let stopped=false,observer:MutationObserver|undefined;
    const stop=():void=>{stopped=true;observer?.disconnect();observer=undefined;this.events.off('create',attempt);};
    const valid=()=>!stopped&&this.scene.isActive()&&this.lifecycle===lifecycle&&runController(this)===owner&&owner.state===run&&this.run===run&&run.phase==='shop';
    const resume=()=>{if(valid()){this.resumeMakeCards();const v=pokerEncounterView(this.run);if(!this.dialog.current&&v){this.inspectPokerEncounter(this.pokerEntryId!==v.id);this.pokerEntryId=undefined;}const pending=this.deferredDynamicTarget;this.deferredDynamicTarget=undefined;if(pending?.target.active&&!this.dialog.current)mountDynamicTargetReveal(this,this.view,pending.target,pending.box,()=>this.resultReduced,this.view.layout.mode==='portrait');}};
    const attempt=()=>{
      if(!valid()){stop();return;}
      if(!shopBossPreparation(run)){this.audio.setScene('shop');resume();return;}
      const status=presentBossPreparation(this.dialog,run,{valid,onReveal:()=>{if(valid()){this.audio.setScene('shop');this.audio.sourceCue('boss');}},onFinish:()=>queueMicrotask(resume)});
      if(status!=='deferred'){observer?.disconnect();observer=undefined;}
      if(status==='not-applicable'){this.audio.setScene('shop');resume();}
      else if(status==='seen'){this.audio.setScene('shop');resume();}
      else if(status==='deferred'&&!observer){observer=new MutationObserver(()=>{if(!valid())stop();else if(!document.querySelector('dialog[open]'))attempt();});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});}
    };
    this.events.once('shutdown',stop);
    if(this.scene.isActive())attempt();else this.events.once('create',attempt);
  }
  private render():void {
    this.clearInlineWorkshop();
    this.clearMobileOffers();
    this.clearOwnedLessonHost();
    this.clearSynergyHighlights();
    this.dialog.refreshArtLoad();
    requestJokerArt(this,[...this.run.jokers.map(j=>j.definitionId),...this.run.shop!.offers.map(o=>o.definitionId)],()=>this.refreshJokerPictures());
    warmShopToolImages(this,this.run);
    const selectedIndex=this.shelfOffers().findIndex(offer=>offer.offerId===this.selectedOfferId);if(selectedIndex>=0)this.shelfPage=Math.floor(selectedIndex/this.pageSize);
    this.shelfPage=Math.min(this.shelfPage,Math.max(0,Math.ceil(this.shelfOffers().length/this.pageSize)-1));
    requestShopGalleryArt(this,this.geometry().pc&&!this.workshopSelected?this.visibleOffers().map(o=>o.definitionId):[],()=>{this.refreshJokerPictures();for(const key of this.artTargets.keys())this.paintGoodsArt(key);});
    const v=this.view,p=this.geometry(),stage=getR2Stage(this.run.stageIndex,this.run.tourMode,this.run.difficulty,this.run)!;this.hideHoverPicture();this.ownedInput?.setBounds(undefined);this.ownedArts.clear();this.ownedHint=undefined;v.clear();v.paperBackground();drawShopBackdrop(this,v,p);this.offerArts=[];this.artTargets.clear();this.jokerArtTargets.clear();
    const isBossNext=!!shopBossPreparation(this.run);
    if(this.run.phase==='shop')this.audio.setScene('shop');
    this.audio.preloadSceneMusic(isBossNext?'boss':'table');
    this.game.canvas.setAttribute('aria-label',getCharacter(this.run.characterId).name+(isBossNext?'压轴备战':'的商店')+'，金币'+this.run.gold+'。'+this.run.shop!.offers.map(o=>{const g=shopOfferGuidance(this.run,o);return this.jokerDefinition(o.definitionId).name+'，'+g.decision.full;}).join('。'));
    this.pcOfferBoxes.clear();if(p.pc){this.renderPC(p);this.syncBossPreparation();this.syncGentleHint();return;}if(!p.portrait&&!p.desktopHeader)this.workshopSelected=false;
    const headerTabs=p.short&&p.inventoryCollapsed;
    const portraitHeader=p.portrait?shopPortraitHeader(p):undefined,desktopHeader=p.desktopHeader;
    const purse=portraitHeader?.purse??desktopHeader?.purse??{x:headerTabs?p.x:p.x+p.w-(this.view.layout.width<=700?44:64)-124,y:p.top-1,width:116,height:34};
    const character=getCharacter(this.run.characterId),titleRight=Math.min(...[purse,portraitHeader?.target,desktopHeader?.target,portraitHeader?.inventory,desktopHeader?.inventory,portraitHeader?.reroll,p.reroll,p.build].filter((b):b is Box=>!!b).filter(b=>b.y<p.top+32&&b.y+b.height>p.top&&b.x>=p.x).map(b=>b.x),p.x+p.w)-6;
    const avatar=avatarKey(character.id),withAvatar=p.portrait&&titleRight-p.x>=Math.max(68,38+character.name.length*14)&&this.textures.exists(avatar),titleX=p.x+(withAvatar?38:0);
    if(withAvatar){const image=this.add.image(p.x+16,portraitHeader?portraitHeader.purse.y+22:p.top+16,avatar);image.setScale(32/image.width).setName('shop/hero-avatar').setData('assetId',character.id+'.avatar');v.add(image);const hit=v.rect({x:p.x-6,y:portraitHeader?portraitHeader.purse.y:p.top-6,width:44,height:44}).setFillStyle(0,0).setStrokeStyle(0);v.target(hit,'shop/hero-details',{tap:()=>showHeroExplanation(this.dialog,character.id,{run:this.run,closeLabel:'返回商店'}),detail:()=>showHeroExplanation(this.dialog,character.id,{run:this.run,closeLabel:'返回商店'})});}
    const title=v.displayText(titleX,p.top+3,character.name+(this.run.tourMode==='endless'?' · 无尽筹备':isBossNext?' · 压轴备战':' · 筹备'),18,AC.ivory).setName('shop/title');
    if(title.x+title.width>titleRight)title.setText(character.name);
    for(let font=18;title.x+title.width>titleRight&&font>14;)title.setFontSize(--font);
    if(portraitHeader||desktopHeader)title.setY(purse.y+(44-title.height)/2);
    if(headerTabs)title.setVisible(false);
    this.drawBalance(purse,p.portrait||p.short);
    const headerTarget=portraitHeader?.target??desktopHeader?.target;if(headerTarget){const b=headerTarget,target=v.text(b.x+b.width,b.y+b.height/2,'目标 '+heatText(stage.targetHeat),14).setColor(AC.goldBright).setOrigin(1,.5).setName('shop/target');for(let size=14;target.width>b.width&&size>12;)target.setFontSize(--size);this.revealDynamicTarget(target,b);}
    drawShopArt(this,v,p);
    if(!p.portrait&&!p.short)v.text(p.x,p.top+37,`${stage.name} · 目标 ${heatText(stage.targetHeat)}`,14,AC.mist,p.short?p.slots[4].x+p.slots[4].width-p.x:p.w-24);
    if(!p.short&&!p.inventoryCollapsed&&this.run.jokers.length>0){
      const savedGrowth=buildGrowthProgress(this.run)[0];
      const ownedLabel=p.portrait?`持有 ${this.run.jokers.length}/${r2JokerCapacity(this.run)} · 点牌查看`+(this.run.jokers.length>1?' · 长按调序':''):this.run.jokers.length&&!p.inventoryCollapsed?this.ownedDragHint():savedGrowth?savedGrowth.name+' · '+savedGrowth.metric:`随身 ${this.run.jokers.length}/${r2JokerCapacity(this.run)} · 点牌出售／调序`;
      const inline=p.portrait&&!p.copyBeside&&p.slots[0].y-p.shelf[0].y-p.shelf[0].height<122;
      v.text(inline?p.x:p.slots[0].x,inline?p.top+27:p.slots[0].y-20,ownedLabel,14,AC.goldBright,p.slots[4].x+p.slots[4].width-p.slots[0].x).setName('shop/owned-heading');
    }
    this.drawOwned(p);
    if(!p.portrait&&!p.short)v.button(p.chapter,'本章节目','action/chapter',()=>this.inspectChapter());
    if(!p.portrait&&!p.short)v.button(p.items,`道具箱 ${this.run.consumables.length}/${r2ConsumableCapacity(this.run)}`,'action/items',()=>showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq)));
    const inventoryRow=shopToolInventoryRow(p.tabs);
    this.drawShelfTabs(p.portrait||desktopHeader?p.tabs:inventoryRow.shelves);
    this.drawInventoryBag(portraitHeader?.inventory??desktopHeader?.inventory??inventoryRow.inventory);
    const workshop=shopSharedContent(p,this.run.jokers.length);if(this.workshopSelected&&workshop)this.drawInlineWorkshop(workshop);
    if(p.portrait&&!this.workshopSelected&&workshop)this.drawMobileOffers(workshop);
    const offers=this.workshopSelected||p.portrait?[]:this.visibleOffers(),stockExtra=this.shelfKind==='jokers'&&offers.some(o=>(o.edition??'none')!=='none'),extraRows=offers.some(o=>(o.edition??'none')!=='none'&&this.run.chapterDisabledJokerId===o.definitionId)?2:1;
    offers.forEach((o,i)=>{
      if(this.shelfKind!=='jokers'){this.drawGoodsOffer(o,p.shelf[i]);return;}
      const selected=this.selectedOfferId===o.offerId,b=p.shelf[i],d=this.jokerDefinition(o.definitionId),ability=this.jokerCopy(o.definitionId),first=v.root.length;
      this.drawOfferCard(b,selected).setData('offerId',o.offerId);
      const artBox={x:b.x+4,y:b.y+4,width:b.width-8,height:b.height-8};
      this.drawJokerPicture(o.definitionId,artBox,o.consumed?.35:1);
      const copy=shopOfferCopy(p,b,true),copyX=copy.x,copyY=copy.y,copyWidth=copy.width;
      const name=v.displayText(copyX,copyY+4,d.name,16,AC.ivory).setName('shop/offer-name').setData('offerId',o.offerId);this.ellipsis(name,copyWidth);
      const plain=ability?.plain,full=plain?.line??ability?.summary??d.description;
      const decision=shopOfferGuidance(this.run,o).decision,purposeCopy=ability?.minimal?full:shopCandidateTradeoff(this.run,d.id)?'不弃牌可用；弃牌技停用':shopOfferSynopsis(decision.now,decision.later);
      const identity=v.text(copyX,copyY+24,shopIdentityText(d.rarity,o.edition),14,AC.mist,copyWidth).setName('shop/offer-identity').setData('offerId',o.offerId);
      const purpose=v.text(copyX,copyY+43,shopOfferSummary(purposeCopy,copyWidth,s=>this.measureShopText(s)),14,'#d8e8e2')
        .setName('shop/offer-purpose').setData('offerId',o.offerId).setData('definitionId',d.id).setData('fullText',full);
      const extraY=purpose.y+purpose.height+4;
      this.drawOfferExtra(o,{x:copyX,y:extraY,width:copyWidth,height:20});
      // The mid-width legacy shelf has no separate guidance rail. Stack its transaction
      // after the measured identity/purpose rows instead of drawing priceY-54 over them.
      const stackedGuidance=!p.short&&!p.copyBeside&&!stockExtra;
      const guidanceY=Math.max(identity.y+identity.height,purpose.y+purpose.height)+4;
      const guidance=stackedGuidance?this.drawOfferGuidance(o,{x:copyX,y:guidanceY,width:copyWidth,height:20}):undefined;
      const guidanceHeight=guidance?.height??0;
      const price=r2PurchasePrice(this.run,o),priceY=stackedGuidance?Math.max(copy.priceY,guidanceY+guidanceHeight+6):stockExtra?Math.max(copy.priceY,extraY+this.measureShopTextBox('倍率×1.5').height*extraRows+6):copy.priceY;
      const priceInk=this.offerPricePlate(o,{x:copyX-2,y:priceY-2,width:copyWidth+2,height:24});
      const priceText=v.text(copyX,priceY,o.consumed?'已收入':price+'金 · '+(price>this.run.gold?'差'+(price-this.run.gold):'余'+(this.run.gold-price)),16,priceInk).setFontStyle('bold').setName('shop/offer-price').setData('offerId',o.offerId);
      this.ellipsis(priceText,copyWidth);
      if(!stackedGuidance&&!headerTabs&&!stockExtra)this.drawOfferGuidance(o,{x:copyX,y:copy.priceY-(p.copyBeside?36:54),width:copyWidth,height:p.copyBeside?34:52});
      this.markBuildOffer(o,'jokers',b);
      const tile=stockExtra||stackedGuidance?{...copy.tile,height:Math.max(copy.tile.height,priceY+priceText.height+4-copy.tile.y)}:copy.tile,hover=this.hoverCard(first,tile,o.definitionId,o.offerId),r=v.rect(tile).setFillStyle(0,0).setStrokeStyle().setData('selected',selected);
      mountPolychromeCardIridescence(this,hover.art,{...artBox,x:artBox.x-hover.art.x,y:artBox.y-hover.art.y},o.edition);
      this.offerArts.push(hover.art);v.target(r,`offer/${o.offerId}`,{tap:()=>this.selectOffer(o.offerId),detail:()=>this.inspectOffer(o.offerId),...hover});if(o.consumed)r.setData('controllerSkip',true);

    });
    if(!offers.length&&!this.workshopSelected&&!p.portrait)v.text(p.shelf[0].x,p.shelf[0].y,this.shelfKind==='items'?'本店暂无可购道具；换牌会保留此货架。':'本货架暂无商品，可换一批或进入牌桌。',14,AC.mist,p.w);
    const allowed=r2RunModeConfig(this.run).reroll.allowed,cost=this.run.shop?.freeRerolls?0:r2PaidRerollPrice(this.run);
    this.drawRefresh(portraitHeader?.reroll??p.reroll);
    const entry=this.shopButton(p.play,'进入牌桌','action/start-stage',()=>void this.send({type:'LeaveShop'}),this.ready,true);
    this.drawOwnedToggle(p,entry);
    if(!p.portrait) this.shopButton(p.build,this.lastPurchaseReceipt?'购物结果':p.inventoryCollapsed?`培养 ${this.run.jokers.length}/${r2JokerCapacity(this.run)}`:this.buildLabel(),'action/build',()=>this.lastPurchaseReceipt?this.openPurchaseReceipt():this.inspectJourney());
    const reason=!this.ready?'当前进度未保存或只读，请查看菜单。':allowed&&this.run.gold<cost?`换牌还差 ${cost-this.run.gold} 金。可直接入场。`:this.shelfKind==='jokers'&&this.run.jokers.length===r2JokerCapacity(this.run)?`${r2JokerCapacity(this.run)}槽已满，点随身牌出售后再买。`:this.shelfKind==='tools'?'购买后收入库存；查看详情，再确认使用。':this.shelfKind==='items'?'道具本局生效；换牌不重抽道具货架。':p.portrait?'点商品直接看详情；确认后才扣款。':'点卡牌不会扣钱；点随身牌可出售或左移、右移。';
    const discovery=this.ready&&!this.notice?savedGrowthDiscovery(this.run,'shop'):undefined;
    const noticeArea=shopNoticeArea(p);
    if(!p.portrait)this.noticeLabel=v.text(noticeArea.x,noticeArea.y,this.busy?'正在保存…':this.shopNotice||(this.workshopSelected?'':(this.shelfKind==='tools'?r2BasicToolShelfStatus(this.run):undefined)||discovery?.full||(!p.portrait?(starterShopCue(this.run)||firstChapterGuide(this.run)?.cue):undefined)||reason),14,this.shopNotice?AC.cinnabarSoft:AC.mist,noticeArea.width).setStyle({maxLines:p.short?1:2}).setName(discovery?'growth/discovery':'');

    this.drawDecisionIdle(p);this.drawFirstGuide(p);
    this.drawResultCue();this.syncBossPreparation();this.syncGentleHint();
  }
  private syncGentleHint():void {
    if(!this.gentleHintBanner||!this.scene.isActive()||!this.view||this.busy||!this.ready||this.ownedDrag||firstChapterShopPrompt(this.run)){
      this.gentleHintBanner?.hide();return;
    }
    const hint=activeShopHint(this.run,gentleHintsStore);
    if(!hint){this.gentleHintBanner.hide();return;}
    const l=this.view.layout,p=this.geometry(),canvas=this.game.canvas.getBoundingClientRect();
    const map=(box:Box)=>noviceGuideCanvasBox(box,canvas,l);
    let placement:RunHintPlacement;
    if(p.portrait){
      if(this.workshopSelected||!this.mobileOffers?.host?.isConnected){this.gentleHintBanner.hide();return;}
      placement={inlineHost:this.mobileOffers.host};
    }else if(p.pc){
      const y=p.chapter.y+p.chapter.height+10,bottom=p.pc.left.y+p.pc.left.height-48;
      placement={region:map({x:p.pc.left.x+12,y,width:p.pc.left.width-24,height:Math.max(0,bottom-y)})};
    }else {
      const shared=this.workshopSelected?shopSharedContent(p,this.run.jokers.length):undefined;
      const avoidBoxes=[p.play,p.tabs,p.reroll,p.build,p.chapter,p.items,shopNoticeArea(p),...(shared?[shared]:[]),...p.slots,...p.shelf.map(b=>shopOfferCopy(p,b,true).tile)];
      placement={avoid:avoidBoxes.map(map),maxWidth:320};
    }
    this.gentleHintBanner.update(hint,placement,true);
  }
  private syncBossPreparation():void {
    syncBossAtmosphere(this,this.view.root,()=>this.run,'preparation',{reduced:()=>this.resultReduced});
  }
  private drawOwned(p:ReturnType<typeof shopLayout>):void {
    const v=this.view;
    if(!p.inventoryCollapsed)this.run.jokers.forEach((j,i)=>{
      const b=p.slots[i],d=this.jokerDefinition(j.definitionId),ability=this.jokerCopy(j.definitionId,j),first=v.root.length;
      const modern=!!p.pc||p.portrait,held=modern?shopHeldGeometry(b,p.portrait):undefined;
      if(!modern)this.drawSlot(b,true,d.rarity);const cue=routeFitCue(this.run,'jokers',j.definitionId,j.instanceId);if(cue)v.add(routeFrame(this,b,cue,d.rarity==='rare').setName('shop/held-route-fit'));
      this.drawJokerPicture(j.definitionId,held?.art??{x:b.x+3,y:b.y+22,width:b.width-6,height:b.height-25});
      const nameArea=held?.name??{...shopOwnedNameArea(b,p.slots[i+1]?.x,v.layout.width),y:b.y+3};
      const ownedName=v.displayText(nameArea.x,nameArea.y,d.name,p.pc?16:modern?12:14,AC.ivory).setName('shop/owned-name').setData('instanceId',j.instanceId);this.ellipsis(ownedName,nameArea.width);
      if(held){const label=v.text(held.identity.x,held.identity.y,shopIdentityText(d.rarity,j.edition,true),p.pc?14:11,AC.mist).setName('shop/owned-identity').setData('instanceId',j.instanceId);this.ellipsis(label,held.identity.width);}
      else v.add(createJokerRarityBadge(this,d.rarity,{x:b.x+b.width-31,y:b.y+b.height-21,compact:true}).setData('definitionId',j.definitionId).setData('surface','owned'));

      if(p.pc){const caption=v.text(b.x,b.y+b.height+2,jokerRouteCaption(this.run,j,b.width,s=>this.measureShopText(s)),14,AC.celadon).setName('shop/owned-state').setData('instanceId',j.instanceId).setData('fullText',jokerRouteCaption(this.run,j));this.ellipsis(caption,b.width);}
      if(!p.pc&&b.y+b.height+20<=p.reroll.y-4){const roomy='guidanceBelow' in p&&p.guidanceBelow,copy=roomy?jokerApplicableRoutes(this.run,j).map(f=>({group:'同点',straight:'顺子',flush:'同花'})[f]).join('\n'):jokerRouteCaption(this.run,j,b.width);v.text(b.x+b.width/2,b.y+b.height+3,copy,14,AC.celadon).setOrigin(.5,0).setName('shop/owned-route');}
      const hover=this.hoverCard(first,b,j.definitionId),r=v.rect(p.pc?b:shopOwnedHitBox(b,p.reroll.y,!!ability||!p.portrait)).setFillStyle(0,0).setStrokeStyle();
      const artBox=held?.art??{x:b.x+3,y:b.y+22,width:b.width-6,height:b.height-25};
      mountPolychromeCardIridescence(this,hover.art,{...artBox,x:artBox.x-hover.art.x,y:artBox.y-hover.art.y},j.edition);
      this.ownedArts.set(j.instanceId,hover.art);
      // Native surface owns mouse/touch; named canvas geometry remains for keyboard/detail fallback and harness observation.
      v.target(r,`joker/${j.instanceId}`,{tap:()=>this.inspectJoker(j.instanceId),detail:()=>this.inspectJoker(j.instanceId),...hover});
    });
    const last=p.slots[this.run.jokers.length-1];
    if(last&&!p.inventoryCollapsed){
      const first=p.slots[0];this.ownedInput?.setBounds({x:first.x,y:first.y,width:last.x+last.width-first.x,height:first.height});
      const heading=v.root.list.find(o=>o.name==='shop/owned-heading') as Phaser.GameObjects.Text|undefined;
      const railEnd=p.slots[p.slots.length-1];
      this.ownedHint=p.pc&&heading?heading.setText(`持有 ${this.run.jokers.length}/${r2JokerCapacity(this.run)} · `+this.ownedDragHint()):p.short?v.text(first.x,first.y-24,this.ownedDragHint(),14,PAPER_CSS.jade,railEnd.x+railEnd.width-first.x).setName('shop/owned-drag-hint'):heading;
      if(this.ownedHint&&!p.pc&&this.ownedHint.y>first.y-30)this.ownedHint.setY(first.y-24);
      if(this.ownedHint&&p.portrait){this.ownedHint.setWordWrapWidth(0);this.ellipsis(this.ownedHint,p.w);}
      this.ownedHintText=this.ownedHint?.text??'';
      this.ownedDrag?.rebind();
    }
    if(!p.short&&this.run.jokers.length&&!firstChapterShopPrompt(this.run)){
      const first=this.run.jokers[0],plain=this.jokerCopy(first.definitionId,first)?.plain;
      const x=p.pc?p.slots[4].x+p.slots[4].width+24:p.x,y=p.pc?p.slots[0].y:Math.max(p.chapter.y+p.chapter.height,p.items.y+p.items.height)+8,limit=p.pc?p.slots[0].y+p.slots[0].height:p.reroll.y-8,width=p.pc?p.pc.inventoryEntry.x-x-12:p.w;
      if(plain&&width>=160&&limit-y>=56){const text=v.text(x,y,this.jokerDefinition(first.definitionId).name+' · '+plain.line+'\n'+plain.status,14,AC.mist,width).setName('shop/held-purpose').setData('instanceId',first.instanceId);if(text.height>limit-y)text.setText(this.jokerDefinition(first.definitionId).name+' · '+plain.tile);}
    }
    const guide=!p.portrait&&firstChapterShopPrompt(this.run)&&this.ready?shopFirstGuideLayout(p,this.view.layout.height,this.run.jokers.length===0):undefined;
    for(let i=this.run.jokers.length;!p.inventoryCollapsed&&(p.pc||this.run.jokers.length>0)&&!guide?.replacesEmptySlots&&i<r2JokerCapacity(this.run);i++){
      const b=p.slots[i];this.drawSlot(b,false);v.text(b.x+b.width/2,b.y+b.height-21,p.portrait?String(i+1):`空槽 ${i+1}`,14,'#7a9691').setOrigin(.5,0);
    }
  }
  /** A fixed, small control keeps the folded rail reversible without stealing the entry action. */
  private drawOwnedToggle(p:ReturnType<typeof shopLayout>,entry?:Phaser.GameObjects.Rectangle):void {
    if(p.pc)return;
    const toggle=()=>{
      if(this.busy)return;
      const wasCollapsed=p.inventoryCollapsed;
      this.ownedCollapsed=!this.ownedCollapsed;
      const owner=runController(this),next=this.geometry();
      if(wasCollapsed&&!next.inventoryCollapsed&&next.slots.length===5&&owner&&!owner.guidedOpeningSuppressed)
        openNoviceOwnedLesson(this.run,owner.journal,noviceGuide(this.run,owner.journal));
      else if(!wasCollapsed&&next.inventoryCollapsed&&owner&&!owner.guidedOpeningSuppressed)
        closeNoviceOwnedLesson(this.run,owner.journal,noviceGuide(this.run,owner.journal));
      this.render();
    };
    if(p.portrait&&entry){
      const b=p.play,label=entry.getData('label') as Phaser.GameObjects.Text;
      // Independent fixed end-cap: entry press animation cannot move the icon.
      // Draw the chevron as geometry, without device font fallback or text cropping.
      const x=b.x+b.width-56,cx=x+28,cy=b.y+b.height/2,d=this.ownedCollapsed?-1:1;
      const arrow=this.view.add(this.add.graphics().fillStyle(A.panelRaised,1).fillRoundedRect(x,b.y,56,b.height,6)
        .lineStyle(1.5,A.gold,1).strokeRoundedRect(x+1,b.y+1,54,b.height-2,5)
        .lineStyle(3.5,A.ivory,1).beginPath().moveTo(cx-10,cy-d*5).lineTo(cx,cy+d*5).lineTo(cx+10,cy-d*5).strokePath()
        .setName('shop/owned-toggle-arrow').setData('direction',this.ownedCollapsed?'up':'down'));
      label.setX(b.x+(b.width-56)/2).setData('restY',b.y+b.height/2-1);
      entry.setSize(b.width-56,b.height).setPosition(b.x+(b.width-56)/2,b.y+b.height/2);
      entry.input!.hitArea.setTo(0,0,b.width-56,b.height);
      const hit=this.view.rect({x:b.x+b.width-56,y:b.y,width:56,height:b.height},0).setFillStyle(0,0).setStrokeStyle();
      hit.setData('ownedCollapsed',this.ownedCollapsed).setData('toggleArt',arrow);
      this.view.target(hit,'action/toggle-owned',{tap:toggle});
      return;
    }
    if(!p.ownedToggle||!this.run.jokers.length)return;
    const button=this.shopButton(p.ownedToggle,this.ownedCollapsed?'展开已购牌':'收起已购牌','action/toggle-owned',toggle,!this.busy);
    const label=button.getData('label') as Phaser.GameObjects.Text|undefined;
    label?.setText(this.ownedCollapsed?'⌃':'⌄').setFontSize(18).setFontStyle('bold').setColor(AC.goldBright);
    button.setData('ownedCollapsed',this.ownedCollapsed);
  }
  private revealDynamicTarget(target:Phaser.GameObjects.Text,box:Box):void {
    if(!this.pendingDynamicTarget)return;
    this.pendingDynamicTarget=undefined;
    if(this.view.layout.mode==='portrait'){
      const original=target.style.fontSize;target.setFontSize(16);
      if(target.width>box.width){target.setFontSize(original);return;}
    }
    if(this.run.stageIndex%3===2){this.deferredDynamicTarget={target,box};return;}
    mountDynamicTargetReveal(this,this.view,target,box,()=>this.resultReduced,this.view.layout.mode==='portrait');
  }
  private renderPC(p:ReturnType<typeof shopLayout>):void {
    const pc=p.pc!;const v=this.view,stage=getR2Stage(this.run.stageIndex,this.run.tourMode,this.run.difficulty,this.run)!;
    drawShopArt(this,v,p);
    const heroEntry={x:pc.left.x,y:pc.left.y+pc.left.height-44,width:pc.left.width,height:44};
    v.text(heroEntry.x,heroEntry.y+12,'查看人物技能',16,AC.goldBright,heroEntry.width).setName('shop/hero-caption');
    const heroHit=v.rect(heroEntry).setFillStyle(0,0).setStrokeStyle();
    v.target(heroHit,'shop/hero-preparation',{tap:()=>showHeroExplanation(this.dialog,this.run.characterId,{run:this.run,closeLabel:'返回商店'}),detail:()=>showHeroExplanation(this.dialog,this.run.characterId,{run:this.run,closeLabel:'返回商店'})});
    v.displayText(p.x,p.top+4,'唐宋牌 · 商店',26,AC.goldBright).setName('shop/title');
    v.displayText(pc.left.x+12,pc.left.y+8,stage.name,22,AC.ivory,pc.left.width-24).setName('shop/stage');
    v.text(pc.left.x+12,pc.left.y+56,'下一场目标',16,AC.mist,pc.left.width-24);
    const target=v.text(pc.left.x+12,pc.left.y+86,heatText(stage.targetHeat)+' 分',30,'#ff8e7b',pc.left.width-24).setFontStyle('bold').setName('shop/target');
    this.revealDynamicTarget(target,{x:pc.left.x+12,y:pc.left.y+86,width:pc.left.width-24,height:46});
    this.drawBalance({x:pc.left.x+12,y:pc.left.y+138,width:pc.left.width-24,height:44},true,24,false);
    v.button({...p.chapter,x:p.chapter.x+12,width:p.chapter.width-24},programEntryLabel(this.run),'action/chapter',()=>this.inspectChapter());
    v.displayText(pc.ownedRail.x+12,pc.ownedRail.y+2,`唐宋牌 ${this.run.jokers.length}/${r2JokerCapacity(this.run)} · 从左向右结算`,18,AC.goldBright,pc.ownedRail.width-24).setName('shop/owned-heading');
    this.drawBuildEntry(p);this.drawOwned(p);
    this.drawInventoryBag(pc.inventoryEntry);this.drawRefresh(p.reroll);
    const entry=this.shopButton(p.play,'进入牌桌  ›','action/start-stage',()=>void this.send({type:'LeaveShop'}),this.ready,true);
    this.stylePcEntry(entry,p.play,this.ready);
    this.drawShelfTabs(p.tabs);
    if(this.workshopSelected)this.drawInlineWorkshop(pc.shared);
    else{
      const visible=this.visibleOffers();
      visible.forEach((o,i)=>this.drawPCOffer(o,this.shelfKind,pc.jokerOffers[i]));
      if(!visible.length)v.text(pc.shared.x+20,pc.shared.y+30,'本类暂无待售商品',18,AC.mist,pc.shared.width-40);
    }
    const discovery=this.ready&&!this.notice?savedGrowthDiscovery(this.run,'shop'):undefined;
    this.noticeLabel=v.text(pc.feedback.x+6,pc.feedback.y,this.busy?'正在保存…':this.shopNotice||discovery?.full||'',14,this.shopNotice?AC.cinnabarSoft:AC.mist,pc.feedback.width-12).setStyle({maxLines:2}).setName(discovery?'growth/discovery':'');this.drawResultCue();
    this.drawFirstGuide(p);
  }
  private stylePcEntry(button:Phaser.GameObjects.Rectangle,b:Box,enabled:boolean):void {
    const art=button.getData('buttonArt') as Phaser.GameObjects.Container,face=art.list[0] as Phaser.GameObjects.Graphics,edge=art.list[1] as Phaser.GameObjects.Graphics;
    const label=button.getData('label') as Phaser.GameObjects.Text;
    label.setFontFamily(DISPLAY_FONT).setFontStyle('normal').setFontSize(18).setColor(enabled?'#fff7e6':AC.disabledInk);
    const paint=(tone:number)=>{face.clear().fillStyle(tone).fillRoundedRect(0,0,b.width,b.height,4);edge.clear().lineStyle(1,enabled?A.gold:0x4a3d4f).strokeRoundedRect(.5,.5,b.width-1,b.height-1,4);button.setData('shopEntryTone',tone);};
    if(!enabled){paint(A.disabledBg);return;}
    paint(A.cinnabar);
    button.on('pointerover',(pointer:Phaser.Input.Pointer)=>paint(pointer.isDown?0x942e24:A.cinnabarHi));button.on('pointerout',()=>paint(A.cinnabar));
    button.on('pointerdown',()=>paint(0x942e24));button.on('pointerup',(pointer:Phaser.Input.Pointer)=>paint(pointer.wasTouch?A.cinnabar:A.cinnabarHi));button.on('pointerupoutside',()=>paint(A.cinnabar));
    const cancel=()=>paint(A.cinnabar);this.game.canvas.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
    button.once('destroy',()=>{this.game.canvas.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);});
  }
  private firstGuideOptions():void {
    this.dialog.open('首章提示选项','提示是可选帮助；关闭提示不修改牌组、金币或进度。',(['step','run','forever'] as const).map((scope,i)=>({label:['略过此提示','本局关闭提示','不再显示提示'][i],run:()=>{dismissFirstChapterGuide(this.run,scope);this.dialog.close();this.render();}})),{closeLabel:'回到筹备'});
  }
  private drawDecisionIdle(p:ReturnType<typeof shopLayout>):void {
    if(p.portrait)return;
    const b=shopDecisionBox(p);if(!b||this.workshopSelected||this.shelfKind!=='jokers'||this.run.jokers.length===0||this.visibleOffers().some(o=>(o.edition??'none')!=='none'))return;
    this.view.text(b.x+4,b.y+8,'点商品直接看详情；确认后才扣款。',14,AC.mist,b.width-8).setName('shop/decision-idle');
  }
  private drawFirstGuide(p:ReturnType<typeof shopLayout>):void {
    if(p.portrait||this.workshopSelected&&p.short&&p.desktopHeader)return;
    const hint=firstChapterShopPrompt(this.run),g=hint&&this.ready?shopFirstGuideLayout(p,this.view.layout.height,this.run.jokers.length===0):undefined;if(!hint||!this.ready)return;
    const list=p.portrait&&p.copyBeside;
    const openStep=()=>{const step=hint.opening;if(step?.kind==='basic-tools')this.inspectBasicChoice();else if(step?.kind==='jokers'||step?.kind==='tools'){this.shelfKind=step.kind;this.inspectOffer(step.offerId);}else if(step?.kind==='inventory')showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq),step.instanceId);else this.inspectJourney();};
    if(list){const x=p.build.x+p.build.width+6;this.shopButton({x,y:p.build.y,width:p.build.width,height:44},hint.action,'first-guide/shop-open',openStep);this.shopButton({x:x+p.build.width+6,y:p.build.y,width:p.build.width,height:44},'提示','first-guide/shop-options',()=>this.firstGuideOptions());}
    if(!g)return;
    const v=this.view;if(!p.portrait)v.add(this.add.graphics().fillStyle(A.panelRaised,.95).fillRoundedRect(g.box.x,g.box.y,g.box.width,g.box.height,6).lineStyle(1,A.goldSoft,.62).strokeRoundedRect(g.box.x+.5,g.box.y+.5,g.box.width-1,g.box.height-1,6));
    if(g.headingHeight){const focus=currentBuildFocus(this.run,this.run.openingRoute);v.text(g.box.x+g.padding,g.box.y+g.padding,(focus?BUILD_LABEL[focus]+' · ':'')+'可选筹备',14,AC.goldBright,g.box.width-g.padding*2).setName('first-guide/shop-heading');}
    v.text(g.box.x+g.padding,g.box.y+g.padding+g.headingHeight,hint.text,14,AC.ivory,g.box.width-g.padding*2).setFontStyle('bold').setName('first-guide/shop-copy');
    if(!list)this.shopButton(g.buttons[0],hint.action,'first-guide/shop-open',openStep);
    if(!list)this.shopButton(g.buttons[1],'提示选项','first-guide/shop-options',()=>this.firstGuideOptions());
  }
  /** Long real rules may need a whole group; paging must use the same final capacity. */
  private pcGroupCapacity(_kind:'tools'|'items',_p:ReturnType<typeof shopLayout>):number {return 3;}
  private shopJokerSummary(id:string):string {
    const d=this.jokerDefinition(id);
    if(this.run.contentVersion==='quality-r2-group-upgrade-prototype-v1'&&(id==='b10'||id==='b03')){
      const growth=d.hooks.flatMap(h=>h.operations).find(op=>op.kind==='add-growth');
      if(growth?.kind==='add-growth')return `本手读已存${id==='b10'?'热度':'倍率'}；成组手后+${fractionText(growth.value)}，上限+${fractionText(growth.cap)}，下手起生效。`;
    }
    return this.jokerCopy(id)?.plain?.line??this.jokerCopy(id)?.summary??d.description;
  }
  private drawPCOffer(o:R2Offer,kind:ShelfKind,tile:Box):void {
    const v=this.view,first=v.root.length,d=kind==='jokers'?this.jokerDefinition(o.definitionId):undefined,info=kind==='tools'?toolInfo(o.definitionId,this.run):kind==='items'?itemInfo(o.definitionId):undefined;
    const g=pcShopOfferGeometry(tile,kind==='jokers'&&(o.edition??'none')!=='none',this.run.chapterDisabledJokerId===o.definitionId?2:1);
    if(!g){this.shopButton(tile,'查看 '+(d?.name??info!.name),'offer/'+o.offerId,()=>this.inspectOffer(o.offerId));return;}
    shopSheet(this,v,'offer',tile,A.panelRaised,true,false);
    v.add(this.add.graphics().lineStyle(1,A.goldSoft,.62).strokeRoundedRect(tile.x,tile.y,tile.width,tile.height,4).setName('shop/offer-edge'));
    if(this.selectedOfferId===o.offerId)v.add(this.add.graphics().lineStyle(2,A.celadon,1).strokeRoundedRect(tile.x+1,tile.y+1,tile.width-2,tile.height-2,4).setName('shop/offer-selected').setData('offerId',o.offerId));
    let summary=d?this.shopJokerSummary(d.id):info!.summary;
    if(d&&!this.jokerCopy(d.id)?.minimal){const decision=shopOfferGuidance(this.run,o).decision;summary=shopOfferSynopsis(decision.now,decision.later);}
    const heroTradeoff=d?shopCandidateTradeoff(this.run,d.id):undefined;if(heroTradeoff)summary=heroTradeoff;
    if(d)this.drawJokerPicture(d.id,g.art);else this.drawGoodsArt(o.definitionId,info!.artUrl,g.art,1,info!.fallbackArtUrl);
    const name=v.displayText(g.title.x,g.title.y,d?.name??info!.name,tile.width>=400?25:21,AC.ivory).setName('shop/offer-name').setData('offerId',o.offerId);this.ellipsis(name,g.title.width);
    if(g.identity)v.text(g.identity.x,g.identity.y,d?shopIdentityText(d.rarity,o.edition):kind==='tools'?'买后收入背包 · 使用后消耗':'本局持续生效',14,AC.mist,g.identity.width).setName('shop/offer-identity').setData('offerId',o.offerId);
    const purpose=v.text(g.summary.x,g.summary.y,'',tile.width>=400?19:16,'#dfd6c8').setName('shop/offer-purpose').setData('offerId',o.offerId);
    const lineHeight=tile.width>=400?28:24,maxLines=Math.max(2,Math.floor(g.summary.height/lineHeight));
    const wrapped=shopSummaryWrap(summary,g.summary.width,copy=>{purpose.setText(copy);return purpose.width;},maxLines);
    purpose.setText(wrapped).setLineSpacing(tile.width>=400?3:2).setData('fullText',summary);
    const flow=pcShopOfferGeometry(tile,!!g.extra,this.run.chapterDisabledJokerId===o.definitionId?2:1,purpose.height)??g;
    if(flow.extra)this.drawOfferExtra(o,flow.extra);
    const reason=o.consumed?'':this.purchaseReason(o,true);
    const price=r2PurchasePrice(this.run,o);
    if(!o.consumed){
      const quote=reason||'购后余 '+(this.run.gold-price)+' 金';
      const note=v.text(flow.reason.x,flow.reason.y,quote,14,reason?AC.cinnabarSoft:AC.celadon).setName(reason?'shop/offer-reason':'shop/offer-balance').setData('offerId',o.offerId);
      this.ellipsis(note,flow.reason.width);
    }
    const hover=this.hoverCard(first,tile,d?.id,o.offerId),hit=v.rect(tile).setFillStyle(0,0).setStrokeStyle().setData('selected',this.selectedOfferId===o.offerId);
    const artBox={...g.art,x:g.art.x-hover.art.x,y:g.art.y-hover.art.y};
    if(d)mountPolychromeCardIridescence(this,hover.art,artBox,o.edition);
    else if(kind==='tools')mountForgetTechniqueAttention(this,hover.art,artBox,o.definitionId);
    this.pcOfferBoxes.set(o.offerId,tile);this.offerArts.push(hover.art);v.target(hit,'offer/'+o.offerId,{tap:()=>this.selectOffer(o.offerId),detail:()=>this.inspectOffer(o.offerId),...hover});if(o.consumed)hit.setData('controllerSkip',true);
    const purchase=this.shopButton(flow.price,o.consumed?'已收入':reason?`查看 · ${price} 金`:`购买 · ${price} 金`,'action/buy-offer/'+o.offerId,()=>this.inspectOffer(o.offerId),!o.consumed&&!this.busy);
    purchase.setData('controllerSkip',true);
    (purchase.getData('label') as Phaser.GameObjects.Text).setFontSize(tile.width>=400?19:16).setColor(o.consumed?AC.disabledInk:reason?AC.mist:AC.goldBright).setName('shop/offer-price').setData('offerId',o.offerId);
    purchase.setData('availability',o.consumed?'owned':reason?'unavailable':'available');
    const purchaseArt=purchase.getData('buttonArt') as Phaser.GameObjects.Container;
    (purchaseArt.list[1] as Phaser.GameObjects.Graphics).clear().lineStyle(1,o.consumed?A.goldSoft:reason?A.goldSoft:A.gold,o.consumed?.25:.8).strokeRoundedRect(.5,.5,flow.price.width-1,flow.price.height-1,4);

  }
  private get resultReduced():boolean{return gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  private mobileOfferBox(offerId:string):Box|undefined {
    const host=this.mobileOffers?.host;if(!host)return;
    const row=Array.from(host.querySelectorAll<HTMLElement>('[data-offer-id]')).find(node=>node.dataset.offerId===offerId);
    const app=document.getElementById('app')?.getBoundingClientRect();if(!row||!app||!app.width||!app.height)return;
    const rect=row.getBoundingClientRect(),l=this.view.layout;
    if(!rect.width||!rect.height)return;
    return {x:(rect.x-app.x)*l.width/app.width,y:(rect.y-app.y)*l.height/app.height,width:rect.width*l.width/app.width,height:rect.height*l.height/app.height};
  }
  private drawResultCue():void {
    const result=this.resultFeedback.snapshot(performance.now(),this.resultReduced);this.resultKey=result?.key;
    this.resultLayer?.destroy(true);this.resultLayer=undefined;this.resultNote=undefined;this.resultPlate=undefined;
    this.noticeLabel?.setVisible(!result);if(!result)return;
    const p=this.geometry();if(p.portrait)return;const bottom=this.view.layout.safe.bottom,b=shopResultBox(p,this.view.layout.height,bottom);
    const layer=this.add.container(0,0).setName('shop/result-layer');this.resultLayer=layer;
    // Keep the feedback slot quiet, but let the transaction state read at a glance
    // even when reduced motion is enabled or the player never opens the receipt.
    const unavailable=/金币不足|差\s*\d|售罄|不可购买|槽位已满|消耗品库存已满|长期道具已满/.test(result.text);
    const saved=/已购|已保存|已入|已售|已赋予|已更新|已用|库存已满转\s*\+\s*\d+\s*金/.test(result.text);
    const fill=unavailable?0x3d2224:saved?0x2b241d:A.panelRaised;
    const edge=unavailable?A.cinnabarHi:saved?A.celadon:A.gold;
    this.resultPlate=this.add.graphics().fillStyle(fill,1).fillRoundedRect(b.x,b.y,b.width,b.height,4).lineStyle(1,edge,.82).strokeRoundedRect(b.x+.5,b.y+.5,b.width-1,b.height-1,4).setAlpha(result.alpha).setName('shop/result-plate').setData('bounds',b).setData('status',unavailable?'unavailable':saved?'saved':'info');
    // Use the shared text constructor; detach only the feedback from full-table
    // redraw so expiry cannot cancel an in-progress press on a shop action.
    const note=this.resultNote=this.view.text(b.x+6,b.y+2,'',14,AC.ivory).setName(result.name).setAlpha(result.alpha).setData('resultKey',result.key);
    const wrap=(copy:string)=>shopSummaryWrap(copy,b.width-12,s=>{note.setText(s);return note.width;});
    note.setText(wrap(result.text));
    if(note.width>b.width-12||note.height>b.height-2)note.setText(wrap(result.text.split(' · ')[0]+' · 完整结果见构筑详情'));
    layer.add([this.resultPlate,this.resultNote]);
  }
  update():void {
    if(!this.scene.isActive()||!this.view)return;const result=this.resultFeedback.snapshot(performance.now(),this.resultReduced);
    if(result?.key!==this.resultKey){this.drawResultCue();return;}
    if(result){this.resultNote?.setAlpha(result.alpha);this.resultPlate?.setAlpha(result.alpha);}
  }
  private shopButton(b:Box,label:string,name:string,action:()=>void,enabled=true,primary=false):Phaser.GameObjects.Rectangle {
    const button=this.view.button(b,label,name,action,enabled,primary);
    if(!primary){const art=button.getData('buttonArt') as Phaser.GameObjects.Container;(art.list[0] as Phaser.GameObjects.Graphics).clear().fillStyle(A.panelRaised,1).fillRoundedRect(0,0,b.width,b.height,4);(art.list[1] as Phaser.GameObjects.Graphics).clear().lineStyle(1,A.goldSoft,.52).strokeRoundedRect(.5,.5,b.width-1,b.height-1,4);}
    if(primary&&enabled){const art=button.getData('buttonArt') as Phaser.GameObjects.Container;
      (art.list[0] as Phaser.GameObjects.Graphics).clear().fillStyle(A.cinnabar,1).fillRoundedRect(0,0,b.width,b.height,4);
      (art.list[1] as Phaser.GameObjects.Graphics).clear().lineStyle(1,A.gold,.85).strokeRoundedRect(.5,.5,b.width-1,b.height-1,4);
    }
    if(this.geometry().portrait&&!primary&&!['action/reroll','action/build'].includes(name)){const art=button.getData('buttonArt') as Phaser.GameObjects.Container;
      (art.list[0] as Phaser.GameObjects.Graphics).clear();(art.list[1] as Phaser.GameObjects.Graphics).clear();
      (button.getData('label') as Phaser.GameObjects.Text).setFontStyle('normal');
    }
    return button;
  }
  private drawShelfTabs(b:Box):void {
    const p=this.geometry(),pc=!!(p.pc||p.desktopHeader),gap=2,pages=this.workshopSelected||p.portrait?1:Math.ceil(this.shelfOffers().length/this.pageSize);
    const pagerWidth=!p.portrait&&(['jokers','tools','items'] as const).some(kind=>this.shelfOffers(kind).length>this.pageSize)?44:0,width=(b.width-pagerWidth-gap*(pagerWidth?4:3))/4;
    const categories=[{id:'jokers',title:'唐宋牌'},{id:'tools',title:'消耗工具'},{id:'workshop',title:'自选做牌'},{id:'items',title:'长期物品'}] as const;
    categories.forEach((category,i)=>{
      const workshop=category.id==='workshop',active=this.workshopSelected?workshop:!workshop&&this.shelfKind===category.id;
      const count=workshop?(this.run.shop?.basicChoice&&!this.run.shop.basicChoice.purchase?'1':'0'):String(this.shelfOffers(category.id).filter(o=>!o.consumed).length);
      const title=workshop&&pokerEncounterView(this.run)?.status==='offered'?(width<60?'奇遇':'奇遇·做牌'):width<60?{jokers:'唐宋牌',workshop:'自选',tools:'工具',items:'长期'}[category.id]:category.title;
      const button=this.shopButton({x:b.x+i*(width+gap),y:b.y,width,height:44},pc?title+' · '+count:title+'\n'+count,'action/shelf-'+category.id,()=>{if(this.busy)return;if(workshop){this.openWorkshop();return;}this.workshopSelected=false;this.shelfKind=category.id;this.shelfPage=0;this.selectedOfferId=undefined;this.audio.select();this.render();},!this.busy);
      const label=button.getData('label') as Phaser.GameObjects.Text;label.setFontFamily?.(active?DISPLAY_FONT:UI_FONT);label.setFontSize(14).setAlign('center').setFontStyle('normal').setColor(active?AC.goldBright:AC.mist);
      if(pc){const art=button.getData('buttonArt') as Phaser.GameObjects.Container,face=art.list[0] as Phaser.GameObjects.Graphics,edge=art.list[1] as Phaser.GameObjects.Graphics;face.clear();edge.clear();if(p.pc){face.fillStyle(active?A.panelRaised:A.panelInset).fillRoundedRect(1,2,width-2,40,4);edge.lineStyle?.(1,active?A.gold:A.goldSoft,active?.72:.28)?.strokeRoundedRect(1.5,2.5,width-3,39,4);}label.setFontSize(16);}
      if(active)(button.getData('buttonArt') as Phaser.GameObjects.Container).add(this.add.graphics().lineStyle(2,A.goldBright).lineBetween(6,42,width-6,42));
    });
    if(pages>1)this.shopButton({x:b.x+b.width-44,y:b.y,width:44,height:44},`${this.shelfPage+1}/${pages} ›`,'action/shelf-page',()=>{if(this.busy)return;this.shelfPage=(this.shelfPage+1)%pages;this.selectedOfferId=undefined;this.audio.select();this.render();},!this.busy);
  }
  private findOffer(id:string):{kind:ShelfKind;offer:R2Offer}|undefined {
    for(const kind of ['jokers','tools','items'] as const){const offer=this.shelfOffers(kind).find(row=>row.offerId===id);if(offer)return {kind,offer};}
  }
  private drawGoodsArt(id:string,url:string,b:Box,alpha=1,fallbackUrl=url):Phaser.GameObjects.Container {
    const external=!url.startsWith('data:'),key=external?goodsArtKey(id):'goods-motif/'+id;
    const holder=this.view.add(this.add.container(b.x+b.width/2,b.y+b.height/2).setName('shop/goods-art/'+id).setData('definitionId',id).setData('artUrl',url).setData('bounds',b));
    const target={holder,box:b,alpha},register=(artKey:string)=>{const targets=this.artTargets.get(artKey)??[];if(!targets.includes(target))targets.push(target);this.artTargets.set(artKey,targets);};register(key);
    if(this.textures.exists(key)){this.paintGoodsArt(key);return holder;}
    holder.add(this.view.text(0,0,this.shelfKind==='tools'?'工具':'道具',18,'#85784f').setOrigin(.5));
    const fallbackKey='goods-motif/'+id;register(fallbackKey);
    if(this.textures.exists(fallbackKey))this.paintGoodsArt(fallbackKey);
    else if(!this.artRefreshListeners.has(fallbackKey)){
      const lifecycle=this.lifecycle,loaded=()=>{this.artRefreshListeners.delete(fallbackKey);if(lifecycle===this.lifecycle&&this.scene.isActive())this.paintGoodsArt(this.textures.exists(key)?key:fallbackKey);};
      this.artRefreshListeners.set(fallbackKey,loaded);this.textures.once('addtexture-'+fallbackKey,loaded);this.textures.addBase64(fallbackKey,fallbackUrl);
    }
    if(external)requestGoodsArt(this,id,url,()=>{this.paintGoodsArt(key);this.dialog.refreshArtLoad();});
    return holder;
  }
  private paintGoodsArt(key:string):void {
    for(const target of this.artTargets.get(key)??[]){
      if(!target.holder.active)continue;
      const id=target.holder.getData('definitionId') as string,detail=shopGoodsPictureKey(this,id),picture=detail!==goodsArtKey(id)?detail:key;
      if(!this.textures.exists(picture))continue;
      const image=this.add.image(0,0,picture),scale=Math.min(target.box.width/image.width,target.box.height/image.height);
      target.holder.removeAll(true);target.holder.add(image.setScale(scale).setAlpha(target.alpha));
    }
  }

  private ellipsis(text:Phaser.GameObjects.Text,width:number):void {text.setData('fullText',text.text);let copy=text.text;while(text.width>width&&copy.length){copy=copy.slice(0,-1);text.setText(copy+'…');}}
  private openWorkshop(goal?:WorkshopTab):void {this.makeCardsView.workshopTab=goal??(pokerEncounterView(this.run)?'upgrade':undefined);this.makeCardsView.intent=undefined;this.inspectMakeCards();}
  private inspectPokerEncounter(restored=false):void {showPokerEncounter(this.dialog,{read:()=>this.run,ready:()=>this.ready,reducedMotion:()=>this.resultReduced,send:(action,seq)=>this.send(action,seq)},{restored});}
  private workshopServices(){return [...pokerEncounterServices(this.run,()=>this.inspectPokerEncounter()),...shopPracticeServices(this.run,q=>this.confirmPractice(q))];}
  private drawOfferExtra(offer:R2Offer,b:Box):void {
    if((offer.edition??'none')==='none')return;
    const bonus=jokerExtraBonusCopy(offer.edition,{definitionId:offer.definitionId,chapterDisabled:this.run.chapterDisabledJokerId===offer.definitionId});
    // The identity row already carries the label; narrow columns keep the remainder of the canonical shelf copy.
    const prefix=bonus.label+' · ',copy=b.width>=180?bonus.shelf:bonus.shelf.startsWith(prefix)?bonus.shelf.slice(prefix.length):bonus.shelf;
    const label=this.view.text(b.x,b.y,copy,14,copy.includes('×')?'#e2a8f5':'#f4cf7a',b.width).setFontStyle('bold').setName('shop/offer-extra').setData('offerId',offer.offerId).setData('edition',offer.edition);
    if(this.geometry().pc){label.setWordWrapWidth(0);const wrapped=shopSummaryWrap(copy,b.width,text=>{label.setText(text);return label.width;},Math.max(1,Math.floor(b.height/18)));label.setText(wrapped).setData('fullText',copy);}
  }
  private clearInlineWorkshop():void {const old=this.inlineWorkshop;this.inlineWorkshop=undefined;old?.dispose();old?.host.remove();}
  private clearOwnedLessonHost():void {const old=this.ownedLessonHost;this.ownedLessonHost=undefined;this.ownedContentLayout=undefined;old?.dispose();old?.host.remove();}
  /** Reserve a measured, non-scrolling guide row; the merchandise scroll offset is retained. */
  private reserveOwnedLessonSpace(content:HTMLElement):void {
    const owner=runController(this);
    if(!owner)return;
    if(!this.geometry().portrait)return;
    const hint=!owner.guidedOpeningSuppressed?noviceGuide(this.run,owner.journal):undefined;
    const lesson=hint&&noviceOwnedLesson(this.run,owner.journal,hint);
    const host=lesson?document.createElement('div'):undefined,top=parseFloat(content.style.top),height=parseFloat(content.style.height);
    if(host){Object.assign(host.style,{position:'fixed',left:content.style.left,top:content.style.top,width:content.style.width,zIndex:'4',pointerEvents:'none'});document.body.append(host);}
    const resize=()=>{
      if(!content.isConnected)return;
      const h=host?.getBoundingClientRect().height??0,inset=this.ownedContentLayout?.inset??0,scrollTop=content.scrollTop;
      content.style.top=top+h+inset+'px';content.style.height=Math.max(0,height-h-inset)+'px';content.scrollTop=scrollTop;
    };
    this.ownedContentLayout={content,top,height,guide:host,inset:0,resize};
    const observer=host&&typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):undefined;if(host)observer?.observe(host);
    const mutation=host&&!observer&&typeof MutationObserver!=='undefined'?new MutationObserver(()=>requestAnimationFrame(resize)):undefined;
    if(host)mutation?.observe(host,{childList:true,subtree:true,characterData:true});
    if(host)this.ownedLessonHost={host,dispose:()=>{observer?.disconnect();mutation?.disconnect();}};
  }
  private clearMobileOffers():void {
    const old=this.mobileOffers;this.mobileOffers=undefined;
    const focused=old?.host.contains(document.activeElement)?document.activeElement as HTMLElement:null,article=focused?.closest<HTMLElement>('[data-offer-id]');
    this.mobileOfferFocus=article?.dataset.offerId&&this.mobileOffersKind?{kind:this.mobileOffersKind,id:article.dataset.offerId,zoom:focused!.classList.contains('shop-mobile-offer-zoom')}:undefined;
    if(old&&this.mobileOffersKind)this.mobileOffersScrollTop[this.mobileOffersKind]=old.host.scrollTop;
    old?.dispose();old?.host.remove();this.mobileOffersKind=undefined;
  }
  private goodsSummary(o:R2Offer,summary:string):string {
    if(this.shelfKind!=='tools')return summary;
    const focus=currentBuildFocus(this.run,this.run.openingRoute),example=focus&&publicRepairExample(this.run,focus,o.definitionId);
    if(example)return example.summary+' · '+summary;
    const investment=shopInvestment(this.run,o,'tools');return investment?.role==='升型'?investment.short:summary;
  }
  private offerCash(o:R2Offer,kind:ShelfKind){
    const run=this.run,price=r2PurchasePrice(run,o),after=run.gold-price;
    const held=kind==='jokers'?{...run,jokers:[...run.jokers,r2CreateJoker(o.definitionId,'preview/'+o.offerId,price,o.edition,run)]}:kind==='items'?{...run,longTermItems:[...run.longTermItems,o.definitionId]}:run;
    const tierBefore=Math.min(r2InterestCap(run),Math.floor(run.gold/5)),tierAfter=after<0?undefined:Math.min(r2InterestCap(held),Math.floor(after/5));
    const normal=kind==='jokers'?r2Price(o.definitionId,o.edition,run):o.price;
    return {price,after,tierBefore,tierAfter,starterPrice:o.price<normal?'首店路线价 '+o.price+' 金（常价 '+normal+' 金）':undefined};
  }
  private drawMobileOffers(b:Box):void {
    const host=document.createElement('section'),app=document.getElementById('app')!.getBoundingClientRect(),l=this.view.layout,run=this.run,kind=this.shelfKind;
    host.className='shop-mobile-offers';host.dataset.category=kind;host.setAttribute('aria-label',({jokers:'唐宋牌',tools:'消耗工具',items:'长期物品'}[kind])+'商品');Object.assign(host.style,{left:app.x+b.x*app.width/l.width+'px',top:app.y+b.y*app.height/l.height+'px',width:b.width*app.width/l.width+'px',height:b.height*app.height/l.height+'px'});document.body.append(host);
    this.reserveOwnedLessonSpace(host);
    const active=()=>this.scene.isActive()&&!this.busy&&this.run===run&&this.shelfKind===kind&&!this.workshopSelected;
    const rows:MobileShopOffer[]=this.shelfOffers().map(o=>{const d=kind==='jokers'?this.jokerDefinition(o.definitionId):undefined,info=kind==='tools'?toolInfo(o.definitionId,run):kind==='items'?itemInfo(o.definitionId):undefined,decision=d?shopOfferGuidance(run,o).decision:undefined,cash=this.offerCash(o,kind);
      return {id:o.offerId,definitionId:o.definitionId,name:d?.name??info!.name,identity:d?shopShelfIdentityText(d.rarity,o.edition):kind==='tools'?'消耗工具':'本局持续生效',summary:d?(shopCandidateTradeoff(run,d.id)??shopOfferSynopsis(decision!.now,decision!.later)):this.goodsSummary(o,info!.summary),budget:cash.tierAfter!==undefined&&cash.tierBefore!==cash.tierAfter?'利息档 '+cash.tierBefore+'→'+cash.tierAfter:undefined,extra:cash.starterPrice??(d&&(o.edition??'none')!=='none'?jokerExtraBonusCopy(o.edition,{definitionId:d.id,chapterDisabled:run.chapterDisabledJokerId===d.id}).shelf:undefined),price:cash.price,gold:run.gold,reason:this.purchaseReason(o,true),consumed:o.consumed,edition:o.edition,thumbnailUrl:d?jokerArtPreviewUrl(d.id):info!.artUrl,detailUrl:d?jokerArtUrl(d.id):info!.detailArtUrl,fallbackUrl:info?.fallbackArtUrl};
    });
    if(!rows.length)host.textContent=kind==='items'?'本店暂无长期物品。':'本货架暂无商品。';
    const nativeDown=()=>{if(active())this.view.noteNativeInteraction();};host.addEventListener('pointerdown',nativeDown,{capture:true});
    const dispose=mountShopMobileOffers(host,rows,active,id=>this.selectOffer(id));
    const focus=this.mobileOfferFocus;this.mobileOfferFocus=undefined;
    if(focus?.kind===kind&&document.activeElement===document.body){
      const article=[...host.querySelectorAll<HTMLElement>('.shop-mobile-offer')].find(e=>e.dataset.offerId===focus.id);
      const button=article?.querySelector<HTMLButtonElement>(focus.zoom?'.shop-mobile-offer-zoom':'.shop-mobile-offer-main');
      if(button&&!button.disabled)button.focus({preventScroll:true});
    }
    // A successful purchase or a category redraw must not throw the user's thumb
    // back to the first card. Restore after layout has measured the native list.
    const savedScrollTop=(this.mobileOffersScrollTop??={jokers:0,tools:0,items:0})[kind];
    if(savedScrollTop>0){
      host.scrollTop=savedScrollTop;
      requestAnimationFrame(()=>{if(host.isConnected)host.scrollTop=savedScrollTop;});
    }
    styleShopMobileOfferInk(host,this.selectedOfferId);
    // Reuse the existing canvas edge component around DOM artwork; scroll only moves its owner.
    const edges=[...host.querySelectorAll<HTMLImageElement>('img[data-edition="polychrome"]')].map(image=>{const rect=image.getBoundingClientRect(),frame=this.view.add(this.add.container());mountPolychromeCardIridescence(this,frame,{x:0,y:0,width:(rect.width+4)*l.width/app.width,height:(rect.height+4)*l.height/app.height},'polychrome');return {image,frame};});
    const sync=()=>{const visible=host.getBoundingClientRect();for(const {image,frame}of edges){const r=image.getBoundingClientRect();frame.setPosition((r.x-app.x-2)*l.width/app.width,(r.y-app.y-2)*l.height/app.height).setVisible(image.isConnected&&r.top>=visible.top+6&&r.bottom<=visible.bottom-6);}};
    host.addEventListener('scroll',sync,{passive:true});sync();
    this.mobileOffersKind=kind;
    this.mobileOffers={host,dispose:()=>{(this.mobileOffersScrollTop??={jokers:0,tools:0,items:0})[kind]=host.scrollTop;dispose();host.removeEventListener('pointerdown',nativeDown,{capture:true});host.removeEventListener('scroll',sync);for(const {frame}of edges)if(frame.active)frame.destroy();}};
  }
  private drawInlineWorkshop(b:Box):void {
    const host=document.createElement('section'),app=document.getElementById('app')!.getBoundingClientRect(),l=this.view.layout,run=this.run,seq=run.commandSeq,shopSeq=run.shop!.basicChoice?.shopSeq;
    host.className='shop-workshop shop-inline-workshop';host.setAttribute('aria-label','自选做牌');Object.assign(host.style,{left:app.x+b.x*app.width/l.width+'px',top:app.y+b.y*app.height/l.height+'px',width:b.width*app.width/l.width+'px',height:b.height*app.height/l.height+'px'});document.body.append(host);
    this.reserveOwnedLessonSpace(host);
    this.inlineWorkshop={host,dispose:()=>{}};
    const dispose=mountWorkshopGoals(host,run,this.makeCardsView,{ready:()=>this.ready&&this.run.commandSeq===seq,active:()=>this.inlineWorkshop?.host===host&&this.run===run,purchaseReason:o=>this.purchaseReason(o),basic:(id,intent)=>{if(shopSeq!==undefined)this.confirmBasicChoice(id,seq,shopSeq,true,intent);},offer:(id,intent)=>this.inspectOffer(id,true,intent),services:this.workshopServices()});
    this.inlineWorkshop={host,dispose};
  }
  private drawBalance(b:Box,_onInk:boolean,font=16,compact=true):void {
    shopToolbarGlyph(this,this.view.root,'coin',b.x+2,b.y+(b.height-18)/2,0xf0cc82,18);
    const gold=this.view.text(b.x+26,b.y+b.height/2,(compact?'余额 ':'金币余额 ')+this.run.gold,font).setColor('#f4d284').setOrigin(0,.5).setFontStyle('bold').setName('shop/gold');
    for(let size=font;gold.width>b.width-26&&size>14;)gold.setFontSize(--size);
  }
  private drawBuildEntry(p:ReturnType<typeof shopLayout>):void {
    const focus=currentBuildFocus(this.run,this.run.openingRoute),label=focus?{group:'同点建议 ›',straight:'顺子建议 ›',flush:'同花建议 ›'}[focus]:'选牌建议 ›';
    const copy=this.lastPurchaseReceipt?'购物结果 ›':label;
    const button=this.shopButton(p.build,copy,'action/build',()=>this.lastPurchaseReceipt?this.openPurchaseReceipt():this.inspectJourney()),art=button.getData('buttonArt') as Phaser.GameObjects.Container;
    (art.list[0] as Phaser.GameObjects.Graphics).clear();(art.list[1] as Phaser.GameObjects.Graphics).clear();(button.getData('label') as Phaser.GameObjects.Text).setFontSize(14).setFontStyle('normal').setAlign('center').setColor(AC.goldBright);
  }
  private drawInventoryBag(b:Box):void {
    const portrait=this.geometry().portrait,compact=b.width<100,onInk=true,count=this.run.consumables.length+'/'+r2ConsumableCapacity(this.run),button=this.shopButton(b,compact?'道具箱\n'+count:'道具箱 '+count,'action/tool-inventory',()=>showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq)),!this.busy);
    if(pcResultViewport(this.view.layout.width,this.view.layout.height,this.view.layout.safe)){inventoryFeedback(this,button,this.run,this.ready,this.resultReduced,true);return;}
    button.setData('chest',true);inventoryFeedback(this,button,this.run,this.ready,this.resultReduced);
    const art=button.getData('buttonArt') as Phaser.GameObjects.Container;(art.list[0] as Phaser.GameObjects.Graphics).clear();(art.list[1] as Phaser.GameObjects.Graphics).clear();shopToolbarGlyph(this,art,'bag',compact?2:14,14,0xe7cc8c,compact?18:24);
    const state=portrait&&this.busy?'处理中':count;
    (button.getData('label') as Phaser.GameObjects.Text).setText(compact?'道具箱\n'+state:'道具箱 '+state).setFontSize(compact?12:14).setFontStyle(this.run.consumables.length?'bold':'normal').setAlign('center').setX(b.x+(compact?46:b.width/2+8)).setColor(this.run.consumables.length?'#f4d284':AC.ivory);
  }
  private confirmRefresh():void {
    if(!this.ready||this.refreshDialog&&this.dialog.active(this.refreshDialog))return;
    this.refreshDialog=showShopRefreshConfirmation(this.dialog,this.run,()=>this.run,()=>this.ready,seq=>this.send({type:'RerollShop'},seq));
  }
  private drawRefresh(b:Box):void {
    const portrait=this.geometry().portrait,allowed=r2RunModeConfig(this.run).reroll.allowed,cost=this.run.shop?.freeRerolls?0:r2PaidRerollPrice(this.run),hasOffers=r2Pool(this.run.jokers.map(j=>j.definitionId),this.run.safetyNetUsed?['f07']:[],portrait?this.run:undefined).length>0,enabled=this.ready&&allowed&&hasOffers&&this.run.gold>=cost;
    const compact=b.width<100,price=allowed?(cost?cost+'金币':'免费'):'禁用',button=this.shopButton(b,compact?'花钱换货\n'+price:'花钱换货 '+price,'action/reroll',()=>this.confirmRefresh(),enabled),art=button.getData('buttonArt') as Phaser.GameObjects.Container;
    (art.list[0] as Phaser.GameObjects.Graphics).clear();(art.list[1] as Phaser.GameObjects.Graphics).clear();shopToolbarGlyph(this,art,'refresh',compact?2:8,14,enabled?0xe7cc8c:0x5e7775,compact?18:20);
    const unavailable=portrait&&!enabled?(this.busy?'处理中':!gameSession().lease.writable?'只读·菜单':!this.ready?'未就绪':!allowed?'已禁用':!hasOffers?'无可换':'金币不足') : price;
    const label=button.getData('label') as Phaser.GameObjects.Text;label.setText((cost?'花钱换货':'免费换货')+'\n'+unavailable).setFontSize(compact?12:14).setFontStyle('normal').setAlign('center').setX(b.x+(compact?46:b.width/2+12)).setColor(enabled?AC.ivory:AC.disabledInk);
  }
  private inspectMakeCards():void {
    if(this.busy||this.run.phase!=='shop')return;
    if(this.geometry().pc||this.geometry().portrait||this.geometry().desktopHeader){this.dialog.close();this.workshopSelected=true;this.render();return;}
    const seq=this.run.commandSeq,shopSeq=this.run.shop!.basicChoice?.shopSeq;
    showMakeCards(this.dialog,this.run,()=>this.ready&&this.run.commandSeq===seq,o=>this.purchaseReason(o),
      id=>this.openMakeTool(id),(id,intent)=>{if(shopSeq!==undefined)this.confirmBasicChoice(id,seq,shopSeq,true,intent);},
      (id,intent)=>this.inspectOffer(id,true,intent),()=>showConsumables(this.dialog,this.run,this.ready,(a,s)=>this.send(a,s)),this.makeCardsView,this.workshopServices(),shopPracticeQuota(this.run),panel=>warmShopToolPanel(this,panel));
  }
  private confirmPractice(q:R2PracticeQuote,origin?:JourneyPracticeOrigin):void {
    this.practiceOrigin=origin;
    const action=shopPracticeAction(q);
    const dialog=showShopServiceConfirmation(this.dialog,shopPracticeConfirmation(this.run,q),()=>this.ready&&this.run.commandSeq===q.expectedSeq,async()=>{
      if(await this.send(action,q.expectedSeq)&&this.dialog.active(dialog)&&this.savedPractice)this.showPracticeResult(this.savedPractice,origin);
    },()=>this.returnPractice(origin));
    dialog.classList.add('make-cards-practice');
    const cash=cashDecision(this.run,q.price),summary=dialog.querySelector('.dialog-purchase-summary');
    summary?.append(document.createTextNode(cash.afterTier===undefined?'\n金币不足，不能确认升级。':`\n当前利息档 ${cash.beforeTier}→${cash.afterTier} 金；仅过关按届时余额结算。`));
    if(origin){dialog.classList.add('build-journey-practice');dialog.dataset.practiceSource='journey';dialog.querySelector<HTMLButtonElement>('.dialog-close')!.textContent='返回培养路线';}
  }
  private showPracticeResult(receipt:ShopPracticeReceipt,origin?:JourneyPracticeOrigin):void {
    const name=HAND_LABELS[receipt.handType],summary=`${name} Lv.${receipt.levelBefore} → Lv.${receipt.levelAfter}`;
    this.makeCardsView.receipt={seq:this.run.commandSeq,text:summary+' · 实付 '+receipt.paidPrice+' 金 · 已保存'};
    const d=this.dialog.open(name+' · 升级已保存',`金币 ${receipt.goldBefore} → ${receipt.goldAfter} 金\n本店升级 / 改牌 / 染色机会已用，刷新不恢复；下一店恢复。\n牌型已当场升级，不收入道具箱。`,[],{effectBody:shopPracticeEffect(receipt,this.run),summaryBody:'实付 '+receipt.paidPrice+' 金 · 已保存',collapseRules:true});
    d.classList.add('shop-practice-result');
    if(origin){
      d.dataset.practiceSource='journey';const close=d.querySelector<HTMLButtonElement>('.dialog-close')!;close.textContent='返回培养路线';
      const back=()=>{if(!this.busy)this.returnPractice(origin);};close.onclick=back;d.addEventListener('cancel',back);
    }else this.makeCardsReturn(d,'继续做牌');
  }
  private returnPractice(origin?:JourneyPracticeOrigin):void {
    if(!origin){this.inspectMakeCards();return;}
    this.inspectJourney(false,origin.all);
    const d=this.dialog.current,scroll=d?.querySelector<HTMLElement>('.dialog-scroll');
    if(scroll)scroll.scrollTop=origin.scrollTop;
    d?.querySelector<HTMLButtonElement>(`[data-practice-hand="${origin.handType}"] button`)?.focus({preventScroll:true});
  }
  private makeCardsReturn(d:HTMLDialogElement,label:string):void {
    const close=d.querySelector<HTMLButtonElement>('.dialog-close')!;close.textContent=label;
    const back=()=>{if(this.busy)return;this.dialog.close(d);this.inspectMakeCards();};close.onclick=()=>{this.audio.cancel();back();};
    d.addEventListener('click',()=>{if(this.busy){close.disabled=true;close.textContent='保存中 · 请稍候';}});
    d.addEventListener('cancel',event=>{if(this.busy){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
    d.addEventListener('cancel',back);
  }
  private openMakeTool(id:string,purchase?:string,owner?:HTMLDialogElement,intent?:WorkshopIntent):void {
    const continuation=shopToolContinuation(this.run,id);if(!continuation)return;
    showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq),id,owner,intent?.filter);
    const d=this.dialog.current;if(!d?.classList.contains('tool-detail'))return;
    d.classList.add('make-cards-tool');d.dataset.instanceId=id;d.dataset.purchaseStep=continuation.next;
    if(canCarryTool(this.run,id)){const later=document.createElement('details'),title=document.createElement('summary'),button=document.createElement('button');title.textContent='到牌桌再选手牌';button.type='button';button.textContent='进入牌桌后选择';button.onclick=()=>void this.carryMakeTool(id,continuation.expectedSeq,d);later.className='shop-tool-later';later.append(title,button);d.querySelector('.dialog-scroll')!.append(later);}
    const scroll=d.querySelector('.dialog-scroll')!,targets=scroll.querySelector('.tool-target-panel');
    if(targets&&!d.classList.contains('tool-targetless')){const notes=document.createElement('details'),title=document.createElement('summary');notes.className='make-cards-notes';title.textContent='工具卡与用途';notes.append(title);for(const node of scroll.querySelectorAll(':scope > .dialog-card-art,:scope > .dialog-intro'))notes.append(node);scroll.prepend(targets);scroll.append(notes);}
    if(purchase){
      const receipt=document.createElement('p');receipt.className='make-cards-receipt';receipt.textContent=purchase;d.querySelector('.dialog-header')!.append(receipt);
      const paid=document.createElement('p'),amount=purchase.match(/实付 (\d+) 金/)?.[1];paid.className='shop-tool-paid-note';paid.textContent=amount?'实付 '+amount+' 金 · 已入库存，未使用':purchase;d.querySelector('.tool-short-instruction')?.after(paid);
    }
  }
  private continueMakeCards():void {
    const d=this.dialog.current;if(d?.classList.contains('tool-saved-result'))this.makeCardsReturn(d,'继续查看道具');
  }
  /** Resume a saved purchase at explicit target selection; opening never consumes it. */
  private purchasedMakeTool(instanceId:string,purchase:string):void {
    const definitionId=this.run.consumables.find(c=>c.instanceId===instanceId)?.definitionId;this.openMakeTool(instanceId,purchase,undefined,this.makeCardsView.intent?.definitionId===definitionId?this.makeCardsView.intent:undefined);
  }
  private async carryMakeTool(instanceId:string,seq:number,owner:HTMLDialogElement):Promise<void> {
    if(!this.dialog.active(owner)||!this.ready||this.run.commandSeq!==seq||!canCarryTool(this.run,instanceId))return;
    await this.send({type:'LeaveShop'},seq,{runId:this.run.runId,stageIndex:this.run.stageIndex,shopSeq:seq,instanceId});
  }
  private storedMakeTool(name:string,price:number):void {
    this.makeCardsView.receipt={seq:this.run.commandSeq,text:name+' · 实付 '+price+' 金 · 已入道具箱，未使用'};
    this.inspectMakeCards();
  }
  private resumeMakeCards():void {
    const pending=this.registry.get('makeCardsPending') as {before:R2RunState;action:Action;purchaseIntent?:string;practiceOrigin?:JourneyPracticeOrigin;view?:MakeCardsView}|undefined;
    if(!pending)return;
    const command=runController(this)?.journal.at(-1);
    if(this.run.runId!==pending.before.runId||this.run.commandSeq!==pending.before.commandSeq+1||command?.expectedSeq!==pending.before.commandSeq||JSON.stringify(command.action)!==JSON.stringify(pending.action)){this.registry.remove('makeCardsPending');return;}
    this.registry.remove('makeCardsPending');
    // Restore only the UI context paired with this exact durable command; never replay it.
    if(pending.view)this.makeCardsView=structuredClone(pending.view);
    if(pending.action.type==='PracticeHand'){const receipt=shopPracticeSavedReceipt(pending.before,this.run);if(receipt)this.showPracticeResult(receipt,pending.practiceOrigin);}
    else if(pending.action.type==='UseConsumable'){showSavedToolResult(this.dialog,pending.before,this.run,pending.action,this.resultReduced);this.continueMakeCards();}
    else if(pending.action.type==='BuyBasicTool'||pending.action.type==='BuyOffer'){
      const gained=this.run.consumables.find(c=>!pending.before.consumables.some(b=>b.instanceId===c.instanceId));
      if(gained){if(pending.purchaseIntent==='store'){this.notice='购买已恢复保存 · 已入道具箱，未使用';this.render();this.storedMakeTool(toolInfo(gained.definitionId,this.run).name,pending.before.gold-this.run.gold);}else this.purchasedMakeTool(gained.instanceId,'购买已恢复保存 · 实付 '+(pending.before.gold-this.run.gold)+' 金 · 未使用');}
    }
  }
  private inspectBasicChoice():void {
    if(isR2CoreBuild(this.run)){this.makeCardsView.pane='purchase';this.inspectMakeCards();return;}
    const seat=basicChoiceSeat(this.run);if(!seat||this.busy)return;
    const rows=basicChoiceRows(this.run),seq=this.run.commandSeq,shopSeq=this.run.shop!.basicChoice!.shopSeq,purchase=this.run.shop!.basicChoice!.purchase;
    this.audio.select();
    const dialog=this.dialog.open('改牌工具 · 选1件',purchase?'本店已购，刷新不重开；下一店恢复。':'本店选购1件，刷新不补货。购买后进入道具箱，使用时再选择目标牌。',[],{
      summaryBody:purchase?'已购 '+toolInfo(purchase.definitionId,this.run).name+' · 下店恢复':`金币 ${this.run.gold} · 道具箱 ${this.run.consumables.length}/${r2ConsumableCapacity(this.run)} · 本店选1件`,collapseRules:true,rulesLabel:'选购规则',closeLabel:'回到经营',
      cards:rows.map(row=>({title:(({'T03':'♥ ','T04':'♦ ','T05':'♣ ','T06':'♠ '} as Record<string,string>)[row.id]??'')+row.info.name,url:row.info.artUrl,body:row.purpose+(row.reason&&!purchase?'\n'+(row.duplicate&&!row.duplicate.consumed?(isR2SuitChoice(this.run)?'同名现货':'同名随机现货'):row.reason.replace(/^实付\d+金，/,'')):''),action:purchase&&!row.duplicate?undefined:{label:row.duplicate?`${isR2SuitChoice(this.run)?'现货':'查看现货'} · ${row.duplicate.consumed?'已售':row.price+'金'}`:`选择 · ${row.price}金`,disabled:!this.ready||!!row.reason&&!row.duplicate,run:()=>{
        if(row.duplicate){if(row.duplicate.consumed)this.dialog.open(row.info.name+' · 现货已购','同名商品本店已售。仍可选其它合法基础操作。',[{label:'返回基础选择',run:()=>this.inspectBasicChoice()}]);else this.inspectOffer(row.duplicate.offerId);return;}
        this.confirmBasicChoice(row.id,seq,shopSeq);
      }}})),
    });dialog.classList.add('basic-choice-dialog');
    if(isR2SuitChoice(this.run)){
      dialog.classList.add('basic-suit-choice-dialog');dialog.dataset.choiceGroup=R2_SUIT_DYE_IDS.includes(purchase?.definitionId??'')?'dyes':'basic';
      const cards=dialog.querySelectorAll<HTMLElement>('.experience-card');
      rows.forEach((row,i)=>{const card=cards[i];card.dataset.choiceGroup=R2_SUIT_DYE_IDS.includes(row.id)?'dyes':'basic';const cue=routeFitCue(this.run,'tools',row.id);if(cue){card.dataset.routeFit=cue.focus;card.style.setProperty('--route-fit',cue.css);const copy=card.querySelector('p');if(copy&&R2_SUIT_DYE_IDS.includes(row.id))copy.textContent+=' · '+cue.label;}});
      const tabs=document.createElement('div');tabs.className='basic-choice-groups';tabs.setAttribute('aria-label','工具分组');
      for(const [group,label] of [['basic',`改牌 · ${rows.filter(row=>!R2_SUIT_DYE_IDS.includes(row.id)).length}项`],['dyes','染色 · 4项']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(dialog.dataset.choiceGroup===group));button.onclick=()=>{dialog.dataset.choiceGroup=group;for(const tab of tabs.querySelectorAll('button'))tab.setAttribute('aria-pressed',String(tab===button));};tabs.append(button);}
      dialog.querySelector('.experience-cards')?.before(tabs);
    }

    if(purchase)dialog.querySelectorAll('.experience-card')[rows.findIndex(row=>row.id===purchase.definitionId)]?.classList.add('is-purchased');
  }
  private confirmBasicChoice(definitionId:string,seq:number,shopSeq:number,makeCards=false,intent?:WorkshopIntent):void {
    const row=basicChoiceRows(this.run).find(r=>r.id===definitionId);if(!row||row.reason)return;
    const info=row.info,price=row.price,purchaseBefore=new Set(this.run.consumables.map(c=>c.instanceId));
    const buy=async(now:boolean)=>{
      if(!this.dialog.active(dialog)||!this.ready)return;
      dialog.dataset.purchaseIntent=now?'use':'store';
      if(await this.send({type:'BuyBasicTool',definitionId,shopSeq},seq)){
        if(!this.dialog.active(dialog))return;
        const gained=this.run.consumables.find(c=>!purchaseBefore.has(c.instanceId)&&c.definitionId===definitionId);if(!gained){this.dialog.close(dialog);return;}
        this.openMakeTool(gained.instanceId,'已购 '+info.name+' · 实付 '+price+' 金 · 未使用',dialog,intent);
      }
    };
    const dialog=this.dialog.open(info.name+' · 基础选购',info.description+'\n'+info.cost+'\n'+info.risk+'\n购买后在这里选目标，再确认使用；也可稍后使用。',[{label:`购买 · ${price} 金`,primary:true,disabled:!this.ready,run:()=>buy(true)}],{artBackground:{},shopContext:'purchase',closeLabel:'取消',portrait:goodsArtPortrait(info),effectBody:info.summary,summaryBody:`实付 ${price} 金 · 余额 ${this.run.gold} → ${this.run.gold-price} 金`,collapseRules:true});
    dialog.classList.add('shop-tool-purchase');
    dialog.classList.add('make-cards-purchase');
    markRouteDetail(dialog,routeFitCue(this.run,'tools',definitionId));
    if(makeCards)this.makeCardsReturn(dialog,'返回自选做牌');
  }
  private drawGoodsOffer(o:R2Offer,raw:Box):void {
    const v=this.view,selected=this.selectedOfferId===o.offerId,b=raw,isTool=this.shelfKind==='tools',info=isTool?toolInfo(o.definitionId,this.run):itemInfo(o.definitionId),first=v.root.length;
    const p=this.geometry(),copy={...shopOfferCopy(p,b)},summary=this.goodsSummary(o,info.summary),probe=v.text(0,0,'',14,'#3F606B');
    const wrapped=shopSummaryWrap(summary,copy.width,text=>{probe.setText(text);return probe.width;},2);probe.setText(wrapped);const purposeHeight=probe.height;probe.destroy();
    if(!p.copyBeside)copy.y=Math.min(copy.y,copy.priceY-27-purposeHeight);
    else copy.priceY=Math.min(b.y+b.height-24,Math.max(copy.priceY,copy.y+27+purposeHeight));
    const copyX=copy.x,copyY=copy.y,copyWidth=copy.width,artHeight=p.copyBeside?b.height-10:Math.max(36,copyY-b.y-8);
    const artBox={...b,height:artHeight+10};this.drawOfferCard(artBox,selected);this.markBuildOffer(o,this.shelfKind,artBox);
    this.drawGoodsArt(o.definitionId,info.artUrl,{x:b.x+5,y:b.y+5,width:b.width-10,height:artHeight},o.consumed?.55:1,info.fallbackArtUrl);
    const name=v.displayText(copyX,copyY+4,info.name,15,AC.ivory);this.ellipsis(name,copyWidth);
    v.text(copyX,copyY+23,wrapped,14,AC.mist).setName('shop/offer-purpose').setData('offerId',o.offerId).setData('fullText',summary);
    const priceInk=this.offerPricePlate(o,{x:copyX-2,y:copy.priceY-2,width:copyWidth+2,height:24});
    v.text(copyX,copy.priceY,o.consumed?'已收入':r2PurchasePrice(this.run,o)+' 金',16,priceInk).setFontStyle('bold').setName('shop/offer-price').setData('offerId',o.offerId);
    const tile=copy.tile,hover=this.hoverCard(first,tile),r=v.rect(tile).setFillStyle(0,0).setStrokeStyle().setData('selected',selected);this.offerArts.push(hover.art);
    if(isTool)mountForgetTechniqueAttention(this,hover.art,{x:b.x+5-hover.art.x,y:b.y+5-hover.art.y,width:b.width-10,height:artHeight},o.definitionId);
    v.target(r,'offer/'+o.offerId,{tap:()=>this.inspectOffer(o.offerId),detail:()=>this.inspectOffer(o.offerId),...hover});if(o.consumed)r.setData('controllerSkip',true);
  }

  private hoverCard(first:number,b:Box,definitionId?:string,offerId?:string):{enter:()=>void;leave:()=>void;art:Phaser.GameObjects.Container} {
    const v=this.view,cx=b.x+b.width/2,cy=b.y+b.height/2,members=v.root.list.slice(first),art=this.add.container(cx,cy);
    for(const child of members){
      if(child instanceof Phaser.GameObjects.Image||child instanceof Phaser.GameObjects.Text||child instanceof Phaser.GameObjects.Graphics||child instanceof Phaser.GameObjects.Rectangle||child instanceof Phaser.GameObjects.Arc||child instanceof Phaser.GameObjects.Container){
        child.setPosition(child.x-cx,child.y-cy);art.add(child);
      }
    }
    v.add(art);
    const glow=this.add.graphics().fillStyle(0x6d998c,.10).fillRoundedRect(-b.width/2-3,-b.height/2-3,b.width+6,b.height+6,8).setAlpha(0);art.addAt(glow,0);
    const reduced=()=>gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const leave=()=>{
      if(!this.input.activePointer.wasTouch&&offerId===this.synergyOfferId)this.clearSynergyHighlights();
      this.hideHoverPicture();if(!art.active)return;this.tweens.killTweensOf(art);art.setAlpha(1);glow.setAlpha(0);
      if(reduced())art.setPosition(cx,cy).setScale(1).setAngle(0);
      else this.tweens.add({targets:art,x:cx,y:cy,angle:0,scaleX:1,scaleY:1,duration:110,ease:'Sine.easeOut'});
    };
    art.once('destroy',()=>this.tweens.killTweensOf(art));
    return {enter:()=>{
      if(!art.active||!this.scene.isActive())return;this.hideHoverPicture();this.tweens.killTweensOf(art);art.setAlpha(1);glow.setAlpha(1);if(!this.geometry().pc||!offerId)v.root.bringToTop(art);
      if(!reduced()&&!(this.geometry().pc&&offerId))this.tweens.add({targets:art,y:cy-2,angle:0,scaleX:1,scaleY:1,duration:130,ease:'Sine.easeOut'});
      if(offerId&&!this.input.activePointer.wasTouch)this.highlightSynergies(offerId);else this.clearSynergyHighlights();
      if(definitionId&&!offerId&&!this.input.activePointer.wasTouch)this.hoverDelay=this.time.delayedCall(280,()=>{this.hoverDelay=undefined;if(art.active&&this.scene.isActive()&&!document.querySelector('dialog[open]'))this.showHoverPicture(definitionId,b);});
    },leave,art};
  }
  private hideHoverPicture():void {
    this.hoverDelay?.remove(false);this.hoverDelay=undefined;
    this.hoverPreview?.destroy();this.hoverPreview=undefined;
  }
  /** A mouse-only, read-only enlargement; it never owns a hit area or opens a modal. */
  private showHoverPicture(definitionId:string,source:Box):void {
    if(this.geometry().pc)return;
    const v=this.view,p=this.geometry(),top=p.top+54,bottom=Math.min(p.reroll.y,p.build.y,p.play.y)-12,room=bottom-top;
    if(room<180)return;
    const aspect=this.jokerAspect(definitionId),artHeight=Math.min(360,room-64,(Math.min(304,v.layout.width-48)-24)/aspect),artWidth=artHeight*aspect,width=artWidth+24,height=artHeight+64;
    const preferred=source.x+source.width+16+width<=v.layout.width-12?source.x+source.width+16:source.x-width-16;
    const x=Phaser.Math.Clamp(preferred,12,v.layout.width-width-12),y=Phaser.Math.Clamp(source.y,top,bottom-height),first=v.root.length,d=this.jokerDefinition(definitionId);
    v.add(this.add.graphics().fillStyle(0x040b0e,.68).fillRoundedRect(x+3,y+7,width,height,8));
    v.add(this.add.graphics().fillStyle(A.panelRaised).fillRoundedRect(x,y,width,height,8).lineStyle(1,A.gold).strokeRoundedRect(x+.5,y+.5,width-1,height-1,8));
    v.displayText(x+12,y+7,d.name,18,AC.ivory,width-24);
    this.drawJokerPicture(definitionId,{x:x+12,y:y+34,width:artWidth,height:artHeight});
    v.add(createJokerRarityBadge(this,d.rarity,{x:x+width-70,y:y+height-26}).setData('definitionId',definitionId).setData('surface','hover'));
    const preview=this.add.container();
    for(const child of v.root.list.slice(first))preview.add(child);
    this.hoverPreview=v.add(preview);v.root.bringToTop(preview);
    preview.once('destroy',()=>{if(this.hoverPreview===preview)this.hoverPreview=undefined;});
  }
  private jokerAspect(definitionId:string):number {
    const key=jokerArtKey(definitionId);if(!key||!this.textures.exists(key))return 1;
    const source=this.textures.get(key).getSourceImage();return source.width/source.height;
  }
  private jokerArtStatus(definitionId:string) {
    return {status:jokerArtLoadState(this,definitionId).status,readStatus:()=>jokerArtLoadState(this,definitionId).status,retry:()=>retryJokerArt(this,[definitionId],()=>this.refreshJokerPictures())};
  }
  private jokerCopy(definitionId:string,instance?:R2JokerInstance) {
    const subject=instance??r2CreateJoker(definitionId,'offer-condition/'+definitionId,0,undefined,this.run),inventory=instance?this.run.jokers:[...this.run.jokers,subject];
    const knownBoss=this.run.stageIndex%3===2?this.run.boss:null,limited=r2ScoringDisabledJokerIds(knownBoss,inventory,this.jokerDefinitions,[],this.run.chapterDisabledJokerId).includes(subject.instanceId);
    return jokerAbilityCopyForRun(this.run,definitionId,instance,publicJokerMemoryContext(this.run,{hand:[],scoringLimited:limited,deckSize:this.run.deckInstances.length-this.run.destroyedIds.length,jokerSlots:r2JokerCapacity(this.run),jokerCount:this.run.jokers.length}));
  }
  private jokerEditionSummary(edition:R2Offer['edition'],definitionId:string):string {
    return jokerExtraBonusCopy(edition,{definitionId,chapterDisabled:this.run.chapterDisabledJokerId===definitionId}).detail;
  }
  private jokerPortrait(definitionId:string):{url:string;thumbnailUrl?:string;alt:string;layout:'card'}|undefined {
    const key=jokerArtKey(definitionId),url=jokerArtUrl(definitionId);
    return key&&url?{url,thumbnailUrl:jokerArtPreviewUrl(definitionId),alt:this.jokerDefinition(definitionId).name+'的卡牌插画',layout:'card'}:undefined;
  }
  private attachJokerFallback(dialog:HTMLDialogElement,definitionId:string):void {
    const key=jokerArtKey(definitionId);if(key&&this.textures.exists(key))return;
    const face=this.add.container(),paper=this.add.graphics().fillStyle(A.panel).fillRoundedRect(0,0,240,336,10).lineStyle(3,A.gold).strokeRoundedRect(2,2,236,332,10);
    face.add([paper,this.add.text(120,14,this.jokerDefinition(definitionId).name,{fontFamily:DISPLAY_FONT,fontSize:'20px',color:AC.ink}).setOrigin(.5,0)]);
    drawJokerMotif(this,face,definitionId,120,166,192,this.jokerDefinition(definitionId));
    const image=this.add.renderTexture(0,0,240,336).setVisible(false);image.draw(face);face.destroy();
    image.snapshot(snapshot=>{if(snapshot instanceof HTMLImageElement)this.dialog.attachCardArt(dialog,snapshot.src,this.jokerDefinition(definitionId).name+'机制示意卡面','mechanism');image.destroy();});
  }
  private drawSlot(b:Box,occupied:boolean,_rarity:JokerRarity='common'):void {
    const v=this.view;v.add(this.add.graphics().fillStyle(0x06040a,.38).fillRoundedRect(b.x+1,b.y+3,b.width,b.height,5));
    v.add(this.add.graphics().fillStyle(occupied?A.panelRaised:A.panelInset,.96).fillRoundedRect(b.x,b.y,b.width,b.height,5).lineStyle(occupied?1.5:1,occupied?A.gold:A.goldSoft,occupied?.65:.35).strokeRoundedRect(b.x+.5,b.y+.5,b.width-1,b.height-1,5));
    if(!occupied&&this.textures.exists('p00-card-back'))v.add(this.add.image(b.x+b.width/2,b.y+b.height/2,'p00-card-back').setDisplaySize(b.width-6,b.height-6).setAlpha(.22));
  }
  private offerPricePlate(o:R2Offer,b:Box):string {
    const reason=o.consumed?'':this.purchaseReason(o,true),unavailable=!!reason;
    const state=o.consumed?'owned':!unavailable?'available':/差\s*\d+金|金币不足|差\s*\d+/.test(reason)?'insufficient':/槽位已满|库存已满|道具已满|种道具已满/.test(reason)?'full':/同名|已持有|已装备/.test(reason)?'duplicate':'unavailable';
    const tone=state==='available'?0x2c221d:state==='insufficient'?0x362819:state==='duplicate'?0x251e28:state==='owned'?0x1c1620:0x3d2224;
    if(!this.geometry().portrait)this.view.add(this.add.graphics().fillStyle(tone,.95).fillRoundedRect(b.x,b.y,b.width,b.height,3).lineStyle(1,state==='available'?A.celadon:state==='insufficient'?A.gold:A.goldSoft,.4).strokeRoundedRect(b.x+.5,b.y+.5,b.width-1,b.height-1,3).setName('shop/price-plate').setData('offerId',o.offerId).setData('availability',state));
    return state==='available'?AC.goldBright:state==='insufficient'?'#f5cb75':state==='duplicate'||state==='owned'?AC.mist:AC.cinnabarSoft;
  }

  private drawJokerPicture(definitionId:string,b:Box,alpha=1):void {
    const holder=this.view.add(this.add.container());
    this.jokerArtTargets.set(holder,{definitionId,box:b,alpha});
    this.paintJokerPicture(holder,definitionId,b,alpha);
  }
  /** Loading changes the face only: rebuilding hit targets would cancel a native press. */
  private refreshJokerPictures():void {
    this.dialog.refreshArtLoad();
    for(const [holder,target] of this.jokerArtTargets){
      if(holder.active)this.paintJokerPicture(holder,target.definitionId,target.box,target.alpha);
      else this.jokerArtTargets.delete(holder);
    }
  }
  private paintJokerPicture(holder:Phaser.GameObjects.Container,definitionId:string,b:Box,alpha:number):void {
    holder.removeAll(true);
    const first=this.view.root.length;
    const v=this.view,d=this.jokerDefinition(definitionId),badge=mechanismBadge(d),key=shopJokerPictureKey(this,definitionId,b),g=this.add.graphics();
    if(key&&this.textures.exists(key)){
      const picture=animateJokerImage(this,this.add.image(b.x+b.width/2,b.y+b.height/2,key),definitionId),scale=Math.min(b.width/picture.width,b.height/picture.height);
      v.add(picture.setScale(scale).setAlpha(alpha));
    }else {
      v.material(b,badge.paper,0xcbb591,3).setAlpha(alpha);
      const motif=this.add.container(b.x+b.width/2,b.y+b.height/2).setAlpha(alpha);v.add(motif);
      drawJokerMotif(this,motif,definitionId,0,0,Math.min(b.width,b.height)*.88,this.jokerDefinition(definitionId));
      if(b.width>=88&&b.height>=70){
        const state=jokerArtLoadState(this,definitionId).status,label=state==='unregistered'?'机制示意':state==='failed'?'插画未加载':'插画加载中';
        v.add(this.add.rectangle(b.x+b.width/2,b.y+b.height-10,b.width-4,18,0xf4ead4,.96));
        v.text(b.x+b.width/2,b.y+b.height-17,label,11,'#3c5954').setOrigin(.5,0);
      }
    }
    v.add(g.setAlpha(alpha));
    holder.add(v.root.list.slice(first));
  }
  private drawOfferCard(b:Box,selected:boolean):Phaser.GameObjects.Graphics {
    const frame=this.view.add(this.add.graphics());
    if(selected)frame.fillStyle(0xd8b46c,.12).fillRoundedRect(b.x-3,b.y-3,b.width+6,b.height+6,7);
    return frame;
  }

  private purchaseReason(o:R2Offer,short=false):string {
    if(!this.ready)return short?'暂不可购买':'当前只读或未保存，请查看菜单。';
    const kind=this.findOffer(o.offerId)?.kind;if(!kind)return '商品已变化，请重新查看';
    if(kind==='jokers'){
      if(this.run.jokers.length>=r2JokerCapacity(this.run))return short?'槽位已满':`${r2JokerCapacity(this.run)}个槽位已满。请先关闭详情，点随身牌确认出售，再购买。`;
      if(this.run.jokers.some(j=>j.definitionId===o.definitionId))return '已装备同名牌';
    }else if(kind==='tools'){
      if(o.definitionId==='S04'){const issue=s04IssueText(this.run);if(issue)return issue;}
      if(this.run.consumables.length>=r2ConsumableCapacity(this.run))return short?'库存已满':'消耗品库存已满。购买不会自动使用或替换已有物品。';
      if(!r2ToolAcquisitionPool(this.run).some(row=>row.id===o.definitionId))return '当前没有合法目标或资源条件';
    }else {
      if(this.run.longTermItems.includes(o.definitionId))return '已持有同名道具';
      if(this.run.longTermItems.length>=R2_LIMITS.longTermSlots)return '四种道具已满';
    }
    const deficit=r2PurchasePrice(this.run,o)-this.run.gold;
    return deficit>0?(short?`差 ${deficit} 金`:`金币不足，还差 ${deficit} 金币。`):'';
  }
  private buildLabel():string {const focus=currentBuildFocus(this.run,this.run.openingRoute);return focus?'培养 · '+BUILD_LABEL[focus]:'培养与构筑';}
  private ownedDragHint():string {return ownedOrderReversed(this.run)?'本关倒序，乘倍率通常靠左':'先加后乘，乘倍率通常靠右';}
  /** Outline real existing faces without hiding alternatives or changing the shelf hit rectangles. */
  private measureShopTextBox(copy:string):{width:number;height:number} {const probe=this.add.text(0,0,copy,{fontFamily:UI_FONT,fontSize:'14px'});const box={width:probe.width,height:probe.height};probe.destroy();return box;}
  private measureShopText(copy:string):number {return this.measureShopTextBox(copy).width;}
  private drawOfferGuidance(o:R2Offer,b:Box):Phaser.GameObjects.Text {
    const g=shopOfferGuidance(this.run,o),v=this.view;
    const note=g.operation!=='可购买'?g.operationShort:g.decision.transaction;
    return v.text(b.x,b.y,note,14,g.purchaseConditionLosses.length?AC.cinnabarSoft:AC.celadon,b.width).setName('shop/offer-operation').setData('offerId',o.offerId);
  }
  private markBuildOffer(o:R2Offer,kind:ShelfKind,b:Box):void {
    if(this.selectedOfferId===o.offerId)this.view.add(this.add.graphics().fillStyle(0xd8b46c,.10).fillRoundedRect(b.x-3,b.y-3,b.width+6,b.height+6,7).setName('shop/offer-selected').setData('offerId',o.offerId));
  }
  private inspectJourney(heroFocus=false,all=false):void {
    showBuildJourney(this.dialog,this.run,{ready:this.ready,practice:(q,all=false)=>this.confirmPractice(q,{all,handType:q.handType,scrollTop:this.dialog.current?.querySelector('.dialog-scroll')?.scrollTop??0}),basicTool:id=>{const row=id?basicChoiceRows(this.run).find(r=>r.id===id):undefined;if(!row||row.reason){this.inspectBasicChoice();return;}this.confirmBasicChoice(row.id,this.run.commandSeq,this.run.shop!.basicChoice!.shopSeq);},onFocus:()=>this.render(),chapter:()=>this.inspectChapter(),manage:()=>this.inspectBuild(),source:id=>this.inspectJoker(id),compare:(o,j)=>this.inspectJoker(j,o),tools:()=>showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq)),tool:id=>showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq),id),deck:()=>this.inspectDeck(),offers:(id,kind)=>{this.shelfKind=kind;this.inspectOffer(id);},continueLabel:'保留金币进入牌桌',continue:()=>{this.dialog.close();void this.send({type:'LeaveShop'});}},false,all);
    if(heroFocus){const panel=this.dialog.current,fold=panel?.querySelector<HTMLDetailsElement>('.build-keepsake-compact');if(panel&&fold){fold.addEventListener('toggle',()=>{if(this.dialog.active(panel))fold.querySelector('.build-keepsake-hero')?.scrollIntoView({block:'nearest'});},{once:true});fold.open=true;}}
  }
  private inspectBuild():void {
    const body=this.run.jokers.map((j,i)=>`${i+1}. ${this.jokerDefinition(j.definitionId).name} · ${this.jokerEditionSummary(j.edition,j.definitionId)} · 售价 ${salePrice(j.paidPrice)} 金\n${this.jokerCopy(j.definitionId,j)?.plain?.line??this.jokerCopy(j.definitionId,j)?.summary??this.jokerDefinition(j.definitionId).description}`).join('\n\n')||'尚无唐宋牌。先看卡牌效果，也可以保留金币直接入场。';
    const items=this.run.longTermItems.map(id=>{const info=itemInfo(id);return info.name+'：'+info.description;}).join('\n')||'尚无长期道具。';
    const comparison=this.run.shop!.offers.slice(0,3).map(o=>`${this.jokerDefinition(o.definitionId).name} · ${r2PurchasePrice(this.run,o)} 金\n${this.shopJokerSummary(o.definitionId)}`).join('\n\n');
    const dialog=this.dialog.open('当前构筑 · 从左至右触发',body+'\n\n持有牌（按槽位顺序）：\n'+this.run.jokers.map(j=>this.jokerDefinition(j.definitionId).name+' · '+shopRouteRelation(this.run,j,currentBuildFocus(this.run,this.run.openingRoute)).body).join('\n\n')+(purchaseDiscountStatus(this.run)?'\n\n当前优惠状态\n'+purchaseDiscountStatus(this.run):'')+`\n\n有效牌组 ${this.run.deckInstances.length-this.run.destroyedIds.length} 张 · 消耗品 ${this.run.consumables.length}/${r2ConsumableCapacity(this.run)}\n长期道具 ${this.run.longTermItems.length}/${R2_LIMITS.longTermSlots}\n`+items+(this.lastPurchaseReceipt?'\n\n上次购物 · 购入时记录\n'+this.lastPurchaseReceipt.body:'')+'\n\n本店现货 · 点商品看规则\n'+comparison+'\n\n点随身牌可移动顺序。出售需要再次确认；调序不花金币。'+(this.lastTransactionNotes.length?'\n\n上次交易的实际来源：\n'+this.lastTransactionNotes.join('\n'):''),[{label:'选择培养方向',primary:true,run:()=>this.inspectJourney()},{label:'本章节目',run:()=>this.inspectChapter()},{label:'物品与道具',run:()=>showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq))}]);
    if(this.geometry().inventoryCollapsed){
      const list=document.createElement('section'),heading=document.createElement('h3');list.className='shop-held-manager';heading.textContent='持有牌管理 · 点开调序或出售';list.append(heading);
      for(const [i,j] of this.run.jokers.entries()){const button=document.createElement('button');button.textContent=`${i+1}. ${this.jokerDefinition(j.definitionId).name} · 管理`;button.onclick=()=>this.inspectJoker(j.instanceId);list.append(button);}
      dialog.querySelector('.dialog-copy')!.prepend(list);
    }
  }
  private inspectDeck():void {
    if(this.scene.isActive())showDeckInspection(this.dialog,this.run);
  }
  private inspectChapter():void {
    const owner=runController(this),run=this.run,lifecycle=this.lifecycle;
    const valid=()=>this.scene.isActive()&&this.lifecycle===lifecycle&&runController(this)===owner&&owner?.state===run&&this.run===run&&run.phase==='shop';
    const activateDynamic=run.tourMode==='endless'&&!run.dynamicEndless?()=>{
      if(!valid())return;const nextChapter=Math.floor(run.stageIndex/3)+2;
      const modal=this.dialog.open('启用动态挑战',`从第 ${nextChapter} 章开始按真实通关表现调整目标；本章已公布目标不变。旧成绩不足以可靠复原，将从后续真实普通场开始采样。Boss 目标会考虑公开限制。`,[{label:'启用动态挑战',primary:true,disabled:!this.ready,run:async()=>{if(valid()&&this.dialog.active(modal)&&await this.send({type:'ActivateDynamicEndless',stageIndex:run.stageIndex},run.commandSeq))this.dialog.close(modal);}}],{closeLabel:'保留当前规则'});
    }:undefined;
    showPrograms(this.dialog,run,this.ready,(action,seq)=>this.send(action,seq),{valid,directory:()=>{if(valid())void presentStageSelection(this.dialog,run,this);},activateDynamic});
  }
  private inspectOffer(id:string,makeCards=false,intent?:WorkshopIntent):void {
    if(id===basicChoiceSeat(this.run)?.offerId){this.inspectBasicChoice();return;}
    const found=this.findOffer(id);if(!found||found.offer.consumed||this.busy)return;const {kind,offer:o}=found,seq=this.run.commandSeq;
    if(kind==='jokers')this.pcPages.jokers=Math.floor(this.run.shop!.offers.findIndex(o=>o.offerId===id)/3);
    if(kind==='tools'||kind==='items'){
      const geometry=this.geometry(),capacity=geometry.pc?this.pcGroupCapacity(kind,geometry):1;
      this.pcPages[kind]=Math.floor(this.shelfOffers(kind).findIndex(o=>o.offerId===id)/capacity);
    }
    this.selectedOfferId=id;this.notice='';this.audio.select();if(!this.geometry().portrait)this.render();
    else if(this.mobileOffers)styleShopMobileOfferInk(this.mobileOffers.host,id);
    const {price,after,tierBefore,tierAfter,starterPrice}=this.offerCash(o,kind);
    const reason=this.purchaseReason(o),d=kind==='jokers'?this.jokerDefinition(o.definitionId):undefined,info=kind==='tools'?toolInfo(o.definitionId,this.run):kind==='items'?itemInfo(o.definitionId):undefined;
    const guidance=d?shopOfferGuidance(this.run,o):undefined,ability=d?(guidance?.decision.purchaseAbility??this.jokerCopy(d.id)):undefined;
    const money=after<0?`现有 ${this.run.gold} 金，尚差 ${-after} 金。`:`余额 ${this.run.gold} → ${after} 金。\n过关利息档 ${tierBefore} → ${tierAfter} 金。`;
    const discount=r2PurchaseDiscount(this.run),discountText=discount?`原价 ${o.price} 金，当前优惠 ${discount} 金，最低实付1金。\n${this.run.purchaseCoupons?'本次会使用1张减2金券。\n':''}`:'';
    const effect=d?(ability?'':d.description+r2JokerExtraHelp(d)+'\n')+this.jokerEditionSummary(o.edition,d.id):kind==='tools'?(()=>{const tool=toolInfo(o.definitionId,this.run);return [o.definitionId==='S04'?s04QualificationText(this.run):undefined,tool.description,tool.cost,tool.risk].filter(Boolean).join('\n\n');})():info!.description;
    const inventory=kind==='jokers'?'当前构筑：'+(this.run.jokers.map(j=>this.jokerDefinition(j.definitionId).name).join('、')||'空'):kind==='tools'?`消耗品库存 ${this.run.consumables.length}/${r2ConsumableCapacity(this.run)}。购买不会自动使用或替换旧物。`:`长期道具 ${this.run.longTermItems.length}/${R2_LIMITS.longTermSlots}。同种不可重复、不可出售，持续到本局结束。`;
    const synergy=d?findShopSynergy(this.run,d.id):undefined;
    const body=d?(ability?'':d.description):effect+`\n\n实际购买支付 ${price} 金\n`+discountText+money+'\n\n'+inventory+(reason?'\n\n无法购买：'+reason:'\n\n确认购买才会扣除金币。');
    const purchaseBefore=new Set(this.run.consumables.map(c=>c.instanceId));
    const name=d?.name??info!.name,portrait=d?this.jokerPortrait(d.id):goodsArtPortrait(info!);
    const payment=['实付 '+price+' 金 · '+(after<0?'现有 '+this.run.gold+' 金，差 '+(-after)+' 金':'余额 '+this.run.gold+' → '+after+' 金'),
      starterPrice,reason&&after>=0?reason:undefined,discount?'优惠 '+discount+' 金'+(this.run.purchaseCoupons?' · 使用1张减2金券':''):undefined,
      tierAfter!==undefined&&tierBefore!==tierAfter?'普通利息档 '+tierBefore+'→'+tierAfter+' 金，过关按届时余额结算。':undefined,
      ...shopPurchaseConditionLosses(this.run,o),kind==='tools'?toolPermanentValue(this.run,o.definitionId):undefined].filter(Boolean).join('\n');
    const buy=async(now:boolean)=>{
      if(!this.dialog.active(dialog)||!this.ready)return;dialog.dataset.purchaseIntent='use';
      if(!await this.send({type:'BuyOffer',offerId:id},seq)||!this.dialog.active(dialog))return;
      if(kind==='tools'){
        const gained=this.run.consumables.find(c=>!purchaseBefore.has(c.instanceId)&&c.definitionId===o.definitionId);
        if(gained){this.openMakeTool(gained.instanceId,'已购 '+info!.name+' · 实付 '+price+' 金 · 未使用',dialog,intent);return;}
      }
      this.dialog.close(dialog);
    };
    const dialog=this.dialog.open(name+' · 购买详情',body,[...(d&&this.run.jokers.length?[{label:'比较替换',run:()=>this.inspectReplacement(id)}]:[]),{label:`购买 · ${price} 金`,primary:true,disabled:!!reason,run:()=>buy(true)}],{artBackground:{},shopContext:'purchase',closeLabel:'取消',portrait,rarity:d?.rarity,...(d?{artLoad:this.jokerArtStatus(d.id)}:info?.detailArtUrl?{artLoad:{status:goodsArtLoadState(this,o.definitionId).status,readStatus:()=>goodsArtLoadState(this,o.definitionId).status,retry:()=>retryGoodsArt(this,o.definitionId,info.artUrl,()=>{this.paintGoodsArt(goodsArtKey(o.definitionId));this.dialog.refreshArtLoad();})}}:{}),summaryBody:payment,effectBody:d?shopOfferRelation(this.run,o,currentBuildFocus(this.run,this.run.openingRoute)).body:[info!.summary,o.definitionId==='S04'?s04QualificationText(this.run):undefined].filter(Boolean).join('\n'),editionBody:ability&&(!ability.pairPractice||o.edition&&o.edition!=='none')?this.jokerEditionSummary(o.edition,d!.id):undefined,ability,collapseRules:true});
    const tutorialOwner=runController(this),tutorialHint=tutorialOwner&&noviceGuide(this.run,tutorialOwner.journal);
    const guidedOffer=tutorialHint&&this.ownedLessonPresentation(tutorialHint).hint.offerIds?.includes(id);
    if(guidedOffer)dialog.querySelector<HTMLButtonElement>('.dialog-primary:not(:disabled)')?.classList.add('novice-focus-action');
    if(kind==='tools')dialog.classList.add('shop-tool-purchase');
    if(guidance){dialog.classList.add('shop-joker-purchase');const intro=dialog.querySelector('.dialog-intro');dialog.querySelector('.dialog-header')?.append(createShopIdentityTags(d!.rarity,o.edition));if(!ability?.minimal&&synergy&&(synergy.tradeoff||synergy.matches.length)&&!guidance.purchaseConditionLosses.length){const connection=document.createElement('p');connection.className='shop-purchase-connection';connection.textContent=guidance.decision.connection;intro?.querySelector('.card-ability')?.after(connection);}}
    if(kind==='tools')dialog.classList.add('make-cards-purchase');
    if(makeCards)this.makeCardsReturn(dialog,'返回自选做牌');
    if(!d)markRouteDetail(dialog,routeFitCue(this.run,kind,o.definitionId));
    attachFirstChapterGuide(this.run,()=>this.render());
    if(d)this.attachJokerFallback(dialog,d.id);
  }
  private inspectReplacement(offerId:string):void {
    const found=this.findOffer(offerId);if(!found||found.kind!=='jokers'||found.offer.consumed||this.busy)return;
    this.selectedOfferId=offerId;this.shelfKind='jokers';this.pcPages.jokers=Math.floor(this.run.shop!.offers.findIndex(o=>o.offerId===offerId)/3);this.render();
    showShopComparison(this.dialog,this.run,found.offer,this.comparisonView,id=>this.inspectJoker(id,offerId),()=>this.inspectOffer(offerId),()=>this.inspectJourney());attachFirstChapterGuide(this.run,()=>this.render());
  }
  private openPurchaseReceipt():void {
    const receipt=this.lastPurchaseReceipt;if(!receipt)return;
    if(receipt.kind==='tools'){this.openMakeTool(receipt.id,receipt.body);return;}
    const joker=receipt.kind==='jokers',info=joker?undefined:itemInfo(receipt.definitionId);
    const url=joker?jokerArtUrl(receipt.definitionId):undefined,portrait=joker?(url?{url,thumbnailUrl:jokerArtPreviewUrl(receipt.definitionId),alt:receipt.name,layout:'card' as const}:undefined):goodsArtPortrait(info!);
    const detail=this.dialog.open(receipt.name+' · 购物已保存',receipt.body,[{label:joker?'查看新牌':'查看物品',primary:true,run:()=>joker?this.inspectJoker(receipt.id):showConsumables(this.dialog,this.run,this.ready,(a,seq)=>this.send(a,seq))}],{artBackground:{},portrait,closeLabel:'返回商店'});
    if(joker)this.attachJokerFallback(detail,receipt.definitionId);
  }
  private inspectJoker(id:string,offerId?:string):void {
    const j=this.run.jokers.find(j=>j.instanceId===id);if(!j||this.busy)return;this.hideHoverPicture();const d=this.jokerDefinition(j.definitionId),index=this.run.jokers.indexOf(j),seq=this.run.commandSeq;
    const relation=shopRouteRelation(this.run,j,currentBuildFocus(this.run,this.run.openingRoute));
    const saleEffects=shopSaleConsequences(this.run,j);
    const growth=r2JokerStateText(j,d),ability=this.jokerCopy(d.id,j),causality=groupGrowthCausality(this.run,j);
    const dialog=this.dialog.open(d.name+' · 第 '+(index+1)+' 槽',(ability?'':d.description+r2JokerExtraHelp(d)+'\n')+this.jokerEditionSummary(j.edition,d.id)+'\n\n'+growth+`\n实际买价 ${j.paidPrice} 金；基础卖价 ${salePrice(j.paidPrice)} 金。\n当前余额 ${this.run.gold} 金；出售、购买分别确认。\n\n唐宋牌按从左至右的顺序触发。`,[
      ...(offerId?[{label:'返回现货比较',run:()=>this.inspectReplacement(offerId)}]:[]),
      ...(causality?[{label:'加成从哪来',run:()=>{const saved=groupGrowthCausality(this.run,j);if(saved)this.dialog.open(saved.title,saved.body);}}]:[]),
      {label:'左移',disabled:!this.ready||index===0,run:async()=>{if(await this.reorder(index,index-1,seq)&&this.dialog.active(dialog))this.inspectJoker(id,offerId);}},
      {label:'右移',disabled:!this.ready||index===this.run.jokers.length-1,run:async()=>{if(await this.reorder(index,index+1,seq)&&this.dialog.active(dialog))this.inspectJoker(id,offerId);}},
      {label:'出售',disabled:!this.ready,run:()=>{const confirmation=this.dialog.open('出售确认',`出售第 ${index+1} 槽的「${d.name}」基础卖价 ${salePrice(j.paidPrice)} 金币。\n当前余额 ${this.run.gold} 金；出售后再按新余额购买。\n\n该牌成长将丢失，当前成长：${growth}。`+(saleEffects.length?'\n\n成功出售后保留牌的确定影响：\n'+saleEffects.join('\n'):''),[{label:'确认出售',primary:true,run:async()=>{
        // Keep the disabled confirmation over the table for the remainder of a
        // double tap. Otherwise a fast save closes it before the second tap and
        // that tap can open an unrelated offer underneath.
        const minimum=performance.now()+400;
        const sold=await this.send({type:'SellJoker',instanceId:id},seq);
        if(!sold||!this.dialog.active(confirmation))return;
        const status=confirmation.querySelector<HTMLElement>('.dialog-status');
        if(status){status.textContent='出售已保存';status.hidden=false;}
        const remaining=minimum-performance.now();if(remaining>0)await new Promise<void>(resolve=>setTimeout(resolve,remaining));
        if(this.dialog.active(confirmation)){this.dialog.close(confirmation);if(offerId)this.inspectOffer(offerId);}
      }}],{shopContext:'sale',closeLabel:'取消',portrait:this.jokerPortrait(d.id),rarity:d.rarity,summaryBody:`出售「${d.name}」 · 基础返还 ${salePrice(j.paidPrice)} 金\n失去当前成长：${growth}`});if(offerId){confirmation.querySelector<HTMLButtonElement>('.dialog-close')!.onclick=()=>this.inspectJoker(id,offerId);confirmation.addEventListener('cancel',()=>this.inspectJoker(id,offerId));}}},
    ],{artBackground:{},shopContext:'held',summaryBody:(ability?.minimal?'':relation.label+' · ')+'卖价 '+salePrice(j.paidPrice)+' 金',portrait:this.jokerPortrait(d.id),rarity:d.rarity,artLoad:this.jokerArtStatus(d.id),editionBody:ability?this.jokerEditionSummary(j.edition,d.id):undefined,ability,collapseRules:!!ability});
    dialog.classList.add('shop-joker-held');dialog.querySelector('.dialog-header')?.append(createShopIdentityTags(d.rarity,j.edition));
    const candidate=offerId?this.findOffer(offerId)?.offer:undefined;
    if(candidate)dialog.querySelector('.dialog-intro')?.append(createShopOfferValue(shopOfferGuidance(this.run,candidate,j),'换入「'+this.jokerDefinition(candidate.definitionId).name+'」的条件'));
    if(offerId){const back=()=>this.inspectReplacement(offerId);dialog.querySelector<HTMLButtonElement>('.dialog-close')!.onclick=back;dialog.addEventListener('cancel',back);}
    markRouteDetail(dialog,routeFitCue(this.run,'jokers',d.id,j.instanceId));this.attachJokerFallback(dialog,d.id);
  }
  private async reorder(from:number,to:number,expectedSeq?:number):Promise<boolean> {
    const current=this.run.jokers.map(j=>j.instanceId);
    if(!Number.isInteger(from)||from<0||from>=current.length)return false;
    const ids=reorderJokerIds(current,current[from],to);if(ids===current)return false;
    return this.send({type:'ReorderJokers',ids},expectedSeq);
  }
  /** Keep the status in the existing lesson, or reserve a separate non-interactive
   * row. Never put text on a moving face or overwrite the visible rail heading. */
  private syncOwnedDragStatus():void {
    const status=this.ownedDragStatus,drag=this.ownedDrag;if(!status||!drag)return;
    const p=this.geometry(),layout=this.ownedContentLayout,owner=runController(this),hint=owner&&noviceGuide(this.run,owner.journal);
    const lesson=owner&&!owner.guidedOpeningSuppressed&&noviceOwnedLesson(this.run,owner.journal,hint);
    const panel=document.querySelector<HTMLElement>('[data-novice-guide-panel]'),panelRect=panel?.getBoundingClientRect();
    const canvas=this.game.canvas.getBoundingClientRect(),l=this.view.layout,map=(b:Box)=>noviceGuideCanvasBox(b,canvas,l);
    const art=this.ownedArts.get(drag.id),artBounds=art?.active?art.getBounds():undefined;
    const floating=artBounds?map({x:artBounds.x,y:artBounds.y,width:artBounds.width,height:artBounds.height}):undefined;
    const overlaps=(a:Box,b:Box)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
    // Inline mobile guides cannot be repositioned like desktop guides. Temporarily
    // hide one if a card leaves the rail and passes through it; the independent
    // status row is shown when that row is clear.
    if(this.dragObscuredGuide&&this.dragObscuredGuide!==panel){
      this.dragObscuredGuide.removeAttribute('data-novice-drag-obscured');this.dragObscuredGuide=undefined;
    }
    if(panel&&lesson&&!panel.hidden&&panelRect&&floating&&overlaps(panelRect,floating)){
      if(getComputedStyle(panel).visibility!=='hidden'||this.dragObscuredGuide===panel){panel.setAttribute('data-novice-drag-obscured','');this.dragObscuredGuide=panel;}
    }else if(this.dragObscuredGuide){
      this.dragObscuredGuide.removeAttribute('data-novice-drag-obscured');
      this.dragObscuredGuide=undefined;
    }
    const inline=!!lesson&&!this.busy&&!!panel&&!panel.hidden&&!!panelRect&&panelRect.width>0&&panelRect.height>0&&this.dragObscuredGuide!==panel&&getComputedStyle(panel).visibility!=='hidden';
    const reserve=p.portrait&&!inline&&!!layout?32:0;
    if(layout&&layout.inset!==reserve){layout.inset=reserve;layout.resize();}
    if(inline){status.hidden=true;return;}
    const {cue,body}=drag.feedback,text=cue+' · '+body;
    if(status.textContent!==text)status.textContent=text;
    let box:Box|undefined;
    if(p.portrait&&layout){
      const guideHeight=layout.guide?.getBoundingClientRect().height??0;
      if(layout.height-guideHeight>=reserve)box={x:parseFloat(layout.content.style.left),y:layout.top+guideHeight,width:parseFloat(layout.content.style.width),height:reserve};
    }else{
      const viewport=window.visualViewport,bounds={x:(viewport?.offsetLeft??0)+8,y:(viewport?.offsetTop??0)+8,width:(viewport?.width??innerWidth)-16,height:(viewport?.height??innerHeight)-16};
      const avoid=[p.play,p.tabs,p.chapter,p.items,p.reroll,p.build,...(p.pc?noviceOwnedLessonPcAvoid(p):p.shelf.map(b=>shopOfferCopy(p,b,true).tile)),...p.slots].map(map);
      if(panelRect&&panel&&!panel.hidden&&panelRect.width&&panelRect.height)avoid.push({x:panelRect.x,y:panelRect.y,width:panelRect.width,height:panelRect.height});
      if(floating)avoid.push(floating);
      const anchor=p.slots[0]?map(p.slots[0]):undefined;
      const placed=placeNoviceGuide(bounds,avoid,{width:240,height:44},anchor);
      if(placed&&placed.width>=140&&placed.height>=44)box=placed;
    }
    // The pointer can travel outside the rail. If the floating card reaches the
    // reserved row, hide the status until it is clear instead of covering it.
    if(!box||floating&&overlaps(box,floating)){status.hidden=true;return;}
    Object.assign(status.style,{left:box.x+'px',top:box.y+'px',width:box.width+'px',height:box.height+'px'});status.hidden=false;
  }
  private clearOwnedDragStatus():void {
    this.ownedDragStatus?.remove();this.ownedDragStatus=undefined;
    this.dragObscuredGuide?.removeAttribute('data-novice-drag-obscured');this.dragObscuredGuide=undefined;
    const layout=this.ownedContentLayout;if(layout?.inset){layout.inset=0;layout.resize();}
  }
  private liftOwned(id:string,x:number,y:number):void {
    if(!this.ready)return;this.hideHoverPicture();
    for(const art of this.ownedArts.values())this.tweens.killTweensOf(art);
    this.ownedDrag=new OwnedJokerDragVisual(this,id,this.run.commandSeq,{x,y},()=>({root:this.view.root,arts:this.ownedArts,slots:this.geometry().slots,ids:this.run.jokers.map(j=>j.instanceId),hint:this.ownedHint,externalFeedback:true}),()=>this.resultReduced);
    const owner=runController(this);
    if(this.run.mode==='tutorial'&&owner&&!owner.guidedOpeningSuppressed)recordNoviceOwnedLift(this.run,owner.journal,noviceGuide(this.run,owner.journal));
    const status=document.createElement('div');status.dataset.ownedDragStatus='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    Object.assign(status.style,{position:'fixed',zIndex:'6',boxSizing:'border-box',padding:'3px 6px',border:'1px solid #d8b46c',borderRadius:'4px',background:'#211a25',color:'#f6efe0',font:'bold 14px/1.25 var(--ui-font)',textAlign:'center',pointerEvents:'none'});
    document.body.append(status);this.ownedDragStatus=status;this.syncOwnedDragStatus();
  }
  private previewOwned(x:number,y:number):void {this.ownedDrag?.preview(x,y);}
  private cancelOwned():void {
    const drag=this.ownedDrag;if(!drag||drag.saving)return;
    this.ownedDrag=undefined;drag.cancel();this.ownedHint?.setText(this.ownedHintText).setVisible(true);this.clearOwnedDragStatus();
  }
  private moveJoker(id:string,x:number,y:number):void {
    const drag=this.ownedDrag,to=ownedJokerDropIndex(this.geometry().slots,this.run.jokers.length,x,y),from=this.run.jokers.findIndex(j=>j.instanceId===id);
    if(!this.ready||drag?.id!==id||from<0||to<0||from===to){this.cancelOwned();return;}
    drag.preview(x,y);drag.pending();void this.reorder(from,to,drag.seq);
  }
  /** Purchased card visibly flies from its shelf seat into the new joker slot. */
  private flyPurchase(from:Box,to:Box,name:string):void {
    const cx=from.x+from.width/2,cy=from.y+from.height/2,card=this.add.container(cx,cy).setDepth(60);
    const g=this.add.graphics();
    g.fillStyle(0x06040a,.46).fillRoundedRect(-49,-63,98,126,7);
    g.fillStyle(A.panelRaised).fillRoundedRect(-50,-66,100,132,7);
    g.fillStyle(0x312536).fillRoundedRect(-50,-66,100,30,{tl:7,tr:7,bl:0,br:0});
    g.lineStyle(2,A.gold).strokeRoundedRect(-50,-66,100,132,7);
    card.add([g,this.add.text(0,-51,name,{fontFamily:DISPLAY_FONT,fontSize:'15px',fontStyle:'bold',color:AC.goldBright,resolution:Math.min(window.devicePixelRatio||1,3)}).setOrigin(.5),this.add.text(0,8,'✓',{fontFamily:UI_FONT,fontSize:'34px',fontStyle:'bold',color:AC.celadon,resolution:Math.min(window.devicePixelRatio||1,3)}).setOrigin(.5)]);
    const tx=to.x+to.width/2,ty=to.y+to.height/2,mx=(cx+tx)/2,my=Math.min(cy,ty)-80,flight={t:0};
    this.audio.coin();
    this.tweens.add({targets:flight,t:1,duration:340,ease:'Cubic.easeIn',onUpdate:()=>{
      if(!card.active)return;const t=flight.t,u=1-t;
      card.setPosition(u*u*cx+2*u*t*mx+t*t*tx,u*u*cy+2*u*t*my+t*t*ty).setScale(1-t*.6).setAngle(t*9);
    },onComplete:()=>{card.destroy();this.slotPop(to);}});
  }
  private slotPop(slot:Box):void {
    if(!this.scene.isActive())return;
    const ring=this.add.graphics().setDepth(59);
    ring.lineStyle(3,0xffd98e,.95).strokeRoundedRect(slot.x-3,slot.y-3,slot.width+6,slot.height+6,8);
    ring.fillStyle(0xffe2a1,.2).fillRoundedRect(slot.x-3,slot.y-3,slot.width+6,slot.height+6,8);
    this.tweens.add({targets:ring,alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});
  }
  private afterRenderFx():void {
    const reduced=gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(this.pendingRerollFlip){this.pendingRerollFlip=false;if(!reduced)this.offerArts.forEach((art,i)=>{if(!art.active)return;art.setScale(0,1);this.tweens.add({targets:art,scaleX:1,duration:160,delay:i*70,ease:'Sine.easeOut'});});}
    if(this.pendingPurchaseFlight){const flight=this.pendingPurchaseFlight;this.pendingPurchaseFlight=undefined;if(!reduced)this.flyPurchase(flight.from,flight.to,flight.name);}
    const lines:ShopResultLine[]=[];
    if(this.pendingPayment){lines.push({name:'purchase/payment',text:this.pendingPayment});this.pendingPayment=undefined;}
    if(this.pendingToolCue){
      const cue=this.pendingToolCue,box=this.geometry().items;this.pendingToolCue=undefined;if(!reduced)this.slotPop(box);
      lines.push({name:'tool-use/'+cue.instanceId,text:'已用 '+cue.label});
    }
    for(const event of this.pendingTransactions){
      const index=this.run.jokers.findIndex(joker=>joker.instanceId===event.instanceId),slot=this.geometry().slots[index];
      if(!reduced&&slot)this.slotPop(slot);
      lines.push({name:'transaction/'+event.instanceId,text:this.transactionGrowthLines.get(event)??r2TransactionText(event,this.jokerDefinition(event.definitionId))});
    }this.pendingTransactions=[];
    if(lines.length){
      const p=this.geometry(),bottom=this.view.layout.safe.bottom,box=shopResultBox(p,this.view.layout.height,bottom),probe=this.view.text(0,0,'',14,PAPER_CSS.ink).setVisible(false);
      const pages=lines.flatMap(line=>shopResultPages(line.text,text=>{probe.setText(shopSummaryWrap(text,box.width-12,s=>{probe.setText(s);return probe.width;}));return probe.width<=box.width-12&&probe.height<=box.height-2;}).map(text=>({...line,text})));probe.destroy();
      if(this.resultFeedback.enqueue(this.run.commandSeq,pages,performance.now()))this.drawResultCue();
    }
  }
  private async send(action:Action,expectedSeq?:number,carriedTool?:ToolCarryIntent):Promise<boolean> {
    const ready=this.ready;this.view?.recordDiagnostic?.('shop-command-attempt',()=>({action:action.type,expectedSeq,ready,gate:this.entryDiagnosticSnapshot()}));if(!ready)return false;
    const previous=this.run,oldGold=previous.gold,owner=this.dialog.current;this.busy=true;const lifecycle=this.lifecycle;
    this.transactionHaptic?.cancel();const haptic=this.transactionHaptic=Haptics.shared.createScope(this.hapticLife?.signal);
    const cancelHaptic=()=>haptic.cancel();owner?.addEventListener('close',cancelHaptic,{once:true});owner?.addEventListener('cancel',cancelHaptic,{once:true});
    const purchase=action.type==='BuyOffer'?this.findOffer(action.offerId):undefined;
    const buyIndex=action.type==='BuyOffer'?this.visibleOffers().findIndex(o=>o.offerId===action.offerId):-1;
    const buyBox=(action.type==='BuyOffer'&&this.geometry().portrait?this.mobileOfferBox(action.offerId):undefined)
      ??(this.geometry().pc?this.pcOfferBoxes.get(action.type==='BuyOffer'?action.offerId:''):buyIndex>=0?this.geometry().shelf[buyIndex]:undefined);
    const landSlot=purchase?.kind==='jokers'?this.geometry().slots[Math.min(previous.jokers.length,r2JokerCapacity(previous)-1)]:purchase?this.geometry().items:undefined;
    const pendingDrag=action.type==='ReorderJokers'&&this.ownedDrag?.saving?this.ownedDrag:undefined,inputEnabled=this.input.enabled;
    const tutorialOwner=runController(this);
    if(tutorialOwner&&!tutorialOwner.guidedOpeningSuppressed){
      if(action.type==='BuyOffer'&&purchase?.kind==='jokers'&&previous.jokers.length===0)
        armNoviceOwnedLesson(previous,noviceGuide(previous,tutorialOwner.journal),action.offerId);
      if(action.type==='ReorderJokers'&&pendingDrag)
        attemptNoviceOwnedReorder(previous,tutorialOwner.journal,noviceGuide(previous,tutorialOwner.journal),action.ids);
    }
    if(pendingDrag)this.input.enabled=false;else this.render();
    let reorderSaved=false,savedCue:'placement'|'purchase'|undefined,receiptId='';
    try {
      const result=await dispatchRun(this,action,expectedSeq);this.view?.recordDiagnostic?.('shop-command-result',()=>({action:action.type,ok:result.ok,code:result.ok?undefined:result.code,duplicate:result.ok?result.duplicate:undefined,seq:result.state.commandSeq,phase:result.state.phase,gate:this.entryDiagnosticSnapshot()}));if(lifecycle!==this.lifecycle||!this.scene.isActive())return false;
      owner?.removeEventListener('close',cancelHaptic);owner?.removeEventListener('cancel',cancelHaptic);
      if(owner&&!this.dialog.active(owner))haptic.cancel();
      if(!result.ok){
        this.audio.invalid();
        if(pendingDrag)this.notice=result.code==='save-failed'?'排序未保存 · 已恢复保存顺序 · 菜单重试': '排序未提交 · 已恢复保存顺序';
        if(result.code==='save-failed'){if(owner?.classList.contains('make-cards-tool')||owner?.classList.contains('make-cards-purchase')||owner?.classList.contains('make-cards-practice'))this.registry.set('makeCardsPending',{before:previous,action,view:structuredClone(this.makeCardsView),purchaseIntent:owner.dataset.purchaseIntent,...(action.type==='PracticeHand'?{practiceOrigin:this.practiceOrigin}:{})});this.dialog.close();}
        else this.dialog.open('操作未提交',({'slots-full':'五个槽位已满，请先出售一张。','over-capacity-after-sale':'出售这张牌会让道具箱超出容量。请先使用或销毁多余道具，再重新出售；本次没有出售，金币也未变化。','stale-shop':'商店已变化，请重新打开基础选择；本次没有扣款。','basic-choice-consumed':'本店自选已用；升级、改牌、染色共用1次，刷新不恢复，下一店恢复。','stale-practice-level':'牌型等级已变化，请重新查看服务报价；本次没有扣款。','undiscovered-hand-type':'该牌型尚未发现，不能升级；本次没有扣款。','hand-level-cap':'该牌型已达30级；本次没有扣款。','basic-choice-not-legal':'合法目标或随机位现货已变化，请重新打开选择；本次没有扣款。','consumable-slots-full':'道具箱已满，本次没有扣款。','not-enough-gold':'金币不足；本次操作没有扣款。','already-owned':'已装备同名牌。','no-reroll-candidates':'没有可换入的卡牌。','stale-sequence':'本局在预览后已变化，请重新打开详情确认；没有消耗物品或金币。','replacement-pending':'新局或导入尚未保存，请在菜单重试、导出或取消候选。'} as Record<string,string>)[result.code]??'本次操作未提交，原选择和资源仍然保留。');
        return false;
      }
      this.run=result.state;reorderSaved=!!pendingDrag;
      if(!result.duplicate){
        receiptId=result.receipt.commandId;
        if(action.type==='ReorderJokers')savedCue='placement';
        else if(action.type==='BuyOffer'||action.type==='BuyBasicTool'||action.type==='BuyPokerPolychrome')savedCue='purchase';
      }
      if(!result.duplicate&&this.lastPurchaseReceipt&&!shopPurchaseReceiptExists(this.lastPurchaseReceipt,this.run))this.lastPurchaseReceipt=undefined;
      const transactions=result.events.filter((event):event is Extract<DomainEvent,{type:'joker-transaction'}>=>event.type==='joker-transaction');
      if(!result.duplicate&&transactions.length){this.pendingTransactions=transactions;this.lastTransactionNotes=transactions.map(event=>{const growth=transactionGrowthChange(previous,this.run,event);if(growth)this.transactionGrowthLines.set(event,transactionGrowthChange(previous,this.run,event,true)!);return growth??r2TransactionText(event,this.jokerDefinition(event.definitionId));});}
      if(action.type==='BuyOffer'&&purchase&&!result.duplicate){
        const {kind,offer}=purchase,name=kind==='jokers'?this.jokerDefinition(offer.definitionId).name:kind==='tools'?toolInfo(offer.definitionId,this.run).name:itemInfo(offer.definitionId).name;this.audio.purchase();
        if(kind==='jokers'){
          const lesson=tutorialOwner&&!tutorialOwner.guidedOpeningSuppressed&&noviceOwnedLesson(this.run,tutorialOwner.journal,noviceGuide(this.run,tutorialOwner.journal));
          this.ownedCollapsed=!lesson||!lesson.expanded;
        }
        this.lastPurchaseReceipt=shopPurchaseReceipt(previous,this.run,kind,offer);
        this.pendingPayment=`已购 ${name} · 实付 ${r2PurchasePrice(previous,offer)} 金 · 已保存`+(this.lastPurchaseReceipt?.payment?.saved?` · ${this.lastPurchaseReceipt.payment.summary}`:'');
        this.notice=(kind==='jokers'?`已入第 ${this.run.jokers.length} 槽`:kind==='tools'?'已入道具箱，未使用':'已持有长期道具')+' · 点购物结果查看';

        if(buyBox&&landSlot)this.pendingPurchaseFlight={from:buyBox,to:landSlot,name};
      }else if(action.type==='BuyBasicTool'&&!result.duplicate){
        this.audio.purchase();
        this.lastPurchaseReceipt=shopPurchaseReceipt(previous,this.run,'tools',{offerId:'basic-choice/'+action.shopSeq,definitionId:action.definitionId,price:r2BasicChoiceBasePrice(action.definitionId,previous),consumed:false});
        this.notice='基础选择已入道具箱，尚未使用 · 刷新不重开';
      }else if(action.type==='BuyPokerPolychrome'&&!result.duplicate){
        this.audio.purchase();this.notice=`多彩已赋予 · 金币 ${oldGold} → ${this.run.gold} · 计分时倍率×1.5`;
      }else if(action.type==='SkipPokerEncounter'&&!result.duplicate){this.notice='本次奇遇已跳过 · 未扣款';
      }else if(action.type==='PracticeHand'&&!result.duplicate){
        const event=result.events.find((e):e is Extract<DomainEvent,{type:'hand-practiced'}>=>e.type==='hand-practiced');
        if(event){this.savedPractice=event;this.audio.purchase();this.notice=HAND_LABELS[event.handType]+` Lv.${event.levelBefore} → Lv.${event.levelAfter} · 实付 ${event.paidPrice} 金 · 已保存`;}
      }else if(action.type==='SellJoker'&&!result.duplicate){
        const joker=previous.jokers.find(j=>j.instanceId===action.instanceId)!;this.audio.sale();
        this.notice=`已售 ${this.jokerDefinition(joker.definitionId).name} · 金币 ${oldGold} → ${this.run.gold}`;

      }else if(action.type==='RerollShop'&&!result.duplicate){this.makeCardsView={pane:'purchase',positions:{...this.makeCardsView.positions,purchase:0}};this.selectedOfferId=undefined;this.audio.reroll();this.notice=`唐宋牌与工具已更新 · 道具保留 · 金币 ${oldGold} → ${this.run.gold}`;this.pendingRerollFlip=this.shelfKind!=='items';}
      else if(action.type==='ReorderJokers'){this.audio.select();this.notice='顺序已保存 · '+(ownedOrderReversed(this.run)?'本关唐宋牌从右至左结算':'通常从左至右结算');if(!isOrderReversedForRun(this.run)&&findSuboptimalJokerOrder(previous)&&!findSuboptimalJokerOrder(this.run))gentleHintsStore.acknowledgeOrder();}
      else if(action.type==='ChooseProgram'||action.type==='AbandonProgram'){this.audio.select();this.notice=programStatus(this.run);}
      else if((action.type==='UseConsumable'||action.type==='DestroyConsumable')&&!result.duplicate){
        const item=previous.consumables.find(row=>row.instanceId===action.instanceId),used=result.events.find((event):event is Extract<DomainEvent,{type:'consumable-used'}>=>event.type==='consumable-used');
        if(used){const info=toolInfo(used.definitionId,this.run);this.audio.toolUse(info.family);this.pendingToolCue={instanceId:used.instanceId,label:info.label};}else this.audio.select();
        this.notice=(action.type==='UseConsumable'?'已使用 ':'已销毁 ')+(item?toolInfo(item.definitionId,this.run).name:'物品')+` · 库存 ${this.run.consumables.length}/${r2ConsumableCapacity(this.run)}`+(oldGold!==this.run.gold?` · 金币 ${oldGold} → ${this.run.gold}`:'');

        if(previous.shop!.rerollCount!==this.run.shop!.rerollCount){this.selectedOfferId=undefined;this.audio.reroll();this.pendingRerollFlip=this.shelfKind!=='items';}
      }
      else if(action.type==='DestroyLongTermItem'&&!result.duplicate){this.audio.select();this.notice=`已销毁 ${itemInfo(action.definitionId).name} · 本局道具 ${this.run.longTermItems.length}/${R2_LIMITS.longTermSlots}`;}
      if(action.type==='LeaveShop'){this.audio.select();const entry={...(carriedTool?{carriedTool}:{}),...(bossRulesSeen(this.run)?{preparedBossOwner:runController(this)}:{})};beginPaperTransition(this,this.run.stageIndex%3===2?'ink':'page');paperSceneStart(this,'game',Object.keys(entry).length?entry:undefined);}
      else if(action.type==='SkipStage'){
        const s=this.run.stage!;beginPaperTransition(this,'page');paperSceneStart(this,'intermission',{cleared:true,stageIndex:s.index,stageHeat:s.heat,handsLeft:s.handsLeft,goldEarned:s.goldEarned} satisfies IntermissionResult);
      }
      if(action.type==='UseConsumable'&&!result.duplicate&&owner&&this.dialog.active(owner)){showSavedToolResult(this.dialog,previous,this.run,action,this.resultReduced);if(owner.classList.contains('make-cards-tool'))this.continueMakeCards();}
      return true;
    }finally {
      owner?.removeEventListener('close',cancelHaptic);owner?.removeEventListener('cancel',cancelHaptic);
      if(!savedCue)haptic.cancel();
      if(lifecycle===this.lifecycle){
        this.busy=false;if(pendingDrag){pendingDrag.capture();this.ownedDrag=undefined;this.clearOwnedDragStatus();this.input.enabled=inputEnabled;}
        if(this.scene.isActive()&&this.run.phase==='shop'){
          this.render();pendingDrag?.settle(reorderSaved,()=>haptic.saved('placement',receiptId));this.afterRenderFx();
          if(savedCue&&!pendingDrag)haptic.saved(savedCue,receiptId);
        }else{haptic.cancel();pendingDrag?.destroy();}
      }else haptic.cancel();
    }
  }
}
import {basicChoiceSeat,basicChoiceRows} from './BasicToolChoice';
