import type Phaser from 'phaser';
import type {DraftMark,DraftMarkTone} from './DraftBuild';
import type {Box} from './layout';
import {ownedJokerScoreLayer} from './OwnedJokerScoreMotion';
import {UI_FONT} from './theme';

const LOOK:Record<DraftMarkTone,{fill:number;edge:number;ink:string}>={
  heat:{fill:0x10262c,edge:0x6ad3de,ink:'#8fe6ee'},
  add:{fill:0x2a1316,edge:0xf26c5a,ink:'#ff9d88'},
  multiply:{fill:0xb84032,edge:0xf5deb0,ink:'#fff7e6'},
  other:{fill:0x1f1823,edge:0xd8b46c,ink:'#f5deb0'},
};
/** Lit cards say what they add; cards this hand leaves idle recede. Neither changes input or slot geometry. */
export function paintJokerDraftMark(scene:Phaser.Scene,marker:Phaser.GameObjects.Container,mark:DraftMark|'idle'|undefined,animate:boolean):void {
  const key=mark&&JSON.stringify(mark),previous=marker.getData('draftMark') as Phaser.GameObjects.Container|undefined;
  if(marker.getData('draftMarkKey')===key)return;
  previous?.destroy();marker.setData('draftMarkKey',key).setData('draftMark',undefined);
  if(!mark)return;
  const frame=marker.getData('frame') as Phaser.GameObjects.Rectangle,b=(marker.getData('scoreArtBounds') as Box|undefined)??{x:-frame.width/2,y:-frame.height/2,width:frame.width,height:frame.height};
  const layer=scene.add.container(0,0).setName('joker/draft-mark'),g=scene.add.graphics();layer.add(g);
  if(mark==='idle')g.fillStyle(0x0b0810,.55).fillRect(b.x,b.y,b.width,b.height);
  else {
    const look=LOOK[mark.tone],height=b.width<80?20:24,y=b.y+b.height-height;
    const label=scene.add.text(b.x+b.width/2,y+height/2,'',{fontFamily:UI_FONT,fontSize:(b.width<80?13:16)+'px',fontStyle:'bold',color:look.ink,resolution:Math.max(1,1/scene.scale.zoom)}).setOrigin(.5);
    mark.labels.some(copy=>label.setText(copy).width<=b.width-4);
    if(label.width>b.width-4)label.setScale((b.width-4)/label.width);
    g.fillStyle(look.fill,.96).fillRect(b.x,y,b.width,height).lineStyle(2,look.edge,1).strokeRect(b.x+1,b.y+1,b.width-2,b.height-2);
    layer.add(label);
    if(animate){label.setAlpha(0);scene.tweens.add({targets:label,alpha:1,duration:110,ease:'Sine.easeOut'});layer.once('destroy',()=>scene.tweens.killTweensOf(label));}
  }
  marker.add(layer).setData('draftMark',layer);ownedJokerScoreLayer(scene,marker);
}
