import {stageScoreBands} from './StageScoreMeter';
import {usesErxiangGroup} from '../domain/r2ErxiangHandoff';
import {isR2BalatroMath} from '../domain/r2GroupUpgrade';
import {usesLaohuanFind,laohuanFindGroups,laohuanFindMultiplier} from '../domain/r2LaohuanFind';
import {pcHeroKey,PC_HERO_COMPOSITION} from './PcHeroArt';
import {beginPaperTransition} from './PaperTransition';
import {previewR2Hand,type ScorePreview} from '../domain/scoreR2';
import {HandDraftPanel,handForecastCopy,NARROW_DRAFT} from './HandDraftPanel';
import {draftMarks,trackDraft,EMPTY_DRAFT_TRAIL,type DraftTrail} from './DraftBuild';
import {paintJokerDraftMark} from './JokerDraftMark';
import {usesBossSuitRescue,bossSuitRescueQualified,bossSuitRescueActive,bossSuitDisabledCards} from '../domain/r2BossSuitRescue';
import {bossSuitRescueLabel,showBossSuitRescue} from './BossSuitRescue';
import {playHeroSkillStage} from './HeroSkillStage';
import {claimLiueListening,playLiueListeningStage,liueListeningSlot} from './LiueListeningStage';
import {mountLiueSkillPayoff} from './LiueSkillPayoff';
import {renderXinPassiveSkillEntry} from './XinPassiveSkillEntry';
import {laohuanRefillUsed,laohuanRefillRepeats} from '../domain/r2LaohuanRefill';
import {usesAmoExile,amoExileChoice,amoExileFacts} from '../domain/r2AmoExile';
import {amoExileCopy,savedAmoExileFormula} from './AmoExileCopy';
import {heroSkillButton,heroSkillName,heroSkillTitle,type TouyeSkillPhase} from './HeroSkillPresentation';
import {updateHeroSkillStatusText} from './HeroSkillStatusText';
import {heroSidebarRows,shortHeroStatus} from './HeroSidebarLayout';
import {showTouyeDiscardChoice} from './TouyeDiscardChoice';
import {showHeroDiscardChoice} from './HeroDiscardChoice';
import {mountHeroDecisionEyes} from './HeroDecisionEyes';
import {heroEffectOrigin} from './HeroEffectOrigin';
import {playSushiDiscardExit} from './SushiDiscardExit';
import {discardMotion} from './DiscardMotion';
import {carriedToolAtEntry,carriedToolAtHand,type ToolCarryIntent} from './ToolCarryIntent';
import {heroText} from './HeroIdentity';
import {heroVoice} from '../audio/HeroVoice';
import {GAME_NAME} from './Brand';
import {formatScoreReview} from './ScoreReview';
import {opponentChoices,opponentCuePlan,opponentSavedStatus,remainingScoreEvents} from './OpponentFacts';
import {presentOpponentEntrance,showOpponentChoices,presentOpponentBeat} from './OpponentPresentation';
import {opponentChallenge} from './OpponentChallenge';
import {whenTextureReady} from './LateTextureArt';
import {warmTableImages,warmPcHeroImage} from './StageImageWarmup';
import {isR2ActiveMultTiming} from '../domain/r2GroupUpgrade';
import {touyeComboCue} from './TouyeComboCue';
import {azaoReleaseLabel,heroSkillGuide,heroOperationSteps,mountHeroSkillGuide} from './HeroSkillGuide';
import {showHeroExplanation} from './HeroExplanation';
import {sourceImpact} from './SourceImpact';
import {mountSourceImpact} from './SourceImpactView';
import {growthEventPayoff} from './GrowthPayoff';
import {routeFitCue,markRouteDetail} from './RouteFitCue';
import {inventoryFeedback} from './InventoryFeedback';
import {showSavedToolResult} from './SavedToolResult';
import {ENHANCEMENT_BRIEF} from './CardSpecialLabels';
import {fitStatusSummary} from './StatusSummary';
import {lastPlayWarning,reducedPlayEntry,LastPlayWarningTracker,lastPlayCuePlacement,bossRuleCuePlacement} from './LastPlayWarning';
import {scheduleStageEntryCaption} from './StageEntryCaption';
import {qiyuHeroProfile} from '../domain/qiyuEvent';
import {transactionGrowthChange,handGrowthChanges} from './SavedGrowthChange';
import {heroActionShortcut,heroShortcutReminder} from './HeroActionShortcut';
import {AssistRecommendationCache} from './AssistRecommendation';
import {showAssistChoices} from './AssistChoiceDialog';
import {fitHeroSkillDialog} from './HeroSkillDialog';
import {heroPayoffs} from './HeroPayoff';
import {heroAbilityCue,savedHeroResult} from './HeroAbilityCue';
import {unusedHeroAbility,heroPlayReminders,showHeroPlayReminder} from './HeroPlayReminder';
import {usesErxiangHandoff} from '../domain/r2ErxiangHandoff';
import {erxiangChoice,savedErxiangHandoff} from './ErxiangHandoffCopy';
import {HeroTargetAttachment} from './HeroTargetAttachment';
import type {HeroAttachmentPhaseEvent} from './HeroAttachmentPhases';
import {savedHeroAttachment,retainedRefillImpact} from './HeroAttachmentFacts';
import {drawStageTableArt,playedCaptionBox} from './StageTableArt';
import {paperSceneStart} from './PaperFlow';
import {cardShadow} from './PaperStock';
import {ensureSealTexture,mountSealStamp,type SealStampHandle} from './SealStamp';
import {bindNoviceGuide} from './NoviceGuideBinding';
import {liveNoviceGuide,noviceFreeActions,noviceGuide,noviceGuideEnrolled,type NoviceGuideHint} from './NoviceGuide';
import {firstStageOptions,openingDeal,openingDealHint,type OpeningDeal,type OpeningPlan,type FirstStageOption} from './NoviceFirstStage';
import {handControlHint,noviceSwipePath,NoviceHandLesson,type HandSort} from './NoviceHandLesson';
import {attemptNoviceOwnedReorder,noviceOwnedLesson,noviceOwnedPractice,noviceOwnedSaved,recordNoviceOwnedLift} from './NoviceOwnedLesson';
import {flushDiscardHint,flushRefillHint,noviceHandPageFocus} from './NoviceFlushLesson';
import {noviceHandDefinition,noviceSameSuitFeedback} from './NoviceSuitLesson';
import {mountNoviceGestureDemo,type NoviceGestureDemoHandle} from './NoviceGestureDemo';
import {needsGuidedPractice} from './GuidedTutorial';
import {noviceGuideCanvasBox} from './NoviceGuideView';
import {requestTutorialReplay} from './TutorialEntry';
import {skipTutorialToNormal} from './RunMenu';
import {enhanceBlindSelectEntrance,mountHeroEntranceBurst} from './QiyuAnimationPresentation';
import './PokerEncounterDialog.css';
import {usesTouyeWager,usesTouyeNewCore,usesTouyeScaling,type TouyeBet,type TouyeTarget} from '../domain/r2TouyeWager';
import {touyeChoice,touyeConfirmationCopy,touyeTargetLabel} from './TouyeWagerCopy';
import {usesLaohuanRefill} from '../domain/r2LaohuanRefill';
import {presentScoreCredit,presentScoreConvergence} from './ScoreTableCredit';
import {tableScoreCells,tableScoreCaption,localHeroEyeSlot,idlePlayedArea} from './ScoreTableLayout';
import {mountTableScoreMarks,fitTableScoreReadouts} from './ScoreTableReadouts';
import {presentScoreSource,presentScoreArrival,scoreArrival,isNeutralScoreReceipt,SCORE_CHANNEL} from './ScoreTableMotion';
import {numberImpact,numberPulse,type NumberImpact} from './ScoreEnergy';
import {scorePhrase} from './ScorePhrase';
import {jokerScoreStrikeCue,prepareJokerScoreStrike} from './JokerScoreStrike';
import {heroScoreAction,heroImpactDetail,savedHeroCharge,type HeroScoreAction} from './HeroScoreAction';
import {mountSushiSkillPayoff} from './SushiSkillPayoff';
import {bindSushiKingCharge} from './SushiKingCharge';
import {prepareHeroScoreStrike,prepareHeroLossPose,type HeroStrikeCard} from './HeroScoreStrike';
import {scorePerformanceCue,attachmentPerformanceCue} from './ScorePerformance';
import type {PerformanceAudioCue} from '../audio/PerformanceAudio';
import {OWNED_SCORE_SPRING} from './inkwaveSpring';
import {ScorePosture,scoreCardPose} from './ScorePosture';
import {CardBodyMotion} from './CardBodyMotion';
import {ImageAfterimages} from './ImageAfterimages';
import {ownedJokerScoreLayer,mountOwnedJokerIdle,ownedJokerMotionCue,ownedJokerMotionDuration,playOwnedJokerScoreMotion,ownedJokerLiftRoom,OWNED_SOURCE_REBOUND} from './OwnedJokerScoreMotion';
import {mountPolychromeCardIridescence,mountPlayingCardIridescence} from './PolychromeCardIridescence';
import {bossCardPressure,bossJokerPressure,type BossPressureContext} from './BossPressure';
import {mountBossPressure} from './BossPressureView';
import {readableMultiplierEffect} from './ScoreEventCaption';
import {scoreSourceProcess,fitScoreSourceProcess,presentScoreSourceProcess,type ScoreSourceProcess} from './ScoreSourceProcess';
import {starterSelection} from './RouteStarter';
import {firstChapterGuide,attachFirstChapterGuide} from './FirstChapterGuide';
import {activeTableHint,findSuboptimalJokerOrder,isOrderReversedForRun} from './RunHints';
import {gentleHintsStore} from './RunHintsPreferences';
import {isBlockingOverlayVisible,RunHintBanner} from './RunHintBanner';
import {savedGrowthStamp,type JokerKeyHighlight} from './JokerKeyHighlight';
import {mountKeyHighlight} from './JokerKeyHighlightView';
import {renderCandidateCards} from './CandidateCardPreview';
import {growthOpportunity} from './GrowthOpportunity';
import {showBuildJourney} from './BuildJourneyDialog';
import {BUILD_LABEL,buildDirectionCaption,buildHandTypes,currentBuildFocus,chooseBuildFocus,type BuildFocus} from './BuildJourney';
import {handRouteTransitions,handRouteTransitionDraft,handRoutePlayBudget} from './HandRouteTransition';
import {handRouteReferences} from './HandRouteGuidance';
import {mountHandRouteReferences} from './HandRouteGuidanceView';
import {selectionExperience,hasActualBenefit,savedBenefit} from './JokerExperience';
import {groupGrowthCausality,savedGrowthDiscovery} from './JokerGrowthCausality';
import {courtArtKey} from './HanddrawnArt';
import {R2HandCandidateCache,r2CandidateKey,r2HandRevision,type R2CandidateInput,type R2CandidateResult} from '../domain/r2HandCandidates';
import {AI_HAND_POLICY,AiHandCandidateCache,aiHandKey,aiScoreContext,aiHandScoreInput,nextAiHand,type AiHandInput,type AiHandCursor} from './AiHandCandidates';
import {retainChosenHeroDraft,type ChosenHeroDraft} from './HeroSkillDraftLifecycle';
import {jokerMemory,jokerAbilityCopyForRun,publicJokerMemoryContext,recordedJokerMemoryContext} from './JokerMemory';
import {fitJokerLabel,jokerLabelRoom} from './JokerLabel';
import {r2AssistAvailability} from '../domain/r2Assist';
import {assistCandidates,validAssistDraft,ASSIST_EXPLANATION,ASSIST_AI_EXPLANATION} from './AssistSelection';
import {r2SelectionFacts,type R2SelectionFacts} from '../domain/r2SelectionFacts';
import {selectionCopy,selectionCardCopy,fitConditionEntry} from './SelectionCopy';
import {handRuleReference,handTypeRuleCards} from './HandRuleReference';
import {jokerArtAlignedLayers} from './jokerArt';
import {jokerArtLoadState,requestJokerArt,retryJokerArt} from './JokerArtLoading';
import {JOKER_RARITY,createJokerRarityBadge} from './JokerRarity';
import {mountF09Art} from './F09Art';
import Phaser from 'phaser';
import {handActionContent,handActionCountColor,pcHandActionContent} from './HandActionArt';
import {mountPcActionArt,refreshPcActionArt} from './PcActionArt';
import {wrapPcJokerSummary} from './PcJokerSummary';
import {pcJokerTextArea} from './PcTableLayout';
import {mountPcActionKeyboard} from './PcActionKeyboard';
import {renderHandSortGroup,handAiButtonLabel} from './HandActionControls';
import {r2JokerCapacity} from '../domain/r2Resources';
import {r2RunModeConfig,R2_MODE_CATALOG} from '../content/r2Modes';
import {programEntryLabel,programStatus,showPrograms} from './ProgramDialog';
import {bossRulesSeen,trackBossRulesVisible} from './BossPreparationPresentation';
import { AudioEngine } from '../audio/AudioEngine';
import {Haptics,type HapticScope} from '../haptics/Haptics';
import { rankLabel, SUIT_SYMBOL, SUITS, type Suit, type PlayingCard } from '../cards/types';
import {SUIT_TEXT_NAMES} from './SuitSymbols';
import {EffectQueue,type EffectContext} from '../core/EffectQueue';
import {r2JokerDefinitionsFor,r2JokerDefinitionFor} from '../domain/r2ContentProfiles';
import {cardDefinitionName,cardDisplayName} from './tangsongCardNames';
import {readR2Modifiers,type R2JokerInstance} from '../content/r2Schema';
import {HAND_LABELS} from '../content/handLabels';
import {heatText,fractionText,readableFractionText,readableScoreFormula,accumulatorRollValue} from './scoreText';
import {scoreCelebration} from './scoreCelebration';
import {scoreBeat,scoreFireLevel,fourCardFormation,type ScoreBeat} from './scorePresentation';
import {stageNotice,discardReferenceCopy} from './stageNotice';
import {stageIdentity,stageSuitLabel} from './StageIdentity';
import type {R2RunState as RunState,DomainEvent} from '../domain/run';
import {r2UsesAssist,R2_LIMITS,getR2Stage as getStage,r2ScoreContext,r2DiscardCost} from '../domain/r2Run';
import {r2ScoringDisabledJokerIds,type Accumulator,type ScoreTrace,type ScoreEvent} from '../domain/scoreR2';
import {Rational} from '../domain/rational';

import {usesAzaoCharge} from '../domain/r2AzaoCharge';
import {usesXiemuBurn,type XiemuBurnCost} from '../domain/r2XiemuBurn';
import {xiemuChoice,savedXiemuBurn} from './XiemuBurnCopy';
import {azaoChoice,savedAzaoCharge} from './AzaoChargeCopy';
import {characterForRun} from './CharacterRunCopy';
import { getCharacter, type CharacterId } from './characters';
import type { IntermissionResult } from './IntermissionScene';
import {addAvatar,avatarKey,portraitKey,portraitURL} from './portraits';
import {heroPortraitLayout,heroPortraitArea,heroSidebarUtilities} from './HeroPortraitLayout';
import {mountHeroPortraitScoreMotion,type HeroPortraitScoreMotion} from './HeroPortraitScoreMotion';
import {savedC12Gifts,type SavedStageGift} from './SavedStageGift';
import {StageGiftDelivery,stageGiftLaneFlight} from './StageGiftDelivery';
import type {CommandResult} from '../domain/run';
import {r2ConsumableCapacity} from '../domain/r2Resources';
import {SceneView} from './SceneView';
import {HandSelectionInput} from './HandSelectionInput';
import {paintCardFeedback} from './CardFeedback';
import {HandSweepHint} from './HandSweepHint';
import type {HandSelectionUpdate} from './HandSelectionGesture';
import {DetailDialog} from './DetailDialog';
import {showDeckInspection} from './DeckInspector';
import {dispatchRun,runController} from './runAdapter';
import {reorderJokerIds,ownedJokerDropIndex} from './JokerReorder';
import {OwnedJokerInput} from './OwnedJokerInput';
import {OwnedJokerDragVisual,ownedOrderReversed} from './OwnedJokerDragVisual';
import {gameSession} from './session';
import type {RunMenuActions} from './RunMenu';
import {R2_BOSSES,r2BossText,r2DisabledCards} from '../domain/r2Chapter';
import {showConsumables} from './ConsumableDialog';
import {gameToolInventoryBox,toolInventoryLabel,toolInventoryPlayedArea,toolInventoryProgressY} from './ToolInventoryEntry';
import {fitScoreLine} from './ScoreTextLayout';
import {crispText,prepareTextScale,textDensity} from './TextRaster';
import {PAPER_THEME as T,PAPER_CSS as C,UI_FONT,DISPLAY_FONT,ATELIER_THEME as A,ATELIER_CSS as AC,P00_ASSETS,assetUrl} from './theme';
import {cardPipRowOffset} from './CardPipLayout';
import {playedFootprint} from './layout';
import type {Box} from './layout';
import {jokerArtKey,jokerArtUrl,jokerArtPreviewUrl} from './jokerArt';
import {animateJokerImage} from './JokerArtPlayback';
import {drawJokerMotif} from './JokerMotif';
import {R2_OFFER_USE,r2JokerStateText,r2JokerExtraHelp,r2ScoreOperationText,r2TransactionText} from './r2Help';
import {R2_TOOLS,R2_LONG_TERM_ITEMS} from '../content/r2Tools';
import {cardSpecialSummary,cardSpecialText,editionLabel,jokerExtraBonusCopy,toolInfo} from './r2ToolInfo';

import {mountHeroClimax,heroClimaxValue,type HeroClimaxView} from './HeroClimax';
import {savedXinRefillLock} from './XinRefillLock';
import {XinRefillSequence,xinRefillEyeSlot} from './XinRefillSequence';
import {cssViewport} from '../platform/Viewport';
import {firstScoreHighMultiplierCue} from './ScoreHighMultiplierCue';
import {HIGH_MULTIPLIER_FADE_MS,mountHighMultiplierAura} from './HighMultiplierAura';
type KeyCueCleanup=(()=>void)&{hero?:boolean;strike?:()=>void;release?:()=>Promise<void>};

const MAX_SELECTED = R2_LIMITS.maxSelected;

/** Each suit owns an enamel identity colour, not just red vs black. */
const SUIT_INK: Record<Suit,number> = {spades:0x27374d,hearts:0xb8473a,clubs:0x3f606b,diamonds:0xb8473a};
/** Classic symmetric pip layouts in unit card space; pips with y>0 are drawn inverted. */
const PIP_LAYOUTS: Record<number,ReadonlyArray<readonly [number,number]>> = {
  2:[[0,-.46],[0,.46]],
  3:[[0,-.46],[0,0],[0,.46]],
  4:[[-.34,-.46],[.34,-.46],[-.34,.46],[.34,.46]],
  5:[[-.34,-.46],[.34,-.46],[0,0],[-.34,.46],[.34,.46]],
  6:[[-.34,-.46],[.34,-.46],[-.34,0],[.34,0],[-.34,.46],[.34,.46]],
  7:[[-.34,-.46],[.34,-.46],[0,-.23],[-.34,0],[.34,0],[-.34,.46],[.34,.46]],
  8:[[-.34,-.46],[.34,-.46],[0,-.23],[-.34,0],[.34,0],[0,.23],[-.34,.46],[.34,.46]],
  9:[[-.34,-.5],[.34,-.5],[-.34,-.17],[.34,-.17],[0,0],[-.34,.17],[.34,.17],[-.34,.5],[.34,.5]],
  10:[[-.34,-.5],[.34,-.5],[0,-.335],[-.34,-.17],[.34,-.17],[-.34,.17],[.34,.17],[0,.335],[-.34,.5],[.34,.5]],
};
const ENHANCEMENT_UI={
  'heat-paper':{name:'筹码纸',mark:'筹',ink:0xa34c31,text:'本牌计分时，筹码 +20。'},
  'multiplier-paper':{name:'倍率纸',mark:'倍',ink:0xa63d39,text:'本牌计分时，倍率 +2。'},
  'glass-paper':{name:'玻璃纸',mark:'玻',ink:0x287687,text:'本牌计分时，倍率 ×1.5；本次出牌结算后有 1/4 概率销毁。'},
  'voice-paper':{name:'留声纸',mark:'声',ink:0x47627d,text:'本牌留在手中时，倍率 +1。'},
  'gold-paper':{name:'金纸',mark:'金',ink:0x86602c,text:'本牌留到过关时，金币 +1；每场最多 5 金。'},
  'encore-paper':{name:'重计纸',mark:'重',ink:0x725783,text:'本牌计分时，再计分一次；额外计分不会再次触发此效果。'},
  'lucky-paper':{name:'幸运纸',mark:'运',ink:0xb68238,text:'每次计分独立判定：1/5 倍率 +4，1/15 金币 +10；每次出牌幸运金币合计最多 20。'},
} as const;

interface CardView {
  card: PlayingCard;
  container: Phaser.GameObjects.Container;
  bodyMotion?:CardBodyMotion;
  background: Phaser.GameObjects.Rectangle;
  scoringMark: Phaser.GameObjects.Text;
  selectionMark?:Phaser.GameObjects.Text;
  hit?:Phaser.GameObjects.Rectangle;
  back?:Phaser.GameObjects.Image;
  edgeGlow?:Phaser.GameObjects.Graphics;
  faceGlow?:Phaser.GameObjects.Graphics;
  sheen?:Phaser.GameObjects.Image;
  dealing?:boolean;
  sheenTween?:Phaser.Tweens.Tween;
}
type HandPreview=R2SelectionFacts;

export class GameScene extends Phaser.Scene {
  private readonly shownOpponentKinds=new Set<string>();
  private refillHidden=false;
  private get pendingTouye(){return usesTouyeWager(this.run)&&this.run.stage?.touyeWager?.resolution==='pending';}
  private get pendingRefill(){return this.run?.pendingRefill;}
  private get selectionLimit(){return this.pendingRefill?.required??MAX_SELECTED;}
  private reopenRefill():void {if(!this.pendingRefill)return;this.refillHidden=false;this.selectedIds.clear();this.statusMessage='';this.render();}
  private get deck(): string[] { return this.run.drawPile; }
  private get hand(): readonly PlayingCard[] { return this.presentation?.hand??this.toolHand??(this.pendingRefill&&!this.refillHidden?this.pendingRefill.candidateIds:this.run.handOrder).map(id => this.run.deckInstances.find(card => card.id === id)!); }
  /** Candidate refill seats must match the rendered candidates, not the smaller retained hand. */
  private get handLayoutWindow(){return {count:this.run?this.hand.length:0,start:this.handStart};}
  private toolHand?:readonly PlayingCard[];
  private selectedIds = new Set<string>();
  private amoExile=false;
  private assistIds:string[]=[];
  private assistPage=0;
  private readonly assistRecommendations=new AssistRecommendationCache();
  private assistGestureStart?:{assistIds:string[];skill:ChosenHeroDraft};
  private draftPanel?:HandDraftPanel;
  private noviceKeeps?:readonly string[];
  private draftEstimate?:{run:RunState;key:string;estimate?:ScorePreview;plain?:ScorePreview;unavailable?:string};
  private draftTrail:DraftTrail=EMPTY_DRAFT_TRAIL;
  private recallEstimate?:{run:RunState;ids:readonly string[];name?:string;preview?:ScorePreview};
  private readonly candidates=new R2HandCandidateCache();
  private readonly aiCandidates=new AiHandCandidateCache();
  private aiCursor?:AiHandCursor;
  private candidateGhost?:{key:string;facts:HandPreview;assistIds?:string[]};
  private candidateUndo?:{revision:string;ids:string[];assistIds?:string[];skill?:ChosenHeroDraft};
  private hoveredCardId?:string;
  private hoveredJokerId?:string;
  private jokerHoverPreview?:Phaser.GameObjects.Container;
  private cardViews: CardView[] = [];
  private jokerViews = new Map<string, Phaser.GameObjects.Container>();
  private run!: RunState;
  private stage!: NonNullable<ReturnType<typeof getStage>>;
  private get handsLeft(): number { return this.run.stage?.handsLeft ?? 0; }
  private get heat(): string { return this.run.stage?.heat ?? '0'; }
  private playing = false;
  private layoutRefreshPending=false;
  private touyeSkillPhase?:TouyeSkillPhase;
  private ownedInput?:OwnedJokerInput;
  private ownedFocus=0;
  private ownedDrag?:OwnedJokerDragVisual;
  private lifecycle=0;
  private intent=0;
  private presentation?:{generation:number;lifecycle:number;intent:number;state:RunState;score:ScoreTrace;phrase:Map<string,ScoreBeat>;hand:readonly PlayingCard[];retainedIds:string[];displayHeat:string;originHeat:string;replay:boolean;previousTrace:ScoreTrace|null;credited:boolean;resourcePlayLeft?:number;resourceGold?:number;resourceTools?:number;gifts:readonly SavedStageGift[];auraEventId?:string;auraTier?:1|2;auraPlayed:boolean;auraEnding:boolean;liueListeningShown:boolean};
  private characterId!: CharacterId;
  private laohuanFindRank:number|null=null;
  private erxiangTargetId:string|null=null;
  private targetAttachment?:HeroTargetAttachment;
  private azaoRelease=false;
  private xiemuBurn:XiemuBurnCost=0;
  private readonly effects = new EffectQueue();
  private readonly scorePosture = new ScorePosture((config,context)=>this.animate(config,context));
  private readonly audio = AudioEngine.shared;

  private view!:SceneView;
  private handInput?:HandSelectionInput;
  private noviceHandLesson?:NoviceHandLesson;
  private noviceHandStart?:string[];
  private readonly dialog=new DetailDialog();
  private focusIndex=0;
  private keyboardFocus=false;
  private readonly sweepHint=new HandSweepHint();
  private handHint=false;
  private handHintTimer?:Phaser.Time.TimerEvent;
  private handStart=0;
  private handNavigationButtons:Phaser.GameObjects.Rectangle[]=[];
  private statusMessage='';
  private readonly lastPlayWarningTracker=new LastPlayWarningTracker();
  private lastPlayCue?:Phaser.GameObjects.Container;
  private bossRuleCue?:Phaser.GameObjects.Container;
  private gentleHintBanner?:RunHintBanner;
  private lastHintGate='';
  private stageEntranceShown=false;
  private heatText!: Phaser.GameObjects.Text;
  private resourceCounts!:Record<'play'|'discard',Phaser.GameObjects.Text>;
  private goldText!:Phaser.GameObjects.Text;
  private resultText!: Phaser.GameObjects.Text;
  private breakdownText!: Phaser.GameObjects.Text;
  private roleText!: Phaser.GameObjects.Text;
  private mobileHeroName?:Phaser.GameObjects.Text;
  private playButton!: Phaser.GameObjects.Rectangle;
  private discardButton!: Phaser.GameObjects.Rectangle;
  private pcKeyboardActions?:ReturnType<typeof mountPcActionKeyboard>;
  private bossSuitRescuePreview?:Phaser.GameObjects.Text;
  private bossSuitRescueButton?:Phaser.GameObjects.Rectangle;
  /** Phones and tablets share this header with undo and recall. */
  private get rescueWidth(){return this.view.layout.pc?144:this.view.layout.scoreBoard.width<NARROW_DRAFT?66:76;}
  private rankButton!: Phaser.GameObjects.Rectangle;
  private suitButton!: Phaser.GameObjects.Rectangle;
  private aiButton!: Phaser.GameObjects.Rectangle;
  private inventoryButton?:Phaser.GameObjects.Rectangle;
  private menuActions?:RunMenuActions;
  private statusText!: Phaser.GameObjects.Text;
  private scoreHeat!:Phaser.GameObjects.Text;
  private scoreMult!:Phaser.GameObjects.Text;
  private scoreTotal!:Phaser.GameObjects.Text;
  private scoreLabels:Phaser.GameObjects.Text[]=[];
  private settlementChrome=new Map<Phaser.GameObjects.Components.Visible & Phaser.GameObjects.GameObject,boolean>();
  private previousHandText!:Phaser.GameObjects.Text;
  private handCountText!:Phaser.GameObjects.Text;
  private pileText!:Phaser.GameObjects.Text;
  private progressBar!:Phaser.GameObjects.Rectangle;
  private handPrompt?:Phaser.GameObjects.Text;
  private roleFrame!:Phaser.GameObjects.Rectangle;
  private roleAvatar!:Phaser.GameObjects.Container;
  private previewCards?:Phaser.GameObjects.Container;
  private settledCards=new Map<string,CardView>();
  private actionPerformanceOwner?:{runId:string;generation:number;signal:AbortSignal};
  private rollingHeat=false;
  private progressTarget=Number.NaN;
  private playAura?:Phaser.GameObjects.Graphics;
  private playAuraPulse?:Phaser.Tweens.Tween;
  private highMultiplierAuraDispose?:()=>void;
  private stageSeal?:SealStampHandle;
  private displayedScoreProduct='0';
  private controlsLive=false;
  private waitingForStage=false;
  private reopenStageDirectory?:()=>void;
  private enterPreparedStage?:()=>void;
  private openStagePrograms?:()=>void;

  constructor() {
    super('game');
  }
  private heroClimax?:HeroClimaxView;
  private heroPortrait?:Phaser.GameObjects.Image;
  private heroPortraitMotion?:HeroPortraitScoreMotion;
  private giftDelivery?:StageGiftDelivery;
  private giftEvent?:ScoreEvent;
  private refillPresentation?:EffectContext;
  private xinRefillSequence?:XinRefillSequence;
  private xinRefillSkip=false;
  private appliedRefill?:{runId:string;stageIndex:number;eventId:string;ids:string[];sourceIds:string[]};
  private heroActionButton?:Phaser.GameObjects.Rectangle;
  private sushiSkillPayoff?:ReturnType<typeof mountSushiSkillPayoff>;
  private liueSkillPayoff?:ReturnType<typeof mountLiueSkillPayoff>;
  private passiveHeroSkill?:ReturnType<typeof renderXinPassiveSkillEntry>;
  private readonly shownPayoffs=new Set<string>();
  private hapticLife?:AbortController;
  private scoreHaptic?:{generation:number;scope:HapticScope};
  private placementHaptic?:HapticScope;
  preload():void {
    const xhr:Phaser.Types.Loader.XHRSettingsObject={responseType:'text',timeout:5000};this.load.maxRetries=0;
    const hero=runController(this)?.state.characterId;if(hero)warmTableImages(this,hero);
    for(const asset of P00_ASSETS)if(!this.textures.exists(asset.key))this.load.svg(asset.key,assetUrl(asset.path),{width:asset.width,height:asset.height},xhr);
  }
  private get reducedMotion():boolean {return gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  private refreshViewAfterResize():void {
    if(this.waitingForStage){this.renderStageReady();return;}
    // A CSS/DPR/fullscreen resize is not a user request to skip the score.
    // Defer layout work until the existing presentation completion render so
    // the windup, arrivals, impacts and settle tail keep their real clock.
    if(this.presentation){this.layoutRefreshPending=true;return;}
    if(this.heroClimax||this.refillPresentation){this.effects.clear();this.heroClimax?.dispose();this.heroClimax=undefined;}
    if(this.toolHand){this.effects.clear();this.toolHand=undefined;}
    if(this.controlsLive)this.render();
  }

  private carriedTool?:ToolCarryIntent;
  async create(data?:{carriedTool?:ToolCarryIntent;preparedBossOwner?:object;openingPick?:{runId:string;cardId:string}}): Promise<void> {
    this.noviceHandLesson=undefined;this.noviceHandStart=undefined;
    // The controller hint can occupy the top rail only while this PC table is active.
    // Read the outer viewport so connecting a controller cannot itself push the
    // canvas below the PC threshold before this class is established.
    const syncPcTable=()=>{const style=getComputedStyle(document.documentElement),n=(key:string)=>parseFloat(style.getPropertyValue(key))||0,width=window.innerWidth-n('--safe-left')-n('--safe-right'),height=window.innerHeight-n('--safe-top')-n('--safe-bottom');document.body.toggleAttribute('data-pc-table-active',width>=1180&&height>=640&&width>height&&!window.matchMedia('(pointer: coarse)').matches);};
    syncPcTable();window.addEventListener('resize',syncPcTable);
    let lateArtTimer:ReturnType<typeof setTimeout>|undefined;
    const onLateTexture=(key:string)=>{
      if(!this.scene.isActive()||!this.controlsLive||this.presentation||this.playing)return;
      const relevant=key.startsWith('p08-court-')||this.run?.jokers.some(j=>jokerArtKey(j.definitionId)===key);
      if(!relevant)return;
      if(lateArtTimer===undefined)lateArtTimer=setTimeout(()=>{lateArtTimer=undefined;if(this.scene.isActive()&&this.controlsLive&&!this.presentation&&!this.playing){this.dialog.refreshArtLoad();this.render();}},32);
    };
    this.textures.on('addtexture',onLateTexture);
    this.events.once('shutdown',()=>{clearTimeout(lateArtTimer);lateArtTimer=undefined;this.textures.off('addtexture',onLateTexture);});
    const retirePcTable=()=>{this.events.off('shutdown',retirePcTable);this.events.off('destroy',retirePcTable);window.removeEventListener('resize',syncPcTable);document.body.removeAttribute('data-pc-table-active');this.pcKeyboardActions?.destroy();this.pcKeyboardActions=undefined;};
    this.events.once('shutdown',retirePcTable);this.events.once('destroy',retirePcTable);
    this.highMultiplierAuraDispose?.();this.highMultiplierAuraDispose=undefined;
    this.targetAttachment?.destroy();this.targetAttachment=undefined;
    this.heroPortraitMotion?.destroy();this.heroPortraitMotion=undefined;this.heroPortrait=undefined;this.giftDelivery?.destroy();this.giftDelivery=undefined;this.giftEvent=undefined;
    this.touyeSkillPhase=undefined;
    this.carriedTool=undefined;this.waitingForStage=false;this.reopenStageDirectory=undefined;this.enterPreparedStage=undefined;this.openStagePrograms=undefined;
    // Phaser reuses this Scene instance. Its former controls were destroyed on shutdown.
    this.controlsLive=false;this.layoutRefreshPending=false;this.candidates.dispose();this.aiCandidates.dispose();this.aiCursor=undefined;this.candidateGhost=undefined;this.candidateUndo=undefined;
    // Default Phaser lag smoothing turns every >500ms frame into only 33ms.
    // Keep committed score playback moving on slow renderers; bound background gaps to 1s.
    this.tweens.setLagSmooth(1000,1000);
    this.hapticLife?.abort();this.hapticLife=new AbortController();
    const cancelPlacement=()=>this.placementHaptic?.cancel(),cancelPlacementKey=(event:KeyboardEvent)=>{if(event.key==='Escape')cancelPlacement();};
    window.addEventListener('keydown',cancelPlacementKey,true);window.addEventListener('pointercancel',cancelPlacement,true);
    this.events.once('shutdown',()=>{window.removeEventListener('keydown',cancelPlacementKey,true);window.removeEventListener('pointercancel',cancelPlacement,true);});
    this.sushiSkillPayoff?.dispose();this.sushiSkillPayoff=undefined;
    this.liueSkillPayoff?.dispose();this.liueSkillPayoff=undefined;
    const lifecycle=++this.lifecycle;this.intent++;this.noviceKeeps=undefined;
    this.shownOpponentKinds.clear();this.shownPayoffs.clear();this.appliedRefill=undefined;this.refillHidden=false;this.effects.clear();this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;this.jokerViews.clear();this.cardViews=[];this.selectedIds.clear();this.assistIds=[];this.assistPage=0;this.assistGestureStart=undefined;this.hoveredCardId=undefined;this.hoveredJokerId=undefined;this.jokerHoverPreview=undefined;this.playing=false;this.presentation=undefined;this.toolHand=undefined;this.statusMessage='';this.focusIndex=0;this.keyboardFocus=false;this.handStart=0;this.handNavigationButtons=[];
    let appliedPresentationSpeed=gameSession().speed;
    const settings=()=>{
      // A speed change cannot leave an old visual running against a new clock.
      if(appliedPresentationSpeed!==gameSession().speed){this.highMultiplierAuraDispose?.();this.highMultiplierAuraDispose=undefined;appliedPresentationSpeed=gameSession().speed;}
      const hintVisible=!!this.handHint;this.stopHandHint();if(hintVisible&&this.reducedMotion)this.showHandHint(false);
      this.tweens.timeScale=gameSession().speed;this.time.timeScale=gameSession().speed;
      if(this.reducedMotion){
        if(this.lastPlayCue?.active){this.lastPlayCue.destroy();this.lastPlayCue=undefined;}
        if(this.bossRuleCue?.active){this.bossRuleCue.destroy();this.bossRuleCue=undefined;}
        if(this.toolHand){this.effects.clear();this.toolHand=undefined;this.render();}
        this.heroClimax?.reduce();this.playAuraPulse?.remove();this.playAuraPulse=undefined;this.cameras.main.resetFX();
        this.cardViews.forEach(view=>{view.sheenTween?.remove();view.sheen?.setAlpha(0);this.revealCard(view);});
        for(const container of [...this.cardViews.map(view=>view.container),...this.jokerViews.values()]){
          const rim=container.getData('editionRim') as Phaser.GameObjects.Graphics|undefined;
          (rim?.getData('editionTween') as Phaser.Tweens.Tween|undefined)?.remove();rim?.setData('editionTween',undefined).setAlpha(.9);
        }
        if(this.presentation)this.fastForward();
        if(this.run?.phase==='await-input'&&this.view){this.cardViews.forEach((view,i)=>this.restingCard(view,i,false));this.jokerViews.forEach(view=>this.restingJoker(view,false));this.updateControls();}
      }else if(this.ready&&this.controlsLive){this.jokerViews.forEach(view=>this.restingJoker(view,false));this.updateControls();}
      if(this.ownedDrag?.saving)this.ownedDrag.pending();else this.ownedInput?.cancel();
    };
    window.addEventListener('tangsongpai-presentation',settings);
    const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
    motionPreference.addEventListener('change',settings);
    this.events.once('shutdown',()=>{
      motionPreference.removeEventListener('change',settings);
      this.highMultiplierAuraDispose?.();this.highMultiplierAuraDispose=undefined;
      this.heroPortraitMotion?.destroy();this.heroPortraitMotion=undefined;this.heroPortrait=undefined;this.giftDelivery?.destroy();this.giftDelivery=undefined;this.giftEvent=undefined;
      this.sushiSkillPayoff?.dispose();this.sushiSkillPayoff=undefined;
      this.liueSkillPayoff?.dispose();this.liueSkillPayoff=undefined;
      this.targetAttachment?.destroy();this.targetAttachment=undefined;
      this.touyeSkillPhase=undefined;
      this.game.canvas.removeAttribute('data-hand-input');this.stopHandHint();window.removeEventListener('pointerdown',this.pointerFocus,true);document.removeEventListener('focusin',this.focusFeedback);document.removeEventListener('focusout',this.focusFeedback);window.removeEventListener('blur',this.stopHandHint);document.removeEventListener('visibilitychange',this.hintVisibility);
      this.ownedInput?.destroy();this.ownedInput=undefined;if(this.ownedDrag?.saving)this.input.enabled=true;this.ownedDrag?.destroy();this.ownedDrag=undefined;
      this.candidates.dispose();this.aiCandidates.dispose();this.aiCursor=undefined;this.candidateGhost=undefined;this.candidateUndo=undefined;this.handInput?.destroy();this.handInput=undefined;this.assistIds=[];this.assistGestureStart=undefined;this.controlsLive=false;this.stopScoreFire();
      if(this.registry.get('runMenuActions')===this.menuActions)this.registry.remove('runMenuActions');
      this.menuActions=undefined;
      this.hapticLife?.abort();this.scoreHaptic?.scope.cancel();this.placementHaptic?.cancel();this.lifecycle++;this.intent++;this.effects.clear();this.audio.cancelPresentation();heroVoice.stop();this.tweens.killAll();this.time.removeAllEvents();this.jokerViews.clear();this.settledCards.clear();this.cardViews=[];this.selectedIds.clear();this.assistIds=[];this.assistPage=0;this.assistGestureStart=undefined;this.hoveredCardId=undefined;this.hoveredJokerId=undefined;this.jokerHoverPreview=undefined;this.previewCards=undefined;this.presentation=undefined;this.playAuraPulse=undefined;this.playing=false;this.rollingHeat=false;this.dialog.close();
      window.removeEventListener('keydown',this.keyboard);
      window.removeEventListener('tangsongpai-presentation',settings);
    });
    const controller=runController(this);
    if(!controller){this.scene.start('character-select');return;}
    this.run=controller.state;
    this.view=new SceneView(this,()=>this.refreshViewAfterResize(),()=>this.handLayoutWindow);
    this.targetAttachment=new HeroTargetAttachment(this,{
      root:()=>this.view?.root,
      target:id=>{const view=this.settledCards.get(id)??this.cardViews.find(v=>v.card.id===id);return view?.container.active&&view.container.visible?{container:view.container,visual:view.bodyMotion?.body,rank:view.card.rank,width:Number(view.container.getData('width')),height:Number(view.container.getData('height')),labelWidth:this.view.layout.cards[this.cardViews.indexOf(view)]?.hit.width}:undefined;},
      source:()=>heroEffectOrigin(this.roleAvatar,this.heroActionButton??this.passiveHeroSkill?.anchor,cssViewport(this)),
      motion:()=>this.reducedMotion?'reduced':'full',
      speed:()=>gameSession().speed,
      onPhase:event=>this.observeHeroAttachmentPhase(event),
      blocked:()=>!this.scene.isActive()||!!document.querySelector('dialog[open]')||!this.ready&&!this.presentation&&!this.refillPresentation,
      labelExclusions:()=>[...[this.heroActionButton,this.passiveHeroSkill?.anchor,this.inventoryButton,this.playButton,this.discardButton,this.rankButton,this.suitButton,this.aiButton].flatMap(o=>o?.active&&o.visible?[o.getBounds()]:[]),...(this.targetAttachment?.handoffEarExclusions()??[])],
      sourceArtExclusions:()=>[...this.jokerViews.values()].flatMap(marker=>{const frame=marker.getData('frame') as Phaser.GameObjects.Rectangle|undefined;return marker.active&&marker.visible&&frame?.active?[frame.getBounds()]:[];}),
      sourceExclusions:()=>{const l=this.view.layout,m=this.view.root.getWorldTransformMatrix(),rack=l.mode==='portrait'?l.slots.slice(0,this.run.jokers.length):[l.jokers];return [l.scoreBoard,...rack,l.playedArea].map(b=>{const points=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>m.transformPoint(x,y)),x=Math.min(...points.map(p=>p.x)),y=Math.min(...points.map(p=>p.y));return{x,y,width:Math.max(...points.map(p=>p.x))-x,height:Math.max(...points.map(p=>p.y))-y};});},
    });
    this.xinRefillSequence=new XinRefillSequence(this);
    const carried=carriedToolAtEntry(controller.state,data?.carriedTool)?data?.carriedTool:undefined;
    let enteredStage=false;this.stageEntranceShown=false;
    if(controller.state.phase==='stage-ready'){
      this.audio.setScene('shop');this.audio.preloadSceneMusic(controller.state.stageIndex%3===2?'boss':'table');
      const enter=await this.awaitStageEntry(lifecycle,data?.preparedBossOwner===controller);
      if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
      if(!enter)return;
      enteredStage=true;
    }
    this.run=controller.state;
    if(enteredStage&&carriedToolAtHand(this.run,carried))this.carriedTool=carried;
    if(!['await-input','pending-refill'].includes(this.run.phase)||!this.run.stage){this.scene.start('character-select');return;}
    // A cover pick belongs to this freshly saved deal only. Resuming starts with a clean draft.
    const pick=data?.openingPick;
    if(pick?.runId===this.run.runId&&this.run.mode==='tutorial'&&this.run.phase==='await-input'&&
       this.run.stage.index===0&&this.run.stage.playIndex===0&&this.run.handOrder.includes(pick.cardId)){
      this.selectedIds.add(pick.cardId);
      this.focusIndex=this.run.handOrder.indexOf(pick.cardId);
    }
    // Restoring an already-critical stage keeps the warning, without replaying its entrance highlight.
    this.lastPlayWarningTracker.seed(this.run);
    this.stage=getStage(this.run.stage.index,this.run.tourMode,this.run.difficulty,this.run)!;this.characterId=this.run.characterId;settings();this.audio.setScene(this.stage.index%3===2?'boss':'table');
    // The stage seal is baked while the table is set up, never during a score presentation.
    this.stageSeal=undefined;ensureSealTexture(this,this.stage.index%3===2?'finale':'clear');
    this.cameras.main.setBackgroundColor(AC.lacquer);
    this.handInput=new HandSelectionInput(this,{
      cancelCanvas:()=>this.view.cancelInteraction(),
      pointerCard:id=>{const index=this.hand.findIndex(card=>card.id===id);if(index>=0)this.focusIndex=index;},
      ready:()=>this.ready&&!this.refillHidden,selectionLimit:()=>this.selectionLimit,cards:()=>this.hand.map((card,i)=>({id:card.id,...this.view.layout.cards[i].hit,visible:this.view.layout.cards[i].visible})),selected:()=>this.selectedIds,
      update:update=>{this.sweepHint.observe(update);this.observeNoviceHandGesture(update);this.applyHandSelection(update);},detail:id=>this.inspectCard(id),hover:id=>{
        if(this.hoveredCardId===id)return;
        const previous=this.hoveredCardId;if(previous)this.hoverCard(previous,false);if(id)this.hoverCard(id,true);
      },
    });
    this.ownedInput=new OwnedJokerInput(this,{
      ready:()=>this.ownedReady,inspectable:()=>!this.playing&&!this.presentation&&this.run.phase==='await-input',
      cards:()=>{const l=this.view.layout;return this.run.jokers.map((j,i)=>{const slot=l.slots[i];return {...slot,width:l.pc?Math.min(l.jokers.width/5,l.jokers.x+l.jokers.width-slot.x):slot.width,id:j.instanceId};});},
      cancelCanvas:()=>{this.view.cancelInteraction();this.handInput?.cancel();},tap:id=>this.inspectJoker(id),
      lift:(id,x,y)=>this.liftOwned(id,x,y),move:(x,y)=>this.ownedDrag?.preview(x,y),
      drop:(id,x,y)=>this.dropOwned(id,x,y),cancel:()=>this.cancelOwned(),
    });
    // The native rail owns dragging; keep the table's existing mouse hover inspection.
    this.ownedInput.surface.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse'||event.buttons||!this.ready||this.presentation||this.run.phase!=='await-input'||this.ownedDrag)return;
      const r=this.game.canvas.getBoundingClientRect(),x=(event.clientX-r.left)*this.scale.width*this.scale.zoom/r.width,y=(event.clientY-r.top)*this.scale.height*this.scale.zoom/r.height;
      const layout=this.view.layout,index=layout.slots.findIndex((b,i)=>{const width=layout.pc?Math.min(layout.jokers.width/5,layout.jokers.x+layout.jokers.width-b.x):b.width;return i<this.run.jokers.length&&x>=b.x&&x<=b.x+width&&y>=b.y&&y<=b.y+b.height;}),id=this.run.jokers[index]?.instanceId;
      const slot=layout.slots[index];this.ownedInput!.surface.style.cursor=id&&this.ownedReady&&slot&&x<=slot.x+slot.width?'grab':'pointer';
      if(this.hoveredJokerId===id)return;if(this.hoveredJokerId)this.hoverJoker(this.hoveredJokerId,false);if(id)this.hoverJoker(id,true);
    });
    this.ownedInput.surface.addEventListener('pointerleave',()=>{if(this.hoveredJokerId&&!this.ownedDrag)this.hoverJoker(this.hoveredJokerId,false);});
    const ownedSurface=this.ownedInput.surface;
    ownedSurface.setAttribute('aria-hidden','false');ownedSurface.setAttribute('role','group');ownedSurface.tabIndex=0;
    ownedSurface.addEventListener('focus',()=>this.syncOwnedFocus());
    ownedSurface.addEventListener('keydown',event=>{
      if(!this.ownedReady||!this.run.jokers.length||!['ArrowLeft','ArrowRight','Enter',' '].includes(event.key))return;
      event.preventDefault();event.stopPropagation();
      this.ownedFocus=(this.ownedFocus+(event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0)+this.run.jokers.length)%this.run.jokers.length;
      this.syncOwnedFocus();
      if(event.key==='Enter'||event.key===' ')this.inspectJoker(this.run.jokers[this.ownedFocus].instanceId);
    });
    ownedSurface.addEventListener('blur',()=>{if(this.hoveredJokerId)this.hoverJoker(this.hoveredJokerId,false);});
    const inspectOpponent=()=>{
      if(this.run.stage?.boss?.definitionId!=='B05'){
        const run=this.run,notice=stageNotice(run);if(!run.stage?.boss||!notice){this.inspectRole();return;}
        const identity=stageIdentity(run.stage.index,run.stage.boss,run.tourMode,run.difficulty)!;
        const modal=this.dialog.open(identity.title,notice.details,[{label:'角色技能与物品',run:()=>this.inspectRole()}],{summaryBody:'目标 '+heatText(run.stage.targetHeat),effectBody:notice.description,collapseRules:true,rulesLabel:'完整限制与应对',closeLabel:'返回牌桌'});
        modal.classList.add('stage-identity-rules');const stop=trackBossRulesVisible(run,modal,()=>this.lifecycle===lifecycle&&this.scene.isActive()&&controller.state===run&&this.dialog.active(modal));this.events.once('shutdown',stop);return;
      }
      const seq=this.run.commandSeq,choices=opponentChoices(this.hand,r2ScoreContext(this.run,this.hand,[]).handRules,this.run.stage.previousHandType);
      showOpponentChoices(this.dialog,this.run,choices,choice=>{
        this.erxiangTargetId=null;this.assistIds=[];
        this.applyHandSelection({phase:'committed',pointerId:0,mode:'select',selectedIds:choice.ids,visitedIds:choice.ids,limitReached:false});
      },()=>this.inspectRole(),()=>this.ready&&this.run.phase==='await-input'&&this.run.commandSeq===seq);
    };
    this.menuActions={viewDeck:()=>this.inspectDeck(),viewRules:inspectOpponent};
    this.registry.set('runMenuActions',this.menuActions);
    window.addEventListener('keydown',this.keyboard);
    this.view.controllerBusy=()=>!this.ready||!!this.presentation||!!this.xinRefillSequence?.active;
    this.view.controllerState=()=>({selectedCount:this.selectedIds.size,selectedIds:this.selectedIds});
    this.view.controllerAction=(action,targetId)=>{
      if(this.presentation||this.xinRefillSequence?.active){if(action==='confirm'||action==='back'||action==='play')this.fastForward();return true;}
      if(!this.ready)return true;
      if((action==='left'||action==='right')&&targetId?.startsWith('card/')&&this.hand.length){
        const index=this.hand.findIndex(card=>card.id===targetId.slice(5));
        this.focusIndex=(Math.max(0,index)+(action==='left'?this.hand.length-1:1))%this.hand.length;
        this.showFocusedCard();return 'card/'+this.hand[this.focusIndex].id;
      }
      if(action==='back'){this.clearHandDraft();return true;}
      if((action==='previous'||action==='next')&&this.ready){
        const delta=action==='previous'?-1:1;
        if(targetId?.startsWith('card/')){void this.moveHandCard(targetId.slice(5),delta);return true;}
        if(targetId?.startsWith('joker/')&&this.ownedReady){
          const ids=this.run.jokers.map(j=>j.instanceId),index=ids.indexOf(targetId.slice(6)),to=index+delta;
          if(index>=0&&to>=0&&to<ids.length){const [id]=ids.splice(index,1);ids.splice(to,0,id);void this.command({type:'ReorderJokers',ids},this.run.commandSeq);}return true;
        }
      }
      return false;
    };
    this.game.canvas.setAttribute('data-hand-input','pointer');
    window.addEventListener('pointerdown',this.pointerFocus,true);document.addEventListener('focusin',this.focusFeedback);document.addEventListener('focusout',this.focusFeedback);window.addEventListener('blur',this.stopHandHint);document.addEventListener('visibilitychange',this.hintVisibility);
    if(this.run.stage.boss?.definitionId==='B05')this.statusMessage=opponentSavedStatus(this.run.lastTrace);
    this.render();
    if(pick&&this.selectedIds.has(pick.cardId))this.showFocusedCard();
    let guideChoiceKey='',guideChoice:ReturnType<typeof erxiangChoice>|undefined;
    let firstStage:{key:string;optionKey?:string;options:FirstStageOption[];target?:FirstStageOption;free?:boolean}|undefined;
    let opening:{run:RunState;deal?:OpeningDeal;plan?:OpeningPlan}|undefined;
    let showSingleHold=false;
    const tutorialPointer=window.matchMedia('(pointer: coarse)');
    let gestureDemo:NoviceGestureDemoHandle|undefined,demoKey='',dismissedKey='';
    const clearDemo=()=>{gestureDemo?.destroy();gestureDemo=undefined;demoKey='';};
    this.events.once('shutdown',clearDemo);
    const firstStageKey=()=>JSON.stringify([this.run.runId,this.run.stageIndex,this.run.stage?.playIndex,
      [...this.run.handOrder].sort(),this.chosenHeroDraft(),this.assistIds]);
    const unmountNoviceGuide=bindNoviceGuide(this,{
      kind:'game',
      presentationInputs:()=>[[...this.selectedIds].join('|'),this.erxiangTargetId,this.handInput?.active,this.aiCandidates.result,firstStage?.target?.id,
        this.handStart,this.cardViews,this.noviceHandLesson?.revision,this.ownedDrag,this.ownedDrag?.feedback.cue,this.ownedInput?.swipedBeforeLift,tutorialPointer.matches,window.innerWidth,window.innerHeight],
      onDetails:hint=>{if(hint.details)this.dialog.open('计分与规则',hint.details,[],{closeLabel:'返回练习'});},
      presentHint:hint=>{
        const selected=[...this.selectedIds];
        const layout=this.view.layout;
        // A selected preview and a phone lesson share a small vertical budget.
        // Keep score details in the unselected state and on desktop.
        if(selected.length&&this.run.stage?.index===0&&layout.mode==='portrait'&&layout.width<=520&&['discard','independent'].includes(hint.step))hint={...hint,details:undefined};
        const owner=runController(this),lesson=this.activeNoviceHandLesson();
        if(owner&&!selected.length&&this.ownedReady&&this.run.jokers.length){
          const owned=noviceOwnedLesson(this.run,owner.journal,hint);
          if(owned){
            const count=this.run.jokers.length,rail={count,reverse:ownedOrderReversed(this.run),finePointer:!tutorialPointer.matches,swipedBeforeLift:this.ownedInput?.swipedBeforeLift};
            if(this.ownedDrag){
              return {...hint,...this.ownedDrag.feedback,focus:undefined,recommendedCardIds:[]};
            }
            // Once the purchase has scored, its receipt and the next hero lesson take precedence.
            if(hint.step==='payoff'&&!owned.reordered&&count===1&&!owned.lifted&&!showSingleHold){
              return {...hint,focus:hint.recommendedCardIds?.length?undefined:'hand',choices:[{id:'owned-hold',label:'练习长按',cardIds:[]}]};
            }
            if(hint.step==='payoff'&&!owned.reordered&&(count>=2||!owned.lifted&&showSingleHold)){
              return {...noviceOwnedPractice(hint,rail),gestureCardIds:this.run.jokers.slice(0,2).map(j=>j.instanceId)};
            }
            if(owned.reordered&&owner.journal.at(-1)?.action.type==='ReorderJokers'){
              return noviceOwnedSaved(hint,{...rail,names:this.run.jokers.map(j=>this.jokerDefinition(j.definitionId).name)});
            }
          }
        }
        const visibleIds=this.hand.filter((_,index)=>layout.cards[index]?.visible).map(card=>card.id),visibleSet=new Set(visibleIds);
        const rowById=new Map(this.hand.map((card,index)=>[card.id,layout.cards[index]?.hit.y??-1]));
        // Keep swipe instructions stable until the gesture commits its selection.
        const beforeGesture=this.handInput?.active&&this.noviceHandStart?this.noviceHandStart:selected;
        const practice=(base:NoviceGuideHint,preferred:HandSort,ids:readonly string[]=[],eitherSort=false)=>{
          const stage=this.run.stage;
          if(!owner||!lesson||stage?.index!==0||beforeGesture.length||this.erxiangTargetId||this.assistIds.length)return base;
          const sorted=lesson.sortMode(owner.journal);
          if(sorted&&lesson.swept(owner.journal))return base;
          const mode=eitherSort&&sorted?sorted:preferred,targets=mode===preferred?ids:[];
          const needsSort=sorted!==mode;
          let path=needsSort?[]:noviceSwipePath(this.hand,layout.cards,mode,targets,stage.disabledIds);
          if(!needsSort&&path.length<2&&targets.some(id=>!visibleSet.has(id)))return {...base,cue:'翻页找手牌',body:'点亮起的箭头，找到想连选的牌。',focus:noviceHandPageFocus(this.hand,targets,visibleIds),recommendedCardIds:[]};
          if(!needsSort&&path.length<2&&eitherSort&&targets.length)path=noviceSwipePath(this.hand,layout.cards,mode,[],stage.disabledIds);
          return handControlHint(base,{mode,needsSort,path,coarse:tutorialPointer.matches});
        };
        if(hint.step==='pair'&&this.run.stage?.playIndex===0&&!this.erxiangTargetId&&!this.assistIds.length){
          if(opening?.run!==this.run)opening={run:this.run,deal:openingDeal(this.aiInput(),hint.recommendedCardIds??[])};
          const range=this.draftEstimate?.run===this.run?this.draftEstimate.estimate?.scoreRange:undefined;
          if(!beforeGesture.length)opening.plan=undefined;
          const comparison=opening.deal&&openingDealHint(hint,opening.deal,this.hand,beforeGesture,visibleIds,!this.handInput?.active&&range&&range.minimum===range.maximum?range.minimum:undefined,opening.plan);
          if(comparison){
            if(!comparison.choices&&selected.length>=2&&lesson&&owner&&lesson.swept(owner.journal))return {...comparison,body:comparison.body+' 从已选牌起滑可连撤。'};
            return owner&&lesson?.sortMode(owner.journal)?practice(comparison,'rank',hint.recommendedCardIds,true):comparison;
          }
        }
        if(hint.step==='discard'&&owner&&lesson&&this.run.stage?.index===0&&!this.run.stage.disabledIds.length){
          const plan=lesson.flushPlan(),flush=flushDiscardHint(hint,this.hand,beforeGesture,{plan,sorted:lesson.sortMode(owner.journal)==='suit',
            coarse:tutorialPointer.matches,visibleIds,rowById});
          if(flush)return flush;
        }
        if(hint.step==='independent'&&this.run.stage){
          const key=firstStageKey();
          if(firstStage?.key!==key)firstStage={key,options:[]};
          const input=this.aiInput(),result=this.aiCandidates.result;
          if(result?.status==='ready'&&result.key===aiHandKey(input)&&firstStage.optionKey!==result.key){
            const options=firstStageOptions(input,result);
            // A reorder can choose another equally scored example. Keep the
            // player's chosen instance IDs until the hand itself changes.
            if(firstStage.target){const index=options.findIndex(row=>row.id===firstStage!.target!.id);if(index>=0)options[index]=firstStage.target;else if(options.length)options[0]=firstStage.target;}
            firstStage.options=options;firstStage.optionKey=result.key;
          }
          const stage=this.run.stage,target=firstStage.target,narrow=layout.width<=360;
          const canDiscard=stage.discardsLeft>=r2DiscardCost(this.run)&&this.run.drawPile.length>0&&this.run.gold>=(stageNotice(this.run)?.discardGoldCost??0);
          const choices=firstStage.options.map(row=>({id:row.id,label:target?.id===row.id?row.label+' · 退出':row.label,cardIds:row.cardIds,selected:target?.id===row.id}));
          const cue=`累计 ${stage.heat}/${stage.targetHeat} · 剩${stage.handsLeft}次出牌`;
          // A committed exchange is evidence even if the player never sorted or opened a lesson option.
          const afterExchange=owner&&lesson&&stage.index===0&&stage.playIndex===1&&stage.discardsUsed>0&&
            [...owner.journal].reverse().find(c=>c.action.type==='PlayHand'||c.action.type==='DiscardHand')?.action.type==='DiscardHand';
          const refill=afterExchange?flushRefillHint(this.hand):undefined;
          if(refill&&owner&&lesson&&!firstStage.free&&!target&&!this.erxiangTargetId&&!stage.disabledIds.length&&lesson.flushPlan()!=='score'){
            const chase=canDiscard||refill.heartIds.length>=5?flushDiscardHint(hint,this.hand,beforeGesture,{sorted:lesson.sortMode(owner.journal)==='suit',coarse:tutorialPointer.matches,visibleIds,rowById,refilled:true}):undefined;
            if(chase)return {...chase,choices:beforeGesture.length?undefined:[{id:'flush-options',label:'看其他打法',cardIds:[]}]};
          }
          if(!choices.length){
            const waiting=noviceFreeActions({...hint,cue,body:refill?refill.body+(canDiscard?'可继续选牌。':'本场换牌已用完，可选牌出牌。'):'先选1–5张牌，也可等牌型示例。'},selected,{canDiscard,skillChosen:!!this.erxiangTargetId});
            return refill?waiting:practice(waiting,'suit',[],true);
          }
          const handRules=r2ScoreContext(this.run,this.hand,selected).handRules;
          if(!target){
            const short=stage.handsLeft===1&&!firstStage.options.some(option=>option.canClear);
            const suitFeedback=selected.length?noviceSameSuitFeedback(this.hand,selected,handRules):undefined;
            const free=noviceFreeActions({...hint,cue,body:'选1–5张牌，或选一个牌型参考。'},selected,{canDiscard,skillChosen:!!this.erxiangTargetId});
            // After a real sweep the player knows where the hand is. Leave the free choice unlit.
            if(!selected.length&&owner&&lesson?.swept(owner.journal))free.focus=undefined;
            const independent={...free,body:this.erxiangTargetId?free.body:short?(canDiscard?'暂无可过关的牌，可先弃牌或出牌。':'这手不足目标，请继续出牌。'):suitFeedback?`${suitFeedback}${narrow?'':canDiscard?'可出牌，也可换牌。':'可继续选牌或出牌。'}`:selected.length?free.body:refill?refill.body+(canDiscard?'可选下方牌型。':'换牌已用完，可按下方牌型出牌。'):'横滑选1–5张。长按手牌，可左移或右移。',choices};
            return refill?independent:practice(independent,'suit',[],true);
          }
          const extra=selected.filter(id=>!target.cardIds.includes(id)),remaining=target.cardIds.filter(id=>!this.selectedIds.has(id));
          if(extra.length){
            const shown=extra.filter(id=>visibleSet.has(id));
            return shown.length?{...hint,cue,body:'可以照常出牌。想跟示例就点亮牌取消，想自选就退出示例。',recommendedCardIds:shown,choices}:
              {...hint,cue,body:'可以照常出牌。跟示例可翻页取消多选的牌，退出示例会保留选牌。',recommendedCardIds:[],focus:noviceHandPageFocus(this.hand,extra,visibleIds),choices};
          }
          const definition=noviceHandDefinition(target.id,handRules);
          if(!remaining.length){const action=canDiscard?'点「出牌」，或点「弃牌」换牌。':'点「出牌」。';return {...hint,cue,body:stage.handsLeft===1&&!target.canClear?(canDiscard?'这手不足目标，可弃牌或出牌。':'这手不足目标，请继续出牌。'):narrow?(canDiscard?'牌选好了，可出牌或换牌。':'牌选好了，可出牌。'):target.id==='flush'||target.id==='high-card'?`${definition}${action}`:`牌选好了，${action}`,recommendedCardIds:[],focus:canDiscard?'play-or-discard':'play',choices};}
          const shown=remaining.filter(id=>visibleSet.has(id));
          if(!shown.length)return {...hint,cue,body:'翻页找到剩余的牌，再继续选牌。',recommendedCardIds:[],focus:noviceHandPageFocus(this.hand,remaining,visibleIds),choices};
          const split=shown.length<remaining.length;
          return {...hint,cue,body:split?'先选当前页亮牌，其余可翻页查看。':narrow&&selected.length?`再选${remaining.length}张亮牌。`:target.id==='flush'?`${definition}${selected.length?`再选${remaining.length}张亮牌。`:'点亮牌。'}`:selected.length?`再选亮起的${remaining.length}张牌。`:(definition?definition+'点亮牌。':'选亮起的牌。'),recommendedCardIds:shown,choices};
        }
        firstStage=undefined;
        if(hint.step==='skill'){
          const key=JSON.stringify([this.run.runId,this.run.commandSeq,selected,this.erxiangTargetId]);
          if(key!==guideChoiceKey){guideChoiceKey=key;guideChoice=erxiangChoice(this.run,this.selectionPreview(),this.erxiangTargetId);}
        }
        const choice=hint.step==='skill'?guideChoice:undefined;
        return liveNoviceGuide(hint,selected,{available:!!choice?.candidates.length,chosen:!!choice?.selected||!!this.erxiangTargetId,
          enabled:!!choice?.enabled&&!choice?.used&&this.run.phase==='await-input',canDiscard:!!this.run.stage&&this.run.stage.discardsLeft>=r2DiscardCost(this.run)&&this.run.drawPile.length>0&&this.run.gold>=(stageNotice(this.run)?.discardGoldCost??0),discardCost:r2DiscardCost(this.run),discardGoldCost:stageNotice(this.run)?.discardGoldCost??0});
      },
      onChoice:id=>{
        if(id==='owned-hold'){showSingleHold=true;unmountNoviceGuide.refresh();return;}
        if(opening?.run===this.run&&(id==='keep-pair'||id==='build-two-pair')){
          opening.plan=opening.plan===id?undefined:id;
          unmountNoviceGuide.refresh();
          return;
        }
        const owner=runController(this),lesson=this.activeNoviceHandLesson();
        if(owner&&lesson&&noviceGuide(this.run,owner.journal)?.step==='discard'){
          if(id==='flush-draw'||id==='flush-score'){lesson.chooseFlushPlan(id==='flush-draw'?'draw':'score');unmountNoviceGuide.refresh();return;}
        }
        if(firstStage?.key!==firstStageKey())return;
        if(id==='flush-options'){firstStage.free=true;unmountNoviceGuide.refresh();return;}
        const choice=firstStage.options.find(row=>row.id===id);if(!choice)return;
        firstStage.target=firstStage.target?.id===id?undefined:choice;unmountNoviceGuide.refresh();
      },
      onPresented:hint=>{
        if(this.noviceKeeps?.join('|')!==hint?.keepCardIds?.join('|')){
          this.noviceKeeps=hint?.keepCardIds;
          if(this.resultText?.active&&this.ready&&!this.playing&&!this.presentation)this.refreshSelection();
        }
        const sortLabel=this.suitButton?.getData('label') as Phaser.GameObjects.Text|undefined;
        if(sortLabel?.active){
          const guided=hint?.focus==='sort-suit',text=guided?'点花色':'花色';
          if(sortLabel.text!==text)sortLabel.setText(text).setFontSize(guided&&this.view.layout.buttons.suit.width<=48?12:14);
        }
        const mode=hint?.gesture;
        if(!mode){
          clearDemo();
          if(!this.handInput?.active&&!this.ownedDrag)dismissedKey='';
          return;
        }
        const ids=hint.gestureCardIds??[],key=JSON.stringify([this.run.runId,mode,hint.cue,ids]);
        if(ids.length<(mode==='hold'?1:2)){clearDemo();return;}
        if(gestureDemo&&demoKey!==key)clearDemo();
        if(gestureDemo||dismissedKey===key||this.handInput?.active||this.ownedDrag)return;
        demoKey=key;
        gestureDemo=mountNoviceGestureDemo({
          mode,
          points:()=>{
            const layout=this.view.layout,canvas=this.game.canvas.getBoundingClientRect();
            if(mode!=='sweep'){
              if(!this.ownedReady||this.ownedDrag||ids.some((id,i)=>this.run.jokers[i]?.instanceId!==id||!layout.slots[i]))return;
              return layout.slots.slice(0,ids.length).map(slot=>{
                const b=noviceGuideCanvasBox(slot,canvas,layout);
                return {x:b.x+b.width/2,y:b.y+b.height*.36};
              });
            }
            if(ids.some(id=>!this.hand.some(card=>card.id===id)))return;
            const points=ids.map(id=>{
              const index=this.hand.findIndex(card=>card.id===id),seat=layout.cards[index],card=this.cardViews[index];
              if(!seat?.visible||!card?.container.active||!card.container.visible)return undefined;
              // During the sorting slide the painted card and its input column differ.
              // Wait until they meet before showing a gesture the player can copy.
              if(Math.abs(card.container.x-(seat.visual.x+seat.visual.width/2))>1)return undefined;
              const width=Number(card.container.getData('width')),height=Number(card.container.getData('height'));
              const matrix=card.container.getWorldTransformMatrix(),top=matrix.transformPoint(-width/2,-height/2),bottom=matrix.transformPoint(width/2,height/2);
              const box=noviceGuideCanvasBox({x:top.x,y:top.y,width:Math.min(bottom.x-top.x,seat.hit.width),height:bottom.y-top.y},canvas,layout);
              return {x:box.x+box.width/2,y:box.y+box.height*.55};
            });
            return points.every((point):point is {x:number;y:number}=>!!point)?points:undefined;
          },
          reducedMotion:()=>gameSession().reducedMotion,
          sweepThresholdPx:()=>10*this.game.canvas.getBoundingClientRect().width/(this.scale.width*this.scale.zoom),
          onDismiss:()=>{gestureDemo=undefined;demoKey='';dismissedKey=key;},
        });
      },
      getGeometry:hint=>{
        const l=this.view.layout,canvas=this.game.canvas.getBoundingClientRect();
        const map=(box:import('./layout').Box)=>noviceGuideCanvasBox(box,canvas,l);
        const hero=heroActionShortcut(l.tableActions.discard,l.heroAction);
        const visibleSeats=l.cards.filter(card=>card.visible).map(card=>card.hit);
        const handFocus=visibleSeats.length?{x:Math.min(...visibleSeats.map(b=>b.x)),y:Math.min(...visibleSeats.map(b=>b.y)),width:Math.max(...visibleSeats.map(b=>b.x+b.width))-Math.min(...visibleSeats.map(b=>b.x)),height:Math.max(...visibleSeats.map(b=>b.y+b.height))-Math.min(...visibleSeats.map(b=>b.y))}:undefined;
        const focus=hint.focus==='play'?l.tableActions.play:hint.focus==='discard'?hero.discard:hint.focus==='hand'?handFocus:hint.focus==='hero'?hero.shortcut:hint.focus==='sort-rank'?l.buttons.rank:hint.focus==='sort-suit'?l.buttons.suit:hint.focus==='hand-previous'?l.handNavigation.previous:hint.focus==='hand-next'?l.handNavigation.next:undefined;
        const cardBox=(id:string)=>{
          const index=this.hand.findIndex(card=>card.id===id),seat=l.cards[index],card=this.cardViews[index];
          if(!seat?.visible||!card?.container.active||!card.container.visible||card.dealing)return [];
          const width=Number(card.container.getData('width')),height=Number(card.container.getData('height'));
          const matrix=card.container.getWorldTransformMatrix(),topLeft=matrix.transformPoint(-width/2,-height/2),bottomRight=matrix.transformPoint(width/2,height/2);
          // Follow the painted card, but only ring its exposed phone hit column.
          return [map({x:topLeft.x,y:topLeft.y,width:Math.min(bottomRight.x-topLeft.x,seat.hit.width),height:bottomRight.y-topLeft.y})];
        };
        // An empty played workplane can host the guide, but an actual selected
        // preview card (or its caption/control) must remain readable and usable.
        const preview=this.previewCards,previewViews=preview?.active&&preview.visible?preview.getData('cardViews') as Map<string,CardView>|undefined:undefined;
        const previewBoxes=previewViews?[...previewViews.values()].flatMap(view=>{
          const card=view.container;if(!card.active||!card.visible||card.alpha<=.01)return [];
          const width=Number(card.getData('width')),height=Number(card.getData('height'));
          const matrix=card.getWorldTransformMatrix(),topLeft=matrix.transformPoint(-width/2,-height/2),bottomRight=matrix.transformPoint(width/2,height/2);
          return [map({x:topLeft.x-2,y:topLeft.y-2,width:bottomRight.x-topLeft.x+4,height:bottomRight.y-topLeft.y+4})];
        }):[];
        const previewControls=preview?.active&&preview.visible?preview.list.flatMap(object=>{
          if(!object.active||!('visible' in object)||!object.visible||!object.input?.enabled||!('getBounds' in object))return [];
          const box=(object as Phaser.GameObjects.Rectangle).getBounds();return [map(box)];
        }):[];
        const playedCaption=this.view.root.getByName('table/played-label') as Phaser.GameObjects.Text|undefined;
        const caption=playedCaption?.active&&playedCaption.visible&&playedCaption.text?[map(playedCaption.getBounds())]:[];
        const cards=hint.recommendedCardIds??[];
        const joker=hint.step==='payoff'&&!focus&&!cards.length&&hint.fact?.purchaseInstanceId?this.jokerViews.get(hint.fact.purchaseInstanceId):undefined;
        const jokerFrame=joker?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;
        const ownedPractice=hint.gesture==='hold'||hint.gesture==='hold-drag';
        const ownedHighlight=ownedPractice?l.slots.slice(0,hint.gestureCardIds?.length).map(map):
          joker?.active&&joker.visible&&jokerFrame?.active?[map(jokerFrame.getBounds())]:[];
        const highlightedCards=hint.step==='pair'||hint.step==='discard'||hint.step==='independent'?cards:focus?[]:cards;
        const highlights=[...(hint.focus==='play-or-discard'?[map(hero.discard),map(l.tableActions.play)]:focus?[map(focus)]:ownedHighlight),...highlightedCards.flatMap(cardBox)];
        // The hint must not intercept the optional skill or utility buttons:
        // tapping through to the skip control would unexpectedly leave the run.
        // PC labels and their detail hit targets sit beside the card frame, so
        // protect the occupied column rather than only the painted card.
        const owned=this.run.jokers.map((_,index)=>{
          const slot=l.slots[index];if(!slot||!l.pc)return slot;
          return {...slot,width:Math.min(l.jokers.width/5,l.jokers.x+l.jokers.width-slot.x)};
        });
        const empty=l.slots[owned.length];
        const rack=empty&&{x:empty.x,y:l.jokers.y,width:l.jokers.x+l.jokers.width-empty.x,height:l.jokers.height};
        // The idle presentation area can hold the full lesson; hand and action
        // targets stay protected. Reserving this empty region forced scrolling.
        const controls=[l.hud,l.scoreBoard,l.hand,l.actions,...Object.values(l.buttons),l.heroAction,l.inventoryEntry,l.helpEntry,...owned];
        const keptCards=hint.keepCardIds?.filter(id=>!this.selectedIds.has(id)).flatMap(cardBox);
        return {highlights,keptCards,anchor:rack&&rack.width>=168&&(l.pc||l.mode==='portrait')?map(rack):undefined,
          avoid:[...controls.filter((box):box is import('./layout').Box=>!!box).map(map),...previewBoxes,...previewControls,...caption]};
      },
      visible:()=>!this.presentation&&!this.playing&&!document.querySelector('dialog[open]'),
      onReplay:()=>requestTutorialReplay(),
      onSkip:()=>skipTutorialToNormal(this.game),
      onComplete:()=>skipTutorialToNormal(this.game,'complete'),
    });
    this.events.once('shutdown',unmountNoviceGuide);
    this.lastHintGate='';
    this.gentleHintBanner=new RunHintBanner({
      onDismiss:hint=>{gentleHintsStore.dismiss(hint.scopeKey,{acknowledgeOrder:hint.acknowledgeOrder});this.syncGentleHint();},
      onDisableAll:()=>{gentleHintsStore.setEnabled(false);this.syncGentleHint();},
      reducedMotion:()=>this.reducedMotion,
    });
    const unsubscribeHints=gentleHintsStore.subscribe(()=>this.syncGentleHint());
    const syncGentleGate=()=>{
      const gate=`${isBlockingOverlayVisible()}|${this.controlsLive}|${this.ready}|${this.playing}|${!!this.presentation}|${!!this.ownedDrag}|${!!this.xinRefillSequence?.active}|${!!this.toolHand}|${!!this.lastPlayCue?.active}|${!!this.bossRuleCue?.active}|${this.selectedIds.size>0}|${this.run?.commandSeq??0}|${window.innerWidth}x${window.innerHeight}`;
      if(gate!==this.lastHintGate){this.lastHintGate=gate;this.syncGentleHint();}
    };
    this.events.on('postupdate',syncGentleGate);
    this.events.once('shutdown',()=>{this.events.off('postupdate',syncGentleGate);unsubscribeHints();this.gentleHintBanner?.dispose();this.gentleHintBanner=undefined;});
    this.syncGentleHint();
    const unsubscribeInventory=gameSession().subscribe(()=>{this.updateInventoryControl();if(this.controlsLive)this.updateHeroControl();});
    this.events.once('shutdown',unsubscribeInventory);
    if(enteredStage)this.revealDrawnCards([]);
    const notice=stageNotice(this.run);
    const guideOwner=runController(this);
    const coachedBoss=this.run.mode==='tutorial'&&this.run.stage.boss?.definitionId==='B01'&&guideOwner&&!guideOwner.guidedOpeningSuppressed&&noviceGuide(this.run,guideOwner.journal)?.step==='skill-practice';
    const introduceBoss=!!this.run.stage.boss&&!coachedBoss&&!bossRulesSeen(this.run)&&!document.querySelector('dialog[open]');
    if(introduceBoss&&this.run.stage.boss?.definitionId==='B05')inspectOpponent();
    else if((introduceBoss||enteredStage&&!this.run.stage.boss)&&notice?.warning){
      const identity=stageIdentity(this.run.stage.index,this.run.stage.boss,this.run.tourMode,this.run.difficulty)!;
      const dialog=this.dialog.open(identity.title,notice.details,[{label:'开始出牌',primary:true,run:()=>this.dialog.close()}],{summaryBody:identity.stageName+' · 目标 '+heatText(this.run.stage.targetHeat),effectBody:notice.description,collapseRules:true,rulesLabel:'完整限制与应对'});
      dialog.classList.add('stage-identity-entry');
      dialog.dataset.stageKind=identity.isBoss?'boss':'normal';
    }
    if(introduceBoss&&this.dialog.current){const modal=this.dialog.current,stop=trackBossRulesVisible(this.run,modal,()=>this.lifecycle===lifecycle&&this.scene.isActive()&&controller.state===this.run&&this.dialog.active(modal));this.events.once('shutdown',stop);}
    if(enteredStage&&this.run.stage.boss){
      const stageIndex=this.run.stage.index,announce=()=>{if(this.lifecycle===lifecycle&&this.scene.isActive()&&this.run.stage?.index===stageIndex&&this.run.phase==='await-input'&&!this.playing&&!this.presentation&&!document.querySelector('dialog[open]'))this.presentBossRuleCue();};
      const modal=this.dialog.current;if(modal)modal.addEventListener('close',()=>queueMicrotask(announce),{once:true});else announce();
    }
    if(enteredStage){const stageIndex=this.run.stage.index,runId=this.run.runId,profile=qiyuHeroProfile(this.run.characterId),subtitle=this.run.stage.boss?profile.confirmLine:profile.allusion;let scheduled=false;const continueCaption=(delay:number)=>{if(scheduled)return;scheduled=true;scheduleStageEntryCaption(this,this.view,profile.name+' · '+profile.title+'\n'+subtitle,()=>this.lifecycle===lifecycle&&this.scene.isActive()&&this.view.root.active&&this.run.runId===runId&&this.run.stage?.index===stageIndex&&this.run.phase==='await-input'&&!this.playing&&!this.presentation&&!this.bossRuleCue?.active&&!this.lastPlayCue?.active,delay);};const stopBurst=mountHeroEntranceBurst(this.dialog.current??document.body,this.run.characterId,{context:this.run.stage.boss?'boss':'stage',stageIndex,reducedMotion:this.reducedMotion,onShown:()=>continueCaption(1250)});if(this.stageEntranceShown)continueCaption(0);this.events.once('shutdown',stopBurst);}
  }

  /** Closing the directory keeps this stage-ready run mounted until the player reopens it. */
  private awaitStageEntry(lifecycle:number,enterPreparedBoss=false):Promise<boolean> {
    const controller=runController(this)!;
    this.waitingForStage=true;this.cameras.main.setBackgroundColor(AC.lacquer);
    return new Promise(resolve=>{
      let opening=false;
      const finish=(entered:boolean)=>{this.events.off('shutdown',cancel);this.events.off('create',autoEnter);this.waitingForStage=false;this.reopenStageDirectory=undefined;this.enterPreparedStage=undefined;this.openStagePrograms=undefined;resolve(entered);};
      const cancel=()=>finish(false);
      this.events.once('shutdown',cancel);
      const open=(directory:boolean)=>{
        if(opening||lifecycle!==this.lifecycle||runController(this)!==controller)return;
        opening=true;this.stageEntranceShown=false;
        void (async()=>{
          let stopDirectoryEntrance:(()=>void)|undefined;
          try {
            const skipDirectory=!directory&&(needsGuidedPractice(controller)||bossRulesSeen(controller.state));
            const directoryPromise=skipDirectory?Promise.resolve(true):presentOpponentEntrance(this.dialog,controller.state,this,()=>this.openStagePrograms?.());
            if(!skipDirectory&&this.dialog.current?.classList.contains('blind-select-dialog')){
              stopDirectoryEntrance=enhanceBlindSelectEntrance(this.dialog.current,controller.state.characterId,controller.state.stageIndex,this.reducedMotion,()=>{this.stageEntranceShown=true;});
              this.events.once('shutdown',()=>stopDirectoryEntrance?.());
            }
            const enter=await directoryPromise;
            stopDirectoryEntrance?.();stopDirectoryEntrance=undefined;
            if(lifecycle!==this.lifecycle||!this.scene.isActive()||runController(this)!==controller)return;
            if(controller.state.phase!=='stage-ready'){finish(false);return;}
            if(!enter)return;
            const result=await dispatchRun(this,{type:'EnterStage'},controller.state.commandSeq);
            if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
            if(result.ok){this.view.clear();finish(true);return;}
            this.statusMessage='入场未完成，请重试；如存档暂停，请在菜单重试保存。';
          }catch {this.statusMessage='入场未完成，请重试。';}
          finally {stopDirectoryEntrance?.();opening=false;if(this.waitingForStage&&lifecycle===this.lifecycle&&this.scene.isActive())this.renderStageReady();}
        })();
      };
      this.reopenStageDirectory=()=>{if(!opening&&this.waitingForStage&&lifecycle===this.lifecycle&&runController(this)===controller){this.audio.preloadSceneMusic(controller.state.stageIndex%3===2?'boss':'table');open(true);}};this.enterPreparedStage=()=>open(false);
      this.openStagePrograms=()=>{
        if(opening||!this.ready||lifecycle!==this.lifecycle||runController(this)!==controller||controller.state.phase!=='stage-ready')return;
        const run=controller.state;this.run=run;
        const valid=()=>this.waitingForStage&&lifecycle===this.lifecycle&&runController(this)===controller&&controller.state===run&&run.phase==='stage-ready';
        showPrograms(this.dialog,run,this.ready,async(action,seq)=>{
          if(opening||!valid()||!this.ready)return false;opening=true;
          try{const result=await dispatchRun(this,action,seq);if(lifecycle!==this.lifecycle||runController(this)!==controller)return false;this.run=controller.state;this.statusMessage=result.ok?programStatus(this.run):'节目单尚未完成，请返回查看；保存暂停可在菜单重试。';return result.ok;}
          finally{opening=false;if(this.waitingForStage&&lifecycle===this.lifecycle&&this.scene.isActive())this.renderStageReady();}
        },{valid,directory:()=>this.reopenStageDirectory?.()});
      };
      const autoEnter=()=>this.enterPreparedStage?.();
      this.renderStageReady();
      if(needsGuidedPractice(controller)){if(this.scene.isActive())autoEnter();else this.events.once('create',autoEnter);}
      else if(bossRulesSeen(controller.state)){if(enterPreparedBoss){if(this.scene.isActive())autoEnter();else this.events.once('create',autoEnter);}}
      else this.reopenStageDirectory();
    });
  }
  private renderStageReady():void {
    this.run=runController(this)?.state??this.run;
    const v=this.view,l=v.layout,w=Math.min(560,l.width-32),x=(l.width-w)/2,y=Math.max(32,(l.height-310)/2),known=bossRulesSeen(this.run);
    const controller=runController(this);
    if(controller&&needsGuidedPractice(controller)){
      v.clear();v.paperBackground();v.displayText(x,y,'继续练习',24,AC.ivory,w).setName('stage-ready/title');
      v.text(x,y+48,'下一手准备好了。',16,AC.mist,w);
      v.button({x,y:y+100,width:w,height:52},'继续练习','action/start-stage',()=>this.enterPreparedStage?.(),this.ready,true);
      if(this.statusMessage)v.text(x,y+170,this.statusMessage,14,AC.cinnabarSoft,w);
      return;
    }
    v.clear();v.paperBackground();v.displayText(x,y,getCharacter(this.run.characterId).name+' · 本章待开战',24,AC.ivory,w).setName('stage-ready/title');
    v.text(x,y+48,known?'本场规则已看过，准备好即可入场。':'本局进度已保留，可先选节目单，再查看对手入场。',16,AC.mist,w);
    v.button({x,y:y+100,width:w,height:48},programEntryLabel(this.run),'action/stage-program',()=>this.openStagePrograms?.(),this.ready);
    v.button({x,y:y+160,width:w,height:52},known?'进入牌桌':'打开本章节目录',known?'action/start-stage':'action/stage-directory',()=>known?this.enterPreparedStage?.():this.reopenStageDirectory?.(),this.ready,true);
    if(known)v.button({x,y:y+222,width:w,height:44},'查看本章对手与规则','action/stage-directory',()=>this.reopenStageDirectory?.(),this.ready);
    if(this.statusMessage)v.text(x,y+(known?274:224),this.statusMessage,14,AC.cinnabarSoft,w);
  }

  private readonly keyboard=(event:KeyboardEvent)=>{
    if(!this.scene.isActive())return;
    if(this.presentation&&!event.repeat&&(event.key===' '||event.key==='Escape')&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('button,input,textarea,select,summary')){
      event.preventDefault();this.fastForward();return;
    }
    if(event.key==='Escape'&&this.xinRefillSequence?.active){event.preventDefault();this.fastForward();return;}
    if(event.key==='Tab'){this.keyboardFocus=true;this.game.canvas.setAttribute('data-hand-input','keyboard');this.hoveredCardId=undefined;this.stopHandHint();this.focusFeedback();return;}
    if(this.handInput?.active){if(event.key==='Escape'){event.preventDefault();this.handInput.cancel('escape');}return;}
    if(this.playing||document.querySelector('dialog[open]')||!this.scene.isActive()||document.activeElement?.matches('input,select,textarea,button'))return;
    if(event.repeat&&[' ','Enter','Escape'].includes(event.key)){event.preventDefault();return;}
    if(event.key==='Escape'&&this.clearHandDraft()){event.preventDefault();return;}
    if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){
      if(this.ready&&this.selectedIds.size&&!event.repeat){event.preventDefault();void this.playSelected();}
      return;
    }
    if(['ArrowRight','ArrowLeft',' ','Enter'].includes(event.key)){this.keyboardFocus=true;this.game.canvas.setAttribute('data-hand-input','keyboard');this.hoveredCardId=undefined;this.stopHandHint();this.game.canvas.focus({preventScroll:true});this.focusFeedback();}
    if((event.key==='ArrowRight'||event.key==='ArrowLeft')&&this.hand.length){event.preventDefault();this.focusIndex=(this.focusIndex+(event.key==='ArrowRight'?1:this.hand.length-1))%this.hand.length;this.showFocusedCard();this.refreshSelection();}
    else if(event.key===' '&&this.hand[this.focusIndex]){event.preventDefault();this.toggleCard(this.hand[this.focusIndex].id);}
    else if(event.key==='Enter'&&this.hand[this.focusIndex]){event.preventDefault();this.inspectCard(this.hand[this.focusIndex].id);}
  };
  private readonly pointerFocus=()=>{if(this.xinRefillSequence?.active)this.fastForward();this.keyboardFocus=false;this.game.canvas.setAttribute('data-hand-input','pointer');this.hoveredCardId=undefined;this.stopHandHint();this.focusFeedback();};
  private readonly focusFeedback=()=>{this.cardViews.forEach((view,i)=>this.paintHandFeedback(view,i));};
  private paintHandFeedback(view:CardView,index:number):void {
    if(!view.container.active)return;
    paintCardFeedback(view,{selected:this.selectedIds.has(view.card.id),scoring:!!view.container.getData('activeScoring'),hovered:this.hoveredCardId===view.card.id,focused:this.keyboardFocus&&document.activeElement===this.game.canvas&&index===this.focusIndex});
  }
  private get ready():boolean {const session=gameSession();return !this.playing&&runController(this)?.status==='idle'&&session.lease.writable&&!session.pendingRun&&!session.working;}
  private get ownedReady():boolean {return this.ready&&!this.presentation&&this.run.phase==='await-input'&&!this.pendingRefill&&!this.pendingTouye;}
  private get inventoryInspectable():boolean {
    const session=gameSession(),status=runController(this)?.status;
    return !this.playing&&!this.presentation&&['idle','paused','readonly'].includes(status??'')&&!session.pendingRun&&!session.working&&this.run.phase==='await-input'&&!this.pendingRefill&&!this.pendingTouye;
  }
  private updateInventoryControl():void {
    if(this.controlsLive&&this.inventoryButton?.active)this.view.setEnabled(this.inventoryButton,this.inventoryInspectable);
  }
  private inspectInventory(initialInstanceId?:string):void {
    if(!this.inventoryInspectable)return;
    showConsumables(this.dialog,this.run,this.ready,(action,seq)=>this.inventoryInspectable&&this.ready&&seq===this.run.commandSeq?this.command(action,seq):Promise.resolve(false),initialInstanceId);
  }
  get isPresenting():boolean {return !!this.presentation;}
  private render():void {
    this.stopHandHint();
    this.dialog.refreshArtLoad();
    this.handInput?.cancel();this.ownedInput?.setBounds(undefined);
    requestJokerArt(this,this.run.jokers.map(j=>j.definitionId),()=>{this.dialog.refreshArtLoad();if(!this.presentation&&!this.playing)this.render();});
    this.stage={...this.stage,targetHeat:this.run.stage!.targetHeat};
    this.controlsLive=false;this.stopScoreFire();
    this.heroPortraitMotion?.destroy();this.heroPortraitMotion=undefined;this.heroPortrait=undefined;this.giftDelivery?.destroy();this.giftDelivery=undefined;
    const keyboardFocus=this.pcKeyboardActions?.focusedId();this.pcKeyboardActions?.destroy();this.pcKeyboardActions=undefined;
    const v=this.view,l=v.layout;this.hoveredCardId=undefined;this.hoveredJokerId=undefined;this.jokerHoverPreview=undefined;v.clear();this.settlementChrome.clear();this.handNavigationButtons=[];v.paperBackground(!!l.pc);if(l.mode==='portrait')warmPcHeroImage(this,this.characterId);drawStageTableArt(this,v,this.characterId,undefined,false,this.stage?.index%3===2);
    if(l.pc){
      v.displayText(l.pc.build.x+16,l.pc.build.y,'唐宋牌 · '+this.run.jokers.length+'/'+r2JokerCapacity(this.run),18,AC.goldBright).setName('pc/section-build');
    }
    this.settledCards.clear();this.previewCards=undefined;
    this.playAuraPulse?.remove();this.playAuraPulse=undefined;this.playAura=undefined;
    if(this.progressBar)this.tweens.killTweensOf(this.progressBar);this.progressTarget=Number.NaN;
    const h=l.hud,c=getCharacter(this.characterId),portrait=l.mode==='portrait',short=l.mode==='landscape',heroRoom=portrait?Math.min(108,Math.max(74,h.width-252)):108,sidebar=l.pc?.heroRows??heroSidebarRows(h);
    this.game.canvas.setAttribute('aria-label',GAME_NAME+' · '+c.name+'牌桌；方向键聚焦手牌，空格选牌，Enter看详情，Esc撤选，Ctrl或⌘加Enter出牌。');
    if(!portrait&&!l.pc)v.add(this.add.graphics().lineStyle(1,A.gold,.32).lineBetween(h.x+h.width+8,h.y,h.x+h.width+8,h.y+h.height));

    const avatarSize=portrait?30:44,avatarY=h.y+(portrait?6:short?34:42);
    this.roleAvatar=v.add(this.add.container(h.x+12+avatarSize/2,avatarY+avatarSize/2)).setData('baseY',avatarY+avatarSize/2);
    const avatarArt=this.add.container(0,0);this.roleAvatar.add(avatarArt);addAvatar(this,avatarArt,c,0,0,avatarSize);
    if(!this.textures.exists(avatarKey(c.id)))whenTextureReady(this,avatarArt,avatarKey(c.id),()=>{avatarArt.removeAll(true);addAvatar(this,avatarArt,c,0,0,avatarSize);});
    {const hit=v.add(this.add.rectangle(h.x+12+avatarSize/2,avatarY+avatarSize/2,Math.max(44,avatarSize+8),Math.max(44,avatarSize+8),0,0));v.target(hit,usesErxiangHandoff(this.run)?'hero/erxiang-handoff':usesTouyeWager(this.run)?'hero/touye-wager':usesLaohuanRefill(this.run)?'hero/laohuan-trick':usesXiemuBurn(this.run)?'hero/xiemu-burn':usesAzaoCharge(this.run)?'hero/azao-charge':'hero/details',{tap:()=>this.inspectHeroExplanation(),detail:()=>this.inspectHeroExplanation()});}
    this.roleFrame=this.add.rectangle(0,0,avatarSize+4,avatarSize+4,A.gold).setFillStyle(A.gold,0).setStrokeStyle(1,A.gold,.72);this.roleAvatar.add(this.roleFrame);
    const identity=stageIdentity(this.stage.index,this.run.stage!.boss,this.run.tourMode,this.run.difficulty)!;
    if(!portrait)v.displayText(h.x+12,h.y+8,this.run.tourMode==='endless'?'无尽对局':GAME_NAME.split('').join(' '),short?20:28,AC.goldBright);
    if(!portrait)v.displayText(h.x+(portrait?64:76),avatarY,(portrait&&this.run.tourMode==='endless'?'无尽 · ':'')+c.name,portrait?18:short?20:22,AC.ivory,portrait?h.width-160:h.width-88).setName('hero/display-name');
    this.roleText=v.text(l.mode==='desktop'?sidebar.status.x:h.x+(portrait?64:76),l.mode==='desktop'?sidebar.status.y:avatarY+(portrait?23:28),this.roleCaption(),14,AC.mist,l.mode==='desktop'?sidebar.status.width:portrait?h.width-160:h.width-88).setName('hero/status-caption');
    const skillEntry=v.rect({x:this.roleText.x,y:this.roleText.y,width:portrait?heroRoom:l.mode==='desktop'?sidebar.status.width:h.width-88,height:l.mode==='desktop'?sidebar.status.height:20}).setFillStyle(0,0).setStrokeStyle();v.target(skillEntry,'hero/skill-entry',{tap:()=>this.inspectHeroExplanation(),detail:()=>this.inspectHeroExplanation()});
    if(!portrait&&!l.shortLandscape)v.text(h.x+12,l.mode==='desktop'?sidebar.stage.y:h.y+96,identity.isBoss?identity.title:identity.stageName,14,identity.isBoss?AC.cinnabarSoft:AC.mist,h.width-24).setName('stage-identity/current');
    this.heatText=v.text(h.x+12,portrait?h.y+27:l.shortLandscape?h.y+94:short?h.y+108:sidebar.heat.y,'',portrait?20:short?28:l.pc?36:24,AC.ivory,h.width-24).setFontStyle('bold');
    const goldY=portrait?h.y+31:l.shortLandscape?h.y+11:l.mode==='desktop'?sidebar.gold.y:h.y+180;
    this.goldText=l.shortLandscape?v.text(h.x+h.width-12,goldY,'',14,AC.goldBright).setOrigin(1,0):v.text(h.x+12,goldY,'',14,AC.goldBright,h.width-24);
    if(!portrait)v.text(h.x+12,l.mode==='desktop'?sidebar.target.y:h.y+(l.shortLandscape?130:146),'目标分数 '+heatText(this.stage.targetHeat),l.pc?22:14,AC.gold,h.width-24).setName('hud/target');
    const progressY=portrait?h.y+h.height-5:toolInventoryProgressY(l,l.mode==='desktop'?sidebar.progress.y:h.y+(l.shortLandscape?152:168));
    const progressHeight=portrait?3:5;
    v.rect({x:h.x+12,y:progressY,width:h.width-24,height:progressHeight},0x223e44).setStrokeStyle().setName('hud/goal-track');
    this.progressBar=v.rect({x:h.x+12,y:progressY,width:1,height:progressHeight},0x5ec2ae).setOrigin(0,.5).setPosition(h.x+12,progressY+progressHeight/2).setStrokeStyle().setName('hud/goal-fill');
    if(portrait){this.mobileHeroName=v.displayText(h.x+64,h.y+6,c.name,14,AC.ivory).setName('hero/display-name');this.roleText.setVisible(true).setPosition(h.x+64+this.mobileHeroName.width+8,h.y+6).setFontSize(13).setWordWrapWidth(0);this.goldText.setFontSize(12).setOrigin(0,0).setPosition(h.x+64,h.y+28);this.heatText.setPosition(h.x+128,h.y+28).setFontSize(14).setWordWrapWidth(0);skillEntry.setPosition(this.roleText.x,this.roleText.y).setSize(h.x+h.width-56-this.roleText.x,20);}
    if(short){this.roleText.setVisible(false);skillEntry.setVisible(false);}
    if(!short&&(this.assistProfile||usesErxiangHandoff(this.run)||usesAzaoCharge(this.run)||usesXiemuBurn(this.run)||usesLaohuanRefill(this.run)||usesTouyeWager(this.run))){
      const hitWidth=portrait?h.x+h.width-56-this.roleText.x:sidebar.status.width,hitHeight=portrait?44:sidebar.status.height;
      const hit=v.add(this.add.rectangle(this.roleText.x+hitWidth/2,this.roleText.y+(portrait?9:hitHeight/2),hitWidth,hitHeight,0,0));v.target(hit,usesErxiangHandoff(this.run)?'hero/erxiang-handoff-label':usesTouyeWager(this.run)?'hero/touye-wager-label':usesLaohuanRefill(this.run)?'hero/laohuan-trick-label':usesXiemuBurn(this.run)?'hero/xiemu-burn-label':this.assistProfile?'hero/amo-assist-label':'hero/azao-charge-label',{tap:()=>this.inspectHeroExplanation(),detail:()=>this.inspectHeroExplanation()});
    }
    if(l.mode==='portrait'){
      const rack=v.add(this.add.graphics().lineStyle(1,A.goldSoft,.48)),slots=l.slots.slice(0,r2JokerCapacity(this.run));
      for(const b of slots)rack.strokeRoundedRect(b.x+1,b.y+1,b.width-2,b.height-2,5);
      const owner=runController(this);
      const firstLesson=this.run.mode==='tutorial'&&this.run.stageIndex===0&&owner&&!owner.guidedOpeningSuppressed&&noviceGuide(this.run,owner.journal);
      if(!this.run.jokers.length&&slots.length&&!firstLesson){
        const b=l.jokers,w=Math.min(b.width-16,218);
        v.button({x:b.x+(b.width-w)/2,y:b.y+(b.height-44)/2,width:w,height:44},
          '唐宋牌 0/'+slots.length+' · 看培养路线','action/empty-build',()=>{if(this.ready&&!this.presentation)this.inspectJourney();},this.ready);
      }
    }
    this.renderJokerRack();
    const s=l.scoreBoard;
    this.resultText=v.displayText(s.x+8,s.y+6,l.pc?'本手计分 · 等待选牌':'选牌，准备出牌',17,AC.ivory).setName('score/source');
    this.bossSuitRescueButton=undefined;this.bossSuitRescuePreview=undefined;
    if(usesBossSuitRescue(this.run)&&bossSuitRescueQualified(this.run.stage!.boss,this.run.stage!.bossSuitRescue)){
      this.bossSuitRescueButton=v.button({x:s.x+s.width-this.rescueWidth-6,y:s.y+(l.pc?3:1),width:this.rescueWidth,height:44},bossSuitRescueLabel(this.run,!l.pc),'boss/suit-rescue',()=>this.inspectBossSuitRescue(),this.ready);
      (this.bossSuitRescueButton.getData('label') as Phaser.GameObjects.Text).setFontSize(12).setAlign('center');
      this.bossSuitRescuePreview=v.text(s.x+10,s.y+50,'',14,AC.goldBright,s.width-20).setName('boss/suit-rescue-preview');
    }
    mountTableScoreMarks(this,v.root,s);
    this.scoreLabels=['筹码','倍率','本手得分'].map(label=>v.text(0,0,label,14,AC.mist).setOrigin(.5,0));
    this.scoreHeat=v.text(0,0,'—',26,'#6ad3de').setOrigin(.5,0).setName('score/heat');
    this.scoreMult=v.text(0,0,'—',26,'#f26c5a').setOrigin(.5,0).setName('score/multiplier');
    this.scoreTotal=v.text(0,0,'—',44,'#ffe8a8').setOrigin(.5,0).setName('score/total');
    this.breakdownText=v.text(0,0,'',14,AC.mist).setVisible(false);
    this.draftPanel=new HandDraftPanel(v,s,this.bossSuitRescueButton?this.rescueWidth:0,()=>this.clearHandDraft(),()=>this.recallDraft());
    this.fitScoreReadouts();
    const p=playedFootprint(toolInventoryPlayedArea(l),portrait);
    v.rect(p,T.paperLight).setFillStyle(0,0).setStrokeStyle().setName('table/played-workplane');
    const caption=playedCaptionBox(l,p);if(caption&&!this.bossSuitRescueButton)v.text(caption.x,caption.y,'待出牌',14,AC.goldBright).setName('table/played-label');
    this.handPrompt=undefined;
    if((l.pc||portrait)&&l.playedArea.height>=60&&this.run.mode!=='tutorial'){
      const mat=l.playedArea,x=mat.x+mat.width*(portrait?.34:.5);
      this.handPrompt=v.displayText(x,mat.y+mat.height*.53,'从手牌选 1–5 张',portrait?15:20,AC.goldBright).setOrigin(.5).setName('table/hand-prompt').setVisible(false);
    }
    this.previousHandText=v.text(portrait?p.x+10:h.x+12,portrait?p.y+p.height-20:h.y+(short?301:510),'',14,portrait?'#f3dfb6':AC.gold,portrait?p.width-20:h.width-24).setVisible(false);
    this.handCountText=v.text(l.handLabel.x,l.handLabel.y,'',14,'#e4efe9').setVisible(!portrait&&l.labelHeight>0);
    this.pileText=v.text(l.piles.x+l.piles.width,l.piles.y,'',14,'#a3c2ba').setOrigin(1,0).setVisible(!portrait&&l.labelHeight>0);
    renderHandSortGroup(this,v,l.tools,!!l.pc);
    this.rankButton=v.button(l.buttons.rank,'点数','action/sort-rank',()=>void this.sortWithLesson('rank'),this.ready,false,'sort');
    this.suitButton=v.button(l.buttons.suit,'花色','action/sort-suit',()=>void this.sortWithLesson('suit'),this.ready,false,'sort');
    this.aiButton=v.button(l.buttons.ai,handAiButtonLabel('ready'),'selection/switch-type',()=>this.switchHandType(),false,false,'sort');
    for(const button of [this.rankButton,this.suitButton,this.aiButton])(button.getData('label') as Phaser.GameObjects.Text).setFontSize(14);
    const heroEntry=heroAbilityCue(this.run),heroActions=heroEntry?heroActionShortcut(l.tableActions.discard,l.heroAction):undefined,discardBox=heroActions?.discard??l.tableActions.discard;
    this.heroActionButton=heroActions&&heroEntry?.state!=='passive'?v.button(heroActions.shortcut,this.heroActionLabel(),'hero/action-shortcut',()=>this.inspectHeroAction(),false):undefined;
    this.passiveHeroSkill=heroActions&&heroEntry?.state==='passive'?renderXinPassiveSkillEntry(v,heroActions.shortcut,heroEntry,portrait):undefined;
    if(this.heroActionButton&&heroActions){
      const b=heroActions.shortcut,art=this.heroActionButton.getData('buttonArt') as Phaser.GameObjects.Container;
      const centerX=(b.width+(portrait?42:18))/2;this.heroActionButton.setData('skillEdge',art.list[1]).setData('portraitSkill',portrait);
      (this.heroActionButton.getData('label') as Phaser.GameObjects.Text).setFontSize(14).setPosition(b.x+centerX,b.y+13).setData('restY',b.y+13);
      if(!portrait){const mark=this.add.graphics().fillStyle(A.goldBright,l.pc?1:.85).fillPoints([{x:13,y:13},{x:18,y:22},{x:13,y:31},{x:8,y:22}],true).setName('hero/skill-mark');art.add(mark);this.heroActionButton.setData('skillMark',mark);}
      const status=this.add.text(centerX,32,'',{fontFamily:UI_FONT,fontSize:'11px',color:AC.mist}).setOrigin(.5).setName('hero/skill-status');art.add(status);this.heroActionButton.setData('skillStatus',status);
    }
    this.discardButton=v.button(discardBox,'弃牌','action/discard',()=>void this.discardSelected(),this.ready&&this.selectedIds.size>0&&this.run.stage!.discardsLeft>=r2DiscardCost(this.run),false,'discard');
    this.playButton=v.button(l.tableActions.play,'出牌','action/play',()=>{if(this.presentation)this.fastForward();else void this.playSelected();},this.ready&&this.selectedIds.size>0&&this.handsLeft>0,true,'play');
    if(l.pc)for(const button of [this.discardButton,this.playButton,this.heroActionButton])if(button)mountPcActionArt(this,button);
    this.resourceCounts={} as Record<'play'|'discard',Phaser.GameObjects.Text>;
    for(const kind of ['play','discard'] as const){
      const b=kind==='discard'?discardBox:l.tableActions[kind],button=kind==='play'?this.playButton:this.discardButton;
      const content=l.pc?pcHandActionContent(b):handActionContent(b),glyph=button.getData('buttonGlyph') as Phaser.GameObjects.Graphics|undefined;
      glyph?.setVisible(content.glyph.width>0);if(l.pc)glyph?.setPosition(content.glyph.x-b.x,content.glyph.y-b.y);
      const label=button.getData('label') as Phaser.GameObjects.Text;
      label.setFontSize(kind==='play'?16:14).setPosition(content.centerX,content.labelY).setData('restY',content.labelY);
      this.resourceCounts[kind]=v.text(content.centerX,content.countY,'',14,kind==='play'?'#fff7e6':AC.mist).setOrigin(.5).setName('button/'+kind+'-left');
      if(l.pc){button.setData('pcHandAction',true).setData('buttonCount',this.resourceCounts[kind]);this.resourceCounts[kind].setData('restY',content.countY);this.view.setEnabled(button,!!button.input?.enabled);}
      if(l.pc)v.text(l.hud.x+12+(kind==='discard'?l.hud.width/2:0),l.pc.heroRows.stage.y+30,'',18,AC.ivory).setName('hud/'+kind+'-left');
    }
    const play=l.tableActions.play;
    this.playAura=v.add(this.add.graphics().lineStyle(2,A.goldBright,.82).strokeRoundedRect(play.x-3,play.y-3,play.width+6,play.height+6,9).setAlpha(0));
    this.statusText=v.text(l.status.x,l.status.y,'',14,AC.mist,l.status.width);
    this.inventoryButton=v.button(l.pc?.utilities.inventory??heroSidebarUtilities(l)?.inventory??gameToolInventoryBox(l),toolInventoryLabel(this.run),'action/tool-inventory',()=>this.inspectInventory());
    inventoryFeedback(this,this.inventoryButton,this.run,this.ready,this.reducedMotion,!!l.pc);
    this.controlsLive=true;
    this.updateHud();this.renderHand();this.ownedDrag?.rebind();this.mountSceneHeroPortrait();this.mountStageGiftDelivery();
    if(l.pc){const entries=[{id:'discard',target:this.discardButton},{id:'rank',target:this.rankButton},{id:'suit',target:this.suitButton},{id:'ai',target:this.aiButton},{id:'play',target:this.playButton},...(this.heroActionButton?[{id:'skill',target:this.heroActionButton}]:[])].map(entry=>({...entry,activate:()=>v.activateTarget(entry.target)}));this.pcKeyboardActions=mountPcActionKeyboard(this,l,entries,keyboardFocus);}
  }
  private mountSceneHeroPortrait():void {
    const l=this.view.layout,area=l.pc?.heroPortrait??heroPortraitArea(l),holder=this.view.add(this.add.container(0,0).setName('hero/portrait-holder'));
    const key=l.pc?pcHeroKey(this.characterId):portraitKey(this.characterId);
    if(l.pc)warmPcHeroImage(this,this.characterId);
    whenTextureReady(this,holder,key,()=>{
      const protectedBounds:Box[]=this.view.root.list.filter(object=>object instanceof Phaser.GameObjects.Text&&object.visible)
        .map(object=>(object as Phaser.GameObjects.Text).getBounds());
      for(const object of [this.roleAvatar,this.inventoryButton,...(l.mode==='portrait'?[]:[this.heroActionButton??this.passiveHeroSkill?.anchor]),this.progressBar])
        if(object?.active&&object.visible)protectedBounds.push(object.getBounds());
      protectedBounds.push(this.tableHelpBox());
      const composition=l.pc?PC_HERO_COMPOSITION[this.characterId]:undefined;
      const artArea=composition?{...area,x:area.x+area.width*(1-composition.scale)*composition.align,width:area.width*composition.scale}:area;
      const image=this.add.image(0,0,key),placement=heroPortraitLayout(artArea,{width:image.width,height:image.height},protectedBounds,l.mode==='portrait'?3:6);
      if(!placement){image.destroy();return;}
      if(l.pc){placement.y=placement.safeBounds.y+placement.safeBounds.height-image.height*placement.scale/2;placement.imageBounds.y=placement.y-placement.imageBounds.height/2;}
      image.setPosition(placement.x,placement.y).setScale(placement.scale).setName('hero/portrait')
        .setData('heroId',this.characterId).setData('assetId',this.characterId+(l.pc?'.pc':'.portrait')).setData('bounds',placement.imageBounds);
      holder.add(image);this.heroPortrait=image;
      this.heroPortraitMotion=mountHeroPortraitScoreMotion(this,image,{heroId:this.characterId,bounds:placement.safeBounds,reducedMotion:()=>this.reducedMotion});
      if(l.mode!=='portrait'){
        const hit=this.view.rect(placement.imageBounds).setFillStyle(0,0).setStrokeStyle();
        this.view.target(hit,'hero/portrait-details',{tap:()=>this.inspectHeroExplanation(),detail:()=>this.inspectHeroExplanation()});
      }
    });
  }
  private async playSavedRefillPortrait(before:RunState,result:CommandResult<RunState>,context:EffectContext):Promise<void> {
    if(!result.ok||result.duplicate||result.state.runId!==before.runId||context.signal.aborted)return;
    const ids=result.state.handOrder.filter(id=>!before.handOrder.includes(id));if(!ids.length)return;
    const beat=this.heroReceiptBeat(ids.length),portrait=this.heroPortraitMotion?.bindRefillGesture(before,result,{context,beat});
    await this.playHeroReceipt(ids,result.receipt.commandId+'/laohuan-refill',beat,context,portrait);
  }
  private heroReceiptBeat(count:number):ScoreBeat {
    const total=this.reducedMotion?Math.max(120,70*gameSession().speed):Math.max(Math.min(300,190+count*18),90*gameSession().speed),windup=this.reducedMotion?0:Math.min(70,total*.3);
    return {windup,flight:0,impact:total-windup,rest:0,strength:'role'};
  }
  private portraitAfterimages(context:EffectContext,eventId:string,beat:ScoreBeat):ImageAfterimages|undefined {
    const image=this.heroPortrait;if(!image?.active||!image.parentContainer||this.reducedMotion||this.presentation?.replay)return;
    return new ImageAfterimages(this,image.parentContainer,image,context,{eventId,capacity:this.view.layout.mode==='portrait'?2:3,life:Math.max(1,(beat.windup+beat.flight)*.8),alpha:.22});
  }
  private async playHeroReceipt(ids:readonly string[],eventId:string,beat:ScoreBeat,context:EffectContext,portrait?:ReturnType<HeroPortraitScoreMotion['bindRefillGesture']>,positive=true):Promise<void> {
    const rows=this.heroStrikeCards(ids).filter(row=>row.container.active&&row.container.visible).map(row=>({card:row.container,y:row.container.y,angle:row.container.angle,sx:row.container.scaleX,sy:row.container.scaleY})),avatar=this.roleAvatar,rest=avatar?.active?{y:avatar.y,angle:avatar.angle,sx:avatar.scaleX,sy:avatar.scaleY}:undefined,duration=beat.windup+beat.impact,cursor={t:0};
    const afterimages=portrait&&positive?this.portraitAfterimages(context,eventId,beat):undefined;
    try{await this.animate({targets:cursor,t:1,duration,ease:'Linear',onUpdate:()=>{if(context.signal.aborted)return;const elapsed=cursor.t*duration;portrait?.step(elapsed);if(elapsed<beat.windup+beat.flight)afterimages?.sample(elapsed,!this.reducedMotion);else afterimages?.dispose();for(const [i,row]of rows.entries()){if(!row.card.active)continue;row.card.setData('heroReceiptId',eventId);if(this.reducedMotion)continue;const pose=scoreCardPose(cursor.t,i),power=positive?1:.25;row.card.setY(row.y+(positive?pose.lift:Math.abs(pose.lift))*power).setAngle(row.angle+pose.angle*power).setScale(row.sx*(1+(pose.scale-1)*power),row.sy*(1+(pose.scale-1)*power));}if(rest&&avatar.active&&!this.reducedMotion){const p=Math.sin(Math.PI*cursor.t)*(positive?1:.3);avatar.setY(rest.y-2*p).setScale(rest.sx*(1+.04*p),rest.sy*(1+.04*p));}}},context);}finally{afterimages?.dispose();portrait?.dispose();for(const row of rows)if(row.card.active)row.card.setY(row.y).setAngle(row.angle).setScale(row.sx,row.sy);if(rest&&avatar.active)avatar.setY(rest.y).setAngle(rest.angle).setScale(rest.sx,rest.sy);}
  }
  private mountStageGiftDelivery():void {
    this.giftDelivery=new StageGiftDelivery(this,{
      parent:this.view.root,
      source:id=>{const marker=this.jokerViews.get(id),frame=marker?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;return marker?.active&&frame?.active?frame.getBounds():undefined;},
      inventory:()=>this.inventoryButton?.active?this.inventoryButton.getBounds():undefined,
      gold:()=>this.goldText?.active?this.goldText.getBounds():undefined,
      viewport:()=>({width:this.view.layout.width,height:this.view.layout.height}),
      captionBox:()=>{
        const l=this.view.layout;if(l.mode==='portrait')return heroPortraitArea(l);
        const played=playedFootprint(toolInventoryPlayedArea(l),false);
        return {x:l.scoreBoard.x,y:played.y+played.height+4,width:l.scoreBoard.width,height:Math.max(36,l.hand.y-played.y-played.height-8)};
      },
      route:(from,to,progress)=>{
        const l=this.view.layout,played=playedFootprint(toolInventoryPlayedArea(l),l.mode==='portrait');
        const lane=l.mode==='portrait'?l.playedArea.x+4:Math.min(l.playedArea.x-4,l.hud.x+l.hud.width+8);
        return stageGiftLaneFlight(from,to,progress,lane,Math.min(to.y,played.y+played.height+8));
      },
      flightScale:.4,
      reducedMotion:()=>this.reducedMotion,
      blocked:()=>document.hidden||!!document.querySelector('dialog[open]')||runController(this)?.status==='readonly'||!this.scene.isActive(),
      pulseSource:(id,context,duration)=>{
        const event=this.giftEvent,presentation=this.presentation,marker=this.jokerViews.get(id);
        if(!event||!presentation||presentation.replay||!marker||event.sourceInstanceId!==id)return;
        const cue=ownedJokerMotionCue(presentation.score,event);if(!cue)return;
        return playOwnedJokerScoreMotion(this,marker,cue,{context,arrival:Promise.resolve(),
          beat:{...scoreBeat(event,0),windup:0,flight:0,impact:duration},speed:gameSession().speed,
          portrait:this.view.layout.mode==='portrait',reducedMotion:this.reducedMotion});
      },
      arrived:fact=>{
        const presentation=this.presentation;
        if(!presentation||presentation.replay||!presentation.gifts.some(gift=>gift.key===fact.key))return;
        if(fact.destination==='tools'){presentation.resourceTools=fact.after;this.audio.rareReveal();}
        else {presentation.resourceGold=fact.after;this.audio.coin();}
        this.updateHud();
      },
    });
  }
  /** Only a successful saved c12 fact replaces its own onStageClear presentation slot. */
  private async showSavedStageGift(fact:SavedStageGift,event:ScoreEvent,context:EffectContext):Promise<void> {
    this.giftEvent=event;const portrait=this.heroPortrait,visible=portrait?.visible;
    if(this.view.layout.mode==='portrait')portrait?.setVisible(false);
    try {
      const result=await this.giftDelivery?.play(fact,context);
      if(result==='missing-anchor'&&!context.signal.aborted){
        this.resultText.setText(fact.sourceName+' · '+(fact.destination==='tools'?fact.rewardName+'已入道具箱':'道具箱已满，已得'+fact.amount+'金'));
      }
    }finally{if(portrait?.active)portrait.setVisible(visible??true);if(this.giftEvent===event)this.giftEvent=undefined;}
  }
  private renderJokerRack(jokers:readonly R2JokerInstance[]=this.run.jokers):void {
    const v=this.view,l=v.layout;this.jokerViews.clear();
    const context=this.presentation?.score.bossContext,boss=context?context.boss:this.run.stage?.boss;
    const disabled=new Set(r2ScoringDisabledJokerIds(boss,jokers,this.jokerDefinitions,context?.sealedJokerIds??this.run.stage?.sealedJokerIds??[],context?.challengeDisabledJokerId??this.run.stage?.challengeDisabledJokerId??null));

    l.slots.forEach((b,i)=>{
      if(i>=r2JokerCapacity(this.run))return;
      const j=jokers[i];if(!j){
        if(l.pc){v.add(this.add.graphics().lineStyle(1,A.goldSoft,.42).strokeRoundedRect(b.x,b.y,b.width,b.height,6));v.text(b.x+b.width/2,b.y+b.height/2,'空槽 '+(i+1),14,'#8aa6a0').setOrigin(.5);}
        return;
      }
      const d=this.jokerDefinition(j.definitionId),rarityStyle=JOKER_RARITY[d.rarity];
      if(l.pc){
        const {x:textX,width:textWidth}=pcJokerTextArea(l.jokers,b);
        const heading=v.displayText(textX,b.y+12,d.name,l.pc.compact?16:20,AC.ivory,textWidth).setName('pc/joker-name');
        heading.setWordWrapWidth(0);for(let size=l.pc.compact?16:20;heading.width>textWidth&&size>14;)heading.setFontSize(--size);
        if(heading.width>textWidth){let name=d.name;while(heading.width>textWidth&&name.length)heading.setText((name=name.slice(0,-1))+'…');}
        const summarySize=l.pc.short&&l.height<700?12:l.pc.compact?14:16;
        const summary=v.text(textX,heading.y+heading.height+8,d.description,summarySize,AC.mist,textWidth).setName('pc/joker-rule');
        summary.setWordWrapWidth(0).setText('字');
        const maxLines=Math.max(1,Math.floor((b.y+b.height-summary.y-4)/summary.height));
        summary.setText(wrapPcJokerSummary(d.description,textWidth,maxLines,value=>{summary.setText(value);return summary.width;})).setData('fullText',d.description);
        const detail=v.rect({x:textX,y:b.y,width:textWidth,height:b.height}).setFillStyle(0,0).setStrokeStyle();
        v.target(detail,'pc/joker-details/'+j.instanceId,{tap:()=>this.inspectJoker(j.instanceId),detail:()=>this.inspectJoker(j.instanceId)});
      }

      const marker=v.add(this.add.container(b.x+b.width/2,b.y+b.height/2)).setData('baseX',b.x+b.width/2).setData('baseY',b.y+b.height/2);
      const r=this.add.rectangle(0,0,b.width,b.height,T.paperLight,0).setStrokeStyle();marker.add(r);
      const resolution=Math.max(1,1/this.scale.zoom),labelX=-b.width/2+3;
      const name=this.add.text(labelX,-b.height/2+1,d.name,{fontFamily:UI_FONT,fontSize:'14px',color:C.ink,resolution});
      const current=this.add.text(labelX,b.height/2-16,disabled.has(j.instanceId)?'封禁':this.jokerValue(j),{fontFamily:UI_FONT,fontSize:'14px',color:C.red,resolution});
      const room=jokerLabelRoom(l,i);
      name.setData('fullText',name.text);let nameCopy=name.text;while(name.width>room&&nameCopy.length){nameCopy=nameCopy.slice(0,-1);name.setText(nameCopy+'…');}
      this.fitOwnedJokerLabel(current,j,i);
      const artTop=-b.height/2+1,artHeight=Math.max(8,b.height-2),key=jokerArtKey(j.definitionId);
      if(key&&this.textures.exists(key)){
        const art=this.add.container(0,artTop+artHeight/2),artWidth=Math.min(b.width-2,artHeight*.8);
        if(j.definitionId==='f09'){mountF09Art(this,art,artWidth,artWidth/.8,()=>this.reducedMotion,key,jokerArtAlignedLayers(j.definitionId));marker.setData('f09-art',art).setData('scoreArtBounds',{x:-artWidth/2,y:art.y-artWidth/.8/2,width:artWidth,height:artWidth/.8});}
        else{const image=animateJokerImage(this,this.add.image(0,0,key));image.setScale(Math.min((b.width-2)/image.width,artHeight/image.height));art.add(image);marker.setData('scoreArtBounds',{x:-image.displayWidth/2,y:art.y-image.displayHeight/2,width:image.displayWidth,height:image.displayHeight});}
        art.setData('f09-active',(this.run.stage?.discardsUsed??0)===0&&!disabled.has(j.instanceId)).setData('f09-sealed',disabled.has(j.instanceId));marker.add(art);
      }else this.jokerMechanism(marker,0,artTop+artHeight/2,Math.min(b.width-8,artHeight),j);
      // A small rarity symbol stays separate from the name/state; full rarity is in details.
      marker.add(createJokerRarityBadge(this,d.rarity,{x:b.width/2-31,y:artTop+artHeight-18,compact:true,resolution}).setData('definitionId',d.id).setData('surface','table').setVisible(false));
      name.setVisible(false);current.setVisible(false).setColor(AC.goldBright).setBackgroundColor('#10262c');marker.add([name,current]).setData('frame',r).setData('frameColor',A.gold).setData('nameLabel',name).setData('valueLabel',current).setData('slotIndex',i).setData('accessibleLabel',d.name+'；'+this.jokerValue(j)+'；点按查看，长按拖动调序');
      if(disabled.has(j.instanceId)){r.setStrokeStyle(1,T.ink,.3);marker.setData('bossDisabled',true);}
      const pressure=bossJokerPressure({...this.bossPressureContext(),jokers},j.instanceId);if(pressure)mountBossPressure(this,marker,b.width,b.height,pressure);
      const visual=ownedJokerScoreLayer(this,marker);mountPolychromeCardIridescence(this,visual,marker.getData('scoreArtBounds')??{x:-b.width/2,y:-b.height/2,width:b.width,height:b.height},j.edition);
      mountOwnedJokerIdle(this,marker,{ordinal:i,reducedMotion:()=>this.reducedMotion,canFloat:()=>!this.playing&&!this.presentation&&!this.ownedDrag&&this.hoveredJokerId!==j.instanceId,canTilt:()=>!this.playing&&!this.presentation&&!this.ownedDrag});this.jokerViews.set(j.instanceId,marker);
      const focusRing=this.add.rectangle(0,0,b.width+4,b.height+4,0,0).setStrokeStyle(3,T.red,1).setVisible(false);marker.add(focusRing).setData('focusRing',focusRing);
      const hit=v.rect({x:b.x,y:b.y,width:b.width,height:b.height},T.ink).setFillStyle(T.ink,.001).setStrokeStyle();marker.setData('hit',hit);
      v.target(hit,'joker/'+j.instanceId,{tap:()=>this.inspectJoker(j.instanceId),detail:()=>this.inspectJoker(j.instanceId),enter:()=>this.hoverJoker(j.instanceId,true),leave:()=>this.hoverJoker(j.instanceId,false)});
    });
    const first=l.slots[0],last=l.slots[jokers.length-1];
    const lastRight=last?(l.pc?Math.min(last.x+l.jokers.width/5,l.jokers.x+l.jokers.width):last.x+last.width):0;
    this.ownedInput?.setBounds(!this.presentation&&this.run.phase==='await-input'&&last?{x:first.x,y:first.y,width:lastRight-first.x,height:first.height}:undefined);
    this.ownedInput?.surface.setAttribute('aria-label','持有唐宋牌：'+jokers.map(j=>this.jokerDefinition(j.definitionId).name).join('、')+'；左右键切换，Enter查看与调序');
    if(document.activeElement===this.ownedInput?.surface)this.syncOwnedFocus();
  }
  private syncOwnedFocus():void {
    const surface=this.ownedInput?.surface;if(!surface||!this.run.jokers.length)return;
    this.ownedFocus=Math.min(this.ownedFocus,this.run.jokers.length-1);
    const joker=this.run.jokers[this.ownedFocus];surface.setAttribute('aria-label',this.jokerDefinition(joker.definitionId).name+'；'+this.jokerValue(joker)+'；左右键切换，Enter查看与调序');
    if(this.ownedReady)this.hoverJoker(joker.instanceId,true);
  }
  private jokerMechanism(marker:Phaser.GameObjects.Container,x:number,y:number,size:number,joker:R2JokerInstance):void {
    drawJokerMotif(this,marker,joker.definitionId,x,y,size,this.jokerDefinition(joker.definitionId));
  }
  private jokerRestriction(j:R2JokerInstance):string|undefined {
    const pressure=bossJokerPressure(this.bossPressureContext(),j.instanceId);if(pressure)return pressure.detail;
    const score=this.presentation?.score,context=score?.bossContext;
    if(score&&context)return r2ScoringDisabledJokerIds(context.boss,score.sourceJokers,this.jokerDefinitions,context.sealedJokerIds,context.challengeDisabledJokerId).includes(j.instanceId)?'本手计分与额外加成停用；静态规则与其他阶段效果另按条件执行':undefined;
    const notice=stageNotice(this.run);return notice?.disabledJokerIds.includes(j.instanceId)?'当前计分与额外加成停用：'+notice.title+'；静态规则与其他阶段效果另按条件执行':undefined;
  }
  private memoryContext(j:R2JokerInstance,facts?:HandPreview){const ctx=publicJokerMemoryContext(this.run,{hand:this.hand,facts,scoringLimited:!!this.jokerRestriction(j),deckSize:this.run.deckInstances.length-this.run.destroyedIds.length,jokerSlots:r2JokerCapacity(this.run),jokerCount:this.run.jokers.length});return this.presentation?recordedJokerMemoryContext(ctx,this.presentation.score.bossContext):ctx;}
  private jokerAbility(j:R2JokerInstance,preview?:HandPreview) {
    const source=this.presentation?.score.sourceJokers.find(source=>source.instanceId===j.instanceId)??j;
    return jokerAbilityCopyForRun(this.run,j.definitionId,source,this.memoryContext(source,preview),this.presentation?.score.events);
  }
  private jokerValue(j:R2JokerInstance,preview?:HandPreview):string {
    if(!this.presentation)return jokerMemory(this.jokerDefinition(j.definitionId),j,this.memoryContext(j,preview)).short;
    return this.jokerAbility(j,preview).compact;
  }
  private fitOwnedJokerLabel(label:Phaser.GameObjects.Text,j:R2JokerInstance,index:number,preview?:HandPreview):void {
    const room=jokerLabelRoom(this.view.layout,index),fits=(text:string)=>{label.setText(text);return label.width<=room;};
    if(this.presentation){const full=label.text;label.setData('fullText',full).setData('labelRoom',room).setText(fitConditionEntry(full,fits,true));return;}
    const memory=jokerMemory(this.jokerDefinition(j.definitionId),j,this.memoryContext(j,preview));
    const limited=!!this.jokerRestriction(j),candidates=limited?['计分停用','停用 ›']:memory.labelCandidates;
    label.setData('fullText',candidates[0]).setData('mechanismCandidates',memory.labelCandidates).setData('labelRoom',room)
      .setText(fitJokerLabel(candidates,fits,limited||memory.stateLabel));
  }
  private refreshJokerLabels(preview?:HandPreview):void {
    for(const joker of this.run.jokers){const view=this.jokerViews.get(joker.instanceId),label=view?.getData('valueLabel') as Phaser.GameObjects.Text|undefined;
      label?.setText(view?.getData('bossDisabled')?(this.view.layout.mode==='landscape'?'计分封禁':'封禁'):this.jokerValue(joker,preview));
      if(label)this.fitOwnedJokerLabel(label,joker,Number(view?.getData('slotIndex')),preview);
      const readiness=selectionExperience(this.run,joker,this.memoryContext(joker,preview));
      view?.setData('selectionReadiness',readiness.readiness).setData('selectionLabel',readiness.label).setData('selectionGrowthLabel',readiness.growth?.compactLabel);
      const frame=view?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;
      frame?.setStrokeStyle();
      if(label&&preview&&!view?.getData('bossDisabled')){label.setData('savedLabel',label.text);const room=jokerLabelRoom(this.view.layout,Number(view?.getData('slotIndex')));const fits=(text:string)=>{label.setText(text);return label.width<=room;};label.setData('fullText',readiness.label).setText(readiness.scoring?fitJokerLabel(readiness.scoring.labelCandidates,fits,true):fitConditionEntry(readiness.label,fits,true));}
      const starter=starterSelection(this.run,joker.instanceId,preview?.type,!!this.jokerRestriction(joker));
      if(starter)view?.setData('starterReady',starter.ready).setData('starterLabel',starter.label);
      if(starter&&!readiness.growth&&readiness.readiness!=='limited'){if(label){const room=jokerLabelRoom(this.view.layout,Number(view?.getData('slotIndex')));label.setText(fitConditionEntry(starter.label,text=>{label.setText(text);return label.width<=room;},true));}}
      const art=view?.getData('f09-art') as Phaser.GameObjects.Container|undefined;art?.setData('f09-active',!view?.getData('bossDisabled')&&(this.run.stage?.discardsUsed??0)===0);
    }
  }
  private roleCaption():string {const notice=stageNotice(this.run);return usesErxiangHandoff(this.run)?erxiangChoice(this.run).compact:usesTouyeWager(this.run)?touyeChoice(this.run).compact:usesLaohuanRefill(this.run)?this.pendingRefill?heroText('老幻·选补牌↗'):!r2RunModeConfig(this.run).characterAbilityEnabled?heroSkillName('laohuan')+'停用':laohuanRefillUsed(this.run)?heroSkillName('laohuan')+'已用':heroSkillName('laohuan'):usesXiemuBurn(this.run)?xiemuChoice(this.run).compact:usesAzaoCharge(this.run)?azaoChoice(this.run).compact:notice?.warning?notice.title:characterForRun(this.run).passiveName;}
  private cardPiece(card:PlayingCard,b:Box):CardView {
    const c=this.view.add(this.add.container(b.x+b.width/2,b.y+b.height/2)).setData('width',b.width).setData('height',b.height).setData('cardFace',true).setData('cardId',card.id);
    const radius=Math.min(7,b.width*.09),edgeGlow=this.add.graphics();
    // One shared soft picture replaces the per-card hard-edged fill: same direction, warm, no per-frame path.
    const shadow=cardShadow(this,b.width,b.height)??this.add.graphics().fillStyle(T.ink,.07).fillRoundedRect(-b.width/2+1,-b.height/2+3,b.width,b.height,radius);
    edgeGlow.setName('card/feedback').lineStyle(3,T.focus,.9).strokeRoundedRect(-b.width/2-1,-b.height/2-1,b.width+2,b.height+2,radius).setAlpha(0);
    const bg=this.add.rectangle(0,0,b.width,b.height,0xfcf7eb).setStrokeStyle(1,0xc8a462);
    const face=this.view.material({x:-b.width/2+1,y:-b.height/2+1,width:b.width-2,height:b.height-2},0xfffdf5,0xf1e5cb,radius).setAlpha(.75).setData('heroInkPaper',true);
    c.add([shadow,edgeGlow,bg,face]);
    const edgeLines=this.add.graphics();
    edgeLines.lineStyle(1,0xc8ab72,.34).strokeRoundedRect(-b.width/2+2.5,-b.height/2+2.5,b.width-5,b.height-5,radius-1);
    edgeLines.lineStyle(1,T.ink,.14).beginPath().moveTo(-b.width/2+5,b.height/2-3).lineTo(b.width/2-5,b.height/2-3).strokePath();
    const faceGlow=this.add.graphics().fillStyle(0xffedb6,.28).fillRoundedRect(-b.width/2+2,-b.height/2+2,b.width-4,b.height-4,radius).lineStyle(3,0xffe7a2,.95).strokeRoundedRect(-b.width/2+3,-b.height/2+3,b.width-6,b.height-6,radius-1).setAlpha(0);
    faceGlow.lineStyle(1,0xfffbdf,.85);for(let i=0;i<3;i++)faceGlow.beginPath().moveTo(-b.width*.3,-b.height*.3+i*4).lineTo(b.width*.28,-b.height*.15+i*4).strokePath();
    c.add([edgeLines,faceGlow]);

    const small=b.width<90,tiny=b.width<64,edge=Math.max(4,Math.min(9,b.width*.055)),resolution=Math.max(1,1/this.scale.zoom);
    const inkHex=SUIT_INK[card.suit],ink='#'+inkHex.toString(16).padStart(6,'0');
    // Reserve the exposed index column before arranging any pip / court art.
    const pointSize=Math.max(14,Math.min(small?19:b.width<=112?22:30,b.width*.23,b.height*.19)),label=this.add.text(-b.width/2+edge,-b.height/2+edge,rankLabel(card.rank)+'\n'+SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${pointSize}px`,fontStyle:'bold',color:ink,lineSpacing:-4,resolution}).setName('rank-index');
    const corner=this.add.text(b.width/2-edge,b.height/2-edge,rankLabel(card.rank)+(small?'':'\n'+SUIT_SYMBOL[card.suit]),{fontFamily:'Georgia,serif',fontSize:`${Math.min(small?14:22,b.width*.2,b.height*.15)}px`,fontStyle:'bold',color:ink,lineSpacing:-4,resolution}).setOrigin(0,0).setAngle(180).setShadow(0,0,'#fff9ea',3,true,true);
    const faceArt:Phaser.GameObjects.GameObject[]=[],pipWidth=Math.max(16,b.width-2*(label.width+edge+6));
    if(card.rank<=10){
      if(tiny){
        faceArt.push(this.add.text(0,b.height*.04,SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${Math.min(54,b.width*.46,b.height*.3)}px`,color:ink,resolution}).setOrigin(.5).setShadow(0,1,'#d9c6a7',1,true,false));
      }else{
        // Classic symmetric pip layouts; lower-half pips draw inverted like a printed deck.
        const pipSize=Math.min(b.width*(card.rank>=7?.24:.3),b.height*.21,pipWidth*.42);
        const rows=new Map<number,Phaser.GameObjects.Text[]>();
        for(const [ux,uy] of PIP_LAYOUTS[card.rank]??[]){
          const pip=this.add.text(ux*pipWidth,uy*b.height*.72,SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${pipSize}px`,color:ink,resolution}).setOrigin(.5).setName('card-pip');
          if(uy>0)pip.setAngle(180);
          const row=rows.get(uy)??[];row.push(pip);rows.set(uy,row);
          faceArt.push(pip);
        }
        for(const row of rows.values()){
          const offset=cardPipRowOffset(label.getBounds(),row.map(p=>p.getBounds()));
          for(const pip of row)pip.x+=offset;
        }
      }
    }else if(card.rank===14){
      const ring=this.add.graphics();
      ring.lineStyle(2,T.brass,.85).strokeCircle(0,b.height*.02,b.width*.33);
      ring.lineStyle(1,T.brass,.5).strokeCircle(0,b.height*.02,b.width*.385);
      for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;ring.fillStyle(T.brass,.9).fillCircle(Math.cos(a)*b.width*.355,b.height*.02+Math.sin(a)*b.width*.355,2.2);}
      const ace=this.add.text(0,b.height*.02,SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${Math.min(b.width*.56,b.height*.38)}px`,color:ink,resolution}).setOrigin(.5).setShadow(0,2,'#d9c6a7',2,true,false);
      faceArt.push(ring,ace);
    }else if(tiny){
      faceArt.push(this.add.text(0,b.height*.08,SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${Math.min(54,b.width*.42)}px`,color:ink,resolution}).setOrigin(.5));
    }else{
      // Reviewed J/Q/K are independent full illustrations; indices/suits remain programmatic.
      const key=courtArtKey(card.rank);
      const fw=Math.min(b.width*.62,b.width-2*(label.width+edge+4)),fh=b.height*.6,fy=b.height*.02,frame=this.add.graphics();
      frame.fillStyle(0x211a25,1).fillRoundedRect(-fw/2,fy-fh/2,fw,fh,4);
      frame.lineStyle(1,0xc8a462,1).strokeRoundedRect(-fw/2,fy-fh/2,fw,fh,4);
      frame.lineStyle(1,0xf5deb0,.45).strokeRoundedRect(-fw/2+3,fy-fh/2+3,fw-6,fh-6,3);
      faceArt.push(frame);
      const art=this.add.container(0,fy);faceArt.push(art);
      art.add(this.add.text(0,0,SUIT_SYMBOL[card.suit],{fontFamily:'Georgia,serif',fontSize:`${Math.min(b.width*.4,b.height*.28)}px`,color:ink,resolution}).setOrigin(.5));
      if(key)whenTextureReady(this,art,key,()=>{
        const source=this.textures.get(key).getSourceImage() as HTMLImageElement;
        art.removeAll(true);art.add(animateJokerImage(this,this.add.image(0,0,key)).setScale(Math.min((fw-2)/source.width,(fh-2)/source.height)));
      });

    }
    const scoringMark=this.add.text(-b.width/2+edge,b.height/2-21,'★',{fontFamily:UI_FONT,fontSize:'14px',fontStyle:'bold',color:C.jade,resolution}).setVisible(false);
    // Inlay is under the printed indices and artwork so it cannot obscure them.
    mountPlayingCardIridescence(this,c,{x:-b.width/2,y:-b.height/2,width:b.width,height:b.height},card.edition);
    c.add([...faceArt,label,corner,scoringMark]);
    const selectionMark=this.add.text(-b.width/2+edge+9,-b.height/2+edge+label.height+11,'✓',{fontFamily:UI_FONT,fontSize:'14px',fontStyle:'bold',color:C.ink,backgroundColor:C.jadeSoft,padding:{x:4,y:1},resolution}).setOrigin(.5).setVisible(false);c.add(selectionMark);
    if(card.enhancement){
      const enhancement=ENHANCEMENT_UI[card.enhancement],bx=0,by=b.height/2-36,bw=Math.min(52,b.width-8);
      const badge=this.add.graphics().fillStyle(enhancement.ink).fillRoundedRect(bx-bw/2,by-10,bw,20,4).lineStyle(1,0xffe4ad).strokeRoundedRect(bx-bw/2,by-10,bw,20,4);
      c.add([badge,this.add.text(bx,by,ENHANCEMENT_BRIEF[card.enhancement],{fontFamily:UI_FONT,fontSize:'14px',color:'#fff8e5',resolution}).setOrigin(.5)]);
    }
    this.editionTrim(c,b.width,b.height,card.edition);
    const back=this.textures.exists('p00-card-back')?this.add.image(0,0,'p00-card-back').setDisplaySize(b.width,b.height).setVisible(false):undefined;if(back)c.add(back);
    // Keep sheen entirely inside the face; container masks use world coordinates in Phaser.
    let sheen:Phaser.GameObjects.Image|undefined;
    if(!this.textures.exists('p03-sheen')){
      const foil=this.textures.createCanvas('p03-sheen',1536,192)!,fc=foil.getContext();
      for(let frame=0;frame<12;frame++){
        fc.save();fc.translate(frame*128,0);fc.beginPath();fc.roundRect(0,0,128,192,8);fc.clip();
        const x=-180+frame*34,grad=fc.createLinearGradient(x,192,x+110,0);
        grad.addColorStop(0,'rgba(255,246,220,0)');grad.addColorStop(.4,'rgba(255,246,220,0)');grad.addColorStop(.5,'rgba(255,250,232,.8)');grad.addColorStop(.6,'rgba(255,246,220,0)');grad.addColorStop(1,'rgba(255,246,220,0)');
        fc.fillStyle=grad;fc.fillRect(0,0,128,192);fc.restore();foil.add(String(frame),0,frame*128,0,128,192);
      }
      foil.refresh();
    }
    if(this.textures.exists('p03-sheen')){
      sheen=this.add.image(0,0,'p03-sheen','0').setDisplaySize(b.width-4,b.height-4).setAlpha(0);c.add(sheen);
    }
    // Input/cost badges stay on the semantic carrier; only the printed face leans.
    const body=this.add.container(0,0).setName('card/body').setData('cardId',card.id),children=c.list.filter(child=>child!==selectionMark);c.remove(children);body.add(children);c.add(body);c.bringToTop(selectionMark);c.setData('cardBodyRoot',body);
    const bodyMotion=new CardBodyMotion(this,c,body,()=>this.reducedMotion,()=>!this.playing&&!this.presentation&&!this.ownedDrag);
    const view={card,container:c,bodyMotion,background:bg,scoringMark,selectionMark,back,edgeGlow,faceGlow,sheen};this.refreshCardPressure(view);return view;
  }
  private bossPressureContext():BossPressureContext {
    const score=this.presentation?.score;
    return {bossSuitRescue:score?!!score.bossSuitRescue:bossSuitRescueActive(this.run.stage),boss:score?score.bossContext.boss:this.run.stage?.boss??null,stageIndex:score?(score.bossContext.boss?2:0):this.stage.index,
      hand:score?.cards??this.hand,selectedIds:score?.sets.playedIds??[...this.selectedIds],jokers:score?.sourceJokers??this.run.jokers,definitions:this.jokerDefinitions,sealedJokerIds:score?.bossContext.sealedJokerIds??this.run.stage?.sealedJokerIds??[]};
  }
  private refreshCardPressure(view:CardView):void {
    const pressure=bossCardPressure(this.bossPressureContext(),view.card.id),previous=view.container.getData('bossPressure');
    if(previous?.kind===pressure?.kind&&previous?.detail===pressure?.detail)return;
    (view.container.getData('bossPressureCleanup') as (()=>void)|undefined)?.();view.container.setData('bossDisabled',pressure?.kind==='scoring');
    if(pressure)mountBossPressure(this,view.container,view.background.width,view.background.height,pressure);
  }
  /** Edition light stays on the rim so rank, pips and character art remain readable. */
  private editionTrim(container:Phaser.GameObjects.Container,width:number,height:number,edition:PlayingCard['edition'],joker=false):void {
    if(!edition||edition==='none')return;
    const rim=this.add.graphics(),colors=edition==='foil'?[0xc0e9f5]:edition==='holographic'?[0xc8a8f5,0x8fe5d9]:[0xf3bc79,0xe390c7,0x93d9e5,0xbce09f];
    if(edition!=='polychrome')colors.forEach((color,i)=>{rim.lineStyle(1.5,color,.9).strokeRoundedRect(-width/2+3+i*1.7,-height/2+3+i*1.7,width-6-i*3.4,height-6-i*3.4,5);});
    const label=edition==='foil'?'箔':edition==='holographic'?'虹':'彩',labelY=joker?-height/2+12:height/2-12;
    rim.fillStyle(colors[0],.9).fillCircle(width/2-12,labelY,8);container.add(rim);container.setData('editionRim',rim);
    container.add(this.add.text(width/2-12,labelY,label,{fontFamily:UI_FONT,fontSize:'11px',fontStyle:'bold',color:'#17383c',resolution:Math.max(1,1/this.scale.zoom)}).setOrigin(.5).setName('edition-badge'));
    if(edition!=='polychrome'&&!this.reducedMotion){const shimmer=this.tweens.add({targets:rim,alpha:{from:.55,to:1},duration:1100,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});rim.setData('editionTween',shimmer);rim.once('destroy',()=>shimmer.remove());}
  }
  private revealCard(view:CardView):void {
    if(!view.dealing&&!view.back?.visible)return;
    view.dealing=false;this.tweens.killTweensOf(view.container);
    if(view.back){this.tweens.killTweensOf(view.back);view.back.setVisible(false);}
    if(!this.presentation){const index=this.cardViews.indexOf(view);if(index>=0)this.restingCard(view,index,false);}
  }
  /** New cards fly face-down from the deck edge with a stagger, then flip face-up. */
  private revealDrawnCards(previousIds:readonly string[],source?:{x:number;y:number}):void {
    if(this.reducedMotion)return;
    const l=this.view.layout,origin=source&&this.view.root.getWorldTransformMatrix().applyInverse(source.x,source.y),deckX=origin?.x??l.hand.x+l.hand.width+46,deckY=origin?.y??l.hand.y+l.hand.height*.62;
    this.cardViews.filter(view=>view.container.visible&&!previousIds.includes(view.card.id)&&view.back).forEach((view,i)=>{
      const back=view.back!,baseScale=back.scaleX,container=view.container;
      const rest={x:container.x,y:container.y,angle:container.angle,scaleX:container.scaleX,scaleY:container.scaleY};
      view.dealing=true;back.setVisible(true);
      container.setPosition(deckX,deckY).setScale(.42).setAngle(16).setAlpha(0);
      this.audio.deal(i);
      this.tweens.add({targets:container,x:rest.x,y:rest.y,angle:rest.angle,alpha:1,scaleX:rest.scaleX,scaleY:rest.scaleY,duration:source?160:240,delay:i*(source?20:55),ease:'Cubic.easeOut',onComplete:()=>{
        if(!container.active||!this.cardViews.includes(view))return;
        if(this.presentation||this.reducedMotion){this.revealCard(view);return;}
        this.tweens.add({targets:back,scaleX:0,duration:source?65:95,ease:'Sine.easeIn',onComplete:()=>{
          if(!view.container.active||!this.cardViews.includes(view))return;back.setVisible(false).setScale(baseScale,back.scaleY);
          if(this.presentation||this.reducedMotion)return;
          this.tweens.add({targets:view.container,scaleX:{from:Math.max(.2,rest.scaleX*.2),to:rest.scaleX},duration:source?65:95,ease:'Sine.easeOut',onComplete:()=>{view.dealing=false;if(view.container.active)this.restingCard(view,this.cardViews.indexOf(view),true);}});
        }});
      }});
    });
  }
  private renderHand():void {
    this.handInput?.cancel();
    this.hoveredCardId=undefined;this.cardViews.forEach(v=>{v.sheenTween?.remove();this.tweens.killTweensOf(v.container);v.hit?.destroy();v.container.destroy();});this.cardViews=[];const v=this.view,l=v.layout;
    this.handStart=l.handStart;this.focusIndex=Math.max(0,Math.min(this.focusIndex,this.hand.length-1));
    for(const button of this.handNavigationButtons){(button.getData('label') as Phaser.GameObjects.Text)?.destroy();(button.getData('buttonArt') as Phaser.GameObjects.Container)?.destroy();button.destroy();}this.handNavigationButtons=[];
    this.hand.forEach((card,i)=>{
      const area=l.cards[i],b=area.visual,hit=area.hit,cv=this.cardPiece(card,b);cv.container.setVisible(area.visible);
      const target=v.rect(hit,T.ink).setFillStyle(T.ink,.001).setStrokeStyle().setVisible(area.visible);cv.hit=target;
      v.target(target,'card/'+card.id,{tap:()=>this.toggleCard(card.id),detail:()=>this.inspectCard(card.id),focus:()=>{this.focusIndex=i;this.keyboardFocus=true;this.game.canvas.setAttribute('data-hand-input','gamepad');this.showFocusedCard();this.focusFeedback();},blur:()=>{this.keyboardFocus=false;this.focusFeedback();},enter:()=>this.hoverCard(card.id,true),leave:()=>this.hoverCard(card.id,false)});this.cardViews.push(cv);
    });
    if(l.handOverflow){
      const portrait=l.mode==='portrait';
      this.handNavigationButtons=[v.button(l.handNavigation.previous,portrait?'‹\n手牌\n'+this.hand.length+'/'+this.run.stage!.handLimit:'‹','action/hand-previous',()=>this.scrollHand(-1),this.ready&&l.handStart>0),v.button(l.handNavigation.next,portrait?'›\n'+(l.handStart+1)+'–'+(l.handStart+l.visibleCardCount):'›','action/hand-next',()=>this.scrollHand(1),this.ready&&l.handStart+l.visibleCardCount<this.hand.length)];
      if(portrait)(this.handNavigationButtons[0].getData('label') as Phaser.GameObjects.Text).setFontSize(11);
    }
    this.updateHandCount();
    this.refreshSelection();
    const visibleSeats=l.cards.filter(card=>card.visible),left=Math.min(...visibleSeats.map(card=>card.hit.x)),right=Math.max(...visibleSeats.map(card=>card.hit.x+card.hit.width));
    this.handInput?.setBounds(visibleSeats.length?{x:left,y:l.hand.y,width:right-left,height:l.hand.height}:undefined,l.handRows>1);
  }
  private scrollHand(delta:number):void {if(!this.ready)return;const l=this.view.layout,next=Math.max(0,Math.min(this.hand.length-l.visibleCardCount,l.handStart+delta));if(next===this.handStart)return;this.handStart=next;this.renderHand();}
  private showFocusedCard():void {const l=this.view.layout;if(this.focusIndex>=l.handStart&&this.focusIndex<l.handStart+l.visibleCardCount)return;this.handStart=this.focusIndex<l.handStart?this.focusIndex:this.focusIndex-l.visibleCardCount+1;if(!this.playing)this.renderHand();}
  private updateHandCount():void {
    const l=this.view.layout,limit=this.run.stage!.handLimit;
    const portraitWindow=l.mode==='portrait'&&l.handOverflow;
    this.handCountText.setText('手牌 '+this.run.handOrder.length+' / '+limit+(l.handOverflow?' · '+(l.handStart+1)+'–'+(l.handStart+l.visibleCardCount):'')).setVisible(!portraitWindow&&l.mode!=='portrait'&&l.labelHeight>0);
    this.handCountText.setPosition(l.handLabel.x,l.handLabel.y);
  }
  private sweepSheen(view:CardView):void {
    const sheen=view.sheen;if(!sheen||this.reducedMotion||this.presentation||this.playing)return;
    view.sheenTween?.remove();
    sheen.setX(0).setAlpha(0);
    const sweep={t:0};
    view.sheenTween=this.tweens.add({targets:sweep,t:1,duration:280,ease:'Sine.easeIn',onUpdate:()=>{if(sheen.active)sheen.setFrame(String(Math.min(11,Math.floor(sweep.t*12)))).setAlpha(Math.sin(sweep.t*Math.PI)*.34);},onComplete:()=>{if(sheen.active)sheen.setAlpha(0);view.sheenTween=undefined;}});
  }
  private hoverCard(id:string,enter:boolean):void {
    if(enter&&!this.ready)return;
    const index=this.cardViews.findIndex(view=>view.card.id===id),view=this.cardViews[index];if(!view)return;
    if(enter){const previous=this.cardViews.find(card=>card.card.id===this.hoveredCardId);this.hoveredCardId=id;if(previous&&previous!==view)this.restingCard(previous,this.cardViews.indexOf(previous),true);this.revealCard(view);this.sweepSheen(view);this.audio.hoverTick();}else if(this.hoveredCardId===id)this.hoveredCardId=undefined;
    this.restingCard(view,index,true);
    this.orderSelectedCards();
  }
  /** Stable seats and left-to-right layers keep every exposed index reachable. */
  private restingCard(view:CardView,index:number,animate:boolean):void {
    this.paintHandFeedback(view,index);
    if(!view.container.active||view.dealing||this.playing||this.presentation)return;
    const b=this.view.layout.cards[index]?.visual;if(!b)return;
    const selected=this.selectedIds.has(view.card.id)||this.assistIds.includes(view.card.id),hovered=this.hoveredCardId===view.card.id;
    view.bodyMotion?.input(selected,hovered);
    const angle=0,y=b.y+b.height/2-(selected?16:0)-(hovered&&!this.reducedMotion?4:0),scale=1;
    this.tweens.killTweensOf(view.container);view.container.setAlpha(1);view.faceGlow?.setAlpha(0);
    if(animate&&!this.reducedMotion)this.tweens.add({targets:view.container,x:b.x+b.width/2,y,angle,scaleX:scale,scaleY:scale,duration:selected?150:115,ease:selected?'Back.easeOut':'Sine.easeOut'});else view.container.setPosition(b.x+b.width/2,y).setScale(scale).setAngle(angle);
    this.view.root.bringToTop(this.handCountText);this.view.root.bringToTop(this.pileText);
  }
  private hoverJoker(id:string,enter:boolean):void {
    if(enter&&!this.ready)return;
    if(enter){const previous=this.jokerViews.get(this.hoveredJokerId??'');this.hoveredJokerId=id;if(previous)this.restingJoker(previous,true);}else if(this.hoveredJokerId===id)this.hoveredJokerId=undefined;
    const view=this.jokerViews.get(id);if(view)this.restingJoker(view,true);
    if(enter)this.showJokerHover(id);else if(!this.hoveredJokerId){this.jokerHoverPreview?.destroy();this.jokerHoverPreview=undefined;}
  }
  private showJokerHover(id:string):void {
    this.jokerHoverPreview?.destroy();this.jokerHoverPreview=undefined;
    const j=this.run.jokers.find(joker=>joker.instanceId===id),l=this.view.layout;if(!j||l.mode==='portrait'||!this.ready)return;
    const slot=l.slots[this.run.jokers.indexOf(j)],top=slot.y+slot.height+12;
    const width=Math.min(410,l.preview.width),height=Math.min(234,l.tools.y-top-10);if(width<250||height<160)return;
    const x=Phaser.Math.Clamp(slot.x+slot.width/2-width/2,l.preview.x,l.preview.x+l.preview.width-width),d=this.jokerDefinition(j.definitionId);
    const panel=this.view.add(this.add.container(x,top));this.jokerHoverPreview=panel;
    const g=this.add.graphics().fillStyle(0x06040a,.74).fillRoundedRect(3,7,width,height,9).fillStyle(0x211a25).fillRoundedRect(0,0,width,height,9).lineStyle(1,0xd8b46c).strokeRoundedRect(0,0,width,height,9);
    const size=Math.min(168,height-24,width*.44),key=jokerArtKey(j.definitionId);panel.add(g);
    if(key&&this.textures.exists(key)){
      const image=animateJokerImage(this,this.add.image(12+size/2,12+size/2,key));image.setScale(Math.min(size/image.width,size/image.height));panel.add(image);
    }
    else drawJokerMotif(this,panel,j.definitionId,12+size/2,12+size/2,size,this.jokerDefinition(j.definitionId));
    panel.add(createJokerRarityBadge(this,d.rarity,{x:12+size-61,y:12+size-25,resolution:1.5}).setData('definitionId',d.id).setData('surface','hover'));
    const tx=24+size,tw=width-tx-12,style={fontFamily:UI_FONT,resolution:1.5,wordWrap:{width:tw,useAdvancedWrap:true}};
    panel.add(this.add.text(tx,14,d.name,{...style,fontFamily:DISPLAY_FONT,fontSize:'20px',color:'#FFF5DD'}));
    const copy=this.jokerAbility(j,this.selectionPreview());
    panel.add(this.add.text(tx,46,copy?.compact??this.jokerValue(j),{...style,fontSize:'20px',fontStyle:'bold',color:'#F4CF7A'}));
    const summary=this.add.text(tx,80,copy?.plain?.line??copy?.summary??d.description,{...style,fontSize:'14px',color:'#DFD6C8'}).setLineSpacing(3).setName('joker/hover-purpose'),full=summary.text;
    if(summary.height>height-118||summary.width>tw)summary.setText('条件与效果\n点击查看');summary.setData('fullText',full).setData('availableWidth',tw).setData('availableHeight',height-118);panel.add(summary);
    panel.add(this.add.text(tx,height-30,'点击看完整卡面',{...style,fontSize:'14px',color:'#C8BDB2'}));
    this.view.root.bringToTop(panel);panel.once('destroy',()=>this.tweens.killTweensOf(panel));
    if(!this.reducedMotion){panel.setAlpha(0).setY(top+5);this.tweens.add({targets:panel,alpha:1,y:top,duration:130,ease:'Sine.easeOut'});}
  }
  private restingJoker(view:Phaser.GameObjects.Container,animate:boolean):void {
    if(this.ownedDrag)return;
    if(!view.active||this.playing||this.presentation)return;
    const frame=view.getData('frame') as Phaser.GameObjects.Rectangle,hit=view.getData('hit') as Phaser.GameObjects.Rectangle,hovered=this.jokerViews.get(this.hoveredJokerId??'')===view,x=Number(view.getData('baseX')),y=Number(view.getData('baseY')),scale=1;
    (view.getData('focusRing') as Phaser.GameObjects.Rectangle|undefined)?.setVisible(hovered&&document.activeElement===this.ownedInput?.surface);
    this.tweens.killTweensOf(view);if(hovered)frame.setStrokeStyle(1,T.brass,.5);else frame.setStrokeStyle();
    if(animate&&!this.reducedMotion)this.tweens.add({targets:view,x,y,angle:0,scaleX:scale,scaleY:scale,duration:120,ease:'Sine.easeOut'});else {view.setPosition(x,y).setAngle(0).setScale(scale);}
    if(hovered)this.view.root.bringToTop(view);else if(hit?.active)this.view.root.moveBelow<Phaser.GameObjects.GameObject>(view,hit);
  }
  private clearHover():void {this.hoveredCardId=undefined;this.hoveredJokerId=undefined;this.jokerHoverPreview?.destroy();this.jokerHoverPreview=undefined;this.cardViews.forEach((view,i)=>{this.revealCard(view);this.restingCard(view,i,false);});this.orderSelectedCards();this.jokerViews.forEach(view=>this.restingJoker(view,false));}
  /** Rebuild every card layer from hand order, independent of clicks, selection and hover. */
  private orderSelectedCards():void {
    if(this.presentation)return;
    this.cardViews.forEach(view=>this.view.root.bringToTop(view.container));
    this.view.root.bringToTop(this.handCountText);this.view.root.bringToTop(this.pileText);
  }
  private hintHeroCardBodies(ids:readonly string[],key?:string):void {
    const source=this.roleAvatar?.active?this.roleAvatar.getWorldTransformMatrix().transformPoint(0,0):undefined;
    for(const view of this.cardViews)view.bodyMotion?.hint(ids.includes(view.card.id)?key:undefined,source);
  }
  private previewHeroTargets(state:Parameters<HeroTargetAttachment['preview']>[0]):void {
    this.targetAttachment?.preview(state);this.hintHeroCardBodies(state?.targetIds??(state?[state.targetId]:[]),state?.key);
  }
  private syncHeroTargetAttachment():void {
    if(this.presentation||this.playing)return;
    const key=(ids:readonly string[])=>JSON.stringify([this.run.runId,this.run.stage?.index,[...this.selectedIds].sort(),[...ids].sort()]);
    if(this.pendingRefill){
      const pending=this.pendingRefill,ids=pending.candidateIds,selected=[...this.selectedIds].filter(id=>ids.includes(id));
      this.previewHeroTargets(!this.refillHidden&&ids.length?{key:pending.discardCommandId+'/candidates',targetId:ids[0],targetIds:ids,selectedIds:selected,kind:'candidate',label:'候选',resolvedLabel:'已留',releaseReason:'laohuan.refill',confirmed:true,suppressSource:true,ignite:this.xinRefillSequence?.active===true}:undefined);return;
    }
    if(usesLaohuanRefill(this.run)){
      const saved=this.appliedRefill,find=usesLaohuanFind(this.run),prior=saved?.runId===this.run.runId&&saved.stageIndex===this.run.stage?.index?saved.ids:[],batch=find?this.run.stage?.laohuanFindBatch??[]:[],ids=(batch.length?batch:prior).filter(id=>this.run.handOrder.includes(id));if(!ids.length)this.appliedRefill=undefined;
      const facts=find&&this.laohuanFindRank!==null?this.selectionPreview():undefined,group=facts?laohuanFindGroups(this.hand,facts.activeScoringIds,ids).find(g=>g.rank===this.laohuanFindRank):undefined;
      if(group?.ids.length){this.previewHeroTargets({key:key(group.ids)+'/find/'+group.rank,targetId:group.ids[0],targetIds:group.ids,kind:'group',label:'寻得待放',resolvedLabel:'已寻得',releaseReason:'laohuan.find'});return;}
      this.previewHeroTargets(ids.length?{key:saved?.eventId??JSON.stringify([this.run.runId,this.run.stage?.index,'retained',ids]),targetId:ids[0],targetIds:ids,sourceTargetIds:(saved?.sourceIds??[]).filter(id=>ids.includes(id)),kind:'candidate',label:'已留',resolvedLabel:'已留',releaseReason:'laohuan.refill',confirmed:true}:undefined);return;
    }
    if(usesAmoExile(this.run)){const choice=amoExileChoice(this.run,[...this.selectedIds]);if(this.amoExile&&choice.available)this.targetAttachment?.previewSushiKings(choice.discardedIds,amoExileCopy(this.run).factor);else this.previewHeroTargets(undefined);return;}
    if(this.assistProfile){
      const assist=validAssistDraft(this.assistInput(),r2AssistAvailability(this.run).available,this.assistIds),ids=assist?.assistIds;
      this.previewHeroTargets(ids?.length?{key:JSON.stringify([this.run.runId,this.run.stage?.index,[...this.selectedIds].sort(),[...ids].sort()]),targetId:ids[0],targetIds:ids,kind:'assist',label:'助',resolvedLabel:'已助',releaseReason:'amo.assist.'}:undefined);return;
    }
    if(usesTouyeWager(this.run)){
      const pending=touyeChoice(this.run).pending,ids=pending?.refill?.refilledIds.filter(id=>this.run.handOrder.includes(id));
      this.previewHeroTargets(ids?.length?{key:pending!.discardCommandId,targetId:ids[0],targetIds:ids,kind:'wager',label:'新·待判',resolvedLabel:'已参与',releaseReason:'touye.',confirmed:true}:undefined);return;
    }
    const preview=this.selectionPreview(),main=preview?.activeScoringIds??[];
    if(usesAzaoCharge(this.run)){
      const chosen=this.azaoRelease&&azaoChoice(this.run,preview?.type).available;
      this.previewHeroTargets(chosen&&main.length?{key:key(main),targetId:main[0],targetIds:main,kind:'group',label:'本手待放',resolvedLabel:'已释放',releaseReason:'azao.multiply-multiplier'}:undefined);return;
    }
    if(usesXiemuBurn(this.run)){
      const chosen=xiemuChoice(this.run,preview?.type,this.xiemuBurn).choices.some(c=>c.cost===this.xiemuBurn&&c.available);
      this.previewHeroTargets(chosen&&main.length?{key:key(main)+'/'+this.xiemuBurn,targetId:main[0],targetIds:main,kind:'group',label:'待付'+this.xiemuBurn,resolvedLabel:'已付'+this.xiemuBurn,releaseReason:'xiemu.multiply-multiplier'}:undefined);return;
    }
    const handoff=usesErxiangHandoff(this.run)?erxiangChoice(this.run,this.selectionPreview(),this.erxiangTargetId).selected:undefined,target=handoff?.card.id;
    this.previewHeroTargets(target?{key:JSON.stringify([this.run.runId,this.run.stage?.index,[...this.selectedIds].sort(),target]),targetId:target,...(usesErxiangGroup(this.run)?{targetIds:handoff!.groupIds,kind:'group' as const,label:'同点待转',resolvedLabel:'已转',releaseReason:'erxiang.handoff'}:{})}:undefined);
  }
  private refreshSelection(animateId?:string):void {
    if(!this.presentation&&!this.playing&&this.run.phase==='await-input'){this.validateAssistSelection();Object.assign(this,retainChosenHeroDraft(this.run,this.selectionPreview(),this.chosenHeroDraft()));this.ensureCandidates();}
    const preview=this.selectionPreview();
    if(usesErxiangHandoff(this.run)&&!this.presentation&&!this.playing&&this.erxiangTargetId&&!erxiangChoice(this.run,preview,this.erxiangTargetId).selected)this.erxiangTargetId=null;
    const active=this.presentation?.score.sets.activeScoringIds??preview?.activeScoringIds??[];
    const pressureInput=this.bossPressureContext(),disabledIds=bossSuitDisabledCards(pressureInput.boss,pressureInput.stageIndex,pressureInput.hand,!!pressureInput.bossSuitRescue),suppressed=this.presentation?.score.events.filter(e=>e.operation==='ordinary-points-suppressed').map(e=>e.targetCardId)??r2ScoreContext(this.run,this.hand,[...this.selectedIds]).ordinaryPointsSuppressedIds;
    const teachRoles=this.run.mode==='tutorial'&&this.run.stage?.index===0&&!this.presentation&&!this.pendingRefill&&preview;
    const mainMark=this.assistProfile||usesAmoExile(this.run)||usesErxiangHandoff(this.run)?'主':'✓';
    this.cardViews.forEach((v,i)=>{
      const selected=this.selectedIds.has(v.card.id),scoring=active.includes(v.card.id);
      v.container.setData('selected',selected).setData('activeScoring',scoring&&!this.noviceKeeps);
      const assisted=(this.presentation?.score.sets.assistConsumedIds??this.assistIds).includes(v.card.id);
      const sacrificed=(this.presentation?.score.sets.discardedIds??(this.amoExile?amoExileChoice(this.run,[...this.selectedIds]).discardedIds:[])).includes(v.card.id);
      const role=this.noviceKeeps&&!this.presentation?(this.noviceKeeps.includes(v.card.id)?'撤':'换'):teachRoles?(scoring?'计':teachRoles.disabledIds.includes(v.card.id)?'封':'随'):mainMark;
      v.selectionMark?.setText(sacrificed?'弃':assisted?'助':role).setVisible((selected||assisted||sacrificed)&&this.erxiangTargetId!==v.card.id);
      if(this.assistProfile&&v.selectionMark)v.selectionMark.setPosition(-Number(v.container.getData('width'))/2+12,Number(v.container.getData('height'))/2+10).setBackgroundColor(assisted?C.paperLight:C.jadeSoft).setName('selection/draft-role').setData('cardId',v.card.id);
      const disabled=disabledIds.includes(v.card.id),pointsZero=suppressed.includes(v.card.id);v.background.setFillStyle(disabled?0xd2d0cb:T.paper);
      this.refreshCardPressure(v);
      this.restingCard(v,i,animateId===v.card.id);
      if(assisted)v.background.setStrokeStyle(3,T.brass);
      v.scoringMark.setText(pressureInput.bossSuitRescue?'本手解封':disabled?'失效':pointsZero?'点数0':'★').setVisible(!!pressureInput.bossSuitRescue||disabled||pointsZero||(scoring&&!this.noviceKeeps));
      if(v.hit)v.hit.input!.enabled=this.ready&&!this.refillHidden&&this.view.layout.cards[i].visible;
    });
    this.orderSelectedCards();
    this.handPrompt?.setVisible(!this.playing&&!this.presentation&&!this.pendingRefill&&!this.pendingTouye&&this.run.phase==='await-input'&&this.selectedIds.size===0);
    if(this.presentation)this.holdIdleJokers();else{
      if(!this.playing&&!this.pendingRefill)this.draftTrail=trackDraft(this.draftTrail,[...this.selectedIds]);
      this.refreshJokerLabels(preview);this.previewSelection(preview);this.renderSelectedCards(preview);}
    this.updateControls();
    this.syncHeroTargetAttachment();
  }
  private landingBoxes(count:number,reserved=0):Box[] {
    const area=this.presentation?toolInventoryPlayedArea(this.view.layout):idlePlayedArea(this.view.layout),p={...area,y:area.y+reserved,height:area.height-reserved},bottomNote=0,h=Math.max(24,p.height-bottomNote-14);
    // Saved hero beneficiaries need room for their individual exterior arcs.
    const heroTargets=this.presentation&&savedHeroAttachment(this.presentation.score,this.run.characterId)?.targetIds, gap=heroTargets?.length&&count<=5?16:8;
    const width=Math.min(this.view.layout.mode==='portrait'?64:96,h/1.4,(p.width-24-gap*(count-1))/Math.max(count,1)),height=width*1.4,total=count*width+(count-1)*gap;
    return Array.from({length:count},(_,i)=>({x:p.x+(p.width-total)/2+i*(width+gap),y:p.y+(p.height-bottomNote-height)/2,width,height}));
  }
  private placePlayedCaption(presenting:boolean):void {
    const l=this.view.layout;if(l.mode!=='portrait')return;
    const label=this.view.root.list.find(o=>o.name==='table/played-label') as Phaser.GameObjects.Text|undefined;if(!label)return;
    const area=presenting||this.pendingRefill?toolInventoryPlayedArea(l):idlePlayedArea(l);
    const caption=playedCaptionBox(l,playedFootprint(area,true));
    if(caption)label.setPosition(caption.x,caption.y);
    label.setVisible(!!caption&&(presenting||!!this.pendingRefill||this.selectedIds.size>0));
  }
  private renderSelectedCards(preview?:HandPreview):void {
    this.resultText.setVisible(true);(this.view.root.list.find(o=>o.name==='table/played-label') as Phaser.GameObjects.Text|undefined)?.setText(this.noviceKeeps?'待换牌':'待出牌');const p=toolInventoryPlayedArea(this.view.layout);
    this.placePlayedCaption(false);
    if(this.pendingRefill){const pending=this.pendingRefill,held=this.run.handOrder.map(id=>this.run.deckInstances.find(c=>c.id===id)!).map(c=>rankLabel(c.rank)+SUIT_SYMBOL[c.suit]).join(' '),score=this.view.layout.scoreBoard;
      this.previewCards?.destroy();this.previewCards=this.view.add(this.add.container(0,0));
      (this.view.root.list.find(o=>o.name==='table/played-label') as Phaser.GameObjects.Text|undefined)?.setText('候选补牌');this.resultText.setVisible(false);
      const text=this.add.text(p.x+p.width/2,p.y+p.height/2,this.refillHidden?'候选已收起 · 点英雄继续选择':`留 ${pending.required} 张 · 已选 ${this.selectedIds.size} / ${pending.required}\n确认后其余 ${pending.candidateIds.length-pending.required} 张进已用区`,{fontFamily:UI_FONT,fontSize:'16px',color:AC.ivory,align:'center',wordWrap:{width:p.width-16,useAdvancedWrap:true}}).setOrigin(.5).setName('refill/instruction');this.previewCards.add(text);
      const note=this.add.text(score.x+10,score.y+28,'原保留：'+held,{fontFamily:UI_FONT,fontSize:'14px',color:AC.mist,wordWrap:{width:score.width-20,useAdvancedWrap:true}}).setName('refill/held').setVisible(!this.xinRefillSequence?.active);this.previewCards.add(note);return;}
    if(!this.previewCards?.active||!this.previewCards.getData('cardViews')){
      this.previewCards?.destroy();this.previewCards=this.view.add(this.add.container(0,0)).setData('cardViews',new Map<string,CardView>());
      this.renderSelectionQuickButtons();
    }
    const views=this.previewCards.getData('cardViews') as Map<string,CardView>;
    const cards=preview?this.hand.filter(card=>this.selectedIds.has(card.id)):[],boxes=this.landingBoxes(cards.length);
    // Sweep selection changes one card at a time. Keep unchanged faces and their
    // text textures instead of rebuilding every selected card on each pointer move.
    for(const [id,cv] of views)if(!cards.some(card=>card.id===id)){cv.container.destroy();views.delete(id);}
    cards.forEach((card,i)=>{
      const b=boxes[i];let cv=views.get(card.id);
      if(cv&&(cv.card!==card||cv.background.width!==b.width||cv.background.height!==b.height)){cv.container.destroy();views.delete(card.id);cv=undefined;}
      if(!cv){cv=this.cardPiece(card,b);this.previewCards!.add(cv.container);views.set(card.id,cv);}
      cv.container.setPosition(b.x+b.width/2,b.y+b.height/2).setAlpha(1);paintCardFeedback(cv,{scoring:!this.noviceKeeps&&preview!.activeScoringIds.includes(card.id)});cv.scoringMark.setVisible(false);
    });
    const help=this.previewCards.getByName('selection/source-benefits') as Phaser.GameObjects.Rectangle|undefined;
    if(help)this.view.setEnabled(help,this.ready);
  }
  private get assistProfile():boolean {return r2UsesAssist(this.run);}
  private get jokerDefinitions(){return r2JokerDefinitionsFor(this.run);}
  private chosenHeroDraft():ChosenHeroDraft {return {laohuanFindRank:this.laohuanFindRank,amoExile:this.amoExile,erxiangTargetId:this.erxiangTargetId,azaoRelease:this.azaoRelease,xiemuBurn:this.xiemuBurn};}
  private jokerDefinition(id:string){const d=r2JokerDefinitionFor(this.run,id);return {...d,name:cardDisplayName(d.id,d.name)};}
  private draftRevision():string {return JSON.stringify([this.run.contentVersion,this.run.contentHash,r2HandRevision(this.candidateInput())]);}
  private assistInput(){return{...this.candidateInput(),selectedIds:[...this.selectedIds]};}
  private validateAssistSelection():void {
    if(!this.assistIds?.length)return;
    if(!validAssistDraft(this.assistInput(),r2AssistAvailability(this.run).available,this.assistIds)){this.assistIds=[];this.assistPage=0;this.statusMessage='主手或可用条件已变化，助攻已取消';}
  }
  private chooseAssist(ids:readonly string[]):void {
    if(!this.ready||this.presentation||!this.assistProfile)return;
    const facts=validAssistDraft(this.assistInput(),r2AssistAvailability(this.run).available,ids);if(!facts)return;
    this.handInput?.cancel();this.view.cancelInteraction();
    this.candidateUndo={revision:this.draftRevision(),ids:[...this.selectedIds],assistIds:[...this.assistIds]};
    this.assistIds=this.assistIds.length===facts.assistIds.length&&facts.assistIds.every(id=>this.assistIds.includes(id))?[]:[...facts.assistIds];
    this.statusMessage=this.assistIds.length?'助攻已选 ×'+facts.assistMultiplier:'助攻已取消，主手保持';this.refreshSelection();
  }
  private heroActionLabel():string {return heroSkillName(this.characterId);}
  private tableHelpBox():Box {
    const l=this.view.layout;
    if(l.pc)return l.pc.utilities.help;
    if(l.mode==='desktop')return heroSidebarUtilities(l)!.help;
    if(l.mode==='landscape')return {x:l.hud.x+4,y:l.status.y-95,width:112,height:44};
    if(l.helpEntry)return l.helpEntry;
    return {x:l.playedArea.x,y:l.playedArea.y,width:44,height:44};
  }
  private renderSelectionQuickButtons():void {
    const area=this.tableHelpBox(),first=this.view.root.length;
    const button=this.view.button(area,this.view.layout.mode==='desktop'?'本场与选牌帮助':'条件\n帮助','selection/source-benefits',()=>this.inspectTableHelp(),this.ready);
    (button.getData('label') as Phaser.GameObjects.Text).setFontSize(14);
    this.previewCards!.add(this.view.root.list.slice(first));
  }
  private inspectTableHelp():void {
    const identity=stageIdentity(this.stage.index,this.run.stage!.boss,this.run.tourMode,this.run.difficulty)!,notice=stageNotice(this.run),preview=this.selectionPreview();
    this.dialog.open('本场与选牌帮助',identity.stageName+' · 目标 '+heatText(this.stage.targetHeat)+(notice?'\n'+notice.title+'：'+notice.description:'')+'\n理牌区的「点数」适合找对子，「花色」适合找同花。想自己排，长按一张手牌，再点「左移」或「右移」。\n从未选牌横滑可连选，从已选牌起滑可连撤，最多选5张。松手看预估，点「出牌」才打出。\n点击来源卡查看条件。点「撤选」或按 Esc 清空；Ctrl／⌘ + Enter 出牌。',[
      {label:preview?'所选来源条件':'持有来源条件',primary:true,run:()=>preview?this.inspectSelection(preview):this.inspectHeldConditions()},
      {label:this.candidateEntry(),run:()=>this.inspectCandidates()},
      ...(this.assistProfile?[{label:'选择主手与助攻',run:()=>this.inspectHeroAction()}]:[]),
      {label:'本场完整规则',run:()=>this.menuActions?.viewRules?.()},
      ...(this.run.lastTrace?[{label:'上一手结果',run:()=>this.inspectLastTrace()}]:[]),
    ],{closeLabel:'返回牌桌',collapseRules:true,rulesLabel:'理牌、横滑与本场说明'});
  }
  private switchHandType():void {
    if(!this.ready||this.presentation||this.run.phase!=='await-input'||document.hidden)return;
    const input=this.aiInput(),next=nextAiHand(this.aiCandidates.result,aiHandKey(input),[...this.selectedIds],this.aiCursor);
    if(!next)return;const facts=next.facts;
    this.handInput?.cancel();this.view.cancelInteraction();this.candidateGhost=undefined;
    this.candidateUndo={revision:this.draftRevision(),ids:[...this.selectedIds],assistIds:[...this.assistIds],skill:this.chosenHeroDraft()};
    this.aiCursor=next.cursor;this.selectedIds=new Set(facts.playedIds);this.assistPage=0;this.statusMessage='AI已选'+HAND_LABELS[facts.type]+' · 查看牌型可撤销';this.refreshSelection();
  }
  private inspectHandRules():void {
    if(!this.ready||this.presentation||this.run.phase!=='await-input')return;
    this.handInput?.cancel();this.view.cancelInteraction();this.candidateGhost=undefined;
    const context=r2ScoreContext(this.run,this.hand,[]),mods=readR2Modifiers(this.run.jokers,this.jokerDefinitions);
    this.dialog.open('牌型规则',(this.assistProfile?ASSIST_AI_EXPLANATION+'\n'+ASSIST_EXPLANATION+'\n\n':'')+AI_HAND_POLICY+'\n\n'+handRuleReference(this.run.handLevels,{fourStraight:!!(context.handRules?.fourStraight||mods.fourStraight),fourFlush:!!(context.handRules?.fourFlush||mods.fourFlush)},this.run),[{label:'看当前手牌怎么凑',primary:true,run:()=>this.inspectCandidates()}],{effectBody:'凑成牌型后，计分牌点数加进热度，最后热度×倍率。',cards:handTypeRuleCards(this.run.handLevels,{fourStraight:!!(context.handRules?.fourStraight||mods.fourStraight),fourFlush:!!(context.handRules?.fourFlush||mods.fourFlush)},undefined,this.run),collapseRules:true,rulesLabel:'计分顺序与完整规则'});attachFirstChapterGuide(this.run,()=>this.render());
  }
  private inspectBossSuitRescue():void {
    if(!this.ready||this.presentation||document.hidden)return;
    const controller=runController(this),seq=this.run.commandSeq,lifecycle=this.lifecycle;
    showBossSuitRescue(this.dialog,this.run,async()=>{
      if(!this.ready||this.presentation||controller!==runController(this)||seq!==this.run.commandSeq||lifecycle!==this.lifecycle)return;
      this.dialog.close();const result=await dispatchRun(this,{type:'BuyBossSuitRescue'},seq);
      if(lifecycle!==this.lifecycle)return;this.run=controller!.state;this.statusMessage=result.ok?'已付5金 · 下次出牌解封':result.code==='save-failed'?'尚未保存 · 金币未扣，请在菜单重试':'未购买 · '+result.code;
      this.refreshSelection();this.updateHud();
    });
  }
  private updateControls():void {
    if(!this.controlsLive)return;
    const dragHint=this.ownedDrag?this.statusText.text:undefined;
    this.updateInventoryControl();
    if(this.bossSuitRescueButton?.active){const visible=!this.playing&&!this.presentation;this.bossSuitRescuePreview?.setVisible(visible);this.view.setEnabled(this.bossSuitRescueButton,this.ready&&visible);this.bossSuitRescueButton.setVisible(visible);(this.bossSuitRescueButton.getData('buttonArt') as Phaser.GameObjects.Container).setVisible(visible);(this.bossSuitRescueButton.getData('label') as Phaser.GameObjects.Text).setText(bossSuitRescueLabel(this.run,!this.view.layout.pc)).setVisible(visible);}
    this.view.setEnabled(this.rankButton,this.ready&&!this.pendingRefill);this.view.setEnabled(this.suitButton,this.ready&&!this.pendingRefill);
    const aiInput=this.aiInput(),aiResult=this.aiCandidates.result;
    const aiCurrent=aiResult?.key===aiHandKey(aiInput),aiState=!this.ready||this.pendingRefill||this.presentation||document.hidden?'paused':!aiCurrent||aiResult?.status==='working'?'working':aiResult?.status==='ready'&&aiResult.ordered.length?'ready':'unavailable';
    this.view.setEnabled(this.aiButton,aiState==='ready');this.aiButton.setData('aiState',aiState);
    (this.aiButton.getData('label') as Phaser.GameObjects.Text).setText(handAiButtonLabel(aiState));
    const handWindow=this.view.layout;this.handNavigationButtons.forEach((button,i)=>this.view.setEnabled(button,this.ready&&(i===0?handWindow.handStart>0:handWindow.handStart+handWindow.visibleCardCount<this.hand.length)));
    const notice=stageNotice(this.run),discardGoldCost=notice?.discardGoldCost??0;
    (this.playButton.getData('label') as Phaser.GameObjects.Text).setText('出牌');
    const exchange=this.noviceKeeps;
    this.playButton.setData('buttonPrimary',!exchange);
    this.discardButton.setData('buttonPrimary',!!exchange&&this.selectedIds.size===this.hand.length-exchange.length&&exchange.every(id=>!this.selectedIds.has(id)));
    (this.discardButton.getData('label') as Phaser.GameObjects.Text).setText(discardGoldCost?'弃 -1金':r2DiscardCost(this.run)===2?'弃 ×2':'弃牌');
    this.view.setEnabled(this.discardButton,this.ready&&!this.pendingTouye&&this.selectedIds.size>0&&this.run.stage!.discardsLeft>=r2DiscardCost(this.run)&&this.run.gold>=discardGoldCost);
    this.view.setEnabled(this.playButton,this.ready&&this.selectedIds.size>0&&this.handsLeft>0);
    if(usesErxiangHandoff(this.run)){const choice=erxiangChoice(this.run,this.selectionPreview(),this.erxiangTargetId);if(this.ready&&!this.playing&&!this.presentation&&this.erxiangTargetId&&!choice.selected)this.erxiangTargetId=null;this.roleText.setText(choice.compact);(this.playButton.getData('label') as Phaser.GameObjects.Text).setText(choice.selected?'确认出牌':'出牌');}
    const xiemu=usesXiemuBurn(this.run)?xiemuChoice(this.run,this.selectionPreview()?.type,this.xiemuBurn):undefined;
    const azao=usesAzaoCharge(this.run)?azaoChoice(this.run,this.selectionPreview()?.type):undefined;
    if(azao&&!azao.available&&this.ready&&!this.playing&&!this.presentation)this.azaoRelease=false;
    if(azao){(this.playButton.getData('label') as Phaser.GameObjects.Text).setText(this.azaoRelease?'释放×'+azao.multiplier:'出牌');this.roleText.setText(this.view.layout.mode==='portrait'?(azao.enabled?this.azaoRelease?heroText('阿燥·已选×')+azao.multiplier:heroText('阿燥·蓄')+azao.charge+'·'+(azao.charge?'放×'+azao.multiplier:'点英雄'):'蓄势停用'):azao.compact);}
    if(xiemu){if(this.ready&&!this.playing&&!this.presentation&&this.xiemuBurn&&!xiemu.choices.find(c=>c.cost===this.xiemuBurn)?.available)this.xiemuBurn=0;const copy=xiemuChoice(this.run,this.selectionPreview()?.type,this.xiemuBurn);this.roleText.setText(this.view.layout.mode==='portrait'?copy.mobile:copy.compact);(this.playButton.getData('label') as Phaser.GameObjects.Text).setText(this.xiemuBurn?'燃'+this.xiemuBurn+'·出牌':'出牌');}
    const actionColor=(c:string)=>c===C.jade?AC.celadon:c===C.red?'#ff9684':c===C.disabledInk?AC.disabledInk:c;
    this.resourceCounts.play.setColor(actionColor(handActionCountColor('play',!!this.playButton.input?.enabled,false,this.playButton.getData('buttonPrimary'))));
    this.resourceCounts.discard.setColor(actionColor(handActionCountColor('discard',!!this.discardButton.input?.enabled,this.run.stage!.discardsLeft<2*r2DiscardCost(this.run),this.discardButton.getData('buttonPrimary'))));
    const portrait=this.view.layout.mode==='portrait',headerRoom=portrait&&!this.playing&&!this.presentation?this.draftPanel?.headerRoom:undefined;
    const reason=this.playing?this.presentation?'正在结算 · 可快进':'正在换牌':this.handsLeft===1?'最后 1 次出牌 · 达到目标才能过关':!this.selectedIds.size?(handWindow.handOverflow?'‹ › 翻页 · 按住横滑选牌':portrait?'按住横滑选牌 · 长按看详情':'按住横滑选牌 · 最多 5 张'):this.run.gold<discardGoldCost?'弃牌需1金币 · 仍可出牌':this.run.stage!.discardsLeft<r2DiscardCost(this.run)?'弃牌次数已用完':this.handsLeft<=0?'出牌次数已用完':'已选 '+this.selectedIds.size+' / 5';
    const reminders=!this.presentation&&this.ready?this.run.jokers.map(j=>jokerMemory(this.jokerDefinition(j.definitionId),j,this.memoryContext(j,this.selectionPreview()))).filter(m=>m.scoreLimited||m.status==='当前未满足'||m.status==='部分条件满足').slice(0,1).map(m=>m.name+' · '+m.status).join('；'):'';
    const selectionStates=!this.presentation&&this.ready&&this.selectedIds.size?this.run.jokers.map(j=>selectionExperience(this.run,j,this.memoryContext(j,this.selectionPreview()))):[];
    const selectedReminder=selectionStates.length?'满足'+selectionStates.filter(s=>s.readiness==='ready').length+' · 待检查'+selectionStates.filter(s=>s.readiness==='pending').length+' · 未满足'+selectionStates.filter(s=>s.readiness==='unmet'||s.readiness==='limited').length+' · 点所选条件':'';
    const savedReminder=!this.presentation?this.run.jokers.map(j=>jokerMemory(this.jokerDefinition(j.definitionId),j,this.memoryContext(j,this.selectionPreview()))).find(m=>m.saved!=='无成长或使用计数'):undefined;
    const entryReminder=!this.selectedIds.size&&this.run.stage?.playIndex===0?this.run.jokers.slice(0,1).map(j=>this.jokerDefinition(j.definitionId).name+' · '+this.jokerValue(j)+' · 长按条件').join(''):'';
    const memoryReminder=savedReminder?(savedReminder.name+' · '+savedReminder.savedShort)+' · 条件见详情':'';
    const sweepReminder=this.handHint?(handWindow.status.width<250?'横滑选牌 · 已选可取消':'横滑选牌 · 从已选牌开始可取消'):'';
    const latestBenefit=!this.presentation&&this.run.lastTrace&&!this.selectedIds.size?[...this.run.lastTrace.events].reverse().map(e=>savedBenefit(this.run,this.run.lastTrace!,e)).find(Boolean):undefined;
    const benefitReminder=latestBenefit?latestBenefit.title+' · '+latestBenefit.effect+' · 上手详情':'';
    const discovery=this.ready&&!this.presentation&&!this.selectedIds.size&&!this.statusMessage&&!reminders?savedGrowthDiscovery(this.run):undefined;
    const guideCue=this.ready&&!this.presentation&&!this.selectedIds.size&&this.handsLeft>1?firstChapterGuide(this.run)?.cue:undefined;
    const {warning,highlight}=this.lastPlayWarningTracker.observe(this.run,this.playing||!!this.presentation);
    if(!warning&&this.lastPlayCue?.active){this.lastPlayCue.destroy();this.lastPlayCue=undefined;}
    if(this.bossRuleCue?.active&&(this.playing||!!this.presentation||this.run.phase!=='await-input')){this.bossRuleCue.destroy();this.bossRuleCue=undefined;}
    const detail=this.statusMessage||(this.pendingRefill?this.refillHidden?'候选已保存 · 点英雄继续':`留 ${this.pendingRefill.required} 张 · 已选 ${this.selectedIds.size}/${this.pendingRefill.required} · 确认后补入`:'');
    const restriction=this.run.stage?.boss&&!this.playing&&!this.presentation&&this.run.phase==='await-input'?'本局限制：'+(reducedPlayEntry(this.run)??notice?.title??'压轴规则'):'';
    const criticalStatus=warning?(warning.message+(detail?' · '+detail:'')):restriction?restriction+(detail?' · '+detail:''):detail;
    this.statusText.setName(discovery&&!criticalStatus?'growth/discovery':'').setText(criticalStatus||discovery?.full||sweepReminder||selectedReminder||guideCue||reminders||entryReminder||benefitReminder||memoryReminder||reason);
    this.statusText.setColor(warning?'#ff9d8a':AC.mist).setFontStyle(warning?'bold':'normal').setFontSize(warning?16:14);
    if(warning){
      this.statusText.setName('warning/last-play');this.resourceCounts.play.setColor('#ff9d8a').setFontStyle('bold');
      if(highlight&&!this.reducedMotion)this.presentLastPlayCue();
    }else {this.resourceCounts.play.setFontStyle('normal');if(restriction)this.statusText.setName('boss/restriction');}
    if(!criticalStatus){
    if(!discovery&&benefitReminder&&!sweepReminder&&!this.statusMessage&&!selectedReminder&&!reminders&&!entryReminder&&this.statusText.width>handWindow.status.width)this.statusText.setText('已保存结果 · 菜单查看上手');
    if(selectedReminder&&this.statusText.width>handWindow.status.width)this.statusText.setText('点所选条件 · 查看来源');
    // Short landscape has an existing 12px bottom table margin: two normal 16px rows fit without moving controls.
    if(discovery)for(const text of [discovery.full,discovery.compact]){this.statusText.setText(text);if(this.statusText.width<=handWindow.status.width&&this.statusText.height<=handWindow.status.height+(handWindow.mode==='landscape'?12:0))break;}
    if(!discovery&&this.statusText.width>this.view.layout.status.width&&memoryReminder&&!sweepReminder&&!this.statusMessage&&!reminders&&!entryReminder)this.statusText.setText(savedReminder!.name+' · 保存状态见详情');
    if(azao&&!this.presentation&&!this.playing&&!discovery&&!sweepReminder&&!selectedReminder&&!guideCue&&!reminders&&!entryReminder&&!benefitReminder&&!memoryReminder)this.statusText.setText(azao.compact+' · '+(this.azaoRelease?'本手释放，消耗全部层':azao.hold)).setName('hero/azao-charge-status');
    }
    if(usesTouyeWager(this.run)){const copy=touyeChoice(this.run,[...this.selectedIds]);this.roleText.setText(copy.compact);if(!criticalStatus&&!this.playing&&!this.presentation&&copy.status)this.statusText.setText(copy.status);if(this.pendingTouye)this.view.setEnabled(this.discardButton,false);if(portrait&&copy.pending&&copy.previewShort&&!criticalStatus&&!this.playing&&!this.presentation){const score=this.view.layout.scoreBoard;this.resultText.setText(copy.previewShort);fitScoreLine(this.resultText,{x:score.x+10,y:score.y+(score.height<90?4:7),width:headerRoom??score.width-20-(this.bossSuitRescueButton?this.rescueWidth+10:0),height:score.height<90?18:30},score.height<90?18:24);}}
    const safeBottom=handWindow.safe.bottom;
    if(portrait){this.statusText.setVisible(!!criticalStatus);if(criticalStatus)this.resultText.setVisible(false);}
    fitStatusSummary(this.statusText,{...handWindow.status,width:Math.min(handWindow.status.width,headerRoom??Infinity),height:Math.max(0,Math.min(Math.max(warning?20:0,handWindow.status.height+(handWindow.mode==='landscape'?12:0)),handWindow.height-safeBottom-handWindow.status.y))},!criticalStatus&&selectedReminder?'点所选条件':headerRoom===undefined?undefined:warning?warning.message:restriction?restriction.replace('本局限制：',''):undefined);
    if(usesLaohuanRefill(this.run))this.roleText.setText(this.roleCaption());
    // Rescue leaves no header line for both: the sealed cards already show the rule, so the draft keeps its hand name.
    if(this.bossSuitRescueButton&&headerRoom!==undefined&&criticalStatus&&!warning){this.statusText.setVisible(false);this.resultText.setVisible(true);}
    else if(this.bossSuitRescueButton&&portrait&&criticalStatus&&!this.playing&&!this.presentation){const board=this.view.layout.scoreBoard;this.resultText.setVisible(false);if(warning)this.bossSuitRescuePreview?.setVisible(false);fitScoreLine(this.statusText,warning?{x:board.x+10,y:board.y+54,width:board.width-20,height:24}:{x:board.x+10,y:board.y+7,width:board.width-this.rescueWidth-30,height:30},warning?16:14);}
    this.updateHeroControl();this.fitHudReadouts();
    this.resourceCounts.play.setVisible(!this.pendingRefill);this.resourceCounts.discard.setVisible(!this.pendingRefill);
    if(this.pendingRefill){this.view.setEnabled(this.aiButton,false);this.view.setEnabled(this.playButton,this.ready&&!this.refillHidden&&this.selectedIds.size===this.pendingRefill.required);(this.playButton.getData('label') as Phaser.GameObjects.Text).setText('确认留'+this.pendingRefill.required);this.view.setEnabled(this.discardButton,this.ready);(this.discardButton.getData('label') as Phaser.GameObjects.Text).setText(this.refillHidden?'继续选牌':'收起候选');}
    if(dragHint)this.statusText.setText(dragHint);
    this.playButton.setName(this.presentation?'action/skip-score':'action/play');
    if(this.presentation){
      this.view.setEnabled(this.playButton,true);
      (this.playButton.getData('label') as Phaser.GameObjects.Text).setText('快进');
    }
    if(this.view.layout.pc)for(const button of [this.discardButton,this.playButton,this.heroActionButton])refreshPcActionArt(button);
    this.pcKeyboardActions?.update();
    // Balatro-style call-to-action: the playable state breathes a warm aura.
    const auraOn=!exchange&&!!this.playButton.input?.enabled&&this.selectedIds.size>0&&!this.presentation&&!this.playing;
    if(this.playAura){
      if(this.reducedMotion){this.playAuraPulse?.remove();this.playAuraPulse=undefined;this.playAura.setAlpha(auraOn ? .5 : 0);return;}
      if(auraOn&&!this.playAuraPulse&&!this.reducedMotion)this.playAuraPulse=this.tweens.add({targets:this.playAura,alpha:.8,duration:640,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      if(!auraOn&&this.playAuraPulse){this.playAuraPulse.remove();this.playAuraPulse=undefined;this.playAura.setAlpha(0);}
    }
  }
  private updateHeroControl():void {
    if(!this.roleFrame?.active)return;
    // The saved outcome is authoritative, but this UI follows the visible score lifecycle.
    const heroCue=this.presentation?{...heroSkillButton(this.characterId,{available:false,activity:'settling'},'本手正在计分；计分结束后更新技能状态。'),available:false,opportunity:false}:heroAbilityCue(this.run,this.selectionPreview(),[...this.selectedIds],this.assistProfile&&assistCandidates(this.assistInput(),r2AssistAvailability(this.run).available).length>0,{laohuanFindRank:this.laohuanFindRank,erxiangTargetId:this.erxiangTargetId,xiemuBurn:this.xiemuBurn,azaoRelease:this.azaoRelease,amoExile:this.amoExile,assistCount:this.assistIds.length,touyePhase:this.touyeSkillPhase});
    if(heroCue&&(this.presentation||['stage-cleared','run-won','run-lost'].includes(this.run.phase)))this.roleText.setText(heroCue.label+' · '+heroCue.status);
    const heroChosen=!!(this.laohuanFindRank!=null||this.amoExile||this.erxiangTargetId||this.azaoRelease||this.xiemuBurn||this.assistIds.length);
    if(this.assistProfile&&heroChosen&&!this.presentation&&!this.playing)this.roleText.setText(heroText('阿默·已选助攻×')+(this.assistIds.length===3?4:2));
    if(heroCue&&!this.presentation&&!this.playing&&!heroChosen)this.roleText.setText(heroCue.label);
    if(usesLaohuanFind(this.run)&&heroCue?.state==='selected'&&!this.presentation&&!this.playing)this.roleText.setText(heroCue.detail);
    // Every update clears the readiness accent while saving, paused or presenting.
    const heroOpportunity=!!heroCue?.opportunity&&this.ready&&!this.presentation&&!this.playing;
    const heroAvailable=!!heroCue?.available&&heroOpportunity&&!heroChosen;
    this.roleFrame.setData('abilityOpportunity',heroOpportunity&&!heroChosen).setData('abilityAvailable',heroAvailable).setData('abilityChosen',heroChosen&&this.ready).setData('abilityState',heroCue?.state??'unavailable');
    if(this.passiveHeroSkill&&heroCue){this.passiveHeroSkill.description.setText(heroCue.detail);this.passiveHeroSkill.anchor.setData('ariaLabel',heroCue.ariaLabel);}
    if(this.heroActionButton){
      this.heroActionButton.setData('abilityAvailable',heroAvailable).setData('abilityChosen',heroChosen&&this.ready).setData('abilityState',heroCue?.state??'unavailable').setData('ariaLabel',heroCue?.ariaLabel??'');
      const skillEnabled=this.ready&&heroCue?.actionable!==false&&(heroOpportunity||!!this.pendingRefill||heroChosen);
      this.view.setEnabled(this.heroActionButton,skillEnabled);
      (this.heroActionButton.getData('label') as Phaser.GameObjects.Text).setText(heroCue?.label??this.heroActionLabel());
      if(this.view.layout.pc){const mark=this.heroActionButton.getData('skillMark') as Phaser.GameObjects.Graphics|undefined;mark?.clear().fillStyle(skillEnabled?A.goldBright:A.disabledInk,1).fillPoints([{x:13,y:13},{x:18,y:22},{x:13,y:31},{x:8,y:22}],true);}
      updateHeroSkillStatusText(this.heroActionButton.getData('skillStatus') as Phaser.GameObjects.Text|undefined,heroCue?.status??'',this.view.layout.pc&&!skillEnabled?AC.disabledInk:heroCue?.state==='available'||heroCue?.state==='selected'?AC.celadon:heroCue?.state==='pending'?AC.cinnabarSoft:AC.mist);
      this.sushiSkillPayoff?.refresh();
      this.liueSkillPayoff?.refresh();
    }
    this.pcKeyboardActions?.update();
    const focused=this.keyboardFocus?this.hand[this.focusIndex]:undefined;
    let exchangeCue='';
    if(focused&&this.noviceKeeps){
      const chosen=this.selectedIds.has(focused.id);
      const prompt=this.noviceKeeps.includes(focused.id)?(chosen?'按空格收回这张红桃。':'这张红桃留在手里。'):(chosen?'已选待换。':'按空格选为待换牌。');
      exchangeCue=' 当前是'+SUIT_TEXT_NAMES[focused.suit]+rankLabel(focused.rank)+'，'+prompt;
    }
    this.game?.canvas?.setAttribute('aria-label',GAME_NAME+' · '+getCharacter(this.characterId).name+'牌桌；方向键聚焦手牌，空格选牌，Enter看详情，Esc撤选，Ctrl或⌘加Enter出牌。'+exchangeCue+(heroCue?' '+heroCue.ariaLabel:''));
    this.roleText.setColor(heroCue?.state==='passive'?AC.ivory:heroAvailable?AC.celadon:AC.mist).setData('abilityAvailable',heroAvailable);
    this.roleFrame.setStrokeStyle(heroOpportunity||heroChosen?2:1,heroAvailable||heroChosen?A.goldBright:A.gold,heroOpportunity||heroChosen?1:.65);
    this.fitMobileHeroCaption();
    this.syncHeroTargetAttachment();
  }
  /** Full identity has its own line; a compact action never competes with a four-character name. */
  private fitMobileHeroCaption():void {
    if(this.view.layout.mode!=='portrait'||!this.mobileHeroName?.active)return;
    const name=getCharacter(this.run.characterId).name,full=this.roleText.text,copy=full.startsWith(name+'·')?full.slice(name.length+1):full;
    const short=heroSkillName(this.characterId);
    const room=Math.max(1,this.view.layout.hud.x+this.view.layout.hud.width-56-this.roleText.x);
    const fallback=shortHeroStatus(copy,short);
    this.roleText.setData('fullText',name+' · '+copy).setWordWrapWidth(0);
    for(const candidate of [copy,fallback]){this.roleText.setText(candidate);if(this.roleText.width<=room)break;}
  }
  /** This public selection boundary cannot carry a score trace or RNG. */
  private candidateInput():R2CandidateInput {
    const stage=this.run.stage!,context=r2ScoreContext(this.run,this.hand,[]);
    return{hand:this.hand,jokers:this.run.jokers,definitions:this.jokerDefinitions,handRules:context.handRules,disabledIds:stage.disabledIds,ordinaryPointsSuppressedIds:[],boss:this.run.boss,stageIndex:stage.index,sealedJokerIds:stage.sealedJokerIds,challengeDisabledJokerId:stage.challengeDisabledJokerId,resources:{gold:this.run.gold,handsLeft:stage.handsLeft,playIndex:stage.playIndex,discardsUsed:stage.discardsUsed,stageHeat:stage.heat,target:stage.targetHeat},contentVersion:this.run.contentVersion+'/'+this.run.contentHash};
  }
  /** Enumeration changes availability and footer copy, never the active selection hit targets. */
  private refreshCandidateStatus():void {
    this.updateControls();
    const entry=this.previewCards?.getByName('selection/rules-entry') as Phaser.GameObjects.Text|undefined;
    entry?.setText(this.candidateEntry());
  }
  private ensureCandidates():void {
    const input=this.candidateInput(),key=r2CandidateKey(input);
    if(this.candidateGhost?.key!==key)this.candidateGhost=undefined;
    if(this.candidateUndo?.revision!==this.draftRevision())this.candidateUndo=undefined;
    const lifecycle=this.lifecycle;
    this.candidates.update(input,result=>{if(lifecycle===this.lifecycle&&this.scene.isActive()&&!this.presentation&&!this.playing&&r2CandidateKey(this.candidateInput())===result.key)this.view.afterInteraction(()=>{if(lifecycle===this.lifecycle&&this.scene.isActive()&&!this.presentation&&!this.playing)this.refreshCandidateStatus();});});
    const ai=this.aiInput(),aiKey=aiHandKey(ai);if(this.aiCursor?.key!==aiKey)this.aiCursor=undefined;
    this.aiCandidates.update(ai,result=>{if(lifecycle===this.lifecycle&&this.scene.isActive()&&!this.presentation&&!this.playing&&aiHandKey(this.aiInput())===result.key)this.view.afterInteraction(()=>{if(lifecycle===this.lifecycle&&this.scene.isActive()&&!this.presentation&&!this.playing)this.refreshCandidateStatus();});});
  }
  private aiInput():AiHandInput {
    const stage=this.run.stage!,context=r2ScoreContext(this.run,this.hand,[]);
    return{...this.candidateInput(),boss:context.boss,sealedJokerIds:context.sealedJokerIds,challengeDisabledJokerId:context.challengeDisabledJokerId,score:aiScoreContext({...context,handLevels:this.run.handLevels,previousHandType:stage.previousHandType,wager:stage.wagerSelected},{...this.chosenHeroDraft(),assistIds:this.assistIds})};
  }
  private cancelAiCandidates():void {
    // Finished facts are immutable and still checked against the full public key.
    // Cancel pending work before dispatch; a rejected/no-op command can reuse a ready result.
    if(this.aiCandidates.result?.status!=='ready')this.aiCandidates.dispose();this.aiCursor=undefined;
  }
  private candidateEntry():string {
    const result=this.candidates.result;
    return result?.status==='ready'?'手牌可成'+result.groups.length+'种 · 查看':result?.status==='working'?'手牌牌型整理中 · 选牌照常':'选择说明 · 完整规则 ›';
  }
  private inspectCandidates(growthOnly=false,focus:BuildFocus|null=currentBuildFocus(this.run,this.run.openingRoute)??null):void {
    if(!this.ready||this.presentation||this.run.phase!=='await-input')return;
    this.handInput?.cancel();this.view.cancelInteraction();this.ensureCandidates();this.candidateGhost=undefined;
    const result=this.candidates.result!,key=result.key,assistKey=this.assistIds.join('|');
    const isCurrent=()=>this.dialog.active(dialog)&&!document.hidden&&this.ready&&this.run.phase==='await-input'&&!this.presentation&&r2CandidateKey(this.candidateInput())===key&&this.assistIds.join('|')===assistKey;
    const facts=this.selectionPreview(),initial=facts?selectionCopy(facts).title+'\n'+selectionCopy(facts).membership:'尚未选择牌';
    const opportunity=(j:R2JokerInstance,example:HandPreview)=>{const context=r2ScoreContext(this.run,this.hand,example.playedIds);const resolved=validAssistDraft({hand:this.hand,selectedIds:example.playedIds,disabledIds:this.run.stage!.disabledIds,jokers:this.run.jokers,definitions:this.jokerDefinitions,handRules:context.handRules,ordinaryPointsSuppressedIds:context.ordinaryPointsSuppressedIds},this.assistProfile&&r2AssistAvailability(this.run).available,this.assistIds)??example;return growthOpportunity(this.run,j,this.memoryContext(j,resolved));};
    let groups=result.groups.map(g=>({...g,examples:growthOnly?g.examples.filter(example=>this.run.jokers.some(j=>{const g=opportunity(j,example);return g?.action==='play'&&g.status==='ready';})):g.examples})).filter(g=>g.examples.length);if(growthOnly)groups.sort((a,b)=>Number(['high-card','pair'].includes(a.type))-Number(['high-card','pair'].includes(b.type)));
    if(focus&&!growthOnly)groups=groups.filter(g=>buildHandTypes(focus).includes(g.type));
    if(!growthOnly){const order=['high-card','pair','two-pair','three-kind','straight','flush','full-house','four-kind','straight-flush','five-kind','flush-house','flush-five'];groups.sort((a,b)=>order.indexOf(b.type)-order.indexOf(a.type));}
    const references=focus&&!growthOnly&&result.status==='ready'&&!groups.length?handRouteReferences({hand:this.hand,effectiveDeck:this.run.deckInstances.filter(c=>!this.run.destroyedIds.includes(c.id)),rules:r2SelectionFacts({...this.candidateInput(),selectedIds:[this.hand[0].id]}).rules},focus):[];
    const label=(ids:readonly string[])=>this.hand.filter(c=>ids.includes(c.id)).map(c=>rankLabel(c.rank)+SUIT_SYMBOL[c.suit]).join(' ');
    const suggestion=references[0]?'可尝试留 '+label(references[0].keepIds)+'；其余可尝试换。\n'+references[0].gap:groups[0]?'可先试'+HAND_LABELS[groups[0].type]+'：'+label(groups[0].examples[0].playedIds)+'\n点“换为这组”只选牌，再由你出牌。':initial;
    const dialog=this.dialog.open(growthOnly?'当前手牌成长机会':'当前手牌怎么凑',initial+'\n'+(result.status==='ready'?'共'+groups.length+'种：'+groups.map(g=>HAND_LABELS[g.type]).join(' · '):'手牌牌型整理中')+'\n★代表计分牌。已成型示例只用当前手牌；未成型参考标“留”，不是计分牌型。\n点示例不改选择；换组后仍需自己出牌。成长不是通关必选，不必为成长强留场。'+(growthOnly?'出牌、弃牌、交易与关末成长分开看；只亮公开可判断的出牌成长。':''),[
      {label:'换为这组',primary:true,disabled:true,run:()=>{
        const ghost=this.candidateGhost;if(!isCurrent()||!ghost||ghost.key!==key){message.textContent=isCurrent()?'先点一个示例，只查看不会改选择。':'手牌或规则已变化，请关闭后重新查看。';return;}
        this.candidateUndo={revision:this.draftRevision(),ids:[...this.selectedIds],assistIds:[...this.assistIds],skill:this.chosenHeroDraft()};
        this.aiCursor=undefined;this.selectedIds=new Set(ghost.facts.playedIds);if(ghost.assistIds!==undefined){this.assistIds=[...ghost.assistIds];this.assistPage=0;}this.validateAssistSelection();this.candidateGhost=undefined;this.dialog.close(dialog);this.refreshSelection();this.statusMessage='已换组，仍需自己出牌；查看牌型可撤销';this.updateControls();
      }},
      {label:'撤销换组',disabled:!this.candidateUndo,run:()=>{
        const undo=this.candidateUndo;if(!isCurrent()||!undo||undo.revision!==this.draftRevision()){message.textContent='手牌或选择已变化，旧换组不能撤销。';return;}
        Object.assign(this,undo.skill??{erxiangTargetId:null,azaoRelease:false,xiemuBurn:0});this.aiCursor=undefined;this.selectedIds=new Set(undo.ids);this.assistIds=[...(undo.assistIds??[])];this.candidateUndo=undefined;this.candidateGhost=undefined;this.dialog.close(dialog);this.statusMessage='已撤销换组，恢复原选择';this.refreshSelection();
      }},
      {label:growthOnly?'全部可成牌型':'查看成长机会',run:()=>this.inspectCandidates(!growthOnly,focus)},
      {label:toolInventoryLabel(this.run),run:()=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingRefill&&!this.pendingTouye,(a,seq)=>this.command(a,seq))},
      {label:'构筑条件',run:()=>{const selected=this.selectionPreview();if(selected)this.inspectSelection(selected);else this.inspectHeldConditions();}},
      {label:'完整牌型规则',run:()=>this.inspectHandRules()},
    ],{summaryBody:!growthOnly?suggestion:initial+'\n'+(result.status==='ready'?'当前手牌成长机会':'手牌整理中'),collapseRules:true,rulesLabel:'牌型与成长说明',onClose:()=>{this.candidateGhost=undefined;},cards:growthOnly?this.run.jokers.flatMap(j=>{const g=growthOpportunity(this.run,j,this.memoryContext(j,facts));return g?[{title:g.name,url:selectionExperience(this.run,j,this.memoryContext(j,facts)).url,body:g.body,action:{label:'查看来源与成长',run:()=>this.inspectJoker(j.instanceId)}}]:[]}):undefined});
    dialog.classList.add('hand-candidate-dialog');
    const scroll=dialog.querySelector('.dialog-scroll')!,list=document.createElement('section'),message=document.createElement('p');list.className='hand-candidates';message.className='candidate-example';message.setAttribute('role','status');message.textContent='示例尚未选择；手牌选择保持原样。';scroll.append(list,message);const gallery=dialog.querySelector('.experience-cards');if(gallery){const sources=document.createElement('details'),heading=document.createElement('summary');sources.className='candidate-source-details';heading.textContent='成长来源与时点';sources.append(heading,gallery);scroll.append(sources);}
    const route=document.createElement('label'),routeTitle=document.createElement('span'),select=document.createElement('select');route.className='candidate-route-control';routeTitle.textContent='想尝试的组合';select.setAttribute('aria-label','想尝试的组合');
    for(const [value,name] of [['','全部已成型'],['group','同点成组'],['straight','顺子'],['flush','同花']]){const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);}select.value=focus??'';select.onchange=()=>{if(!isCurrent())return;const choice=select.value as BuildFocus|'';if(choice)chooseBuildFocus(this.run,choice);this.inspectCandidates(false,choice||null);};route.append(routeTitle,select);if(!growthOnly){list.append(route);const direction=document.createElement('p');direction.className='candidate-example';direction.textContent=buildDirectionCaption(this.run)+'；选择方向可换，查看全部不改变培养方向。';list.append(direction);}
    if(!growthOnly&&this.run.stage!.handsLeft<=1){const budget=document.createElement('p');budget.className='candidate-example';budget.dataset.playBudget='true';budget.textContent=handRoutePlayBudget(this.run.stage!.handsLeft);list.append(budget);}
    const chooseExample=(shown:HandPreview,button:HTMLButtonElement,assistOverride?:readonly string[])=>{
      if(!isCurrent()){message.textContent='手牌或规则已变化，请重新查看。';return;}
      const copy=selectionCopy(shown);this.candidateGhost={key,facts:shown,...(assistOverride!==undefined?{assistIds:[...assistOverride]}:{})};const apply=dialog.querySelector<HTMLButtonElement>('.dialog-primary');if(apply)apply.disabled=false;list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));button.setAttribute('aria-pressed','true');
      const sources=shown.ruleSources.filter(source=>source.used).map(source=>this.jokerDefinition(source.definitionId).name).join('、');
      message.textContent='仅示例 · '+copy.title+'\n'+[...copy.restrictions,...(copy.disabledAccompanyingIds.length?['停用附带：'+label(copy.disabledAccompanyingIds)+' · '+copy.accompanyingNote]:[])].join('\n')+(sources?'\n四牌规则来自：'+sources:'')+'\n当前手牌选择未改变。';
    };
    if(references.length){mountHandRouteReferences(list,this.hand,references,this.run.stage!.disabledIds,discardReferenceCopy(this.run),()=>{if(!isCurrent())return;this.dialog.close(dialog);this.statusMessage='参考已查看 · 自己选牌，出弃由你决定';this.updateControls();},()=>{if(isCurrent())showDeckInspection(this.dialog,this.run);},{budget:handRoutePlayBudget(this.run.stage!.handsLeft),examples:keepIds=>{const input=this.candidateInput();return handRouteTransitions(input,keepIds).map(facts=>handRouteTransitionDraft(input,facts,keepIds,this.assistIds,this.assistProfile&&r2AssistAvailability(this.run).available));},choose:(draft,button)=>chooseExample(draft.facts,button,draft.assistIds),all:()=>{if(isCurrent())this.inspectCandidates(false,null);}});message.textContent='参考只查看，不改当前选择；换牌仍由你决定，不保证补齐。';}
    if(growthOnly&&result.status==='ready'&&!groups.length){message.textContent='当前这些来源没有可新增成长的示例；下方仍可看弃牌、交易或结果时条件，也可正常出牌。成长不是通关必选。';}
    attachFirstChapterGuide(this.run,()=>this.render());
    if(result.status!=='ready'){const pending=document.createElement('p');pending.textContent=result.status==='working'?'正在分片整理，可关闭继续选牌；稍后再查看。':'这里只显示可核验的当前选择；完整规则在构筑条件。';list.append(pending);return;}
    for(const group of groups){const section=document.createElement('details'),heading=document.createElement('summary');section.className='candidate-group';section.open=group.type===facts?.type||!!focus&&!growthOnly&&group===groups[0];heading.textContent=HAND_LABELS[group.type]+' · 可选'+[...new Set(group.examples.map(e=>e.playedIds.length))].join('／')+'张';section.append(heading);list.append(section);
      const variants=document.createElement('div'),button=document.createElement('button');variants.className='candidate-variants';button.type='button';button.className='candidate-choice';button.dataset.type=group.type;button.setAttribute('aria-pressed','false');let shown=group.examples[0];
      const display=(example:HandPreview)=>{shown=example;const copy=selectionCopy(example);renderCandidateCards(button,this.hand,example);const caption=document.createElement('span');caption.className='candidate-caption';caption.textContent=copy.membership+(copy.disabledAccompanyingIds.length?'\n停用附带：'+label(copy.disabledAccompanyingIds)+' · 本场计分效果停用':'');const growth=this.run.jokers.map(j=>opportunity(j,example)).filter(g=>g?.status==='ready'&&g.action==='play');if(growth.length)caption.textContent+='\n'+growth.map(g=>g!.name+' · '+g!.label).join('；');button.append(caption);button.setAttribute('aria-label',HAND_LABELS[example.type]+' · '+label(example.playedIds)+' · '+copy.membership);button.dataset.ids=JSON.stringify(example.playedIds);};
      const choose=()=>{chooseExample(shown,button);variants.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.count)===shown.playedIds.length)));};
      for(const example of group.examples){const variant=document.createElement('button');variant.type='button';variant.textContent=example.playedIds.length+'张示例';variant.dataset.count=String(example.playedIds.length);variant.setAttribute('aria-pressed','false');variant.onclick=()=>{display(example);choose();button.scrollIntoView({block:'nearest'});};variants.append(variant);}
      display(shown);button.onclick=choose;section.append(variants,button);
      if(!growthOnly&&group===groups[0])choose();
    }
  }
  private inspectJourney():void {
    showBuildJourney(this.dialog,this.run,{ready:this.ready,onFocus:()=>this.updateControls(),source:id=>this.inspectJoker(id),tools:()=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingRefill&&!this.pendingTouye,(a,seq)=>this.command(a,seq)),tool:id=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingRefill&&!this.pendingTouye,(a,seq)=>this.command(a,seq),id),deck:()=>showDeckInspection(this.dialog,this.run),publicHands:()=>this.inspectCandidates(),continueLabel:'回到牌桌自己选牌',continue:()=>this.dialog.close()});
  }
  private inspectHeldConditions():void {
    const preview=this.selectionPreview();
    this.dialog.open('持有构筑 · '+(preview?'所选条件':'选牌与培养'),this.run.jokers.length?'先看每张来源的条件，选牌后描边和状态随所选更新；实际收益在保存成功后显示。':'尚未持有唐宋牌。先选1–5张成型牌，过关后在商店按牌组购买来源。',[{label:'查看成长机会',primary:true,run:()=>this.inspectCandidates(true)},{label:'选择培养方向',run:()=>this.inspectJourney()}],{cards:this.run.jokers.map(j=>({...selectionExperience(this.run,j,this.memoryContext(j,preview)),action:{label:'查看来源与成长',run:()=>this.inspectJoker(j.instanceId)}}))});
  }
  private selectionPreview():HandPreview|undefined {
    if(this.playing||this.presentation||this.run.phase!=='await-input'||this.handsLeft<=0||!this.selectedIds.size||[...this.selectedIds].some(id=>!this.hand.some(card=>card.id===id)))return undefined;
    const context=r2ScoreContext(this.run,this.hand,[...this.selectedIds]);
    const input={hand:this.hand,selectedIds:[...this.selectedIds],disabledIds:this.run.stage!.disabledIds,jokers:this.run.jokers,definitions:this.jokerDefinitions,handRules:context.handRules,ordinaryPointsSuppressedIds:context.ordinaryPointsSuppressedIds};
    return this.amoExile&&amoExileChoice(this.run,[...this.selectedIds]).available?amoExileFacts(input):validAssistDraft(input,this.assistProfile&&r2AssistAvailability(this.run).available,this.assistIds)??r2SelectionFacts(input);
  }
  private inspectSelection(facts:HandPreview):void {
    const copy=selectionCopy(facts),label=(ids:string[])=>this.hand.filter(c=>ids.includes(c.id)).map(c=>rankLabel(c.rank)+SUIT_SYMBOL[c.suit]).join('、')||'无';
    this.dialog.open(copy.title,copy.pattern+'\n'+copy.membership+'\n★代表当前计分牌；附带也随本手打出。\n成型：'+label(facts.scoringIds)+'\n附带：'+label(facts.accompanyingIds)+'（随本手打出，仍可参与其他规则）\n'+copy.restrictions.join('\n')+'\n'+copy.fullRules+'\n\n选1–5张；按全部所选牌判型。三条可选3／4／5张，但补成另一对子会转葫芦，第四张同点会转四条。失效牌仍参与判型，其效果停用；点数0只停普通点数。',[{label:'手牌可成牌型',run:()=>this.inspectCandidates()},...(this.run.lastTrace?[{label:'回看上手',run:()=>this.inspectLastTrace()}]:[])],{effectBody:this.run.jokers.length?'所选条件 · 满足不代表已发动':'尚未持有唐宋牌；购买后条件列在这里。',cards:this.run.jokers.map(j=>({...selectionExperience(this.run,j,this.memoryContext(j,facts)),action:{label:'查看来源与成长',run:()=>this.inspectJoker(j.instanceId)}})),collapseRules:false});
  }
  private inspectCard(id:string):void {
    const c=this.hand.find(c=>c.id===id);if(!c)return;
    const notice=stageNotice(this.run,[...this.selectedIds]);
    const pressure=bossCardPressure(this.bossPressureContext(),id);
    const limitation=pressure?'\n'+pressure.detail:(notice?.disabledCardIds.includes(id)||notice?.ordinarySuppressedIds.includes(id)?'\n本场限制：'+notice.title+'。'+notice.description:'');
    const index=this.run.handOrder.indexOf(id),facts=this.selectionPreview();
    const assist=validAssistDraft(this.assistInput(),r2AssistAvailability(this.run).available,this.assistIds),group=assist?.assistIds.includes(id)?[...assist.assistIds]:undefined,revision=this.draftRevision();
    const current=()=>this.ready&&!this.presentation&&revision===this.draftRevision()&&(!group||group.length===this.assistIds.length&&group.every(id=>this.assistIds.includes(id)));
    const cancelAssist=()=>{if(!current()){this.dialog.close();this.statusMessage='选择已变化，请重新查看';this.updateControls();return;}this.chooseAssist(group!);this.dialog.close();};
    const role=group?'已选为助攻 · '+(assist!.assistKind==='pair'?'对子':'三条')+' ×'+assist!.assistMultiplier+'\n'+ASSIST_EXPLANATION+'\n不计主手、计分牌或留手效果。':selectionCardCopy(facts,id);
    const dialog=this.dialog.open(rankLabel(c.rank)+SUIT_SYMBOL[c.suit]+' · 手牌详情',role+limitation+'\n★代表当前计分牌；附带牌也随本手打出。停用牌仍参与判型。\n'+cardSpecialText(c)+'\n横滑连续选择；从已选牌开始则连续取消。长按只查看，调序使用下方按钮。',group?[{label:'取消这组助攻',primary:true,disabled:!this.ready,run:cancelAssist}]:[{label:'左移',disabled:!this.ready||index<=0,run:async()=>{await this.moveHandCard(id,-1);if(this.dialog.active(dialog))this.inspectCard(id);}},{label:'右移',disabled:!this.ready||index>=this.hand.length-1,run:async()=>{await this.moveHandCard(id,1);if(this.dialog.active(dialog))this.inspectCard(id);}},{label:this.selectedIds.has(id)?'取消选择':'选择此牌',disabled:!this.ready,run:()=>{if(!current()){this.dialog.close();this.statusMessage='选择已变化，请重新查看';this.updateControls();return;}this.toggleCard(id);this.dialog.close();}}],{effectBody:cardSpecialSummary(c),summaryBody:role.split('\n')[0]+limitation,collapseRules:true,rulesLabel:'这张牌的完整规则与操作'});dialog.classList.add('poker-detail-dialog');
    const face=this.cardPiece(c,{x:0,y:0,width:240,height:336}),image=this.add.renderTexture(0,0,240,336).setVisible(false);
    image.draw(face.container,120,168);face.container.destroy();
    image.snapshot(snapshot=>{
      if(snapshot instanceof HTMLImageElement)this.dialog.attachCardArt(dialog,snapshot.src,rankLabel(c.rank)+SUIT_SYMBOL[c.suit]+' 完整牌面');
      image.destroy();
    });
  }
  update(time:number):void {
    if(this.carriedTool&&this.run&&this.controlsLive){
      if(!carriedToolAtHand(this.run,this.carriedTool))this.carriedTool=undefined;
      else if(this.ready&&this.inventoryInspectable&&!this.refillPresentation&&!this.toolHand&&!document.hidden&&!document.querySelector('dialog[open]')&&this.cardViews.every(v=>!v.dealing)){
        const id=this.carriedTool.instanceId;this.carriedTool=undefined;
        this.inspectInventory(id);
      }
    }
    if(this.ownedDrag&&!this.ownedDrag.saving&&!this.ownedReady)this.ownedInput?.cancel();
    if(!this.roleFrame?.active)return;
    const blocked=!!(this.playing||this.presentation||document.hidden||document.querySelector('dialog[open]'));
    const visual=heroShortcutReminder(!!this.roleFrame.getData('abilityAvailable'),!!this.roleFrame.getData('abilityChosen'),this.ready,blocked,this.reducedMotion,time);
    this.roleFrame.setAlpha(visual.alpha).setData('reminderState',visual.state);
    if(this.heroActionButton){
      if(this.heroActionButton.getData('portraitSkill')){
        this.heroActionButton.setStrokeStyle();const edge=this.heroActionButton.getData('skillEdge') as Phaser.GameObjects.Graphics,b=this.heroActionButton.getData('buttonBounds') as Box;
        if(this.heroActionButton.getData('reminderState')!==visual.state)edge.clear().lineStyle(visual.width||1,T.jade,.9).strokeRoundedRect(.5,.5,b.width-1,b.height-1,6);
        edge.setAlpha(visual.alpha);
      }else this.heroActionButton.setStrokeStyle(visual.width,T.jade,visual.opacity);
      this.heroActionButton.setData('reminderState',visual.state);
    }
  }
  private inspectAssistChoices():void {
    if(!this.ready||this.presentation||!this.assistProfile)return;
    const recommendation=this.assistRecommendations.get(this.run,[...this.selectedIds]),main=this.selectionPreview();
    if(!recommendation||!main){this.inspectRole();return;}
    const seq=this.run.commandSeq,key=recommendation.key;
    showAssistChoices(this.dialog,this.hand,main,recommendation,this.assistIds,
      ()=>this.ready&&!this.presentation&&this.run.commandSeq===seq&&this.assistRecommendations.get(this.run,[...this.selectedIds])?.key===key,
      ids=>{if(ids.length)this.chooseAssist(ids);else {this.assistIds=[];this.statusMessage='本手不助攻，保留余牌与机会';this.refreshSelection();}});
  }
  private inspectAmoExile():void {
    if(!this.ready||this.presentation)return;
    const run=this.run,ids=[...this.selectedIds],c=amoExileChoice(run,ids),selected=JSON.stringify(ids);
    const names=this.hand.filter(card=>c.discardedIds.includes(card.id)).map(card=>rankLabel(card.rank)+SUIT_SYMBOL[card.suit]).join(' ');
    const valid=()=>this.ready&&!this.presentation&&this.run===run&&JSON.stringify([...this.selectedIds])===selected;
    const copy=amoExileCopy(this.run);
    const prompt=(c.used?'本场已用':!c.enabled?'本场角色能力停用':!ids.length?'先选这手要打的牌':!c.discardedIds.length?'需要至少1张余牌可弃':c.requiresKing&&!c.hasKing?'余牌中需有K':'本手会弃掉：'+names+'（'+c.discardedIds.length+'张）');
    const modal=this.dialog.open('苏轼 · 贬谪',copy.details,[{label:this.amoExile?'取消本手贬谪':'本手使用贬谪 ×'+copy.factor,primary:true,disabled:!this.amoExile&&!c.available,run:()=>{if(!valid())return;this.amoExile=!this.amoExile&&amoExileChoice(this.run,ids).available;this.dialog.close();this.statusMessage=this.amoExile?'已选贬谪：出牌时弃掉'+c.discardedIds.length+'张，得分×'+copy.factor:'本手不使用贬谪';this.refreshSelection();}}],{summaryBody:copy.confirmation,effectBody:prompt,collapseRules:true,rulesLabel:'技能详情',closeLabel:'返回选牌'});fitHeroSkillDialog(modal);
  }
  private inspectHeroAction():void {
    if(usesLaohuanFind(this.run)){this.inspectLaohuanFind();return;}
    if(laohuanRefillRepeats(this.run)){this.inspectHeroExplanation();return;}
    if(usesAmoExile(this.run)){this.inspectAmoExile();return;}
    if(!this.ready||this.presentation)return;if(this.pendingRefill){this.reopenRefill();return;}
    if(this.assistProfile){
      if(this.assistIds.length){this.chooseAssist(this.assistIds);return;}
      const recommendation=this.assistRecommendations.get(this.run,[...this.selectedIds]);
      if(recommendation&&recommendation.options.length>1){
        if(recommendation.best.ids.length)this.chooseAssist(recommendation.best.ids);
        else {this.statusMessage=recommendation.options.some(o=>o.ids.length&&o.range.minimum===recommendation.best.range.minimum)?(recommendation.random?'同保底不助攻':'同分不助攻')+' · 保留副组，可手选':'不助攻收益更高 · 换一组可手选';this.updateControls();}return;
      }
    }this.inspectRole();
  }
  private inspectLaohuanFind():void {
    if(!this.ready||this.presentation)return;
    if(this.pendingRefill){this.reopenRefill();return;}
    const state=this.run,facts=this.selectionPreview(),selection=JSON.stringify([...this.selectedIds]);
    const groups=facts?laohuanFindGroups(this.hand,facts.activeScoringIds,state.stage?.laohuanFindBatch??[]):[];
    const enabled=r2RunModeConfig(state).characterAbilityEnabled&&state.stage?.boss?.definitionId!=='B08'&&!state.stage?.laohuanFindUsed;
    const valid=()=>this.ready&&!this.presentation&&this.run===state&&JSON.stringify([...this.selectedIds])===selection;
    const balatro=isR2BalatroMath(state);
    const choices=groups.map(g=>({label:`${rankLabel(g.rank)} · ${g.ids.length}张 · ×${laohuanFindMultiplier(g.ids.length,balatro)}`,primary:this.laohuanFindRank===g.rank,disabled:!enabled,run:()=>{if(!valid())return;this.laohuanFindRank=g.rank;this.dialog.close();this.refreshSelection();}}));
    if(this.laohuanFindRank!==null)choices.push({label:'取消本手寻得',primary:false,disabled:false,run:()=>{if(!valid())return;this.laohuanFindRank=null;this.dialog.close();this.refreshSelection();}});
    const tierText=balatro?'×1.5／×2／×2.5':'×2／×3／×4',pairText=balatro?'×1.5':'×2';
    const modal=this.dialog.open('辛弃疾 · 寻得',`下一手用至少两张刚换来的同点牌计分，就可选寻得：2／3／4张及以上分别${tierText}，每场一次。例如刚换来两张8并用它们组成对子，可选${pairText}。只能选数量最多的同点组；并列时自己选一组。再次弃牌或下一手出牌后，之前换的牌不再算。`,choices,{summaryBody:enabled?'请选择本手最大同点组':'本场寻得已用或角色能力停用',effectBody:groups.length?'选择并列最大组之一；确认出牌才消耗次数。':'当前选牌未满足条件；仍可正常出牌。',closeLabel:'返回选牌'});fitHeroSkillDialog(modal);
  }
  private inspectTouye():void {
    if(this.pendingTouye){this.inspectTouyeTargets([...this.selectedIds]);return;}
    if(!this.ready||this.presentation)return;
    const state=this.run,lifecycle=this.lifecycle;
    showTouyeDiscardChoice(this.dialog,this.run,()=>this.ready&&!this.presentation&&this.run===state&&this.lifecycle===lifecycle,ids=>this.inspectTouyeTargets(ids));
  }
  private inspectLaohuan():void {
    const state=this.run,lifecycle=this.lifecycle;
    const valid=()=>this.ready&&!this.presentation&&this.run===state&&this.lifecycle===lifecycle&&heroAbilityCue(this.run,undefined,this.run.handOrder.slice(0,1))?.available===true;
    if(!valid())return;
    const modal=showHeroDiscardChoice(this.dialog,this.run,valid,ids=>this.confirmLaohuan(ids),{title:heroSkillTitle('laohuan')+' · 另选弃牌',body:'先选择要弃的牌，再确认换牌；候选出现后，按提示选择要留下的牌。',summaryBody:'原拟出牌选择保留。下面从空选择开始，另选1–5张要弃的牌。',effectBody:'确认才花'+r2DiscardCost(this.run)+'次弃牌'+(stageNotice(this.run)?.discardGoldCost?'＋1金币':'，不另收金币')+'；多看最多2张，牌不足时全部留下。',nextLabel:'下一步 · 确认弃牌'});
    modal.classList.add('laohuan-discard-choice');
  }
  private confirmLaohuan(ids:string[]):void {
    const state=this.run,lifecycle=this.lifecycle,seq=state.commandSeq,names=ids.map(id=>{const card=this.hand.find(c=>c.id===id)!;return rankLabel(card.rank)+SUIT_SYMBOL[card.suit];}).join(' ');
    const modal=this.dialog.open(heroSkillTitle('laohuan')+' · 确认弃牌','确认后弃掉下面列出的牌，并保存换牌结果；未留下的候选本场不再抽。',[{label:'确认弃'+ids.length+'张并换牌',primary:true,run:()=>{if(!this.dialog.active(modal)||!this.ready||this.presentation||this.run!==state||this.lifecycle!==lifecycle||!heroAbilityCue(this.run,undefined,ids)?.available)return;this.dialog.close(modal);void this.discardSelected(true,undefined,seq,ids);}}],{summaryBody:'要弃的牌：'+names,effectBody:'花'+r2DiscardCost(this.run)+'次弃牌'+(stageNotice(this.run)?.discardGoldCost?'＋1金币':'')+'；确认后从实际候选中选牌留下，需留张数以候选提示为准。',closeLabel:'取消 · 不弃牌',secondaryActions:[{label:'重新选弃牌',run:()=>this.inspectLaohuan()}],guideSteps:{labels:['另选要弃的牌','确认弃牌换牌','从候选中留牌'],current:1}});
    mountHeroSkillGuide(modal,this.run);modal.classList.add('hero-confirm-dialog');
  }
  private inspectTouyeTargets(ids:string[]):void {
    const copy=touyeChoice(this.run,ids),seq=this.run.commandSeq;
    const guide=heroSkillGuide(this.run,this.selectionPreview(),ids);
    const dialog=this.dialog.open(characterForRun(this.run).name+' · '+characterForRun(this.run).passiveName,copy.details,[],{
      guideSteps:heroOperationSteps(this.run,guide),summaryBody:guide.step,effectBody:guide.effect+(!copy.pending&&copy.enabled?'\n确认后花'+r2DiscardCost(this.run)+'次弃牌'+(stageNotice(this.run)?.discardGoldCost?'和1金币':'')+'；选择目标不消耗。':'')+(copy.scaled&&!copy.pending?'\n牌型可属于多个类别，但只结算一次。':'')+(copy.enabled&&touyeComboCue(this.run)?'\n'+touyeComboCue(this.run):''),collapseRules:true,rulesLabel:'押注与换牌细则',closeLabel:copy.pending?'返回出牌':'返回 · 保留原出牌选择',
      choices:copy.pending?[]:copy.choices.map(c=>({label:'押'+c.label,detail:c.accepted+(c.reason?' · '+c.reason:''),disabled:!this.ready||!c.available,run:()=>{if(this.dialog.active(dialog)&&this.ready&&this.run.commandSeq===seq)this.confirmTouye(c.target,copy.snapshotToken,seq,ids,c.accepted);}})),
      secondaryActions:[...(!copy.pending?[{label:'重新选弃牌',run:()=>this.inspectTouye()}]:[]),{label:'培养手记',run:()=>this.inspectJourney()},{label:'查看物品',run:()=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingTouye,(a,seq)=>this.command(a,seq))},{label:'上一手详情',disabled:!this.run.lastTrace,run:()=>this.inspectLastTrace()}],
    });dialog.classList.add('touye-target-choice');mountHeroSkillGuide(dialog,this.run);if(!copy.pending)mountHeroDecisionEyes(dialog,'target-choice',this.reducedMotion);
  }
  private confirmTouye(target:TouyeTarget,snapshotToken:string,seq:number,ids:string[],accepted:string):void {
    const cost=r2DiscardCost(this.run),gold=stageNotice(this.run)?.discardGoldCost??0,copy=touyeConfirmationCopy(this.run,ids),targetName=touyeTargetLabel(target,usesTouyeScaling(this.run));
    const dialog=this.dialog.open('押'+targetName+' · 弃'+ids.length+'张',copy.risk+'。\n'+copy.success+'，替代普通×1.15。\n'+copy.qualification+'；接受：'+accepted+'。\n本次实际弃牌：'+ids.map(id=>{const c=this.hand.find(c=>c.id===id)!;return rankLabel(c.rank)+SUIT_SYMBOL[c.suit];}).join(' ')+'。\n花'+cost+'次弃牌'+(gold?'＋'+gold+'金币':'，不另收金币')+'；确认保存后才补牌，不能取消重抽。',[{label:'确认押'+targetName+'并弃'+ids.length+'张',primary:true,run:()=>{if(!this.dialog.active(dialog)||!this.ready||this.run.commandSeq!==seq)return;this.dialog.close(dialog);void this.discardSelected(false,{target,snapshotToken},seq,ids);}}],{closeLabel:'取消 · 不弃牌',guideSteps:{labels:['选要弃的牌','选押注目标','确认补牌'],current:2},summaryBody:'③ 确认押'+targetName+'并补牌',effectBody:'要弃的牌：'+ids.map(id=>{const c=this.hand.find(c=>c.id===id)!;return rankLabel(c.rank)+SUIT_SYMBOL[c.suit];}).join(' ')+'\n弃'+ids.length+'张，补'+copy.refillCount+'张 · 花'+cost+'次弃牌'+(gold?'＋'+gold+'金币':'')+'\n'+copy.risk+'；'+copy.success+'。',collapseRules:true,rulesLabel:'目标与弃牌明细'});mountHeroSkillGuide(dialog,this.run);dialog.classList.add('hero-confirm-dialog');
    mountHeroDecisionEyes(dialog,'confirm-target',this.reducedMotion);
  }
  private inspectErxiang():void {
    const seq=this.run.commandSeq,choice=erxiangChoice(this.run,this.selectionPreview(),this.erxiangTargetId);
    const guide=heroSkillGuide(this.run,this.selectionPreview(),[...this.selectedIds],false,{erxiangTargetId:this.erxiangTargetId});
    const actions=[
      ...choice.candidates.map(({card,label,detail})=>({label:(this.erxiangTargetId===card.id?'已选 ':'')+label,detail,primary:this.erxiangTargetId===card.id,disabled:!this.ready,run:()=>{if(!this.ready||this.run.commandSeq!==seq||!erxiangChoice(this.run,this.selectionPreview()).candidates.some(c=>c.card.id===card.id))return;this.erxiangTargetId=card.id;this.dialog.close();this.refreshSelection();}})),
      ...(this.erxiangTargetId?[{label:'取消本手选牌',run:()=>{this.erxiangTargetId=null;this.dialog.close();this.refreshSelection();}}]:[]),
      {label:'上一手详情',disabled:!this.run.lastTrace,run:()=>this.inspectLastTrace()},
    ];
    const owner=runController(this);
    if(owner&&noviceGuide(this.run,owner.journal)?.step==='skill'&&choice.candidates.length){
      const input=this.aiInput(),selected=[...this.selectedIds];
      const projected=(target:string|null)=>{
        try{
          const preview=previewR2Hand(aiHandScoreInput({...input,score:aiScoreContext(input.score,{erxiangTargetId:target})},selected));
          return handForecastCopy(preview,this.heat,this.stage.targetHeat).range+' 分';
        }catch{return undefined;}
      };
      const plain=projected(null),choices=choice.candidates.map(({card,detail},index)=>{
        const action=actions[index],forecast=projected(card.id);
        return {label:action.label,disabled:action.disabled,run:action.run,detail:forecast?'转后预计 '+forecast:detail};
      });
      const cancel=actions.find(action=>action.label==='取消本手选牌');if(cancel)choices.push({label:'取消技能',disabled:false,run:cancel.run,detail:plain?'不转预计 '+plain:'按原手牌计分'});
      const dialog=this.dialog.open('刘娥技能','',[],{effectBody:(plain?'不转预计 '+plain+'。':'')+(usesErxiangGroup(this.run)?'选一张，同点计分牌的点数一起改加倍率。':'选一张，把它的普通点数改加倍率。')+'回桌后确认出牌。',choices,closeLabel:'返回选牌'});
      dialog.classList.add('novice-hero-dialog');dialog.querySelector<HTMLButtonElement>('.dialog-choice-actions button:not(:disabled)')?.classList.add('novice-focus-action');return;
    }
    const dialog=this.dialog.open(characterForRun(this.run).name+' · '+characterForRun(this.run).passiveName,characterForRun(this.run).passiveDescription,[],{guideSteps:heroOperationSteps(this.run,guide,!!this.erxiangTargetId),summaryBody:guide.step,effectBody:choice.sentence,collapseRules:true,rulesLabel:'计分牌转换细则',closeLabel:'返回选牌',choices:actions.filter(a=>a.label!=='上一手详情'),secondaryActions:actions.filter(a=>a.label==='上一手详情')});mountHeroSkillGuide(dialog,this.run);
  }
  private inspectHeroExplanation():void {
    const guide=heroSkillGuide(this.run,this.selectionPreview(),[...this.selectedIds],this.assistProfile&&assistCandidates(this.assistInput(),r2AssistAvailability(this.run).available).length>0,{erxiangTargetId:this.erxiangTargetId,xiemuBurn:this.xiemuBurn,azaoRelease:this.azaoRelease,amoExile:this.amoExile,assistCount:this.assistIds.length});
    const modal=showHeroExplanation(this.dialog,this.characterId,{run:this.run,guide,status:laohuanRefillRepeats(this.run)&&!usesLaohuanFind(this.run)?undefined:this.presentation?'正在结算；结束后再使用技能。':this.playing?'正在换牌；完成后再使用技能。':!this.ready?'当前进度未保存或只读；可查看说明，暂不能使用。':undefined,closeLabel:'返回牌桌',actions:laohuanRefillRepeats(this.run)&&!usesLaohuanFind(this.run)?[]:[{label:'查看本场技能操作',disabled:!this.ready||this.playing||!!this.presentation,run:()=>this.inspectRole()}]});fitHeroSkillDialog(modal);
  }
  private inspectRole():void {
    if(usesAmoExile(this.run)){this.inspectAmoExile();return;}
    if(this.ready&&this.assistProfile&&this.assistRecommendations.get(this.run,[...this.selectedIds])?.options.length!>1){this.inspectAssistChoices();return;}
    if(usesErxiangHandoff(this.run)){this.inspectErxiang();return;}
    if(usesTouyeWager(this.run)){this.inspectTouye();return;}
    if(this.pendingRefill){this.dialog.close();this.reopenRefill();return;}
    if(usesLaohuanFind(this.run)){this.inspectLaohuanFind();return;}
    if(laohuanRefillRepeats(this.run)){this.inspectHeroExplanation();return;}
    if(usesLaohuanRefill(this.run)&&heroAbilityCue(this.run,undefined,this.run.handOrder.slice(0,1))?.available){this.inspectLaohuan();return;}
    const c=characterForRun(this.run),stage=this.run.stage!,notice=stageNotice(this.run),ability=r2RunModeConfig(this.run).characterAbilityEnabled;
    const challenge=R2_MODE_CATALOG.challenges.find(row=>row.id===this.run.challengeId);
    const xiemu=usesXiemuBurn(this.run)?xiemuChoice(this.run,this.selectionPreview()?.type,this.xiemuBurn):undefined;
    const azao=usesAzaoCharge(this.run)?azaoChoice(this.run,this.selectionPreview()?.type):undefined;
    const roleState=xiemu?xiemu.details:azao?azao.compact+'\n'+azao.hold+'\n默认不释放；在确认出牌前选择，取消不消耗。':!ability?'本次挑战关闭角色被动、初始赠送与押注。':notice?.wagerDisabled?'静场：本场角色计分与押注停用；非计分过关奖励保留。':this.characterId==='xiemu'?(stage.handsLeft===1?'当前为最后一手：倍率 ×2，过关额外 +2 金。':'距离最后一手还有 '+(stage.handsLeft-1)+' 次。'):this.characterId==='touye'?(stage.wagerUsed?'本场押注已用。':stage.wagerSelected?'本手已押注：50% ×2 / 50% ×0.75。':'本场押注未用；默认倍率 ×1.15。'):'';
    const body=(savedXiemuBurn(this.run)?savedXiemuBurn(this.run)+'\n\n':'')+(savedAzaoCharge(this.run)?savedAzaoCharge(this.run)+'\n\n':'')+(challenge?challenge.name+'：'+challenge.description+'\n\n':'')+(xiemu?roleState+'\n'+(ability?c.passiveDescription:''):(ability?c.passiveDescription+'\n':'')+roleState)+'\n'+this.stage.name+'：'+this.stage.intro+'\n'+(notice?.warning?notice.details+'\n':'')+(stage.boss?'本场压轴':'本章压轴预告')+' '+heroText(r2BossText(stage.boss??this.run.boss))+'\n弃牌成本：'+r2DiscardCost(this.run)+(notice?.discardGoldCost?' 次 +1金币':' 次')+'；本场已弃 '+stage.discardsUsed+' 次。\n当前手牌上限 '+stage.handLimit+'，扩容修正后的硬上限14。\n'+(this.run.jokers.some(joker=>joker.definitionId==='c08')?cardDisplayName('c08')+'：普通顺子可用4张，A234合法；同花顺仍须5张。\n':'')+(this.run.safetyNetUsed?'安全网本局已经使用，不会再次触发。':this.run.jokers.some(joker=>joker.definitionId==='f07')?'安全网：耗尽出牌且仍有可用手牌时救场一次，成功过关不触发。':'');
    const guide=heroSkillGuide(this.run,this.selectionPreview(),[...this.selectedIds],this.assistProfile&&assistCandidates(this.assistInput(),r2AssistAvailability(this.run).available).length>0,{xiemuBurn:this.xiemuBurn,azaoRelease:this.azaoRelease,amoExile:this.amoExile,assistCount:this.assistIds.length});
    const actions=[{label:'培养手记',run:()=>this.inspectJourney()},...(xiemu?[...xiemu.choices.map(choice=>({label:this.xiemuBurn===choice.cost?'已选'+choice.label:choice.label,detail:[choice.reason,choice.details].filter(Boolean).join(' · '),primary:this.xiemuBurn===choice.cost,disabled:!this.ready||!choice.available,run:()=>{if(!this.ready||!xiemuChoice(this.run,this.selectionPreview()?.type).choices.find(c=>c.cost===choice.cost)?.available)return;this.xiemuBurn=choice.cost;this.dialog.close();this.updateControls();}})),...(this.xiemuBurn?[{label:'取消本手支付',run:()=>{this.xiemuBurn=0;this.dialog.close();this.updateControls();}}]:[])]:[]),...(azao?[{label:azaoReleaseLabel(azao,this.azaoRelease),primary:true,disabled:!this.ready||(!this.azaoRelease&&!azao.available),run:()=>{if(!this.ready||!azaoChoice(this.run,this.selectionPreview()?.type).available){this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;this.dialog.close();this.updateControls();return;}this.azaoRelease=!this.azaoRelease;this.dialog.close();this.updateControls();}}]:[]),{label:'查看物品',run:()=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingRefill&&!this.pendingTouye,(a,seq)=>this.command(a,seq))},{label:'上一手详情',disabled:!this.run.lastTrace,run:()=>this.inspectLastTrace()},...(this.run.program?[{label:'本章节目单',run:()=>showPrograms(this.dialog,this.run,this.ready&&!this.pendingTouye,(a,seq)=>this.command(a,seq))}]:[]),...(this.characterId==='touye'?[{label:notice?.wagerDisabled?'本场不能押注':stage.wagerSelected?'取消本手押注':'押注本手',disabled:!this.ready||stage.wagerUsed||notice?.wagerDisabled,run:async()=>{await this.command({type:'SetWager',enabled:!stage.wagerSelected});if(this.dialog.active(dialog))this.inspectRole();}}]:[])];
    const auxiliary=new Set(['培养手记','查看物品','上一手详情','本章节目单']);
    const choices=actions.filter(a=>!auxiliary.has(a.label));
    if(this.assistProfile)choices.push({label:'查看主手与助攻组合',primary:true,disabled:!this.ready||!r2AssistAvailability(this.run).available,run:()=>this.inspectCandidates()});
    const dialog=this.dialog.open(c.name+' · '+c.passiveName,body,[],{guideSteps:heroOperationSteps(this.run,guide,!!(this.xiemuBurn||this.azaoRelease||this.assistIds.length)),summaryBody:guide.step,effectBody:guide.effect,collapseRules:true,rulesLabel:'技能与本场细则',closeLabel:'返回牌桌',choices,secondaryActions:actions.filter(a=>auxiliary.has(a.label)),portrait:{url:portraitURL(c.id),alt:c.name}});mountHeroSkillGuide(dialog,this.run);
  }
  private inspectJoker(id:string):void {
    const j=this.run.jokers.find(j=>j.instanceId===id);if(!j)return;const d=this.jokerDefinition(j.definitionId),index=this.run.jokers.indexOf(j),art=jokerArtUrl(d.id),artKey=jokerArtKey(d.id),rarity=JOKER_RARITY[d.rarity];
    const move=async(delta:number)=>{const current=this.run.jokers.map(j=>j.instanceId),ids=reorderJokerIds(current,id,current.indexOf(id)+delta);if(ids===current)return;await this.command({type:'ReorderJokers',ids});if(this.dialog.active(dialog))this.inspectJoker(id);};
    const notice=stageNotice(this.run),reason=this.jokerRestriction(j),restriction=reason?'\n'+reason:'';
    const ability=this.jokerAbility(j,this.selectionPreview()),growth=groupGrowthCausality(this.run,j);
    const body=ability?rarity.label+restriction+'\n'+jokerExtraBonusCopy(j.edition,{definitionId:d.id}).detail+'\n第 '+(index+1)+' 槽'+(notice?.jokerScoreDirection==='right-to-left'?' · 从右向左结算':' · 从左向右结算')+'。\n用下方按钮调序；出售须在商店确认。':rarity.symbol+' '+rarity.label+' · 当前 '+this.jokerValue(j)+restriction+'\n'+jokerExtraBonusCopy(j.edition,{definitionId:d.id}).detail+'\n'+d.description+r2JokerExtraHelp(d)+'\n当前实例：'+r2JokerStateText(j,d)+'\n第 '+(index+1)+' 槽'+(notice?.jokerScoreDirection==='right-to-left'?' · 唐宋牌计分从右向左':' · 唐宋牌计分从左向右')+'；长按后拖动可调序，出售只在商店确认。';
    const dialog=this.dialog.open(d.name,body,[
      ...(growth?[{label:'加成从哪来',disabled:!this.ready,run:()=>{const saved=groupGrowthCausality(this.run,j);if(saved)this.dialog.open(saved.title,saved.body);}}]:[]),
      {label:'左移',disabled:!this.ownedReady||index===0,run:()=>move(-1)},{label:'右移',disabled:!this.ownedReady||index===this.run.jokers.length-1,run:()=>move(1)},
    ],{rarity:d.rarity,artLoad:{status:jokerArtLoadState(this,d.id).status,readStatus:()=>jokerArtLoadState(this,d.id).status,retry:()=>retryJokerArt(this,[d.id],()=>{this.dialog.refreshArtLoad();if(!this.presentation&&!this.playing)this.render();})},ability,collapseRules:!!ability,...(ability?{editionBody:jokerExtraBonusCopy(j.edition,{definitionId:d.id}).detail+(restriction?' · '+(this.presentation?'本手暂停':'当前暂停'):'')} :{}),...(j.definitionId==='f09'?{f09:{inactive:!!restriction,bodyInactive:this.presentation?ability?.bodyActive===false:(this.run.stage?.discardsUsed??0)>0,reduced:this.reducedMotion,alignedLayers:jokerArtAlignedLayers(j.definitionId),reason:restriction||undefined}}:{}),...(art?{portrait:{url:art,thumbnailUrl:jokerArtPreviewUrl(d.id),alt:d.name+'完整卡面',layout:'card' as const,caption:d.name}}:{})});
    markRouteDetail(dialog,routeFitCue(this.run,'jokers',d.id,j.instanceId));
    if(!artKey||!this.textures.exists(artKey))this.attachJokerFallback(dialog,d.id);
  }
  private attachJokerFallback(dialog:HTMLDialogElement,definitionId:string):void {
    const face=this.add.container(),paper=this.add.graphics().fillStyle(0xfff7e5).fillRoundedRect(0,0,240,336,10).lineStyle(3,0xb69866).strokeRoundedRect(2,2,236,332,10);
    face.add([paper,this.add.text(120,14,this.jokerDefinition(definitionId).name,{fontFamily:UI_FONT,fontSize:'20px',color:'#203744'}).setOrigin(.5,0)]);
    drawJokerMotif(this,face,definitionId,120,166,192,this.jokerDefinition(definitionId));
    const image=this.add.renderTexture(0,0,240,336).setVisible(false);image.draw(face);face.destroy();
    image.snapshot(snapshot=>{if(snapshot instanceof HTMLImageElement)this.dialog.attachCardArt(dialog,snapshot.src,this.jokerDefinition(definitionId).name+'机制示意卡面','mechanism');image.destroy();});
  }
  private inspectDeck():void {
    if(this.scene.isActive())showDeckInspection(this.dialog,this.run);
  }
  private async command(action:import('../domain/run').Action,expectedSeq?:number):Promise<boolean> {
    if(!this.ready)return false;this.clearHover();this.cancelAiCandidates();this.playing=true;const lifecycle=this.lifecycle,intent=++this.intent;this.updateControls();
    const pendingDrag=action.type==='ReorderJokers'&&this.ownedDrag?.saving?this.ownedDrag:undefined,inputEnabled=pendingDrag?this.input.enabled:true;
    if(pendingDrag){
      this.input.enabled=false;pendingDrag.pending();
      const owner=runController(this);
      if(action.type==='ReorderJokers'&&this.run.mode==='tutorial'&&owner&&!owner.guidedOpeningSuppressed)
        attemptNoviceOwnedReorder(this.run,owner.journal,noviceGuide(this.run,owner.journal),action.ids);
    }
    let reorderSaved=false,reorderReceipt:string|undefined;const haptic=this.placementHaptic;
    const focusedId=this.hand[this.focusIndex]?.id,beforeTool=this.run,toolOwner=action.type==='UseConsumable'?this.dialog.current:undefined;
    const beforeGold=this.run.gold,beforeDiscards=this.run.stage?.discardsLeft,beforeHand=this.hand,used=action.type==='UseConsumable'?this.run.consumables.find(item=>item.instanceId===action.instanceId):undefined;
    try {
      const result=await dispatchRun(this,action,expectedSeq);if(!this.alive(lifecycle,intent))return false;
      if(!result.ok){if(pendingDrag){this.statusMessage=result.code==='save-failed'?'排序未保存 · 已恢复保存顺序 · 菜单重试':'排序未提交 · 已恢复保存顺序';return false;}this.statusMessage=result.code==='stale-sequence'?'预览已过期，请重新打开；本次没有消耗物品或资源。':'操作未提交：'+result.code;return false;}
      this.run=result.state;this.refreshToolInventory();this.statusMessage='';
      if(pendingDrag){reorderSaved=true;if(!result.duplicate)reorderReceipt=result.receipt.commandId;this.statusMessage='顺序已保存';this.audio.select();}
      if(action.type==='ReorderJokers'&&!isOrderReversedForRun(this.run)&&findSuboptimalJokerOrder(beforeTool)&&!findSuboptimalJokerOrder(this.run))gentleHintsStore.acknowledgeOrder();
      if(action.type==='ReorderHand'){if(focusedId)this.focusIndex=Math.max(0,this.run.handOrder.indexOf(focusedId));this.showFocusedCard();this.renderHand();}
      else if(action.type==='ReorderJokers'&&!pendingDrag||action.type==='DestroyConsumable'||action.type==='DestroyLongTermItem')this.render();
      if(used){
        this.toolHand=beforeHand;
        const info=toolInfo(used.definitionId);this.audio.toolUse(info.family);this.effects.clear();
        this.effects.enqueue(async context=>{
          const p=this.view.layout.scoreBoard,effects=[this.floatNote(info.name,p.x+p.width/2,p.y+p.height/2,'#ffe3ae',400,context)];
          const usedEvent=result.events.find((event):event is Extract<DomainEvent,{type:'consumable-used'}>=>event.type==='consumable-used');
          const sourceIds=new Set([...(usedEvent?.targetIds??[]),...(usedEvent?.destroyedCardIds??[]),...(usedEvent?.destroyedJokerIds??[])]);
          for(const id of sourceIds){const card=this.cardViews.find(view=>view.card.id===id);if(card)effects.push(this.focusSource(card.container,card.background,T.brass,false,380,context));const joker=this.jokerViews.get(id),frame=joker?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;if(joker&&frame)effects.push(this.focusSource(joker,frame,T.brass,false,380,context));}
          await Promise.all(effects);
        });
        this.effects.enqueue(async context=>{
          this.toolHand=undefined;this.render();const effects:Promise<void>[]=[];
          if(this.run.gold!==beforeGold)effects.push(this.rollGold(beforeGold,this.run.gold,350,context));
          if(beforeDiscards!==undefined&&this.run.stage?.discardsLeft!==beforeDiscards)effects.push(this.pulseResource('discard',beforeDiscards,context,this.run.stage?.discardsLeft));
          await Promise.all(effects);
        });
        try{await this.effects.drain();}catch{this.statusMessage='效果已保存，效果动画已停止。';}
        if(this.alive(lifecycle,intent)){this.toolHand=undefined;this.render();if(action.type==='UseConsumable'&&!result.duplicate&&toolOwner&&this.dialog.active(toolOwner))showSavedToolResult(this.dialog,beforeTool,this.run,action,this.reducedMotion);}
      }
      return true;
    }
    finally{if(this.alive(lifecycle,intent)){
      this.playing=false;
      if(pendingDrag){pendingDrag.capture();this.ownedDrag=undefined;this.input.enabled=inputEnabled;this.render();pendingDrag.settle(reorderSaved,reorderReceipt?()=>{if(this.alive(lifecycle,intent))haptic?.saved('placement',reorderReceipt!);}:undefined);if(!reorderReceipt)haptic?.cancel();}
      this.refreshSelection();
    }}
  }
  /** FLIP slide: after a committed reorder, cards glide from their old seats to the new order. */
  private slideHandFrom(previous:Map<string,{x:number;y:number}>):void {
    if(this.reducedMotion||this.presentation)return;
    this.cardViews.forEach((view,i)=>{
      const from=previous.get(view.card.id);if(!from)return;
      const rest={x:view.container.x,y:view.container.y};
      if(Math.hypot(from.x-rest.x,from.y-rest.y)<3)return;
      this.tweens.killTweensOf(view.container);
      view.container.setPosition(from.x,from.y);
      this.tweens.add({targets:view.container,x:rest.x,y:rest.y,duration:190,delay:i*14,ease:'Sine.easeInOut'});
    });
  }
  private handPositions():Map<string,{x:number;y:number}> {
    return new Map(this.cardViews.map(view=>[view.card.id,{x:view.container.x,y:view.container.y}]));
  }
  private activeNoviceHandLesson():NoviceHandLesson|undefined {
    const owner=runController(this);
    if(!owner||owner.guidedOpeningSuppressed||owner.state.runId!==this.run.runId||!noviceGuideEnrolled(this.run))return;
    if(this.noviceHandLesson?.runId!==this.run.runId)this.noviceHandLesson=new NoviceHandLesson(this.run.runId);
    return this.noviceHandLesson;
  }
  private observeNoviceHandGesture(update:HandSelectionUpdate):void {
    if(update.phase==='pending')this.noviceHandStart=[...this.selectedIds];
    if(update.phase==='committed'&&update.visitedIds.length>=2&&this.noviceHandStart&&this.run.mode==='tutorial'&&this.run.stage?.index===0){
      const owner=runController(this),lesson=this.activeNoviceHandLesson();
      if(owner&&lesson)lesson.recordSweep(update,this.noviceHandStart,owner.journal);
    }
    if(['committed','interrupted','cancelled'].includes(update.phase))this.noviceHandStart=undefined;
  }
  private async sortWithLesson(mode:HandSort):Promise<void> {
    const lesson=this.run.mode==='tutorial'&&this.run.stage?.index===0?this.activeNoviceHandLesson():undefined;
    if(!lesson)return this.sortHand(mode);
    const owner=runController(this),before=this.run,lifecycle=this.lifecycle;
    if(!owner||!this.ready||this.presentation||before.phase!=='await-input')return;
    await this.sortHand(mode);
    if(this.lifecycle!==lifecycle||runController(this)!==owner||this.run!==owner.state||this.run===before)return;
    const receipt=owner.journal.at(-1);
    if(receipt?.expectedSeq===before.commandSeq&&receipt.runId===before.runId&&receipt.action.type==='ReorderHand'){
      lesson.recordSort(mode,receipt);
    }
  }
  private async sortHand(mode:'rank'|'suit'):Promise<void> {
    if(!this.ready||this.presentation||this.run.phase!=='await-input')return;
    this.handInput?.cancel();this.view.cancelInteraction();
    this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;this.selectedIds.clear();this.assistIds=[];this.assistPage=0;this.candidateGhost=undefined;this.candidateUndo=undefined;this.aiCursor=undefined;this.statusMessage='';
    this.refreshSelection();
    const cards=[...this.hand].sort((a,b)=>mode==='rank'?b.rank-a.rank||SUITS.indexOf(a.suit)-SUITS.indexOf(b.suit):SUITS.indexOf(a.suit)-SUITS.indexOf(b.suit)||b.rank-a.rank);
    const before=this.handPositions();
    if(await this.command({type:'ReorderHand',ids:cards.map(c=>c.id)})){this.statusMessage=(mode==='rank'?'点数':'花色')+'已排序';this.slideHandFrom(before);this.updateControls();this.showHandHint();}
  }
  private readonly stopHandHint=():void=>{
    this.handHintTimer?.remove();this.handHintTimer=undefined;
    if(!this.handHint)return;this.handHint=false;
    if(this.controlsLive&&this.statusText?.active&&this.scene.isActive())this.updateControls();
  };
  private readonly hintVisibility=()=>{if(document.hidden){if(this.presentation)this.fastForward();else if(this.heroClimax||this.refillPresentation)this.effects.clear();this.stopHandHint();this.handInput?.cancel('blur');this.candidateGhost=undefined;this.candidates.dispose();this.aiCandidates.dispose();this.aiCursor=undefined;}else if(this.run?.phase==='await-input'&&!this.playing&&!this.presentation&&this.scene.isActive())this.refreshSelection();};
  private showHandHint(claim=true):void {
    if(!this.view||!this.ready||this.handHint)return;
    const cards=this.view.layout.cards.filter(card=>card.visible);if(cards.length<2||claim&&!this.sweepHint.claim())return;
    this.handHint=true;this.updateControls();
    this.handHintTimer=this.time.delayedCall((this.reducedMotion?3000:1860)*gameSession().speed,this.stopHandHint);
  }
  private async moveHandCard(id:string,delta:-1|1):Promise<void> {const ids=[...this.run.handOrder],from=ids.indexOf(id),to=from+delta;if(from<0||to<0||to>=ids.length)return;const before=this.handPositions();ids.splice(from,1);ids.splice(to,0,id);if(await this.command({type:'ReorderHand',ids}))this.slideHandFrom(before);}
  private liftOwned(id:string,x:number,y:number):void {
    if(!this.ownedReady)return;this.clearHover();this.stopHandHint();
    this.placementHaptic?.cancel();this.placementHaptic=Haptics.shared.createScope(this.hapticLife?.signal);
    for(const art of this.jokerViews.values())this.tweens.killTweensOf(art);
    this.ownedDrag=new OwnedJokerDragVisual(this,id,this.run.commandSeq,{x,y},()=>({root:this.view.root,arts:this.jokerViews,slots:this.view.layout.slots,ids:this.run.jokers.map(j=>j.instanceId),hint:this.statusText}),()=>this.reducedMotion);
    const owner=runController(this);
    if(this.run.mode==='tutorial'&&owner&&!owner.guidedOpeningSuppressed)recordNoviceOwnedLift(this.run,owner.journal,noviceGuide(this.run,owner.journal));
  }
  private cancelOwned():void {
    const drag=this.ownedDrag;if(!drag||drag.saving)return;
    this.ownedDrag=undefined;this.placementHaptic?.cancel();drag.cancel();if(this.controlsLive)this.updateControls();
  }
  private dropOwned(id:string,x:number,y:number):void {
    const drag=this.ownedDrag,current=this.run.jokers.map(j=>j.instanceId),to=ownedJokerDropIndex(this.view.layout.slots,current.length,x,y),ids=reorderJokerIds(current,id,to);
    if(!this.ownedReady||drag?.id!==id||ids===current){this.cancelOwned();return;}
    drag.preview(x,y);drag.pending();void this.command({type:'ReorderJokers',ids},drag.seq);
  }

  /** Denied actions shake the offending card instead of only showing text. */
  private wiggleCard(view:CardView,index:number):void {
    if(this.reducedMotion||!view.container.active)return;
    const base=view.container.angle;
    this.tweens.killTweensOf(view.container);
    this.tweens.add({targets:view.container,angle:base+3.4,duration:52,yoyo:true,repeat:3,ease:'Sine.easeInOut',onComplete:()=>this.restingCard(view,index,true)});
  }

  private applyHandSelection(update:HandSelectionUpdate):void {
    if(update.phase==='pending'&&!this.assistGestureStart)this.assistGestureStart={assistIds:[...this.assistIds],skill:this.chosenHeroDraft()};
    const restore=update.phase==='cancelled'?this.assistGestureStart:undefined;
    if(restore){this.assistIds=restore.assistIds;Object.assign(this,restore.skill);}
    if(['committed','interrupted','cancelled'].includes(update.phase))this.assistGestureStart=undefined;
    const previous=this.selectedIds,next=new Set(update.selectedIds),changed=previous.size!==next.size||[...previous].some(id=>!next.has(id));
    this.statusMessage=update.limitReached?'最多选 '+this.selectionLimit+' 张':'';
    if(!changed){if(update.limitReached)this.updateControls();return;}
    const endedUndo=!!this.candidateUndo;this.aiCursor=undefined;this.candidateUndo=undefined;this.candidateGhost=undefined;
    if(!restore){this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;}
    this.selectedIds=next;this.validateAssistSelection();if(endedUndo&&!update.limitReached&&this.statusMessage!=='主手或可用条件已变化，助攻已取消')this.statusMessage='已手动改选，换组撤销已结束';
    const changedViews=this.cardViews.filter(view=>previous.has(view.card.id)!==next.has(view.card.id));changedViews.forEach(view=>this.revealCard(view));
    if(update.phase!=='cancelled'){if(update.mode==='select')this.audio.select();else this.audio.deselect();}
    // Batch a fast crossing into one preview; no rules command, RNG or save is touched.
    this.refreshSelection(update.phase==='committed'&&changedViews.length===1?changedViews[0].card.id:undefined);
  }

  private clearHandDraft():boolean {
    if(!this.ready||this.presentation||(!this.selectedIds.size&&!this.assistIds.length))return false;
    this.aiCursor=undefined;this.candidateUndo=undefined;this.candidateGhost=undefined;
    this.assistIds=[];this.assistPage=0;this.selectedIds.clear();
    this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;
    this.statusMessage='已撤选';this.audio.deselect();this.refreshSelection();return true;
  }
  /** Rules decide whether the player's previous idea is offered; layout and number length never do.
   * Scored by the same public preview without optional skills. An unreadable estimate only drops the comparison. */
  private recallable():{ids:readonly string[];name:string;preview?:ScorePreview}|undefined {
    const ids=this.draftTrail.compared;
    if(!ids||this.pendingRefill||ids.length>this.selectionLimit||noviceGuideEnrolled(this.run)&&this.run.stageIndex<=1||ids.length===this.selectedIds.size&&ids.every(id=>this.selectedIds.has(id))||ids.some(id=>!this.run.handOrder.includes(id)))return;
    if(this.recallEstimate?.run!==this.run||this.recallEstimate.ids!==ids){
      this.recallEstimate={run:this.run,ids};
      const input=this.aiInput(),score=aiScoreContext(input.score,{laohuanFindRank:null,amoExile:false,erxiangTargetId:null,azaoRelease:false,xiemuBurn:0,assistIds:[]});
      try{this.recallEstimate.preview=previewR2Hand(aiHandScoreInput({...input,score},ids));}catch{/* The numeric limits of a preview do not make the cards unplayable. */}
      const context=r2ScoreContext(this.run,this.hand,[...ids]);
      this.recallEstimate.name=HAND_LABELS[r2SelectionFacts({hand:this.hand,selectedIds:[...ids],disabledIds:this.run.stage!.disabledIds,jokers:this.run.jokers,definitions:this.jokerDefinitions,handRules:context.handRules,ordinaryPointsSuppressedIds:context.ordinaryPointsSuppressedIds}).type];
    }
    const {name,preview}=this.recallEstimate;return name?{ids,name,preview}:undefined;
  }
  private recallDraft():void {
    const draft=this.recallable();if(!this.ready||this.presentation||this.refillHidden||!draft)return;
    this.applyHandSelection({phase:'committed',pointerId:-1,mode:'select',selectedIds:this.hand.filter(c=>draft.ids.includes(c.id)).map(c=>c.id),visitedIds:[...draft.ids],limitReached:false});
  }
  private markDraftJokers(estimate?:ScorePreview):void {
    const marks=estimate&&draftMarks(estimate);
    for(const [id,view] of this.jokerViews)paintJokerDraftMark(this,view,marks&&(marks.get(id)??(['unmet','limited'].includes(view.getData('selectionReadiness'))?'idle':undefined)),!this.reducedMotion);
  }
  /** Scoring starts from the same idle cards; each scoring card earns its mark when its saved event lands. */
  private holdIdleJokers():void {
    for(const view of this.jokerViews.values())if(view.getData('draftMarkKey')!=='"idle"')paintJokerDraftMark(this,view,undefined,false);
  }
  private landJokerMark(event:ScoreEvent):void {
    const events=this.presentation?.score.events,view=event.sourceType==='joker'?this.jokerViews.get(event.sourceInstanceId):undefined;if(!events||!view)return;
    const mark=draftMarks({breakdown:{events:events.slice(0,events.findIndex(e=>e.eventId===event.eventId)+1)},randomEffects:[]}).get(event.sourceInstanceId);
    if(mark)paintJokerDraftMark(this,view,mark,false);
  }
  private toggleCard(id:string):void {
    if(!this.ready||this.refillHidden)return;
    const selected=new Set(this.selectedIds),removing=selected.delete(id);
    if(!removing&&selected.size>=this.selectionLimit){
      this.statusMessage='最多选 '+this.selectionLimit+' 张';this.audio.invalid();
      const index=this.cardViews.findIndex(v=>v.card.id===id);if(index>=0)this.wiggleCard(this.cardViews[index],index);
      this.updateControls();return;
    }
    if(!removing)selected.add(id);
    this.applyHandSelection({phase:'committed',pointerId:-1,mode:removing?'deselect':'select',
      selectedIds:this.hand.filter(c=>selected.has(c.id)).map(c=>c.id),visitedIds:[id],limitReached:false});
  }

  private alive(lifecycle:number,intent:number):boolean {return lifecycle===this.lifecycle&&intent===this.intent&&this.scene.isActive();}
  private waitHeroSubject(context:EffectContext):Promise<void>{
    return new Promise(resolve=>{
      let start:number|undefined;
      const finish=()=>{this.events.off('update',tick);context.signal.removeEventListener('abort',finish);resolve();};
      const tick=()=>{
        const now=performance.now();
        if(start===undefined){start=now;this.heroClimax?.group.setData('subjectVisibleAt',now);}
        else if(now-start>=1000){this.heroClimax?.group.setData('subjectHoldMs',now-start);finish();}
      };
      if(context.signal.aborted){resolve();return;}
      this.events.on('update',tick);context.signal.addEventListener('abort',finish,{once:true});
    });
  }

  private wait(ms:number,context:EffectContext):Promise<void> {
    if(ms<=0||context.signal.aborted)return Promise.resolve();
    // Scene Clock clamps low-FPS deltas; presentation waits share the animation clock.
    return this.animate({targets:{t:0},t:1,duration:ms},context);
  }

  private animate(config:Phaser.Types.Tweens.TweenBuilderConfig,context:EffectContext):Promise<void> {
    return new Promise(resolve=>{
      if(context.signal.aborted){resolve();return;}
      const finish=()=>{context.signal.removeEventListener('abort',cancel);resolve();};
      const tween=this.tweens.add({...config,onComplete:finish}),cancel=()=>{tween.remove();finish();};
      context.signal.addEventListener('abort',cancel,{once:true});
    });
  }

  private animateRole(note:string,duration:number,context:EffectContext,beat?:ScoreBeat,impact?:Promise<void>):Promise<void> {
    // The score caption already owns this event's source/effect. Keep the HUD's
    // saved skill state intact while that same event animates the avatar.
    const frame=this.roleFrame;if(!this.presentation&&(this.view.layout.mode!=='portrait'||!usesErxiangHandoff(this.run)&&!usesAzaoCharge(this.run)&&!usesXiemuBurn(this.run)&&!usesLaohuanRefill(this.run)))this.roleText.setText(note);this.fitHudReadouts();frame.setFillStyle(T.brass,.16).setStrokeStyle(4,T.brass);
    return this.focusSource(this.roleAvatar,frame,T.brass,true,duration,context,beat,impact).then(()=>{if(frame.active)frame.setFillStyle(T.brass,0).setStrokeStyle(1,T.brass,.6);});
  }

  private animateJoker(joker:Pick<ScoreEvent,'sourceInstanceId'|'operation'>,duration:number,context:EffectContext,beat?:ScoreBeat,impact?:Promise<void>):Promise<void> {
    const view=this.jokerViews.get(joker.sourceInstanceId);if(!view)return this.wait(duration,context);
    const art=view.getData('f09-art') as Phaser.GameObjects.Container|undefined;art?.setData('f09-trigger',true);if(art&&!this.presentation)(view.getData('valueLabel') as Phaser.GameObjects.Text).setText('触发 ×1.5');
    const motion=this.presentation&&ownedJokerMotionCue(this.presentation.score,joker);
    if(motion){const presentation=this.presentation!,speed=gameSession().speed,durationMs=ownedJokerMotionDuration(motion.tier,beat,speed)/speed;
      const l=this.view.layout;
      return playOwnedJokerScoreMotion(this,view,motion,{context,arrival:impact??Promise.resolve(),beat,speed,portrait:l.mode==='portrait',liftRoom:ownedJokerLiftRoom(view,l.mode==='portrait'?l.hud.y+l.hud.height+2:4),reducedMotion:this.reducedMotion||presentation.replay,onPhase:phase=>{
        if(phase==='rebound'&&(beat?.phrase?.paired??true)&&!this.reducedMotion&&!presentation.replay&&!context.signal.aborted){const event=presentation.score.events.find(e=>e.eventId===motion.eventId)!;
          if(numberImpact(event,this.stage.targetHeat)&&beat)this.consumeScorePerformance(event,'rebound',{...beat,impact:durationMs*(1-OWNED_SOURCE_REBOUND)*speed},context);
          else this.audio.scoreRebound(presentation,motion.eventId,{durationMs:durationMs*(1-OWNED_SOURCE_REBOUND),signal:context.signal});}
      }}).finally(()=>art?.setData('f09-trigger',false));
    }
    const frame=view.getData('frame') as Phaser.GameObjects.Rectangle,multiply=joker.operation==='multiply-multiplier'||joker.operation==='read-coefficient';frame.setStrokeStyle(1,T.brass,.5);
    return this.focusSource(view,frame,multiply?T.red:T.brass,multiply,duration,context,beat,impact).then(()=>{art?.setData('f09-trigger',false);if(art&&view.active)(view.getData('valueLabel') as Phaser.GameObjects.Text).setText('×1.5');if(frame.active)frame.setStrokeStyle(2,Number(view.getData('frameColor')));});
  }
  private async focusSource(source:Phaser.GameObjects.Container,frame:Phaser.GameObjects.Rectangle,color:number,strong:boolean,duration:number,context:EffectContext,beat?:ScoreBeat,impact?:Promise<void>):Promise<void> {
    if(context.signal.aborted)return;
    this.tweens.killTweensOf(source);
    if(this.reducedMotion){
      if(source.getData('cardFace')){
        const width=frame.width,height=frame.height,glow=this.add.graphics().lineStyle(2,color,.95).strokeRoundedRect(-width/2-1,-height/2-1,width+2,height+2,Math.min(7,width*.09));source.addAt(glow,1);
        try{if(impact)await impact;await this.wait(beat?.impact??duration,context);}finally{glow.destroy();}return;
      }
      const line={width:frame.lineWidth,color:frame.strokeColor,alpha:frame.strokeAlpha};frame.setStrokeStyle(4,color,1);
      try{if(impact)await impact;await this.wait(beat?.impact??duration,context);}finally{if(frame.active)frame.setStrokeStyle(line.width,line.color,line.alpha);}return;
    }
    const rest={y:source.y,angle:source.angle,scaleX:source.scaleX,scaleY:source.scaleY},width=frame.width,height=frame.height,top=frame.getBounds().y,slotLocked=[...this.jokerViews.values()].includes(source),lift=slotLocked?0:Math.min(strong?16:12,height*.14,Math.max(0,top-8)*.5),factor=slotLocked?1:top<24?1.035:strong?1.1:1.055,glow=this.add.graphics();
    glow.fillStyle(color,.2).fillRoundedRect(-width/2-5,-height/2-5,width+10,height+10,7);
    glow.lineStyle(strong?3:2,0x80551f,.85).strokeRoundedRect(-width/2-3,-height/2-3,width+6,height+6,6);source.addAt(glow,0);
    try {
      if(beat){
        const rise=Math.min(180,beat.windup);
        await this.animate({targets:source,y:rest.y-lift*.6,angle:rest.angle,scaleX:rest.scaleX*factor,scaleY:rest.scaleY*factor,duration:rise,ease:'Sine.easeOut'},context);
        await (impact??this.wait(Math.max(0,beat.windup+beat.flight-rise),context));
        if(context.signal.aborted)return;
        // Source impact happens at the same point as the incoming packet / number / sound.
        await this.animate({targets:source,angle:rest.angle+(slotLocked?0:strong?5:3),duration:beat.impact/5,yoyo:true,repeat:1,ease:'Sine.easeInOut'},context);
        await this.animate({targets:source,...rest,duration:beat.impact/5,ease:'Sine.easeOut'},context);
        return;
      }
      await this.animate({targets:source,y:rest.y-lift,angle:slotLocked?rest.angle:strong?-5:-3,scaleX:rest.scaleX*factor,scaleY:rest.scaleY*factor,duration:duration*.2,ease:'Back.easeOut'},context);
      if(context.signal.aborted)return;
      await this.animate({targets:source,angle:slotLocked?rest.angle:strong?4:2,duration:duration*.075,yoyo:true,ease:'Sine.easeInOut'},context);
      await this.wait(duration*.4,context);
      await this.animate({targets:source,...rest,duration:duration*.25,ease:'Sine.easeOut'},context);
    } finally {glow.destroy();if(source.active)source.setY(rest.y).setAngle(rest.angle).setScale(rest.scaleX,rest.scaleY);}
  }

  private previewSelection(preview?:HandPreview):void {
    this.stopScoreFire();this.breakdownText.setText('').setVisible(false);
    this.scoreLabels.forEach(label=>label.setVisible(false));
    this.view.root.list.filter(o=>o.name.startsWith('score/formula-')).forEach(o=>(o as Phaser.GameObjects.Text).setVisible(false));
    [this.scoreHeat,this.scoreMult,this.scoreTotal].forEach(text=>text.setText('').setData('fullText','').setData('eventId',undefined).setData('eventPhase',undefined).setVisible(false));
    (this.view.root.list.find(o=>o.name==='score/total-pedestal') as Phaser.GameObjects.Graphics|undefined)?.setVisible(false);
    const l=this.view.layout,score=l.scoreBoard;
    this.draftPanel?.hide();
    this.resultText.setData('scoreSourceProcess',undefined).setData('fullText',undefined).setData('fittedText',undefined);
    const challenge=opponentChallenge(this.run,preview?.type);
    this.resultText.setVisible(true).setData('opponentSelection',challenge);
    if(this.noviceKeeps?.length&&this.noviceKeeps.every(id=>this.run.handOrder.includes(id))&&this.draftPanel){
      this.markDraftJokers();this.draftPanel.showExchange(this.resultText,this.noviceKeeps.length,this.selectedIds.size,
        this.noviceKeeps.filter(id=>this.selectedIds.has(id)).length,this.ready,idlePlayedArea(l).y);
      return;
    }
    if(preview&&this.draftPanel){
      const ids=[...this.selectedIds],key=JSON.stringify([ids,this.assistIds,this.chosenHeroDraft()]);
      if(this.draftEstimate?.run!==this.run||this.draftEstimate.key!==key){
        const input=this.aiInput();
        try{
          const estimate=previewR2Hand(aiHandScoreInput(input,ids));
          const plain=usesErxiangGroup(this.run)&&this.erxiangTargetId
            ?previewR2Hand(aiHandScoreInput({...input,score:aiScoreContext(input.score,{erxiangTargetId:null})},ids)):undefined;
          this.draftEstimate={run:this.run,key,estimate,plain};
        }catch(error){
          const reason=error instanceof Error?error.message:'';
          const unavailable=['numeric-length-limit','event-limit','resource-overflow'].includes(reason)?'本手预览超出计分上限':'请调整选牌或技能后查看预计得分';
          this.draftEstimate={run:this.run,key,unavailable};
        }
      }
      const {estimate,plain,unavailable}=this.draftEstimate,copy=estimate&&handForecastCopy(estimate,this.heat,this.stage.targetHeat);
      const off=preview.scoringIds.length-preview.activeScoringIds.length;
      const roles=preview.activeScoringIds.length+'计分'+(preview.accompanyingIds.length?' · '+preview.accompanyingIds.length+'随出':'')+(off?' · '+off+'失效':'');
      const title=challenge?.selection??HAND_LABELS[preview.type];
      const prefix=bossSuitRescueActive(this.run.stage)?'解封本手预计 ':plain?'预计转后 ':'预计 ';
      const amount=copy?prefix+copy.range+'分'+(plain?' · 不转 '+handForecastCopy(plain,this.heat,this.stage.targetHeat).range:''):unavailable!;
      this.draftPanel.show(this.resultText,{name:title,roles,amount,forecast:copy,landingTop:idlePlayedArea(l).y,ready:this.ready,rescueLabel:this.bossSuitRescuePreview,recall:this.recallable()});
      this.markDraftJokers(estimate);
      return;
    }
    this.markDraftJokers();
    const remaining=BigInt(this.stage.targetHeat)-BigInt(this.heat),hands=BigInt(Math.max(1,this.handsLeft));
    const pace=remaining>0n?(remaining+hands-1n)/hands:0n;
    this.resultText.setText(challenge?'回音墙 · 目标 '+heatText(challenge.target):this.handsLeft===1?'最后一手 · 还需 '+heatText(String(pace))+' 分':'每手约需 '+heatText(String(pace))+' 分');
    fitScoreLine(this.resultText,{x:score.x+10,y:score.y+(score.height<90?4:7),width:score.width-20-(this.bossSuitRescueButton?this.rescueWidth+10:0),height:score.height<90?18:30},score.height<90?18:24);
    if(l.pc&&!this.bossSuitRescueButton){
      this.scoreLabels.forEach((label,i)=>label.setText(['筹码','倍率','本手得分'][i]).setVisible(true));
      [this.scoreHeat,this.scoreMult,this.scoreTotal].forEach(text=>text.setText('—').setData('fullText','—').setVisible(true));
      this.view.root.list.filter(o=>o.name.startsWith('score/formula-')).forEach(o=>(o as Phaser.GameObjects.Text).setVisible(true));
      this.fitScoreReadouts();
    }
    this.bossSuitRescuePreview?.setText('选牌后查看本手预计得分').setVisible(!this.playing&&!this.presentation);
  }
  /** Reflow real text bounds inside the reserved score/body/fire lanes. */
  private fitScoreReadouts():void {
    if(!this.scoreHeat?.active)return;
    const board=this.view.layout.scoreBoard;
    fitTableScoreReadouts(board,{caption:this.resultText,labels:this.scoreLabels,heat:this.scoreHeat,mult:this.scoreMult,total:this.scoreTotal},this.reducedMotion||!!this.presentation?.replay);
    const process=this.resultText.getData('scoreSourceProcess') as ScoreSourceProcess|undefined;
    if(process)fitScoreSourceProcess(this.resultText,process,tableScoreCaption(board));
    if(this.bossSuitRescueButton&&!this.presentation&&!this.playing)fitScoreLine(this.resultText,{x:board.x+10,y:board.y+7,width:board.width-this.rescueWidth-30,height:30},18);
  }

  private async showJokerTransaction(event:Extract<DomainEvent,{type:'joker-transaction'}>,context:EffectContext,savedGrowth?:string):Promise<void> {
    if(context.signal.aborted)return;
    const note=savedGrowth??r2TransactionText(event,this.jokerDefinition(event.definitionId)),view=this.jokerViews.get(event.instanceId),frame=view?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;
    this.statusMessage=note;this.updateControls();
    if(event.operation==='add-gold'||event.operation==='add-gold-limited'){
      this.audio.coin();
    }else this.audio.sourceCue('joker');
    const effects=[this.animateJoker({sourceInstanceId:event.instanceId,operation:event.operation},360,context)];
    if(view&&frame)effects.push(this.floatNote(note,view.x,view.y-frame.height/2-8,'#ffe3ae',500,context));
    if(event.operation==='refund-discard'&&event.resourceBefore!==undefined&&event.resourceAfter!==undefined)effects.push(this.pulseResource('discard',event.resourceBefore,context,event.resourceAfter));
    if(!this.reducedMotion&&(event.operation==='add-gold'||event.operation==='add-gold-limited'))effects.push(this.animate({targets:this.goldText,scale:{from:1.25,to:1},duration:360,ease:'Back.easeOut'},context));
    await Promise.all(effects);
    if(!context.signal.aborted){const joker=this.run.jokers.find(joker=>joker.instanceId===event.instanceId);if(joker)(view?.getData('valueLabel') as Phaser.GameObjects.Text|undefined)?.setText(this.jokerValue(joker));}
  }

  private async discardSelected(trick=false,bet?:TouyeBet,seq?:number,committedIds?:string[]):Promise<void> {
    if(this.pendingTouye)return;
    if(this.pendingRefill){if(!this.ready)return;this.refillHidden=!this.refillHidden;this.selectedIds.clear();this.statusMessage='';this.render();return;}
    if(!this.ready||!(committedIds??[...this.selectedIds]).length||this.run.stage!.discardsLeft<r2DiscardCost(this.run))return;this.clearHover();this.cancelAiCandidates();this.touyeSkillPhase=bet?'drawing':undefined;this.playing=true;this.statusMessage='';this.updateControls();const lifecycle=this.lifecycle,intent=++this.intent,previousRun=this.run,selectedIds=committedIds??[...this.selectedIds],previousIds=[...this.run.handOrder],beforeDiscards=this.run.stage!.discardsLeft,spentDiscards=beforeDiscards-r2DiscardCost(this.run);
    try {
      const result=await dispatchRun(this,{type:'DiscardHand',selectedIds,...(trick?{laohuanTrick:true}:{}),...(bet?{touyeBet:bet}:{})},seq);
      if(!this.alive(lifecycle,intent))return;
      if(!result.ok||result.duplicate){if(!result.ok)this.statusMessage=result.code==='touye-stale-snapshot'||result.code==='stale-sequence'?'赌约预览已过期，请重新选择；本次未弃牌':result.code==='touye-target-already-reachable'?'当前手牌已可达这个目标，不能押':result.code==='touye-next-hand-locked'?'已押下一手，不能再弃牌':result.code==='touye-disabled'?'本场能力停用':result.code==='not-enough-gold'?'弃牌需要1金币；本次未扣费，仍可出牌':result.code==='no-discards-left'?'本场弃牌次数已用完':result.code==='save-failed'?'未保存，请在菜单中重试或导出':'请选择 1～5 张牌再弃牌';return;}
      trick=trick||laohuanRefillRepeats(previousRun)&&r2RunModeConfig(previousRun).characterAbilityEnabled;
      const discarded=this.cardViews.filter(view=>selectedIds.includes(view.card.id));
      const xinActivation=savedXinRefillLock(previousRun,result,trick);
      this.run=result.state;if(usesLaohuanFind(this.run))this.appliedRefill=undefined;this.audio.discard();this.effects.clear();this.updateHud();
      const handArea=this.view.layout.hand;
      this.effects.enqueue(context=>Promise.all([...(bet?[this.showTouyeLockEyes(bet.target,context)]:[]),...(xinActivation?[this.showXinRefillLockEyes(previousRun,result,context)]:[]),this.pulseResource('discard',beforeDiscards,context,spentDiscards),...discarded.map((view,i)=>this.animate(discardMotion(view.container,i,handArea.y+handArea.height,this.reducedMotion),context))]).then(()=>undefined));
      for(const event of result.events)if(event.type==='joker-transaction')this.effects.enqueue(context=>this.showJokerTransaction(event,context,transactionGrowthChange(previousRun,result.state,event,true)));
      for(const event of result.events)if(event.type==='boss-transaction')this.effects.enqueue(async context=>{
        const target=event.operation==='charge-discard'?this.goldText:this.heatText,b=target.getBounds();
        this.audio.sourceCue('boss');await Promise.all([this.floatNote(event.operation==='charge-discard'?'-1 金币':'目标 +'+heatText(event.amount),b.x+b.width/2,b.y+b.height,'#ffd0a2',this.reducedMotion?180:460,context),this.reducedMotion?this.wait(180,context):this.animate({targets:target,scale:{from:1.14,to:1},duration:360,ease:'Back.easeOut'},context)]);
      });
      await this.effects.drain();if(!this.alive(lifecycle,intent))return;
      this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;this.selectedIds.clear();this.assistIds=[];this.assistGestureStart=undefined;this.statusMessage=bet||this.pendingRefill?'':result.events.flatMap(event=>event.type==='joker-transaction'?[transactionGrowthChange(previousRun,result.state,event,true)].filter(Boolean):[])[0]??(trick?heroSkillTitle('laohuan')+'已保存 · 候选不足，全留':'已弃 '+selectedIds.length+' 张 · '+(this.deck.length?'补抽完成':'牌堆已空'));this.updateHud();this.renderHand();
      const revealed=this.cardViews.flatMap((view,i)=>!previousIds.includes(view.card.id)&&view.container.visible?[{id:view.card.id,box:this.view.layout.cards[i].visual,container:view.container}]:[]),protectedPrint=this.cardViews.map((view,i)=>this.view.layout.cards[i].visual);
      if(!xinActivation||!this.xinRefillSkip)this.revealDrawnCards(previousIds,this.xinRefillSequence?.reveal(revealed,protectedPrint));
      if(xinActivation&&!this.pendingRefill){const kept=this.run.handOrder.filter(id=>!previousRun.handOrder.includes(id));await this.showLaohuanPayoff(kept,0,lifecycle,intent,{before:previousRun,result});}
      if(this.run.phase==='run-lost')this.finishStage(false);
    } finally {if(this.alive(lifecycle,intent)){this.touyeSkillPhase=undefined;if(['await-input','pending-refill'].includes(this.run.phase)){this.playing=false;this.refreshSelection();}else this.updateHeroControl();}}
  }

  private async showLaohuanPayoff(ids:readonly string[],looked:number,lifecycle:number,intent:number,refill?:{before:RunState;result:CommandResult<RunState>}):Promise<void> {
    if(!ids.length||!this.alive(lifecycle,intent))return;
    const receipt=this.run.receipts.find(r=>r.seq===this.run.commandSeq);if(!receipt)return;
    const eventId=receipt.commandId+'/laohuan-refill';if(this.shownPayoffs.has(eventId))return;
    const ordered=refill?.before.pendingRefill?.candidateIds.filter(id=>ids.includes(id))??ids,cards=ordered.map(id=>this.run.deckInstances.find(c=>c.id===id)).filter((c):c is PlayingCard=>!!c),names=cards.map(c=>rankLabel(c.rank)+SUIT_SYMBOL[c.suit]).join(' ');
    const key:JokerKeyHighlight={eventId,kind:'payoff',heroId:'laohuan',cause:heroSkillName('laohuan')+'实际留牌',landing:'留'+cards.length+'张 · 已保存',fact:{eventId,sourceInstanceId:this.run.runId+'/character',definitionId:'',title:characterForRun(this.run).name+' · '+characterForRun(this.run).passiveName+' · 实际留牌',effect:'实际留下 '+names,condition:'换牌与留牌操作成功保存',destination:'当前手牌 · 不增加计分',next:'继续自主选牌'}};
    if(!this.xinRefillSequence?.active)this.effects.clear();this.effects.enqueue(async context=>{this.refillPresentation=context;
      const retained=ordered.filter(id=>this.run.handOrder.includes(id)&&(!refill||!refill.before.handOrder.includes(id)));
      if(retained.length){const prior=this.appliedRefill,owned=!usesLaohuanFind(this.run)&&prior?.runId===this.run.runId&&prior.stageIndex===this.run.stage!.index?prior.ids.filter(id=>this.run.handOrder.includes(id)):[],all=[...new Set([...owned,...retained])];this.appliedRefill={runId:this.run.runId,stageIndex:this.run.stage!.index,eventId,ids:all,sourceIds:[...retained]};this.targetAttachment?.preview({key:eventId,targetId:all[0],targetIds:all,sourceTargetIds:retained,kind:'candidate',label:'已留',resolvedLabel:'已留',releaseReason:'laohuan.refill',confirmed:true});}
      try {if(context.signal.aborted)return;
        this.shownPayoffs.add(eventId);if(retained.length)this.consumeSavedHeroAction(eventId,this.run.runId+'/character',retained,context,this.heroReceiptBeat(retained.length).impact);if(refill)await this.playSavedRefillPortrait(refill.before,refill.result,context);else await this.animateRole(key.landing,this.reducedMotion?120:180,context);
    }finally{if(this.refillPresentation===context)this.refillPresentation=undefined;}
    });try {await this.effects.drain();}catch {this.effects.clear();}
  }
  private async chooseRefill():Promise<void> {
    const pending=this.pendingRefill;if(!pending||!this.ready||this.refillHidden||this.selectedIds.size!==pending.required)return;const ids=[...this.selectedIds],lifecycle=this.lifecycle,intent=++this.intent;this.playing=true;this.updateControls();const before=this.run;try{const result=await dispatchRun(this,{type:'ChooseRefill',selectedIds:ids});if(!this.alive(lifecycle,intent))return;if(!result.ok){this.statusMessage=result.code==='save-failed'?'补牌未保存 · 菜单重试同一选择':'请留够指定张数';return;}this.xinRefillSequence?.clear();this.run=result.state;this.selectedIds.clear();this.refillHidden=false;this.statusMessage=heroText('老幻·已保存留')+ids.length+'张 · 其余本场不再抽';this.renderHand();this.updateHud();if(!result.duplicate)await this.showLaohuanPayoff(ids,pending.candidateIds.length-pending.required,lifecycle,intent,{before,result});}finally{if(this.alive(lifecycle,intent)){this.playing=false;this.refreshSelection();}}
  }
  private async playSelected(confirmedUnusedSkill=false):Promise<void> {
    if(this.pendingRefill){await this.chooseRefill();return;}
    if(!this.ready||this.presentation||this.dialog.current||this.selectedIds.size===0||this.handsLeft<=0)return;
    const facts=this.selectionPreview(),ids=[...this.selectedIds],draft={laohuanFindRank:this.laohuanFindRank,erxiangTargetId:this.erxiangTargetId,xiemuBurn:this.xiemuBurn,azaoRelease:this.azaoRelease,amoExile:this.amoExile,assistCount:this.assistIds.length};
    const assistAvailable=this.assistProfile&&assistCandidates(this.assistInput(),r2AssistAvailability(this.run).available).length>0;
    // The guided first two stages teach card choices before optional hero skills.
    // This affects only the reminder: a player's chosen skill still resolves normally.
    const guidedFirstStages=noviceGuideEnrolled(this.run)&&this.run.stageIndex<=1;
    if(!guidedFirstStages&&!confirmedUnusedSkill&&unusedHeroAbility(this.run,facts,ids,assistAvailable,draft)&&heroPlayReminders.enabled()){
      const state=this.run,lifecycle=this.lifecycle,selection=JSON.stringify(ids),chosen=JSON.stringify(draft);
      showHeroPlayReminder(this.dialog,this.run,facts!,ids,assistAvailable,{
        valid:()=>this.lifecycle===lifecycle&&this.run===state&&this.ready&&!this.presentation&&JSON.stringify([...this.selectedIds])===selection&&JSON.stringify({laohuanFindRank:this.laohuanFindRank,erxiangTargetId:this.erxiangTargetId,xiemuBurn:this.xiemuBurn,azaoRelease:this.azaoRelease,amoExile:this.amoExile,assistCount:this.assistIds.length})===chosen&&unusedHeroAbility(this.run,this.selectionPreview(),[...this.selectedIds],this.assistProfile&&assistCandidates(this.assistInput(),r2AssistAvailability(this.run).available).length>0,draft),
        back:()=>this.inspectRole(),play:()=>{void this.playSelected(true);},disable:()=>heroPlayReminders.disable(),
      });return;
    }
    const laohuanFindRank=this.laohuanFindRank,erxiangTargetId=this.erxiangTargetId,xiemuBurn=this.xiemuBurn,azaoRelease=this.azaoRelease,selectedIds=[...this.selectedIds],assistIds=[...this.assistIds],lifecycle=this.lifecycle,intent=++this.intent,beforeHeat=this.heat,previousTrace=this.run.lastTrace,beforeHands=this.handsLeft,beforeGold=this.run.gold,beforeRun=this.run;
    this.clearHover();this.cancelAiCandidates();this.touyeSkillPhase=this.pendingTouye?'settling':undefined;this.playing=true;this.statusMessage='';this.updateControls();
    const selectedViews=this.cardViews.filter(v=>selectedIds.includes(v.card.id)||assistIds.includes(v.card.id));
    try {
      const result=await dispatchRun(this,assistIds.length?{type:'PlayAssistedHand',selectedIds,assistIds}:{type:'PlayHand',selectedIds,...(usesLaohuanFind(this.run)&&laohuanFindRank!==null?{laohuanFindRank}:{}),...(usesAmoExile(this.run)&&this.amoExile?{amoExile:true}:{}),...(usesErxiangHandoff(this.run)&&erxiangTargetId?{erxiangTargetId}:{}),...(usesAzaoCharge(this.run)?{azaoRelease}:{}),...(usesXiemuBurn(this.run)&&xiemuBurn?{xiemuBurn}:{})});
      if(!this.alive(lifecycle,intent))return;
      if(!result.ok||result.duplicate){if(!result.ok)this.statusMessage=result.code==='save-failed'?'未保存，请在菜单中重试或导出':result.code==='amo-exile-needs-discarded-king'?'余牌中需有K':result.code==='score-diagnostic'?'本手无法结算，资源与原状态已保留':'出牌未提交，请查看菜单或选择。';return;}
      this.run=result.state;
      const event=result.events.find(e=>e.type==='hand-scored-r2');if(!event||event.type!=='hand-scored-r2')throw Error('Successful play missing score event');
      await this.presentTrace(event.score,result.state,selectedViews,lifecycle,intent,beforeHeat,false,previousTrace,beforeHands,beforeGold,savedC12Gifts(beforeRun,result),{before:beforeRun,result});
    } finally {
      if(this.alive(lifecycle,intent)){this.touyeSkillPhase=undefined;if(this.run.phase==='await-input'&&!this.presentation){this.playing=false;this.refreshSelection();}else this.updateHeroControl();}
    }
  }

  private operationText(event:ScoreEvent):string {
    if(event.reasonKey==='erxiang.handoff')return fractionText(event.value)+'点热度 → 倍率（'+(usesErxiangGroup(this.run)?'本次普通计分':'首次普通计分')+'）';
    if(event.reasonKey==='amo.exile')return '贬谪：本手得分×'+fractionText(event.value);
    return r2ScoreOperationText(event,event.sourceType==='joker'?this.jokerDefinition(event.sourceDefinitionId):undefined);
  }
  private eventSource(event:ScoreEvent):string {
    if(event.sourceType==='rule'&&event.sourceDefinitionId==='route-growth')return '过关加成';
    const edition=event.reasonKey.startsWith('edition.')?editionLabel(event.reasonKey.split('.')[1] as PlayingCard['edition'])+' · ':'';
    if(event.sourceType==='joker')return edition+this.jokerDefinition(event.sourceDefinitionId).name;
    if(event.sourceType==='character'&&(event.reasonKey.startsWith('touye.won.')||event.reasonKey.startsWith('touye.lost.')))return heroSkillTitle('touye')+' · 押'+HAND_LABELS[event.reasonKey.split('.')[2] as TouyeTarget]+(event.reasonKey.startsWith('touye.won.')?'达成':usesTouyeNewCore(this.run)?'输约':'未成');
    if(event.sourceType==='character')return usesAmoExile(this.run)?'苏轼 · 贬谪':heroSkillTitle(this.characterId);
    const card=(this.presentation?.score??this.run.lastTrace)?.cards.find(card=>card.id===event.targetCardId);
    const item=R2_LONG_TERM_ITEMS.find(item=>item.id===event.sourceDefinitionId),tool=R2_TOOLS.find(tool=>tool.id===event.sourceDefinitionId),program=R2_MODE_CATALOG.programs.find(program=>program.id===event.sourceDefinitionId);
    const boss=R2_BOSSES.find(boss=>boss.id===event.sourceDefinitionId),sealed=(this.presentation?.score??this.run.lastTrace)?.sourceJokers.find(joker=>joker.instanceId===event.targetJokerInstanceId);
    return cardDefinitionName(item)??cardDefinitionName(tool)??program?.name??(boss?boss.name+(sealed?' · '+this.jokerDefinition(sealed.definitionId).name:''):card?edition+rankLabel(card.rank)+SUIT_SYMBOL[card.suit]:HAND_LABELS[event.sourceDefinitionId as keyof typeof HAND_LABELS]??'计分牌');
  }
  private setAccumulator(value:Accumulator):void {
    this.scoreHeat.setText(readableFractionText(value.H));this.scoreMult.setText(readableFractionText(value.M));
    const trace=this.presentation?.score;const exile=trace?.amoExile;
    this.setDisplayedProduct(exile?.use&&JSON.stringify(value)===JSON.stringify(trace!.accumulator)?exile.afterScore!:Rational.fromJSON(value.H).multiply(Rational.fromJSON(value.M)).floor().toString());
  }
  private setDisplayedProduct(product:string):void {
    this.displayedScoreProduct=product;this.scoreTotal.setText(heatText(product));this.fitScoreReadouts();this.refreshScoreFire(product);
  }
  private refreshScoreFire(product:string):void {
    const presentation=this.presentation;if(!presentation)return;
    const level=scoreFireLevel(presentation.originHeat,product,this.stage.targetHeat);
    this.scoreTotal.setColor(presentation.credited?(level?AC.goldBright:AC.ink):AC.mist);this.keepScoreReadable();
  }
  private stopScoreFire():void {this.audio.stopScoreFire();}

  /** Current visible ink and controls; aura polygons are clipped in world space. */
  private highMultiplierAuraGuards(belowScoreText=false):Box[] {
    const boxes:Box[]=[];
    const scoreText=new Set<Phaser.GameObjects.GameObject>([this.resultText,...this.scoreLabels,this.scoreHeat,this.scoreMult,this.scoreTotal,this.breakdownText]);
    const add=(object:Phaser.GameObjects.GameObject|undefined)=>{const o=object as (Phaser.GameObjects.GameObject&{visible?:boolean;alpha?:number;getBounds?:()=>Phaser.Geom.Rectangle})|undefined;if(!o?.active||o.visible===false||(o.alpha??1)<=.01||!o.getBounds)return;const b=o.getBounds();if(b.width>0&&b.height>0)boxes.push({x:b.x,y:b.y,width:b.width,height:b.height});};
    const walk=(list:Phaser.GameObjects.GameObject[])=>{for(const object of list){const o=object as Phaser.GameObjects.Container;if(!o.active||!o.visible||o.alpha<=.01||o.name.startsWith('score/high-multiplier-aura'))continue;if(o.getData('cardFace')){add(o);continue;}if(o.type==='Text'&&!(belowScoreText&&(scoreText.has(o)||o.name.startsWith('score/formula-'))))add(o);if(o.list)walk(o.list);}};
    walk(this.view.root.list);
    for(const marker of this.jokerViews.values())add(marker.getData('frame') as Phaser.GameObjects.Rectangle|undefined);
    for(const control of [this.heroActionButton,this.passiveHeroSkill?.anchor,this.inventoryButton,this.playButton,this.discardButton,this.rankButton,this.suitButton,this.aiButton,this.roleFrame,this.heroPortrait])add(control);
    return boxes;
  }

  private showHighMultiplierAura(event:ScoreEvent,context:EffectContext):void {
    const presentation=this.presentation,root=this.view?.root;
    if(!presentation||presentation.replay||presentation.auraPlayed||presentation.auraEventId!==event.eventId||context.signal.aborted||!root?.active)return;
    presentation.auraPlayed=true;this.highMultiplierAuraDispose?.();
    let fire={stop:()=>{},fadeOut:(_durationMs:number)=>{}};
    this.highMultiplierAuraDispose=mountHighMultiplierAura(this,{root,eventId:event.eventId,signal:context.signal,reduced:()=>this.reducedMotion,
      getBoard:()=>this.view.layout.scoreBoard,getViewport:()=>({x:0,y:0,...cssViewport(this)}),getGuards:()=>this.highMultiplierAuraGuards(),getBackdropGuards:()=>this.highMultiplierAuraGuards(true),
      getHero:this.view.layout.pc?()=>{const image=this.heroPortrait;if(!image?.active||!image.visible)return;const b=image.getBounds(),matrix=root.getWorldTransformMatrix(),points=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>matrix.applyInverse(x,y)),xs=points.map(p=>p.x),ys=points.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};}:undefined,
      speed:()=>gameSession().speed,
      tier:presentation.auraTier,
      ending:()=>presentation.auraEnding,
      onVisibleOnce:()=>{
        if(context.signal.aborted||this.reducedMotion||this.presentation!==presentation||this.view.root!==root)return;
        fire=this.audio.playHighMultiplierFire({signal:context.signal,speed:gameSession().speed,reducedMotion:this.reducedMotion,replay:presentation.replay});
      },onEnding:durationMs=>fire.fadeOut(durationMs/gameSession().speed),onDispose:()=>fire.stop(),
      isCurrent:()=>this.presentation===presentation&&this.view.root===root&&this.scene.isActive()});
  }

  private cardRespondsTo(event:ScoreEvent,card:CardView):boolean {
    const sets=this.presentation?.score.sets;
    if(!sets||event.targetCardId!==card.card.id||event.sourceType!=='card'&&event.sourceType!=='joker'&&event.sourceType!=='character')return false;
    const risk=['lucky-multiplier-check','lucky-gold-check','lucky-gold-cap','glass-check','destroy-card'].includes(event.operation);
    if(event.value.n==='0'&&!risk)return false;
    return sets.activeScoringIds.includes(card.card.id)||['onHeldCard','onStageClear'].includes(event.phase)&&sets.heldIds.includes(card.card.id);
  }
  private illuminateCard(card:CardView,event:ScoreEvent,beat:ScoreBeat,context:EffectContext,impact:Promise<void>):Promise<void> {
    if(context.signal.aborted||!this.cardRespondsTo(event,card))return Promise.resolve();
    const ordinal=this.presentation?.score.sets.playedIds.indexOf(card.card.id)??0;
    this.tweens.killTweensOf(card.container);
    return this.scorePosture.play(card.container,{context,arrival:impact,duration:beat.impact,ordinal:Math.max(0,ordinal),reducedMotion:this.reducedMotion,faceGlow:card.faceGlow,edgeGlow:card.edgeGlow});
  }
  private floatNote(note:string,x:number,y:number,color:string,duration:number,context:EffectContext):Promise<void> {
    const density=textDensity(this),group=this.view.add(this.add.container(x,y)),text=this.add.text(0,0,note,{fontFamily:UI_FONT,fontSize:this.view.layout.mode==='desktop'?'22px':'18px',fontStyle:'bold',color:C.ink,resolution:density}).setOrigin(.5).setName('notice/float-text');
    const width=text.width+16,height=text.height+8,plate=this.view.material({x:-width/2,y:-height/2,width,height},0x30545a,0x17323c,5).setAlpha(.94);
    x=Math.round(Phaser.Math.Clamp(x,width/2+6,this.view.layout.width-width/2-6)*density)/density;y=Math.round(Math.max(y,height/2+28)*density)/density;group.setPosition(x,y);crispText(text);
    const edge=this.add.graphics().lineStyle(1,0xc9d1b0,.65).strokeRoundedRect(-width/2,-height/2,width,height,5);
    group.add([plate,edge,text]);this.keepScoreReadable();
    return this.animate({targets:group,y:y-(this.reducedMotion?0:22),alpha:{from:1,to:0},duration,ease:'Sine.easeOut'},context).then(()=>group.destroy());
  }
  private pulseAccumulator(event:ScoreEvent,duration:number,context:EffectContext,impact?:NumberImpact,beat?:ScoreBeat):Promise<void> {
    if(this.reducedMotion)return Promise.resolve();
    const targets=[];
    if(event.before.H.n!==event.after.H.n||event.before.H.d!==event.after.H.d)targets.push(this.scoreHeat);
    if(event.before.M.n!==event.after.M.n||event.before.M.d!==event.after.M.d)targets.push(this.scoreMult);
    const strength=scoreBeat(event).strength,level=this.presentation?scoreFireLevel(this.presentation.originHeat,this.displayedScoreProduct,this.stage.targetHeat):0;
    const isMultiply=strength==='multiply'||event.operation==='multiply-multiplier'||impact?.kind==='multiply';
    const scale=Math.min(1.54,(isMultiply?1.46:strength==='role'?1.34:1.28)+level*.02);
    const peak=impact?.peak??1+(scale-1)*(beat?.phrase?.accentWeight??1);
    return Promise.all(targets.map(target=>this.pulseScoreNumber(target,peak,duration,context,impact?.kind??'add',!!beat?.phrase))).then(()=>undefined);
  }
  private async pulseScoreNumber(text:Phaser.GameObjects.Text,requested:number,duration:number,context:EffectContext,kind:NumberImpact['kind']='key',spring=false):Promise<void> {
    if(this.reducedMotion||context.signal.aborted||this.presentation?.replay)return;
    const pulse={t:0};
    const sample=(t:number)=>spring?{scale:1+(requested-1)*OWNED_SCORE_SPRING.value(t),lift:-4*OWNED_SCORE_SPRING.value(t)}:numberPulse(t,kind,requested);
    text.setData('scorePulseScale',sample(0).scale);this.fitScoreReadouts();
    try {
      await this.animate({targets:pulse,t:1,duration:spring?duration:Math.min(260,duration),ease:'Linear',onUpdate:()=>{
        if(!text.active||context.signal.aborted)return;
        const pose=sample(pulse.t);text.setData('scorePulseScale',pose.scale).setData('scorePulseY',pose.lift);this.fitScoreReadouts();
      }},context);
    } finally {if(text.active){text.setData('scorePulseScale',1).setData('scorePulseY',0).setScale(1);this.fitScoreReadouts();}}
  }
  private observeHeroAttachmentPhase(observation:HeroAttachmentPhaseEvent):void {
    if(observation.context&&observation.context.generation!==this.effects.generation)return;
    for(const id of observation.targetIds){const card=this.settledCards.get(id)??this.cardViews.find(view=>view.card.id===id);if(card?.container.active)card.container.setData('heroAttachmentPhase',observation);}
    const presentation=this.presentation,beat=observation.eventId&&presentation?.phrase.get(observation.eventId);
    if(!presentation||!beat)return;
    const cue=attachmentPerformanceCue(presentation,observation,beat,gameSession().speed);
    if(cue)this.audio.consumePerformance(cue);
    // Impact remains at impactAccumulator's existing arrival; local settled is not finalScore.
    if(this.scoreTotal?.active&&observation.eventId===this.scoreTotal.getData('eventId'))this.scoreTotal.setData('heroAttachmentPhase',observation);
  }

  private showSkillStage(eventId:string,context:EffectContext):Promise<void>{
    return playHeroSkillStage(this,this.view.root,this.view.layout.heroAction,this.characterId,eventId,context,()=>this.reducedMotion,gameSession().speed,this.skillStageBox());
  }

  private showLiueListeningStage(eventId:string,targetId:string,beat:ScoreBeat,context:EffectContext,charge?:(progress:number)=>void){
    const l=this.view.layout,top=l.mode==='portrait'?l.hud.y+l.hud.height+8:l.jokers.y+4;
    const upper={x:l.jokers.x,y:top,width:l.jokers.width,height:Math.max(0,l.scoreBoard.y-top-8)};
    const faces=[...this.jokerViews.values()].filter(v=>v.active&&v.visible).map(v=>v.getBounds());
    return playLiueListeningStage(this,this.view.root,l.heroAction,liueListeningSlot(upper,faces,this.skillStageBox()),eventId,targetId,context,()=>this.reducedMotion,gameSession().speed,beat,charge);
  }

  /** Use the unoccupied upper rack; never expand across a live hand or score. */
  private skillStageBox():Box {
    const l=this.view.layout,skill=l.heroAction,top=l.mode==='portrait'?l.hud.y+l.hud.height+8:l.jokers.y+26;
    const upper={x:l.jokers.x,y:top,width:l.jokers.width,height:Math.max(0,l.scoreBoard.y-top-8)};
    const cards=[...new Set([...this.cardViews,...this.settledCards.values()])].filter(v=>v.container.active&&v.container.visible).map(v=>v.container.getBounds());
    const jokers=[...this.jokerViews.values()].filter(v=>v.active&&v.visible).map(v=>v.getBounds());
    return liueListeningSlot(upper,[...cards,...jokers],skill);
  }

  private consumeSavedHeroAction(eventId:string,sourceId:string,targetIds:readonly string[],context:EffectContext,duration:number,accentWeight=.65):void {
    if(context.signal.aborted)return;
    let owner=this.actionPerformanceOwner;
    if(!owner||owner.runId!==this.run.runId||owner.generation!==context.generation||owner.signal!==context.signal)this.actionPerformanceOwner=owner={runId:this.run.runId,generation:context.generation,signal:context.signal};
    this.audio.consumePerformance({owner,runId:owner.runId,generation:context.generation,eventId,sourceId,targetIds,phase:'activate',beat:{windup:0,flight:0,impact:duration,rest:0,phrase:{accentWeight}},signal:context.signal,replay:false,speed:gameSession().speed});
  }

  private consumeScorePerformance(event:ScoreEvent,phase:PerformanceAudioCue['phase'],beat:ScoreBeat,context:EffectContext,number?:Pick<NumberImpact,'kind'|'tier'|'chain'>):void {
    if(!this.presentation)return;
    const cue=scorePerformanceCue(this.presentation,event,context,beat,gameSession().speed,phase,{kind:number?.kind??'add',tier:beat.phrase?.role==='run'?0:number?.tier??0,chain:number?.chain??0});
    if(cue)this.audio.consumePerformance(cue);
  }

  private heroStrikeCards(ids:readonly string[]):HeroStrikeCard[] {
    return ids.flatMap(id=>{const card=this.settledCards.get(id)??this.cardViews.find(view=>view.card.id===id);return card?[{id,container:card.container,width:Number(card.container.getData('width')),height:Number(card.container.getData('height'))}]:[];});
  }

  private bindHeroScorePose(action:HeroScoreAction,event:ScoreEvent,beat:ScoreBeat,context:EffectContext){
    const image=this.heroPortrait,portrait=this.presentation&&this.heroPortraitMotion?.bindActionGesture({trace:this.presentation.score,event,beat,context,retainedIds:action.kind==='retained-card'?action.targetIds:undefined,replay:this.presentation.replay,onPhase:phase=>{if(image?.active)image.setData('scoreEventId',event.eventId).setData('scorePhase',phase);}}),avatar=this.roleAvatar,rest={x:avatar.x,y:avatar.y,angle:avatar.angle,sx:avatar.scaleX,sy:avatar.scaleY};let stopped=false;
    const source=event.sourceType==='character'&&avatar.active?avatar.getWorldTransformMatrix().transformPoint(0,0):undefined,bodies=action.positive?this.heroStrikeCards(action.targetIds).flatMap(card=>{const view=this.settledCards.get(card.id)??this.cardViews.find(v=>v.card.id===card.id),job=view?.bodyMotion?.claim(context,beat,source);return job?[job]:[];}):[];
    const afterimages=portrait&&action.positive?this.portraitAfterimages(context,event.eventId,beat):undefined;
    const dispose=()=>{if(stopped)return;stopped=true;context.signal.removeEventListener('abort',dispose);afterimages?.dispose();portrait?.dispose();for(const body of bodies)body.dispose();if(avatar.active)avatar.setPosition(rest.x,rest.y).setAngle(rest.angle).setScale(rest.sx,rest.sy);};context.signal.addEventListener('abort',dispose,{once:true});
    const step=(elapsed:number)=>{if(stopped||context.signal.aborted)return;portrait?.step(elapsed);if(elapsed<beat.windup+beat.flight)afterimages?.sample(elapsed,!this.reducedMotion);else afterimages?.dispose();if(!avatar.active||this.reducedMotion)return;const arrival=beat.windup+beat.flight,p=Math.min(1,elapsed/Math.max(1,beat.windup)),settle=Math.max(0,Math.min(1,(elapsed-arrival-(beat.strike?.hold??0))/Math.max(1,beat.strike?.recovery??beat.impact))),s=elapsed<arrival?1-(1-p)**3:OWNED_SCORE_SPRING.value(settle*.5)*(settle>.7?((1-settle)/.3)**2:1),power=action.positive?1:.4;avatar.setPosition(rest.x,rest.y-3*power*Math.abs(s)).setAngle(rest.angle+(elapsed<arrival?-1:1)*2*power*s).setScale(rest.sx*(1+.045*power*s),rest.sy*(1+.045*power*s));};
    return {step:(elapsed:number)=>{step(elapsed);for(const body of bodies)body.step(elapsed);},dispose};
  }

  private impactAccumulator(event:ScoreEvent,duration:number,context:EffectContext,impact?:NumberImpact,beat?:ScoreBeat,visualHandled=false):Promise<void> {
    if(context.signal.aborted||!this.presentation)return Promise.resolve();
    const positive=Rational.fromJSON(event.after.H).compare(Rational.fromJSON(event.before.H))>0||Rational.fromJSON(event.after.M).compare(Rational.fromJSON(event.before.M))>0;
    if(positive)this.consumeScorePerformance(event,'impact',beat??{windup:0,flight:0,impact:duration,rest:0,strength:'light'},context,impact);
    const cue=scoreArrival(event);if(!cue)return Promise.resolve();
    if(positive&&!this.presentation.replay&&cue.kind==='mult-multiply'&&this.scoreHaptic?.generation===context.generation)this.scoreHaptic.scope.multiplierArrived(event.eventId);
    if(visualHandled)return Promise.resolve();
    const target=tableScoreCells(this.view.layout.scoreBoard)[cue.kind==='heat'?0:cue.kind==='total'?2:1];
    return presentScoreArrival(this,this.view.root,{event,target,duration,reduced:this.reducedMotion||this.presentation.replay,context,animate:(config,c)=>this.animate(config,c)});
  }

  private keepScoreReadable():void {
    this.fitScoreReadouts();
    for(const text of [this.resultText,...this.scoreLabels,this.scoreHeat,this.scoreMult,this.scoreTotal,this.breakdownText,this.previousHandText])if(text?.active)this.view.root.bringToTop(text);
    if(this.heroClimax?.group.active)this.view.root.bringToTop(this.heroClimax.group);
  }

  private transferToAccumulator(event:ScoreEvent,card:CardView|undefined,duration:number,context:EffectContext):Promise<void> {
    if(context.signal.aborted)return Promise.resolve();
    const cue=scoreArrival(event);if(!cue)return this.wait(duration,context);
    const jokerFrame=this.jokerViews.get(event.sourceInstanceId)?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;
    const source=event.sourceType==='joker'?jokerFrame:event.sourceType==='character'?this.roleFrame:card?.background;
    if(!source)return this.wait(duration,context);
    const l=this.view.layout,eyes=this.heroClimax?.group.getData('bounds') as Box|undefined,b=event.sourceType==='character'&&eyes?eyes:source.getBounds(),target=tableScoreCells(l.scoreBoard)[cue.kind==='heat'?0:1];
    if(event.sourceType==='character'&&!eyes)return this.wait(duration,context);
    return presentScoreSource(this,this.view.root,{event,source:b,target,viewport:{x:0,y:0,width:l.width,height:l.height},duration:Math.max(60,duration),reduced:this.reducedMotion||!!this.presentation?.replay,beside:event.sourceType==='character',context,animate:(config,c)=>this.animate(config,c),protectedBounds:[l.hud,l.scoreBoard,...Object.values(l.buttons),...Object.values(l.tableActions)]});
  }

  /** Accumulator numbers roll between committed values; the saved readable values always land last. */
  private rollAccumulator(event:ScoreEvent,duration:number,context:EffectContext):Promise<void> {
    const h0=accumulatorRollValue(event.before.H),h1=accumulatorRollValue(event.after.H);
    const m0=accumulatorRollValue(event.before.M),m1=accumulatorRollValue(event.after.M);
    if(h0===undefined||h1===undefined||m0===undefined||m1===undefined||this.reducedMotion||duration<90||![h0,h1,m0,m1,h0*m0,h1*m1].every(Number.isFinite)||Math.max(h0,h1)*Math.max(m0,m1)>Number.MAX_SAFE_INTEGER){this.setAccumulator(event.after);return Promise.resolve();}
    if(!context.signal.aborted&&!this.presentation?.replay&&(h0!==h1||m0!==m1))this.audio.scoreRoll(duration/gameSession().speed,m0!==m1?'mult':'heat',event.operation==='multiply-multiplier'?2:1);
    const trim=(value:number)=>{const rounded=Number(value.toFixed(2));return (rounded===value?'':'≈')+String(rounded);};
    const roll={t:0};
    return this.animate({targets:roll,t:1,duration,ease:'Sine.easeOut',onUpdate:()=>{
      if(roll.t>=1){this.setAccumulator(event.after);return;}
      const hv=h0+(h1-h0)*roll.t,mv=m0+(m1-m0)*roll.t;
      this.scoreHeat.setText(trim(hv));this.scoreMult.setText(trim(mv));
      this.setDisplayedProduct(Math.max(0,Math.floor(hv*mv)).toString());
    }},context).then(()=>{if(!context.signal.aborted)this.setAccumulator(event.after);});
  }
  private async showXinRefillLockEyes(before:RunState,result:CommandResult<RunState>,context:EffectContext):Promise<void> {
    const cue=savedXinRefillLock(before,result,true);if(!cue||context.signal.aborted||!this.xinRefillSequence)return;
    this.refillPresentation=context;try{await this.showSkillStage(cue.eventId,context);}finally{if(this.refillPresentation===context)this.refillPresentation=undefined;}if(context.signal.aborted)return;
    this.xinRefillSkip=false;const values=[...this.scoreLabels,this.scoreHeat,this.scoreMult,this.scoreTotal],visibility=values.map(value=>value.visible);let stage:HeroClimaxView|undefined;
    const cleanup=()=>{if(context.signal.aborted)this.xinRefillSkip=true;values.forEach((value,i)=>{if(value.active)value.setVisible(visibility[i]);});if(this.heroClimax===stage)this.heroClimax=undefined;if(this.refillPresentation===context)this.refillPresentation=undefined;if(this.ready&&this.scene.isActive()&&this.pendingRefill)this.refreshSelection();};
    stage=this.xinRefillSequence.begin(this.view.root,{x:0,y:0,...cssViewport(this)},cue,context,this.reducedMotion,xinRefillEyeSlot(this.view.layout.scoreBoard),cleanup);if(!stage)return;
    values.forEach(value=>value.setVisible(false));this.heroClimax=stage;this.refillPresentation=context;this.consumeSavedHeroAction(cue.eventId,cue.sourceInstanceId,[],context,160);await this.wait(this.reducedMotion?0:160,context);
  }
  private async showTouyeLockEyes(target:TouyeTarget,context:EffectContext):Promise<void> {
    if(context.signal.aborted||!this.pendingTouye)return;
    const commit=this.run.stage?.touyeWager?.commit;if(!commit||commit.target!==target)return;
    const eventId=commit.discardCommandId+'/touye-lock',label='已押'+touyeTargetLabel(target,usesTouyeScaling(this.run))+' · 下一手判定',key:JokerKeyHighlight={eventId,kind:'starter',heroId:'touye',cause:'押型换牌已保存',landing:label,fact:{eventId,sourceInstanceId:this.run.runId+'/character',definitionId:'',title:heroSkillTitle('touye'),effect:label,condition:'真实弃牌押型保存成功',destination:'下一手目标',next:'出牌后判定，尚未兑现'}};
    const l=this.view.layout,stage=mountHeroClimax(this,this.view.root,{x:0,y:0,...cssViewport(this)},key,{label:'目标已锁定',before:label,after:label,note:'尚未兑现'},this.reducedMotion,{eyes:localHeroEyeSlot(l,toolInventoryPlayedArea(l),this.jokerViews.size)});if(!stage)return;
    stage.group.setName('hero/action-eyes').setData('decisionPhase','target-saved').setData('pendingTarget',target);this.heroClimax=stage;
    this.consumeSavedHeroAction(eventId,this.run.runId+'/character',[],context,350);
    const box=stage.group.getData('bounds') as Box,caption=this.add.text(0,0,label,{fontFamily:UI_FONT,fontSize:'14px',color:C.ink}).setName('hero/action-status');stage.group.add(caption);fitScoreLine(caption,{x:box.x,y:box.y+box.height+3,width:box.width,height:20},14);
    const cleanup=()=>{context.signal.removeEventListener('abort',cleanup);stage.dispose();if(this.heroClimax===stage)this.heroClimax=undefined;};context.signal.addEventListener('abort',cleanup,{once:true});
    try{await this.wait(this.reducedMotion?180:350,context);}finally{cleanup();}
  }
  private showKeyHighlight(key:JokerKeyHighlight,context:EffectContext):KeyCueCleanup {
    if(usesLaohuanRefill(this.run)&&key.heroId==='laohuan'&&!this.presentation?.score.events.some(e=>e.eventId===key.eventId&&e.reasonKey==='laohuan.find'))return ()=>{};
    const presentation=this.presentation,value=presentation&&heroClimaxValue(presentation.state,presentation.score,key,presentation.replay);
    if(!value)return ()=>{};
    const viewport=cssViewport(this),l=this.view.layout,stage=mountHeroClimax(this,this.view.root,{x:0,y:0,...viewport},key,value,this.reducedMotion,{eyes:localHeroEyeSlot(l,toolInventoryPlayedArea(l),this.jokerViews.size)});
    if(!stage)return ()=>{};
    this.heroClimax=stage;let cleaned=false;const cleanup:KeyCueCleanup=()=>{if(cleaned)return;cleaned=true;context.signal.removeEventListener('abort',cleanup);if(this.heroClimax===stage)this.heroClimax=undefined;stage.dispose();};
    cleanup.hero=true;cleanup.strike=stage.strike;cleanup.release=stage.release;context.signal.addEventListener('abort',cleanup,{once:true});
    if(key.heroId===this.run.characterId&&(key.kind==='payoff'||key.kind==='burst')&&!presentation.replay){heroVoice.speak(this.run.characterId,'ult');}
    return cleanup;
  }

  private async showScoreEvent(event:ScoreEvent,index:number,beat:ScoreBeat,context:EffectContext,key?:JokerKeyHighlight,number?:NumberImpact):Promise<void> {
    if(context.signal.aborted)return;
    this.ensureTraceSource(event);
    const gift=!this.presentation?.replay?this.presentation?.gifts.find(fact=>fact.eventId===event.eventId):undefined;
    if(gift){await this.showSavedStageGift(gift,event,context);return;}
    const benefit=this.presentation?savedBenefit(this.run,this.presentation.score,event):undefined;
    const sourceBenefit=hasActualBenefit(event);
    if(sourceBenefit&&event.sourceInstanceId===this.presentation?.state.routeStarter?.instanceId){const label=this.jokerViews.get(event.sourceInstanceId)?.getData('valueLabel') as Phaser.GameObjects.Text|undefined;label?.setText(event.operation==='add-growth'?'已存成长':'实际生效').setColor(C.red);}
    if(benefit){this.statusText.setName('benefit/live').setText(readableMultiplierEffect(benefit.effect,event.value));this.statusText.setData('benefit',benefit);if(this.statusText.width>this.view.layout.status.width)this.statusText.setText(benefit.title+' · 结果见上手详情');}

    const plainExile=event.reasonKey==='amo.exile';
    const heroAction=this.presentation?heroScoreAction(this.presentation.score,event,this.presentation.retainedIds):undefined;
    // The saved target card owns this sample's pose and arrival, rather than a second portrait gesture.
    if(heroAction||plainExile)key=undefined;
    if(key&&(key.kind==='payoff'||key.kind==='burst')&&this.shownPayoffs.has(key.eventId))key=undefined;
    const restoreKey=key?this.showKeyHighlight(key,context):undefined;
    if(restoreKey&&key&&(key.kind==='payoff'||key.kind==='burst'))this.shownPayoffs.add(key.eventId);
    if(event.targetCardId)this.showTraceHeldCard(event.targetCardId);
    const sourceTiming=this.reducedMotion?{...beat,phrase:beat.phrase?{...beat.phrase,paired:false}:undefined,windup:0,flight:0,impact:Math.min(180,beat.impact),rest:80}:!beat.phrase&&(key?.kind==='payoff'||key?.kind==='burst')?{...beat,windup:110,flight:beat.flight?170:0,impact:number?.kind==='multiply'?400:300,rest:100}:beat;
    const motion=this.presentation&&ownedJokerMotionCue(this.presentation.score,event),timing=motion&&!this.reducedMotion?{...sourceTiming,impact:ownedJokerMotionDuration(motion.tier,sourceTiming,gameSession().speed)}:sourceTiming,duration=timing.windup+timing.flight+timing.impact;
    const note=event.sourceType==='character'&&benefit?readableMultiplierEffect(benefit.effect,event.value):readableMultiplierEffect(this.operationText(event),event.value),source=this.eventSource(event),card=this.settledCards.get(event.targetCardId??'')??this.cardViews.find(view=>view.card.id===event.targetCardId);
    this.resultText.setVisible(true).setText(source+' · '+note);this.breakdownText.setText((event.phase==='onStageClear'?'过关收益':event.phase==='beforeFailure'?'失败前救场':event.phase==='afterHand'?'结算后状态':event.sourceType==='joker'?'唐宋牌连锁':'逐项计分')+' · '+source+' '+note);
    const originalProcess=this.presentation?scoreSourceProcess(this.presentation.score,event,source):undefined,detail=heroAction&&heroImpactDetail(heroAction),processCue=originalProcess&&detail?{...originalProcess,effect:detail+' · '+originalProcess.effect}:originalProcess,s=this.view.layout.scoreBoard;
    const process=processCue?presentScoreSourceProcess(this.resultText,this.scoreLabels[1],processCue,tableScoreCaption(s),context.signal):undefined;
    this.setAccumulator(event.before);
    this.scoreTotal.setData('eventId',event.eventId).setData('eventPhase','windup').setData('phraseBeat',timing).setData('phrasePhase',timing.phrase?.role);
    const strikeCue=this.presentation&&!this.reducedMotion&&!this.presentation.replay?jokerScoreStrikeCue(this.presentation.score,event):undefined,marker=strikeCue?this.jokerViews.get(strikeCue.sourceInstanceId):undefined,cells=tableScoreCells(s);
    const liue=heroAction?.kind==='handoff'&&!this.presentation?.replay;
    if(liue&&this.presentation){
      this.liueSkillPayoff?.dispose();
      const payoff=mountLiueSkillPayoff(this,this.heroActionButton,this.presentation.score,event.eventId,{context,beat:timing,reduced:this.reducedMotion,root:this.view.root,cards:this.heroStrikeCards(heroAction.targetIds),onDispose:()=>{if(this.liueSkillPayoff===payoff)this.liueSkillPayoff=undefined;}});
      this.liueSkillPayoff=payoff;
    }
    const listeningFirst=!!this.presentation&&claimLiueListening(this.presentation,!!liue);
    const listening=listeningFirst&&heroAction?await this.showLiueListeningStage(event.eventId,heroAction.targetIds[0],timing,context,this.liueSkillPayoff?.charge):undefined;
    // Later same-rank/retrigger events retain their own card-to-skill feedback,
    // but do not replay the long ear prelude.
    if(liue&&!listeningFirst)this.liueSkillPayoff?.charge(1);
    if(context.signal.aborted)return;
    if(heroAction?.positive&&heroAction.kind!=='retained-card'&&!liue&&!this.presentation?.replay){await this.showSkillStage(event.eventId,context);if(context.signal.aborted)return;}
    const heroCards=heroAction?this.heroStrikeCards(heroAction.targetIds):[],heroPose=heroAction&&!plainExile&&!this.reducedMotion&&!this.presentation?.replay?this.bindHeroScorePose(heroAction,event,timing,context):undefined;
    for(const target of heroCards)this.scorePosture.cancel(target.container);
    const kingCharge=plainExile&&this.presentation&&!this.reducedMotion&&!this.presentation.replay?bindSushiKingCharge(this,this.presentation.score,event.eventId,heroCards.length?(this.presentation.score.amoExile?.discardedIds??[]).flatMap(id=>{const v=this.settledCards.get(id);return v?[{id,container:v.container,width:Number(v.container.getData('width')),height:Number(v.container.getData('height'))}]:[];}):[],{context,beat:timing}):undefined;
    if(plainExile&&this.presentation&&!this.presentation.replay){
      this.sushiSkillPayoff?.dispose();
      const payoff=mountSushiSkillPayoff(this,this.heroActionButton,this.presentation.score,event.eventId,{context,beat:timing,reduced:this.reducedMotion,root:this.view.root,releaseKings:()=>kingCharge?.release(),cards:(this.presentation.score.amoExile?.discardedIds??[]).flatMap(id=>{const v=this.settledCards.get(id);return v?[{id,container:v.container}]:[];}),onDispose:()=>{if(this.sushiSkillPayoff===payoff)this.sushiSkillPayoff=undefined;}});
      this.sushiSkillPayoff=payoff;
    }
    const shared={context,beat:timing,portrait:this.view.layout.mode==='portrait',liftRoom:18,effects:()=>!this.reducedMotion&&!this.presentation?.replay,targets:{H:this.scoreHeat,M:this.scoreMult},cells:{H:cells[0],M:cells[1]},animate:(config:Phaser.Types.Tweens.TweenBuilderConfig,c:EffectContext)=>this.animate(config,c),refresh:()=>this.fitScoreReadouts(),onRebound:(remaining:number)=>this.consumeScorePerformance(event,'rebound',{...timing,impact:remaining},context,number),onStep:(elapsed:number)=>{heroPose?.step(elapsed);kingCharge?.step(elapsed);listening?.step(elapsed);if(liue)this.liueSkillPayoff?.step(elapsed);if(plainExile)this.sushiSkillPayoff?.step(elapsed);},onDispose:()=>{heroPose?.dispose();kingCharge?.dispose();listening?.dispose();if(liue)this.liueSkillPayoff?.finishAnimation();if(plainExile)this.sushiSkillPayoff?.finishAnimation();}};
    const heroStrike=heroAction&&(heroPose||kingCharge||plainExile&&!this.reducedMotion&&!this.presentation?.replay)&&this.view.root?.active?(heroAction.positive?prepareHeroScoreStrike(this,this.view.root,heroAction,heroCards,shared):prepareHeroLossPose(this,heroAction,heroCards,shared)):undefined;
    if(heroPose&&!heroStrike)heroPose.dispose();if(listening&&!heroStrike)listening.dispose();
    const strike=heroStrike??(strikeCue&&marker?prepareJokerScoreStrike(this,this.view.root,marker,strikeCue,{...shared,onStep:undefined,onDispose:undefined,textureKey:jokerArtKey(event.sourceDefinitionId)??'',artBounds:marker.getData('scoreArtBounds')??{x:-32,y:-45,width:64,height:90},liftRoom:ownedJokerLiftRoom(marker,this.view.layout.mode==='portrait'?this.view.layout.hud.y+this.view.layout.hud.height+2:4)}):undefined);
    if((plainExile&&!heroStrike||heroAction&&!heroStrike)&&timing.phrase)timing.phrase={...timing.phrase,paired:false};
    const sourceEffects:Promise<void>[]=[];
    if(restoreKey?.hero&&timing.phrase?.role==='accent'&&!this.reducedMotion&&gameSession().speed===1)sourceEffects.push(this.waitHeroSubject(context));
    if(event.sourceType==='character'&&number)this.consumeScorePerformance(event,'activate',timing,context,number);
    // All source reactions wait for the actual packet arrival, including slow frames.
    let arrive!:()=>void;
    const impact=new Promise<void>(resolve=>{arrive=()=>{context.signal.removeEventListener('abort',arrive);resolve();};context.signal.addEventListener('abort',arrive,{once:true});});
    if(plainExile&&this.presentation){const score=this.presentation.score,hand=this.view.layout.hand,faces=(score.amoExile?.discardedIds??[]).flatMap(id=>{const v=this.settledCards.get(id);return v?[{id,container:v.container,remove:()=>{if(this.settledCards.get(id)===v)this.settledCards.delete(id);v.hit?.destroy();if(v.container.active)v.container.destroy();}}]:[];});sourceEffects.push(playSushiDiscardExit(score,event.eventId,faces,context,impact,hand.y+hand.height,this.reducedMotion||this.presentation.replay,(config,c)=>this.animate(config,c)));}
    const cardResponds=!!card&&this.cardRespondsTo(event,card);
    if(cardResponds&&card&&!strike)sourceEffects.push(this.illuminateCard(card,event,timing,context,impact));
    if(event.sourceType==='character'&&!strike&&!plainExile){
      sourceEffects.push(this.animateRole(note,duration,context,timing,impact));
      if(this.heroPortraitMotion&&this.presentation){const image=this.heroPortrait;sourceEffects.push(this.heroPortraitMotion.play({trace:this.presentation.score,event,context,arrival:impact,duration:timing.impact,replay:this.presentation.replay,onPhase:phase=>{if(image?.active)image.setData('scoreEventId',event.eventId).setData('scorePhase',phase);if(phase==='rebound')this.consumeScorePerformance(event,'rebound',{...timing,impact:timing.impact*.6},context,number);}}));}
    }else if(event.sourceType==='joker'&&sourceBenefit&&!strike){
      sourceEffects.push(this.animateJoker(event,duration,context,timing,impact));
    }else if(event.operation==='seal-joker'&&event.targetJokerInstanceId){
      sourceEffects.push(this.animateJoker({sourceInstanceId:event.targetJokerInstanceId,operation:'seal-joker'},duration,context,timing,impact).then(()=>{
        const view=this.jokerViews.get(event.targetJokerInstanceId!);if(!view||context.signal.aborted)return;
        view.setData('bossDisabled',true).setData('frameColor',T.red);(view.getData('frame') as Phaser.GameObjects.Rectangle).setStrokeStyle(2,T.red);
        (view.getData('valueLabel') as Phaser.GameObjects.Text).setText(this.view.layout.mode==='landscape'?'计分封禁':'封禁').setColor(C.red);
        const frame=view.getData('frame') as Phaser.GameObjects.Rectangle,input=this.bossPressureContext(),pressure=bossJokerPressure({...input,sealedJokerIds:[...new Set([...input.sealedJokerIds,event.targetJokerInstanceId!])]},event.targetJokerInstanceId!);if(pressure)mountBossPressure(this,view,frame.width,frame.height,pressure);
      }));
    }else if(card&&!cardResponds&&event.sourceType==='rule'){
      sourceEffects.push(this.focusSource(card.container,card.background,T.red,false,duration,context,timing,impact));
    }else if(event.sourceType==='rule'&&(R2_LONG_TERM_ITEMS.some(item=>item.id===event.sourceDefinitionId)||R2_TOOLS.some(tool=>tool.id===event.sourceDefinitionId)||R2_MODE_CATALOG.programs.some(program=>program.id===event.sourceDefinitionId))){
      const b=this.goldText.getBounds(),halo=this.view.add(this.add.graphics().lineStyle(3,T.brass,.9).strokeRoundedRect(b.x-4,b.y-4,b.width+8,b.height+8,8));
      sourceEffects.push(impact.then(()=>this.animate({targets:halo,alpha:{from:1,to:.15},duration:timing.impact,ease:'Sine.easeOut'},context)).then(()=>halo.destroy()));
      sourceEffects.push(this.floatNote(source,b.x+b.width/2,b.y-12,'#ffdda3',duration,context));
    }
    await (strike?.windup??this.wait(timing.windup,context));
    if(context.signal.aborted){arrive();return;}
    if(strike)await strike.fly();
    else {sourceEffects.push(this.transferToAccumulator(event,card,timing.flight+timing.impact,context));await this.wait(timing.flight,context);}
    if(context.signal.aborted){arrive();return;}
    if(strike)sourceEffects.push(strike.land());
    kingCharge?.release();arrive();
    if(context.signal.aborted)return;
    // The domain result is already saved. Only the display and SFX arrive with this hit.
    this.scoreTotal.setData('eventPhase','impact');this.landJokerMark(event);process?.arrive();if(liue)this.liueSkillPayoff?.arrive();if(plainExile)this.sushiSkillPayoff?.arrive();
    if(!this.presentation?.replay){this.targetAttachment?.release(event,context);if(event.sourceType==='character'&&event.sourceDefinitionId==='erxiang')this.targetAttachment?.impactConfirmedTarget(event,context);if(!this.reducedMotion&&heroAction?.kind==='exile'&&heroAction.positive)this.targetAttachment?.impactSavedTargets(heroAction.targetIds,context);}
    const retainedImpact=!this.presentation?.replay&&retainedRefillImpact(event,this.presentation?.retainedIds??[]);if(retainedImpact&&this.presentation){if(!this.presentation.score.laohuanFind?.activeIds.includes(retainedImpact))this.targetAttachment?.impactRetainedCard(retainedImpact,event.eventId,context);this.presentation.retainedIds=this.presentation.retainedIds.filter(id=>id!==retainedImpact);if(this.appliedRefill)this.appliedRefill.ids=this.appliedRefill.ids.filter(id=>id!==retainedImpact);}
    const impactCue=!scoreArrival(event)&&this.presentation?sourceImpact(this.presentation.score,event):undefined,impactSource=impactCue?this.jokerViews.get(impactCue.instanceId):undefined;
    const releaseSourceImpact=impactCue&&impactSource?mountSourceImpact(this,impactSource,impactCue,context.signal):undefined;
    restoreKey?.strike?.();
    if(restoreKey?.strike&&number&&!timing.phrase)number={...number,tier:number.tier===3?3:2,peak:number.kind==='multiply'?1.54:1.48};
    if(number&&timing.phrase)number={...number,peak:1+(number.peak-1)*timing.phrase.accentWeight};
    if(!this.presentation?.replay){
    if(number||(sourceBenefit&&(benefit||motion))){if(!number&&sourceBenefit&&this.presentation)this.audio.scoreImpact(this.presentation,event.eventId,'add',0,0,{paired:!this.reducedMotion&&!!motion&&(timing.phrase?.paired??true),durationMs:timing.impact/gameSession().speed,signal:context.signal,accentWeight:timing.phrase?.accentWeight,pulse:timing.phrase?.notePulse??timing.phrase?.pulse});}
    else if(event.sourceType==='character'&&(sourceBenefit&&timing.phrase?.role!=='receipt'||benefit&&event.reasonKey.startsWith('touye.lost.')))this.audio.sourceCue('character');
    else if(key?.kind==='multiply')this.audio.multiplier('multiply',index);
    else if(event.sourceType==='joker'&&sourceBenefit)this.audio.sourceCue(event.phase==='onHeldCard'?'held':'joker',index);
    else if(event.sourceType==='card'&&event.value.n!=='0')this.audio.sourceCue('card',index);
    else if(event.sourceType==='rule'&&(card||sourceBenefit||event.resourceBefore!==event.resourceAfter))this.audio.sourceCue(event.phase==='onStageClear'?'held':'boss');
    if(timing.phrase?.role!=='receipt'&&(!timing.phrase||!sourceBenefit&&!number)){
    if(!number&&(event.operation==='add-multiplier'||event.operation==='read-growth'&&(event.before.M.n!==event.after.M.n||event.before.M.d!==event.after.M.d)))this.audio.multiplier('add',index);
    else if(event.operation==='retrigger-card')this.audio.retrigger(index);
    if(['lucky-multiplier-check','lucky-gold-check','glass-check'].includes(event.operation))this.audio.chanceRoll(event.operation==='glass-check'?'glass':'lucky',event.value.n==='1');
    if(event.operation==='chance-heat-check')this.audio.chanceRoll('joker',event.value.n==='1');
    if(event.operation==='destroy-card')this.audio.glassBreak();
    if(event.operation==='upgrade-hand')this.audio.toolUse('planet');
    if(event.operation==='reward-consumable')this.audio.rareReveal();
    if(event.operation==='reward-free-reroll')this.audio.rareReveal();
    }
    }
    const impactDuration=timing.impact;
    // Positive committed values land on arrival; the existing impact slot supplies
    // the brief compressed hold and rebound, without extending the trace timeline.
    const positive=Rational.fromJSON(event.after.H).compare(Rational.fromJSON(event.before.H))>0||Rational.fromJSON(event.after.M).compare(Rational.fromJSON(event.before.M))>0;
    const accumulator=positive?(this.setAccumulator(event.after),Promise.resolve()):this.rollAccumulator(event,impactDuration,context);
    if(positive)this.showHighMultiplierAura(event,context);
    if(number){const cue=scoreArrival(event),color=cue?SCORE_CHANNEL[cue.kind].css:number.color;this.scoreTotal.setData('numberImpact',number);if(event.before.M.n!==event.after.M.n||event.before.M.d!==event.after.M.d)this.scoreMult.setColor(color);if(event.before.H.n!==event.after.H.n||event.before.H.d!==event.after.H.d)this.scoreHeat.setColor(color);}
    const loss=heroAction?.positive===false;
    const effects=[...sourceEffects,accumulator,...(strike||loss?[]:[this.pulseAccumulator(event,impactDuration,context,number,timing)]),...(loss?[]:[this.impactAccumulator(event,impactDuration,context,number,timing,!!strike)]),this.wait(impactDuration,context)],notes:Promise<void>[]=[];
    if((event.operation==='rescue-hand'||event.operation==='refund-hand')&&this.presentation&&!this.presentation.replay&&event.resourceBefore!==undefined&&event.resourceAfter!==undefined){
      this.presentation.resourcePlayLeft=event.resourceAfter;
      effects.push(this.pulseResource('play',event.resourceBefore,context,event.resourceAfter));this.audio.select();
    }
    if(event.operation==='add-gold'){
      if(this.presentation&&!this.presentation.replay&&event.resourceAfter!==undefined){
        effects.push(this.rollGold(event.resourceBefore??event.resourceAfter,event.resourceAfter,impactDuration,context));
      }
      if(!this.presentation?.replay&&timing.phrase?.role!=='receipt')this.audio.coin();
    }
    if(!scoreArrival(event)&&event.sourceType==='joker'&&sourceBenefit&&!key){
      const jv=this.jokerViews.get(event.sourceInstanceId);
      if(!releaseSourceImpact&&jv&&this.view.layout.mode!=='portrait'){const frame=jv.getData('frame') as Phaser.GameObjects.Rectangle;notes.push(this.floatNote(note,Number(jv.getData('baseX')),Number(jv.getData('baseY'))-frame.height/2-8,event.operation==='multiply-multiplier'||event.operation==='read-coefficient'?'#f6c0a4':'#ffe3ae',impactDuration+timing.rest,context));}
    }else if(!scoreArrival(event)&&event.sourceType==='character'){
      if(this.view.layout.mode!=='portrait')notes.push(this.floatNote(note,this.roleAvatar.x,this.roleAvatar.y-this.roleFrame.height/2-8,'#ffe3ae',impactDuration+timing.rest,context));
    }else if(!scoreArrival(event)&&card&&this.view.layout.mode!=='portrait')effects.push(this.floatNote(note,card.container.x,card.container.y,'#d3f0d3',impactDuration,context));
    await Promise.all(effects);
    if(context.signal.aborted)return;
    this.setAccumulator(event.after);
    this.scoreTotal.setData('eventPhase','rest');
    const growth=this.presentation?savedGrowthStamp(this.run,this.presentation.score,event):undefined;
    if(growth){this.statusText.setText(benefit!.title+' · 已存成长，下手生效').setData('growthStamp',growth);this.resultText.setText(benefit!.title+' · 成长已保存');}
    const earned=this.presentation&&!this.presentation.replay?growthEventPayoff(this.presentation.state,this.presentation.score,event):undefined;
    if(earned){const label=this.jokerViews.get(earned.instanceId)?.getData('valueLabel') as Phaser.GameObjects.Text|undefined;
      if(label){const value='↑'+earned.delta,previous=label.text;label.setText(value);const room=label.getData('labelRoom') as number|undefined;if(room&&label.width*1.08>room)label.setText(previous);else label.setColor(C.red).setData('growthPayoff',earned);if(!this.reducedMotion)notes.push(this.animate({targets:label,scaleX:{from:1.08,to:1},scaleY:{from:1.08,to:1},duration:Math.min(160,timing.rest),ease:'Sine.easeOut'},context));}
    }
    await Promise.all([this.wait(timing.rest,context),restoreKey?.release?.()??Promise.resolve(),...notes]);
    releaseSourceImpact?.();process?.dispose();
    if(context.signal.aborted)return;
    restoreKey?.();
    if(event.operation==='destroy-card'&&card){
      await this.breakGlass(card,context);
    }
    const joker=(this.presentation?.score.jokers??this.run.jokers).find(joker=>joker.instanceId===event.sourceInstanceId),jokerView=this.jokerViews.get(event.sourceInstanceId),label=jokerView?.getData('valueLabel') as Phaser.GameObjects.Text|undefined;
    if(event.operation==='increment-hands-scored'){
      const lifetime=this.jokerDefinition(event.sourceDefinitionId).hooks.flatMap(hook=>hook.operations).find(operation=>operation.kind==='expire-after-hands');
      if(lifetime?.kind==='expire-after-hands')label?.setText('余'+Math.max(0,lifetime.limit-Number(event.value.n)/Number(event.value.d))+'手');
    }else if(joker&&['consume-growth','add-growth','reset-growth','add-coefficient','reset-coefficient','increment-clear-cycle'].includes(event.operation))label?.setText(this.jokerValue(joker));
    if(event.operation==='destroy-joker'&&jokerView){
      label?.setText('已销毁');
      await this.animate({targets:jokerView,alpha:0,scale:{from:1,to:.8},duration:this.reducedMotion?40:180},context);
      if(!context.signal.aborted){(jokerView.getData('hit') as Phaser.GameObjects.Rectangle|undefined)?.destroy();jokerView.destroy();this.jokerViews.delete(event.sourceInstanceId);}
    }
  }
  private async rollGold(before:number,after:number,duration:number,context:EffectContext,audible=true):Promise<void> {
    const show=(value:number)=>{if(this.presentation)this.presentation.resourceGold=value;this.goldText.setText((this.view.layout.shortLandscape?'':'金币 ')+value+(this.view.layout.shortLandscape?' 金':''));};
    if(this.reducedMotion||Math.max(before,after)>1000000000){show(after);this.updateHud();return;}
    show(before);
    const counter={value:before};if(audible)this.audio.scoreRoll(duration/gameSession().speed,'total',1);
    await Promise.all([this.animate({targets:counter,value:after,duration,ease:'Cubic.easeOut',onUpdate:()=>show(Math.round(counter.value))},context),this.animate({targets:this.goldText,scale:{from:1.35,to:1},duration,ease:'Back.easeOut'},context)]);
    if(!context.signal.aborted){show(after);this.updateHud();}
  }
  private async breakGlass(card:CardView,context:EffectContext):Promise<void> {
    const c=card.container,b=card.background;
    if(this.reducedMotion){c.setAlpha(.25);card.scoringMark.setText('已碎').setVisible(true);return;}
    const shards=Array.from({length:7},(_,i)=>this.view.add(this.add.triangle(c.x,c.y,-4,-6,5,-2,0,7,i%2?0xb7e9ed:0xf5faf0,.9).setAngle(i*47)));
    await Promise.all([this.animate({targets:c,alpha:0,scaleX:c.scaleX*.85,scaleY:c.scaleY*.85,duration:220},context),...shards.map((shard,i)=>this.animate({targets:shard,x:shard.x+Math.cos(i*2.39996)*b.width*.6,y:shard.y+Math.sin(i*2.39996)*b.height*.45,angle:shard.angle+80,alpha:0,duration:300,ease:'Cubic.easeOut'},context).then(()=>shard.destroy()))]);
  }
  private ensureTraceSource(event:ScoreEvent):void {
    if(event.sourceType!=='joker'||this.jokerViews.has(event.sourceInstanceId))return;
    const definition=this.jokerDefinition(event.sourceDefinitionId),index=Math.min(this.jokerViews.size,R2_LIMITS.jokerSlots-1),b=this.view.layout.slots[index];
    const marker=this.view.add(this.add.container(b.x+b.width/2,b.y+b.height/2)),frame=this.add.rectangle(0,0,b.width,b.height,T.paperLight,0).setStrokeStyle();marker.add(frame);
    const key=jokerArtKey(definition.id);let bounds:Box={x:-b.width/2,y:-b.height/2,width:b.width,height:b.height};
    if(key&&this.textures.exists(key)){const image=animateJokerImage(this,this.add.image(0,0,key));image.setScale(Math.min((b.width-2)/image.width,(b.height-2)/image.height));marker.add(image);bounds={x:-image.displayWidth/2,y:-image.displayHeight/2,width:image.displayWidth,height:image.displayHeight};}
    else drawJokerMotif(this,marker,definition.id,0,0,Math.min(b.width,b.height)*.75,definition);
    const label=this.add.text(-b.width/2+3,b.height/2-16,'回看来源',{fontFamily:UI_FONT,fontSize:'14px',color:C.red}).setVisible(false);marker.add(label);
    marker.setData('frame',frame).setData('frameColor',T.ink).setData('valueLabel',label).setData('slotIndex',index).setData('baseX',marker.x).setData('baseY',marker.y);
    const visual=ownedJokerScoreLayer(this,marker),saved=this.presentation?.score.sourceJokers.find(j=>j.instanceId===event.sourceInstanceId);mountPolychromeCardIridescence(this,visual,bounds,saved?.edition);this.jokerViews.set(event.sourceInstanceId,marker);
  }
  private showTraceHeldCard(id:string):void {
    if(!this.presentation||this.settledCards.has(id))return;
    const index=this.cardViews.findIndex(view=>view.card.id===id);if(index<0||this.view.layout.cards[index]?.visible)return;
    const current=this.view.layout;this.handStart=index<current.handStart?index:index-current.visibleCardCount+1;
    const l=this.view.layout;
    this.cardViews.forEach((view,i)=>{if(this.settledCards.has(view.card.id))return;const area=l.cards[i];view.container.setVisible(area.visible).setPosition(area.visual.x+area.visual.width/2,area.visual.y+area.visual.height/2).setAngle(0);view.hit?.setVisible(false);});
    this.updateHandCount();
  }
  /** The stage's public rule is displayed without creating an input surface. */
  private presentBossRuleCue():void {
    const stage=this.run.stage,boss=stage?.boss;if(!stage||!boss||this.reducedMotion||document.hidden)return;
    const definition=R2_BOSSES.find(row=>row.id===boss.definitionId);if(!definition)return;
    const l=this.view.layout,mobile=l.mode==='portrait',width=Math.min(mobile?l.width*.85:360,mobile?l.width*.85:l.playedArea.width);
    const suit=boss.disabledSuit?' · '+stageSuitLabel(boss.disabledSuit):'';
    const budget=boss.definitionId==='B09'?' 本场初始'+stage.initialHands+'次出牌。':'';
    const copy='本局限制：'+definition.name+suit+'\n'+definition.rule+budget;
    const density=textDensity(this),label=this.add.text(0,0,copy,{fontFamily:UI_FONT,fontSize:mobile?'16px':'18px',color:'#F5E8CC',resolution:density,wordWrap:{width:Math.max(1,width-52),useAdvancedWrap:true},lineSpacing:2}).setName('boss/restriction-text');
    const h=Math.max(72,label.height+24),box=bossRuleCuePlacement(l.width,l.height,l.scoreBoard,l.playedArea,[l.hud,l.jokers,l.scoreBoard,l.hand,l.handLabel,l.piles,l.tools,l.actions,...l.slots],mobile,h);
    if(!box){label.destroy();return;}
    this.bossRuleCue?.destroy();
    const group=this.view.add(this.add.container(Math.round(box.x*density)/density,Math.round(box.y*density)/density)).setName('boss/restriction-cue').setData('cueBounds',box);
    const sheet=this.add.graphics().fillStyle(0x160f0c,.24).fillRoundedRect(2,3,box.width-2,box.height-3,6)
      .fillStyle(0x30251f,.99).fillRoundedRect(0,0,box.width,box.height-3,6)
      .fillStyle(0x76583c,.14).fillRoundedRect(3,3,box.width-6,17,3)
      .lineStyle(1,0xc9a65f,.95).strokeRoundedRect(.5,.5,box.width-1,box.height-4,6)
      .lineStyle(1,0xf5e8cc,.18).strokeRoundedRect(4,4,box.width-8,box.height-11,3);
    const lines=this.add.graphics().lineStyle(1,0xc9a65f,.8).lineBetween(12,6,box.width-12,6).lineBetween(12,box.height-9,box.width-12,box.height-9).setAlpha(0).setScale(.96,1);
    const seal=this.add.container(Math.round((box.width-24)*density)/density,21).setAlpha(0),stamp=this.add.graphics().fillStyle(0xa13e31,1).fillRoundedRect(-9,-9,18,18,2).lineStyle(1,0xf5e8cc,.85).strokeRoundedRect(-7,-7,14,14,1),mark=this.add.text(0,0,'限',{fontFamily:UI_FONT,fontSize:'12px',fontStyle:'bold',color:'#F5E8CC',resolution:density}).setOrigin(.5);
    prepareTextScale(mark,1.16);seal.add([stamp,mark]);label.setPosition(16,11);crispText(label);group.add([sheet,lines,label,seal]);this.bossRuleCue=group;
    const runId=this.run.runId,stageIndex=stage.index,valid=()=>group.active&&this.bossRuleCue===group&&!document.hidden&&!this.reducedMotion&&!document.querySelector('dialog[open]')&&!this.playing&&!this.presentation&&this.run.runId===runId&&this.run.stage?.index===stageIndex&&this.run.phase==='await-input';
    const live=()=>{if(valid())return true;if(group.active)group.destroy();if(this.bossRuleCue===group)this.bossRuleCue=undefined;return false;};
    if(live())this.tweens.add({targets:lines,alpha:1,scaleX:1,duration:450,ease:'Sine.easeOut'});
    this.time.delayedCall(150,()=>{if(!live())return;seal.setAlpha(1).setScale(1.16);this.tweens.add({targets:seal,scaleX:1,scaleY:1,duration:180,ease:'Cubic.easeOut'});});
    this.time.delayedCall(3000,()=>{if(!live())return;this.tweens.add({targets:group,alpha:0,duration:300,ease:'Sine.easeIn',onComplete:()=>{if(group.active)group.destroy();if(this.bossRuleCue===group)this.bossRuleCue=undefined;}});});
  }
  /** Decorative only: the persistent status and every input remain in place. */
  private presentLastPlayCue():void {
    const l=this.view.layout,box=lastPlayCuePlacement(l.width,l.height,l.scoreBoard,l.playedArea,
      [l.hud,l.jokers,l.scoreBoard,l.playedArea,l.hand,l.handLabel,l.piles,l.tools,l.tableActions.play,l.tableActions.discard,...l.slots],l.mode==='portrait');
    if(!box)return; // No safe room: keep the existing high-contrast static warning.
    this.lastPlayCue?.destroy();
    const density=textDensity(this),group=this.view.add(this.add.container(Math.round(box.x*density)/density,Math.round(box.y*density)/density)).setName('warning/last-play-cue').setData('cueBounds',box),paper=this.add.graphics(),seal=this.add.container(24,22);
    const frame=this.add.graphics().fillStyle(0x160f0c,.25).fillRoundedRect(1,3,box.width-2,box.height-3,5)
      .fillStyle(0x30251f,.99).fillRoundedRect(0,0,box.width,box.height-2,5)
      .fillStyle(0x76583c,.14).fillRoundedRect(3,3,box.width-6,16,3)
      .lineStyle(1,0xc9a65f,.95).strokeRoundedRect(.5,.5,box.width-1,box.height-3,5)
      .lineStyle(1,0xf5e8cc,.18).strokeRoundedRect(3.5,3.5,box.width-7,box.height-9,3);
    group.add(frame);
    paper.fillStyle(0xc9a65f,.8).fillRect(11,5,box.width-22,1).fillRect(11,box.height-6,box.width-22,1);paper.setAlpha(0).setScale(.94,1);group.add(paper);
    const stamp=this.add.graphics().fillStyle(0xb8473a,1).fillRoundedRect(-10,-10,20,20,2).lineStyle(1,0xf5e8cc,.9).strokeRoundedRect(-8,-8,16,16,1);
    const mark=this.add.text(0,0,'末',{fontFamily:UI_FONT,fontSize:'14px',fontStyle:'bold',color:'#F5E8CC',resolution:density}).setOrigin(.5);prepareTextScale(mark,1.18);seal.add([stamp,mark]);seal.setAlpha(0);group.add(seal);
    const label=this.add.text(44,box.height/2,'仅剩最后1次出牌',{fontFamily:UI_FONT,fontSize:l.mode==='portrait'?'16px':'19px',fontStyle:'bold',color:'#F5E8CC',resolution:density}).setOrigin(0,.5).setName('warning/last-play-text');crispText(label);group.add(label);
    this.lastPlayCue=group;const runId=this.run.runId,stageIndex=this.run.stage!.index;
    const valid=()=>group.active&&this.lastPlayCue===group&&!this.playing&&!this.presentation&&!document.hidden&&this.run.runId===runId&&this.run.stage?.index===stageIndex&&this.run.phase==='await-input'&&this.handsLeft===1;
    const live=()=>{if(valid())return true;if(group.active)group.destroy();if(this.lastPlayCue===group)this.lastPlayCue=undefined;return false;};
    this.time.delayedCall(150,()=>{if(live())this.tweens.add({targets:paper,alpha:1,scaleX:1,duration:180,ease:'Sine.easeOut'});});
    this.time.delayedCall(300,()=>{if(!live())return;seal.setAlpha(1).setScale(1.18);this.tweens.add({targets:seal,scaleX:1,scaleY:1,duration:150,ease:'Cubic.easeOut'});this.audio.lastPlayWarning();});
    this.time.delayedCall(2200,()=>{if(!live())return;this.tweens.add({targets:group,alpha:0,duration:300,ease:'Sine.easeIn',onComplete:()=>{if(group.active)group.destroy();if(this.lastPlayCue===group)this.lastPlayCue=undefined;}});});
  }
  private async pulseResource(kind:'play'|'discard',before:number,context:EffectContext,after?:number):Promise<void> {
    if(context.signal.aborted)return;
    const count=this.resourceCounts[kind],remaining=after??(kind==='play'?this.handsLeft:this.run.stage!.discardsLeft),amount=before-remaining,cost=kind==='play'?1:r2DiscardCost(this.run);count.setText(remaining+' 次');
    // The persistent last-play warning supplies the one highlight after scoring completes.
    if(kind==='play'&&remaining===1&&this.run.phase==='await-input')return;
    this.audio.resourceSpend(kind,remaining,amount,cost);
    const ended=kind==='play'&&this.run.phase!=='await-input',critical=!ended&&remaining<2*cost,color=critical?0xf7a281:0xbfe4b7;
    const note=(kind==='play'?'出牌':'弃牌')+(amount>0?' −'+amount+' 次':amount===0?'次数已返还':' +'+(-amount)+' 次')+(ended?'':remaining<cost?' · 次数已用完':critical?' · 只剩最后一次':'');
    this.statusMessage=note;this.updateControls();
    const halo=this.view.add(this.add.graphics().setPosition(count.x,count.y));
    halo.fillStyle(color,.18).fillRoundedRect(-26,-16,52,32,8).lineStyle(2,color,.85).strokeRoundedRect(-26,-16,52,32,8);
    this.view.root.bringToTop(count);
    try {
      if(this.reducedMotion){halo.setVisible(false);await this.wait(180,context);return;}
      await Promise.all([
        this.animate({targets:count,scaleX:{from:critical?1.85:1.6,to:1},duration:critical?520:420,ease:'Back.easeOut'},context),
        this.animate({targets:halo,scaleX:{from:.75,to:1.45},alpha:{from:1,to:0},duration:critical?520:420,ease:'Cubic.easeOut'},context),
      ]);
    } finally {if(count.active){count.setScale(1);if(this.statusMessage===note){this.statusMessage='';this.updateControls();}}halo.destroy();}
  }
  private showOpeningScore(score:ScoreTrace,context:EffectContext):KeyCueCleanup {
    const event=score.events.find(e=>e.phase==='finalScore')!;
    const key:JokerKeyHighlight={eventId:event.eventId,kind:'opening',heroId:this.run.characterId,cause:'本局前五手内真实结算',landing:savedAmoExileFormula(score)??readableScoreFormula(score.accumulator.H,score.accumulator.M,score.finalScore),fact:{eventId:event.eventId,sourceInstanceId:event.sourceInstanceId,definitionId:'',title:(this.run.phase==='run-lost'?'本局结束 · 实际得分 · ':'开场得分 · ')+HAND_LABELS[score.handType],effect:'已结算 '+heatText(score.finalScore),condition:'真实已保存得分',destination:'本手实际得分',next:'继续自主选牌'}};
    return this.showKeyHighlight(key,context);
  }
  private async award(score:ScoreTrace,presentation:NonNullable<GameScene['presentation']>,context:EffectContext):Promise<void> {
    if(context.signal.aborted)return;
    const finalEvent=score.events.find(event=>event.phase==='finalScore'),beat=finalEvent&&presentation.phrase.get(finalEvent.eventId),landingDuration=beat?.impact??430;
    this.scoreTotal.setData('eventId',finalEvent?.eventId).setData('eventPhase','converge').setData('phraseBeat',beat);
    const target=BigInt(this.stage.targetHeat),points=BigInt(score.finalScore);
    if(!presentation.replay)presentation.resourceGold=score.events.find(event=>event.phase==='onStageClear'&&event.operation==='add-gold'&&event.resourceBefore!==undefined)?.resourceBefore??presentation.state.gold;
    const celebration=scoreCelebration(presentation.displayHeat,presentation.state.stage!.heat,this.stage.targetHeat);
    const tier=celebration.cleared?Math.min(3,celebration.tier+1):points*3n>=target?1:0;
    await this.convergeScore(context,beat?.windup);if(context.signal.aborted)return;
    this.setAccumulator(score.accumulator);this.setDisplayedProduct(score.finalScore);
    this.resultText.setText((presentation.replay?'回看 · ':celebration.cleared?celebration.label+' · ':HAND_LABELS[score.handType]+' · ')+'+'+heatText(score.finalScore));
    this.breakdownText.setText(savedAmoExileFormula(score)??readableScoreFormula(score.accumulator.H,score.accumulator.M,score.finalScore));
    presentation.credited=true;this.updateHud();
    this.scoreTotal.setAlpha(1);
    this.scoreTotal.setData('eventId',score.events.find(event=>event.phase==='finalScore')?.eventId).setData('eventPhase','award').setData('phrasePhase','settle');
    const finalId=score.events.find(event=>event.phase==='finalScore')?.eventId;
    if(finalId&&!presentation.replay&&this.scoreHaptic?.generation===context.generation)this.scoreHaptic.scope.settlementArrived(finalId);
    this.scoreTotal.setColor(celebration.cleared&&celebration.tier>=2?'#80551f':tier?C.red:C.ink);
    if(context.signal.aborted)return;

    if(finalEvent&&beat){this.consumeScorePerformance(finalEvent,'settle',beat,context,{kind:'key',tier:presentation.state.phase==='run-lost'?0:scoreFireLevel(presentation.originHeat,score.finalScore,this.stage.targetHeat),chain:score.events.filter(e=>numberImpact(e,this.stage.targetHeat)?.kind==='multiply').length});this.keepScoreReadable();}
    const effects:Promise<void>[]=[];
    if(finalEvent)effects.push(presentScoreCredit(this,this.view.root,{total:this.scoreTotal,hud:this.heatText,value:score.finalScore,eventId:finalEvent.eventId,duration:landingDuration,reduced:this.reducedMotion||presentation.replay,context,animate:(config,c)=>this.animate(config,c)}));
    // The credited heat rolls up in the HUD; the exact saved value always lands last.
    const heatFrom=BigInt(presentation.displayHeat),heatTo=BigInt(presentation.state.stage!.heat);
    if(!this.reducedMotion&&heatTo>heatFrom&&heatTo-heatFrom<10000000000n){
      // Recorded final landing replaces the former synthesized rolling tone.
      const roll={t:0};this.rollingHeat=true;
      effects.push(this.animate({targets:roll,t:1,duration:landingDuration,ease:'Cubic.easeOut',onUpdate:()=>{
        presentation.displayHeat=(heatFrom+BigInt(Math.floor(Number(heatTo-heatFrom)*roll.t))).toString();this.updateHud();
      }},context).then(()=>{this.rollingHeat=false;presentation.displayHeat=presentation.state.stage!.heat;if(!context.signal.aborted)this.updateHud();}));
    }else {presentation.displayHeat=presentation.state.stage!.heat;this.updateHud();}
    if(!this.reducedMotion){
      effects.push(this.pulseScoreNumber(this.scoreTotal,1.28+scoreFireLevel(presentation.originHeat,score.finalScore,this.stage.targetHeat)*.04,landingDuration,context,'key',true));
      effects.push(this.animate({targets:this.heatText,scale:{from:celebration.cleared?1.1:1.04,to:1},duration:landingDuration,ease:'Back.easeOut'},context));
    }
    effects.push(this.wait(this.reducedMotion?180:landingDuration+(beat?.rest??130),context));await Promise.all(effects);if(context.signal.aborted)return;this.scoreTotal.setColor(C.ink);this.scoreHeat.setColor(C.jade);this.scoreMult.setColor(C.red);
  }
  private convergeScore(context:EffectContext,duration=100):Promise<void> {
    return this.reducedMotion||this.presentation?.replay?this.wait(this.reducedMotion?0:duration,context):presentScoreConvergence(this,this.view.root,{heat:this.scoreHeat,mult:this.scoreMult,total:this.scoreTotal,duration,context,animate:(config,c)=>this.animate(config,c)});
  }

  private async presentTrace(score:ScoreTrace,state:RunState,views:readonly CardView[],lifecycle:number,intent:number,beforeHeat=this.heat,replay=false,previousTrace:ScoreTrace|null=this.run.lastTrace,beforeHands?:number,beforeGold?:number,gifts:readonly SavedStageGift[]=[],heroReceipt?:{before:RunState;result:CommandResult<RunState>}):Promise<void> {
    this.effects.clear();this.highMultiplierAuraDispose?.();this.highMultiplierAuraDispose=undefined;const generation=this.effects.generation;
    this.draftPanel?.hide();
    const originHeat=replay?(BigInt(beforeHeat)>BigInt(score.finalScore)?BigInt(beforeHeat)-BigInt(score.finalScore):0n).toString():beforeHeat;
    const retainedIds=replay?[]:[...new Set([...(this.appliedRefill?.ids??[]),...(score.laohuanFind?.batchIds??[])])],orderedEvents=remainingScoreEvents(score).filter(event=>!isNeutralScoreReceipt(event)),phrase=scorePhrase(orderedEvents,this.stage.targetHeat,gameSession().speed,score,retainedIds);
    const auraEvents=[...(score.events[0]?[score.events[0]]:[]),...orderedEvents.filter(event=>!gifts.some(gift=>gift.eventId===event.eventId))];
    const auraCue=firstScoreHighMultiplierCue({...score,events:auraEvents},replay,this.stage.targetHeat);
    const auraEventId=auraCue?.eventId;
    const hand=score.cards,presentation={generation,lifecycle,intent,state,score,phrase,hand,retainedIds,displayHeat:beforeHeat,originHeat,replay,previousTrace,credited:replay,resourcePlayLeft:!replay&&beforeHands!==undefined?beforeHands-1:undefined,resourceGold:!replay?beforeGold:undefined,resourceTools:!replay?gifts[0]?.inventoryBefore:undefined,gifts:replay?[]:gifts,auraEventId,auraTier:auraCue?.tier,auraPlayed:false,auraEnding:false,liueListeningShown:false};this.presentation=presentation;
    // This trace has already been committed by the play command.
    const openingAura=auraEvents.find(event=>event.eventId===auraEventId);
    if(replay){
      this.handStart=0;
      this.cardViews.forEach(view=>{view.hit?.destroy();view.sheenTween?.remove();this.tweens.killTweensOf(view.container);view.container.destroy();});
      this.cardViews=score.cards.map((card,i)=>{const box=this.view.layout.cards[i],view=this.cardPiece(card,box.visual);this.view.add(view.container);view.container.setVisible(box.visible);return view;});
      this.jokerViews.forEach(view=>{(view.getData('hit') as Phaser.GameObjects.GameObject|undefined)?.destroy();view.destroy();});this.renderJokerRack(score.sourceJokers);
    }
    this.refreshSelection();this.updateHud();this.setSettlementFocus(true);this.previewCards?.destroy();this.previewCards=undefined;(this.view.root.list.find(o=>o.name==='table/played-label') as Phaser.GameObjects.Text|undefined)?.setText('已出牌');this.placePlayedCaption(true);
    [this.scoreHeat,this.scoreMult,this.scoreTotal,...this.scoreLabels].forEach(text=>text.setVisible(true));
    this.scoreTotal.setAlpha(replay?1:.62);
    this.view.root.list.filter(o=>o.name.startsWith('score/formula-')).forEach(o=>(o as Phaser.GameObjects.Text).setVisible(true));
    (this.view.root.list.find(o=>o.name==='score/total-pedestal') as Phaser.GameObjects.Graphics|undefined)?.setVisible(true);
    this.scoreLabels.forEach((label,i)=>label.setText(['筹码','倍率','本手得分'][i]));this.resultText.setText((replay?'回看 · ':'打出 · ')+HAND_LABELS[score.handType]);
    this.settledCards.clear();const consumedIds=[...score.sets.playedIds,...(score.sets.assistConsumedIds??[])],boxes=this.landingBoxes(consumedIds.length);
    const landing=consumedIds.map((id,i)=>{
      const view=views.find(view=>view.card.id===id)??this.cardViews.find(view=>view.card.id===id)??this.cardPiece(score.cards.find(card=>card.id===id)!,boxes[i]);
      this.settledCards.set(id,view);view.container.setVisible(true);view.selectionMark?.setText('助').setVisible(score.sets.assistConsumedIds?.includes(id)??false);if(score.sets.assistConsumedIds?.includes(id))view.background.setStrokeStyle(3,T.brass);view.hit?.disableInteractive();return {view,box:boxes[i]};
    });
    // Keep the saved cost faces readable until the hero event's ordinary discard.
    for(const id of score.amoExile?.use?score.amoExile.discardedIds:[]){const v=this.cardViews.find(view=>view.card.id===id);if(v){this.settledCards.set(id,v);v.hit?.disableInteractive();v.selectionMark?.setText('弃').setVisible(true);}}
    const base=score.events[0],baseProduct=Rational.fromJSON(base.after.H).multiply(Rational.fromJSON(base.after.M)).floor().toString();
    const baseCue=!replay&&BigInt(baseProduct)>0n&&scoreFireLevel(originHeat,baseProduct,this.stage.targetHeat)>0;
    this.effects.enqueue(async context=>{
      const attachment=replay||score.amoExile?.use?undefined:savedHeroAttachment(score,this.run.characterId);
      if(!replay&&score.amoExile?.use)this.targetAttachment?.beginSushiDiscard(score,context);
      else if(attachment){if(attachment.targetIds)this.targetAttachment?.retainTargets(attachment.targetIds);this.targetAttachment?.commit(attachment.event.eventId,context,attachment.targetIds??[]);}else if(!presentation.retainedIds.length)this.targetAttachment?.clear();
      this.scoreHaptic?.scope.cancel();this.scoreHaptic=replay?undefined:{generation:context.generation,scope:Haptics.shared.createScope(context.signal)};
      if(!replay)this.audio.playHand();
      await Promise.all([...(score.xiemuBurn?.cost&&!replay?[this.rollGold(score.xiemuBurn.goldBefore,score.xiemuBurn.goldAfter,Math.max(140,65*gameSession().speed),context,false)]:[]),...(beforeHands!==undefined&&!replay?[this.pulseResource('play',beforeHands,context,beforeHands-1)]:[]),...landing.map(async({view,box},i)=>{
        const sx=box.width/Number(view.container.getData('width')),sy=box.height/Number(view.container.getData('height'));
        const tx=box.x+box.width/2,ty=box.y+box.height/2;
        if(this.reducedMotion){view.container.setPosition(tx,ty).setScale(sx,sy).setAngle(0);return;}
        const start={x:view.container.x,y:view.container.y,scaleX:view.container.scaleX,scaleY:view.container.scaleY,angle:view.container.angle},mid={x:(start.x+tx)/2,y:Math.min(start.y,ty)-64},flight={t:0};
        await this.animate({targets:flight,t:1,duration:230,delay:i*55,ease:'Sine.easeInOut',onUpdate:()=>{
          if(!view.container.active)return;const t=flight.t,u=1-t;
          view.container.setPosition(u*u*start.x+2*u*t*mid.x+t*t*tx,u*u*start.y+2*u*t*mid.y+t*t*ty)
            .setScale(start.scaleX+(sx-start.scaleX)*t,start.scaleY+(sy-start.scaleY)*t)
            .setAngle(start.angle*(1-t)+(i%2===0?-3:3)*Math.sin(t*Math.PI));
        }},context);
        if(!view.container.active||context.signal.aborted)return;
        if(!replay)this.audio.cardLand();
        view.container.setScale(sx*1.07,sy*.9).setAngle(0);
        this.targetAttachment?.refreshLandingGeometry();
        await this.animate({targets:view.container,scaleX:sx,scaleY:sy,duration:110,ease:'Back.easeOut'},context);
      })]);
      if(context.signal.aborted)return;
      if(attachment){
        // Source and target effects already follow the real moving cards.
        this.targetAttachment?.landed(context);
        if(attachment.event.reasonKey==='erxiang.handoff'&&!this.reducedMotion)await this.wait(this.targetAttachment?.sourceRemaining()??0,context);
      }
      if(context.signal.aborted)return;this.setAccumulator(base.after);this.breakdownText.setText('牌型 '+HAND_LABELS[score.handType]+' · ★ '+score.sets.activeScoringIds.length+' 张计分');
      if(presentation.auraEventId===base.eventId)this.showHighMultiplierAura(base,context);
      // Base landing and the quiet lead-in belong to this same queue, once.
      const baseEffects:Promise<void>[]=[];
      if(baseCue){this.scoreTotal.setData('eventId',base.eventId).setData('eventPhase','base-impact');baseEffects.push(this.pulseAccumulator(base,180,context),this.impactAccumulator(base,180,context));}
      const formation=fourCardFormation(score);
      if(formation){
        const view=this.jokerViews.get(formation.instanceId),frame=view?.getData('frame') as Phaser.GameObjects.Rectangle|undefined;
        const type=HAND_LABELS[formation.handType],name=this.jokerDefinition(formation.definitionId).name;
        this.resultText.setText(name+' · 四张普通'+type);this.breakdownText.setText(name+'允许4张普通'+type+'；同花顺仍须5张。');
        if(view&&frame){if(!replay)this.audio.sourceCue('joker');await Promise.all([this.focusSource(view,frame,T.brass,false,380,context),this.floatNote('四张'+type,view.x,view.y-frame.height/2-8,'#ffe3ae',380,context)]);}
      }
      await Promise.all(baseEffects);
    });
    this.effects.enqueue(context=>this.wait(this.reducedMotion?100:baseCue&&!fourCardFormation(score)?0:Math.max(120,60*gameSession().speed),context));
    const payoffs=heroPayoffs(state,score,replay),payoffByEvent=new Map(payoffs.map(k=>[k.eventId,k]));
    let jokerIndex=0,multiplyOrdinal=0;
    const opponentCues=opponentCuePlan(state,score,this.shownOpponentKinds,replay);
    const queueOpponent=(cue:typeof opponentCues[number])=>{this.shownOpponentKinds.add(cue.kind);this.effects.enqueue(context=>presentOpponentBeat(this,toolInventoryPlayedArea(this.view.layout),cue,context.signal,this.reducedMotion));};
    for(const event of orderedEvents){
      for(const cue of opponentCues.filter(cue=>cue.eventId===event.eventId&&cue.placement==='before-event'))queueOpponent(cue);
      if(event.phase==='finalScore'){
        this.effects.enqueue(context=>this.award(score,presentation,context));
        // EffectQueue is serial: the result and cumulative heat land before a reaction.
        for(const cue of opponentCues.filter(cue=>cue.eventId===event.eventId&&cue.placement==='after-result'&&cue.phase==='reaction'))queueOpponent(cue);
        continue;
      }
      const index=event.sourceType==='joker'?jokerIndex++:event.sourceType==='character'?0:score.sets.activeScoringIds.indexOf(event.targetCardId??'');
      const number=numberImpact(event,this.stage.targetHeat,multiplyOrdinal+1);if(number?.kind==='multiply')multiplyOrdinal++;
      const beat=phrase.get(event.eventId)!;this.effects.enqueue(context=>this.showScoreEvent(event,Math.max(0,index),beat,context,payoffByEvent.get(event.eventId),number));
    }
    this.effects.enqueue(async context=>{
      if(this.presentation!==presentation||!presentation.auraPlayed||!this.highMultiplierAuraDispose||this.reducedMotion)return;
      presentation.auraEnding=true;
      await this.wait(HIGH_MULTIPLIER_FADE_MS+50,context);
    });
    const charge=!replay&&heroReceipt&&savedHeroCharge(heroReceipt.before,heroReceipt.result);
    if(charge&&heroReceipt)this.effects.enqueue(async context=>{const beat=this.heroReceiptBeat(charge.targetIds.length);this.resultText.setText('文成公主 · '+(charge.gained?'蓄势 ':'蓄势清空 ')+charge.before+' → '+charge.after);this.statusText.setText('蓄势已保存 · 本次没有额外倍率').setData('heroChargeReceipt',charge);if(charge.gained)this.consumeSavedHeroAction(charge.eventId,charge.sourceInstanceId,charge.targetIds,context,beat.impact,.22);const portrait=this.heroPortraitMotion?.bindChargeGesture(heroReceipt.before,heroReceipt.result,{context,beat});await this.playHeroReceipt(charge.targetIds,charge.eventId,beat,context,portrait,charge.gained);});
    // Outcome follows every score/resource event, including post-result settlements.
    for(const cue of opponentCues.filter(cue=>cue.phase==='outcome'))queueOpponent(cue);
    let failed=false;
    try {
      // Mount under the queue's cancellation scope before its first card
      // animation; never consult a preview or compute the score again.
      if(openingAura){
        const context=this.effects.context;
        if(!this.reducedMotion)await this.audio.prepareHighMultiplierFire(context.signal);
        if(!this.effects.isCurrent(generation)||context.signal.aborted||this.presentation!==presentation)return;
        this.showHighMultiplierAura(openingAura,context);
      }
      await this.effects.drain();
    } catch {failed=true;this.effects.clear();if(this.alive(lifecycle,intent))this.resultText.setText('计分动画已停止，结果已保存。');}
    if(this.alive(lifecycle,intent)&&this.presentation===presentation&&(failed||this.effects.isCurrent(generation)))this.completePresentation(presentation);
  }

  private completePresentation(presentation:NonNullable<GameScene['presentation']>):void {
    if(!this.alive(presentation.lifecycle,presentation.intent))return;
    this.highMultiplierAuraDispose?.();this.highMultiplierAuraDispose=undefined;
    this.sushiSkillPayoff?.dispose();this.sushiSkillPayoff=undefined;
    this.liueSkillPayoff?.dispose();this.liueSkillPayoff=undefined;
    this.targetAttachment?.clear();this.heroPortraitMotion?.reset();this.giftDelivery?.cancel();this.giftEvent=undefined;
    this.stopScoreFire();this.setSettlementFocus(false);
    this.laohuanFindRank=null;this.erxiangTargetId=null;this.azaoRelease=false;this.xiemuBurn=0;this.amoExile=false;this.presentation=undefined;this.run=presentation.state;this.selectedIds.clear();this.assistIds=[];this.assistGestureStart=undefined;this.statusMessage=opponentSavedStatus(presentation.score)||savedHeroResult(this.run)||handGrowthChanges(this.run)[0]?.line||'';this.updateHud();this.updateHeroControl();
    if(this.run.phase==='stage-cleared'||this.run.phase==='run-won'){this.finishStage(true,true,!presentation.replay);return;}
    if(this.run.phase==='run-lost'){this.finishStage(false,!presentation.replay);return;}
    this.playing=false;if(this.layoutRefreshPending)this.layoutRefreshPending=false;this.render();this.revealDrawnCards(presentation.hand.map(card=>card.id));
  }

  fastForward():void {if(this.xinRefillSequence?.active)this.cardViews.filter(view=>view.dealing).forEach(view=>this.revealCard(view));this.heroPortraitMotion?.reset();this.giftDelivery?.cancel();this.targetAttachment?.clear();const presentation=this.presentation;if(!presentation){this.stageSeal?.settle();if(this.heroClimax||this.refillPresentation)this.effects.clear();return;}this.effects.clear();this.audio.cancelPresentation();this.cameras.main.resetFX();this.heatText.setScale(1);this.scoreTotal.setScale(1);this.completePresentation(presentation);}
  replayLastTrace():void {
    if(this.playing||!this.run.lastTrace)return;
    this.targetAttachment?.clear();
    this.clearHover();this.playing=true;this.playButton.disableInteractive();const intent=++this.intent;
    void this.presentTrace(this.run.lastTrace,this.run,[],this.lifecycle,intent,this.heat,true);
  }
  private inspectLastTrace():void {
    const score=this.run.lastTrace;if(!score)return;
    const review=formatScoreReview(this.run,score);
    this.dialog.open(review.title,review.diagnostics,[{label:'继续培养',primary:true,disabled:!this.ready,run:()=>this.inspectJourney()},...(this.run.consumables.length?[{label:'打开道具箱',disabled:!this.ready,primary:true,run:()=>showConsumables(this.dialog,this.run,this.ready&&!this.pendingRefill&&!this.pendingTouye,(a,seq)=>this.command(a,seq))}]:[]),{label:'回看演出',disabled:!this.ready,run:()=>{this.dialog.close();this.replayLastTrace();}}],{cards:review.cards,scoreTimeline:review.timeline,effectBody:review.summary,collapseRules:true,rulesLabel:'诊断：精确分数与原始事件'});
    attachFirstChapterGuide(this.run,()=>this.render());
  }

  /** 本关结束：先让玩家看清结果，再进入明确的过场状态 */
  private finishStage(cleared: boolean,cueFailure=true,cueReward=false): void {
    this.playing=true;this.playButton.disableInteractive();
    const lifecycle=this.lifecycle,handsLeft=this.handsLeft;
    const completedIndex = this.run.stage!.index;
    const stageHeat = this.heat;
    const goldEarned = this.run.stage!.goldEarned, rewardClearId=cleared&&cueReward?this.run.stage!.clearId:undefined;

    if (cleared) {
      this.resultText.setText(`过关 · ${heatText(stageHeat)} 分`);
      // The saved clear is signed inside the existing pause: one seal per stage, no later scene cut.
      if(cueReward){this.pressStageSeal(completedIndex%3===2);heroVoice.speak(this.run.characterId,'kill');}
    } else {
      this.resultText.setText(
        `未过关 · 还差 ${heatText((BigInt(this.stage.targetHeat)>BigInt(stageHeat)?BigInt(this.stage.targetHeat)-BigInt(stageHeat):0n).toString())} 分`,
      );
    }

    this.tweens.add({targets:{t:0},t:1,duration:1000,onComplete:() => {
      if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
      beginPaperTransition(this,'roll');
      paperSceneStart(this,'intermission', {
        cleared,
        stageIndex: completedIndex,
        stageHeat,
        handsLeft,
        goldEarned,
        ...(rewardClearId?{rewardClearId}:{}),
        ...(!cleared&&cueFailure?{failureCue:{runId:this.run.runId,commandSeq:this.run.commandSeq}}:{})
      } satisfies IntermissionResult);
    }});
  }

  /** Presentation only: reads what is already on screen; the result was saved before this runs. */
  private pressStageSeal(finale:boolean):void {
    this.stageSeal?.dispose();
    const root=this.view?.root;if(!root?.active)return;
    const texts=[this.resultText,this.breakdownText,this.scoreHeat,this.scoreMult,this.scoreTotal,...this.scoreLabels,...root.list.filter(o=>o.name.startsWith('score/formula-')) as Phaser.GameObjects.Text[]];
    const keep=[...texts.filter(t=>t?.active&&t.visible&&t.alpha>.01&&t.text).map(t=>t.getBounds()),...[...this.settledCards.values()].filter(v=>v.container.active&&v.container.visible).map(v=>v.container.getBounds())]
      .filter(b=>b.width>0&&b.height>0).map(b=>({x:b.x-3,y:b.y-3,width:b.width+6,height:b.height+6}));
    this.stageSeal=mountSealStamp(this,root,{kind:finale?'finale':'clear',board:this.view.layout.scoreBoard,keep,viewport:cssViewport(this),reduced:()=>this.reducedMotion,
      onLand:()=>this.audio.sealStamp(finale,gameSession().speed)});
  }

  private fitHudReadouts():void {
    const l=this.view.layout;if(!this.roleText?.active)return;
    if(l.mode==='desktop'){const area=(l.pc?.heroRows??heroSidebarRows(l.hud)).status;this.roleText.setFontSize(14).setScale(1).setOrigin(0,0).setPosition(area.x,area.y);if(this.roleText.style.wordWrapWidth!==area.width||!this.roleText.style.wordWrapUseAdvanced)this.roleText.setWordWrapWidth(area.width,true);crispText(this.roleText);return;}
    if(l.mode!=='portrait')return;const h=l.hud,roleX=h.x+64+(this.mobileHeroName?.width??40)+8;
    this.roleText.setWordWrapWidth(0).setFontSize(13).setScale(1).setOrigin(0,0).setPosition(roleX,h.y+6);
    this.fitMobileHeroCaption();crispText(this.roleText);
    const x=h.x+128,width=h.x+h.width-56-x;
    // Exact current/target values stay on one row; no automatic wrapping into the rack.
    this.heatText.setWordWrapWidth(0).setFontSize(14).setScale(1).setOrigin(0,0).setPosition(x,h.y+28);
    this.heatText.setScale(Math.min(1,width/Math.max(1,this.heatText.width),20/Math.max(1,this.heatText.height)));crispText(this.heatText);
  }
  private setSettlementFocus(active:boolean):void {
    if(!active){for(const [object,visible] of this.settlementChrome)if(object.active)object.setVisible(visible);this.settlementChrome.clear();return;}
    // Input is disabled by the existing playing/ready gate. Keep the table,
    // target and actual remaining resources visible throughout this same hand.
    if(this.playAura?.active){this.settlementChrome.set(this.playAura,this.playAura.visible);this.playAura.setVisible(false);}
  }

  private refreshToolInventory():void {
    if(this.inventoryButton?.active){const count=this.presentation?.resourceTools,narrow=this.inventoryButton.width<112,label=count===undefined?toolInventoryLabel(this.run,narrow):'道具箱'+(narrow?'\n':' ')+count+'/'+r2ConsumableCapacity(this.run);(this.inventoryButton.getData('label') as Phaser.GameObjects.Text).setText(label);}
  }
  private updateHud(): void {
    this.refreshToolInventory();
    this.stage={...this.stage,targetHeat:this.run.stage!.targetHeat};
    (this.view.root.getByName('hud/target') as Phaser.GameObjects.Text|undefined)?.setText('目标分数 '+heatText(this.stage.targetHeat));
    const l=this.view.layout,displayHeat=this.presentation?.displayHeat??this.heat,remaining=(BigInt(this.stage.targetHeat)>BigInt(displayHeat)?BigInt(this.stage.targetHeat)-BigInt(displayHeat):0n).toString();
    this.heatText.setText(l.mode==='portrait'?heatText(displayHeat)+' / '+heatText(this.stage.targetHeat):(l.pc?'累计 ':'')+heatText(displayHeat));
    const discardCost=r2DiscardCost(this.run),discards=this.run.stage!.discardsLeft,plays=this.presentation?.resourcePlayLeft??this.handsLeft;
    this.resourceCounts.play.setText(plays+' 次');this.resourceCounts.discard.setText(discards+' 次');
    if(l.pc){(this.view.root.getByName('hud/play-left') as Phaser.GameObjects.Text)?.setText('出牌 '+plays);(this.view.root.getByName('hud/discard-left') as Phaser.GameObjects.Text)?.setText('弃牌 '+discards);}
    if(this.menuActions)this.menuActions.viewLastHand=!this.presentation&&this.run.lastTrace?()=>this.inspectLastTrace():undefined;
    const toActionColor=(c:string)=>c===C.jade?AC.celadon:c===C.red?'#ff9684':c===C.disabledInk?AC.disabledInk:c;
    const playColor=lastPlayWarning(this.run,this.playing||!!this.presentation)?'#ff9d8a':toActionColor(handActionCountColor('play',!!this.playButton.input?.enabled,false,this.playButton.getData('buttonPrimary'))),discardColor=toActionColor(handActionCountColor('discard',!!this.discardButton.input?.enabled,discards<2*discardCost,this.discardButton.getData('buttonPrimary')));
    if(this.resourceCounts.play.style.color!==playColor)this.resourceCounts.play.setColor(playColor);
    if(this.resourceCounts.discard.style.color!==discardColor)this.resourceCounts.discard.setColor(discardColor);
    const gold=this.presentation?.resourceGold??this.run.gold;
    this.goldText.setText(l.shortLandscape?gold+' 金':'金币 '+gold+(l.mode==='desktop'?'\n还需 '+heatText(remaining)+' 分':''));
    if(l.mode==='desktop'&&this.progressBar?.active){
      // Keep the two actual text rows within the HUD's dedicated gold region.
      const sidebar=l.pc?.heroRows??heroSidebarRows(l.hud);fitScoreLine(this.goldText,sidebar.gold,l.pc?20:14);
      if(l.pc)this.goldText.setOrigin(0,0).setPosition(sidebar.gold.x,sidebar.gold.y);
      const progressY=Math.max(sidebar.progress.y,this.goldText.getBounds().bottom+4);
      this.progressBar.setY(progressY+2.5);
      (this.view.root.getByName('hud/goal-track') as Phaser.GameObjects.Rectangle)?.setY(progressY+2.5);
    }
    this.updateHandCount();
    this.pileText.setText('抽牌 '+this.deck.length+' · 已打 '+this.run.playedPile.length+' · 已弃 '+this.run.discardPile.length);
    const last=this.presentation?(this.presentation.credited?this.presentation.score:this.presentation.previousTrace):this.run.lastTrace;
    this.previousHandText.setText(last?'上手已入账：'+HAND_LABELS[last.handType]+' +'+heatText(last.finalScore):'上手记录：本场第一手');
    if(this.progressBar?.active){
      // During resize, the new layout can be read before its controls are rebuilt.
      const filled=stageScoreBands(displayHeat,this.stage.targetHeat).filled;
      this.progressBar.setFillStyle(filled>=1?A.goldBright:0x5ec2ae);
      const widthPx=Math.max(.01,(l.hud.width-24)*filled);
      if(this.reducedMotion||this.rollingHeat){this.tweens.killTweensOf(this.progressBar);this.progressBar.setDisplaySize(widthPx,this.progressBar.height);this.progressTarget=widthPx;}
      else if(this.progressTarget!==widthPx){this.progressTarget=widthPx;this.tweens.killTweensOf(this.progressBar);this.tweens.add({targets:this.progressBar,displayWidth:widthPx,duration:340,ease:'Cubic.easeOut'});}
    }
    this.fitHudReadouts();
    if(!this.presentation)this.refreshJokerLabels(this.selectionPreview());
    this.pcKeyboardActions?.update();
    this.syncGentleHint();
  }
  private syncGentleHint():void {
    if(!this.gentleHintBanner||!this.scene.isActive()||!this.view||!this.controlsLive||!this.ready||this.playing||!!this.presentation||!!this.ownedDrag||!!this.xinRefillSequence?.active||!!this.toolHand||!!this.bossRuleCue?.active||!!this.lastPlayCue?.active||this.selectedIds.size>0){
      this.gentleHintBanner?.hide();return;
    }
    const hint=activeTableHint(this.run,gentleHintsStore);
    if(!hint){this.gentleHintBanner.hide();return;}
    const l=this.view.layout,canvas=this.game.canvas.getBoundingClientRect();
    const map=(box:import('./layout').Box)=>noviceGuideCanvasBox(box,canvas,l);
    const avoid=[l.hud,l.jokers,l.scoreBoard,l.hand,l.handLabel,l.piles,l.actions,l.tools,l.status,l.heroAction,l.inventoryEntry,l.helpEntry,...l.slots]
      .filter((box):box is import('./layout').Box=>!!box).map(map);
    this.gentleHintBanner.update(hint,{
      anchor:map(l.playedArea),
      avoid,
      maxWidth:l.mode==='portrait'?Math.min(340,l.width-20):360,
    },true);
  }
}

