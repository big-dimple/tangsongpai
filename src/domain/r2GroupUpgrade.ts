import {withBossSuitRescueIdentity} from './r2BossSuitRescueIdentity';
import {withPokerEncounterIdentity} from './r2PokerEncounterIdentity';
import {R2_ROUTE_GROWTH_JOKERS,R2_HOUSE_JOKERS,R2_VALUE_JOKERS,R2_TARGETED_VALUE_JOKERS,R2_PURCHASE_VALUE_JOKERS,R2_BALATRO_JOKERS} from '../content/r2RouteGrowthJokers';
import {R2_BOUNDED_TARGET_CONTRACT,R2_CORE_BUILD_TARGET_CONTRACT,R2_TIGHT_BALANCE_TARGETS,R2_BALATRO_TARGETS} from './r2Chapter';
import {R2_BOUNDED_ROUTE_RULE,R2_ROUTE_GROWTH_RULE,R2_TIGHT_ROUTE_RULE,R2_BALATRO_ROUTE_RULE} from './r2RouteGrowth';
import {R2_BALATRO_BASE_SCORES} from './r2BalatroBase';
import {TOUYE_ACCEPTED} from './r2TouyeTargets';
import {R2_COMBO_GROWTH_HASH,isR2ComboGrowth} from './r2ComboGrowth';
import {R2_GROUP_UPGRADE_JOKERS} from '../content/r2GroupUpgradeJokers';
import {R2_GROUP_HAND_TYPES} from './r2GroupHands';
import {AMO_ASSIST_TYPES} from './r2QualifiedHands';
import {stableHash} from './hash';
export const R2_GROUP_UPGRADE_VERSION='quality-r2-group-upgrade-prototype-v1';
export const R2_GROUP_UPGRADE_CONTRACT=Object.freeze({inherits:R2_COMBO_GROWTH_HASH,allCharacters:true,groupTypes:R2_GROUP_HAND_TYPES,target:'largest-original-scoring-rank-group-first-main-position-before-disabled-filter',growth:'once-after-hand-next-hand-read-cross-stage-instance',reward:'successful-clear-once-common-principal',shop:'definition-rarity-paid-price-no-global-reweight'});
export const R2_GROUP_UPGRADE_HASH=stableHash({contract:R2_GROUP_UPGRADE_CONTRACT,jokers:R2_GROUP_UPGRADE_JOKERS});
export function isR2GroupUpgrade(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_GROUP_UPGRADE_VERSION&&identity.contentHash===R2_GROUP_UPGRADE_HASH;}
export const R2_ROUTE_STARTERS=Object.freeze({group:'mantangcai',straight:'c04',flush:'c06'});
export type R2OpeningRoute=keyof typeof R2_ROUTE_STARTERS;
export const R2_ROUTE_STARTER_VERSION='quality-r2-route-starter-v1';
export const R2_ROUTE_STARTER_CONTRACT=Object.freeze({inherits:R2_GROUP_UPGRADE_HASH,starters:R2_ROUTE_STARTERS,scope:'initial-first-chapter-affordable-only',shelf:'replace-last-missing-preserve-rng-three-ordinary-original-price',reroll:'original-random',openingRoute:'immutable-saved-in-canonical-start-receipt',firstTrigger:'first-shelf-purchased-instance-positive-saved-event-once'});
export const R2_ROUTE_STARTER_HASH=stableHash(R2_ROUTE_STARTER_CONTRACT);
export const R2_AZAO_CHARGE_VERSION='quality-r2-azao-charge-v1';
export const R2_AZAO_CHARGE_CONTRACT=Object.freeze({inherits:R2_ROUTE_STARTER_HASH,allCharacters:true,qualified:AMO_ASSIST_TYPES,tiers:['1.5','2.5','4'],first:1,cap:3,hold:'different-increments-repeat-or-unqualified-clears-both',discard:'preserve',release:'any-qualified-pre-play-charge-consumed-once-no-gain',clock:'characterScore-before-jokerScore-replaces-old-add1',reset:'entry-end-abandon',disabled:'B08-Q01-no-gain-no-release'});
export const R2_AZAO_CHARGE_HASH=stableHash(R2_AZAO_CHARGE_CONTRACT);
export const R2_XIEMU_BURN_VERSION='quality-r2-xiemu-burn-v1';
export const R2_XIEMU_BURN_CONTRACT=Object.freeze({inherits:R2_AZAO_CHARGE_HASH,allCharacters:true,costs:[10,20,30],multipliers:[2,3,4],qualified:AMO_ASSIST_TYPES,uses:1,clock:'pay-before-score-characterScore-before-jokerScore-replace-old-last-hand-and-clear-gold',interest:'min2-floor-common-reward-before-capital-div5-once-clearId',reset:'entry-only-no-refund-on-end-abandon',disabled:'B08-no-burn-keep-interest-Q01-disable-all'});
export const R2_XIEMU_BURN_HASH=stableHash(R2_XIEMU_BURN_CONTRACT);
export const R2_LAOHUAN_REFILL_VERSION='quality-r2-laohuan-refill-v1';
export const R2_LAOHUAN_REFILL_CONTRACT=Object.freeze({inherits:R2_XIEMU_BURN_HASH,allCharacters:true,uses:1,extra:2,replace:'old-straight-flush-add120',consume:'saved-real-discard-before-reveal',pending:'fixed-ids-choose-gap-close-preserves',unselected:'played-no-discard-hooks',short:'all-if-candidates-not-above-gap',disabled:'Q01-only-B08-allowed',reset:'entry-no-refund'});
export const R2_LAOHUAN_REFILL_HASH=stableHash(R2_LAOHUAN_REFILL_CONTRACT);
export const R2_TOUYE_WAGER_VERSION='quality-r2-touye-wager-v1';
export const R2_TOUYE_WAGER_CONTRACT=Object.freeze({inherits:R2_LAOHUAN_REFILL_HASH,allCharacters:true,uses:1,accepted:TOUYE_ACCEPTED,ordinary:'1.15',success:'2',failure:'0.85',clock:'replace-characterScore-before-jokerScore-no-role-rng',commit:'same-real-discard-public-whole-hand-unreachable-snapshot',due:'next-real-play',locked:'no-discard-tools-joker-changes',disabled:'B08-Q01',reset:'entry-no-refund'});
export const R2_TOUYE_WAGER_HASH=stableHash(R2_TOUYE_WAGER_CONTRACT);
export const R2_BASIC_TOOL_IDS=Object.freeze(['T02','T08','T09','T10','T11']);
export const R2_TOOL_SUPPLY_VERSION='quality-r2-basic-tool-supply-v1';
export const R2_TOOL_SUPPLY_CONTRACT=Object.freeze({inherits:R2_TOUYE_WAGER_HASH,slots:2,basicIds:R2_BASIC_TOOL_IDS,basicPrice:2,random:'original-family-weighted-first',basic:'legal-existing-shop-weight-exclude-random-after-items',empty:'no-illegal-or-duplicate-fallback',purchase:'consumed-no-restock',refresh:'original-cost-atomic-both',capacity:'unchanged'});
export const R2_TOOL_SUPPLY_HASH=stableHash(R2_TOOL_SUPPLY_CONTRACT);
export const R2_ERXIANG_HANDOFF_VERSION='quality-r2-erxiang-handoff-v1';
export const R2_ERXIANG_HANDOFF_CONTRACT=Object.freeze({inherits:R2_TOOL_SUPPLY_HASH,allCharacters:true,uses:1,qualified:'all-types-except-high-card-final-active-core',points:'actual-ordinary-A11-face10-B02-zero-unavailable',transfer:'first-depth0-card-base-heat-zero-same-p-add-multiplier-before-enhancement-edition-hook',retrigger:'unchanged-depth1-ordinary-heat-no-role-replay',replace:'old-erxiang-add1.5',consume:'successful-same-Play-transaction',reset:'entry-no-refund',disabled:'B08-Q01',ui:'explicit-target-no-auto-target-no-predicted-total'});
export const R2_ERXIANG_HANDOFF_HASH=stableHash(R2_ERXIANG_HANDOFF_CONTRACT);
export const R2_BASIC_CHOICE_VERSION='quality-r2-basic-tool-choice-v1';
export const R2_BASIC_CHOICE_CONTRACT=Object.freeze({inherits:R2_ERXIANG_HANDOFF_HASH,allCharacters:true,basicIds:R2_BASIC_TOOL_IDS,price:2,discount:'existing-min1',purchase:'atomic-choice-existing-capacity',quota:'once-visit-receipt-survives-reroll-next-visit-resets',random:'original-first-and-basic-draw-consumed',duplicate:'redirect-random-real-price',legacy:'no-migration'});
export const R2_BASIC_CHOICE_HASH=stableHash(R2_BASIC_CHOICE_CONTRACT);
export const R2_SUIT_DYE_IDS=Object.freeze(['T03','T04','T05','T06']);
export const R2_SUIT_CHOICE_IDS=Object.freeze([...R2_BASIC_TOOL_IDS,...R2_SUIT_DYE_IDS]);
export const R2_SUIT_CHOICE_VERSION='quality-r2-basic-suit-choice-v1';
export const R2_SUIT_CHOICE_CONTRACT=Object.freeze({inherits:R2_BASIC_CHOICE_HASH,basicIds:R2_BASIC_TOOL_IDS,dyeIds:R2_SUIT_DYE_IDS,basicPrice:2,dyePrice:4,quota:'shared-once-visit',discount:'existing-min1',random:'unchanged-original-five-basic-draw',target:'existing-1-3-suit-only-preserve-rank-enhancement-edition',legacy:'no-migration'});
export const R2_SUIT_CHOICE_HASH=stableHash(R2_SUIT_CHOICE_CONTRACT);
export const R2_ROUTE_GROWTH_VERSION='quality-r2-route-growth-v1';
export const R2_ROUTE_GROWTH_CONTRACT=Object.freeze({inherits:R2_SUIT_CHOICE_HASH,allCharacters:true,rule:R2_ROUTE_GROWTH_RULE,legacy:'exact-no-migration',starters:'no-instance-coefficient',rescue:'first-successful-opening-discard'});
export const R2_ROUTE_GROWTH_HASH=stableHash({contract:R2_ROUTE_GROWTH_CONTRACT,jokers:R2_ROUTE_GROWTH_JOKERS});
export const R2_TOUYE_CORE_VERSION='quality-r2-touye-new-core-v1';
export const R2_TOUYE_CORE_CONTRACT=Object.freeze({inherits:R2_ROUTE_GROWTH_HASH,launch:'touye-selected-route-only',qualification:'target-accepted-and-actual-refill-id-in-active-scoring-core',formedBefore:'allowed',refill:'same-discard-transaction-pop-ids-before-after-partitions',proof:'receipt-bound-discard-and-due-play-with-C2-main-source',public:'observed-hand-and-actual-refill-only-private-partitions-never-score-input',ordinary:'1.15',success:'2',failure:'0.85',clock:'unchanged-characterScore-before-jokerScore-qualification-only',lost:'legal-play-consumes-even-old-core-accompanying-disabled-or-target-miss',locked:'existing-no-discard-tools-joker-changes',disabled:'B08-Q01',short:'actual-at-least-one-refill-empty-stack-no-bet',legacy:'exact-no-migration'});
export const R2_TOUYE_CORE_HASH=stableHash(R2_TOUYE_CORE_CONTRACT);
export const R2_ACTIVE_MULT_VERSION='quality-r2-active-mult-timing-v1';
export const R2_ACTIVE_MULT_CHARACTERS=Object.freeze(['touye','xiemu','azao'] as const);
export const R2_ACTIVE_MULT_CONTRACT=Object.freeze({inherits:R2_TOUYE_CORE_HASH,launch:'selected-route-touye-xiemu-azao-only',characters:R2_ACTIVE_MULT_CHARACTERS,clock:'explicit-active-after-whole-joker-hooks-slot-editions-route-growth-before-final-floor',xiemu:'pay-before-score-10-20-30-times2-3-4-paid-balance-hooks-and-interest',touye:'new-core-win2-loss0.85-replaces-ordinary-ordinary1.15-original-clock',azao:'release1.5-2.5-4-original-qualification-charge-consumption',other:'amo-post-assist-erxiang-card-handoff-laohuan-refill-unchanged',frozen:'route-rates-grace3-six-C2-definition-overlays-targets-prices-supply-rng',legacy:'exact-no-migration'});
export const R2_ACTIVE_MULT_HASH=stableHash(R2_ACTIVE_MULT_CONTRACT);
export const R2_BOUNDED_CLEAR_VERSION='quality-r2-bounded-clear-v1';
export const R2_BOUNDED_CLEAR_CONTRACT=Object.freeze({inherits:R2_ACTIVE_MULT_HASH,allCharacters:true,route:R2_BOUNDED_ROUTE_RULE,targets:R2_BOUNDED_TARGET_CONTRACT,legacy:'exact-no-migration',display:'过关加成'});
export const R2_BOUNDED_CLEAR_HASH=stableHash(R2_BOUNDED_CLEAR_CONTRACT);
export const R2_CORE_BUILD_VERSION='quality-r2-core-build-v1';
export const R2_CORE_BUILD_CONTRACT=Object.freeze({inherits:R2_BOUNDED_CLEAR_HASH,targets:R2_CORE_BUILD_TARGET_CONTRACT,practice:Object.freeze({basePrice:4,stepPrice:2,levelsPerStep:3,maximumLevel:30,quota:'shared-basic-choice-once-shop-visit',operation:'immediate-one-level-discovered-hand',discount:'existing-min1',randomT01:'unchanged',confirmation:'receipt-bound-shop-seq-and-level'}),legacy:'no-migration'});
export const R2_CORE_BUILD_HASH=stableHash(R2_CORE_BUILD_CONTRACT);
export const R2_S04_FINISH_VERSION='quality-r2-s04-finish-v1';
export const R2_S04_FINISH_CONTRACT=Object.freeze({inherits:R2_CORE_BUILD_HASH,minimumChapter:3,numerator:1,denominator:2,scope:'living-persistent-deck-selected-suit',acquisition:'any-qualified-noncomplete-suit',use:'recheck-selected-suit-no-stored-bypass',operation:'original-whole-deck-suit-only',price:6,handPenalty:1,shelf:'entry-or-original-reroll-only-no-dye-restock',legacy:'exact-no-migration'});
export const R2_S04_FINISH_HASH=stableHash(R2_S04_FINISH_CONTRACT);
export const R2_HERO_FREQUENCY_VERSION='quality-r2-refill-handoff-frequency-v2';
export const R2_HERO_FREQUENCY_CONTRACT=Object.freeze({inherits:R2_S04_FINISH_HASH,launch:['laohuan','erxiang'],laohuan:'every-successful-normal-DiscardHand-auto-gap-plus2-no-extra-hero-quota-normal-cost-no-special-discard',erxiang:'two-successful-targeted-PlayHand-per-stage-same-first-ordinary-points-to-additive-multiplier',pending:'existing-fixed-candidates-ChooseRefill-selectedIds-no-reroll',disabled:'existing-B08-erxiang-only-Q01-both',migration:'none'});
export const R2_HERO_FREQUENCY_HASH=stableHash(R2_HERO_FREQUENCY_CONTRACT);
export const isR2HeroFrequency=(s:{contentVersion?:unknown;contentHash?:unknown})=>r2HouseBase(s).contentVersion===R2_HERO_FREQUENCY_VERSION&&r2HouseBase(s).contentHash===R2_HERO_FREQUENCY_HASH;
export const R2_AMO_EXILE_VERSION='quality-r2-amo-exile-v1';
export const R2_AMO_EXILE_CONTRACT=Object.freeze({inherits:R2_S04_FINISH_HASH,launch:'amo-new-runs-only',uses:1,cost:'entire-visible-unplayed-hand-at-least-one-to-discard-no-hooks-no-resource-cost',score:'floor-ordinary-hand-score-times4-after-jokers-route-before-final-award',held:'sacrificed-not-held-no-held-effects',refill:'ordinary-hand-limit-no-permanent-removal',disabled:'B08-Q01',legacy:'exact-no-migration'});
export const R2_AMO_EXILE_HASH=stableHash(R2_AMO_EXILE_CONTRACT);
export const R2_AMO_BALANCE_VERSION='quality-r2-amo-exile-v2';
export const R2_AMO_BALANCE_HASH=stableHash({inherits:R2_AMO_EXILE_HASH,score:'floor-ordinary-hand-score-times3',legacy:'exact-no-migration'});
export const R2_XIEMU_BALANCE_VERSION='quality-r2-xiemu-burn-v2';
export const R2_XIEMU_BALANCE_TIERS=Object.freeze([{cost:5,multiplier:1.5},{cost:10,multiplier:2},{cost:20,multiplier:3}] as const);
export const R2_XIEMU_BALANCE_HASH=stableHash({inherits:R2_S04_FINISH_HASH,tiers:R2_XIEMU_BALANCE_TIERS,uses:1,payment:'before-score',interest:'unchanged',legacy:'exact-no-migration'});
export const R2_AMO_KING_VERSION='quality-r2-amo-exile-v3';
export const R2_AMO_KING_HASH=stableHash({inherits:R2_AMO_BALANCE_HASH,requires:'rank13-in-actual-discarded-remainder-not-main',resourceCost:0,uses:1,legacy:'exact-no-migration'});
export const R2_XIEMU_FREQUENT_VERSION='quality-r2-xiemu-burn-v3';
export const R2_XIEMU_FREQUENT_TIERS=Object.freeze([{cost:3,multiplier:1.5},{cost:6,multiplier:2},{cost:10,multiplier:3}] as const);
export const R2_XIEMU_FREQUENT_HASH=stableHash({inherits:R2_XIEMU_BALANCE_HASH,tiers:R2_XIEMU_FREQUENT_TIERS,interest:'unchanged',uses:1,legacy:'exact-no-migration'});
/** Exact, opt-in identities for the a11 change; old checkpoints are never migrated. */
const ORIGINAL_HOUSE_PROFILES=Object.freeze([
  [R2_HERO_FREQUENCY_VERSION,R2_HERO_FREQUENCY_HASH,'assist-v1'],
  [R2_AMO_KING_VERSION,R2_AMO_KING_HASH,'exile-v1'],
  [R2_XIEMU_FREQUENT_VERSION,R2_XIEMU_FREQUENT_HASH,'assist-v1'],
  [R2_S04_FINISH_VERSION,R2_S04_FINISH_HASH,'assist-v1'],
].map(([version,hash,timing])=>Object.freeze({contentVersion:version+'-a11-house-v1',contentHash:stableHash({inherits:hash,jokers:R2_HOUSE_JOKERS,a11PriceDelta:1}),amoScoreTiming:timing as 'assist-v1'|'exile-v1',base:Object.freeze({contentVersion:version,contentHash:hash})})));
// Additive identities retain each published character/content base; original profiles stay exact.
const RESCUE_HOUSE_PROFILES=ORIGINAL_HOUSE_PROFILES.map(p=>Object.freeze({...p,...withBossSuitRescueIdentity(p),rescueBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const POKER_HOUSE_PROFILES=RESCUE_HOUSE_PROFILES.map(p=>Object.freeze({...p,...withPokerEncounterIdentity(p),pokerBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
export function withLaohuanFindIdentity(base:{contentVersion:string;contentHash:string}) {return {contentVersion:base.contentVersion+'-laohuan-find-v1',contentHash:stableHash({inherits:base.contentHash,laohuanFind:'retained-batch-next-play-maximum-rank-2-3-4-late-v1'})};}
export const R2_XIEMU_REVISION_TIERS=Object.freeze([{cost:2,multiplier:1.5},{cost:4,multiplier:2},{cost:6,multiplier:3},{cost:8,multiplier:4}] as const);
export const R2_XIEMU_TIGHT_TIERS=Object.freeze([{cost:4,multiplier:1.5},{cost:8,multiplier:2},{cost:12,multiplier:3},{cost:16,multiplier:4}] as const);
export const R2_XIEMU_BALATRO_TIERS=Object.freeze([{cost:5,multiplier:1.25},{cost:10,multiplier:1.5},{cost:15,multiplier:2},{cost:20,multiplier:2.5}] as const);
export function withXiemuRevisionIdentity(base:{contentVersion:string;contentHash:string}) {return {contentVersion:base.contentVersion+'-xiemu-revision-v1',contentHash:stableHash({inherits:base.contentHash,tiers:R2_XIEMU_REVISION_TIERS,payment:'before-score',interest:'unchanged',uses:1})};}
const XIEMU_REVISION_PROFILE=POKER_HOUSE_PROFILES.filter(p=>p.base.contentVersion===R2_XIEMU_FREQUENT_VERSION).map(p=>Object.freeze({...p,...withXiemuRevisionIdentity(p)}));
export function withTouyeScalingIdentity(base:{contentVersion:string;contentHash:string}) {return {contentVersion:base.contentVersion+'-touye-scaling-v1',contentHash:stableHash({inherits:base.contentHash,success:'1-new-2-2-new-3-3plus-new-4',failure:'0.85',ordinary:'1.15',proof:'existing-new-core'})};}
const TOUYE_SCALING_PROFILE=POKER_HOUSE_PROFILES.filter(p=>p.base.contentVersion===R2_S04_FINISH_VERSION).map(p=>Object.freeze({...p,...withTouyeScalingIdentity(p)}));
export function withErxiangGroupIdentity(base:{contentVersion:string;contentHash:string}) {return {contentVersion:base.contentVersion+'-erxiang-group-v1',contentHash:stableHash({inherits:base.contentHash,transfer:'same-rank-active-every-card-execution-before-enhancement',uses:2,retrigger:'no-additional-or-recursive'})};}
const ERXIANG_GROUP_PROFILE=POKER_HOUSE_PROFILES.filter(p=>p.base.contentVersion===R2_HERO_FREQUENCY_VERSION).map(p=>Object.freeze({...p,...withErxiangGroupIdentity(p)}));
const LAOHUAN_FIND_PROFILE=POKER_HOUSE_PROFILES.filter(p=>p.base.contentVersion===R2_HERO_FREQUENCY_VERSION).map(p=>Object.freeze({...p,...withLaohuanFindIdentity(p)}));
const LEGACY_HOUSE_PROFILES=Object.freeze([
  ...ORIGINAL_HOUSE_PROFILES,
  ...RESCUE_HOUSE_PROFILES,
  ...POKER_HOUSE_PROFILES,
  ...LAOHUAN_FIND_PROFILE,
  ...XIEMU_REVISION_PROFILE,
  ...TOUYE_SCALING_PROFILE,
  ...ERXIANG_GROUP_PROFILE,
]);
const VALUE_BASE_PROFILES=[...POKER_HOUSE_PROFILES.filter(p=>p.base.contentVersion===R2_AMO_KING_VERSION||p.base.contentVersion===R2_S04_FINISH_VERSION),...LAOHUAN_FIND_PROFILE,...XIEMU_REVISION_PROFILE,...TOUYE_SCALING_PROFILE,...ERXIANG_GROUP_PROFILE];
const VALUE_HOUSE_PROFILES=VALUE_BASE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-joker-value-v1',contentHash:stableHash({inherits:p.contentHash,jokers:R2_VALUE_JOKERS}),valueBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
/** A separate identity reserves the new endless contract; old starts keep their original receipt. */
const DYNAMIC_ENDLESS_CONTRACT=Object.freeze({version:'dynamic-endless-v1',scope:'endless-only',sample:'actual-non-boss-stage-total',confirmation:'two-successes',anchor:'max-baseline-ceil-105pct-min-two-times-ceil-35pct-confirmed-35pct',boss:'public-tiers-b03-all-live-disabled-35pct-with-static-floor',rounding:'integer-ceil',locking:'one-stage-before-entry'});
const DYNAMIC_HOUSE_PROFILES=VALUE_HOUSE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-dynamic-endless-v1',contentHash:stableHash({inherits:p.contentHash,policy:DYNAMIC_ENDLESS_CONTRACT}),dynamicBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const TARGETED_VALUE_PROFILES=DYNAMIC_HOUSE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-targeted-value-v1',contentHash:stableHash({inherits:p.contentHash,jokers:R2_TARGETED_VALUE_JOKERS}),heatBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const PURCHASE_VALUE_PROFILES=TARGETED_VALUE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-purchase-value-v1',contentHash:stableHash({inherits:p.contentHash,jokers:R2_PURCHASE_VALUE_JOKERS}),purchaseBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const VOICE_CHOICE_PROFILES=PURCHASE_VALUE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-voice-choice-v1',contentHash:stableHash({inherits:p.contentHash,tool:'T13',price:4,quota:'shared-basic-choice',duplicate:'independent-of-random-shelf',legacy:'no-migration'}),voiceBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const BOSS_RELIEF_PROFILES=VOICE_CHOICE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-boss-relief-v1',contentHash:stableHash({inherits:p.contentHash,policy:'dynamic-endless-v2-b06-b15-b16-50pct-static-floor'}),reliefBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const RESTOCK_PROFILES=BOSS_RELIEF_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-restock-v1',contentHash:stableHash({inherits:p.contentHash,starter:'first-standard-shop-ordinary-selected-route-at-most-initial-purse',reroll:'paid-standard-new-definitions-first-affordable-ordinary-at-real-price-v1'}),restockBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const TIGHT_BALANCE_PROFILES=RESTOCK_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-tight-balance-v1',contentHash:stableHash({inherits:p.contentHash,targets:R2_TIGHT_BALANCE_TARGETS,route:R2_TIGHT_ROUTE_RULE,xiemuTiers:R2_XIEMU_TIGHT_TIERS,economy:{initGold:[5,5,4,4],clearD0:[3,4,5],clearHigh:[0,4,5],reroll:[4,4,4,5],basicTool:3,practiceStep:2,programGold:3}}),tightBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const BALATRO_MATH_PROFILES=TIGHT_BALANCE_PROFILES.map(p=>Object.freeze({...p,contentVersion:p.contentVersion+'-balatro-math-v1',contentHash:stableHash({inherits:p.contentHash,hands:R2_BALATRO_BASE_SCORES,targets:R2_BALATRO_TARGETS,route:R2_BALATRO_ROUTE_RULE,jokers:R2_BALATRO_JOKERS,xiemuTiers:R2_XIEMU_BALATRO_TIERS,heroes:{amo:2,touye:['1.05','1.5','2','2.5'],laohuan:[1.5,2,2.5],azao:['1.25','1.75','2.25'],erxiang:'single-half-ceil-depth0'},practice:{basePrice:5,stepPrice:3,levelsPerStep:1}}),balatroBase:Object.freeze({contentVersion:p.contentVersion,contentHash:p.contentHash})}));
const RELIEF_FAMILY=Object.freeze([...BOSS_RELIEF_PROFILES,...RESTOCK_PROFILES,...TIGHT_BALANCE_PROFILES,...BALATRO_MATH_PROFILES]);
export const isR2BalatroMath=(s:{contentVersion?:unknown;contentHash?:unknown})=>BALATRO_MATH_PROFILES.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const r2BalatroMathBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>BALATRO_MATH_PROFILES.find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.balatroBase??s;
export function withBalatroMathIdentity(base:{contentVersion:string;contentHash:string}){
 const profile=BALATRO_MATH_PROFILES.find(p=>p.balatroBase.contentVersion===base.contentVersion&&p.balatroBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-balatro-math-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2TightBalance=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...TIGHT_BALANCE_PROFILES,...BALATRO_MATH_PROFILES].some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const r2TightBalanceBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...TIGHT_BALANCE_PROFILES,...BALATRO_MATH_PROFILES].find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.tightBase??s;
export function withTightBalanceIdentity(base:{contentVersion:string;contentHash:string}){
 const profile=TIGHT_BALANCE_PROFILES.find(p=>p.tightBase.contentVersion===base.contentVersion&&p.tightBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-tight-balance-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2FreshRestock=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...RESTOCK_PROFILES,...TIGHT_BALANCE_PROFILES,...BALATRO_MATH_PROFILES].some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export function withFreshRestockIdentity(base:{contentVersion:string;contentHash:string}){
 const profile=RESTOCK_PROFILES.find(p=>p.restockBase.contentVersion===base.contentVersion&&p.restockBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-restock-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2BossRelief=(s:{contentVersion?:unknown;contentHash?:unknown})=>RELIEF_FAMILY.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export function withBossReliefIdentity(base:{contentVersion:string;contentHash:string}) {const p=BOSS_RELIEF_PROFILES.find(p=>p.reliefBase.contentVersion===base.contentVersion&&p.reliefBase.contentHash===base.contentHash);if(!p)throw Error('unsupported-boss-relief-base');return {contentVersion:p.contentVersion,contentHash:p.contentHash};}
const ALL_VALUE_HOUSE_PROFILES=Object.freeze([...VALUE_HOUSE_PROFILES,...DYNAMIC_HOUSE_PROFILES,...TARGETED_VALUE_PROFILES,...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY]);
export const isR2VoiceChoice=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export function withVoiceChoiceIdentity(base:{contentVersion:string;contentHash:string}) {
 const p=VOICE_CHOICE_PROFILES.find(p=>p.voiceBase.contentVersion===base.contentVersion&&p.voiceBase.contentHash===base.contentHash);
 if(!p)throw Error('unsupported-voice-choice-base');
 return {contentVersion:p.contentVersion,contentHash:p.contentHash};
}
export function withPurchaseValueIdentity(base:{contentVersion:string;contentHash:string}) {
 const profile=PURCHASE_VALUE_PROFILES.find(p=>p.purchaseBase.contentVersion===base.contentVersion&&p.purchaseBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-purchase-value-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2PurchaseValue=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const r2PurchaseValueBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.purchaseBase??s;
export function withTargetedValueIdentity(base:{contentVersion:string;contentHash:string}) {
 const profile=TARGETED_VALUE_PROFILES.find(p=>p.heatBase.contentVersion===base.contentVersion&&p.heatBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-targeted-value-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2TargetedValue=(s:{contentVersion?:unknown;contentHash?:unknown})=>TARGETED_VALUE_PROFILES.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const r2TargetedValueBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...TARGETED_VALUE_PROFILES,...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.heatBase??s;
export function withDynamicEndlessIdentity(base:{contentVersion:string;contentHash:string}) {
 const profile=DYNAMIC_HOUSE_PROFILES.find(p=>p.dynamicBase.contentVersion===base.contentVersion&&p.dynamicBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-dynamic-endless-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const isR2DynamicEndless=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...DYNAMIC_HOUSE_PROFILES,...TARGETED_VALUE_PROFILES,...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const r2DynamicEndlessBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>[...DYNAMIC_HOUSE_PROFILES,...TARGETED_VALUE_PROFILES,...PURCHASE_VALUE_PROFILES,...VOICE_CHOICE_PROFILES,...RELIEF_FAMILY].find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.dynamicBase??s;
export function withJokerValueIdentity(base:{contentVersion:string;contentHash:string}) {
 const profile=VALUE_HOUSE_PROFILES.find(p=>p.valueBase.contentVersion===base.contentVersion&&p.valueBase.contentHash===base.contentHash);
 if(!profile)throw Error('unsupported-joker-value-base');
 return {contentVersion:profile.contentVersion,contentHash:profile.contentHash};
}
export const R2_HOUSE_PROFILES:readonly (typeof ORIGINAL_HOUSE_PROFILES[number]&{rescueBase?:Readonly<{contentVersion:string;contentHash:string}>;pokerBase?:Readonly<{contentVersion:string;contentHash:string}>})[]=Object.freeze([...LEGACY_HOUSE_PROFILES,...ALL_VALUE_HOUSE_PROFILES]);
export const r2JokerValueBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>ALL_VALUE_HOUSE_PROFILES.find(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash)?.valueBase??s;
export const isR2JokerValue=(s:{contentVersion?:unknown;contentHash?:unknown})=>ALL_VALUE_HOUSE_PROFILES.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);
export const isR2ErxiangGroup=(s:{contentVersion?:unknown;contentHash?:unknown})=>{s=r2JokerValueBase(s);return ERXIANG_GROUP_PROFILE.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);};
export const isR2TouyeScaling=(s:{contentVersion?:unknown;contentHash?:unknown})=>{s=r2JokerValueBase(s);return TOUYE_SCALING_PROFILE.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);};
export const isR2XiemuRevision=(s:{contentVersion?:unknown;contentHash?:unknown})=>{s=r2JokerValueBase(s);return XIEMU_REVISION_PROFILE.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);};
export const isR2LaohuanFind=(s:{contentVersion?:unknown;contentHash?:unknown})=>{s=r2JokerValueBase(s);return LAOHUAN_FIND_PROFILE.some(p=>p.contentVersion===s.contentVersion&&p.contentHash===s.contentHash);};
export const r2HouseProfile=(s:{contentVersion?:unknown;contentHash?:unknown})=>R2_HOUSE_PROFILES.find(p=>s.contentVersion===p.contentVersion&&s.contentHash===p.contentHash);
export const r2HouseBase=(s:{contentVersion?:unknown;contentHash?:unknown})=>r2HouseProfile(s)?.base??s;
export function r2WithHouseJoker(s:{contentVersion:string;contentHash:string}){const p=R2_HOUSE_PROFILES.find(p=>p.base.contentVersion===s.contentVersion&&p.base.contentHash===s.contentHash);if(!p)throw Error('unsupported-house-base');return {contentVersion:p.contentVersion,contentHash:p.contentHash};}
export const isR2AmoKing=(s:{contentVersion?:unknown;contentHash?:unknown})=>r2HouseBase(s).contentVersion===R2_AMO_KING_VERSION&&r2HouseBase(s).contentHash===R2_AMO_KING_HASH;
export const isR2XiemuFrequent=(s:{contentVersion?:unknown;contentHash?:unknown})=>r2HouseBase(s).contentVersion===R2_XIEMU_FREQUENT_VERSION&&r2HouseBase(s).contentHash===R2_XIEMU_FREQUENT_HASH;
export const isR2AmoBalance=(s:{contentVersion?:unknown;contentHash?:unknown})=>s.contentVersion===R2_AMO_BALANCE_VERSION&&s.contentHash===R2_AMO_BALANCE_HASH||isR2AmoKing(s);
export const isR2XiemuBalance=(s:{contentVersion?:unknown;contentHash?:unknown})=>s.contentVersion===R2_XIEMU_BALANCE_VERSION&&s.contentHash===R2_XIEMU_BALANCE_HASH||isR2XiemuFrequent(s);
export const isR2HeroBalance=(s:{contentVersion?:unknown;contentHash?:unknown})=>isR2AmoBalance(s)||isR2XiemuBalance(s);
export function isR2AmoExile(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_AMO_EXILE_VERSION&&identity.contentHash===R2_AMO_EXILE_HASH||isR2AmoBalance(identity);}
export function isR2S04Finish(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{identity=r2HouseBase(identity);return identity.contentVersion===R2_S04_FINISH_VERSION&&identity.contentHash===R2_S04_FINISH_HASH||isR2AmoExile(identity)||isR2XiemuBalance(identity)||isR2HeroFrequency(identity);}
export function isR2CoreBuild(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_CORE_BUILD_VERSION&&identity.contentHash===R2_CORE_BUILD_HASH||isR2S04Finish(identity);}
export function isR2BoundedClear(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_BOUNDED_CLEAR_VERSION&&identity.contentHash===R2_BOUNDED_CLEAR_HASH||isR2CoreBuild(identity);}
export function isR2ActiveMultTiming(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_ACTIVE_MULT_VERSION&&identity.contentHash===R2_ACTIVE_MULT_HASH||isR2BoundedClear(identity);}
export function isR2TouyeNewCore(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_TOUYE_CORE_VERSION&&identity.contentHash===R2_TOUYE_CORE_HASH||isR2ActiveMultTiming(identity);}
export function isR2RouteGrowth(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_ROUTE_GROWTH_VERSION&&identity.contentHash===R2_ROUTE_GROWTH_HASH||isR2TouyeNewCore(identity);}
export function isR2SuitChoice(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_SUIT_CHOICE_VERSION&&identity.contentHash===R2_SUIT_CHOICE_HASH||isR2RouteGrowth(identity);}
export const r2BasicChoiceIds=(identity:{contentVersion?:unknown;contentHash?:unknown})=>isR2VoiceChoice(identity)?[...R2_SUIT_CHOICE_IDS,'T13']:isR2SuitChoice(identity)?R2_SUIT_CHOICE_IDS:R2_BASIC_TOOL_IDS;
export const r2BasicChoiceBasePrice=(id:string,identity?:{contentVersion?:unknown;contentHash?:unknown})=>R2_SUIT_DYE_IDS.includes(id)||id==='T13'?4:(identity&&isR2TightBalance(identity)?3:2);
export function isR2BasicChoice(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_BASIC_CHOICE_VERSION&&identity.contentHash===R2_BASIC_CHOICE_HASH||isR2SuitChoice(identity);}
export function isR2ErxiangHandoff(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_ERXIANG_HANDOFF_VERSION&&identity.contentHash===R2_ERXIANG_HANDOFF_HASH||isR2BasicChoice(identity);}
export function isR2ToolSupply(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_TOOL_SUPPLY_VERSION&&identity.contentHash===R2_TOOL_SUPPLY_HASH||isR2ErxiangHandoff(identity);}
export function isR2TouyeWager(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_TOUYE_WAGER_VERSION&&identity.contentHash===R2_TOUYE_WAGER_HASH||isR2ToolSupply(identity);}
export function isR2LaohuanRefill(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_LAOHUAN_REFILL_VERSION&&identity.contentHash===R2_LAOHUAN_REFILL_HASH||isR2TouyeWager(identity);}
export function isR2XiemuBurn(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_XIEMU_BURN_VERSION&&identity.contentHash===R2_XIEMU_BURN_HASH||isR2LaohuanRefill(identity);}
export function isR2AzaoCharge(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_AZAO_CHARGE_VERSION&&identity.contentHash===R2_AZAO_CHARGE_HASH||isR2XiemuBurn(identity);}
export function isR2RouteStarter(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return identity.contentVersion===R2_ROUTE_STARTER_VERSION&&identity.contentHash===R2_ROUTE_STARTER_HASH||isR2AzaoCharge(identity);}
export function hasR2GroupUpgradeContract(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return isR2GroupUpgrade(identity)||isR2RouteStarter(identity);}
/** Explicit shared capability, never an alias that changes the frozen e7d identity. */
export function hasR2ComboGrowthContract(identity:{contentVersion?:unknown;contentHash?:unknown}):boolean{return hasR2GroupUpgradeContract(identity)||isR2ComboGrowth(identity);}
