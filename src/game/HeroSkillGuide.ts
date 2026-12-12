import {usesLaohuanFind,laohuanFindGroups} from '../domain/r2LaohuanFind';
import {isR2BalatroMath} from '../domain/r2GroupUpgrade';
import {laohuanRefillUsed,laohuanRefillRepeats} from '../domain/r2LaohuanRefill';
import {amoExileMultiplier} from '../domain/r2AmoExile';
import {usesAmoExile,amoExileChoice} from '../domain/r2AmoExile';
import {amoExileCopy} from './AmoExileCopy';
import {heroSkillName,type HeroSkillDraft} from './HeroSkillPresentation';
import type {R2RunState} from '../domain/r2Run';
import {r2DiscardCost,r2UsesAssist} from '../domain/r2Run';
import type {R2SelectionFacts} from '../domain/r2SelectionFacts';
import {r2RunModeConfig} from '../content/r2Modes';
import {usesTouyeWager,usesTouyeNewCore} from '../domain/r2TouyeWager';
import {usesErxiangHandoff} from '../domain/r2ErxiangHandoff';
import {usesLaohuanRefill} from '../domain/r2LaohuanRefill';
import {usesXiemuBurn} from '../domain/r2XiemuBurn';
import {usesAzaoCharge} from '../domain/r2AzaoCharge';
import {r2AssistAvailability,R2_ASSIST_CONTRACT} from '../domain/r2Assist';
import {mountHeroTags} from './HeroText';
import {characterForRun} from './CharacterRunCopy';
import {touyeChoice,TOUYE_RISK} from './TouyeWagerCopy';
import {erxiangChoice} from './ErxiangHandoffCopy';
import {azaoChoice} from './AzaoChargeCopy';
import {xiemuChoice} from './XiemuBurnCopy';
import {assistRestrictionForRun} from './AssistRestrictionCopy';
import {fitHeroSkillDialog} from './HeroSkillDialog';
/** Guidance reads existing public choices. It never enables a command or predicts a draw. */
export function heroSkillGuide(run:R2RunState,facts?:R2SelectionFacts,ids:readonly string[]=[],assistAvailable=false,draft:HeroSkillDraft={}){
 const enabled=r2RunModeConfig(run).characterAbilityEnabled,skill=heroSkillName(run.characterId),balatro=isR2BalatroMath(run);
 if(usesTouyeWager(run)){const c=touyeChoice(run,ids);return {active:true,step:c.pending?c.newCore?'第3步 · 用刚摸的牌成型后出牌':'已押下一手 · 接下来出牌':c.used?'本场'+skill+'已用':!c.enabled?'本场'+skill+'停用':!ids.length?'第1步 · 返回选1–5张弃牌':c.choices.some(x=>x.available)?'第2步 · 已选'+ids.length+'张弃牌，选下一手目标':c.common||'当前手牌已能凑出这些目标，不能押',effect:c.pending?c.status:c.newCore?(c.scaled?(balatro?'押中且换来的1／2／3张及以上牌计分，分别×1.5／2／2.5；否则×0.85':'押中且换来的1／2／3张及以上牌计分，分别×2／3／4；否则×0.85'):'下一手用新摸牌凑成所押牌型×2；否则×0.85'):'下一手达成×2；未成×0.85',risk:c.scaled?`每场一次；已有目标牌型也可押。押后不能再弃牌或改牌；新牌只打出但不计分时不算。不押×${balatro?'1.05':'1.15'}。`:c.newCore?'每场一次；已成型也可押。押后不能再弃牌或改牌；新牌只当配牌不算。不押×1.15。':'每场一次；押后不能再弃牌。不押时×1.15。'};}
 if(usesAmoExile(run)){const c=amoExileChoice(run,ids);return {active:true,step:c.used?'本场贬谪已用':!c.enabled?'本场贬谪停用':!ids.length?'先选这手要打的牌':!c.discardedIds.length?'需要至少1张余牌可弃':c.requiresKing&&!c.hasKing?'余牌中需有K':draft.amoExile?'第3步 · 已选贬谪，出牌时弃掉'+c.discardedIds.length+'张，得分×'+amoExileMultiplier(run)+'；返回牌桌确认出牌':'出牌前可选择弃掉余牌，得分×'+amoExileMultiplier(run),effect:amoExileCopy(run).rule,risk:'之后正常补牌；取消不消耗，确认出牌后才用掉本场次数。'};}
 if(usesErxiangHandoff(run)){const c=erxiangChoice(run,facts,draft.erxiangTargetId);return {active:true,step:c.used?'本场'+skill+'已用':!c.enabled?'本场'+skill+'停用':c.selected?'第3步 · 已选'+(c.grouped?c.selected.groupIds.length+'张同点，首轮'+c.selected.initialPoints+'点':c.selected.points+'点')+'，返回牌桌确认出牌':c.candidates.length?'第2步 · 选一张计分牌':'第1步 · 返回选对子及以上',effect:c.grouped?'同点计分牌的普通热度改加倍率':balatro?'这张牌一半的普通点数（向上取整）改加倍率':'这张牌的普通点数改加倍率',risk:'本场剩'+c.remaining+'次；增强与版次保留。'+(c.grouped?'牌再次计分时也转移，可能降低得分。':'')};}
 if(usesLaohuanFind(run)){const groups=facts?laohuanFindGroups(run.deckInstances,facts.activeScoringIds,run.stage?.laohuanFindBatch??[]):[];return {active:true,step:run.pendingRefill?'请选择保留的牌':!enabled||run.stage?.boss?.definitionId==='B08'?'寻得停用':run.stage?.laohuanFindUsed?'本场寻得已用':groups.some(g=>g.rank===draft.laohuanFindRank)?'已选择'+groups.find(g=>g.rank===draft.laohuanFindRank)!.ids.length+'张同点，确认出牌':groups.length?'选择最大同点组发动寻得':'下一手用至少两张刚换的同点牌计分',effect:balatro?'刚换的2／3／4张及以上同点牌计分，分别×1.5／×2／×2.5':'刚换的2／3／4张及以上同点牌计分，分别×2／×3／×4',risk:'每场一次；再次弃牌或下一手出牌后，之前换的牌不再算。'};}
 if(laohuanRefillRepeats(run))return {active:false,step:!enabled?'本模式角色能力停用':run.pendingRefill?'请选择保留的牌':'被动 · 正常弃牌后自动生效',effect:'弃牌后多看两张',risk:'照付正常弃牌成本，未留候选本场不再抽。'};
 if(usesLaohuanRefill(run)){const used=laohuanRefillUsed(run);const reason=!enabled?'本场'+skill+'停用':used?'本场'+skill+'已用':!ids.length||ids.length>5?'第1步 · 返回选1–5张弃牌':run.stage!.discardsLeft<r2DiscardCost(run)?'弃牌次数不足':run.stage?.boss?.definitionId==='B07'&&run.gold<1?'弃牌需要1金币':'第2步 · 确认换牌';return {active:true,step:run.pendingRefill?'第3步 · 选'+run.pendingRefill.required+'张候选留下':reason,effect:'多看最多2张，自己决定留下哪些',risk:(laohuanRefillRepeats(run)?'每次正常弃牌均可；':'每场一次；')+'照付弃牌成本，未留候选本场不再抽。'};}
 if(usesXiemuBurn(run)){const c=xiemuChoice(run,facts?.type);return {active:true,step:c.used?'本场'+skill+'已用':!c.enabled?'本场'+skill+'停用':!c.qualified?'第1步 · 返回选两对及以上':!c.choices.some(x=>x.available)?'至少需要'+c.choices[0].cost+'金':draft.xiemuBurn&&c.choices.some(x=>x.available&&x.cost===draft.xiemuBurn)?'第3步 · 已选付'+draft.xiemuBurn+'金，返回牌桌确认出牌':'第2步 · 选择支付档，或保留金币',effect:c.choices.map(t=>t.label).join('；'),risk:'每场一次；选档不扣，出牌才扣。持币收益与关末利息读余金。'};}
 if(usesAzaoCharge(run)){const c=azaoChoice(run,facts?.type);return {active:true,step:!c.enabled?'本场'+heroSkillName('azao')+'停用':c.available&&draft.azaoRelease?'第3步 · 已选释放'+c.charge+'层，返回牌桌确认出牌':c.available?'出牌前 · 可释放'+c.charge+'层':c.charge?'返回选两对及以上，才能释放':'先用两对及以上出牌蓄势',effect:c.charge?'当前'+c.charge+'层，释放倍率×'+c.multiplier:balatro?'1／2／3层释放倍率×1.25／1.75／2.25':'1／2／3层释放倍率×1.5／2.5／4',risk:'不释放时异型两对以上续蓄；同牌型未释放则清空，合格时仍可释放；对子或高牌出牌清空。弃牌保留，场间清空。'};}
 if(r2UsesAssist(run)){const c=r2AssistAvailability(run),blocked=c.available&&!assistAvailable?assistRestrictionForRun(run,ids):undefined;return {active:true,step:!c.available&&c.reason==='disabled'?'本场'+skill+'停用':!c.available&&c.reason==='used'?'本场'+skill+'已用':assistAvailable&&draft.assistCount?'第3步 · 已选'+draft.assistCount+'张助攻，返回牌桌确认出牌':assistAvailable?'出牌前 · 选一组剩余同点牌助攻':blocked?.detail??'先选两对及以上主手，再留剩余对子／三条',effect:'剩余对子助攻×'+R2_ASSIST_CONTRACT.pair+'，三条×'+R2_ASSIST_CONTRACT.three,risk:'每场一次；助攻牌随本手消耗，不计主手或留手效果。'};}
 const c=characterForRun(run);if(run.characterId==='touye')return {active:true,step:!enabled?'本场押注停用':run.stage?.wagerUsed?'本场押注已用':run.stage?.wagerSelected?'本手已押注':'出牌前 · 可选择本手押注',effect:c.passiveDescription,risk:'每场一次；押注为50%×2／50%×0.75。'};return {active:false,step:enabled?'被动技能 · 条件满足时自动生效':'本场角色能力停用',effect:c.passiveDescription,risk:''};
}

export function heroOperationSteps(run:R2RunState,guide:ReturnType<typeof heroSkillGuide>,chosen=false){
 if(usesLaohuanFind(run))return {labels:['正常弃牌并留候选','选刚换的同点牌计分','选择寻得并出牌'],current:run.pendingRefill?0:chosen?2:1};
 if(laohuanRefillRepeats(run))return {labels:['正常弃牌','自动多看两张','选择应留牌'],current:run.pendingRefill?2:0};
 const labels=usesAmoExile(run)?['选这手要打的牌','选择弃余牌×'+amoExileMultiplier(run),'确认出牌']:!guide.active?['满足技能条件','出牌时自动生效']:usesTouyeNewCore(run)?['选1–5张弃牌','押牌型并换牌','用新摸牌成型出牌']:usesTouyeWager(run)?['选要弃的牌','选押注目标','确认补牌']:usesErxiangHandoff(run)?['选对子及以上','选一张计分牌','确认出牌']:usesLaohuanRefill(run)?['选要弃的牌','确认换牌','从候选中留牌']:usesXiemuBurn(run)?['选两对及以上','选择支付档','确认出牌']:usesAzaoCharge(run)?['合格出牌蓄势','选择释放','确认出牌']:r2UsesAssist(run)?['选两对及以上主手','选剩余同点牌助攻','确认出牌']:['选择本手押注','确认出牌'];
 if(usesTouyeWager(run)&&run.stage?.touyeWager?.resolution==='pending')return {labels:usesTouyeNewCore(run)?labels:['选要弃的牌','选押注目标','补牌完成 · 下一步出牌'],current:2};
 const blocked=/停用|已用|次数不足|需要.*金币|不能/.test(guide.step);
 const current=blocked?-1:chosen?labels.length-1:run.pendingRefill?2:guide.step.includes('第2步')||guide.step.startsWith('出牌前')?1:0;
 return {labels,current};
}
export function azaoReleaseLabel(choice:ReturnType<typeof azaoChoice>,selected=false):string {
 return selected?'取消本手释放':!choice.enabled?'本场'+heroSkillName('azao')+'停用':!choice.charge?'先实际出牌蓄势，才能释放':choice.available?'本手释放 ×'+choice.multiplier:'先选两对及以上，才能释放';
}
export function mountHeroSkillGuide(dialog:HTMLDialogElement,run?:R2RunState):void {
 fitHeroSkillDialog(dialog);
 if(run)mountHeroTags(dialog,characterForRun(run).skillTags);
 dialog.classList.add('hero-skill-dialog');const step=dialog.querySelector('.dialog-purchase-summary'),intro=dialog.querySelector('.dialog-intro'),sequence=dialog.querySelector('.operation-guide');if(step&&intro)sequence?sequence.after(step):intro.prepend(step);
}
