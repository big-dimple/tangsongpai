import type {CharacterId} from '../domain/characters';
import {r2InterestCap,type R2RunState} from '../domain/r2Run';
import {r2RunModeConfig} from '../content/r2Modes';
import {HAND_LABELS} from '../content/handLabels';
import {Rational} from '../domain/rational';
import {heatText,readableFractionText} from './scoreText';
import {stageOutcome} from './stageOutcome';
import {isR2BasicChoice,isR2CoreBuild,isR2SuitChoice,r2BasicChoiceBasePrice,R2_CORE_BUILD_CONTRACT,R2_BASIC_TOOL_IDS,R2_SUIT_DYE_IDS} from '../domain/r2GroupUpgrade';
import {r2PracticeBasePriceFor} from '../domain/r2Practice';
import {heroName} from './HeroIdentity';
import {savedBossImpact} from './SavedBossImpact';
import {findSuboptimalJokerOrder,hasMultiplicativeBuildSource} from './RunHints';

/** Explain only committed terminal facts, never infer a strategy or replay a score. */
export function failureSummary(run:Pick<R2RunState,'stage'|'outcome'|'lastTrace'>){
  const stage=run.stage;
  const reason=run.outcome?.reason==='hands-exhausted'?'出牌次数已用完':run.outcome?.reason==='no-legal-cards'?'已无可出牌':run.outcome?.reason==='abandoned'?'已结束本局':'本局已结束';
  const trace=stage?stageOutcome(stage,run.lastTrace).last:null;
  return {
    reason,
    lastHand:trace?'最后一手：'+HAND_LABELS[trace.handType]+' · '+heatText(trace.finalScore)+' 分':'最后一手记录不可用',
    resources:stage?'剩余出牌 '+stage.handsLeft+' 次 · 弃牌 '+stage.discardsLeft+' 次':'本场资源记录不可用',
  };
}

export type FailureSituation='abandoned'|'close-loss'|'boss-setback'|'early-setback'|'late-setback';

export interface CloseLossInfo {
  remaining:string;
  percent:number;
  retryCallout:string;
}

export interface FailureComfort {
  speaker:string;
  line:string;
}

export interface FailureGuidanceOptions {
  earlyLossStreak?:number;
}

/**
 * Six-hero gentle, refined in-game comfort lines.
 * Strictly game-side character prose aligned with src/content/hero-text-spec.json;
 * no fabricated historical quotes and no promises of a guaranteed clear.
 */
const HERO_FAILURE_COMFORT:Record<CharacterId,Record<FailureSituation,string>>={
  amo:{
    'close-loss':'只差几分火候，余韵犹在，整顿一手再试无妨。',
    'boss-setback':'骤雨打帘不过一时，且缓口气，再寻破局之法。',
    'early-setback':'开卷偶有不顺，不必急于一时，慢慢理出章法。',
    'late-setback':'行至深处自多起伏，留得从容心气，下局更有余地。',
    abandoned:'既欲另起一篇，且收卷歇息，待兴致再来。',
  },
  touye:{
    'close-loss':'距破阵仅余咫尺，气势已起，换个次序再试一回合。',
    'boss-setback':'强敌在前本非易事，看清虚实之后，下回更从容。',
    'early-setback':'初阵偶有受阻无妨，先稳住手头牌型，再图进取。',
    'late-setback':'一路行来已见锋芒，稍作整备，再赴前阵不迟。',
    abandoned:'先收兵另择良机，亦是稳妥之策。',
  },
  laohuan:{
    'close-loss':'只差临门一着，灯下再细看两张，或许便逢佳牌。',
    'boss-setback':'夜深局紧不必焦躁，看明压轴章法，择牌更有准头。',
    'early-setback':'好牌尚在后头，莫因初局小挫失了耐心。',
    'late-setback':'挑灯至此已属不易，稍歇片刻，下局再寻妙手。',
    abandoned:'暂且掩卷息灯，待选好心仪格局再起。',
  },
  erxiang:{
    'close-loss':'所差无多，局势已明，稍调先后便有转圜余地。',
    'boss-setback':'压轴规矩森严，识得禁令所在，便好从容应对。',
    'early-setback':'起手未顺不必挂怀，理清轻重缓急，后势自稳。',
    'late-setback':'行至中后章已见功底，归拢思路，下局可更进一步。',
    abandoned:'既决定重整格局，便从容另择起手。',
  },
  azao:{
    'close-loss':'长途已近门槛，只差微末之差，不妨再行一程。',
    'boss-setback':'远行偶遇关隘，静心蓄势、错开牌型，一步步来不迟。',
    'early-setback':'远路初启最忌心急，先养好起手根基，步步为稳。',
    'late-setback':'一路步履沉稳，能至此章已甚难得，歇息后再续佳程。',
    abandoned:'暂歇半程，换一方心境与路线再启程吧。',
  },
  xiemu:{
    'close-loss':'只余些许差额，锦绣将成，不妨重整一手再赏佳局。',
    'boss-setback':'压轴一关本须细算，留些余钱与后手，下回更从容。',
    'early-setback':'初局银钱尚紧，先细水长流，好牌自会陆续入袖。',
    'late-setback':'行至此章已具风华，稍理囊中轻重，下局更添从容。',
    abandoned:'既欲另换锦局，便收好心气，挑一门称心起手。',
  },
};

const STAGE_ROLES=['暖场','正场','压轴'] as const;

export function closeLossInfo(run:Pick<R2RunState,'stage'|'outcome'>):CloseLossInfo|undefined {
  if(run.outcome?.reason==='abandoned')return undefined;
  const stage=run.stage;if(!stage)return undefined;
  const heat=BigInt(stage.heat),target=BigInt(stage.targetHeat);
  if(target<=0n||heat>=target)return undefined;
  const remaining=target-heat;
  // Within 20% of the stage target (reached at least 80%).
  if(remaining*100n>target*20n)return undefined;
  const percent=Math.min(99,Math.max(80,Number((heat*100n)/target)));
  const remainingText=remaining.toString();
  return {
    remaining:remainingText,
    percent,
    retryCallout:`本场已达目标 ${percent}%（仅差 ${heatText(remainingText)} 分）；点「重试本局」可回到本场第一手之前、保留进场构筑与金币，不妨换个出牌次序再试。`,
  };
}

export function failureSituation(run:Pick<R2RunState,'stage'|'stageIndex'|'outcome'>):FailureSituation {
  if(run.outcome?.reason==='abandoned')return 'abandoned';
  if(closeLossInfo(run))return 'close-loss';
  if(run.stage?.boss)return 'boss-setback';
  const index=run.stage?.index??run.outcome?.stageIndex??run.stageIndex;
  return index<9?'early-setback':'late-setback';
}

export function heroFailureComfort(characterId:CharacterId,situation:FailureSituation):FailureComfort {
  return {
    speaker:heroName(characterId),
    line:HERO_FAILURE_COMFORT[characterId][situation],
  };
}

/** Derive a concise factual highlight strictly from committed public run state. */
export function runHighlight(run:R2RunState):string|undefined {
  const stage=run.stage,reason=run.outcome?.reason;
  if(reason==='abandoned'&&(!stage||stage.skipResult||run.outcome?.stageIndex!==stage.index)){
    const total=BigInt(run.totalHeat);
    if(total>0n){
      const chapter=Math.floor((stage?.index??run.stageIndex)/3)+1;
      return `${run.tourMode==='endless'?'无尽':''}行至第 ${chapter} 章 · 过关累计 ${heatText(run.totalHeat)} 分`;
    }
    return undefined;
  }
  const parts:string[]=[];
  const close=closeLossInfo(run);
  if(close)parts.push(`本场已达目标 ${close.percent}%（仅差 ${heatText(close.remaining)} 分）`);
  const stageIndex=stage?.index??run.outcome?.stageIndex??run.stageIndex;
  const chapter=Math.floor(stageIndex/3)+1;
  const role=STAGE_ROLES[stageIndex%3]??'正场';
  if(run.tourMode==='endless'){
    parts.push(`行至无尽第 ${chapter} 章 · ${role}`);
  }else if(chapter>=2){
    parts.push(`行至第 ${chapter} 章 · ${role}`+(BigInt(run.totalHeat)>0n?`（过关累计 ${heatText(run.totalHeat)} 分）`:''));
  }else if(stage?.boss){
    parts.push(`行至第 ${chapter} 章 · 压轴`);
  }
  const last=stage&&run.outcome?.stageIndex===stage.index?stageOutcome(stage,run.lastTrace).last:null;
  if(last){
    const mult=Rational.fromJSON(last.accumulator.M),score=BigInt(last.finalScore);
    if(mult.compare(new Rational(10n))>=0){
      parts.push(`末手「${HAND_LABELS[last.handType]}」叠至 ×${readableFractionText(last.accumulator.M)} 倍率，得 ${heatText(last.finalScore)} 分`);
    }else if(score>=1000n||(parts.length===0&&(score>=200n||(last.handType!=='high-card'&&score>=120n)))){
      parts.push(`末手「${HAND_LABELS[last.handType]}」打出 ${heatText(last.finalScore)} 分`);
    }
  }
  return parts.length?parts.slice(0,2).join(' · '):undefined;
}

/** Local-only gentle pacing suggestion after consecutive early natural losses. */
export function lossStreakSuggestion(run:Pick<R2RunState,'mode'|'difficulty'|'outcome'|'characterId'>,earlyLossStreak:number):string|undefined {
  if(run.mode==='tutorial'||run.outcome?.reason==='abandoned'||earlyLossStreak<2)return undefined;
  const steadyHeroes=run.characterId==='erxiang'?'文成公主或花蕊夫人':run.characterId==='azao'?'刘娥或花蕊夫人':'刘娥或文成公主';
  if(run.mode==='challenge'){
    return `近 ${earlyLossStreak} 局皆在前期止步，挑战规则本就偏紧；不妨暂回普通 D0 缓一缓节奏，或换用${steadyHeroes}养熟手感后再来。`;
  }
  if(run.difficulty>0){
    return `近 ${earlyLossStreak} 局皆在前期止步，不妨先回 D0 难度缓一缓节奏，或换用${steadyHeroes}这类步调沉稳的英雄养熟手感，再赴高难。`;
  }
  return `近 ${earlyLossStreak} 局皆在前期受挫，不必心急；下局不妨放慢换货节奏、先蓄满 5 金起息，或换用${steadyHeroes}试试更从容的起手步调。`;
}

const routeSteps={
  group:'若摸到同点对子，先留对子、换散牌；例如留两张7，再找第三张7。出牌前核对实际牌型。',
  straight:'先留连续点数、换掉无关牌；例如留5、6、7、8，再找4或9。用“怎么凑牌”查看当前手牌能补哪一张。',
  flush:'先留数量最多的同花色、换掉其他花色；例如四张红桃再找第五张。用“怎么凑牌”核对实际手牌。',
} as const;

/** Eligibility and base prices describe the next shop's rules, never an offer against terminal cash. */
export function failureShopOptions(run:R2RunState):string {
  const parts:string[]=[];
  if(isR2CoreBuild(run))parts.push(`筹备店升级只选已发现且未${R2_CORE_BUILD_CONTRACT.practice.maximumLevel}级的牌型；Lv.1原价${r2PracticeBasePriceFor(1,run)}金，之后按等级报价，确认后当场升一级。`);
  if(isR2BasicChoice(run))parts.push(`基础改牌原价${r2BasicChoiceBasePrice(R2_BASIC_TOOL_IDS[0],run)}金`+(isR2SuitChoice(run)?`、染色原价${r2BasicChoiceBasePrice(R2_SUIT_DYE_IDS[0],run)}金`:'')+(isR2CoreBuild(run)?'；升级与改牌/染色共用每店一次。':'；基础自选每店一次。'));
  return parts.join('\n')+(parts.length?'\n实付、现货同名入口、可用目标与库存容量以当店确认页为准；买不起或没有合适目标时可以留钱。':'下一局到筹备店查看实际现货、价格和可用目标；没有合适选择时可以留钱。');
}

function bossCounterplayCopy(bossId:string):string {
  switch(bossId){
    case 'B02':return '下一局遇到此压轴时，把要读取普通点数的牌放在出牌顺序前三张；第4、5张仍能成型和触发唐宋牌。';
    case 'B03':return '下一局入场前看清被限制的花色，优先用其他花色作计分牌；受限牌仍可参与成型。';
    case 'B04':return '下一局遇到此压轴时，先比较非人头牌能否成型，再选择出牌。';
    case 'B05':return '下一局若再次遇到重复牌型限制，先在手牌中查看另一种实际可出的牌型，再决定是否换招。';
    case 'B06':return '下一局遇到「半边灯」时，出牌前可将主力计分唐宋牌移至第 1、3、5 槽，资源或经济牌暂放第 2、4 槽。';
    case 'B08':return '下一局遇到此压轴时，先按牌型与唐宋牌安排这一手，不把角色计分能力算进去。';
    case 'B12':return '下一局遇到基础热度减半时，对照仍有效的普通点数与唐宋牌来源，再决定怎么凑这一手。';
    case 'B13':return '下一局遇到「逆着来」时，整手唐宋牌自右而左计分，记得把「+倍率」放右侧、「×倍率」放左侧。';
    case 'B15':return '下一局遇到「逐个谢幕」时，出牌前把可暂缓计分的唐宋牌移至最左，把核心计分牌留向右侧。';
    case 'B16':return '下一局遇到「不吃名气」时，以常见与罕见唐宋牌担纲计分，稀有牌的静态与经济增益仍会保留。';
    default:return '下一局入场前展开压轴限制，对照能生效的牌型与来源再选择；不要按被停用的来源估算收益。';
  }
}

export interface FailureAdvice {title:string;body:string}
/** Read saved terminal facts only. Suggestions are conditional actions, not a diagnosis or a predicted win. */
export function failureGuidance(run:R2RunState,options:FailureGuidanceOptions={}){
  if(run.phase!=='run-lost')return undefined;
  const summary=failureSummary(run),stage=run.stage,reason=run.outcome?.reason;
  const last=stage&&run.outcome?.stageIndex===stage.index?stageOutcome(stage,run.lastTrace).last:null;
  const remaining=stage?BigInt(stage.targetHeat)-BigInt(stage.heat):null;
  const closeLoss=closeLossInfo(run);
  const situation=failureSituation(run);
  const comfort=heroFailureComfort(run.characterId,situation);
  const highlight=runHighlight(run);
  const streakNote=lossStreakSuggestion(run,options.earlyLossStreak??0);
  const gap=reason==='abandoned'&&stage?.skipResult?'最近一场已跳过，没有计分结果':reason==='abandoned'&&stage&&run.outcome?.stageIndex!==stage.index?'最近一场已结束；本局主动结束':remaining===null?'本场差额记录不可用':remaining>0n?'本场还差 '+heatText(remaining.toString())+' 分':'本场得分已达目标';
  const title=reason==='abandoned'?'已结束本局，重新选择':closeLoss?'差之毫厘，不妨再试':reason==='hands-exhausted'?'出牌用尽，整顿再战':reason==='no-legal-cards'?'已无可出牌，准备再战':'本局暂歇，整顿再战';
  const advice:FailureAdvice[]=[];

  if(reason==='abandoned')advice.push({title:'先决定这次想怎么打',body:'这是主动结束本局，不据此判定构筑强弱。可回看已保存的末手，再返回选角换英雄或开局方向。'});
  else if(reason==='no-legal-cards')advice.push({title:'先保住可出的牌',body:`${summary.resources}，但本局已无可出牌。下一局用删牌、破碎或改牌工具前，先查看牌组与工具代价，再确认目标；留钱也可以。`});
  else if(last){
    const route=last.handType==='straight'||last.handType==='straight-flush'?'straight':last.handType==='flush'?'flush':run.openingRoute??'group';
    advice.push({title:'先把一手凑完整',body:`末手是${HAND_LABELS[last.handType]}，记录得分 ${heatText(last.finalScore)}；这是记录，不代表它一定是失败原因。\n`+routeSteps[route]});
  }else advice.push({title:'先看实际手牌再决定',body:'末手记录不可用，不推断是哪张牌或哪项能力导致结束。下一局先用“怎么凑牌”查看实际候选，再决定留牌、弃牌或出牌。'});

  if(reason!=='abandoned'){
    const impact=last?savedBossImpact(run,last):'';
    if(impact){
      const boss=last!.bossContext!.boss!.definitionId;
      advice.push({title:'按压轴实际影响换招',body:impact+'\n'+bossCounterplayCopy(boss)});
    }
    const order=findSuboptimalJokerOrder(run);
    if(order&&advice.length<3){
      advice.push(order.reversed
        ?{title:'逆着来压轴 · 左右互换次序',body:`本场「逆着来」整手唐宋牌自右而左计分，当前「${order.addCardName}」（+倍率）在「${order.mulCardName}」（×倍率）左侧；将其移至右侧往往更能放大倍率。`}
        :{title:'调顺唐宋牌次序，先加后乘',body:`当前槽位中「${order.mulCardName}」（×倍率）排在「${order.addCardName}」（+倍率）之前；整手计分通常自左而右，将「+倍率」置左、「×倍率」置右往往更能放大倍率，店中与牌桌皆可随时拖动调整。`});
    }
    const stageIndex=stage?.index??run.outcome?.stageIndex??run.stageIndex;
    const chapter=Math.floor(stageIndex/3)+1;
    const modeConfig=r2RunModeConfig(run);
    if(chapter>=4&&!hasMultiplicativeBuildSource(run)&&advice.length<3){
      const mulSources=modeConfig.enhancementsAllowed?'乘算倍率牌、多彩版次或玻璃纸':'乘算倍率牌或多彩版次';
      advice.push({title:'中后章宜补「×倍率」核心',body:`自第 4 章起目标分数抬升较快，当前构筑尚未见到「×倍率」唐宋牌或多彩版次。单靠加筹码与加倍率易显吃力，后续筹备店可多留意${mulSources}，与既有「+倍率」牌相配。`});
    }
    if(run.gold<5&&stageIndex>=2&&r2InterestCap(run)>0&&advice.length<3){
      const rerollAllowed=modeConfig.reroll.allowed;
      advice.push({
        title:rerollAllowed?'留些余钱生息，缓手换货':'留些余钱生息，慎择出手',
        body:rerollAllowed
          ?`本局结束时余金 ${run.gold} 金，未及 5 金起息门槛。筹备店每留 5 金可于过关时生息 1 金；新局换货与自选改牌花费较紧，现货若未契合，不妨先留钱存息，待称心关键牌现身再出手。`
          :`本局结束时余金 ${run.gold} 金，未及 5 金起息门槛。筹备店每留 5 金可于过关时生息 1 金；现货若未契合，不妨先留钱存息，待称心关键牌现身再出手。`,
      });
    }
    if(advice.length<3){
      advice.push({title:reason==='no-legal-cards'?'重新开局再培养':'升级、做牌或留钱',body:failureShopOptions(run)});
    }
  }else {
    advice.push({title:'重试或换个开局',body:'同局重试沿用种子、英雄、模式与本局规则；返回选角可以重新选择。两种开局都从初始资源开始。'});
  }

  return {
    title,
    situation,
    comfort,
    highlight,
    closeLoss,
    streakNote,
    reason:summary.reason,
    gap,
    lastHand:last?summary.lastHand:'最后一手记录不可用',
    resources:summary.resources,
    canReview:!!last,
    advice,
    restart:'同局重试从开局开始，沿用种子、英雄、模式和本局规则；金币、构筑、工具与成长不继承。建议不保证下一局过关。',
    shopOptions:failureShopOptions(run),
  };
}
