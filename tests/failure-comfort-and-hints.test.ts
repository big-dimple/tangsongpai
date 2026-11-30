import {describe,expect,it} from 'vitest';
import {applyCommand,assertRunInvariants,createRun,type Action,type R2RunState} from '../src/domain/run';
import {CHARACTER_IDS} from '../src/domain/characters';
import {r2CreateJoker} from '../src/domain/r2Run';
import {touyeSnapshotToken} from '../src/domain/r2TouyeWager';
import {makeCheckpoint,readCheckpoint} from '../src/application/checkpoint';
import {newRunIdentity} from '../src/game/RunLaunch';
import {
  closeLossInfo,
  failureGuidance,
  failureSituation,
  heroFailureComfort,
  lossStreakSuggestion,
  runHighlight,
  type FailureSituation,
} from '../src/game/FailureSummary';
import {
  activeShopHint,
  activeTableHint,
  findSuboptimalJokerOrder,
  hasMultiplicativeBuildSource,
  hasUnusedHeroSkill,
  usableTableConsumables,
} from '../src/game/RunHints';
import {
  createGentleHintsStore,
  createLossStreakStore,
  decodeGentleHintsPreferences,
  decodeLossStreakRecord,
  GENTLE_HINTS_KEY,
  LOSS_STREAK_KEY,
} from '../src/game/RunHintsPreferences';
import {cardDisplayName,cardDefinitionName} from '../src/game/tangsongCardNames';
import {failureRetryFixture} from '../harness/fixtures/failure-retry';

const FORBIDDEN_COPY=/一定能|保证过关|继承余额|你浪费了|大丑|阿默|骰爷|老幻|二响|阿燥|谢幕/;

const send=(s:R2RunState,action:Action)=>{
  const r=applyCommand(s,{runId:s.runId,commandId:`${s.runId}/cmd/${s.commandSeq}`,expectedSeq:s.commandSeq,action});
  if(!r.ok)throw Error(r.code);
  return r.state;
};

function makeRun(characterId:typeof CHARACTER_IDS[number]='erxiang',options?:{difficulty?:0|1|2|3;seed?:string;mode?:'standard'|'tutorial'}){
  const mode=options?.mode??'standard';
  const seed=options?.seed??`hints/${characterId}/${mode}`;
  return createRun({
    rulesVersion:'r2',
    seed,
    runId:`run/${seed}`,
    characterId,
    r2Identity:newRunIdentity(characterId,'group'),
    openingRoute:'group',
    modeConfig:{mode,difficulty:options?.difficulty??0,challengeId:null,programsEnabled:false},
  });
}

function enterStage(run:R2RunState):R2RunState {
  return send(send(run,{type:'LeaveShop'}),{type:'EnterStage'});
}

function memoryStorage(initial:Record<string,string>={}){
  const map=new Map<string,string>(Object.entries(initial));
  return {
    getItem:(k:string)=>map.get(k)??null,
    setItem:(k:string,v:string)=>{map.set(k,v);},
    raw:map,
  };
}

function throwingStorage(){
  return {
    getItem:()=>{throw new Error('storage-denied');},
    setItem:()=>{throw new Error('quota-exceeded');},
  };
}

describe('six-hero gentle failure comfort, highlights, and close-loss guidance',()=>{
  it('provides distinct, gentle, boundary-safe comfort copy for all 6 heroes across all 5 failure situations',()=>{
    const situations:FailureSituation[]=['close-loss','boss-setback','early-setback','late-setback','abandoned'];
    for(const id of CHARACTER_IDS){
      const lines=new Set<string>();
      for(const situation of situations){
        const comfort=heroFailureComfort(id,situation);
        expect(comfort.speaker.length).toBeGreaterThan(0);
        expect(comfort.line.length).toBeGreaterThanOrEqual(10);
        expect(comfort.line.length).toBeLessThanOrEqual(40);
        expect(comfort.speaker+comfort.line).not.toMatch(FORBIDDEN_COPY);
        lines.add(comfort.line);
      }
      expect(lines.size).toBe(situations.length);
    }
  });

  it('detects close-loss strictly within 20% of target (including BigInt scores) and never on abandoned runs',()=>{
    const {after}=failureRetryFixture('hands');
    const exact80=structuredClone(after);
    exact80.stage!.targetHeat='1000';exact80.stage!.heat='800';
    expect(closeLossInfo(exact80)).toMatchObject({remaining:'200',percent:80});
    expect(failureSituation(exact80)).toBe('close-loss');

    const below80=structuredClone(after);
    below80.stage!.targetHeat='1000';below80.stage!.heat='799';
    expect(closeLossInfo(below80)).toBeUndefined();
    expect(failureSituation(below80)).toBe('early-setback');

    const big=structuredClone(after);
    big.stage!.targetHeat='1000000000000000000000';
    big.stage!.heat='950000000000000000000';
    expect(closeLossInfo(big)).toMatchObject({remaining:'50000000000000000000',percent:95});

    const abandoned=failureRetryFixture('abandoned').after;
    abandoned.stage!.targetHeat='400';abandoned.stage!.heat='390';
    expect(closeLossInfo(abandoned)).toBeUndefined();
    expect(failureSituation(abandoned)).toBe('abandoned');
  });

  it('derives highlights strictly from committed run state and rejects stale lastTrace',()=>{
    const {after}=failureRetryFixture('hands');
    const near=structuredClone(after);
    near.stage!.targetHeat='400';near.stage!.heat='360';
    const hi=runHighlight(near);
    expect(hi).toContain('90%');
    expect(hi).toContain('40');

    const highMult=structuredClone(after);
    highMult.stage!.index=10;highMult.stageIndex=10;highMult.chapter=4;highMult.totalHeat='12500';
    highMult.stage!.heat='1800';highMult.stage!.targetHeat='4500';
    highMult.lastTrace={...highMult.lastTrace!,accumulator:{H:{n:'120',d:'1'},M:{n:'15',d:'1'}},finalScore:'1800'};
    highMult.stage!.previousHandScore='1800';highMult.outcome={reason:'hands-exhausted',stageIndex:10};
    const hi2=runHighlight(highMult)!;
    expect(hi2).toContain('第 4 章');
    expect(hi2).toContain('×15');

    // Stale trace must not be attributed
    const stale=structuredClone(highMult);
    stale.stage!.previousHandScore='9999';
    expect(runHighlight(stale)).not.toContain('×15');

    // Low Chapter-1 high-card (not close loss, not boss) does not emit an awkward highlight
    const tiny=structuredClone(after);
    tiny.stage!.heat='60';tiny.stage!.targetHeat='400';tiny.stage!.previousHandScore='20';
    tiny.lastTrace={...tiny.lastTrace!,handType:'high-card',finalScore:'20',accumulator:{H:{n:'20',d:'1'},M:{n:'1',d:'1'}}};
    expect(runHighlight(tiny)).toBeUndefined();

    // Chapter-1 Boss reach emits a concise boss-stage highlight
    const bossReach=structuredClone(tiny);
    bossReach.stage!.index=2;bossReach.stageIndex=2;bossReach.stage!.boss={definitionId:'B02',disabledSuit:null};
    expect(runHighlight(bossReach)).toContain('压轴');
  });
});

describe('targeted root-cause failure advice for tight balance and joker order',()=>{
  it('flags missing ×倍率 core in Chapter 4+ only when build lacks multiplicative sources',()=>{
    const {after}=failureRetryFixture('hands');
    const ch4=structuredClone(after);
    ch4.stage!.index=9;ch4.stageIndex=9;ch4.chapter=4;ch4.outcome={reason:'hands-exhausted',stageIndex:9};
    ch4.jokers=[r2CreateJoker('pengci','j/pengci',4,'none',ch4)];
    ch4.gold=12;
    const before=JSON.stringify(ch4);
    const facts=failureGuidance(ch4)!;
    expect(JSON.stringify(ch4)).toBe(before);
    expect(facts.advice.length).toBeGreaterThanOrEqual(2);
    expect(facts.advice.length).toBeLessThanOrEqual(3);
    expect(facts.advice.some(a=>a.title.includes('×倍率'))).toBe(true);
    expect(facts.advice.map(a=>a.body).join()).not.toMatch(FORBIDDEN_COPY);

    // Adding a ×倍率 joker (or polychrome edition, or d08 held mult) clears the missing-×倍率 advice
    const withMul=structuredClone(ch4);
    withMul.jokers=[r2CreateJoker('pengci','j/pengci',4,'none',withMul),r2CreateJoker('huimaqiang','j/hmq',6,'none',withMul)];
    expect(hasMultiplicativeBuildSource(withMul)).toBe(true);
    expect(failureGuidance(withMul)!.advice.some(a=>a.title.includes('×倍率'))).toBe(false);

    const withPoly=structuredClone(ch4);
    withPoly.jokers=[r2CreateJoker('pengci','j/pengci',4,'polychrome',withPoly)];
    expect(hasMultiplicativeBuildSource(withPoly)).toBe(true);

    const withHeldMul=structuredClone(ch4);
    withHeldMul.jokers=[r2CreateJoker('d08','j/d08',6,'none',withHeldMul)];
    expect(hasMultiplicativeBuildSource(withHeldMul)).toBe(true);

    // voice-paper (+1 mult) is additive, not multiplicative; 3x glass-paper IS multiplicative
    const withVoiceCards=structuredClone(ch4);
    for(const card of withVoiceCards.deckInstances.slice(0,4))card.enhancement='voice-paper';
    expect(hasMultiplicativeBuildSource(withVoiceCards)).toBe(false);
    const withGlassCards=structuredClone(ch4);
    for(const card of withGlassCards.deckInstances.slice(0,3))card.enhancement='glass-paper';
    expect(hasMultiplicativeBuildSource(withGlassCards)).toBe(true);

    // Chapter 3 does not trigger Chapter 4+ missing ×倍率 advice
    const ch3=structuredClone(ch4);
    ch3.stage!.index=8;ch3.stageIndex=8;ch3.chapter=3;ch3.outcome={reason:'hands-exhausted',stageIndex:8};
    expect(failureGuidance(ch3)!.advice.some(a=>a.title.includes('×倍率'))).toBe(false);
  });

  it('detects suboptimal +倍率 / ×倍率 joker order while respecting Boss B13 reversed order',()=>{
    const {after}=failureRetryFixture('hands');
    const badOrder=structuredClone(after);
    badOrder.jokers=[
      r2CreateJoker('huimaqiang','j/mul',6,'none',badOrder),
      r2CreateJoker('pengci','j/add',4,'none',badOrder),
    ];
    const order=findSuboptimalJokerOrder(badOrder);
    expect(order).toMatchObject({
      reversed:false,
      mulCardName:cardDisplayName('huimaqiang'),
      addCardName:cardDisplayName('pengci'),
      mulIndex:0,
      addIndex:1,
    });
    expect(failureGuidance(badOrder)!.advice.some(a=>a.title.includes('先加后乘'))).toBe(true);

    // Optimal order: +倍率 left of ×倍率
    const goodOrder=structuredClone(badOrder);
    goodOrder.jokers.reverse();
    expect(findSuboptimalJokerOrder(goodOrder)).toBeUndefined();

    // Under Boss B13 (reversed right-to-left): ×倍率 left & +倍率 right is OPTIMAL!
    const b13Good=structuredClone(badOrder);
    b13Good.boss={definitionId:'B13',disabledSuit:null};
    b13Good.stage!.boss={definitionId:'B13',disabledSuit:null};
    expect(findSuboptimalJokerOrder(b13Good)).toBeUndefined();

    // Under Boss B13: +倍率 left & ×倍率 right IS suboptimal (right executes first!)
    const b13Bad=structuredClone(goodOrder);
    b13Bad.boss={definitionId:'B13',disabledSuit:null};
    b13Bad.stage!.boss={definitionId:'B13',disabledSuit:null};
    const b13Order=findSuboptimalJokerOrder(b13Bad);
    expect(b13Order).toMatchObject({reversed:true,mulIndex:1,addIndex:0});
    expect(failureGuidance(b13Bad)!.advice.some(a=>a.title.includes('逆着来'))).toBe(true);

    // Editions count too: polychrome left of holographic is suboptimal outside B13
    const editionBad=structuredClone(after);
    editionBad.jokers=[
      r2CreateJoker('tiesuanpan','j/poly',4,'polychrome',editionBad),
      r2CreateJoker('c04','j/holo',4,'holographic',editionBad),
    ];
    expect(findSuboptimalJokerOrder(editionBad)).toMatchObject({reversed:false,mulIndex:0,addIndex:1});

    // Hybrid + hybrid (both have + and ×) is not falsely flagged
    const bothHybrid=structuredClone(after);
    bothHybrid.jokers=[
      r2CreateJoker('pengci','j/h1',4,'polychrome',bothHybrid),
      r2CreateJoker('jiedongfeng','j/h2',4,'polychrome',bothHybrid),
    ];
    expect(findSuboptimalJokerOrder(bothHybrid)).toBeUndefined();
  });

  it('flags tight gold/interest advice when gold < 5 from stage 2 onward, respecting Q03/Q06/Q10 challenge rules',()=>{
    const {after}=failureRetryFixture('hands');
    const lowGold=structuredClone(after);
    lowGold.stage!.index=4;lowGold.stageIndex=4;lowGold.chapter=2;lowGold.outcome={reason:'hands-exhausted',stageIndex:4};
    lowGold.gold=2;
    expect(failureGuidance(lowGold)!.advice.some(a=>a.title.includes('余钱生息'))).toBe(true);

    const healthyGold=structuredClone(lowGold);
    healthyGold.gold=10;
    expect(failureGuidance(healthyGold)!.advice.some(a=>a.title.includes('余钱生息'))).toBe(false);

    // Q03 (0 base interest cap) must NOT give 5-gold interest advice
    const q03=structuredClone(lowGold);
    q03.mode='challenge';q03.challengeId='Q03';q03.difficulty=0;
    expect(failureGuidance(q03)!.advice.some(a=>a.title.includes('余钱生息'))).toBe(false);

    // Q06 (reroll disabled) must NOT mention reroll pacing in gold advice
    const q06=structuredClone(lowGold);
    q06.mode='challenge';q06.challengeId='Q06';q06.difficulty=0;
    const q06Gold=failureGuidance(q06)!.advice.find(a=>a.title.includes('余钱生息'));
    expect(q06Gold).toBeDefined();
    expect(q06Gold!.title).not.toContain('换货');
    expect(q06Gold!.body).not.toContain('换货');

    // Q10 (enhancements disabled) in Ch4+ must NOT suggest 玻璃纸
    const q10=structuredClone(lowGold);
    q10.mode='challenge';q10.challengeId='Q10';q10.difficulty=0;q10.gold=12;
    q10.stage!.index=9;q10.stageIndex=9;q10.chapter=4;q10.outcome={reason:'hands-exhausted',stageIndex:9};
    q10.jokers=[r2CreateJoker('pengci','j/pengci',4,'none',q10)];
    const q10Mul=failureGuidance(q10)!.advice.find(a=>a.title.includes('×倍率'));
    expect(q10Mul).toBeDefined();
    expect(q10Mul!.body).not.toContain('玻璃纸');
    expect(q10Mul!.body).toContain('多彩版次');
  });
});

describe('local-only losing-streak tracker and gentle suggestion',()=>{
  it('tracks consecutive early natural losses idempotently, ignores abandoned/tutorial, and resets on win or Ch4 clear',()=>{
    const storage=memoryStorage();
    const store=createLossStreakStore(()=>storage);
    const {after}=failureRetryFixture('hands');

    // First natural early loss
    const run1=structuredClone(after);run1.runId='run/loss-1';
    expect(store.recordRunOutcome(run1)).toBe(1);
    // Reloading the exact same loss screen does not double-count
    expect(store.recordRunOutcome(run1)).toBe(1);

    // Same run losing again on a later early stage after rollback MUST NOT count as a second failed run!
    const run1Later=structuredClone(run1);
    run1Later.stage!.index=3;run1Later.stageIndex=3;run1Later.outcome={reason:'hands-exhausted',stageIndex:3};
    expect(store.recordRunOutcome(run1Later)).toBe(1);
    expect(store.count()).toBe(1);

    // Abandoned run is ignored
    const abandoned=failureRetryFixture('abandoned').after;abandoned.runId='run/abandoned-1';
    expect(store.recordRunOutcome(abandoned)).toBe(1);

    // Tutorial loss is ignored
    const tut=structuredClone(after);tut.runId='run/tut-1';tut.mode='tutorial';
    expect(store.recordRunOutcome(tut)).toBe(1);

    // Second distinct early natural loss -> triggers streak suggestion!
    const run2=structuredClone(after);run2.runId='run/loss-2';
    expect(store.recordRunOutcome(run2)).toBe(2);
    const d0Note=lossStreakSuggestion(run2,2);
    expect(d0Note).toBeDefined();
    expect(d0Note).toContain('2');
    expect(d0Note).not.toMatch(FORBIDDEN_COPY);

    const d2Run={...run2,difficulty:2 as const};
    const d2Note=lossStreakSuggestion(d2Run,2);
    expect(d2Note).toContain('D0');
    expect(d2Note).not.toMatch(FORBIDDEN_COPY);

    // Challenge mode streak suggestion must not contradict Q03/Q06 rules
    const challengeRun={...run2,mode:'challenge' as const,difficulty:0 as const};
    const challengeNote=lossStreakSuggestion(challengeRun,2);
    expect(challengeNote).toContain('D0');
    expect(challengeNote).not.toContain('5 金起息');
    expect(challengeNote).not.toMatch(FORBIDDEN_COPY);

    // Clearing Chapter 4 boss resets the streak
    const ch4BossClear=structuredClone(run2);
    ch4BossClear.runId='run/clear-ch4';ch4BossClear.phase='stage-cleared';ch4BossClear.stage!.index=11;ch4BossClear.stageIndex=12;
    expect(store.recordRunOutcome(ch4BossClear)).toBe(0);
    expect(store.count()).toBe(0);
  });

  it('tolerates corrupted JSON and throwing storage without breaking failure guidance',()=>{
    expect(decodeLossStreakRecord('{bad')).toEqual({earlyLosses:0});
    expect(decodeLossStreakRecord(JSON.stringify({earlyLosses:-5}))).toEqual({earlyLosses:0});
    expect(decodeGentleHintsPreferences('{bad')).toEqual({enabled:true,orderAcknowledged:false,dismissed:[]});

    const brokenStreak=createLossStreakStore(()=>throwingStorage());
    const {after}=failureRetryFixture('hands');
    expect(brokenStreak.recordRunOutcome(after)).toBe(1);
    expect(brokenStreak.count()).toBe(1);

    const brokenHints=createGentleHintsStore(()=>throwingStorage());
    expect(brokenHints.enabled()).toBe(true);
    brokenHints.setEnabled(false);
    expect(brokenHints.enabled()).toBe(false);
  });
});

describe('in-run subtle non-blocking hints (table & shop)',()=>{
  it('triggers final 1-2 hands cue for unused hero skill or usable table consumables, never when above target or >=3 hands',()=>{
    const storage=memoryStorage();
    const prefs=createGentleHintsStore(()=>storage);

    const run=enterStage(makeRun('erxiang',{seed:'final-hands-erxiang'}));
    const checkpointBefore=makeCheckpoint(run,[]);
    expect(readCheckpoint(checkpointBefore).ok).toBe(true);

    // 4 hands left -> no hint
    expect(activeTableHint(run,prefs)).toBeUndefined();

    // 2 hands left, below target, Liu E has 2 unused skill uses -> fires!
    const twoLeft=structuredClone(run);
    twoLeft.stage!.handsLeft=2;twoLeft.stage!.heat='100';
    const hint2=activeTableHint(twoLeft,prefs);
    expect(hint2?.kind).toBe('final-hands');
    expect(hint2?.title).toContain('尚余两手');
    expect(hint2?.body).toContain('刘娥');
    expect(hint2?.body).not.toMatch(FORBIDDEN_COPY);

    // Above target -> does not fire!
    const aboveTarget=structuredClone(twoLeft);
    aboveTarget.stage!.heat=aboveTarget.stage!.targetHeat;
    expect(activeTableHint(aboveTarget,prefs)).toBeUndefined();

    // Add a usable table consumable (T16 小红包) + mark Liu E skill fully used -> consumable-only cue!
    const toolOnly=structuredClone(twoLeft);
    toolOnly.stage!.handsLeft=1;
    toolOnly.stage!.erxiangHandoffUsed=true;toolOnly.stage!.erxiangHandoffUses=2;
    toolOnly.consumables=[{instanceId:'c/t16',definitionId:'T16'},{instanceId:'c/s03',definitionId:'S03'}];
    expect(usableTableConsumables(toolOnly)).toEqual([cardDefinitionName({id:'T16',name:'小红包'})]);
    const toolHint=activeTableHint(toolOnly,prefs);
    expect(toolHint?.kind).toBe('final-hands');
    expect(toolHint?.title).toContain('仅余末手');
    expect(toolHint?.body).toContain('道具箱');

    // T17 (再想想) is NOT usable when discardsLeft === initialDiscards
    const fullDiscard=structuredClone(toolOnly);
    fullDiscard.consumables=[{instanceId:'c/t17',definitionId:'T17'}];
    expect(usableTableConsumables(fullDiscard)).toEqual([]);
    expect(activeTableHint(fullDiscard,prefs)).toBeUndefined();

    // T17 becomes usable once a discard has been spent
    const spentDiscard=structuredClone(fullDiscard);
    spentDiscard.stage!.discardsLeft=spentDiscard.stage!.initialDiscards-1;
    expect(usableTableConsumables(spentDiscard)).toHaveLength(1);
    expect(activeTableHint(spentDiscard,prefs)?.kind).toBe('final-hands');

    // Dismissing silences it for this stage; disabling silences all hints
    prefs.dismiss(toolHint!.scopeKey);
    expect(activeTableHint(toolOnly,prefs)).toBeUndefined();
    expect(makeCheckpoint(run,[])).toEqual(checkpointBefore);
  });

  it('checks hero-specific usability accurately (azao charge, xiemu gold, amo king/discard, B08 silence, touye locked wager)',()=>{
    const azao=enterStage(makeRun('azao',{seed:'skill-azao'}));
    azao.stage!.handsLeft=1;
    expect(hasUnusedHeroSkill(azao)).toBeUndefined(); // 0 charge
    azao.stage!.azaoCharge={charge:2,previousQualifiedType:'two-pair'};
    expect(hasUnusedHeroSkill(azao)?.heroName).toBe('文成公主');

    const xiemu=enterStage(makeRun('xiemu',{seed:'skill-xiemu'}));
    xiemu.stage!.handsLeft=1;xiemu.gold=3;
    expect(hasUnusedHeroSkill(xiemu)).toBeUndefined(); // below 4-gold min tier
    xiemu.gold=4;
    expect(hasUnusedHeroSkill(xiemu)?.heroName).toBe('花蕊夫人');

    const amo=enterStage(makeRun('amo',{seed:'skill-amo'}));
    amo.stage!.handsLeft=1;amo.stage!.discardsLeft=0;
    // Replace all Kings in hand with 2s -> impossible to exile K without discards
    const nonKings=amo.deckInstances.filter(c=>c.rank!==13).slice(0,8).map(c=>c.id);
    amo.handOrder=nonKings;
    expect(hasUnusedHeroSkill(amo)).toBeUndefined();
    // Put a King into hand -> now usable!
    const kingId=amo.deckInstances.find(c=>c.rank===13)!.id;
    amo.handOrder=[kingId,...nonKings.slice(1)];
    expect(hasUnusedHeroSkill(amo)?.heroName).toBe('苏轼');

    // B08 静场 disables scoring hero skill
    amo.stage!.boss={definitionId:'B08',disabledSuit:null};
    expect(hasUnusedHeroSkill(amo)).toBeUndefined();

    // Locked Qin Qiong wager (committed through real DiscardHand) blocks consumables & joker order hints
    let touye=enterStage(makeRun('touye',{seed:'skill-touye'}));
    const handCards=touye.handOrder.map(id=>touye.deckInstances.find(card=>card.id===id)!);
    const token=touyeSnapshotToken(handCards,{fourStraight:false,fourFlush:false},touye.stage!.index,touye.stage!.playIndex+1,touye.commandSeq);
    touye=send(touye,{type:'DiscardHand',selectedIds:[touye.handOrder[0]],touyeBet:{target:'two-pair',snapshotToken:token}});
    assertRunInvariants(touye);
    touye.stage!.handsLeft=1;
    touye.consumables=[{instanceId:'c/t16',definitionId:'T16'}];
    touye.jokers=[
      r2CreateJoker('huimaqiang','j/mul',6,'none',touye),
      r2CreateJoker('pengci','j/add',4,'none',touye),
    ];
    const prefs=createGentleHintsStore(()=>memoryStorage());
    expect(hasUnusedHeroSkill(touye)).toBeUndefined();
    expect(usableTableConsumables(touye)).toEqual([]);
    expect(activeTableHint(touye,prefs)).toBeUndefined();

    // After Qin Qiong's wager is resolved ('played') on a real PlayHand, skill MUST stay marked used even with discards remaining!
    let touyePlayed=enterStage(makeRun('touye',{seed:'skill-touye-played'}));
    const tHand=touyePlayed.handOrder.map(id=>touyePlayed.deckInstances.find(card=>card.id===id)!);
    const tToken=touyeSnapshotToken(tHand,{fourStraight:false,fourFlush:false},touyePlayed.stage!.index,touyePlayed.stage!.playIndex+1,touyePlayed.commandSeq);
    touyePlayed=send(touyePlayed,{type:'DiscardHand',selectedIds:[touyePlayed.handOrder[0]],touyeBet:{target:'two-pair',snapshotToken:tToken}});
    touyePlayed=send(touyePlayed,{type:'PlayHand',selectedIds:[touyePlayed.handOrder[0]]});
    assertRunInvariants(touyePlayed);
    expect(touyePlayed.stage!.touyeWager?.resolution).toBe('played');
    expect(touyePlayed.stage!.wagerUsed).toBe(false);
    expect(touyePlayed.stage!.discardsLeft).toBeGreaterThan(0);
    touyePlayed.stage!.handsLeft=1;touyePlayed.stage!.heat='10';
    expect(hasUnusedHeroSkill(touyePlayed)).toBeUndefined();

    // Wencheng (azao): uses charge-accurate copy (NOT '本场尚有余次') and suppresses when discards=0 and hand cannot form two-pair+
    const azaoCopy=structuredClone(azao);
    azaoCopy.stage!.handsLeft=1;azaoCopy.stage!.heat='10';
    const azaoHint=activeTableHint(azaoCopy,prefs);
    expect(azaoHint?.body).toContain('已蓄 2 层');
    expect(azaoHint?.body).not.toContain('尚有余次');
    const azaoDeadHand=structuredClone(azaoCopy);
    azaoDeadHand.stage!.discardsLeft=0;
    azaoDeadHand.handOrder=['spades-2','hearts-4','clubs-7','diamonds-9','spades-11']; // high-card only, cannot form two-pair+
    expect(hasUnusedHeroSkill(azaoDeadHand)).toBeUndefined();
    azaoDeadHand.handOrder=['spades-2','hearts-2','clubs-7','diamonds-7','spades-11']; // has two-pair
    expect(hasUnusedHeroSkill(azaoDeadHand)?.charge).toBe(2);

    // Xin Qiji (laohuan): non-matching laohuanFindBatch with discards=0 MUST NOT trigger false skill cue; same-rank active batch DOES!
    const laohuan=enterStage(makeRun('laohuan',{seed:'skill-laohuan'}));
    laohuan.stage!.handsLeft=1;laohuan.stage!.discardsLeft=0;
    laohuan.handOrder=['spades-2','hearts-9','clubs-5','diamonds-11','spades-13'];
    laohuan.stage!.laohuanFindBatch=['spades-2','hearts-9']; // 2 cards, DIFFERENT ranks
    expect(hasUnusedHeroSkill(laohuan)).toBeUndefined();
    laohuan.handOrder=['spades-7','hearts-7','clubs-5','diamonds-11','spades-13'];
    laohuan.stage!.laohuanFindBatch=['spades-7','hearts-7']; // 2 cards, SAME rank
    expect(hasUnusedHeroSkill(laohuan)?.skillName).toBe('寻得');
    // If disabled by B03/B04, same-rank batch is NOT active
    laohuan.stage!.disabledIds=['spades-7'];
    expect(hasUnusedHeroSkill(laohuan)).toBeUndefined();
    // With discards left but drawPile < 2, cannot build a 2-card batch
    laohuan.stage!.disabledIds=[];laohuan.stage!.laohuanFindBatch=[];laohuan.stage!.discardsLeft=1;laohuan.drawPile=['clubs-3'];
    expect(hasUnusedHeroSkill(laohuan)).toBeUndefined();

    // T07 copy-card respects Q10 enhancementsAllowed via r2CardSpecialsAllowed
    const q10Table=enterStage(createRun({
      rulesVersion:'r2',seed:'challenge/q10/0',runId:'run/q10-t07',characterId:'erxiang',
      r2Identity:newRunIdentity('erxiang','group'),openingRoute:'group',
      modeConfig:{mode:'challenge',difficulty:0,challengeId:'Q10',programsEnabled:false},
    }));
    q10Table.consumables=[{instanceId:'c/t07',definitionId:'T07'}];
    // Mark every card in hand as enhanced -> r2CardSpecialsAllowed rejects all of them under Q10
    for(const id of q10Table.handOrder){q10Table.deckInstances.find(c=>c.id===id)!.enhancement='heat-paper';}
    expect(usableTableConsumables(q10Table)).toEqual([]);
  });

  it('shows one-time joker-order hint in shop/table, respects B13, and stays silent once acknowledged or disabled',()=>{
    const storage=memoryStorage();
    const prefs=createGentleHintsStore(()=>storage);
    const shopRun=makeRun('erxiang',{seed:'order-shop'});
    shopRun.jokers=[
      r2CreateJoker('huimaqiang','j/mul',6,'none',shopRun),
      r2CreateJoker('pengci','j/add',4,'none',shopRun),
    ];
    const hint=activeShopHint(shopRun,prefs);
    expect(hint?.kind).toBe('joker-order');
    expect(hint?.acknowledgeOrder).toBe(true);
    expect(hint?.body).toContain(cardDisplayName('pengci'));
    expect(hint?.body).toContain(cardDisplayName('huimaqiang'));

    // Dismissing with acknowledgeOrder stops it across other runs too
    prefs.dismiss(hint!.scopeKey,{acknowledgeOrder:hint!.acknowledgeOrder});
    expect(activeShopHint(shopRun,prefs)).toBeUndefined();
    const anotherRun=makeRun('amo',{seed:'order-shop-2'});
    anotherRun.jokers=[
      r2CreateJoker('huimaqiang','j/mul2',6,'none',anotherRun),
      r2CreateJoker('pengci','j/add2',4,'none',anotherRun),
    ];
    expect(activeShopHint(anotherRun,prefs)).toBeUndefined();

    // Re-enabling hints from menu (off -> on) resets the one-time order acknowledgment cleanly
    prefs.setEnabled(false);
    expect(storage.raw.get(GENTLE_HINTS_KEY)).toContain('"enabled":false');
    prefs.setEnabled(true);
    expect(activeShopHint(anotherRun,prefs)?.kind).toBe('joker-order');

    // Boss B13 preparation shop: ×倍率 left & +倍率 right is optimal -> no hint!
    const b13Shop=makeRun('erxiang',{seed:'order-b13-shop'});
    b13Shop.stageIndex=2;b13Shop.shop!.visitIndex=2;b13Shop.boss={definitionId:'B13',disabledSuit:null};
    b13Shop.jokers=[
      r2CreateJoker('huimaqiang','j/mul',6,'none',b13Shop),
      r2CreateJoker('pengci','j/add',4,'none',b13Shop),
    ];
    expect(activeShopHint(b13Shop,prefs)).toBeUndefined();
    // Flipping to +倍率 left & ×倍率 right in B13 prep shop triggers B13 reversed hint!
    b13Shop.jokers.reverse();
    expect(activeShopHint(b13Shop,prefs)?.title).toContain('逆着来');
  });

  it('shows Chapter 4 progression notice only when entering Chapter 4 preparation shop and suppresses tutorial mode',()=>{
    const storage=memoryStorage();
    const prefs=createGentleHintsStore(()=>storage);

    // Advance a real run through Chapters 1-3 via domain commands to reach Chapter 4 shop cleanly.
    let ch4Shop=makeRun('erxiang',{seed:'ch4-shop'});
    ch4Shop.handLevels={'high-card':25,pair:25,'two-pair':25,'three-kind':25,straight:25,flush:25,'full-house':25};
    while(ch4Shop.stageIndex<9){
      if(ch4Shop.stageIndex%3!==2){
        ch4Shop=send(send(send(ch4Shop,{type:'LeaveShop'}),{type:'SkipStage'}),{type:'OpenShop'});
      }else {
        ch4Shop=send(send(ch4Shop,{type:'LeaveShop'}),{type:'EnterStage'});
        while(ch4Shop.phase==='await-input')ch4Shop=send(ch4Shop,{type:'PlayHand',selectedIds:ch4Shop.handOrder.slice(0,5)});
        ch4Shop=send(ch4Shop,{type:'OpenShop'});
      }
    }
    expect(ch4Shop.stageIndex).toBe(9);
    expect(ch4Shop.chapter).toBe(4);
    expect(ch4Shop.phase).toBe('shop');
    assertRunInvariants(ch4Shop);
    expect(readCheckpoint(makeCheckpoint(ch4Shop,[])).ok).toBe(true);

    const notice=activeShopHint(ch4Shop,prefs);
    expect(notice?.kind).toBe('chapter4-shop');
    expect(notice?.title).toContain('第四章');
    expect(notice?.body).toContain('×倍率');
    expect(notice?.body).not.toMatch(FORBIDDEN_COPY);

    // With a ×倍率 joker already owned, copy acknowledges it calmly
    const withMul=structuredClone(ch4Shop);
    withMul.jokers=[r2CreateJoker('e08','j/e08',7,'none',withMul)];
    const noticeWithMul=activeShopHint(withMul,prefs);
    expect(noticeWithMul?.kind).toBe('chapter4-shop');
    expect(noticeWithMul?.body).toContain('倍率倍增');

    // Not triggered at stageIndex 6 (Ch3) or 10 (Ch4 stage 2) or endless
    const ch3=structuredClone(ch4Shop);ch3.stageIndex=6;ch3.chapter=3;ch3.shop!.visitIndex=6;
    expect(activeShopHint(ch3,prefs)).toBeUndefined();
    const ch4Mid=structuredClone(ch4Shop);ch4Mid.stageIndex=10;ch4Mid.shop!.visitIndex=10;
    expect(activeShopHint(ch4Mid,prefs)).toBeUndefined();
    const endless=structuredClone(ch4Shop);endless.tourMode='endless';
    expect(activeShopHint(endless,prefs)).toBeUndefined();

    // Tutorial mode is always silent
    const tut=makeRun('erxiang',{seed:'r2/tutorial/core-v1',mode:'tutorial'});
    tut.jokers=[
      r2CreateJoker('huimaqiang','j/mul',6,'none',tut),
      r2CreateJoker('pengci','j/add',4,'none',tut),
    ];
    expect(activeShopHint(tut,prefs)).toBeUndefined();

    // Q03 (0 interest cap) Chapter 4 shop notice avoids mentioning interest
    const q03Ch4=structuredClone(ch4Shop);
    q03Ch4.mode='challenge';q03Ch4.challengeId='Q03';q03Ch4.difficulty=0;
    const q03Notice=activeShopHint(q03Ch4,prefs);
    expect(q03Notice?.kind).toBe('chapter4-shop');
    expect(q03Notice?.body).not.toContain('生息');

    // Dismissing Ch4 shop notice persists per run
    prefs.dismiss(notice!.scopeKey);
    expect(activeShopHint(ch4Shop,prefs)).toBeUndefined();
    expect(storage.raw.get(LOSS_STREAK_KEY)).toBeUndefined();
  });
});
