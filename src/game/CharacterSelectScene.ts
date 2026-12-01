import {whenTextureReady} from './LateTextureArt';
import {openingRouteDemo,ROUTE_EXAMPLE_HANDS} from './OpeningRouteDemo';
import {GAME_NAME} from './Brand';
import {heroText,HERO_CAST} from './HeroIdentity';
import {warmOpeningImages,warmHeroImage} from './StageImageWarmup';
import {showHeroExplanation} from './HeroExplanation';
import {showHeroPortrait} from './HeroPortraitDialog';
import {paperSceneStart} from './PaperFlow';
import {beginPaperTransition} from './PaperTransition';
import {inkSettlingEase} from './inkwaveSpring';
import {characterForNewRun} from './CharacterRunCopy';
import {HERO_OPENING,OPENING_ROUTES} from './HeroOpeningCopy';
import {BUILD_FOCUS,chooseBuildFocus,type BuildFocus} from './BuildJourney';
import {deferOpeningIntent} from './HeroOpeningIntent';
import Phaser from 'phaser';
import {AudioEngine} from '../audio/AudioEngine';
import {heroVoice} from '../audio/HeroVoice';
import {CHARACTERS,getCharacter,type CharacterId} from './characters';
import {addAvatar,selectionPortraitKey,portraitKey,avatarKey} from './portraits';
import {startRun} from './runAdapter';
import {gameSession} from './session';
import {routeSavedRun} from './RunMenu';
import {SceneView} from './SceneView';
import {DetailDialog} from './DetailDialog';
import {ModeSelectDialog,DEFAULT_MODE_SELECTION,selectionModeName,type ModeChoice} from './ModeSelectDialog';
import {R2_MODE_CATALOG,r2RunModeConfig,type R2ModeSelection} from '../content/r2Modes';
import {r2ModeUnlocked} from '../domain/r2Progress';
import {readRunProgress} from '../platform/RunProgress';
import type {Box} from './layout';
import {selectionLayout} from './SelectionLayout';
import {openingShowcaseLayout} from './OpeningShowcaseLayout';
import {SELECTION_PRESENTATION} from './SelectionPresentation';
import {showSelectionComparison} from './SelectionComparison';
import {showSelectionSample} from './SelectionSampleDialog';
import {showOpeningRuleBriefing} from './OpeningRuleBriefing';
import {heroPlaySample,routePlaySample} from './OpeningPlaySample';
import {SELECTION_INK,selectionStageBackground,selectionQuietButton} from './SelectionStageView';
import {SelectionEntryParticles} from './SelectionEntryParticles';
import {ENTRY_HERO_TINTS} from './EntryDepthParticles';
import {mountHeroEntranceBurst, resetHeroEntranceForNewRun} from './TangSongEntranceBurst';

interface SelectionOptions {freshSeed?:boolean;seed?:string;characterId?:CharacterId;modeConfig?:R2ModeSelection}
const DEFAULT_HERO_ROUTE:Record<CharacterId,BuildFocus>={amo:'group',touye:'group',laohuan:'straight',erxiang:'group',azao:'flush',xiemu:'group'};
/** The selector reserves its action row before sizing cards; it never borrows table space. */

export class CharacterSelectScene extends Phaser.Scene {
  private choosing=false;
  private confirming=false;
  private lifecycle=0;
  private selectedId?:CharacterId;
  private step:'hero'|'route'='hero';
  private selectedRoute?:BuildFocus;
  private seed?:string;
  private modeConfig:R2ModeSelection=DEFAULT_MODE_SELECTION;
  private notice='';
  private animateChoice=false;
  private readonly openingMotion=new Map<Phaser.GameObjects.GameObject,()=>void>();
  private view!:SceneView;
  private readonly portraitTargets=new Map<Phaser.GameObjects.Container,{id:CharacterId;box:Box;hero:boolean}>();
  private readonly dialog=new DetailDialog();
  private readonly modeDialog=new ModeSelectDialog();
  private readonly audio=AudioEngine.shared;
  private entryParticles?:SelectionEntryParticles;
  private entryArt?:Box;
  private heroBurstDispose?:()=>void;
  private heroBurstAt=0;
  constructor(){super('character-select');}
  init(data?:SelectionOptions):void {
    this.step='hero';this.selectedRoute=undefined;
    this.modeConfig=data?.modeConfig??DEFAULT_MODE_SELECTION;r2RunModeConfig(this.modeConfig);
    this.selectedId=this.modeConfig.mode==='tutorial'?'erxiang':data?.characterId;
    this.seed=this.modeConfig.mode==='tutorial'?R2_MODE_CATALOG.tutorial.config.seedPolicy.values[0]:data?.seed??(data?.freshSeed?String(Date.now()):undefined);
  }
  create():void {
    this.choosing=false;this.confirming=false;this.notice='';this.animateChoice=false;this.lifecycle++;
    this.cameras.main.setBackgroundColor('#100d13');this.audio.setScene('menu');
    this.view=new SceneView(this,()=>this.render());
    this.view.controllerAction=action=>{
      if(action==='back'){void this.cancelChoice();return true;}
      if(this.choosing){if((action==='confirm'||action==='play')&&this.confirming)this.entryParticles?.skipConfirm();return true;}
      if(action==='play')return this.view.activateControllerTarget('action/confirm-character');
      return false;
    };
    this.entryParticles=new SelectionEntryParticles(this,()=>this.reducedMotion(),()=>this.audio.sourceCue('character'));
    resetHeroEntranceForNewRun();
    const refreshImage=(key:string)=>{
      if(!this.scene.isActive())return;
      for(const [holder,target] of this.portraitTargets)if(holder.active&&[selectionPortraitKey(target.id),avatarKey(target.id),...(target.hero?[portraitKey(target.id)]:[])].includes(key))this.paintPortrait(holder,target.id,target.box,target.hero);
    };
    this.textures.on('addtexture',refreshImage);this.events.once('shutdown',()=>this.textures.off('addtexture',refreshImage));warmOpeningImages(this);
    const session=gameSession();let pending=session.pendingRun;
    const unsubscribe=session.subscribe(()=>{const prior=pending;pending=session.pendingRun;
      if(prior&&!pending&&!this.choosing&&this.scene.isActive()){this.notice=session.notice;this.render();}
    });
    const settle=()=>{for(const [target,finish] of this.openingMotion){this.tweens.killTweensOf(target);finish();}this.openingMotion.clear();};
    const hide=()=>{if(document.hidden)settle();};window.addEventListener('blur',settle);window.addEventListener('tangsongpai-presentation',settle);document.addEventListener('visibilitychange',hide);
    const keydown=(event:KeyboardEvent)=>{
      if(!this.scene.isActive()||event.altKey||event.ctrlKey||event.metaKey||(event.repeat&&!event.key.startsWith('Arrow'))||document.querySelector('dialog[open]')||(event.target instanceof Element&&event.target.closest('button,input,select,textarea,summary')))return;
      if(this.choosing){if(this.confirming&&event.key==='Enter'){event.preventDefault();this.entryParticles?.skipConfirm();}return;}
      const direction=event.key==='ArrowRight'||event.key==='ArrowDown'?1:event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:0;
      if(direction){event.preventDefault();if(this.step==='hero'){const i=CHARACTERS.findIndex(c=>c.id===this.selectedId);this.select(CHARACTERS[i<0?0:(i+direction+6)%6].id);}else{const i=BUILD_FOCUS.indexOf(this.selectedRoute!);this.selectRoute(BUILD_FOCUS[i<0?0:(i+direction+3)%3]);}}
      else if(event.key==='Enter'){event.preventDefault();void this.confirmChoice();}
      else if(event.key==='Escape'){event.preventDefault();void this.cancelChoice();}
      else if(this.step==='hero'&&/^[1-6]$/.test(event.key)){event.preventDefault();this.select(CHARACTERS[Number(event.key)-1].id);}
    };
    window.addEventListener('keydown',keydown);this.events.once('shutdown',()=>window.removeEventListener('keydown',keydown));
    this.events.once('shutdown',()=>{this.confirming=false;heroVoice.stop();this.heroBurstDispose?.();this.heroBurstDispose=undefined;settle();window.removeEventListener('blur',settle);window.removeEventListener('tangsongpai-presentation',settle);document.removeEventListener('visibilitychange',hide);unsubscribe();this.lifecycle++;this.dialog.close();this.modeDialog.close();});this.render();
  }
  private render():void {
    this.entryArt=undefined;
    this.portraitTargets.clear();
    const v=this.view,l=v.layout,safe=l.safe;
    const p=selectionLayout(l.width,l.height,l.hud.y,safe.bottom,this.step,safe.left,safe.right),config=r2RunModeConfig(this.modeConfig);v.clear();
    const routeStatus=this.step==='route'?(this.selectedRoute?' · 已选'+OPENING_ROUTES[this.selectedRoute].title+'，可改选':' · 请点选一条路线'):(this.selectedId?' · 当前'+getCharacter(this.selectedId).name:'');
    this.game.canvas.setAttribute('aria-label',GAME_NAME+' · '+(this.step==='route'?'选择路线':'选择人物')+routeStatus+(this.confirming?'。已选定，Enter 直接入场。':'。方向键切换，Enter 确认，Escape 返回。'));
    selectionStageBackground(this,v,l.width,l.height);
    const modeLabel=selectionModeName(this.modeConfig);
    const modeWidth=p.portrait?96:112,controlsRight=safe.right+12,menuWidth=l.width<=700?44:64,modeX=Math.min(p.x+p.w-modeWidth,l.width-controlsRight-menuWidth-8-modeWidth);
    const headingWidth=modeX-p.x-84;
    if((!p.portrait||this.step==='route')&&headingWidth>=28){const heading=this.step==='hero'?'英雄登场':headingWidth<70?'点选路线':'点一条路线';this.singleDisplayLine(p.x+80,p.top+10,heading,p.short?20:p.portrait?16:28,SELECTION_INK.light,headingWidth,14).setColor(SELECTION_INK.light).setName(this.step==='route'?'opening/route-heading':'opening/hero-heading');}
    selectionQuietButton(v,{x:modeX,y:safe.top+12,width:modeWidth,height:44},'模式 · '+modeLabel,'action/select-mode',()=>this.selectMode(),!this.choosing);
    this.showHero(p,config.characterAbilityEnabled);
    if(this.step==='hero')CHARACTERS.forEach((character,i)=>{
      const b=p.cards[i],selected=character.id===this.selectedId,first=v.root.length,compact=p.portrait||p.short;
      v.add(this.add.graphics().fillStyle(selected?SELECTION_INK.selected:SELECTION_INK.raised,selected?.98:.88).fillRoundedRect(b.x,b.y,b.width,b.height,4).lineStyle(selected?1.5:1,selected?0xe4be72:0x8c764c,selected?.95:.42).strokeRoundedRect(b.x+.5,b.y+.5,b.width-1,b.height-1,4));
      const nameWidth=character.name.length*(compact?15:20);
      const faceWidth=Math.min(compact?34:50,b.height-10,b.width-nameWidth-16);
      const hasFace=!!character.portrait&&faceWidth>=21;
      if(hasFace){
        const picture={x:b.x+5,y:b.y+(b.height-faceWidth)/2,width:faceWidth,height:faceWidth};
        if(compact){
          const face=v.add(this.add.container(picture.x+faceWidth/2,picture.y+faceWidth/2));
          const paint=()=>{face.removeAll(true);addAvatar(this,face,character,0,0,faceWidth);};
          paint();if(!this.textures.exists(avatarKey(character.id)))whenTextureReady(this,face,avatarKey(character.id),paint);
        }else this.drawPortrait(character.id,picture);
      }
      const tx=hasFace?b.x+faceWidth+10:b.x+b.width/2,tw=hasFace?b.x+b.width-tx-4:b.width-6;
      this.singleDisplayLine(tx,b.y+(compact?(b.height-20)/2:14),character.name,compact?15:20,selected?'#FFF5DD':SELECTION_INK.light,tw,14).setColor(selected?'#FFF5DD':SELECTION_INK.light).setOrigin(hasFace?0:.5,0).setName('opening/seat-name');
      if(!compact)this.singleLine(tx,b.y+49,SELECTION_PRESENTATION[character.id].tag,14,selected?'#F2D28E':SELECTION_INK.muted,tw).setColor(selected?'#F2D28E':SELECTION_INK.muted).setName('opening/seat-tag');
      if(selected)v.add(this.add.graphics().fillStyle(0xc94b3b).fillRect(b.x+5,b.y+b.height-4,b.width-10,3));
      const wrap=this.wrapCard(first,b),hit=v.rect(b).setFillStyle(0,0).setStrokeStyle().setData('selected',selected);
      v.target(hit,'character/'+character.id,{tap:()=>this.select(character.id),detail:()=>this.inspect(character.id),enter:wrap.enter,leave:wrap.leave});
    });
    else BUILD_FOCUS.forEach((focus,i)=>{
      const b=p.routes[i],copy=OPENING_ROUTES[focus],selected=this.selectedRoute===focus,first=v.root.length;
      v.add(this.add.graphics().fillStyle(0x050e12,.45).fillRoundedRect(b.x,b.y+3,b.width,b.height,5).fillStyle(selected?0x1c4148:0x132b31,.96).fillRoundedRect(b.x,b.y,b.width,b.height,5).lineStyle(1,0xf5deb0,selected?.24:.10).lineBetween(b.x+6,b.y+1.5,b.x+b.width-6,b.y+1.5).lineStyle(selected?2:1,selected?0xe4be72:0x9c8252,selected?1:.55).strokeRoundedRect(b.x+.75,b.y+.75,b.width-1.5,b.height-1.5,5));
      if(selected)v.add(this.add.graphics().fillStyle(0xc94b3b).fillRect(b.x+6,b.y+b.height-4,b.width-12,3));
      const compact=p.portrait||p.short,titleColor=selected?'#FFE29A':'#F6EFE0';
      const title=this.singleDisplayLine(compact?b.x+b.width/2:b.x+12,b.y+5,copy.title,compact?16:21,titleColor,b.width-8,14);
      title.setOrigin(compact?.5:0,0).setColor(titleColor).setName('opening/route-name');
      if(b.height>=64){
        const cards=ROUTE_EXAMPLE_HANDS[focus],gap=2,cardW=Math.min(compact?22:31,(b.width-12-gap*(cards.length-1))/cards.length);
        const rowW=cardW*cards.length+gap*(cards.length-1),x=compact?b.x+(b.width-rowW)/2:b.x+13;
        const y=title.y+title.height+3,cardH=Math.min(compact?31:36,b.y+b.height-y-(b.height>=82?20:4));
        const paper=v.add(this.add.graphics().setName('opening/route-example').setData('cards',cards));
        cards.forEach((card,index)=>{
          const left=x+index*(cardW+gap),ink=/[♥♦]$/.test(card)?'#c23c2f':'#1b2e38';
          paper.fillStyle(0xfcf6e8).fillRoundedRect(left,y,cardW,cardH,2).lineStyle(1,0xb09c79).strokeRoundedRect(left+.5,y+.5,cardW-1,cardH-1,2);
          const label=v.text(left+cardW/2,y+cardH/2,card,14,ink).setColor(ink).setOrigin(.5).setFontFamily('Georgia, serif').setFontStyle('bold');
          label.setScale(Math.min(1,(cardW-2)/label.width,(cardH-2)/label.height));
        });
      }
      if(!compact&&b.height>=80)v.text(b.x+13,b.y+b.height-23,copy.play,14,'#C8BDB2',b.width-26).setName('opening/route-play');
      if(!compact)this.singleLine(b.x+b.width-10,b.y+9,selected?'已选':'选择',14,selected?'#FFE29A':'#D8B46C',68).setOrigin(1,0).setName('opening/route-action');
      else if(b.height>=82)this.singleLine(b.x+b.width/2,b.y+b.height-21,selected?'已选':'选择',14,selected?'#FFE29A':'#D8B46C',b.width-6).setOrigin(.5,0).setName('opening/route-action');
      const wrap=this.wrapCard(first,b),hit=v.rect(b).setFillStyle(0,0).setStrokeStyle().setData('selected',selected);
      v.target(hit,'route/'+focus,{tap:()=>this.selectRoute(focus),enter:wrap.enter,leave:wrap.leave,press:wrap.press,release:wrap.release});
    });
    this.animateChoice=false;
    const existing=gameSession().run,canReturn=!!existing&&!['run-won','run-lost'].includes(existing.state.phase);
    selectionQuietButton(v,p.cancel,this.step==='route'?'← 返回':this.modeConfig.mode==='tutorial'?'跳过':this.selectedId?'取消':'← '+(canReturn?'本局':'返回'),'action/cancel-character',()=>void this.cancelChoice(),!this.choosing);
    selectionQuietButton(v,p.details,'比一比','action/character-details',()=>this.compareHeroes(),!this.choosing);
    const confirm=this.step==='hero'?(this.selectedId?(p.short?'开始':'开始对局'):'先选人物'):this.selectedRoute?(p.short?'开始':'开始对局'):'先选路线';
    const confirmButton=v.button(p.confirm,this.confirming?'直接入场 →':this.choosing?'正在开始…':confirm,'action/confirm-character',()=>void this.confirmChoice(),this.confirming||!this.choosing&&!!this.selectedId&&(this.step==='hero'||!!this.selectedRoute),true);
    const status=this.step==='route'?(this.selectedRoute?'已选'+OPENING_ROUTES[this.selectedRoute].title+' · 可改选':'点一条路线，再点开始对局'):this.selectedId?getCharacter(this.selectedId).name+(this.modeConfig.mode==='tutorial'?' · 教程固定角色':' · 点开始对局立即入场'):'点一位英雄，决定谁来对局。';
    const noticeX=this.step==='route'&&p.confirm.x>p.hero.x+p.hero.width?p.details.x:p.x;
    const noticeWidth=p.x+p.w-noticeX;
    v.text(noticeX+noticeWidth/2,p.noticeY,this.notice||(this.confirming?'已选定 · '+getCharacter(this.selectedId!).name+' · 可直接入场':status),14,undefined,noticeWidth).setColor(this.notice?'#ECA79A':SELECTION_INK.muted).setOrigin(.5,0).setName('opening/status');
    this.entryParticles?.mount(v.root,this.entryArt,ENTRY_HERO_TINTS[this.selectedId??'amo'],this.confirming?confirmButton:undefined,this.step==='route'&&!this.selectedRoute?p.routes:undefined);
  }
  private showHero(p:ReturnType<typeof selectionLayout>,abilityEnabled:boolean):void {
    const v=this.view,c=characterForNewRun(this.selectedId??'amo'),copy=HERO_OPENING[c.id],facts=SELECTION_PRESENTATION[c.id],b=p.hero,q=openingShowcaseLayout(b,p.portrait,p.short),compact=p.portrait||p.short;
    if(c.portrait){
      const artWidth=Math.min(q.art.width,q.art.height*1122/1402),artHeight=artWidth*1402/1122,artX=q.art.x+(q.art.width-artWidth)/2,artY=q.art.y+(q.art.height-artHeight)/2;
      this.entryArt={x:artX,y:artY,width:artWidth,height:artHeight};
      v.add(this.add.graphics().fillStyle(0x06040a,.54).fillRect(artX+6,artY+8,artWidth,artHeight).lineStyle(1,0xd8b46c,.65).strokeRect(artX-1,artY-1,artWidth+2,artHeight+2).lineStyle(1,0xf5deb0,.18).strokeRect(artX-4,artY-4,artWidth+8,artHeight+8));
      this.queueHeroPortrait(c.id);this.drawPortrait(c.id,q.art,true);
      const artHit=v.rect(q.art).setFillStyle(0,0).setStrokeStyle();
      v.target(artHit,'opening/portrait-full',{tap:()=>this.inspectPortrait(c.id),detail:()=>this.inspectPortrait(c.id)});
    }
    const ix=q.identity.x,iw=q.identity.width,iy=q.identity.y;
    let nameY=iy;
    if(!compact||q.identity.height>=150){const title=v.text(ix,iy,HERO_CAST[c.id].title,14,SELECTION_INK.gold,iw).setColor(SELECTION_INK.gold).setName('opening/title');nameY=title.y+title.height+8;}
    const name=this.singleDisplayLine(ix,nameY,c.name,p.short?22:compact?28:48,SELECTION_INK.light,iw,20).setColor(SELECTION_INK.light).setName('opening/name');
    const smallIdentity=p.short||q.identity.height<150,quoteY=name.y+name.height+(smallIdentity?4:16);
    const quote=v.displayText(ix,quoteY,copy.taunt,smallIdentity?14:p.portrait?17:24,SELECTION_INK.light,iw).setColor(SELECTION_INK.light).setName('opening/attitude');
    if(!compact)v.text(ix,quote.y+quote.height+24,facts.hook,17,SELECTION_INK.muted,iw).setColor(SELECTION_INK.muted).setName('opening/play-attitude');
    if(q.identity.height>=170)v.text(ix,iy+q.identity.height-18,'轻点人物看原画',14,SELECTION_INK.muted,iw).setColor(SELECTION_INK.muted).setName('opening/portrait-hint');
    const paper=v.add(this.add.graphics());
    const x=q.copy.x,w=q.copy.width;
    const route=this.step==='route'&&this.selectedRoute?openingRouteDemo(this.selectedRoute,c.id):undefined;
    const skill=this.singleDisplayLine(x,q.copy.y,route?'首店 · '+route.starter:c.passiveName,compact?16:24,'#FFE29A',w,14).setName('opening/skill-tag');
    const effect=v.text(x,skill.y+skill.height+5,route?route.method:abilityEnabled?c.quickEffect:'此挑战关闭角色能力',compact?14:18,'#F6EFE0',w).setName('opening/skill-hook');
    let next=effect.y+effect.height+6;
    if(route){
      const payoff=v.text(x,next,route.payoff,compact?14:18,'#E4B86A',w).setName('opening/route-payoff');next=payoff.y+payoff.height+5;
    }else if(abilityEnabled&&c.skillTags.length){
      const visibleTags=compact&&b.height<300?c.skillTags.slice(0,2):c.skillTags;
      const tags=v.text(x,next,visibleTags.join(' · '),14,'#E4BE72',w).setName('opening/skill-conditions');next=tags.y+tags.height+(compact?4:16);
    }
    if(!compact&&abilityEnabled&&!route){
      const when=v.text(x,next,'出手 · '+facts.when,16,'#E4BE72',w).setName('opening/when');
      const cost=v.text(x,when.y+when.height+18,'取舍 · '+facts.cost,16,'#E7DDD0',w).setName('opening/cost');next=cost.y+cost.height;
    }
    const demo={...q.demo,y:Math.min(q.demo.y,next+(compact?8:20))},half=(demo.width-8)/2;
    const panel={x:q.copy.x-8,y:q.copy.y-8,width:q.copy.width+16,height:demo.y+demo.height-q.copy.y+8};
    paper.fillStyle(0x06040a,.48).fillRoundedRect(panel.x+4,panel.y+5,panel.width,panel.height,5).fillStyle(SELECTION_INK.paper,.94).fillRoundedRect(panel.x,panel.y,panel.width,panel.height,5).lineStyle(1,0xf5deb0,.16).lineBetween(panel.x+6,panel.y+1.5,panel.x+panel.width-6,panel.y+1.5).lineStyle(1,0xc9a562,.62).strokeRoundedRect(panel.x+.5,panel.y+.5,panel.width-1,panel.height-1,5);
    selectionQuietButton(v,{...demo,width:half},'故事 · 技能','opening/hero-details',()=>this.inspect(c.id),!this.choosing,false);
    selectionQuietButton(v,{...demo,x:demo.x+half+8,width:half},this.step==='hero'?'技能例子':this.selectedRoute?'路线例子':'先选路线','action/opening-sample',()=>{this.audio.select();showSelectionSample(this.dialog,c.name+' · '+(this.step==='hero'?'技能例子':'路线例子'),this.step==='hero'?heroPlaySample(c.id):routePlaySample(this.selectedRoute!,c.id));},!this.choosing&&(this.step==='hero'?abilityEnabled:!!this.selectedRoute),false);
    if(this.animateChoice&&!this.reducedMotion()){
      for(const text of [name,quote]){text.setAlpha(.65);this.trackOpening(text,()=>text.active&&text.setAlpha(1));this.tweens.add({targets:text,alpha:1,duration:180,ease:inkSettlingEase(.24)});}
    }
  }
  private selectRoute(focus:BuildFocus):void {
    if(this.choosing)return;const changed=this.selectedRoute!==focus;this.selectedRoute=focus;this.notice='';this.animateChoice=true;this.audio.select();this.render();
    const hit=this.view.root.list.find(o=>o.name==='route/'+focus) as Phaser.GameObjects.Rectangle|undefined;
    if(changed&&hit)this.entryParticles?.switchRoute({x:hit.x-hit.width/2,y:hit.y-hit.height/2,width:hit.width,height:hit.height});
  }
  private trackOpening(target:Phaser.GameObjects.GameObject,finish:()=>void):void {this.openingMotion.set(target,finish);target.once('destroy',()=>{this.tweens.killTweensOf(target);this.openingMotion.delete(target);});}
  private reducedMotion():boolean {return gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  private queueHeroPortrait(id:CharacterId):void {
    warmHeroImage(this,id);
  }
  private drawPortrait(id:CharacterId,b:Box,hero=false):void {
    const holder=this.view.add(this.add.container(0,0));this.portraitTargets.set(holder,{id,box:b,hero});this.paintPortrait(holder,id,b,hero);
  }
  /** Replace only the picture; late previews must never destroy a pressed action target. */
  private paintPortrait(holder:Phaser.GameObjects.Container,id:CharacterId,b:Box,hero:boolean):void {
    holder.removeAll(true);
    const key=hero&&this.textures.exists(portraitKey(id))?portraitKey(id):selectionPortraitKey(id);
    if(!this.textures.exists(key)){addAvatar(this,holder,getCharacter(id),b.x+b.width/2,b.y+b.height/2,Math.min(b.width,b.height));return;}
    const image=this.add.image(0,0,key),scale=Math.min(b.width/image.width,b.height/image.height);
    if(hero)image.setName('opening/portrait').setData('openingBounds',b);
    image.setScale(scale).setPosition(b.x+b.width/2,b.y+b.height/2);holder.add(image);
  }
  /** Card content drawn since `first` is wrapped into one hoverable, liftable container. */
  private wrapCard(first:number,b:Box):{art:Phaser.GameObjects.Container;enter:()=>void;leave:()=>void;press:()=>void;release:()=>void} {
    const v=this.view,cx=b.x+b.width/2,cy=b.y+b.height/2,art=this.add.container(cx,cy);
    for(const child of v.root.list.slice(first)){
      if(child instanceof Phaser.GameObjects.Image||child instanceof Phaser.GameObjects.Text||child instanceof Phaser.GameObjects.Graphics||child instanceof Phaser.GameObjects.Rectangle||child instanceof Phaser.GameObjects.Arc||child instanceof Phaser.GameObjects.Container){
        child.setPosition(child.x-cx,child.y-cy);art.add(child);
      }
    }
    v.add(art);
    const glow=this.add.graphics().lineStyle(3,0xd8b46c,.92).strokeRoundedRect(-b.width/2-1,-b.height/2-1,b.width+2,b.height+2,8).setAlpha(0);art.add(glow);
    const reduced=()=>gameSession().reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const leave=()=>{if(!art.active)return;this.tweens.killTweensOf(art);glow.setAlpha(0);if(reduced())art.setPosition(cx,cy).setScale(1);else this.tweens.add({targets:art,x:cx,y:cy,scaleX:1,scaleY:1,duration:120,ease:'Sine.easeOut'});};
    art.once('destroy',()=>this.tweens.killTweensOf(art));
    const press=()=>{if(!art.active||this.choosing)return;this.tweens.killTweensOf(art);glow.setAlpha(1);if(!reduced())art.setScale(.97).setPosition(cx,cy+2);};
    return {art,enter:()=>{if(!art.active||this.choosing)return;this.tweens.killTweensOf(art);glow.setAlpha(1);v.root.bringToTop(art);if(!reduced())this.tweens.add({targets:art,y:cy-5,scaleX:1.02,scaleY:1.02,duration:130,ease:'Sine.easeOut'});},leave,press,release:leave};
  }
  private singleLine(x:number,y:number,value:string,size:number,color:string,width:number,minSize=14,bold=false):Phaser.GameObjects.Text {
    const text=this.view.text(x,y,value,size,color);if(bold)text.setFontStyle('bold');
    for(let font=size;text.width>width&&font>minSize;)text.setFontSize(--font);
    return text;
  }
  private singleDisplayLine(x:number,y:number,value:string,size:number,color:string,width:number,minSize=14):Phaser.GameObjects.Text {
    const text=this.view.displayText(x,y,value,size,color);
    for(let font=size;text.width>width&&font>minSize;)text.setFontSize(--font);
    return text;
  }
  private select(id:CharacterId):void {
    if(this.choosing)return;
    if(this.modeConfig.mode==='tutorial'&&id!=='erxiang'){this.notice=heroText('教程固定二响；跳过教程后可自由选角。');this.audio.invalid();this.render();return;}
    const changed=this.selectedId!==id;
    this.selectedId=id;this.notice='';this.animateChoice=changed;this.audio.select();this.render();
    heroVoice.preloadHero(id);
    heroVoice.speak(id,'select',{forceLock:changed});
    if(changed){
      this.heroBurstDispose?.();
      // Rapid browsing (arrow keys / quick taps) keeps the visuals but drops the extra cue.
      const now=performance.now(),quiet=now-this.heroBurstAt<450;this.heroBurstAt=now;
      this.heroBurstDispose=mountHeroEntranceBurst(document.body,id,{context:'select',reducedMotion:this.reducedMotion(),playAudio:!quiet});
    }
  }
  private compareHeroes():void {
    if(this.choosing)return;
    showSelectionComparison(this.dialog,{selectedId:this.selectedId,abilityEnabled:r2RunModeConfig(this.modeConfig).characterAbilityEnabled,tutorial:this.modeConfig.mode==='tutorial',select:id=>this.select(id),inspect:id=>this.inspect(id)});
  }

  private inspectPortrait(id:CharacterId):void {
    if(this.choosing)return;showHeroPortrait(this.dialog,id);
  }
  private inspect(id:CharacterId):void {
    if(this.choosing)return;
    const tutorialOther=this.modeConfig.mode==='tutorial'&&id!=='erxiang';
    showHeroExplanation(this.dialog,id,{abilityEnabled:r2RunModeConfig(this.modeConfig).characterAbilityEnabled,closeLabel:'回到选角',status:tutorialOther?heroText('教程固定二响；退出教程后可选择这位英雄。'):undefined,actions:this.selectedId===id||tutorialOther?[]:[{label:'选中角色',run:()=>{this.select(id);this.dialog.close();}}]});
  }
  private selectMode():void {
    if(this.choosing)return;this.dialog.close();this.modeDialog.open({initial:{modeConfig:this.modeConfig,seed:this.seed},chooseLabel:'使用此模式',choose:choice=>this.applyModeChoice(choice),
      resumed:()=>{if(this.scene.isActive())routeSavedRun(this.game);}});
  }
  private applyModeChoice(choice:ModeChoice):void {
    if(this.choosing||!this.scene.isActive())return;this.modeConfig=choice.modeConfig;this.seed=choice.seed;
    if(choice.modeConfig.mode==='tutorial'){this.selectedId='erxiang';this.seed=R2_MODE_CATALOG.tutorial.config.seedPolicy.values[0];}
    this.notice='';this.render();
  }
  private async cancelChoice():Promise<void> {
    if(this.choosing)return;
    if(this.step==='route'){this.step='hero';this.notice='';this.audio.cancel();this.render();return;}
    if(this.modeConfig.mode==='tutorial'){this.modeConfig=DEFAULT_MODE_SELECTION;this.selectedId=undefined;this.seed=undefined;this.notice='已跳过教程，可自由选择角色。';heroVoice.stop();this.audio.cancel();this.render();return;}
    if(this.selectedId){this.selectedId=undefined;this.selectedRoute=undefined;this.notice='已取消选择，进度没有改变。';heroVoice.stop();this.audio.cancel();this.render();return;}
    const existing=gameSession().run;if(!existing){heroVoice.stop();this.audio.cancel();this.scene.start('title');return;}
    if(existing.status!=='readonly'&&!await existing.flush()){this.notice='本局未保存，请从菜单重试保存或导出。';this.render();return;}
    this.audio.cancel();routeSavedRun(this.game);
  }
  private async confirmChoice():Promise<void> {
    if(this.choosing){if(this.confirming)this.entryParticles?.skipConfirm();return;}
    if(!this.selectedId)return;
    this.heroBurstDispose?.();this.heroBurstDispose=undefined;
    this.selectedRoute=this.selectedRoute??DEFAULT_HERO_ROUTE[this.selectedId];
    await this.choose();
  }
  private async choose():Promise<boolean> {
    if(this.choosing||!this.selectedId||!this.selectedRoute)return false;
    if(gameSession().pendingRun){this.notice=gameSession().notice||'进度还没保存，请先重试保存或取消这次操作。';this.audio.invalid();this.render();return false;}
    if(!r2ModeUnlocked(readRunProgress().progress,this.modeConfig)){this.notice='此模式尚未解锁，请先完成对应标准八章首通，或继续已有模式存档。';this.audio.invalid();this.render();return false;}
    this.choosing=true;this.notice='';const lifecycle=this.lifecycle,id=this.selectedId,focus=this.selectedRoute;this.render();
    const seed=this.seed??String(Date.now());
    try {
      const controller=await startRun(this,seed,id,this.modeConfig,{kind:'new',openingRoute:focus}),session=gameSession();
      if(controller&&controller.status==='idle'&&session.run===controller)chooseBuildFocus(controller.state,focus);
      else if(!controller&&session.pendingRun&&session.pendingRun.state.seed===seed&&session.pendingRun.state.characterId===id)deferOpeningIntent(session,session.pendingRun,focus);
      if(lifecycle!==this.lifecycle||!this.scene.isActive())return false;
      if(!controller||controller.status!=='idle'||session.run!==controller){this.notice=session.notice||'新局尚未保存，请从菜单重试保存。';this.audio.invalid();return false;}
      this.dialog.close();this.confirming=true;heroVoice.speak(id,'ult',{forceLock:true});this.render();await this.entryParticles?.confirm();
      if(lifecycle!==this.lifecycle||!this.scene.isActive())return false;
      this.audio.titleConfirm();
      showOpeningRuleBriefing(this.dialog,controller.state,()=>{
        if(lifecycle!==this.lifecycle||!this.scene.isActive())return;
        this.audio.curtainOpen();beginPaperTransition(this,'page');paperSceneStart(this,'shop',undefined,true);
      });
      return true;
    }finally {if(lifecycle===this.lifecycle&&this.scene.isActive()){this.confirming=false;this.choosing=false;this.render();}}
  }
}
