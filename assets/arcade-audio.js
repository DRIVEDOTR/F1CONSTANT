/* Ambiance arcade originale : moteur rond et filtré, aucun échantillon constructeur. */
(()=>{'use strict';const url=new URL('../audio/grid-to-victory.mp3',document.currentScript.src).href;
class ArcadeAudio{
constructor(){this.kerbOn=true;this.kerbLevel=0;this.engineOn=true;this.musicOn=true;this.engineVolume=.32;this.musicVolume=.10;this.active=false;this.ctx=null;this.osc=[];this.audio=null;this.cut=0;this.message='';}
static kerbStrength(car,kphPerUnit=1){
 if(!car||car.phase!=='track'||car.finished||car.spin)return 0;
 const speed=Math.abs(car.speed||0)*kphPerUnit,load=Math.max(0,Math.min(4,car.kerbLoad||0));
 return Math.sqrt(load/4)*Math.max(0,Math.min(1,(speed-18)/122));
}
init(){if(this.ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio non pris en charge');this.ctx=new AC();const c=this.ctx;this.engine=c.createGain();this.engine.gain.value=0;this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=900;this.filter.Q.value=.35;const limiter=c.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;this.engine.connect(limiter);limiter.connect(c.destination);this.filter.connect(this.engine);for(const [multiple,level,type]of [[1,.35,'triangle'],[.5,.25,'sine'],[2,.07,'sine'],[3,.025,'sine']]){const o=c.createOscillator(),g=c.createGain();o.type=type;g.gain.value=level;o.connect(g);g.connect(this.filter);o.start();this.osc.push({o,multiple});}const b=c.createBuffer(1,c.sampleRate,c.sampleRate);let smooth=0;for(let i=0;i<b.length;i++){smooth=.9*smooth+.1*(Math.random()*2-1);b.getChannelData(0)[i]=smooth;}const noise=c.createBufferSource();noise.buffer=b;noise.loop=true;const low=c.createBiquadFilter();low.type='lowpass';low.frequency.value=650;this.noiseGain=c.createGain();this.noiseGain.gain.value=0;noise.connect(low);low.connect(this.noiseGain);this.noiseGain.connect(this.engine);noise.start();
const kerbBand=c.createBiquadFilter();kerbBand.type='bandpass';kerbBand.frequency.value=190;kerbBand.Q.value=.7;
this.kerbGain=c.createGain();this.kerbGain.gain.value=0;const pulse=c.createGain();pulse.gain.value=.7;
this.kerbPulse=c.createOscillator();this.kerbPulse.type='sine';this.kerbPulse.frequency.value=18;const depth=c.createGain();depth.gain.value=.3;
this.kerbPulse.connect(depth);depth.connect(pulse.gain);noise.connect(kerbBand);kerbBand.connect(pulse);pulse.connect(this.kerbGain);this.kerbGain.connect(limiter);this.kerbPulse.start();
// Air tools and tyre scrub use filtered noise, with level driven by the current physics step.
this.fx=c.createGain();this.fx.gain.value=0;this.fx.connect(limiter);
this.fxBand=c.createBiquadFilter();this.fxBand.type='bandpass';this.fxBand.frequency.value=1250;this.fxBand.Q.value=1.8;
noise.connect(this.fxBand);this.fxBand.connect(this.fx);
const wrench=c.createOscillator(),level=c.createGain();wrench.type='sawtooth';wrench.frequency.value=132;level.gain.value=0;
wrench.connect(level);level.connect(this.fxBand);wrench.start();this.wrench=wrench;this.toolLevel=level;
this.audio=document.createElement('audio');this.audio.src=url;this.audio.loop=true;this.audio.preload='none';this.audio.setAttribute('playsinline','');this.audio.setAttribute('webkit-playsinline','');this.audio.hidden=true;document.body.append(this.audio);if(location.protocol!=='file:'){this.musicGain=c.createGain();this.musicGain.gain.value=this.musicVolume;this.source=c.createMediaElementSource(this.audio);this.source.connect(this.musicGain);this.musicGain.connect(c.destination);}else this.audio.volume=this.musicVolume;
}
async start(){this.active=true;this.message='';try{try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(_){}this.init();const resume=this.ctx.resume();const play=this.musicOn?this.audio.play():Promise.resolve();await Promise.all([resume,play]);if(!this.active)this.pause();}catch(_){this.message='Son indisponible : touchez de nouveau les commandes audio.';}}
pause(){this.kerbLevel=0;this.active=false;if(this.audio)this.audio.pause();if(this.ctx){const t=this.ctx.currentTime;this.kerbGain.gain.cancelScheduledValues(t);this.kerbGain.gain.setTargetAtTime(0,t,.025);this.engine.gain.cancelScheduledValues(t);this.engine.gain.setTargetAtTime(0,t,.025);this.fx.gain.cancelScheduledValues(t);this.fx.gain.setTargetAtTime(0,t,.012);}}
settings({kerbOn=this.kerbOn,engineOn=this.engineOn,musicOn=this.musicOn,engineVolume=this.engineVolume,musicVolume=this.musicVolume}={}){this.kerbOn=kerbOn;this.engineOn=engineOn;const was=this.musicOn;this.musicOn=musicOn;this.engineVolume=engineVolume;this.musicVolume=musicVolume;if(this.ctx){if(!kerbOn||!engineOn){this.kerbLevel=0;this.kerbGain.gain.cancelScheduledValues(this.ctx.currentTime);this.kerbGain.gain.setTargetAtTime(0,this.ctx.currentTime,.025);}if(this.musicGain)this.musicGain.gain.setTargetAtTime(musicVolume,this.ctx.currentTime,.03);else this.audio.volume=musicVolume;if(!engineOn){this.engine.gain.setTargetAtTime(0,this.ctx.currentTime,.02);this.fx.gain.setTargetAtTime(0,this.ctx.currentTime,.02);}if(!musicOn)this.audio.pause();else if(this.active&&!was)void this.start();}}
update(car,isRunning,kphPerUnit=1){if(!this.ctx||!this.active)return;const c=this.ctx,t=c.currentTime;
this.kerbLevel=isRunning&&this.engineOn&&this.kerbOn?ArcadeAudio.kerbStrength(car,kphPerUnit):0;
this.kerbGain.gain.cancelScheduledValues(t);this.kerbGain.gain.setTargetAtTime(this.engineVolume*.11*this.kerbLevel,t,.035);this.kerbGain.gain.setTargetAtTime(0,t+.25,.04);
this.kerbPulse.frequency.setTargetAtTime(Math.max(12,Math.min(30,12+Math.abs(car.speed||0)*kphPerUnit/20)),t,.08);
const pit=car.phase==='service'?car.pit:null;
const tools=pit?[0,1,2,3].map(i=>F1ArcadeCore.wheelState(pit,i)).filter(w=>w.turning):[];
const blocked=tools.some(w=>w.blocked),tool=tools.length>0;
const scrub=car.phase==='track'?Math.min(1,Math.abs(car.speed)*kphPerUnit/120)*(car.spin?1:car.understeer||0):0;
this.fxBand.frequency.setTargetAtTime(tool?1750:800+scrub*440,t,.02);
this.wrench.frequency.setTargetAtTime(blocked?94:tools[0]?.phase==='loosen'?158:194,t,.02);
this.toolLevel.gain.setTargetAtTime(tool?.20:0,t,.009);
const pulse=tool?(blocked?.45+.45*Math.sin(pit.service*35):.9):0;
this.fx.gain.cancelScheduledValues(t);
this.fx.gain.setTargetAtTime(isRunning&&this.engineOn?this.engineVolume*(pulse+scrub*.69):0,t,.014);
this.fx.gain.setTargetAtTime(0,t+.21,.03);
if(!isRunning||!this.engineOn){this.engine.gain.setTargetAtTime(0,t,.04);return;}const load=car.braking?.18:car.phase==='service'?.1:Math.max(0,Math.min(1,car.throttle||0)),base=36+car.rpm*.021;for(const {o,multiple}of this.osc)o.frequency.setTargetAtTime(base*multiple,t,.06);this.filter.frequency.setTargetAtTime(600+load*650,t,.06);this.noiseGain.gain.setTargetAtTime(.025+Math.abs(car.speed)*.0005+(car.braking?.07:0),t,.05);this.engine.gain.cancelScheduledValues(t);this.engine.gain.setTargetAtTime(this.engineVolume*(.32+load*.50)*(t<this.cut?.45:1),t,.04);this.engine.gain.setTargetAtTime(0,t+.25,.05);}
cue(type,up=true){if(!this.ctx||!this.active||!this.engineOn)return;const c=this.ctx,t=c.currentTime;if(type==='shift'){this.cut=t+.07;return;}const notes=type==='finish'?[392,494,587,784]:type==='go'?[440,660]:type==='tyres'?[330,440]:type==='pass'?[330,392]:type==='spin'?[310,220,150]:[120];for(let i=0;i<notes.length;i++){const o=c.createOscillator(),g=c.createGain();o.type=['contact','spin'].includes(type)?'triangle':'sine';o.frequency.value=notes[i];const start=t+i*.10;g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(this.engineVolume*(type==='contact'?.10:.14),start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+.18);o.connect(g);g.connect(c.destination);o.start(start);o.stop(start+.2);o.onended=()=>{o.disconnect();g.disconnect();};}}
state(){return{kerb:this.kerbOn,kerbLevel:this.kerbLevel,active:this.active,context:this.ctx?.state,engine:this.engineOn,music:this.musicOn,musicPlaying:!!this.audio&&!this.audio.paused,engineVolume:this.engineVolume,musicVolume:this.musicVolume};}
}
window.F1ArcadeAudio=ArcadeAudio;
})();
