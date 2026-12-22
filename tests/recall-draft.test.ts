import {expect,it,vi} from 'vitest';
vi.mock('phaser',()=>({default:{Scene:class {}}}));
const guide=vi.hoisted(()=>({enrolled:false}));
vi.mock('../src/game/NoviceGuide',async original=>({...await original<object>(),noviceGuideEnrolled:()=>guide.enrolled}));
import {GameScene} from '../src/game/GameScene';
import {b03RescueFixture} from './fixtures/b03-rescue';
import type {R2RunState} from '../src/domain/run';

function table(run:R2RunState,compared:string[],selected:string[]){
  const scene=Object.create(GameScene.prototype);
  Object.defineProperty(scene,'ready',{value:true});
  Object.assign(scene,{run,draftTrail:{ids:selected,peak:selected,compared},selectedIds:new Set(selected),assistIds:[],erxiangTargetId:null,laohuanFindRank:null,azaoRelease:false,xiemuBurn:0,amoExile:false,refillHidden:false,applyHandSelection:vi.fn()});
  return scene;
}
const sealed=()=>b03RescueFixture().state;
it('offers a whole previous plan even when every card is sealed, in hand order',()=>{
  const run=sealed(),[a,b,c]=run.handOrder,scene=table(run,[b,a],[c]);
  expect(scene.recallable()).toMatchObject({ids:[b,a],name:'高牌'});
  scene.recallDraft();expect(scene.applyHandSelection).toHaveBeenCalledWith(expect.objectContaining({selectedIds:[a,b]}));
});
it('never restores a plan with a spent card, an oversized plan or the plan already on the table',()=>{
  const run=sealed(),hand=run.handOrder;
  for(const [compared,selected] of [[[hand[0],'spent'],[hand[1]]],[hand.slice(0,6),[hand[6]]],[[hand[0],hand[1]],[hand[1],hand[0]]]]){
    const scene=table(run,compared,selected);expect(scene.recallable()).toBeUndefined();
    scene.recallDraft();expect(scene.applyHandSelection).not.toHaveBeenCalled();
  }
});
it('stays out of the first two guided stages only',()=>{
  const run=sealed(),hand=run.handOrder,offered=(stageIndex:number)=>table({...run,stageIndex},hand.slice(0,2),[hand[3]]).recallable();
  guide.enrolled=true;
  try{expect(offered(0)).toBeUndefined();expect(offered(1)).toBeUndefined();expect(offered(2)).toBeDefined();}finally{guide.enrolled=false;}
  expect(offered(1)).toBeDefined();
});
