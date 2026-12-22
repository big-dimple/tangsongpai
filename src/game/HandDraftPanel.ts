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
  const product=(low===high?'':'保底 ')+'筹码 '+readableFractionText(H)+' × 倍率 '+readableFractionText(M);
  return {range:span(low,high),result,product,factors:(low===high&&preview.base?draftOrigin({base:preview.base,breakdown:preview.breakdown})+' → ':'')+product,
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
  recall?:{name:string;preview?:ScorePreview};
}

const RECALL_WIDTH=60;
export const NARROW_DRAFT=230;
/** Undo and recall keep fixed 44px seats in the draft header, whatever the numbers below them need. The score animation owns the panel after commit. */
export class HandDraftPanel {
  private readonly clear:Phaser.GameObjects.Rectangle;
  private readonly recall:Phaser.GameObjects.Rectangle;
  private readonly amount:Phaser.GameObjects.Text;
  private readonly base:Phaser.GameObjects.Text;
  private readonly outcome:Phaser.GameObjects.Text;
  private readonly comparison:Phaser.GameObjects.Text;
  private readonly track:Phaser.GameObjects.Graphics;
  private readonly parts:Phaser.GameObjects.Container;
  private readonly stacked:boolean;
  private titleRoom=0;
  /** Width left of the header buttons while a draft is shown; phone status copy shares this line. */
  get headerRoom():number|undefined {return this.parts.visible?this.titleRoom:undefined;}
  constructor(private readonly view:SceneView,private readonly box:Box,rescueWidth:number,onClear:()=>void,onRecall:()=>void){
    // On a small landscape phone three buttons fill the header with rescue; the draft copy moves below them.
    this.stacked=!!rescueWidth&&box.width<NARROW_DRAFT;
    const first=view.root.length,clearWidth=this.stacked?44:54,recallWidth=this.stacked?52:RECALL_WIDTH,x=box.x+box.width-(rescueWidth?rescueWidth+12:8)-clearWidth;
    this.clear=view.button({x,y:box.y+1,width:clearWidth,height:44},'撤选','action/clear-hand',onClear,false);
    this.recall=view.button({x:x-recallWidth-(this.stacked?6:8),y:box.y+1,width:recallWidth,height:44},'','action/recall-draft',onRecall,false);
    this.amount=view.text(0,0,'',24,'#ffc278').setFontStyle('bold').setName('selection/forecast');
    this.base=view.text(0,0,'',14,A.mist).setName('selection/base');
    this.outcome=view.text(0,0,'',14,A.celadon).setName('selection/projected-gap');
    this.comparison=view.text(0,0,'',14,A.mist).setName('selection/comparison');
    this.track=view.add(view.root.scene.add.graphics().setName('selection/goal-projection'));
    const children=view.root.list.slice(first);
    this.parts=view.add(view.root.scene.add.container().setName('selection/draft-panel'));
    this.parts.add(children);
    this.hide();
  }
  hide():void{this.parts.setVisible(false);this.view.setEnabled(this.clear,false);this.showRecall();}
  private showRecall(recall?:DraftReadout['recall'],ready=false):void {
    const button=this.recall,label=button.getData('label') as Phaser.GameObjects.Text;
    [button,label,button.getData('buttonArt') as Phaser.GameObjects.Container].forEach(o=>o.setVisible(!!recall));
    this.view.setEnabled(button,!!recall&&ready);if(!recall)return;
    label.setAlign('center').setFontSize(this.stacked?12:13).setText('换回\n'+recall.name);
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
    const headerWidth=this.stacked?width:Math.max(42,hit.x-x-4),wide=headerWidth>=180,titleWidth=recall&&!this.stacked?Math.max(42,headerWidth-RECALL_WIDTH-8):headerWidth;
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
    this.titleRoom=titleWidth;
    // Shorten by whole phrases before the shared fitter has to cut one.
    const phrase=(text:Phaser.GameObjects.Text,copies:string[])=>copies.find(copy=>text.setFontSize(14).setText(copy).width<=titleWidth)??copies.at(-1)!;
    line(title,phrase(title,wide?[name+' · '+roles,name+' · '+roles.split(' · ')[0],name]:this.stacked?[name+' · '+roles.split(' · ')[0]]:[name]),this.stacked?46:4,titleWidth,this.stacked?18:22,this.stacked?14:20);
    line(this.base,phrase(this.base,wide&&forecast?[forecast.factors,forecast.product,forecast.product.replace('筹码 ','').replace('倍率 ','')]:[roles,roles.split(' · ')[0]]),26,titleWidth,18,14);
    this.base.setVisible(!this.stacked);
    this.showRecall(recall,ready);this.comparison.setVisible(false);
    this.amount.setVisible(!rescueLabel);
    const amountY=roomy?46:this.stacked?64:45,amountHeight=roomy?Math.min(46,height-76):Math.max(16,Math.min(30,height-amountY));
    line(rescueLabel??this.amount,roomy||!forecast?amount:amount+' · '+forecast.result,amountY,width,amountHeight,roomy?32:18,true);
    this.outcome.setVisible(roomy);
    this.track.clear().setVisible(roomy);
    if(!roomy||!forecast)return;
    line(this.outcome,forecast.result,height-30,width,17,14,true);
    if(recall?.preview&&!rescueLabel){
      const room=width-this.outcome.width-16,copy=draftRecallLines(recall.preview).map(text=>recall.name+' '+text).find(text=>this.comparison.setFontSize(14).setText(text).width<=room);
      if(copy)this.comparison.setVisible(true).setPosition(x+width-this.comparison.width,b.y+height-30);
    }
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
