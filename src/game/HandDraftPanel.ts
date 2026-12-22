import type Phaser from 'phaser';
import type {ScorePreview} from '../domain/scoreR2';
import {draftOrigin,draftRecallLines} from './DraftBuild';
import type {Box} from './layout';
import type {SceneView} from './SceneView';
import {fitScoreLine} from './ScoreTextLayout';
import {heatText,readableFractionText} from './scoreText';
import {ATELIER_CSS as A,ATELIER_THEME as T} from './theme';

export function handForecastCopy(preview:Pick<ScorePreview,'scoreRange'|'breakdown'>&Partial<Pick<ScorePreview,'base'>>,total:string,target:string){
  const low=BigInt(preview.scoreRange.minimum),high=BigInt(preview.scoreRange.maximum);
  const goal=BigInt(target),banked=BigInt(total),need=goal-banked;
  // Do the division before converting to screen coordinates. Save values can exceed Number's range.
  const position=(value:bigint)=>goal<=0n||value>=goal?1:Number(value*10000n/goal)/10000;
  const span=(a:bigint,b:bigint)=>a===b?heatText(String(a)):heatText(String(a))+'–'+heatText(String(b));
  const result=low>=need?'本手可过关':high>=need?'有机会过关':'还差 '+span(need-high,need-low);
  const {H,M}=preview.breakdown.minimum;
  return {range:span(low,high),result,factors:(low!==high?'保底 ':preview.base?draftOrigin({base:preview.base,breakdown:preview.breakdown})+' → ':'')+'筹码 '+readableFractionText(H)+' × 倍率 '+readableFractionText(M),
    projection:{banked:position(banked),minimum:position(banked+low),maximum:position(banked+high)}};
}

interface DraftReadout {
  name:string;
  roles:string;
  amount:string;
  forecast?:ReturnType<typeof handForecastCopy>;
  landingTop:number;
  ready:boolean;
  rescueLabel?:Phaser.GameObjects.Text;
  recall?:{name:string;preview:ScorePreview};
}

const RECALL_WIDTH=126,RECALL_BOTTOM=92;
/** The 44px undo target shares the draft header. The score animation owns the panel after commit. */
export class HandDraftPanel {
  private readonly clear:Phaser.GameObjects.Rectangle;
  private readonly recall?:Phaser.GameObjects.Rectangle;
  private readonly amount:Phaser.GameObjects.Text;
  private readonly base:Phaser.GameObjects.Text;
  private readonly outcome:Phaser.GameObjects.Text;
  private readonly track:Phaser.GameObjects.Graphics;
  private readonly parts:Phaser.GameObjects.Container;
  constructor(private readonly view:SceneView,private readonly box:Box,bossControl:boolean,onClear:()=>void,onRecall:()=>void){
    const first=view.root.length,x=box.x+box.width-(bossControl?210:62);
    this.clear=view.button({x,y:box.y+1,width:54,height:44},'撤选','action/clear-hand',onClear,false);
    if(!bossControl&&box.height>=RECALL_BOTTOM+12)this.recall=view.button({x:box.x+box.width-RECALL_WIDTH-8,y:box.y+RECALL_BOTTOM-44,width:RECALL_WIDTH,height:44},'','action/recall-draft',onRecall,false);
    this.amount=view.text(0,0,'',24,'#ffc278').setFontStyle('bold').setName('selection/forecast');
    this.base=view.text(0,0,'',14,A.mist).setName('selection/base');
    this.outcome=view.text(0,0,'',14,A.celadon).setName('selection/projected-gap');
    this.track=view.add(view.root.scene.add.graphics().setName('selection/goal-projection'));
    const children=view.root.list.slice(first);
    this.parts=view.add(view.root.scene.add.container().setName('selection/draft-panel'));
    this.parts.add(children);
    this.hide();
  }
  hide():void{this.parts.setVisible(false);this.view.setEnabled(this.clear,false);this.showRecall();}
  private showRecall(recall?:DraftReadout['recall'],ready=false):void {
    const button=this.recall;if(!button)return;
    const label=button.getData('label') as Phaser.GameObjects.Text;
    [button,label,button.getData('buttonArt') as Phaser.GameObjects.Container].forEach(o=>o.setVisible(!!recall));
    this.view.setEnabled(button,!!recall&&ready);if(!recall)return;
    label.setAlign('center').setFontSize(13);
    draftRecallLines(recall.preview).some(line=>label.setText('换回 '+recall.name+'\n'+line).width<=RECALL_WIDTH-10);
  }
  showExchange(title:Phaser.GameObjects.Text,hearts:number,selected:number,selectedHearts:number,ready:boolean,landingTop:number):void{
    const kept=hearts-selectedHearts;
    const amount=selectedHearts?`收回 ${selectedHearts} 张红桃`:selected?`待换 ${selected} 张 · 留住 ${kept} 张红桃`:`再来 ${5-kept} 张红桃就成花`;
    this.show(title,{name:'红桃同花',roles:`留手 ${kept} / 5`,amount,landingTop,ready:ready&&selected>0});
    const symbols=Array.from({length:5},(_,i)=>i<kept?'♥':'♡').join('  ');
    this.base.setText(symbols).setFontSize(16).setColor('#ff8e7b');
    this.amount.setColor(selectedHearts?'#ff9d88':A.celadon);
  }
  show(title:Phaser.GameObjects.Text,draft:DraftReadout):void{
    const {name,roles,amount,forecast,landingTop,ready,rescueLabel,recall}=draft;
    this.base.setColor(A.mist);this.amount.setColor('#ffc278');
    const b=this.box,hit=this.clear.getData('buttonBounds') as Box;
    const pad=12,x=b.x+pad,width=b.width-2*pad;
    const titleWidth=Math.max(42,hit.x-x-4),wide=titleWidth>=180;
    // A short portrait landing area can borrow the lower half of the draft panel.
    // On desktop the played cards are beside it and consume none of its height.
    const height=this.view.layout.mode==='portrait'?Math.min(b.height,landingTop-b.y):b.height;
    const roomy=height>=90&&!!forecast;
    const line=(text:Phaser.GameObjects.Text,copy:string,y:number,w:number,h:number,size:number,numeric=false)=>{
      text.setText(copy).setVisible(true);
      fitScoreLine(text,{x,y:b.y+y,width:w,height:h},size,numeric);
      text.setOrigin(0,0).setX(x);
    };
    this.parts.setVisible(true);this.view.setEnabled(this.clear,ready);
    line(title,wide?name+' · '+roles:name,4,titleWidth,22,20);
    line(this.base,wide?(forecast?.factors??roles):roles,26,titleWidth,18,14);
    this.amount.setVisible(!rescueLabel);
    const amountY=roomy?46:44,amountHeight=roomy?Math.min(46,height-76):Math.max(16,Math.min(30,height-amountY));
    const offered=recall&&!rescueLabel&&roomy&&height>=RECALL_BOTTOM+12&&this.amount.setText(amount).setFontSize(20).width<=width-RECALL_WIDTH-4?recall:undefined;
    this.showRecall(offered,ready);const readingWidth=offered?width-RECALL_WIDTH-4:width;
    line(rescueLabel??this.amount,roomy||!forecast?amount:amount+' · '+forecast.result,amountY,readingWidth,amountHeight,roomy?32:18,true);
    this.outcome.setVisible(roomy);
    this.track.clear().setVisible(roomy);
    if(!roomy||!forecast)return;
    line(this.outcome,forecast.result,height-30,readingWidth,17,14,true);
    const y=b.y+height-10,{banked,minimum,maximum}=forecast.projection;
    this.track.fillStyle(0x223e44).fillRect(x,y,width,4);
    if(banked>0)this.track.fillStyle(0x59b8a5).fillRect(x,y,width*banked,4);
    if(minimum>banked)this.track.fillStyle(0xde5c49).fillRect(x+width*banked,y,width*(minimum-banked),4);
    if(maximum>minimum){
      // Only the possible gain is dotted. It is never added to the banked HUD.
      for(let left=x+width*minimum;left<x+width*maximum;left+=5){
        this.track.fillStyle(0xde5c49).fillRect(left,y,Math.min(2,x+width*maximum-left),4);
      }
    }
    this.track.lineStyle(1,T.goldBright).lineBetween(x+width,y-2,x+width,y+6);
  }
}
