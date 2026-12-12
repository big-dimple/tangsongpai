import type {R2HandType} from './evaluateR2';
import type {Fraction} from './rational';

/** Exact Balatro base Chips × Mult and per-level increments for balatro-math-v1 runs. */
export const R2_BALATRO_BASE_SCORES:Record<R2HandType,readonly [number,Fraction,number,Fraction]>=Object.freeze({
  'high-card':Object.freeze([5,Object.freeze({n:'1',d:'1'}),10,Object.freeze({n:'1',d:'1'})] as const),
  pair:Object.freeze([10,Object.freeze({n:'2',d:'1'}),15,Object.freeze({n:'1',d:'1'})] as const),
  'two-pair':Object.freeze([20,Object.freeze({n:'2',d:'1'}),20,Object.freeze({n:'1',d:'1'})] as const),
  'three-kind':Object.freeze([30,Object.freeze({n:'3',d:'1'}),20,Object.freeze({n:'2',d:'1'})] as const),
  straight:Object.freeze([30,Object.freeze({n:'4',d:'1'}),30,Object.freeze({n:'3',d:'1'})] as const),
  flush:Object.freeze([35,Object.freeze({n:'4',d:'1'}),15,Object.freeze({n:'2',d:'1'})] as const),
  'full-house':Object.freeze([40,Object.freeze({n:'4',d:'1'}),25,Object.freeze({n:'2',d:'1'})] as const),
  'four-kind':Object.freeze([60,Object.freeze({n:'7',d:'1'}),30,Object.freeze({n:'3',d:'1'})] as const),
  'straight-flush':Object.freeze([100,Object.freeze({n:'8',d:'1'}),40,Object.freeze({n:'4',d:'1'})] as const),
  'five-kind':Object.freeze([120,Object.freeze({n:'12',d:'1'}),35,Object.freeze({n:'3',d:'1'})] as const),
  'flush-house':Object.freeze([140,Object.freeze({n:'14',d:'1'}),40,Object.freeze({n:'4',d:'1'})] as const),
  'flush-five':Object.freeze([160,Object.freeze({n:'16',d:'1'}),50,Object.freeze({n:'3',d:'1'})] as const),
});
