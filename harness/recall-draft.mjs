/** Choose plan A, choose plan B, take plan A back, then play it. Actual browser taps only.
 * natural: an ordinary seeded new run. long: a validated controlled checkpoint with maximum hand levels.
 * sealed: the B03 rescue checkpoint, where every card is sealed and the header also holds the rescue button.
 * boss: the same Boss without a rescue entry, where the phone header also carries the rule notice.
 */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createServer} from 'vite';
import {chromium} from 'playwright';
import {chooseCharacter,tapUI,waitScene} from './ui.mjs';

const port=Number(process.env.RECALL_PORT??5105),out=resolve(process.env.RECALL_OUT??'shots/recall-draft');
const sizes=(process.env.RECALL_SIZES??'1366x768,390x844,360x640').split(','),kinds=(process.env.RECALL_CASES??'natural,long,sealed,boss').split(',');
await mkdir(out,{recursive:true});
const server=await createServer({mode:'e2e',cacheDir:`shots/.vite-recall-${port}`,optimizeDeps:{noDiscovery:true,include:['phaser']},server:{host:'127.0.0.1',port,strictPort:true,watch:null,hmr:false},logLevel:'error'});
await server.listen();
const report={cases:[]};let browser;
try{
 const {applyCommand,createRun}=await server.ssrLoadModule('/src/domain/run.ts'),{newRunIdentity}=await server.ssrLoadModule('/src/game/RunLaunch.ts');
 const {energySend}=await server.ssrLoadModule('/harness/fixtures/score-energy.ts'),{r2CreateJoker}=await server.ssrLoadModule('/src/domain/r2Run.ts');
 const {makeCheckpoint,readCheckpoint}=await server.ssrLoadModule('/src/application/checkpoint.ts');
 const longCheckpoint=()=>{
  let state=createRun({seed:'recall-long',runId:'controlled/recall-long',characterId:'erxiang',rulesVersion:'r2',r2Identity:newRunIdentity('erxiang','group'),openingRoute:'group',modeConfig:{mode:'standard',difficulty:0,challengeId:null,programsEnabled:false}});
  state=energySend(energySend(state,{type:'LeaveShop'}),{type:'EnterStage'});
  state.handOrder=['spades-8','hearts-8','spades-13','hearts-13','spades-2','spades-4','spades-11','diamonds-7'];
  state.drawPile=state.deckInstances.map(card=>card.id).filter(id=>!state.handOrder.includes(id));state.gold=40;
  for(const type of ['two-pair','flush'])state.handLevels[type]=30;
  for(const id of ['spades-8','spades-13'])state.deckInstances.find(card=>card.id===id).enhancement='lucky-paper';
  state.jokers=['pengci','jiedongfeng','b04','f09','e08'].map((id,i)=>r2CreateJoker(id,'controlled/recall-long/'+i,8,'none',state));
  state.stage.initialJokerIds=state.jokers.map(joker=>joker.instanceId);
  const checkpoint=makeCheckpoint(state,[]);assert.ok(readCheckpoint(checkpoint).ok,'the controlled state is a legal save');return checkpoint;
 };
 const {b03RescueFixture}=await server.ssrLoadModule('/tests/fixtures/b03-rescue.ts');
 const sealedCheckpoint=mixed=>{const {state,journal}=b03RescueFixture(mixed?{mixed,boss:{definitionId:'B04',disabledSuit:null}}:{}),checkpoint=makeCheckpoint(state,journal);assert.ok(readCheckpoint(checkpoint).ok);return checkpoint;};
 browser=await chromium.launch({executablePath:process.env.SMOKE_CHROMIUM_EXECUTABLE_PATH,args:process.env.RECALL_WEBGL==='1'?['--force_high_performance_gpu']:['--disable-gpu','--disable-software-rasterizer']});
 for(const kind of kinds)for(const size of sizes){
  const [width,height]=size.split('x').map(Number),touch=Math.min(width,height)<600,row={kind,size,errors:[],steps:{}};report.cases.push(row);
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,reducedMotion:'reduce'}),page=await context.newPage();
  page.setDefaultTimeout(30000);page.on('pageerror',error=>row.errors.push(error.message));page.on('console',message=>{const url=message.location().url;if(message.type()==='error'&&!url.endsWith('/favicon.ico'))row.errors.push(message.text()+' '+url);});
  const state=()=>page.evaluate(()=>window.__harness.game.registry.get('runController').state);
  const read=()=>page.evaluate(()=>{
   const s=window.__harness.game.scene.getScene('game'),panel=s.view.root.getByName('selection/draft-panel'),find=(list,name)=>{for(const o of list){if(o.name===name)return o;const child=o.list&&find(o.list,name);if(child)return child;}};
   const box=o=>{const b=o.getData('buttonBounds');return b&&{x:b.x,y:b.y,width:b.width,height:b.height};},texts=[s.resultText,s.bossSuitRescuePreview,s.statusText,...panel.list].filter(o=>o?.text&&o.visible&&(o===s.statusText||/^(score|selection|boss)\//.test(o.name))).map(o=>{const b=o.getBounds();return {name:o.name,text:o.text,size:o.style.fontSize,x:b.x,y:b.y,width:b.width,height:b.height};});
   const range=s.draftEstimate?.estimate?.scoreRange,recall=find(s.view.root.list,'action/recall-draft');
   return {renderer:s.game.renderer.type===2?'webgl':'canvas',board:s.view.layout.scoreBoard,selected:s.hand.filter(c=>s.selectedIds.has(c.id)).map(c=>c.id),lifted:s.cardViews.filter(v=>v.container.getData('selected')).map(v=>v.card.id),table:[...(s.previewCards?.getData('cardViews')?.values()??[])].sort((a,b)=>a.container.x-b.container.x).map(v=>v.card.id),
    title:s.resultText.text,fullTitle:s.resultText.getData('fullText')??s.resultText.text,base:panel.getByName('selection/base').text,forecast:(s.bossSuitRescuePreview??panel.getByName('selection/forecast')).getData('fullText'),hands:s.cardViews.filter(v=>v.hit&&v.container.visible).map(v=>{const b=v.hit.getBounds();return {x:b.x,y:b.y,width:b.width,height:b.height};}),range:range&&{minimum:range.minimum,maximum:range.maximum},texts,
    recall:recall?.visible&&recall.input?.enabled?{label:recall.getData('label').text,box:box(recall)}:null,
    controls:['action/clear-hand','action/play','action/discard',...(s.bossSuitRescueButton?['boss/suit-rescue']:[])].map(name=>{const o=find(s.view.root.list,name);return {name,enabled:!!o?.input?.enabled,box:o&&box(o)};})};
  });
  const tap=name=>tapUI(page,'game',name,touch),shot=name=>page.waitForTimeout(250).then(()=>page.screenshot({path:`${out}/${kind}-${name}-${size}.png`}));
  const choose=async ids=>{for(const id of ids)await tap('card/'+id);return read();};
  const overlap=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
  const offered=(view,label)=>{
   assert.ok(view.recall,`${kind} ${size}: ${label} offers the previous plan`);
   const box=view.recall.box;assert.ok(box.width>=44&&box.height>=44,'recall keeps a full touch target');
   for(const control of view.controls){assert.ok(control.enabled,control.name+' stays available');assert.ok(!overlap(box,control.box),'recall never covers '+control.name);}
   for(const text of view.texts)assert.ok(!overlap(box,text),'recall never covers '+JSON.stringify(text));
   for(const card of view.hands)assert.ok(!overlap(box,card),'recall never covers a hand card target '+JSON.stringify({box,card}));
   assert.ok(box.x>=view.board.x&&box.x+box.width<=view.board.x+view.board.width);
  };
  try{
   if(kind==='natural'){
    await page.goto(`http://127.0.0.1:${port}/?harness=1&seed=r03-651`);await chooseCharacter(page,'erxiang',touch);
    await tapUI(page,'shop','action/start-stage',touch);await waitScene(page,'game');
    const enter=page.getByRole('button',{name:'进入暖场 ›',exact:true});if(touch)await enter.tap();else await enter.click();
   }else{
    await page.route('**/__recall-bootstrap',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>controlled checkpoint</title>'}));
    await page.goto(`http://127.0.0.1:${port}/__recall-bootstrap`);
    await page.evaluate(async checkpoint=>{const {IndexedDbSave}=await import('/src/platform/IndexedDbSave.ts');await new IndexedDbSave().commit(0,checkpoint,null);},kind==='long'?longCheckpoint():sealedCheckpoint(kind==='boss'));
    await page.goto(`http://127.0.0.1:${port}/?harness=1`);await waitScene(page,'title');await tapUI(page,'title','action/title-continue',touch);await waitScene(page,'game');
   }
   await page.waitForFunction(()=>{const s=window.__harness.game.scene.getScene('game');return s.ready&&!s.playing&&s.cardViews.length&&s.cardViews.every(view=>!view.dealing);});
   if(await page.locator('.detail-dialog[open]').count())await page.keyboard.press('Escape');
   const initial=await state(),cards=initial.handOrder.map(id=>initial.deckInstances.find(card=>card.id===id));
   const pair=kind==='natural'?cards.map(card=>cards.filter(other=>other.rank===card.rank)).find(group=>group.length>=2).slice(0,2):cards.slice(0,2);
   const A=(kind==='long'?initial.handOrder.slice(0,4):pair.map(card=>card.id)),B=kind==='long'?['spades-8','spades-13','spades-2','spades-4','spades-11']:cards.filter(card=>!A.includes(card.id)).slice(0,3).map(card=>card.id);
   row.initial={hand:initial.handOrder,A,B};
   const a=await choose(A);assert.equal(a.recall,null,'the first plan has nothing to take back');await shot('A');
   await tap('action/clear-hand');const b=await choose(B);row.steps={a,b};await shot('B');
   offered(b,'plan B');
   await tap('action/recall-draft');const back=await read();row.steps.back=back;await shot('A-again');
   assert.deepEqual(back.selected,A);assert.deepEqual(back.lifted,A);assert.deepEqual(back.table,A,'the landing cards are plan A');
   assert.ok(a.forecast);for(const field of ['forecast','range'])assert.deepEqual(back[field],a[field],'plan A reads exactly as before: '+field);
   // Beside the button the header may drop its secondary phrases, never the hand, its scoring count or the two factors.
   assert.deepEqual(back.fullTitle.split(' · ').slice(0,2),a.fullTitle.split(' · ').slice(0,2));
   const factors=view=>view.base.match(/[\d.,≈]+/g).slice(-2);if(kind==='natural'||kind==='long')assert.deepEqual(factors(back),factors(a));for(const view of [a,b,back])assert.ok(!view.texts.some(text=>text.text.includes('…')),'no draft reading is cut');
   offered(back,'plan A');assert.deepEqual(back.recall.box,b.recall.box,'both directions use one place');
   await tap('action/recall-draft');const forward=await read();assert.deepEqual(forward.selected,B);assert.deepEqual(forward.range,b.range);
   await tap('action/recall-draft');assert.deepEqual((await read()).selected,A);
   assert.deepEqual(await state(),initial,'switching plans spends nothing and changes neither order nor RNG');
   const oracle=applyCommand(initial,{runId:initial.runId,commandId:'recall/oracle',expectedSeq:initial.commandSeq,action:{type:'PlayHand',selectedIds:A}});assert.ok(oracle.ok);
   await tap('action/play');await page.waitForTimeout(200);const confirm=page.getByRole('button',{name:'继续出牌',exact:true});if(await confirm.count()){if(touch)await confirm.tap();else await confirm.click();}
   await page.waitForFunction(seq=>window.__harness.game.registry.get('runController').state.commandSeq>seq,initial.commandSeq);
   const after=await state(),trace=after.lastTrace;row.result={played:trace.sets.playedIds,score:trace.finalScore,range:a.range};
   assert.deepEqual(trace.sets.playedIds,A);assert.equal(trace.finalScore,oracle.state.lastTrace.finalScore,'the restored plan resolves as an untouched run would');assert.deepEqual(after.rng,oracle.state.rng);
   assert.ok(BigInt(trace.finalScore)>=BigInt(a.range.minimum)&&BigInt(trace.finalScore)<=BigInt(a.range.maximum),'the result stays inside the preview');
   assert.equal(after.stage.discardsLeft,initial.stage.discardsLeft);assert.equal(after.stage.handsLeft,initial.stage.handsLeft-1);
   if(after.phase==='await-input'){
    await page.waitForFunction(()=>{const s=window.__harness.game.scene.getScene('game');return s.ready&&!s.playing&&!s.presentation&&s.cardViews.every(view=>!view.dealing);});
    // B is still held and may be taken back after A leaves. Spending one of its cards must withdraw it.
    const left=after.handOrder.filter(id=>B.includes(id)),other=after.handOrder.find(id=>!B.includes(id));assert.ok(left.length>1);
    await choose(left);await tap('action/clear-hand');const next=await choose([other]);offered(next,'one other card');
    await tap('action/recall-draft');assert.deepEqual((await read()).selected,left);
    await tap('action/clear-hand');await tap('card/'+B[0]);await tap('action/discard');
    await page.waitForFunction(seq=>{const s=window.__harness.game.scene.getScene('game');return window.__harness.game.registry.get('runController').state.commandSeq>seq&&s.ready&&!s.playing&&s.cardViews.every(view=>!view.dealing);},after.commandSeq);
    const spent=await state();assert.ok(!spent.handOrder.includes(B[0]));
    const stale=await choose(spent.handOrder.slice(0,1));assert.ok(!stale.recall,'a plan with a spent card is never offered');row.steps.stale={recall:stale.recall};
   }
   assert.deepEqual(row.errors,[]);row.status='PASS';
  }catch(error){row.status='FAIL';row.error=error.message.split('\n').slice(0,12).join(' ')+' '+(error.stack.match(/recall-draft\.mjs:\d+/)?.[0]??'');await shot('failure').catch(()=>{});process.exitCode=1;}
  console.log(row.status,kind,size,row.error??'',JSON.stringify({A:row.steps.a?.forecast,B:row.steps.b?.forecast,recall:row.steps.b?.recall,back:row.steps.back?.forecast,score:row.result?.score,renderer:row.steps.a?.renderer}));
  await context.close();
 }
}finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser?.close();await server.close();}
