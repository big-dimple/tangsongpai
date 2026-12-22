import {expect,it} from 'vitest';
import {createRun} from '../src/domain/run';
import {r2CreateJoker} from '../src/domain/r2Run';
import {previewR2Hand,scoreR2Hand,type ScoreInput} from '../src/domain/scoreR2';
import {r2JokerDefinitionsFor} from '../src/domain/r2ContentProfiles';
import {newRunIdentity} from '../src/game/RunLaunch';
import {SeededRng} from '../src/core/SeededRng';
import type {PlayingCard} from '../src/cards/types';
import {draftMarks,draftOrigin,draftRecallLines,EMPTY_DRAFT_TRAIL,trackDraft,type DraftTrail} from '../src/game/DraftBuild';
import {heatText} from '../src/game/scoreText';
import {handForecastCopy} from '../src/game/HandDraftPanel';

const state=createRun({seed:'draft-build',runId:'draft-build',characterId:'erxiang',rulesVersion:'r2',r2Identity:newRunIdentity('erxiang','group'),openingRoute:'group',modeConfig:{mode:'standard',difficulty:0,challengeId:null,programsEnabled:false}});
const definitions=r2JokerDefinitionsFor(state),rack=(ids:string[])=>ids.map(id=>r2CreateJoker(id,'own/'+id,8,'none',state));
const card=(suit:PlayingCard['suit'],rank:number):PlayingCard=>({id:suit+'-'+rank,suit,rank:rank as PlayingCard['rank']});
const hand=[card('spades',8),card('hearts',8),card('spades',13),card('hearts',13),card('spades',2),card('spades',4),card('spades',11),card('diamonds',7)];
const input=(picked:number[],jokers:string[],extra:Partial<ScoreInput>={}):ScoreInput=>({rulesVersion:'r2',runId:'draft',rootId:'draft/hand',characterId:'neutral',hand,selectedIds:picked.map(i=>hand[i].id),disabledIds:[],jokers:rack(jokers),definitions,handLevels:{},playIndex:1,handsBeforePlay:4,previousHandType:null,wager:false,gold:12,discardsUsed:0,rng:new SeededRng('draft').snapshot(),routeGrowth:{clears:0,G:0,S:0,F:0},...extra} as ScoreInput);
const labels=(value:ReturnType<typeof draftMarks>)=>Object.fromEntries([...value].map(([id,mark])=>[id.slice(4),mark.labels[0]]));

it('explains two routes from one hand with the cards that really score',()=>{
  const owned=['pengci','jiedongfeng','b04','f09','e08'],pairs=input([0,1,2,3],owned),flush=input([0,2,4,5,6],owned);
  expect(labels(draftMarks(previewR2Hand(pairs)))).toEqual({b04:'倍率 +2',f09:'倍率 ×1.5'});
  expect(labels(draftMarks(previewR2Hand(flush)))).toEqual({jiedongfeng:'倍率 +3',f09:'倍率 ×1.5'});
  for(const play of [pairs,flush]){
    const preview=previewR2Hand(play);
    expect(preview.scoreRange.minimum).toBe(scoreR2Hand(play).finalScore);
    expect(draftRecallLines(preview)[0]).toContain('= '+heatText(scoreR2Hand(play).finalScore));
    expect(handForecastCopy(preview,'0','300').factors).toContain(draftOrigin(preview)+' → 筹码');
  }
});
it('marks chance as chance and merges only this card\'s own parts',()=>{
  const chance=definitions.find(d=>d.hooks.some(h=>h.phase==='jokerScore'&&h.condition.kind==='always'&&h.operations.some(o=>o.kind==='chance-add-heat')))!;
  const preview=previewR2Hand(input([0,1,2,3],[chance.id,'f09']));
  const mark=draftMarks(preview).get('own/'+chance.id)!;
  expect(mark.tone).toBe('other');expect(mark.labels[0]).toMatch(/^或 \+\d/);
  expect(preview.scoreRange.minimum).not.toBe(preview.scoreRange.maximum);
  expect(draftRecallLines(preview)[0]).toMatch(/–/);
});
it('keeps a comparison to the player\'s own finished idea',()=>{
  const run=(steps:string[])=>steps.reduce<DraftTrail>((trail,ids)=>trackDraft(trail,[...ids]),EMPTY_DRAFT_TRAIL).compared?.join('');
  expect(run(['a','ab','abc'])).toBeUndefined();
  expect(run(['ab','abc','','d','de'])).toBe('abc');
  expect(run(['abc','ab','a','','d'])).toBe('abc');
  expect(run(['abc','','d','dx','d','de'])).toBe('abc');
  expect(run(['abc','de'])).toBe('abc');
  expect(run(['abc','de','abc'])).toBe('de');
  expect(run(['a','','b'])).toBeUndefined();
});
