import type {Box} from './layout';
import type {RunHint} from './RunHints';
import {placeNoviceGuide} from './NoviceGuideView';
import {AudioEngine} from '../audio/AudioEngine';
import './RunHintBanner.css';

export interface RunHintPlacement {
  /** Inline mount inside a scrollable container (e.g. mobile portrait shop offer list). */
  inlineHost?:HTMLElement;
  /** Fixed dedicated box (e.g. blank PC shop left sidebar below chapter button). */
  region?:Box;
  /** Preferred anchor box when searching obstacle-free viewport space (e.g. table playedArea). */
  anchor?:Box;
  /** Interactive canvas/DOM regions that the subtle banner must never cover. */
  avoid?:readonly Box[];
  /** Maximum card width in viewport CSS pixels. */
  maxWidth?:number;
}

export interface RunHintBannerCallbacks {
  onDismiss:(hint:RunHint)=>void;
  onDisableAll:()=>void;
  reducedMotion?:()=>boolean;
}

function safeViewport():Box {
  const visual=window.visualViewport,style=getComputedStyle(document.documentElement);
  const inset=(side:string)=>Math.max(0,parseFloat(style.getPropertyValue('--safe-'+side))||0);
  const left=(visual?.offsetLeft??0)+inset('left')+8,top=(visual?.offsetTop??0)+inset('top')+8;
  return {
    x:left,
    y:top,
    width:Math.max(0,(visual?.width??window.innerWidth)-inset('left')-inset('right')-16),
    height:Math.max(0,(visual?.height??window.innerHeight)-inset('top')-inset('bottom')-16),
  };
}

function liveMenuToggleBox():Box|undefined {
  const toggle=document.querySelector<HTMLElement>('.run-menu-toggle');
  if(!toggle)return undefined;
  const r=toggle.getBoundingClientRect();
  return r.width>0&&r.height>0?{x:r.left-6,y:r.top-6,width:r.width+12,height:r.height+12}:undefined;
}

export function isBlockingOverlayVisible():boolean {
  if(typeof document==='undefined')return false;
  const guide=document.querySelector<HTMLElement>('[data-novice-guide-panel]');
  if(guide&&!guide.hidden&&getComputedStyle(guide).visibility!=='hidden'&&getComputedStyle(guide).display!=='none')return true;
  return !!document.querySelector('dialog[open]');
}

/**
 * Subtle, non-blocking DOM note for in-run gentle hints.
 * Pure presentation: never touches game state, commands, RNG or keyboard focus.
 */
export class RunHintBanner {
  private readonly root:HTMLElement;
  private readonly titleEl:HTMLElement;
  private readonly bodyEl:HTMLElement;
  private readonly dismissBtn:HTMLButtonElement;
  private readonly muteBtn:HTMLButtonElement;
  private current?:RunHint;
  private lastKey='';
  private disposed=false;

  constructor(private readonly callbacks:RunHintBannerCallbacks){
    const root=this.root=document.createElement('aside');
    root.className='run-hint-banner';
    root.setAttribute('role','status');
    root.setAttribute('aria-live','polite');
    root.dataset.runHintBanner='true';
    root.hidden=true;

    const head=document.createElement('div');head.className='run-hint-banner-head';
    this.titleEl=document.createElement('p');this.titleEl.className='run-hint-banner-title';
    head.append(this.titleEl);

    this.bodyEl=document.createElement('p');this.bodyEl.className='run-hint-banner-body';

    const actions=document.createElement('div');actions.className='run-hint-banner-actions';
    this.muteBtn=document.createElement('button');
    this.muteBtn.type='button';this.muteBtn.className='run-hint-banner-mute';this.muteBtn.textContent='关闭轻提示';
    this.muteBtn.setAttribute('data-controller-skip','');
    this.muteBtn.onclick=event=>{
      event.stopPropagation();
      AudioEngine.shared.cancel();
      this.hide();
      this.callbacks.onDisableAll();
    };

    this.dismissBtn=document.createElement('button');
    this.dismissBtn.type='button';this.dismissBtn.className='run-hint-banner-dismiss';this.dismissBtn.textContent='知道了';
    this.dismissBtn.setAttribute('data-controller-skip','');
    this.dismissBtn.onclick=event=>{
      event.stopPropagation();
      const active=this.current;
      AudioEngine.shared.select();
      this.hide();
      if(active)this.callbacks.onDismiss(active);
    };

    actions.append(this.muteBtn,this.dismissBtn);
    root.append(head,this.bodyEl,actions);
  }

  hide():void {
    this.root.hidden=true;
    this.current=undefined;
    this.lastKey='';
  }

  update(hint:RunHint|undefined,placement:RunHintPlacement|undefined,visible=true):void {
    if(this.disposed||typeof document==='undefined'||!hint||!placement||!visible||isBlockingOverlayVisible()){
      this.hide();
      return;
    }
    const reduced=!!this.callbacks.reducedMotion?.();
    const viewport=safeViewport();
    const menuBox=liveMenuToggleBox();
    const inlineConnected=!!(placement.inlineHost&&placement.inlineHost.isConnected);
    const boxKey=(b?:Box)=>b?`${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.width)},${Math.round(b.height)}`:'';
    const key=[
      hint.kind,
      hint.scopeKey,
      hint.title,
      hint.body,
      reduced,
      inlineConnected?'inline':'fixed',
      boxKey(viewport),
      boxKey(menuBox),
      boxKey(placement.region),
      boxKey(placement.anchor),
      placement.maxWidth??340,
      ...(placement.avoid??[]).map(boxKey),
    ].join('|');
    if(key===this.lastKey&&!this.root.hidden&&this.root.isConnected&&(!inlineConnected||this.root.parentElement===placement.inlineHost)){
      this.current=hint;
      return;
    }
    this.lastKey=key;
    this.current=hint;
    this.root.dataset.hintKind=hint.kind;
    this.root.dataset.reducedMotion=String(reduced);
    this.titleEl.textContent=hint.title;
    this.bodyEl.textContent=hint.body;

    if(inlineConnected&&placement.inlineHost){
      this.root.classList.add('is-inline');
      this.root.classList.remove('is-compact');
      this.root.style.left='';this.root.style.top='';this.root.style.width='';
      if(this.root.parentElement!==placement.inlineHost)placement.inlineHost.prepend(this.root);
      this.root.hidden=false;
      return;
    }

    this.root.classList.remove('is-inline');
    if(this.root.parentElement!==document.body)document.body.append(this.root);

    const avoid=[...(placement.avoid??[]),...(menuBox?[menuBox]:[])];

    if(placement.region){
      const region=placement.region;
      if(region.width<160||region.height<64){this.hide();return;}
      this.root.classList.remove('is-compact');
      this.root.style.left=`${Math.round(region.x)}px`;
      this.root.style.top=`${Math.round(region.y)}px`;
      this.root.style.width=`${Math.round(region.width)}px`;
      this.root.hidden=false;
      const measured=this.root.getBoundingClientRect().height;
      if(measured>region.height){
        this.root.classList.add('is-compact');
        if(this.root.getBoundingClientRect().height>region.height)this.hide();
      }
      return;
    }

    const maxWidth=Math.min(placement.maxWidth??340,viewport.width);
    if(maxWidth<200){this.hide();return;}

    const tryFit=(compact:boolean):Box|undefined=>{
      this.root.classList.toggle('is-compact',compact);
      this.root.style.left='-9999px';
      this.root.style.top='-9999px';
      this.root.style.width=`${Math.round(maxWidth)}px`;
      this.root.hidden=false;
      const rect=this.root.getBoundingClientRect();
      const desired={width:Math.min(maxWidth,Math.max(200,Math.ceil(rect.width))),height:Math.max(44,Math.ceil(rect.height))};
      return placeNoviceGuide(viewport,avoid,desired,placement.anchor,{requireFit:true,minWidth:200});
    };

    const placed=tryFit(false)??tryFit(true);
    if(!placed){this.hide();return;}
    this.root.style.left=`${Math.round(placed.x)}px`;
    this.root.style.top=`${Math.round(placed.y)}px`;
    this.root.style.width=`${Math.round(placed.width)}px`;
    this.root.hidden=false;
  }

  dispose():void {
    if(this.disposed)return;
    this.disposed=true;
    this.current=undefined;
    this.root.remove();
  }
}
