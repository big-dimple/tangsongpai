import type {CharacterId} from './characters';
import type {BuildFocus} from './BuildJourney';
import {heroSignature} from './HeroSignature';
import {openingRouteDemo} from './OpeningRouteDemo';

export interface OpeningPlaySample {
 tag:string;before:{label:string;cards:string[];marked:number[]};after:{label:string;cards:string[];marked:number[]};result:string;cost:string;
}
/** Authored, public examples only. No run, RNG, command, predicted score or reward. */
export function heroPlaySample(id:CharacterId):OpeningPlaySample {
 const s=heroSignature(id);
 const samples:Record<CharacterId,Omit<OpeningPlaySample,'tag'>>={
  amo:{before:{label:'选红框对子出牌 · 其余全部弃掉',cards:['7♠','7♥','Q♣','3♦','9♣','2♥','4♣','K♦'],marked:[0,1]},after:{label:s.beats[2].result,cards:['7♠','7♥'],marked:[0,1]},result:s.beats[2].result,cost:(s.cost.includes('须含K')?'余牌须含K · ':'')+'至少弃1张余牌 · 之后正常补牌 · 每场一次'},
  touye:{before:{label:'选红框5张弃牌 → 押两对',cards:['7♠','7♥','Q♣','5♦','9♣','2♥','4♣','K♦'],marked:[3,4,5,6,7]},after:{label:'新摸Q♦参与两对 → 示例成功',cards:['7♠','7♥','Q♣','Q♦','3♥','5♣','8♦','A♠'],marked:[3,4,5,6,7]},result:'新牌成型'+s.beats[2].result+'（非必中）',cost:'本场一次 · 押后不能再弃、用工具或调唐宋牌'},
  laohuan:{before:{label:'弃2张 → 看4张候选',cards:['8♠','8♥','7♣','Q♦'],marked:[0,1]},after:{label:'留下两张8 → 下一手用来凑对子',cards:['8♠','8♥'],marked:[0,1]},result:s.beats[2].result,cost:'每场一次 · 下一手出牌或再次弃牌后失效'},
  erxiang:{before:{label:'对子以上 → 点选红框8',cards:['8♠','8♥'],marked:[0]},after:{label:'选中8一半点数（4点）改加倍率',cards:['8♠','8♥'],marked:[0]},result:s.beats[2].result,cost:s.cost+' · 增强／额外加成保留'},
  azao:{before:{label:'先出两对 → 存1层',cards:['7♠','7♥','Q♣','Q♦'],marked:[]},after:{label:'再出三条 → 换型存2层',cards:['7♠','7♥','7♣'],marked:[2]},result:'再一手释放 '+s.beats[2].result,cost:'同牌型未释放则清空；对子／高牌也清空 · 最高3层'},
  xiemu:{before:{label:s.beats[0].result+' · 两对以上才可付',cards:['7♠','7♥','Q♣','Q♦'],marked:[]},after:{label:'出牌前'+s.beats[1].result+' → 示例余0金',cards:['7♠','7♥','Q♣','Q♦'],marked:[0,1,2,3]},result:s.beats[2].result,cost:'真扣金、影响持币与利息 · 本场一次'},
 };
 return {tag:s.tag,...samples[id]};
}
export function routePlaySample(focus:BuildFocus,id:CharacterId):OpeningPlaySample {
 const d=openingRouteDemo(focus,id);
 const pairs={
  group:{before:{label:'差一个7 → 用往下挪',cards:['7♠','8♥','Q♣','Q♦'],marked:[1]},after:{label:'8♥降为7♥ → 凑成两对',cards:d.shape,marked:[1]}},
  straight:{before:{label:'差一个6 → 往下挪两张',cards:['3♠','4♥','5♣','7♦','8♠'],marked:[3,4]},after:{label:'7、8各降1 → 接成顺子',cards:d.shape,marked:[3,4]}},
  flush:{before:{label:'差两张红桃 → 用红桃染',cards:['3♥','5♠','8♥','Q♣','A♥'],marked:[1,3]},after:{label:'点数保留 → 五张同花色',cards:d.shape,marked:[1,3]}},
 };
 return {tag:'做牌',...pairs[focus],result:'持起手牌时：'+d.payoff,cost:(focus==='flush'?'染色4金':'改点3金')+' · 买后选目标 · 可换路线'};
}
