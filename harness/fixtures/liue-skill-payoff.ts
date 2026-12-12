import {createRun,applyCommand,type Action,type R2RunState} from '../../src/domain/run';
import {newRunIdentity} from '../../src/game/RunLaunch';
import {r2BalatroMathBase} from '../../src/domain/r2GroupUpgrade';
import {r2CreateJoker} from '../../src/domain/r2Run';

const send=(s:R2RunState,action:Action)=>{const r=applyCommand(s,{runId:s.runId,commandId:s.runId+'/'+s.commandSeq,expectedSeq:s.commandSeq,action});if(!r.ok)throw Error(r.code);return r.state;};
/** Controlled group-handoff checkpoints so multi-card and retrigger payoff labels stay verified. */
export async function liueSkillPayoffFixture(points:2|8|10=8,special=false){
 const hand=['spades-8','hearts-8','clubs-7','diamonds-7','spades-13','hearts-13','clubs-2','diamonds-4'];
 let state=createRun({seed:'group-natural-17',runId:'current/pool/erxiang',characterId:'erxiang',rulesVersion:'r2',r2Identity:r2BalatroMathBase(newRunIdentity('erxiang','group')) as {contentVersion:string;contentHash:string},openingRoute:'group',modeConfig:{mode:'standard',difficulty:0,challengeId:null,programsEnabled:false}});
 state=send(send(state,{type:'LeaveShop'}),{type:'EnterStage'});state.gold=40;
 state.handOrder=[...hand];state.drawPile=state.deckInstances.map(c=>c.id).filter(id=>!hand.includes(id));
 const selectedIds=points===10?['spades-13','hearts-13']:['spades-'+points,'hearts-'+points];
 if(points===2){state.handOrder=[...selectedIds,...state.handOrder.filter(id=>!selectedIds.includes(id)).slice(0,6)];state.drawPile=state.deckInstances.map(c=>c.id).filter(id=>!state.handOrder.includes(id));}
 if(special){const card=state.deckInstances.find(c=>c.id===selectedIds[0])!;card.enhancement='encore-paper';card.edition='foil';state.jokers=[r2CreateJoker('b06',state.runId+'/repeat',6,'none',state)];state.stage!.initialJokerIds=state.jokers.map(j=>j.instanceId);}
 return {state,selectedIds,targetId:selectedIds[0],points};
}
