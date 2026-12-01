import bgmManifest from '../../public/assets/audio/bgm/manifest.json';
import scoreSources from '../../public/assets/audio/score-impact/sources.json';
import {DEFAULT_AUDIO} from './preferences';
import {FOLEY,FOLEY_SAMPLES,type FoleyKind,type Layer} from './foley';
import {sampleBody,type SampleBody} from './sampleBody';
import {musicSourcePath} from './MusicSourceFormats';
import {performanceAudioFacts,type PerformanceAudioCue} from './PerformanceAudio';
import {HIGH_MULTIPLIER_FIRE_SAMPLE} from './HighMultiplierFire';
import {connectStageRoom,STAGE_ROOM,type StageRoom} from './stageRoom';
import {awardForScore,chainRate,scoreStrikeRate,scoreStrikeStep,scoreStrikeOrdinal,scoreReboundInterval,scoreArrivalKind,MAX_RECORDED_RATE,EFFECT_VOICE_BUDGET,SCORE_VOICE_BUDGET,SCORE_GAIN_BUDGET,ACCENT_TAIL_FLOOR} from './mixPolicy';

export type AudioBus = 'master' | 'music' | 'sfx' | 'ui';
export type AudioScene = 'menu' | 'shop' | 'table' | 'boss' | 'success' | 'failure';
export type FailureCue = { runId: string; commandSeq: number };
type VoiceBus = Exclude<AudioBus, 'master'>;
type MusicTrack = { title: string; runtimePath: string;fallbackRuntimePath?:string;sha256?:string;fallbackSha256?:string };
type MusicSlot = { element: HTMLAudioElement; node?: MediaElementAudioSourceNode; gain?: GainNode;
  track?: MusicTrack; path?:string;resumeAt?:{path:string;track:string;position:number};warming?:boolean; cancelAttempt?: () => void };
type Voice = { source: AudioScheduledSourceNode; secondarySources?:AudioScheduledSourceNode[]; gain: GainNode; filter?: BiquadFilterNode; bus: VoiceBus; scoreAccent?: boolean; highMultiplierFire?:boolean; roll?: ScoreRollKind; semantic?: FoleyKind; startsAt?:number; endsAt?:number; priority?:number; peak?:number; nominalGain?:number; cleanup?:()=>void };
export type ScoreSourceCue = 'card' | 'held' | 'character' | 'joker' | 'boss' | 'retrigger';
export type ScoreRollKind = 'heat' | 'mult' | 'total';
export interface ScoreImpactTiming { durationMs?:number; signal?:AbortSignal; paired?:boolean; pulse?:number; accentWeight?:number }
export interface HighMultiplierFireOptions {signal:AbortSignal; speed:1|2|4; reducedMotion:boolean; replay:boolean}
export interface HighMultiplierFireHandle {stop():void; fadeOut(durationMs:number):void}

export interface BGMTrackMeta {
  id: string;
  file: string;
  title: string;
  composer: string;
  style: string;
  scenes: string[];
  license: string;
  durationSeconds: number;
  runtimePath: string;
  bytes: number;
  sha256: string;
  fallbackRuntimePath?:string;
  fallbackBytes?:number;
  fallbackSha256?:string;
}

// Only a verified recording may populate this manifest. No synthesized BGM fallback.
const RECORDING_PATH = 'assets/audio/bgm/user-20261018/tianhu-begin.mp3';
export const TRANSITION_MUSIC = 'tianhu-begin';
const bounded = (value: number, max: number): number => Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
const SOURCE_GAIN: Record<VoiceBus, number> = { music: 1, sfx: 8, ui: 7.2 };
const MUSIC_HEADROOM=.18; // Internal mix, not a preference/slider migration.
const SAMPLE_CONCURRENCY = 3;
const SAMPLE_TIMEOUT_MS = 5000; // Fetch, response body and decode share one deadline.
const SAMPLE_MAX_ATTEMPTS = 3; // Session budget; repeated gestures cannot restart it.
const MUSIC_START_TIMEOUT_MS = 8000;
const MUSIC_CROSSFADE_SECONDS = .25;
const MUSIC_REPEAT_GAP_MS=3000;
// One decoded recording per family used by the first menu and tutorial actions.
// Sibling variants and later scoring/shop effects are warmed by the same workers.
export const OPENING_SOUND_NAMES = ['card-slide-1','chip-lay-1','impactWood_light_000',
  'impactBell_heavy_003','cloth2','card-place-1','card-fan-1','impactWood_heavy_000',
  'card-shove-1','chips-stack-1'] as const;
const OPENING_SOUND_TIMEOUT_MS=2500;
/** The opening motif starts after both the confirm and the curtain attacks, inside the unrolling scroll. */
export const OPENING_MOTIF_OFFSET=.12;
const SCORE_SAMPLES=[HIGH_MULTIPLIER_FIRE_SAMPLE,...FOLEY_SAMPLES,
  {name:'cloth2',runtimePath:'assets/audio/score-impact/cloth2.ogg',sha256:scoreSources['cloth2.ogg'].sha256}];
export type OpeningSoundProgress={loaded:number;total:number;status:'loading'|'ready'|'degraded'|'skipped'};
const versionedAsset=(path:string,hash?:string)=>`${import.meta.env.BASE_URL}${path}${hash?`?v=${hash.slice(0,12)}`:''}`;

/** One application context. The app owns gesture/visibility listeners and persistence. */
export class AudioEngine {
  static readonly shared = new AudioEngine();
  private context?: AudioContext;
  private gains?: Record<AudioBus, GainNode>;
  private scoreSamples=new Map<string,AudioBuffer>();
  private readonly highMultiplierFireWaiters=new Set<()=>void>();
  private pendingHighMultiplierFire?:()=>void;
  private sampleBodies=new Map<string,SampleBody>();
  private scoreSampleTask?:Promise<void>;
  private reconnectSampleTask?:Promise<void>;
  private readonly sampleListeners=new Set<()=>void>();
  private readonly sampleAttempts = new Map<string, number>();
  private readonly scoreCues=new WeakMap<object,Set<string>>();
  private scoreRebounds=new WeakMap<object,Map<string,{rate:number;weight:number;pulse:number;voices:Voice[];signal?:AbortSignal}>>();
  private performanceEpoch=0;
  private readonly performanceScopes=new WeakMap<object,{runId:string;generation:number;signal:AbortSignal;epoch:number;events:Map<string,{targets:string;phases:Set<string>}>}>();
  private voices = new Set<Voice>();
  private readonly cueTimes = new Map<FoleyKind,number>();
  private readonly variants = new Map<FoleyKind,number>();
  private volumes: Record<AudioBus, number> = { master: 1, music: DEFAULT_AUDIO.music, sfx: DEFAULT_AUDIO.sfx, ui: DEFAULT_AUDIO.sfx };
  private masterMuted = false;
  private musicIsMuted = false;
  private suspended = false;
  private unlocked = false;
  private openingRequested = false;
  private openingAttempted = false;
  private musicGestureRequired = false;
  private readonly musicStateListeners = new Set<()=>void>();
  private unlockTask?: Promise<void>;
  private enableGeneration=0;
  private scene: AudioScene = 'menu';
  private lastBattleScene:'table'|'boss'='table';
  private currentTrack?: MusicTrack;
  private sceneTrackIndices = new Map<AudioScene, number>();
  // Two streaming slots at most: keep the old performance until the new one can play.
  private readonly musicSlots: MusicSlot[] = [];
  private activeMusic?: MusicSlot;
  private pendingMusic?: MusicSlot;
  private musicFadeTimer?: ReturnType<typeof setTimeout>;
  private musicRest?:{slot:MusicSlot;track:MusicTrack;generation:number;timer:ReturnType<typeof setTimeout>};
  private musicGeneration = 0;
  private musicWarmHint?:MusicTrack;
  private readonly musicWarmFailures=new Set<string>();
  private readonly musicFormatFailures=new Set<string>();
  private readonly musicFailures = new Set<string>();
  private musicRetryNeeded = false;
  private get musicElement(): HTMLAudioElement | undefined { return (this.pendingMusic ?? this.activeMusic)?.element; }
  private duckUntil = 0;
  private duckFloor=.35;
  private readonly failureCues = new WeakSet<FailureCue>();
  private room?:StageRoom;
  private roomQuiet=false;
  private openingMotifPlayed=false;
  private prologueIsolated=false;
  private readonly voiceSilenceListeners = new Set<() => void>();

  /** Subscribe to audio-silence transitions (mute, background suspend, prologue isolation). */
  onVoiceSilence(listener: () => void): () => void {
    this.voiceSilenceListeners.add(listener);
    return () => this.voiceSilenceListeners.delete(listener);
  }

  private notifyVoiceSilence(): void {
    for (const listener of this.voiceSilenceListeners) {
      try {
        listener();
      } catch {
        /* Listener cleanup must never disrupt audio state. */
      }
    }
  }

  /** Provide the live WebAudio context, SFX bus, and scaled gain for hero voice playback. */
  getVoiceOutput(): { context: AudioContext; bus: GainNode; volume: number } | null {
    if (this.masterMuted || this.suspended || this.hidden() || this.prologueIsolated || this.volumes.master <= 0 || this.volumes.sfx <= 0) {
      return null;
    }
    const context = this.ensureContext();
    if (!context || !this.gains || context.state === 'closed') return null;
    return {
      context,
      bus: this.gains.sfx,
      volume: bounded(this.volumes.master * this.volumes.sfx, 1),
    };
  }

  /** Duck background music cleanly while a hero voice line plays. */
  duckForVoice(durationSec: number): void {
    this.duckMusic(Math.min(1.5, Math.max(0.4, Number.isFinite(durationSec) ? durationSec : 0.8)), 0.52);
  }

  /** Temporarily isolate game BGM during the opening story prologue without changing saved preferences. */
  setPrologueIsolated(isolated:boolean):void {
    if(this.prologueIsolated===isolated)return;
    this.prologueIsolated=isolated;
    if(isolated){
      this.stopScoreFire();
      this.stopMusic();
      this.stopVoices();
      this.notifyVoiceSilence();
      this.duckUntil=0;
      this.applyVolume('music');
    }else if(!this.suspended&&!this.hidden()&&(this.unlocked||this.openingRequested)&&!this.musicGestureRequired){
      void this.enableAudio();
    }
  }

  /** Effective gain [0..1] for the prologue soundstage, honoring saved mute and volume sliders. */
  getPrologueGain():number {
    if(this.masterMuted||this.volumes.master<=0)return 0;
    const music=this.musicIsMuted?0:this.volumes.music;
    return bounded(this.volumes.master*Math.max(music,this.volumes.sfx),1);
  }

  /** Retry a failed/interrupted unlock on a later gesture without resuming every ordinary click. */
  get needsGestureUnlock(): boolean {
    return !this.unlocked || !this.context || this.context.state !== 'running' || this.musicGestureRequired || this.musicRetryNeeded && this.canPlay('music');
  }

  get musicNeedsGesture():boolean {return this.openingRequested&&!this.masterMuted&&!this.musicIsMuted&&this.volumes.master>0&&this.volumes.music>0&&!this.suspended&&!this.hidden()&&(this.musicGestureRequired||this.context?.state!=='running');}
  onMusicStateChange(listener:()=>void):()=>void {this.musicStateListeners.add(listener);listener();return ()=>this.musicStateListeners.delete(listener);}
  private musicStateChanged():void {for(const listener of this.musicStateListeners)listener();}
  /** One best-effort attempt after saved preferences, independent of the resource gate. */
  startOpeningMusic():void {
    if(this.openingAttempted)return;this.openingAttempted=true;
    if(this.masterMuted||this.musicIsMuted||this.volumes.master<=0||this.volumes.music<=0)return;
    this.openingRequested=true;
    // This task must not occupy the gesture task: resume() can remain pending until a click.
    void this.enableAudio();
  }

  get muted(): boolean { return this.masterMuted; }
  set muted(value: boolean) {
    this.masterMuted = value;
    this.applyVolume('master');
    if (value) { this.stopScoreFire(); this.stopMusic(); this.stopVoices(); this.notifyVoiceSilence(); this.duckUntil = 0; this.applyVolume('music'); }
    else if (this.unlocked) void this.unlock();
    this.syncRoom();
    this.musicStateChanged();
  }
  get musicAvailable(): boolean { return true; }
  get musicTitle(): string { return this.currentTrack?.title ?? TRANSITION_MUSIC; }
  get musicMuted(): boolean { return this.musicIsMuted; }
  set musicMuted(value: boolean) {
    this.musicIsMuted = value;
    if (value) this.duckUntil = 0;
    this.applyVolume('music');
    if (value) this.stopMusic();
    else if (this.unlocked) void this.unlock();
    this.musicStateChanged();
  }
  setVolume(bus: AudioBus, value: number): void {
    // The removed UI slider remains a compatible alias of the effects route.
    if (bus === 'ui') bus = 'sfx';
    this.volumes[bus] = bounded(value, 1);
    if (bus === 'sfx') { this.volumes.ui = this.volumes.sfx; this.applyVolume('ui'); }
    this.applyVolume(bus);
    if (this.volumes[bus] === 0) {
      if (bus === 'music' || bus === 'master') this.stopMusic();
      if (bus === 'sfx' || bus === 'master') {
        this.stopScoreFire(); this.stopVoices('sfx'); this.stopVoices('ui'); this.notifyVoiceSilence();
      }
    } else if (bus === 'music' || bus === 'master') {
      if (this.unlocked) void this.unlock();
    } else if(bus==='sfx'&&this.unlocked&&!this.masterMuted&&!this.suspended&&!this.hidden()) {
      if(this.context&&this.context.state!=='closed')void this.loadScoreSamples();else void this.unlock();
    }
    this.syncRoom();
    this.musicStateChanged();
  }
  getVolume(bus: AudioBus): number { return this.volumes[bus]; }

  /** Gesture/foreground resume attempts share one task; repeated calls are safe. */
  unlock(): Promise<void> {
    // Remember a real gesture even when initially muted; unmuting can then create
    // or resume the context when the player later unmutes.
    this.unlocked = true;
    // A muted first click can itself unmute in the same event. Do not retain an
    // already-resolved no-op task that would swallow that synchronous second call.
    if (this.masterMuted || this.suspended || this.hidden() || this.volumes.master<=0 ||
      (this.volumes.sfx<=0&&(this.musicIsMuted||this.volumes.music<=0))) return Promise.resolve();
    if (this.unlockTask&&this.context?.state==='running'&&!this.musicGestureRequired) return this.unlockTask;
    if(this.musicGestureRequired||this.context?.state!=='running'){this.musicGestureRequired=false;this.cancelMusicTransition();}
    // A denial/network fault is scoped to this request, never to the application.
    // One later gesture/foreground retry gets a fresh finite playlist budget.
    if (this.musicRetryNeeded) { this.musicFailures.clear(); this.musicRetryNeeded = false; }
    const pending = this.enableAudio();
    this.unlockTask = pending;
    void pending.then(() => { if (this.unlockTask === pending) this.unlockTask = undefined; });
    return pending;
  }

  setScene(scene: AudioScene): void {
    scene=this.musicScene(scene);
    if(scene==='table'||scene==='boss')this.lastBattleScene=scene;
    if (scene === this.scene) return;
    this.performanceEpoch++;
    this.scene = scene;
    this.musicWarmFailures.clear();
    if(scene==='menu')this.clearMusicWarmup(this.getTrackForScene(scene).runtimePath);
    this.musicFailures.clear(); this.musicRetryNeeded = false;
    this.stopScoreFire();
    this.stopVoices('sfx');
    this.duckUntil = 0;
    this.applyVolume('music');
    // Matching scene tracks continue; different tracks use the bounded music handoff.
    this.startMusic();
  }

  /** Called by one app-level visibility listener, never by individual scene listeners. */
  setSuspended(value: boolean): void {
    this.suspended = value;
    this.syncRoom();
    if (!value) { if ((this.unlocked||this.openingRequested)&&!this.musicGestureRequired)void this.enableAudio();this.musicStateChanged();return; }
    this.stopScoreFire();
    this.stopMusic();
    this.stopVoices();
    this.notifyVoiceSilence();
    this.duckUntil = 0;
    this.applyVolume('music');
    try {
      void this.context?.suspend().then(() => {
        // A quick foreground transition can arrive while suspend() is still pending.
        if (!this.suspended && !this.hidden() && (this.unlocked||this.openingRequested)&&!this.musicGestureRequired) void this.enableAudio();
      }).catch(() => {});
    } catch { /* Audio lifecycle must never interfere with gameplay. */ }
    this.musicStateChanged();
  }

  private hidden(): boolean { return typeof document !== 'undefined' && document.hidden; }
  /** A muted, silenced or backgrounded mix leaves no ring behind; the room reopens after any old tail has died. */
  private syncRoom():void {
    const context=this.context,quiet=this.masterMuted||this.suspended||this.volumes.master<=0||this.volumes.sfx<=0;
    if(!context||!this.room||quiet===this.roomQuiet)return;
    this.roomQuiet=quiet;
    if(quiet)this.room.close(context.currentTime);else this.room.open(context.currentTime,STAGE_ROOM.reopenAfter);
  }
  /** Constructing/decoding is separate from resuming: only a gesture unlocks sound. */
  private ensureContext():AudioContext|undefined {
    if(typeof window==='undefined')return;
      if (!this.context || !this.gains) {
        const audioWindow = window as typeof window & { webkitAudioContext?: typeof AudioContext };
        const Context = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
        if (!Context) return;
        const context = this.context ?? new Context();
        this.context = context;
        context.addEventListener?.('statechange',()=>this.musicStateChanged());
        const gains = {
          master: context.createGain(), music: context.createGain(),
          sfx: context.createGain(), ui: context.createGain(),
        };
        const compressor = context.createDynamicsCompressor();
        compressor.threshold.value = -11;
        compressor.knee.value = 12;
        compressor.ratio.value = 5;
        compressor.attack.value = .002;
        compressor.release.value = .12;
        // A tiny final soft ceiling bounds fast-forwarded stacks below full scale.
        const ceiling = context.createWaveShaper(), curve = new Float32Array(1025);
        for (let i = 0; i < curve.length; i++) {
          const x = i * 2 / (curve.length - 1) - 1;
          curve[i] = .9 * Math.tanh(x * 1.35) / Math.tanh(1.35);
        }
        ceiling.curve = curve;
        ceiling.oversample = '2x';
        gains.music.connect(gains.master);
        gains.sfx.connect(gains.master);
        gains.ui.connect(gains.master);
        gains.master.connect(compressor);
        compressor.connect(ceiling);
        ceiling.connect(context.destination);
        // Effects and UI share one small wooden room ahead of the limiter; music stays dry.
        this.room=connectStageRoom(context,gains.sfx,gains.ui,gains.master);this.roomQuiet=false;
        this.gains = gains;
        for (const bus of Object.keys(gains) as AudioBus[]) this.applyVolume(bus);
      }
      return this.context;
  }

  private async enableAudio(): Promise<void> {
    if (typeof window === 'undefined' || this.suspended || this.hidden() || this.masterMuted) return;
    const generation=++this.enableGeneration;
    try {
      const context = this.ensureContext();
      if (!context) return;
      if (context.state !== 'closed'&&this.unlocked&&this.volumes.sfx>0&&this.volumes.master>0) void this.loadScoreSamples();
      // Resume even when running: it also follows a pending background suspend safely.
      if (context.state !== 'closed') {
        const resumed=context.resume();
        // Both calls occur inside the real click, before any await loses its activation.
        this.startMusic(resumed);this.musicStateChanged();
        await resumed;
        if(generation!==this.enableGeneration)return;
        if(this.suspended||this.hidden()||this.masterMuted)return;
        if(context.state!=='running')this.waitForMusicGesture();
        this.musicStateChanged();
      }
    } catch {
      if(generation!==this.enableGeneration)return;
      if(this.suspended||this.hidden()||this.masterMuted)return;
      this.stopScoreFire();
      this.stopMusic();
      this.stopVoices();
      this.waitForMusicGesture();
    }
  }

  private applyVolume(bus: AudioBus): void {
    try {
      const context = this.context, gain = this.gains?.[bus];
      if (!context || !gain) return;
      const value = (bus === 'master' && this.masterMuted) || (bus === 'music' && this.musicIsMuted) ? 0 : this.volumes[bus]*(bus==='music'?MUSIC_HEADROOM:1);
      gain.gain.cancelScheduledValues(context.currentTime);
      const now = context.currentTime;
      // Zero is an exact mute, not an exponential tail that stays faintly audible.
      if (value === 0) gain.gain.setValueAtTime(0, now);
      else if (bus === 'music' && this.duckUntil > now) {
        const quiet = value * this.duckFloor, remaining = this.duckUntil - now;
        gain.gain.setTargetAtTime(quiet, now, .008);
        gain.gain.setValueAtTime(quiet, now + remaining * .65);
        gain.gain.linearRampToValueAtTime(value, this.duckUntil);
      } else gain.gain.setTargetAtTime(value, now, .015);
    } catch { /* Settings remain usable when an audio device is unavailable. */ }
  }

  private canPlay(bus: VoiceBus): boolean {
    return !!this.context && !!this.gains && (this.unlocked||bus==='music'&&this.openingRequested) && !this.masterMuted && !this.suspended
      && !this.hidden() && this.volumes.master > 0 && this.volumes[bus] > 0
      && !(bus === 'music' && (this.musicIsMuted || this.prologueIsolated)) && this.context.state !== 'closed';
  }
  private retain(voice: Voice): void {
    // Fast-forwarded/long traces cannot create an unbounded wall of simultaneous sound.
    if (this.voices.size >= 32) {
      const oldest = [...this.voices].find(existing=>!existing.highMultiplierFire) ?? this.voices.values().next().value;
      if (oldest) this.release(oldest);
    }
    this.voices.add(voice);
    voice.source.onended = () => this.release(voice);
  }
  private release(voice: Voice): void {
    if(!this.voices.delete(voice))return;
    voice.cleanup?.();voice.cleanup=undefined;
    for(const source of [voice.source,...(voice.secondarySources??[])]){
      source.onended=null;try{source.stop();}catch{}try{source.disconnect();}catch{}
    }
    try{voice.gain.disconnect();}catch{}try{voice.filter?.disconnect();}catch{}
  }
  private stopVoices(bus?: VoiceBus): void {
    for (const voice of this.voices) if (!bus || voice.bus === bus) this.release(voice);
  }
  /** Cancel a skipped scene's score tails while its table music keeps playing. */
  cancelPresentation(): void {
    this.performanceEpoch++;this.stopScoreFire(); this.stopVoices('sfx'); this.duckUntil = 0; this.applyVolume('music');
    // A skipped score rings no longer in the room than on the dry bus.
    if(this.context&&this.room&&!this.roomQuiet)this.room.open(this.context.currentTime,STAGE_ROOM.reopenAfter);
  }

  private duckMusic(duration = .3,floor=.35): void {
    if (!this.canPlay('music')) return;
    try {
      const context = this.context!;
      this.duckFloor=this.duckUntil>context.currentTime?Math.min(this.duckFloor,floor):floor;
      this.duckUntil = Math.max(this.duckUntil, context.currentTime + bounded(duration, 1.5));
      this.applyVolume('music');
    } catch { /* Ducking failure is inaudible to rule state. */ }
  }

  /** Owned landing accent for positive score items and the final award; never replayed. */
  scoreBrush(presentation:object,eventId:string,intensity:0|1|2|3=1):void {
    this.scoreImpact(presentation,eventId,'key',intensity);
  }

  /** Prepare only the first interaction's sound families as a bounded startup gate.
   * AudioContext may remain suspended until a real gesture; decoding never plays a cue. */
  prepareOpeningSounds(changed:(progress:OpeningSoundProgress)=>void):Promise<OpeningSoundProgress> {
    const skipped:OpeningSoundProgress={loaded:0,total:0,status:'skipped'};
    if(this.masterMuted||this.volumes.master<=0||this.volumes.sfx<=0){changed(skipped);return Promise.resolve(skipped);}
    try {if(!this.ensureContext()||this.context?.state==='closed'){changed(skipped);return Promise.resolve(skipped);}}
    catch {changed(skipped);return Promise.resolve(skipped);}
    const snapshot=(status:OpeningSoundProgress['status']):OpeningSoundProgress=>({loaded:OPENING_SOUND_NAMES.filter(name=>this.scoreSamples.has(name)).length,total:OPENING_SOUND_NAMES.length,status});
    return new Promise(resolve=>{
      let done=false;let timer:ReturnType<typeof setTimeout>;
      const finish=(status:OpeningSoundProgress['status'])=>{if(done)return;done=true;clearTimeout(timer);this.sampleListeners.delete(refresh);const value=snapshot(status);changed(value);resolve(value);};
      const refresh=()=>{const value=snapshot('loading');changed(value);if(value.loaded===value.total)finish('ready');};
      this.sampleListeners.add(refresh);timer=setTimeout(()=>finish('degraded'),OPENING_SOUND_TIMEOUT_MS);
      refresh();
      if(done)return;
      void this.loadScoreSamples(true).then(()=>finish(OPENING_SOUND_NAMES.every(name=>this.scoreSamples.has(name))?'ready':'degraded'));
    });
  }

  /** A real offline -> online transition grants one new finite retry budget.
   * Reuse the current worker wave first; never emit cues for its late results. */
  retrySamplesAfterReconnect():void {
    const context=this.context;if(!context||context.state==='closed'||this.reconnectSampleTask)return;
    const pending=this.scoreSampleTask??Promise.resolve();
    const retry=pending.then(()=>{
      if(this.context!==context||context.state==='closed')return;
      for(const name of this.sampleAttempts.keys())if(!this.scoreSamples.has(name))this.sampleAttempts.delete(name);
      if(this.masterMuted||this.volumes.master<=0||this.volumes.sfx<=0)return;
      return this.loadScoreSamples(true);
    });
    this.reconnectSampleTask=retry;
    void retry.then(()=>{if(this.reconnectSampleTask===retry)this.reconnectSampleTask=undefined;},()=>{if(this.reconnectSampleTask===retry)this.reconnectSampleTask=undefined;});
  }

  private loadScoreSamples(opening=false):Promise<void> {
    if(this.scoreSampleTask)return this.scoreSampleTask;
    const context=this.context;if(!context || context.state === 'closed')return Promise.resolve();
    const queue = [...SCORE_SAMPLES]
      .filter(({name}) => !this.scoreSamples.has(name) && (this.sampleAttempts.get(name) ?? 0) < SAMPLE_MAX_ATTEMPTS);
    if(opening){
      // Keep the fire sample's existing early preparation while the first menu
      // families share the remaining workers. It does not gate entry.
      const priority=new Map<string,number>(OPENING_SOUND_NAMES.map((name,index)=>[name,index<2?index:index+1]));
      priority.set(HIGH_MULTIPLIER_FIRE_SAMPLE.name,2);
      queue.sort((a,b)=>(priority.get(a.name)??OPENING_SOUND_NAMES.length+1)-(priority.get(b.name)??OPENING_SOUND_NAMES.length+1));
    }
    if (!queue.length) return Promise.resolve();
    const worker = async () => {
      while (this.context === context && context.state !== 'closed') {
        const sample = queue.shift();
        if (!sample) return;
        const attempts = (this.sampleAttempts.get(sample.name) ?? 0) + 1;
        this.sampleAttempts.set(sample.name, attempts);
        const loaded = await this.loadScoreSample(context, sample.name, sample.runtimePath,'sha256' in sample?sample.sha256:undefined);
        // Failed clips go behind untried clips, so a stuck wave cannot monopolise slots.
        if (!loaded && attempts < SAMPLE_MAX_ATTEMPTS) queue.push(sample);
      }
    };
    const pending = Promise.all(Array.from({length: Math.min(SAMPLE_CONCURRENCY, queue.length)}, worker)).then(() => undefined);
    this.scoreSampleTask = pending;
    void pending.then(() => { if (this.scoreSampleTask === pending) this.scoreSampleTask = undefined; });
    return pending;
  }

  /** Allow an early local load to finish before the committed scoring queue starts. */
  async prepareHighMultiplierFire(signal:AbortSignal):Promise<void> {
    if(signal.aborted||!this.canPlay('sfx')||this.scoreSamples.has(HIGH_MULTIPLIER_FIRE_SAMPLE.name))return;
    const task=this.loadScoreSamples();
    await new Promise<void>(resolve=>{
      let done=false;
      const finish=()=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',finish);this.highMultiplierFireWaiters.delete(finish);resolve();};
      const timer=setTimeout(finish,800);
      this.highMultiplierFireWaiters.add(finish);
      signal.addEventListener('abort',finish,{once:true});
      void task.then(finish,finish);
      if(signal.aborted||this.scoreSamples.has(HIGH_MULTIPLIER_FIRE_SAMPLE.name))finish();
    });
  }

  private async loadScoreSample(context: AudioContext, name: string, runtimePath: string,hash?:string): Promise<boolean> {
    const controller = new AbortController();
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const current = () => active && this.context === context && context.state !== 'closed';
    const expired = new Promise<undefined>(resolve => {
      timer = setTimeout(() => { active = false; controller.abort(); resolve(undefined); }, SAMPLE_TIMEOUT_MS);
    });
    const work = async () => {
      const url=new URL(runtimePath,document.baseURI);if(hash)url.searchParams.set('v',hash.slice(0,12));
      const response = await fetch(url, {signal: controller.signal});
      if (!response.ok || !current()) return;
      const bytes = await response.arrayBuffer();
      if (!current()) return;
      const buffer = await context.decodeAudioData(bytes);
      if (!current()) return;
      const body = sampleBody(Array.from({length: buffer.numberOfChannels}, (_, i) => buffer.getChannelData(i)), buffer.sampleRate);
      return {buffer, body};
    };
    try {
      // Abort alone cannot bound decodeAudioData or a request that ignores the signal.
      const result = await Promise.race([work().catch(() => undefined), expired]);
      if (!result || !current()) return false;
      this.scoreSamples.set(name, result.buffer);
      this.sampleBodies.set(name, result.body);
      for(const listener of this.sampleListeners)listener();
      if(name===HIGH_MULTIPLIER_FIRE_SAMPLE.name)for(const finish of this.highMultiplierFireWaiters)finish();
      return true;
    } finally {
      active = false; // Timed-out/obsolete continuations can neither decode nor publish.
      clearTimeout(timer);
      controller.abort();
    }
  }
  /** Consumes callbacks from the existing visual clock; never starts a timeline or timer. */
  consumePerformance(cue:PerformanceAudioCue):void {
    const facts=performanceAudioFacts(cue);if(!facts)return;
    let scope=this.performanceScopes.get(cue.owner);
    if(!scope&&cue.phase==='rebound')return;
    if(!scope){scope={runId:cue.runId,generation:cue.generation,signal:cue.signal,epoch:this.performanceEpoch,events:new Map()};this.performanceScopes.set(cue.owner,scope);}
    if(scope.runId!==cue.runId||scope.generation!==cue.generation||scope.signal!==cue.signal||scope.epoch!==this.performanceEpoch)return;
    const targets=JSON.stringify([cue.sourceId,[...cue.targetIds].sort()]);let event=scope.events.get(cue.eventId);
    if(cue.phase==='rebound'&&!event?.phases.has('impact'))return;
    if(!event){if(scope.events.size>=1024)return;event={targets,phases:new Set()};scope.events.set(cue.eventId,event);}
    if(event.targets!==targets||event.phases.has(cue.phase))return;
    event.phases.add(cue.phase);
    // A muted/replayed/missing-sample beat is consumed, not queued for later.
    if(cue.signal.aborted||cue.replay||facts.durationMs<=0)return;
    const timing={durationMs:facts.durationMs,signal:cue.signal,paired:cue.beat.phrase?.paired,
      accentWeight:cue.beat.phrase?.accentWeight,pulse:cue.beat.phrase?.notePulse??cue.beat.phrase?.pulse};
    if(cue.phase==='rebound'){if(event.phases.has('impact'))this.scoreRebound(cue.owner,cue.eventId,timing);return;}
    if(cue.phase==='activate'){
      const voices=this.cue('scoreActivate','sfx',1,0,bounded(timing.accentWeight??.65,1),Math.min(.12,facts.durationMs/1000));
      this.ownScoreVoices(voices,cue.signal);return;
    }
    this.scoreImpact(cue.owner,cue.eventId,facts.kind,cue.tier,cue.chain,timing);
  }

  /** One short material strike per numeric arrival, owned by the saved event. */
  scoreImpact(presentation:object,eventId:string,kind:'add'|'key'|'multiply'|'award'|'flight',tier=0,chain=0,timing:ScoreImpactTiming={}):void {
    let seen=this.scoreCues.get(presentation);if(!seen){seen=new Set();this.scoreCues.set(presentation,seen);}const id='recorded/'+eventId+'/'+(kind==='flight'||kind==='award'?kind:'arrival');
    if(seen.has(id)||seen.size>=1024)return;seen.add(id);if(timing.signal?.aborted||Number.isFinite(timing.durationMs)&&timing.durationMs!<=0||!this.canPlay('sfx'))return;
    if(kind!=='award'&&kind!=='flight')kind=scoreArrivalKind(presentation,eventId,kind);
    const weight=timing.accentWeight===undefined?1:bounded(timing.accentWeight,1);if(weight===0)return;
    const paired=!!timing.paired&&kind!=='award'&&kind!=='flight';
    // Recorded pentatonic notes own paired pitch; do not transpose them again by chain.
    const rate=paired||kind==='add'||kind==='key'?1:scoreStrikeRate(presentation,eventId,kind,chain);
    const pulse=scoreStrikeStep(presentation,eventId,chain);
    const notePulse=Number.isFinite(timing.pulse)?Math.max(0,Math.floor(timing.pulse!))%5:scoreStrikeOrdinal(presentation,eventId,chain)%5;
    const sound=kind==='award'?awardForScore(presentation):kind==='flight'?'flight':kind==='multiply'?(paired?'scoreDoubleImpact':'scoreMultiply'):paired?(kind==='key'?'scoreDoubleKey':'scoreDoubleAdd'):kind==='key'?(tier>=2?'scoreBurst':'scoreKey'):(['scoreAdd','scoreKey','scoreBurst'] as const)[pulse];
    const durationMs=timing.durationMs;
    const scale=kind==='award'||!Number.isFinite(durationMs)?1:Math.max(.25,Math.min(1,durationMs!/(Math.max(...FOLEY[sound].layers.map(l=>(l.delay??0)+l.duration))*1000)));
    const transients=FOLEY[sound].layers.filter(l=>l.envelope==='transient');
    const transientWindow=Number.isFinite(durationMs)?Math.min(45,durationMs!):45;
    const transientScale=paired&&transients.length?Math.min(1,transientWindow/(Math.max(...transients.map(l=>(l.delay??0)+l.duration))*1000)):scale;
    const bodyMs=kind==='multiply'?Math.min(Number.isFinite(durationMs)?durationMs!:Infinity,Math.max(...FOLEY[sound].layers.filter(l=>l.envelope==='body').map(l=>(l.delay??0)+l.duration))*1000*scale):durationMs;
    const recorded=FOLEY[sound].layers.some(layer=>layer.samples.some(name=>this.scoreSamples.has(name)));
    // Glass can be decoded before the new drum. Preserve that recording, but
    // do not let it hide an unavailable drum family from the existing fallback.
    // Admit the body first so the recorded recipe accounts for its voice/gain.
    const drumFallback=kind==='multiply'&&recorded&&!this.scoreSamples.has('sfx-wardrum-mult-hit')?this.synthScoreFallback('multiply',notePulse,{...timing,durationMs:bodyMs},weight):[];
    const voices=[...drumFallback,...(kind!=='flight'&&!recorded?this.synthScoreFallback(kind,notePulse,{...timing,durationMs:bodyMs},weight):this.cue(sound,'sfx',rate,0,weight*(kind==='award'?1+bounded(tier,3)*.035:1),undefined,scale,notePulse,transientScale))];
    if(paired&&voices.length){
      let pending=this.scoreRebounds.get(presentation);if(!pending){pending=new Map();this.scoreRebounds.set(presentation,pending);}
      pending.set(eventId,{rate,weight,pulse:notePulse,voices,signal:timing.signal});
    }
    this.ownScoreVoices(voices,timing.signal);
    if(voices.length)this.duckMusic(kind==='award'?Math.max(.4,...FOLEY[sound].layers.map(l=>(l.delay??0)+l.duration)):.2,kind==='award'?.22:.35);
  }

  /** Second beat belongs to the motion's real rebound callback, never a timer.
   * Only an admitted paired impact can arm it; the saved first beat owns pitch. */
  scoreRebound(presentation:object,eventId:string,timing:ScoreImpactTiming={}):void {
    const pending=this.scoreRebounds.get(presentation),beat=pending?.get(eventId);
    if(!beat)return;pending!.delete(eventId);
    if(beat.signal?.aborted||timing.signal?.aborted||Number.isFinite(timing.durationMs)&&timing.durationMs!<=0||!this.canPlay('sfx'))return;
    const scale=Number.isFinite(timing.durationMs)?Math.max(.6,Math.min(1,timing.durationMs!/60)):1;
    const recorded=FOLEY.scoreRebound.layers.some(layer=>layer.samples.some(name=>this.scoreSamples.has(name)));
    const voices=recorded?this.cue('scoreRebound','sfx',beat.rate*scoreReboundInterval(beat.pulse),0,beat.weight,undefined,scale,beat.pulse):this.synthScoreFallback('add',beat.pulse+1,timing,beat.weight*.6);
    // The real reversal gives its short upper note room; never schedule another hit.
    if(voices.length)for(const first of beat.voices)if(this.voices.has(first))this.softenTail(first,this.context!.currentTime);
    this.ownScoreVoices(voices,beat.signal??timing.signal);
  }

  /** fbb614a8 pentatonic/harmonic, war-drum sweep and bronze bell recipes.
   * Only an unavailable recorded family reaches here. One existing Voice owner
   * retains every oscillator; no extra context, callback queue or replay path. */
  private synthScoreFallback(kind:'add'|'key'|'multiply'|'award',pulse:number,timing:ScoreImpactTiming,weight:number):Voice[]{
    if(!this.canPlay('sfx')||timing.signal?.aborted)return [];
    const now=this.context!.currentTime,nominal=.014*bounded(weight,1);
    const active=[...this.voices].filter(v=>v.bus!=='music'&&!v.highMultiplierFire&&(v.endsAt??Infinity)>now);
    if(!nominal||active.length>=EFFECT_VOICE_BUDGET||active.filter(v=>v.scoreAccent).length>=SCORE_VOICE_BUDGET||active.filter(v=>v.scoreAccent).reduce((sum,v)=>sum+(v.nominalGain??0),nominal)>SCORE_GAIN_BUDGET)return [];
    let voice:Voice|undefined;
    try{
      const context=this.context!,drum=kind==='multiply',bell=kind==='award',base=bell?1.2:drum?.55:.22;
      const duration=Math.max(.035,Math.min(base,Number.isFinite(timing.durationMs)?timing.durationMs!/1000:base));
      const step=Number.isFinite(pulse)?Math.abs(Math.floor(pulse)):0,notes=[261.63,293.66,329.63,392,440];
      const frequency=bell?432:drum?135:Math.min(1318.51,notes[step%5]*2**Math.min(2,Math.floor(step/5)));
      const source=context.createOscillator(),harmonic=bell||drum?undefined:context.createOscillator(),gain=context.createGain(),filter=context.createBiquadFilter();
      const peak=nominal*SOURCE_GAIN.sfx;
      voice={source,...(harmonic?{secondarySources:[harmonic]}:{}),gain,filter,bus:'sfx',scoreAccent:true,semantic:bell?'award':drum?'scoreMultiply':'scoreAdd',startsAt:now,endsAt:now+duration,nominalGain:nominal,peak,priority:bell||drum?4:2};
      this.retain(voice); // retain owns onended; synthesis never replaces it.
      source.type='sine';source.frequency.setValueAtTime(frequency,now);
      if(drum)source.frequency.exponentialRampToValueAtTime(36,now+duration);
      filter.type=drum?'lowpass':'bandpass';filter.frequency.setValueAtTime(drum?220:frequency*1.5,now);filter.Q.setValueAtTime(drum?4:2.5,now);
      if(drum)filter.frequency.exponentialRampToValueAtTime(55,now+duration);
      gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(peak,now+Math.min(.008,duration*.2));gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
      source.connect(filter);if(harmonic){harmonic.type='triangle';harmonic.frequency.setValueAtTime(frequency*2.008,now);harmonic.connect(filter);}
      filter.connect(gain);gain.connect(this.gains!.sfx);
      source.start(now);harmonic?.start(now);source.stop(now+duration);harmonic?.stop(now+duration);
      return [voice];
    }catch{if(voice)this.release(voice);return [];}
  }

  private ownScoreVoices(voices:Voice[],signal?:AbortSignal):void {
    for(const voice of voices)voice.scoreAccent=true;
    if(signal&&voices.length){
      const stop=()=>{for(const voice of voices)this.release(voice);};let remaining=voices.length;
      for(const voice of voices)voice.cleanup=()=>{if(--remaining===0)signal.removeEventListener('abort',stop);};
      signal.addEventListener('abort',stop,{once:true});
    }
  }

  /** One sustained fire layer, owned by the currently visible committed visual. */
  playHighMultiplierFire(options:HighMultiplierFireOptions):HighMultiplierFireHandle {
    const noop={stop:()=>{},fadeOut:()=>{}};
    if(options.signal.aborted||options.reducedMotion||options.replay||!this.canPlay('sfx')||this.context!.state!=='running')return noop;
    const context=this.context!,now=context.currentTime;
    if(this.pendingHighMultiplierFire)return noop;
    for(const voice of this.voices)if(voice.highMultiplierFire){
      if((voice.endsAt??Infinity)>now)return noop;
      this.release(voice);
    }
    const buffer=this.scoreSamples.get(HIGH_MULTIPLIER_FIRE_SAMPLE.name);
    if(!buffer){
      // If decode crosses the 800ms presentation gate, start only while this
      // same flame is still active; never play after fade, mute or cancellation.
      let cancelled=false,started:HighMultiplierFireHandle|undefined;
      const clear=()=>{this.highMultiplierFireWaiters.delete(ready);options.signal.removeEventListener('abort',cancel);if(this.pendingHighMultiplierFire===cancel)this.pendingHighMultiplierFire=undefined;};
      const cancel=()=>{if(cancelled)return;cancelled=true;clear();started?.stop();};
      const ready=()=>{
        if(cancelled||!this.scoreSamples.has(HIGH_MULTIPLIER_FIRE_SAMPLE.name))return;
        clear();
        started=this.playHighMultiplierFire(options);
      };
      this.pendingHighMultiplierFire=cancel;
      this.highMultiplierFireWaiters.add(ready);
      options.signal.addEventListener('abort',cancel,{once:true});
      void this.loadScoreSamples().then(()=>{if(!started)cancel();},cancel);
      if(options.signal.aborted)cancel();else ready();
      return {stop:cancel,fadeOut:(durationMs:number)=>{if(started)started.fadeOut(durationMs);else cancel();}};
    }
    const speed=options.speed===2||options.speed===4?options.speed:1,peak=.08;
    // The single sustained fire owns one extra slot outside the ordinary
    // effects budget; the 32-voice global retention backstop still applies.
    let voice:Voice|undefined;
    try {
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=buffer;source.loop=true;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(peak,now+.28/speed);
      source.connect(gain);gain.connect(this.gains!.sfx);
      voice={source,gain,bus:'sfx',highMultiplierFire:true,startsAt:now,endsAt:Infinity,priority:0,peak};
      this.retain(voice);
      const owned=voice,stop=()=>this.release(owned);
      options.signal.addEventListener('abort',stop,{once:true});
      voice.cleanup=()=>options.signal.removeEventListener('abort',stop);
      source.start(now);
      return {stop,fadeOut:(durationMs:number)=>{
        if(!this.voices.has(owned))return;
        if(!Number.isFinite(durationMs)||durationMs<=0){stop();return;}
        const at=context.currentTime,end=at+Math.min(durationMs,1000)/1000,param=gain.gain;
        try {
          if(typeof param.cancelAndHoldAtTime==='function')param.cancelAndHoldAtTime(at);
          else {param.cancelScheduledValues(at);param.setValueAtTime(Math.min(peak,param.value),at);}
          param.linearRampToValueAtTime(0,end);owned.endsAt=end;source.stop(end);
        }catch{stop();}
      }};
    }catch{if(voice)this.release(voice);return noop;}
  }

  /** Release score accents and the separately owned high-multiplier fire. */
  stopScoreFire(): void {
    this.scoreRebounds=new WeakMap();
    this.pendingHighMultiplierFire?.();
    for(const voice of this.voices)if(voice.scoreAccent||voice.highMultiplierFire)this.release(voice);
  }

  getTrackForScene(scene: AudioScene): MusicTrack {
    scene=this.musicScene(scene);
    const list = (bgmManifest.tracks as BGMTrackMeta[]).filter(t => t.scenes.includes(scene));
    if (!list.length) return { title: TRANSITION_MUSIC, runtimePath: RECORDING_PATH };
    const index = this.sceneTrackIndices.get(scene) ?? 0;
    const track = list[index % list.length];
    return { title: track.title, runtimePath: track.runtimePath,fallbackRuntimePath:track.fallbackRuntimePath,sha256:track.sha256,fallbackSha256:track.fallbackSha256 };
  }
  /** Results inherit the actual battle; dialogs never select a new music scene. */
  private musicScene(scene:AudioScene):AudioScene {return scene==='success'||scene==='failure'?this.lastBattleScene:scene;}

  preloadSceneMusic(scene: AudioScene): void {
    if(!this.canWarmMusic()){this.clearMusicWarmup();return;}
    const track=this.getTrackForScene(scene);
    if(this.musicWarmFailures.has(track.runtimePath)||this.musicSlots.some(s=>s.track?.runtimePath===track.runtimePath&&!s.element.error))return;
    this.musicWarmHint=track;this.warmMusic();
  }
  private canWarmMusic():boolean {
    const connection=typeof navigator==='undefined'?undefined:(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    return typeof Audio!=='undefined'&&typeof document!=='undefined'&&!this.hidden()&&!this.suspended&&!this.masterMuted&&!this.musicIsMuted&&this.volumes.master>0&&this.volumes.music>0&&!connection?.saveData&&!connection?.effectiveType?.includes('2g');
  }
  private newMusicSlot():MusicSlot {
    const element=new Audio();element.preload='none';element.autoplay=false;element.volume=1;element.playbackRate=1;element.setAttribute('playsinline','');
    element.addEventListener?.('canplay',()=>this.warmMusic());
    const slot:MusicSlot={element};
    element.addEventListener?.('loadedmetadata',()=>{
      const resume=slot.resumeAt;if(!resume||slot.path!==resume.path||slot.track?.runtimePath!==resume.track)return;
      if(element.currentSrc&&!element.currentSrc.split('?')[0].endsWith(resume.path))return;
      slot.resumeAt=undefined;if(!this.canPlay('music'))return;
      try{element.currentTime=Math.min(resume.position,Number.isFinite(element.duration)?Math.max(0,element.duration-.01):resume.position);}catch{/* A failed seek cannot block the same-song fallback. */}
    });
    this.musicSlots.push(slot);return slot;
  }
  /** A paused, bounded native media slot may fetch before gesture; only startMusic plays it. */
  private warmMusic():void {
    if(!this.canWarmMusic()){this.clearMusicWarmup();return;}
    const track=this.musicWarmHint;if(!track)return;
    const first=this.musicSlots.find(s=>!s.warming&&s.track?.runtimePath===this.getTrackForScene(this.scene).runtimePath);
    if(first&&typeof first.element.readyState==='number'&&first.element.readyState<2)return;
    let slot=this.musicSlots.find(s=>s!==this.activeMusic&&s!==this.pendingMusic&&s.element.paused);
    try{
      if(!slot&&this.musicSlots.length<2)slot=this.newMusicSlot();if(!slot)return;
      this.musicWarmHint=undefined;
      this.retireMusic(slot);slot.resumeAt=undefined;slot.track=track;slot.warming=true;const target=slot;
      target.element.onerror=()=>{if(target.element.error&&target.warming&&target.track===track){if(this.fallbackMusicSource(target,track))return;this.musicWarmFailures.add(track.runtimePath);this.releaseWarmSlot(target);}};
      target.path=musicSourcePath(track,target.element,this.musicFormatFailures);
      target.element.preload='auto';target.element.src=versionedAsset(target.path,target.path===track.runtimePath?track.sha256:track.fallbackSha256);target.element.load();
    }catch{this.musicWarmFailures.add(track.runtimePath);this.musicWarmHint=undefined;if(slot)this.releaseWarmSlot(slot);}
  }
  private releaseWarmSlot(slot:MusicSlot):void {
    slot.warming=false;slot.element.onerror=null;slot.track=undefined;slot.path=undefined;slot.resumeAt=undefined;
    try{slot.element.pause();slot.element.removeAttribute('src');slot.element.load();}catch{/* Failed speculative preparation cannot block a scene. */}
  }
  private clearMusicWarmup(keepPath?:string):void {
    this.musicWarmHint=undefined;
    for(const slot of this.musicSlots)if(slot.warming&&slot.track?.runtimePath!==keepPath)this.releaseWarmSlot(slot);
  }

  private startMusic(resuming?:Promise<void>): void {
    if (!this.canPlay('music') || this.musicGestureRequired || this.context!.state !== 'running'&&!resuming) return;
    const track = this.getTrackForScene(this.scene);
    if(this.musicRest?.track.runtimePath===track.runtimePath&&this.musicRest.generation===this.musicGeneration)return;
    if (this.musicFailures.has(track.runtimePath)) return;
    if (this.pendingMusic?.track?.runtimePath === track.runtimePath) return;
    const active = this.activeMusic;
    if (active?.track?.runtimePath === track.runtimePath && !active.element.paused && !active.element.ended) {
      this.cancelMusicTransition();
      this.configureMusicLoop(active);
      return;
    }
    this.cancelMusicTransition();
    const generation = this.musicGeneration;
    let slot: MusicSlot | undefined;
    try {
      slot = this.musicSlots.find(s => s.track?.runtimePath === track.runtimePath && s !== active)
        ?? (active?.track?.runtimePath === track.runtimePath ? active : this.musicSlots.find(s => s !== active&&!s.warming));
      if (!slot&&this.musicSlots.length<2) {
        slot=this.newMusicSlot();
      }
      slot??=this.musicSlots.find(s=>s!==active);
      if(!slot)return;
      if(!slot.node||!slot.gain){
        const node = this.context!.createMediaElementSource(slot.element), gain = this.context!.createGain();
        gain.gain.setValueAtTime(0, this.context!.currentTime);
        node.connect(gain); gain.connect(this.gains!.music);
        slot.node=node;slot.gain=gain;
      }
      const target = slot, element = target.element;
      target.warming=false;element.preload='auto';
      if(this.musicWarmHint?.runtimePath===track.runtimePath)this.musicWarmHint=undefined;
      if (target.track?.runtimePath !== track.runtimePath || element.error) {
        if(target.track?.runtimePath!==track.runtimePath)target.resumeAt=undefined;
        target.path=musicSourcePath(track,element,this.musicFormatFailures);
        element.src = versionedAsset(target.path,target.path===track.runtimePath?track.sha256:track.fallbackSha256);
      } else if (element.ended) element.currentTime = 0;
      target.track = track; this.pendingMusic = target; this.configureMusicLoop(target);
      let waiting = true;
      const current = () => waiting && generation === this.musicGeneration && this.pendingMusic === target;
      const finish = () => { waiting = false; clearTimeout(timer); target.cancelAttempt = undefined; };
      const fail = (allowNext = true,allowFormatFallback=true) => {
        if (!current()) return;
        finish();
        if(allowFormatFallback&&this.fallbackMusicSource(target,track)){if(this.pendingMusic===target)this.pendingMusic=undefined;this.startMusic();return;}
        this.failMusic(target, track, allowNext);
      };
      const timer = setTimeout(() => {if(this.context?.state!=='running'){finish();this.waitForMusicGesture(target);}else fail();}, MUSIC_START_TIMEOUT_MS);
      target.cancelAttempt = finish;
      element.onerror = () => fail();
      void Promise.all([element.play(),resuming]).then(() => {
        if (!current()) return; // Obsolete promises cannot pause or promote a reused slot.
        finish();
        if (!this.canPlay('music')) { this.stopMusic(); return; }
        if(this.context?.state!=='running'){this.waitForMusicGesture(target);return;}
        const previous = this.activeMusic;
        this.pendingMusic = undefined; this.activeMusic = target; this.currentTrack = track;
        this.musicRetryNeeded = false;
        this.musicGestureRequired=false;this.musicStateChanged();
        // Slot identity alone is insufficient: later requests can reuse the same element.
        const ownsPlayback = () => this.activeMusic === target && target.track === track;
        element.onerror = () => {
          if (ownsPlayback() && !this.pendingMusic){if(this.fallbackMusicSource(target,track))this.startMusic();else this.failMusic(target, track);}
        };
        element.onended = () => {
          if (!ownsPlayback() || this.pendingMusic || !this.canPlay('music')) return;
          this.restMusic(target,track);
        };
        this.musicLevel(target, 1, MUSIC_CROSSFADE_SECONDS);
        if (previous && previous !== target) {
          this.musicLevel(previous, 0, MUSIC_CROSSFADE_SECONDS);
          this.musicFadeTimer = setTimeout(() => {
            if (generation === this.musicGeneration) this.retireMusic(previous);
            this.musicFadeTimer = undefined;
            this.warmMusic();
          }, MUSIC_CROSSFADE_SECONDS * 1000);
        }else this.warmMusic();
      }).catch(error => {
        if(error?.name==='NotAllowedError'){if(current()){finish();this.waitForMusicGesture(target);}}
        else fail(error?.name!=='AbortError',error?.name!=='AbortError');
      });
    } catch {
      if (slot) this.failMusic(slot, track, false);
      else this.musicRetryNeeded = true;
    }
  }
  private waitForMusicGesture(slot?:MusicSlot):void {
    if(slot){this.retireMusic(slot);if(this.pendingMusic===slot)this.pendingMusic=undefined;}
    this.musicGestureRequired=true;this.musicStateChanged();
  }
  private configureMusicLoop(slot: MusicSlot): void {
    // The owner's complete song ends before its cancellable three-second rest.
    slot.element.loop = false;
  }
  private fallbackMusicSource(slot:MusicSlot,track:MusicTrack):boolean {
    if(!track.fallbackRuntimePath||slot.path===track.fallbackRuntimePath)return false;
    const position=slot.element.currentTime;
    if(Number.isFinite(position)&&position>0&&!slot.element.ended)slot.resumeAt={path:track.fallbackRuntimePath,track:track.runtimePath,position};
    this.musicFormatFailures.add(track.runtimePath);slot.path=track.fallbackRuntimePath;
    // Same recording, same element/context. A second failure takes the finite failure path.
    try{slot.element.pause();slot.element.src=versionedAsset(slot.path,track.fallbackSha256);slot.element.load();return true;}catch{return false;}
  }
  private restMusic(slot:MusicSlot,track:MusicTrack):void {
    if(this.musicRest)return;
    const generation=this.musicGeneration;
    const rest={slot,track,generation,timer:setTimeout(()=>{
      if(this.musicRest!==rest)return;this.musicRest=undefined;
      if(generation!==this.musicGeneration||this.activeMusic!==slot||slot.track!==track||!this.canPlay('music')||this.context?.state!=='running')return;
      const list=(bgmManifest.tracks as BGMTrackMeta[]).filter(t=>t.scenes.includes(this.scene));
      if(list.length>1)this.sceneTrackIndices.set(this.scene,((this.sceneTrackIndices.get(this.scene)??0)+1)%list.length);
      this.startMusic();
    },MUSIC_REPEAT_GAP_MS)};
    this.musicRest=rest;
  }
  private musicLevel(slot: MusicSlot, level: number, duration = 0): void {
    if(!this.context||!slot.gain)return;
    const now = this.context!.currentTime, param = slot.gain.gain;
    if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
    else { param.cancelScheduledValues(now); param.setValueAtTime(param.value, now); }
    if (duration) param.linearRampToValueAtTime(level, now + duration);
    else param.setValueAtTime(level, now);
  }
  private retireMusic(slot: MusicSlot): void {
    slot.cancelAttempt?.();if(!slot.warming)slot.element.onerror = null;slot.element.onended = null;
    this.musicLevel(slot, 0); slot.element.pause();
  }
  private cancelMusicTransition(): void {
    this.musicGeneration++;
    clearTimeout(this.musicRest?.timer);this.musicRest=undefined;
    clearTimeout(this.musicFadeTimer); this.musicFadeTimer = undefined;
    for (const slot of this.musicSlots) {
      if (slot !== this.activeMusic) this.retireMusic(slot);
      else {
        if (slot.cancelAttempt) { slot.cancelAttempt(); slot.element.pause(); }
        if (!slot.element.paused) this.musicLevel(slot, 1, .02);
      }
    }
    this.pendingMusic = undefined;
  }
  private failMusic(slot: MusicSlot, track: MusicTrack, allowNext = true): void {
    this.retireMusic(slot);
    // Abort the failed/stalled request as well as its play promise.
    slot.element.removeAttribute('src'); slot.element.load(); slot.track = undefined;slot.path=undefined;slot.resumeAt=undefined;
    if (this.pendingMusic === slot) this.pendingMusic = undefined;
    if (this.activeMusic === slot) this.activeMusic = undefined;
    this.musicFailures.add(track.runtimePath);
    const list = (bgmManifest.tracks as BGMTrackMeta[]).filter(t => t.scenes.includes(this.scene));
    const index = this.sceneTrackIndices.get(this.scene) ?? 0;
    if (allowNext) for (let offset = 1; offset <= list.length; offset++) {
      const next = (index + offset) % list.length;
      if (!this.musicFailures.has(list[next].runtimePath)) {
        this.sceneTrackIndices.set(this.scene, next); this.startMusic(); return;
      }
    }
    this.musicRetryNeeded = true; // Retry on a later gesture/scene, never spin forever.
  }
  private stopMusic(): void {
    try {
      this.clearMusicWarmup();
      this.cancelMusicTransition();
      for (const slot of this.musicSlots){slot.resumeAt=undefined;this.retireMusic(slot);}
    } catch { /* Device teardown. */ }
  }

  /** One short recorded texture per committed roll; no synthetic bed or tone. */
  scoreRoll(durationMs:number,kind:ScoreRollKind,strength=1):void {
    if(!['heat','mult','total'].includes(kind))return;
    for(const voice of this.voices)if(voice.roll===kind)this.release(voice);
    if(!Number.isFinite(durationMs)||durationMs<=0||bounded(strength,3)===0)return;
    const voices=this.cue(kind==='heat'?'rollHeat':kind==='mult'?'rollMult':'rollTotal','sfx',1,0,Math.min(1,bounded(strength,3)),Math.min(durationMs/1000,.18));
    for(const voice of voices)voice.roll=kind;
    if(voices.length)this.duckMusic(.2);
  }
  /** A missing sample is silent; callbacks never schedule it retroactively. */
  private recordedCue(name:string,duration:number,volume:number,bus:VoiceBus='sfx',rate=1,offset=0,shape?:Layer):Voice|undefined {
    if(!this.canPlay(bus))return;
    const buffer=this.scoreSamples.get(name);if(!buffer)return;
    try {
      const context=this.context!,source=context.createBufferSource(),gain=context.createGain(),time=context.currentTime+offset;
      // cloth2 has an 80ms quiet lead; start at its recorded cloth body, not silence.
      const body=this.sampleBodies.get(name),sampleOffset=body?.offset??(name==='cloth2'?.08:0);
      const speed=Number.isFinite(rate)?Math.max(.65,Math.min(MAX_RECORDED_RATE,rate)):1,length=Math.min(Math.max(.035,duration),(buffer.duration-sampleOffset)/speed);
      if(!Number.isFinite(length)||length<=0)return;
      source.buffer=buffer;source.playbackRate.value=speed;
      const peak=bounded(volume,.14)*SOURCE_GAIN[bus]*(body?.gain??1),attack=Math.min(length*.2,shape?.attack??.005),hold=Math.max(attack,length*(shape?.hold??.55));
      gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(peak,time+attack);gain.gain.setValueAtTime(peak,time+hold);gain.gain.linearRampToValueAtTime(0,time+length);
      let filter:BiquadFilterNode|undefined;const f=shape?.filter;
      if(f&&typeof context.createBiquadFilter==='function'){filter=context.createBiquadFilter();filter.type=f.type;filter.Q.value=f.Q;filter.frequency.setValueAtTime(f.frequency,time);filter.frequency.linearRampToValueAtTime(f.end,time+Math.min(length,f.sweep));source.connect(filter);filter.connect(gain);}else source.connect(gain);
      gain.connect(this.gains![bus]);const voice={source,gain,filter,bus,startsAt:time,endsAt:time+length,peak};this.retain(voice);source.start(time,sampleOffset);source.stop(time+length);return voice;
    }catch{return;}
  }
  /** minGap/per-semantic oldest-voice cap adapted from Inkwave audio.js 258–280 (MIT).
   * Gate complete recipes, so delayed layers survive without setTimeout callbacks.
   * Variants rotate locally; never read the domain RNG or queue a missing recording. */
  private cue(kind:FoleyKind,bus:VoiceBus='sfx',rate=1,offset=0,strength=1,duration?:number,timeScale=1,pulse=0,transientScale=timeScale):Voice[] {
    if(!this.canPlay(bus))return [];
    const recipe=FOLEY[kind],now=this.context!.currentTime,time=now+offset,last=this.cueTimes.get(kind);
    if(last!==undefined&&time>=last&&time-last+1e-6<recipe.gap)return [];
    this.cueTimes.set(kind,time);
    const variant=this.variants.get(kind)??0;this.variants.set(kind,variant+1);
    // A late/unavailable preferred variant may use an already decoded sibling.
    // Missing families stay silent; this never queues or retries a past cue.
    const layers=recipe.layers.flatMap(original=>{
      const scale=original.envelope==='transient'?transientScale:timeScale;
      const layer:Layer=scale===1?original:{...original,duration:Math.max(.035,original.duration*scale),delay:(original.delay??0)*scale,attack:(original.attack??.005)*scale,...(original.filter?{filter:{...original.filter,sweep:original.filter.sweep*scale}}:{})};
      const rotated=layer.pulse?[layer.samples[pulse%layer.samples.length]]:layer.samples.map((_,i)=>layer.samples[(variant+i)%layer.samples.length]);
      const name=rotated.find(sample=>this.scoreSamples.has(sample));
      return name?[{layer,name}]:[];
    });
    if(!layers.length)return [];
    const end=time+Math.max(...layers.map(({layer})=>(layer.delay??0)+(duration===undefined?layer.duration:Math.min(duration,layer.duration))));
    const overlaps=(voice:Voice)=>voice.bus!=='music'&&(voice.startsAt??0)<end&&(voice.endsAt??Infinity)>time;
    const same=[...this.voices].filter(v=>v.semantic===kind&&overlaps(v));
    const reclaimed:Voice[]=[];
    while(same.length+layers.length>recipe.cap&&same.length){
      reclaimed.push(same.shift()!);
    }
    // One shared numeric budget prevents distinct source/retrigger recipes from
    // bypassing each other's cap. Keep the new arrival, retire the oldest tail.
    const numeric=(semantic?:FoleyKind)=>!!semantic&&(semantic.startsWith('score')||semantic==='multiply');
    if(numeric(kind)){
      const tails=[...this.voices].filter(v=>numeric(v.semantic)&&overlaps(v)&&!reclaimed.includes(v))
        .sort((a,b)=>(a.startsAt??0)-(b.startsAt??0));
      const incoming=layers.reduce((sum,{layer})=>sum+layer.gain*bounded(strength,1.2),0);
      const tooLoud=()=>tails.reduce((sum,v)=>sum+(v.nominalGain??0),incoming)>SCORE_GAIN_BUDGET;
      while((tails.length+layers.length>SCORE_VOICE_BUDGET||tooLoud())&&tails.length)reclaimed.push(tails.shift()!);
    }
    // Admission is atomic per available recipe. Texture cannot evict a stronger
    // beat; key/ending recipes may reclaim the lowest-priority/oldest tail.
    let active=[...this.voices].filter(v=>overlaps(v)&&!v.highMultiplierFire&&!reclaimed.includes(v));
    const victims=active.filter(v=>(v.priority??1)<recipe.priority)
      .sort((a,b)=>(a.priority??1)-(b.priority??1)||(a.startsAt??0)-(b.startsAt??0));
    while(active.length+layers.length>EFFECT_VOICE_BUDGET&&victims.length){
      const victim=victims.shift()!;
      reclaimed.push(victim);
      active=active.filter(v=>v!==victim);
    }
    if(active.length+layers.length>EFFECT_VOICE_BUDGET)return [];
    // Commit reclamation only when the whole recipe fits. A rejected cue must
    // not remove existing beats merely because some weaker tails were found.
    for(const voice of reclaimed){
      if(time>now){try{voice.source.stop(time);voice.endsAt=time;}catch{this.release(voice);}}
      else this.release(voice);
    }
    if(recipe.priority>=3){
      for(const voice of active)if((voice.priority??1)<recipe.priority&&!voice.highMultiplierFire)this.softenTail(voice,time);
    }
    return layers.flatMap(({layer,name})=>{
      const voice=this.recordedCue(name,duration===undefined?layer.duration:Math.min(duration,layer.duration),layer.gain*bounded(strength,1.2),bus,rate*(layer.rate??1),offset+(layer.delay??0),layer);
      if(!voice)return [];voice.semantic=kind;voice.priority=recipe.priority;voice.nominalGain=layer.gain*bounded(strength,1.2);return [voice];
    });
  }
  /** Give a foreground strike room without changing preferences or its bus.
   * Short lower-priority tails fade down; they never recover into a second hit. */
  private softenTail(voice:Voice,time:number):void {
    if((voice.startsAt??0)>time)return; // Preserve a future beat's attack.
    try {
      const param=voice.gain.gain,end=voice.endsAt??time+.1;
      if(end<=time)return;
      if(typeof param.cancelAndHoldAtTime==='function')param.cancelAndHoldAtTime(time);
      else {param.cancelScheduledValues(time);param.setValueAtTime(Math.min(param.value,voice.peak??.1),time);}
      const quiet=Math.min(voice.peak??.1,param.value)*ACCENT_TAIL_FLOOR;
      param.linearRampToValueAtTime(quiet,Math.min(end,time+.015));
      param.linearRampToValueAtTime(0,end);
    } catch { /* The admission budget still bounds a device lacking automation. */ }
  }
  deal(index=0):void {this.cue('deal','sfx',1,Math.floor(bounded(index,14))*.055);}
  cardLand():void {this.cue('land');}
  hoverTick():void {this.cue('hover','ui');}
  coin():void {this.cue('coin','ui');}
  titleBell():void {this.cue('title');}
  titleConfirm():void {if(this.cue('confirm','ui').length)this.duckMusic(.32,.3);}
  curtainOpen():void {this.duckMusic(.4);this.cue('curtain');}
  select():void {if(this.cue('select','ui').length)this.duckMusic(.12,.7);}
  cancel():void {this.cue('cancel','ui');}
  deselect():void {this.cancel();}
  invalid():void {this.cue('invalid','ui');}
  playHand():void {this.duckMusic(.3);this.cue('play');}
  discard():void {this.cue('discard');}
  lastPlayWarning():void {this.cue('lastPlay','ui');}
  resourceSpend(kind:'play'|'discard',remaining:number,amount=1,cost=amount):void {
    if(!['play','discard'].includes(kind)||!Number.isSafeInteger(remaining)||remaining<0||!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(cost)||cost<1)return;
    const last=remaining<cost*2;this.duckMusic(last?.3:.16);
    for(let i=0;i<Math.min(amount,3);i++)this.cue(last?'spendLast':'spend','ui',kind==='play'?1:.85,i*.055);
  }
  sourceCue(kind:ScoreSourceCue,index=0):void {
    if(kind==='card')this.cardScore(index);else if(kind==='character')this.role();else if(kind==='joker')this.joker(index);else if(kind==='retrigger')this.retrigger(index);
    else{this.duckMusic(.2);this.cue(kind==='boss'?'boss':'held');}
  }
  cardScore(index=0):void {this.duckMusic(.14);this.cue('add','sfx',chainRate(index));}
  role():void {this.duckMusic(.4);this.cue('role');}
  joker(chainIndex:number):void {this.duckMusic(.28);this.cue('joker','sfx',1+bounded(chainIndex,6)*.025);}
  multiplier(kind:'add'|'multiply',chainIndex=0):void {this.duckMusic(kind==='multiply'?.4:.2);this.cue(kind==='multiply'?'multiply':'coin','sfx',chainRate(chainIndex));}
  retrigger(chainIndex=0):void {this.duckMusic(.2);this.cue('retrigger','sfx',1+bounded(chainIndex,5)*.025);}
  chanceRoll(kind:'lucky'|'glass'|'joker',hit:boolean):void {this.duckMusic(.2);this.cue(hit?'chanceHit':'chanceMiss','sfx',kind==='glass'?1.15:1);}
  glassBreak():void {this.duckMusic(.3);this.cue('glass');}
  toolUse(family:'tarot'|'planet'|'spectral'|'utility'):void {this.duckMusic(.3);this.cue(family);}
  score(intensity=0):void {this.duckMusic(.4);this.cue(bounded(intensity,2)>0?'key':'award');}
  overkill(tier:1|2|3):void {if(![1,2,3].includes(tier))return;this.duckMusic(.5);this.cue('award','sfx',1+(tier-1)*.025);}
  purchase():void {this.cue('purchase','ui');}
  sale():void {this.cue('sale','ui');}
  reroll():void {this.cue('reroll','ui');}
  rareReveal():void {this.duckMusic(.4);this.cue('reveal');}
  success():void {this.duckMusic(.6);this.cue('success');}
  /** The stage seal lands once: seal body and table, then the closing motif (shang to gong) as its ring. No bell. */
  sealStamp(boss=false,speed:1|2|4=1):void {
    if(!this.cue(boss?'sealBoss':'seal').length)return;
    this.duckMusic(.6);
    this.cue(boss?'motifCloseBoss':'motifCloseTable','sfx',1,0,1,undefined,speed===1?1:.5);
  }
  /** The opening motif, at most once per page load, after the confirm and curtain attacks. */
  openingMotif():void {
    if(this.openingMotifPlayed)return;
    if(this.cue('motifOpen','sfx',1,OPENING_MOTIF_OFFSET).length)this.openingMotifPlayed=true;
  }
  /** A transient committed ending, never a saved result being reopened. */
  failure(cue:FailureCue):void {
    if(!cue||this.failureCues.has(cue))return;this.failureCues.add(cue);if(!this.canPlay('sfx'))return;
    this.duckMusic(.6);this.cue('failure');
  }
}
