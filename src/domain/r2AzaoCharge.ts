import {AMO_ASSIST_TYPES} from './r2QualifiedHands';
import type {R2HandType} from './evaluateR2';
import {isR2AzaoCharge,isR2BalatroMath} from './r2GroupUpgrade';
import {Rational} from './rational';
export interface AzaoCharge {charge:0|1|2|3;previousQualifiedType:R2HandType|null}
export interface AzaoChargeIntent {before:AzaoCharge;release:boolean}
export type AzaoChargeMultiplier='1.25'|'1.5'|'1.75'|'2.25'|'2.5'|'4';
export interface AzaoChargeTrace extends AzaoChargeIntent {after:AzaoCharge;multiplier:AzaoChargeMultiplier|null}
export const emptyAzaoCharge=():AzaoCharge=>({charge:0,previousQualifiedType:null});
export function usesAzaoCharge(s:{contentVersion?:unknown;contentHash?:unknown;characterId?:unknown}):boolean{return s.characterId==='azao'&&isR2AzaoCharge(s);}
export const azaoChargeTiers=(balatro=false):readonly [AzaoChargeMultiplier,AzaoChargeMultiplier,AzaoChargeMultiplier]=>balatro?(['1.25','1.75','2.25'] as const):(['1.5','2.5','4'] as const);
export const azaoChargeTiersFor=(s:{contentVersion?:unknown;contentHash?:unknown})=>azaoChargeTiers(isR2BalatroMath(s));
export function azaoMultiplierRational(m:AzaoChargeMultiplier):Rational {
 switch(m){
  case '1.25':return new Rational(5n,4n);
  case '1.5':return new Rational(3n,2n);
  case '1.75':return new Rational(7n,4n);
  case '2.25':return new Rational(9n,4n);
  case '2.5':return new Rational(5n,2n);
  case '4':return new Rational(4n);
 }
}
export function validAzaoCharge(v:unknown):v is AzaoCharge {
 if(!v||typeof v!=='object'||Array.isArray(v))return false;const p=v as AzaoCharge;
 return Object.keys(p).length===2&&Object.hasOwn(p,'charge')&&Object.hasOwn(p,'previousQualifiedType')&&[0,1,2,3].includes(p.charge)&&(p.charge===0?p.previousQualifiedType===null:AMO_ASSIST_TYPES.includes(p.previousQualifiedType!));
}
export function azaoChargeStep(type:R2HandType,intent:AzaoChargeIntent,enabled:boolean,balatro=false):AzaoChargeTrace {
 if(!validAzaoCharge(intent.before)||typeof intent.release!=='boolean')throw Error('invalid-azao-charge');
 const qualified=AMO_ASSIST_TYPES.includes(type),before={...intent.before};
 if(intent.release&&(!enabled||!qualified||before.charge===0))throw Error('azao-release-unavailable');
 if(!enabled&&before.charge!==0)throw Error('invalid-disabled-azao-charge');
 const after=!enabled||intent.release||!qualified||before.previousQualifiedType===type?emptyAzaoCharge():{charge:Math.min(3,before.charge+1) as AzaoCharge['charge'],previousQualifiedType:type};
 return {before,release:intent.release,after,multiplier:intent.release?azaoChargeTiers(balatro)[before.charge-1]:null};
}
