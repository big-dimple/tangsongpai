import {withBossSuitRescueIdentity} from '../domain/r2BossSuitRescue';
import {withPokerEncounterIdentity} from '../domain/r2PokerEncounter';
import {withBalatroMathIdentity,withTightBalanceIdentity,withFreshRestockIdentity,withBossReliefIdentity,withVoiceChoiceIdentity,withPurchaseValueIdentity,withTargetedValueIdentity,withDynamicEndlessIdentity,withLaohuanFindIdentity,withXiemuRevisionIdentity,withTouyeScalingIdentity,withErxiangGroupIdentity,withJokerValueIdentity,r2WithHouseJoker,R2_HERO_FREQUENCY_VERSION,R2_HERO_FREQUENCY_HASH} from '../domain/r2GroupUpgrade';
import {R2_AMO_KING_VERSION,R2_AMO_KING_HASH,R2_XIEMU_FREQUENT_VERSION,R2_XIEMU_FREQUENT_HASH,R2_S04_FINISH_VERSION,R2_S04_FINISH_HASH} from '../domain/r2GroupUpgrade';
import type {CharacterId} from '../domain/characters';
import type {R2RunState} from '../domain/r2Run';
import {r2RulesetFor} from '../domain/r2Run';
import {type R2OpeningRoute} from '../domain/r2GroupUpgrade';

export type RunLaunchIntent={kind:'new';openingRoute?:R2OpeningRoute;guidedTutorialNonce?:string;requireEmptyHistory?:boolean}|{kind:'retry';run:R2RunState};
export const GUIDED_TUTORIAL_SEED='r2/tutorial/core-v1';
const GUIDED_TUTORIAL_RUN_PREFIX=`run/${GUIDED_TUTORIAL_SEED}/erxiang/guided/`;
const GUIDED_TUTORIAL_NONCE=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** The nonce identifies this visit only; the fixed seed remains the RNG input. */
export function guidedTutorialRunId(nonce:string):string {
  if(typeof nonce!=='string'||!GUIDED_TUTORIAL_NONCE.test(nonce))throw Error('invalid-guided-tutorial-nonce');
  return GUIDED_TUTORIAL_RUN_PREFIX+nonce;
}
export function isGuidedTutorialRunId(runId:string):boolean {
  return typeof runId==='string'&&runId.startsWith(GUIDED_TUTORIAL_RUN_PREFIX)&&GUIDED_TUTORIAL_NONCE.test(runId.slice(GUIDED_TUTORIAL_RUN_PREFIX.length));
}
/** Only the normal new-game route follows this policy. Saved runs carry their own identity. */
function originalNewRunIdentity(_characterId:CharacterId,_route?:R2OpeningRoute){
  if(_characterId==='erxiang'||_characterId==='laohuan')return r2WithHouseJoker({contentVersion:R2_HERO_FREQUENCY_VERSION,contentHash:R2_HERO_FREQUENCY_HASH});
  if(_characterId==='amo')return r2WithHouseJoker({contentVersion:R2_AMO_KING_VERSION,contentHash:R2_AMO_KING_HASH});
  if(_characterId==='xiemu')return r2WithHouseJoker({contentVersion:R2_XIEMU_FREQUENT_VERSION,contentHash:R2_XIEMU_FREQUENT_HASH});
  return r2WithHouseJoker({contentVersion:R2_S04_FINISH_VERSION,contentHash:R2_S04_FINISH_HASH});
}
export function newRunIdentity(id:CharacterId,route?:R2OpeningRoute){
  const base=withPokerEncounterIdentity(withBossSuitRescueIdentity(originalNewRunIdentity(id,route)));
  const heroProfiles={erxiang:withErxiangGroupIdentity,laohuan:withLaohuanFindIdentity,xiemu:withXiemuRevisionIdentity,touye:withTouyeScalingIdentity,amo:undefined,azao:undefined};
  let identity=heroProfiles[id]?.(base)??base;
  for(const extend of [withJokerValueIdentity,withDynamicEndlessIdentity,withTargetedValueIdentity,withPurchaseValueIdentity,withVoiceChoiceIdentity,withBossReliefIdentity,withFreshRestockIdentity,withTightBalanceIdentity,withBalatroMathIdentity]){
    identity=extend(identity);
  }
  return identity;
}
export function launchIdentity(characterId:CharacterId,intent:RunLaunchIntent){
  if(intent.kind==='new')return newRunIdentity(characterId,intent.openingRoute);
  if(intent.kind!=='retry'||intent.run.characterId!==characterId||!r2RulesetFor(intent.run))throw Error('invalid-retry-identity');
  return {contentVersion:intent.run.contentVersion,contentHash:intent.run.contentHash};
}
