import type {R2JokerDefinition} from './r2Schema';
import {R2_GROUP_UPGRADE_JOKERS} from './r2GroupUpgradeJokers';
import {R2_COMBO_GROWTH_JOKERS} from './r2ComboGrowthJokers';
import {R2_ASSIST_JOKERS} from './r2AssistJokers';
import {R2_PUBLISHED_JOKERS} from '../domain/r2PublishedContent';
import {R2_GROUP_HAND_TYPES} from '../domain/r2GroupHands';
import {R2_STRAIGHT_HAND_TYPES,R2_FLUSH_HAND_TYPES} from '../domain/r2RouteGrowth';
import {AMO_ASSIST_TYPES} from '../domain/r2QualifiedHands';
import {stableHash} from '../domain/hash';

const changes:Record<string,Pick<R2JokerDefinition,'description'|'hooks'>>={
  mantangcai:{description:'任何成组牌型，整手热度+90；包括五条、同花葫芦和同花五条。',hooks:[
    {phase:'jokerScore',condition:{kind:'hand-type-in',values:R2_GROUP_HAND_TYPES},operations:[{kind:'add-heat',value:{n:'90',d:'1'}}]},
  ]},
  c04:{description:'顺子或同花顺，整手热度+50；结算后热度成长+10，上限+100，下次起生效。每手任意牌型均读取已有成长，跨场保留。',hooks:[
    {phase:'jokerScore',condition:{kind:'hand-type-in',values:R2_STRAIGHT_HAND_TYPES},operations:[{kind:'add-heat',value:{n:'50',d:'1'}}]},
    {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'read-growth',key:'heat',target:'heat'}]},
    {phase:'afterHand',condition:{kind:'hand-type-in',values:R2_STRAIGHT_HAND_TYPES},operations:[{kind:'add-growth',key:'heat',value:{n:'10',d:'1'},cap:{n:'100',d:'1'}}]},
  ]},
  c06:{description:'同花、同花顺、同花葫芦或同花五条结算后倍率成长+0.5，上限+6，下次起生效。每手任意牌型均读取已有成长，跨场保留。',hooks:[
    {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'read-growth',key:'multiplier',target:'multiplier'}]},
    {phase:'afterHand',condition:{kind:'hand-type-in',values:R2_FLUSH_HAND_TYPES},operations:[{kind:'add-growth',key:'multiplier',value:{n:'1',d:'2'},cap:{n:'6',d:'1'}}]},
  ]},
  jiedongfeng:{description:'顺子、同花及其同花顺、同花葫芦、同花五条升级牌型，整手倍率+1.5。',hooks:[
    {phase:'jokerScore',condition:{kind:'hand-type-in',values:[...new Set([...R2_STRAIGHT_HAND_TYPES,...R2_FLUSH_HAND_TYPES])]},operations:[{kind:'add-multiplier',value:{n:'3',d:'2'}}]},
  ]},
  e11:{description:'整手倍率乘自身系数，创建时×1；本场含准备商店未出售Joker而成功过关，系数+0.1，上限2，下次起生效。出售其他Joker保留已有系数，但本场不增长；卖掉自身后重买从1开始。',hooks:[
    {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'read-coefficient',key:'coefficient'}]},
    {phase:'onStageClear',condition:{kind:'no-joker-sale-this-stage'},operations:[{kind:'add-coefficient',key:'coefficient',initial:{n:'1',d:'1'},value:{n:'1',d:'10'},cap:{n:'2',d:'1'}}]},
  ]},
  f10:{description:'本场尚未出牌时，第一次成功弃牌备好一次救火。下一次合法出牌若为两对及以上，倍率×3；否则作废。再次弃牌不叠加，该次出牌后消耗，场末清空。',hooks:[
    {phase:'onDiscard',condition:{kind:'opening-discard'},operations:[{kind:'arm-rescue'}]},
    {phase:'jokerScore',condition:{kind:'hand-type-in',values:AMO_ASSIST_TYPES},operations:[{kind:'rescue-multiplier',value:{n:'3',d:'1'}}]},
    {phase:'afterHand',condition:{kind:'always'},operations:[{kind:'consume-rescue'}]},
  ]},
};
function freeze<T>(value:T):T {if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const R2_ROUTE_GROWTH_JOKERS:readonly R2JokerDefinition[]=freeze(R2_GROUP_UPGRADE_JOKERS.map(d=>changes[d.id]?{...d,...changes[d.id]}:d));
export const R2_ROUTE_GROWTH_IDS=Object.freeze(Object.keys(changes));
/** New-game a11 revision; frozen old definitions remain valid for saved runs. */
export const R2_HOUSE_JOKERS:readonly R2JokerDefinition[]=freeze(R2_ROUTE_GROWTH_JOKERS.map(d=>d.id==='a11'?{...d,description:'葫芦 ×2\n同花葫芦 ×3',requiredFeatures:['score-hooks'],hooks:[
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:['full-house']},operations:[{kind:'multiply-multiplier',value:{n:'2',d:'1'}}]},
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:['flush-house']},operations:[{kind:'multiply-multiplier',value:{n:'3',d:'1'}}]},
]} as R2JokerDefinition:d));
/** A separate immutable definition set: earlier house identities retain their values. */
const valueChanges:Record<string,{description:string;value:{n:string;d:string}}>= {
  d07:{description:'实际打出牌全部是有效计分牌时，整手倍率 +1.5；单张也可触发。',value:{n:'3',d:'2'}},
  jiedongfeng:{description:'顺子、同花及其同花顺、同花葫芦、同花五条升级牌型，整手倍率+3。',value:{n:'3',d:'1'}},
  b07:{description:'实际打出至少2张且全部都是有效计分牌时，整手热度 +50。',value:{n:'50',d:'1'}},
  c02:{description:'每张有效计分的红桃或方片，加12热度；杂牌和持牌不触发。',value:{n:'12',d:'1'}},
  c03:{description:'每张有效计分的黑桃或梅花加12热度；杂牌、失效牌和持牌不触发。',value:{n:'12',d:'1'}},
};
export const R2_VALUE_JOKERS:readonly R2JokerDefinition[]=freeze(R2_HOUSE_JOKERS.map(d=>{
 const change=valueChanges[d.id];if(!change)return d;
 return {...d,description:change.description,hooks:d.hooks.map(h=>({...h,operations:h.operations.map(op=>op.kind==='add-heat'||op.kind==='add-multiplier'?{...op,value:change.value}:op)}))};
}));
/** Independent revision: previously saved value identities keep their definitions. */
const targetedValueChanges:Record<string,{description:string;value:string;kind:'add-heat'|'add-multiplier'}>= {
 d10:{description:'每手热度+12，另每个空唐宋牌槽加12热度，最多4个空槽。',value:'12',kind:'add-heat'},
 b10:{description:'每手热度+20；任何成组牌型结算后热度成长+10，上限+100，下次起生效；每手任意牌型均加入已有成长，跨场保留。',value:'20',kind:'add-heat'},
 b03:{description:'每手倍率+1；任何成组牌型结算后倍率成长+0.25，上限+3，下次起生效；每手任意牌型均加入已有成长，跨场保留。',value:'1',kind:'add-multiplier'},
};
export const R2_TARGETED_VALUE_JOKERS:readonly R2JokerDefinition[]=freeze(R2_VALUE_JOKERS.map(d=>{
 const change=targetedValueChanges[d.id];if(!change)return d;
 return {...d,description:change.description,hooks:[...d.hooks,{phase:'jokerScore',condition:{kind:'always'},operations:[{kind:change.kind,value:{n:change.value,d:'1'}}]}]};
}));
/** New purchase-value revision; targeted-value-v1 remains immutable for saved runs. */
const purchaseValueChanges:Record<string,{description:string;value:{n:string;d:string}}>= {
 d10:{description:'每手热度+24，另每个空唐宋牌槽加12热度，最多4个空槽。',value:{n:'24',d:'1'}},
 b10:{description:'每手热度+40；任何成组牌型结算后热度成长+10，上限+100，下次起生效；每手任意牌型均加入已有成长，跨场保留。',value:{n:'40',d:'1'}},
 b03:{description:'每手倍率+1.5；任何成组牌型结算后倍率成长+0.25，上限+3，下次起生效；每手任意牌型均加入已有成长，跨场保留。',value:{n:'3',d:'2'}},
};
export const R2_PURCHASE_VALUE_JOKERS:readonly R2JokerDefinition[]=freeze(R2_TARGETED_VALUE_JOKERS.map(d=>{
 const change=purchaseValueChanges[d.id];if(!change)return d;
 return {...d,description:change.description,hooks:d.hooks.map((h,i)=>i===d.hooks.length-1?{...h,operations:h.operations.map(op=>({...op,value:change.value}))}:h)};
}));
/** Balatro-aligned balance revision: linear a06, cold-opening f10 ×2, moderated flat heat & a11. */
const balatroChanges:Record<string,Pick<R2JokerDefinition,'description'|'hooks'>>= {
 a06:{description:'打出两对及以上时，倍率乘当前系数（初始×1.25）。每场首次连续两次出牌均两对及以上且牌型不同，结算后系数+0.15，下次生效。每场只长一次，跨场保留，封顶×4。',hooks:[
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:AMO_ASSIST_TYPES},operations:[{kind:'read-coefficient',key:'coefficient'}]},
  {phase:'afterHand',condition:{kind:'hand-type-relation',values:AMO_ASSIST_TYPES,relation:'different'},operations:[{kind:'add-coefficient-once',key:'coefficient',value:{n:'3',d:'20'},initial:{n:'5',d:'4'},cap:{n:'4',d:'1'}}]},
 ]},
 f10:{description:'本场尚未出牌，第一次成功弃牌前手牌凑不出两对及以上时，备好一次救火。下一次合法出牌若为两对及以上，倍率×2；否则作废。再次弃牌不叠加，该次出牌后消耗，场末清空。',hooks:[
  {phase:'onDiscard',condition:{kind:'cold-opening-discard'},operations:[{kind:'arm-rescue'}]},
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:AMO_ASSIST_TYPES},operations:[{kind:'rescue-multiplier',value:{n:'2',d:'1'}}]},
  {phase:'afterHand',condition:{kind:'always'},operations:[{kind:'consume-rescue'}]},
 ]},
 mantangcai:{description:'任何成组牌型，整手热度+50；包括五条、同花葫芦和同花五条。',hooks:[
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:R2_GROUP_HAND_TYPES},operations:[{kind:'add-heat',value:{n:'50',d:'1'}}]},
 ]},
 b10:{description:'每手热度+20；任何成组牌型结算后热度成长+6，上限+80，下次起生效；每手任意牌型均加入已有成长，跨场保留。',hooks:[
  {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'read-growth',key:'heat',target:'heat'}]},
  {phase:'afterHand',condition:{kind:'hand-type-in',values:R2_GROUP_HAND_TYPES},operations:[{kind:'add-growth',key:'heat',value:{n:'6',d:'1'},cap:{n:'80',d:'1'}}]},
  {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'add-heat',value:{n:'20',d:'1'}}]},
 ]},
 c04:{description:'顺子或同花顺，整手热度+30；结算后热度成长+8，上限+80，下次起生效。每手任意牌型均读取已有成长，跨场保留。',hooks:[
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:R2_STRAIGHT_HAND_TYPES},operations:[{kind:'add-heat',value:{n:'30',d:'1'}}]},
  {phase:'jokerScore',condition:{kind:'always'},operations:[{kind:'read-growth',key:'heat',target:'heat'}]},
  {phase:'afterHand',condition:{kind:'hand-type-in',values:R2_STRAIGHT_HAND_TYPES},operations:[{kind:'add-growth',key:'heat',value:{n:'8',d:'1'},cap:{n:'80',d:'1'}}]},
 ]},
 a11:{description:'葫芦 ×2\n同花葫芦 ×2.5',hooks:[
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:['full-house']},operations:[{kind:'multiply-multiplier',value:{n:'2',d:'1'}}]},
  {phase:'jokerScore',condition:{kind:'hand-type-in',values:['flush-house']},operations:[{kind:'multiply-multiplier',value:{n:'5',d:'2'}}]},
 ]},
};
export const R2_BALATRO_JOKERS:readonly R2JokerDefinition[]=freeze(R2_PURCHASE_VALUE_JOKERS.map(d=>balatroChanges[d.id]?{...d,...balatroChanges[d.id]}:d));
export const isHouseJoker=(d:R2JokerDefinition)=>d===R2_HOUSE_JOKERS.find(d=>d.id==='a11')||d===R2_BALATRO_JOKERS.find(d=>d.id==='a11');
const definitionsHashes=new Set([stableHash(R2_ROUTE_GROWTH_JOKERS),stableHash(R2_HOUSE_JOKERS),stableHash(R2_VALUE_JOKERS),stableHash(R2_TARGETED_VALUE_JOKERS),stableHash(R2_PURCHASE_VALUE_JOKERS),stableHash(R2_BALATRO_JOKERS)]);
// These module-owned arrays are deeply frozen. Legacy previews need no full
// 72-card hash on every candidate; arbitrary/copied arrays still get the hash.
const legacyDefinitionSets=new Set<readonly R2JokerDefinition[]>([R2_PUBLISHED_JOKERS,R2_ASSIST_JOKERS,R2_COMBO_GROWTH_JOKERS,R2_GROUP_UPGRADE_JOKERS]);
export const hasR2RouteGrowthDefinitions=(definitions:readonly R2JokerDefinition[])=>definitions===R2_ROUTE_GROWTH_JOKERS||definitions===R2_HOUSE_JOKERS||definitions===R2_VALUE_JOKERS||definitions===R2_TARGETED_VALUE_JOKERS||definitions===R2_PURCHASE_VALUE_JOKERS||definitions===R2_BALATRO_JOKERS||!legacyDefinitionSets.has(definitions)&&definitionsHashes.has(stableHash(definitions));
