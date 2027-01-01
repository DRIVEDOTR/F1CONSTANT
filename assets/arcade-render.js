/* F1 Constant V41 — caméra embarquée aérienne, décor mis en cache et stands animés.
 * Les livrées sont des interprétations Canvas des palettes de la rubrique Écuries.
 * Le décor situe les grands milieux réels ; il ne constitue pas une cartographie.
 */
(()=>{'use strict';
const C=F1ArcadeCore,TAU=Math.PI*2,clamp=C.clamp;
const mix=(hex,amount)=>{hex=/^#[\da-f]{6}$/i.test(hex||'')?hex:'#ec3448';const n=parseInt(hex.slice(1),16),to=amount>0?255:0,a=Math.abs(amount);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v+(to-v)*a).toString(16).padStart(2,'0')).join('');};
function path(points,close=false){const p=new Path2D();points.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));if(close)p.closePath();return p;}
function roadShape(t,extra=0){const p=new Path2D(),count=Math.ceil(t.length/.65);for(const side of [-1,1]){for(let n=0;n<count;n++){const s=(side<0?n:count-1-n)*t.length/count,q=C.pose(t,s,side*(C.roadHalfWidth(t,s)+extra));if(n===0)p.moveTo(q.x,q.y);else p.lineTo(q.x,q.y);}p.closePath();}return p;}
function roadSurface(c,t,r){const T=theme(t.id);c.fillStyle=T.city?'#b1b2a2':'#9ba987';c.fill(r.shoulder);c.fillStyle='#eeeede';c.fill(r.kerb);c.save();c.clip(r.kerb);c.strokeStyle='#de3339';c.lineCap='butt';c.lineJoin='round';c.lineWidth=t.width+4;c.setLineDash([2.35,2.35]);c.stroke(r.road);c.restore();c.fillStyle='#f6f2df';c.fill(r.edge);c.fillStyle=r.paving||(T.night?'#626e78':'#424b50');c.fill(r.asphalt);if(r.wetness>0){c.fillStyle='rgba(110,156,175,'+(r.wetness*.18)+')';c.fill(r.asphalt);}}
function round(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
function line(c,x1,y1,x2,y2,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
const TEAM_STYLES={
 ferrari:{body:'#db1737',accent:'#ffda35',secondary:'#f5f1e9',pattern:'ferrari'},
 mclaren:{body:'#ff8700',accent:'#101a23',secondary:'#d8edf0',pattern:'mclaren'},
 mercedes:{body:'#aebcbe',accent:'#00dbbd',secondary:'#152d31',pattern:'mercedes'},
 redbull:{body:'#152550',accent:'#f7d42c',secondary:'#e3243d',pattern:'redbull'},
 racingbulls:{body:'#f3f3ed',accent:'#2d56cf',secondary:'#e63343',pattern:'racingbulls'},
 williams:{body:'#2872e2',accent:'#f3f4e8',secondary:'#113579',pattern:'williams'},
 astonmartin:{body:'#007665',accent:'#c5f34b',secondary:'#123a3c',pattern:'astonmartin'},
 haas:{body:'#e3e6e5',accent:'#eb343c',secondary:'#293138',pattern:'haas'},
 audi:{body:'#bfc5c8',accent:'#f32940',secondary:'#262b30',pattern:'audi'},
 alpine:{body:'#1688cf',accent:'#f485c2',secondary:'#172b40',pattern:'alpine'},
 cadillac:{body:'#343d47',accent:'#d9d5cf',secondary:'#111c26',pattern:'cadillac'}
};
function teamStyle(team,color){const raw=typeof team==='string'?team:team?.id||team?.teamId||team?.name||'',id=String(raw).toLowerCase().replace(/[^a-z]/g,'').replace('redbullracing','redbull').replace('haasfteam','haas');const known=TEAM_STYLES[id];return known||{body:color||'#ec3448',accent:'#e8edef',secondary:mix(color||'#ec3448',-.5),pattern:'custom'};}
function bodyPath(c){c.beginPath();c.moveTo(96,-3);c.bezierCurveTo(58,-6,30,-11,19,-13);c.bezierCurveTo(10,-17,9,-30,-11,-30);c.bezierCurveTo(-35,-31,-43,-13,-76,-9);c.lineTo(-87,-5);c.lineTo(-87,5);c.lineTo(-76,9);c.bezierCurveTo(-43,13,-35,31,-11,30);c.bezierCurveTo(9,30,10,17,19,13);c.bezierCurveTo(30,11,58,6,96,3);c.closePath();}
function livery(c,s){c.save();bodyPath(c);c.clip();c.fillStyle=s.accent;
 switch(s.pattern){
 case'mercedes':for(const side of [-1,1]){c.beginPath();c.moveTo(-74,side*10);c.lineTo(-24,side*29);c.lineTo(14,side*19);c.lineTo(-10,side*17);c.closePath();c.fill();}line(c,18,0,88,0,2,s.secondary);break;
 case'mclaren':for(const side of [-1,1]){c.beginPath();c.moveTo(-85,side*2);c.lineTo(-13,side*24);c.lineTo(10,side*26);c.lineTo(-26,side*29);c.lineTo(-85,side*8);c.closePath();c.fill();}c.fillRect(-34,-4,26,8);break;
 case'redbull':c.fillRect(33,-10,67,20);c.fillStyle=s.secondary;c.fillRect(-80,-6,56,12);for(const side of [-1,1])line(c,-32,side*23,13,side*13,4,s.secondary);break;
 case'racingbulls':c.fillRect(-85,-9,165,18);for(const side of [-1,1])line(c,-60,side*12,5,side*29,8,s.accent);line(c,37,0,80,0,2,s.secondary);break;
 case'astonmartin':for(const side of [-1,1])line(c,-61,side*11,21,side*17,2.5,s.accent);c.fillRect(45,-1,43,2);break;
 case'haas':c.fillRect(-82,-8,95,16);for(const side of [-1,1])line(c,-43,side*23,12,side*16,10,s.secondary);c.fillRect(30,-3,60,6);break;
 case'alpine':for(const side of [-1,1]){c.beginPath();c.moveTo(-67,side*9);c.lineTo(-25,side*30);c.lineTo(11,side*26);c.lineTo(-9,side*10);c.closePath();c.fill();}line(c,30,0,80,0,2,s.accent);break;
 case'audi':c.fillRect(-84,-7,65,14);c.fillRect(24,-12,20,24);for(const side of [-1,1])line(c,-57,side*18,12,side*24,9,s.secondary);break;
 case'williams':line(c,-80,-3,88,-3,2.7,s.accent);line(c,-80,3,88,3,2.7,s.accent);for(const side of [-1,1])line(c,-43,side*25,13,side*18,8,s.secondary);break;
 case'cadillac':c.fillRect(-80,-5,168,10);for(const side of [-1,1])line(c,-54,side*18,12,side*22,5,s.accent);break;
 default:for(const side of [-1,1])line(c,-56,side*15,24,side*12,2,s.secondary);c.fillRect(33,-1.4,55,2.8);
 }c.restore();}
function wheel(c,x,side,tyre,steer=0,offset=0,spin=0,braking=false){const y=side*(38+offset),rear=x<0,w=rear?33:29,h=rear?17:15;c.save();c.translate(x,y);if(!rear)c.rotate(steer*.24);const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#070c11');g.addColorStop(.32,'#454c52');g.addColorStop(.55,'#20262d');g.addColorStop(1,'#050a0f');round(c,-w/2,-h/2,w,h,3,g,'#03090e');if(tyre==='#58d194'||tyre==='#58a9f5')for(const yy of [-h*.3,0,h*.3])line(c,-w*.42,yy,w*.42,yy,1.4,'#080c11');line(c,-w*.36,-h*.46,w*.36,-h*.46,1.75,tyre);line(c,-w*.36,h*.46,w*.36,h*.46,1.75,tyre);c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,3);c.clip();if(tyre==='#58a9f5')for(let i=-3;i<4;i++){const xx=i*7+spin%7;for(const d of [-1,1])line(c,xx-2,0,xx+1,d*h*.38,1.2,'#0c1012');}c.restore();if(braking){c.fillStyle='#ff7830';c.beginPath();c.ellipse(0,-side*h*.34,5,1.8,0,0,TAU);c.fill();}c.restore();}
const wheelState=(pit,i)=>C.wheelState(pit,i);
function carArt(c,color,number=1,tyre='#f6d45b',o={}){
 const s=teamStyle(o.team,color);color=s.body;c.save();c.lineJoin='round';c.lineCap='round';c.shadowColor='#06101590';c.shadowBlur=6;c.shadowOffsetX=2;c.shadowOffsetY=4;round(c,-78,-27,156,54,16,'#111a23');c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
 // Les triangles rejoignent les porte-moyeux ; les roues restent distinctes de la coque.
 let i=0;for(const ax of [-58,57])for(const side of [-1,1]){line(c,ax-15,side*13,ax,side*35,2.2,'#9dacb6');line(c,ax+16,side*12,ax,side*35,2.2,'#394b57');line(c,ax+6,side*8,ax+2,side*35,1.3,'#cfdae0');if(!o.noWheels){const ws=o.pit?wheelState(o.pit,i):null;wheel(c,ax+(ws?.phase==='remove'?-29*ws.progress:ws?.phase==='fit'?29*(1-ws.progress):0),side,ws?(ws.new?o.newTyre:o.oldTyre):tyre,o.steer,ws?.offset||0,o.spin||0,o.braking);}i++;}
 c.fillStyle='#1c2931';c.beginPath();c.moveTo(-85,-22);c.lineTo(-36,-33);c.quadraticCurveTo(14,-30,29,-14);c.lineTo(67,-8);c.lineTo(67,8);c.lineTo(29,14);c.quadraticCurveTo(14,30,-36,33);c.lineTo(-85,22);c.closePath();c.fill();for(let y=-20;y<=20;y+=7)line(c,-96,y,-75,y,1.8,'#75838b');
 line(c,-78,-11,-88,-23,3,'#303e4a');line(c,-78,11,-88,23,3,'#303e4a');for(let k=0;k<3;k++)round(c,-100+k*5,-35,5,70,1,k===1?s.accent:'#15212d');round(c,-101,-37,17,3,1,color);round(c,-101,34,17,3,1,color);
 for(let k=0;k<3;k++){c.beginPath();c.moveTo(97-k*5,-42+k*2);c.bezierCurveTo(78-k*3,-24,86-k*3,-8,86-k*3,0);c.bezierCurveTo(86-k*3,8,78-k*3,24,97-k*5,42-k*2);c.lineTo(102-k*5,42-k*2);c.bezierCurveTo(94-k*3,11,94-k*3,-11,102-k*5,-42+k*2);c.closePath();c.fillStyle=k===1?s.accent:k===0?'#111c28':'#66747e';c.fill();}round(c,79,-44,25,3,1,color);round(c,79,41,25,3,1,color);
 const paint=c.createLinearGradient(0,-28,0,28);paint.addColorStop(0,mix(color,-.5));paint.addColorStop(.25,color);paint.addColorStop(.43,mix(color,.32));paint.addColorStop(.52,color);paint.addColorStop(1,mix(color,-.42));bodyPath(c);c.fillStyle=paint;c.fill();c.strokeStyle=mix(color,.4);c.lineWidth=.8;c.stroke();livery(c,s);
 for(const side of [-1,1]){c.fillStyle='#091820';c.beginPath();c.moveTo(4,side*17);c.quadraticCurveTo(-9,side*27,-25,side*22);c.lineTo(-28,side*17);c.closePath();c.fill();line(c,-48,side*12,-30,side*18,1,mix(color,.62));for(let k=0;k<5;k++)line(c,-30-k*3,side*16,-29-k*3,side*23,1.4,'#16252e');}
 // Raised engine cover, undercuts, carbon winglets, cockpit mirrors and camera pod.
 const spine=c.createLinearGradient(0,-10,0,10);
 for(const [u,col] of [[0,mix(color,-.53)],[.32,mix(color,.1)],[.41,mix(color,.52)],[.5,color],[1,mix(color,-.57)]])spine.addColorStop(u,col);
 c.fillStyle=spine;c.beginPath();c.moveTo(-87,0);c.lineTo(-32,-10);c.lineTo(-22,-7);c.lineTo(-22,7);c.lineTo(-32,10);c.closePath();c.fill();
 for(const d of [-1,1]){
  line(c,-84,30*d,-42,33*d,2,'#080c12');line(c,-75,d*11,-38,d*23,1.8,mix(color,.42));
  line(c,7,12*d,16,24*d,1.8,'#0a111c');round(c,13,24*d-4,5,8,2,color,'#161e28');line(c,14,24*d-2,14,24*d+2,1.3,'#c9eeff');
  line(c,39,d*7,83,d*4,1,mix(color,.65));line(c,81,d*36,96,d*39,1.3,s.accent);
  for(let i=0;i<4;i++)line(c,-38+i*3,25*d,-36+i*3,28*d,1.1,'#0b151d');
 }
 round(c,-100,-33,12,66,2,color,'#0f141f');c.save();c.translate(-94,0);c.rotate(Math.PI/2);c.fillStyle=['haas','mercedes','audi','racingbulls'].includes(s.pattern)?'#141923':'#fff';c.font='900 7px system-ui';c.textAlign='center';c.fillText(s.pattern==='custom'?'CONSTANT':String(s.pattern).toUpperCase(),0,2.6,58);c.restore();
 c.fillStyle='#030c12';c.beginPath();c.ellipse(0,0,22,11,0,0,TAU);c.fill();c.strokeStyle='#a1adb6';c.lineWidth=1;c.stroke();const helmetColor=o.helmet?.base||'#efc739',helmetAccent=o.helmet?.accent||'#ffffff',helmet=c.createRadialGradient(-6,-3,1,-5,0,10);helmet.addColorStop(0,mix(helmetColor,.55));helmet.addColorStop(.55,helmetColor);helmet.addColorStop(1,mix(helmetColor,-.5));c.fillStyle=helmet;c.beginPath();c.ellipse(-4,0,10,8.5,0,0,TAU);c.fill();c.save();c.beginPath();c.ellipse(-4,0,10,8.5,0,0,TAU);c.clip();line(c,-13,-3,3,-3,2,helmetAccent);line(c,-13,3,3,3,1.5,helmetAccent);c.restore();line(c,2,-6,2,6,3.4,'#10202d');
 // Halo : deux branches courbes fixées derrière le pilote et un montant central avant.
 c.strokeStyle='#182a34';c.lineWidth=3.4;c.beginPath();c.moveTo(-15,-10);c.bezierCurveTo(-9,-17,14,-15,15,0);c.bezierCurveTo(14,15,-9,17,-15,10);c.stroke();line(c,15,0,27,0,3.4,'#182a34');c.strokeStyle='#7b8a92';c.lineWidth=.7;c.beginPath();c.moveTo(-13,-11);c.bezierCurveTo(-5,-15,12,-11,14,-2);c.stroke();line(c,-23,-7,-23,7,3,'#1c2932');round(c,-30,-4,7,8,1,s.accent);c.fillStyle=['racingbulls','haas','audi','mercedes'].includes(s.pattern)?'#15212c':'#fff8ec';c.font='900 9px system-ui';c.textAlign='center';c.save();c.translate(44,0);c.rotate(Math.PI/2);c.fillText(String(number).padStart(2,'0'),0,3);c.restore();c.fillStyle=o.braking?'#ff4356':'#a82c39';c.fillRect(-105,-3,3,6);c.restore();
}
function sprite(color,number,tyre,team,helmet){const b=document.createElement('canvas');b.width=480;b.height=240;const c=b.getContext('2d');c.translate(240,120);c.scale(2,2);carArt(c,color,number,tyre,{team,helmet,noWheels:true});return b;}
function theme(id){const desert=['bahrain','jeddah','lusail','yas-marina','las-vegas'].includes(id),city=['monaco','baku','singapore','madrid','miami','las-vegas'].includes(id),forest=['monza','spa','spielberg','suzuka','montreal','melbourne','hungaroring','interlagos'].includes(id),night=['singapore','las-vegas','jeddah','lusail','bahrain','yas-marina'].includes(id);return{desert,city,forest,night,twilight:id==='yas-marina',ground:night?'#263842':desert?'#c6b793':city?'#929d98':'#749663',light:night?'#40505b':desert?'#ded1ae':'#99b47b',dark:night?'#101e2c':desert?'#ad9c75':'#527851'};}

class Renderer{
 constructor(canvas){this.kerbFeedbackOn=true;this.reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');this.canvas=canvas;this.ctx=canvas.getContext('2d');this.spriteCache=new Map();this.v=null;this.scene=null;this.trails=[];this.frame=0;this.fixedBearing=false;this.guide=true;this.pitView='3d';this.zoom=1;this.smoke=[];this.effectAt=0;this.effectEmission=0;this.visualRandom=C.random(392);this.camera=null;this.track=null;this.lastTime=null;}
 resize(track){const b=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2);if(!b.width||!b.height)return false;const key=[track.id,b.width,b.height,d].join(':');if(this.key===key&&this.track===track)return true;this.key=key;this.canvas.width=Math.round(b.width*d);this.canvas.height=Math.round(b.height*d);this.v={w:b.width,h:b.height,d,s:1,a:0,co:1,si:0,x:0,y:0};if(this.track!==track||!this.scene){this.track=track;this.buildScene(track);this.trails=[];this.camera=null;this.lastTime=null;}return true;}
 // Repeatable, world-locked material tiles. Only the visible area is sampled at render time.
 material(seed,base,noise,scale,kind){
  const n=384,b=document.createElement('canvas');b.width=b.height=n;
  const c=b.getContext('2d'),rng=C.random(seed),data=c.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const j=4*(y*n+x),v=(rng()+rng()-1)*noise+Math.sin(y*TAU/n*6)*2+Math.cos((x+y)*TAU/n)*3;
   for(let i=0;i<3;i++)data.data[j+i]=base[i]+v;
   data.data[j+3]=255;
  }
  c.putImageData(data,0,0);
  if(kind==='road'){
   for(let i=0;i<2200;i++){const x=rng()*n,y=rng()*n;c.fillStyle=i%2?'#191b243b':'#eee7e426';c.fillRect(x,y,rng()*1.8,.85);}
  }
  const pattern=this.ctx.createPattern(b,'repeat');pattern.setTransform(new DOMMatrix().scale(scale));return pattern;
 }
 prepareDetails(t){
  const T=theme(t.id),rng=C.random(C.seedOf(t.id+'-60'));
  this.paving=this.material(63,T.night?[77,84,97]:[69,72,78],20,.11,'road');

  this.gravel=this.material(91,T.night?[79,87,98]:[181,159,125],68,.094,'gravel');
  this.rail=[];this.stands=[];this.foliage=[];
  if(!T.city&&!T.desert){
   this.trees=Array.from({length:5},(_,i)=>{
    const b=document.createElement('canvas');b.width=b.height=196;const c=b.getContext('2d');
    const blob=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
    for(let i=0;i<60;i++){
     const a=rng()*TAU,r=rng()*61;blob(96+r*Math.cos(a),96+r*Math.sin(a),20,'#0e201f19');
    }
    for(let j=0;j<90;j++){
     const a=rng()*TAU,r=(1-j/95)**.55*61,x=80+Math.cos(a)*r,y=80+Math.sin(a)*r;
     const g=c.createRadialGradient(x-5,y-6,1,x,y,17);
     g.addColorStop(0,mix(['#6c8c42','#618f47','#497b43','#749348','#537332'][i],rng()*.23));
     g.addColorStop(1,'#183628');blob(x,y,13+rng()*6,g);
    }
    for(let j=0;j<1200;j++){
     const a=rng()*TAU,r=Math.sqrt(rng())*68;
     blob(78+Math.cos(a)*r,78+Math.sin(a)*r,.6+rng()*2,rng()<.5?'#b0c67240':'#0d240e3a');
    }
    return b;
   });
  }else this.trees=null;
  const nearPit=q=>{for(let i=0;i<t.pit.points.length;i+=3){const p=t.pit.points[i];if((p.x-q.x)**2+(p.y-q.y)**2<18**2)return true;}return false;};
  for(const side of [-1,1]){
   const edge=[],rubber=[],runoff=[];
   const count=Math.ceil(t.length/2.5);
   for(let i=0;i<count;i++){
    const s=i*t.length/count,turn=C.angle(C.at(t,s+15).a-C.at(t,s-15).a);
    const extra=clamp(-turn*side*6,0,6),w=C.roadHalfWidth(t,s);
    const q=C.pose(t,s,side*(w+6.6+extra));
    edge.push(q);rubber.push(C.pose(t,s,C.idealLane(t,s)+side*1.21));
    runoff.push(C.pose(t,s,side*(w+2+extra*.68)));
   }
   const rail=new Path2D();
   for(let i=0;i<edge.length;i++){
    const q=edge[i],z=edge[(i+1)%edge.length];
    if(nearPit(q)||Math.hypot(q.x-z.x,q.y-z.y)>6)continue;
    rail.moveTo(q.x,q.y);rail.lineTo(z.x,z.y);
   }
   this.rail.push({rail,rubber:path(rubber,true),runoff:path(runoff,true)});
   for(let s=-124;s<t.length-124;s+=34){
    const q=C.pose(t,s,side*27);
    if(nearPit(q)||Math.abs(C.angle(C.at(t,s+17).a-C.at(t,s-17).a))>.38)continue;
    if(s>25&&rng()>.44)continue;
    if(t.points.some(p=>(p.x-q.x)**2+(p.y-q.y)**2<22**2))continue;
    this.stands.push({...q,side,variant:Math.floor(rng()*3)});
   }
  }
  if(this.trees){
   for(let s=0;s<t.length;s+=6)for(const d of [-1,1]){
    const q=C.pose(t,s,d*(32+rng()*28)),size=9+rng()*17;
    if(nearPit(q)||t.points.some(p=>(p.x-q.x)**2+(p.y-q.y)**2<(23+size*.4)**2))continue;
    if(this.stands.some(p=>(p.x-q.x)**2+(p.y-q.y)**2<24**2))continue;
    if(this.waterPaths.some(path=>this.hit.isPointInPath(path,q.x,q.y)))continue;
    this.foliage.push({...q,size,i:Math.floor(rng()*5)});
   }
  }
  this.crowds=Array.from({length:3},(_,i)=>{
   const b=document.createElement('canvas');b.width=448;b.height=168;const c=b.getContext('2d');
   const accent=['#e53731','#208bbd','#fbac33'][i];
   c.fillStyle='#18252e';c.fillRect(0,0,448,168);
   for(let j=0;j<7;j++){
    const y=18+j*19;line(c,0,y,448,y,15,'#59626a');line(c,0,y-6,448,y-6,2,'#b3b7b9');
    for(let k=0;k<37;k++){
     if(k%12===0||rng()<.07)continue;
     const x=k*12+rng()*4,dy=y+rng()*4;
     round(c,x-4,dy-5,11,12,4,'#121721cc');
     round(c,x-5,dy-6,10,9,3,[accent,accent,'#f8f2e7','#f1b331','#263f6b','#191d2d','#e04943','#fff'][Math.floor(rng()*8)]);
     round(c,x-3,dy-2,6,6,3,rng()<.5?'#40292a':'#dca47c');
    }
   }
   for(let k=0;k<4;k++){c.fillStyle='#c1c5c6';c.fillRect(k*144,0,5,148);}
   c.fillStyle='#20262e';c.fillRect(0,140,448,28);c.fillStyle=accent;c.fillRect(0,165,448,3);
   c.font='italic 900 18px system-ui';c.fillStyle='white';c.textAlign='center';c.fillText('CONSTANT    /    WORLD RACING',224,161);
   return b;
  });
 }
 surroundings(c,t){
  const T=theme(t.id);
  c.save();c.lineJoin='round';c.lineCap='round';
  c.lineWidth=t.width+31;c.strokeStyle=T.night?'#263c43':T.desert?'#bfa67f':T.city?'#949b96':'#638946';c.stroke(this.road);
  for(const r of this.rail){
   c.lineWidth=7.8;c.strokeStyle=T.city?'#747f88':this.gravel;c.stroke(r.runoff);
   c.lineWidth=3.8;c.strokeStyle=T.city?'#216377':T.desert?'#377894':'#318461';c.stroke(r.runoff);
   c.lineWidth=.21;c.strokeStyle='#e2ebda';c.stroke(r.runoff);
   c.save();c.translate(.45,.7);c.strokeStyle='#1120247a';c.lineWidth=1.3;c.stroke(r.rail);c.restore();
   for(const [w,col] of [[.98,'#212b33'],[.7,'#c9ced1'],[.21,'#647177']]){c.lineWidth=w;c.strokeStyle=col;c.stroke(r.rail);}
   c.lineCap='butt';c.setLineDash([.23,2.1]);c.lineWidth=1.3;c.strokeStyle='#343d47';c.stroke(r.rail);c.setLineDash([]);
  }
  const R=Math.hypot(this.v.w,this.v.h)*.85/this.v.s+20;
  for(const q of this.foliage){
   if(Math.abs(q.x-this.cameraFocus.x)>R||Math.abs(q.y-this.cameraFocus.y)>R)continue;
   c.drawImage(this.trees[q.i],q.x-q.size*.45,q.y-q.size*.45,q.size,q.size);
  }
  for(const q of this.stands){
   const z=this.screen(q),margin=this.v.s*23;
   if(z.x < -margin||z.y < -margin||z.x>this.v.w+margin||z.y>this.v.h+margin)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a+(q.side>0?Math.PI:0));
   c.fillStyle='#16243275';c.fillRect(-15,-4,33,12);c.drawImage(this.crowds[q.variant],-16,-6,32,12);c.restore();
  }
  c.restore();
 }
 guidance(race){
  const p=race.player,t=race.track,c=this.ctx;
  if(!this.guide||p.rejoining||p.phase!=='track'||p.finished||p.spin||p.speed<0||race.state!=='racing')return;
  const pit=p.pitRequested&&p.pitEntry-p.s<155;
  const start=Math.ceil((p.s+6)/4)*4;
  for(let s=start;s<p.s+110;s+=4){
   if(pit&&s>=p.pitEntry)break;
   const lane=d=>pit?C.idealLane(t,d)*clamp((p.pitEntry-d)/90,0,1)+t.pit.lane*(1-clamp((p.pitEntry-d)/90,0,1)):C.idealLane(t,d);
   const q=C.pose(t,s,lane(s)),next=C.pose(t,s+2,lane(s+2));
   const forecast=C.cornerAdvice(race,p,s);
   c.save();c.translate(q.x,q.y);c.rotate(Math.atan2(next.y-q.y,next.x-q.x));
   c.globalAlpha=clamp((s-p.s)/13,.36,.78);c.beginPath();c.moveTo(-.65,-.87);c.lineTo(.18,0);c.lineTo(-.65,.87);
   c.lineWidth=.57;c.strokeStyle='#142632ad';c.stroke();c.lineWidth=.33;c.strokeStyle=pit?'#72cbff':forecast.brake?'#ff5448':forecast.ease?'#ffcd57':'#7cfbc0';c.stroke();c.restore();
  }
 }
 cameraPlan(race){
  const p=(race.player.finished&&race.state==='racing'?race.followFinish()?.car||race.standings().find(c=>!c.finished):null)||race.player;
  const t=race.track,v=this.v,dt=this.lastTime===null?1/60:clamp(race.time-this.lastTime,0,.065);this.lastTime=race.time;
  // Magnification and framing depend solely on the viewport and manual slider.
  // Never bank towards the steering angle or the manoeuvre into a service bay.
  const fixed=this.fixedBearing,base=clamp(Math.min(v.w*.119,v.h*.116),32,82);
  v.s=base/t.carLength*clamp(Number(this.zoom)||1,.6,1.8);
  const road=p.pit?t.pit:t,s=p.pit?p.pit.distance:p.s,current=C.at(road,s).a;
  const tangent=d=>C.angle(C.at(road,s+d).a-current);
  const heading=current+(tangent(-18)+2*tangent(-8)+3*tangent(9)+2*tangent(19))/10;
  const targetA=-Math.PI/2-(fixed?C.at(t,0).a:heading);
  const blend=d=>clamp(1-d/32,0,1);
  const lateral=p.pit?p.pit.lateral+blend(s)*p.pit.entryLane+blend(t.pit.length-s)*(p.pit.avoid||t.pit.lane):p.lane;
  if(!this.camera||this.camera.race!==race){
   this.camera={a:targetA,race,dx:0,dy:0};this.pitWasActive=false;this.pitEndAt=-Infinity;this.pitSnapshot=null;
   this.trails=[];this.smoke=[];this.effectAt=race.time;this.effectEmission=0;
  }
  const cam=this.camera,amplitude=fixed?0:.43;
  const decay=1-Math.exp(-dt*5.2);
  cam.dx+=(Math.sin(current)*lateral*amplitude-cam.dx)*decay;
  cam.dy+=(-Math.cos(current)*lateral*amplitude-cam.dy)*decay;
  const center={x:p.x+cam.dx,y:p.y+cam.dy};this.cameraFocus=center;
  const difference=C.angle(targetA-cam.a);
  cam.a+=fixed?difference:clamp(difference*(1-Math.exp(-dt*9.4)),-dt*3.1,dt*3.1);
  v.a=cam.a;v.co=Math.cos(cam.a);v.si=Math.sin(cam.a);
  v.x=v.w*.5-(center.x*v.co-center.y*v.si)*v.s;
  v.y=v.h*(fixed?.5:.642)-(center.x*v.si+center.y*v.co)*v.s;
 }
 worldTransform(c){const v=this.v;c.setTransform(v.d*v.s*v.co,v.d*v.s*v.si,-v.d*v.s*v.si,v.d*v.s*v.co,v.x*v.d,v.y*v.d);}
 screen(p){const v=this.v;return{x:v.x+(p.x*v.co-p.y*v.si)*v.s,y:v.y+(p.x*v.si+p.y*v.co)*v.s};}
 world(x,y){if(!this.v)return{x:0,y:0};const b=this.canvas.getBoundingClientRect(),v=this.v,px=(x-b.left-v.x)/v.s,py=(y-b.top-v.y)/v.s;return{x:px*v.co+py*v.si,y:-px*v.si+py*v.co};}
 recover(){if(this.scene){this.scene.width=1;this.scene.height=1;}this.scene=null;this.track=null;this.key=null;this.camera=null;this.lowMemory=true;this.ctx=this.canvas.getContext('2d');}
 buildScene(t){if(this.scene){this.scene.width=1;this.scene.height=1;}const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700,textureMax=this.lowMemory?1280:mobile?2048:3072;const margin=400,b=t.bounds,T=theme(t.id),scale=Math.min(mobile?1.6:2.5,textureMax/Math.max(b.maxX-b.minX+margin*2,b.maxY-b.minY+margin*2));this.sceneBounds={x:b.minX-margin,y:b.minY-margin,w:b.maxX-b.minX+margin*2,h:b.maxY-b.minY+margin*2,scale};const B=this.sceneBounds;this.scene=document.createElement('canvas');this.scene.width=Math.ceil(B.w*scale);this.scene.height=Math.ceil(B.h*scale);const c=this.scene.getContext('2d');c.setTransform(scale,0,0,scale,-B.x*scale,-B.y*scale);c.fillStyle=T.ground;c.fillRect(B.x,B.y,B.w,B.h);this.road=path(t.points,true);this.asphalt=roadShape(t,-.4);this.edge=roadShape(t,.15);this.kerb=roadShape(t,.65);this.shoulder=roadShape(t,1.2);this.pitRoad=path(t.pit.points);this.lamps=[];if(T.night){for(let d=0;d<t.length;d+=t.carLength*8)for(const side of [-1,1])this.lamps.push({...C.pose(t,d,side*t.width*.78),aim:C.at(t,d)});for(let d=0;d<t.pit.length;d+=t.carLength*7){const q=C.at(t.pit,d),offset=t.pit.side*t.carWidth*4;this.lamps.push({x:q.x-Math.sin(q.a)*offset,y:q.y+Math.cos(q.a)*offset,a:q.a,aim:q});}}this.pitGuide=path(t.pit.points.filter((_,i)=>i>t.pit.points.length*.2&&i<t.pit.points.length*.8));const rnd=C.random(C.seedOf(t.id));const near=(x,y)=>{let d=Infinity;for(let i=0;i<t.points.length;i+=7)d=Math.min(d,Math.hypot(t.points[i].x-x,t.points[i].y-y));for(let i=0;i<t.pit.points.length;i+=10)d=Math.min(d,Math.hypot(t.pit.points[i].x-x,t.pit.points[i].y-y));return d;};
 for(let i=0;i<95;i++){const x=B.x+rnd()*B.w,y=B.y+rnd()*B.h,r=30+rnd()*110;c.fillStyle=i%2?T.light+'48':T.dark+'38';c.beginPath();c.ellipse(x,y,r,r*.7,rnd()*3,0,TAU);c.fill();}
 this.waterPaths=[];const geography=document.createElement('canvas');geography.width=this.scene.width;geography.height=this.scene.height;const gc=geography.getContext('2d');gc.setTransform(scale,0,0,scale,-B.x*scale,-B.y*scale);this.paintGeography(gc,t,rnd);gc.globalCompositeOperation='destination-out';gc.lineJoin=gc.lineCap='round';gc.lineWidth=t.width+16;gc.stroke(this.road);gc.lineWidth=t.width*.42+34;gc.stroke(this.pitRoad);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(geography,0,0);c.restore();geography.width=1;geography.height=1;
 const hit=document.createElement('canvas').getContext('2d'),inWater=(x,y)=>this.waterPaths.some(p=>hit.isPointInPath(p,x,y));
 // Le mobilier est peint une fois : aucune recherche d'arbre ou de bâtiment par image.
 for(let i=0;i<1450;i++){const x=B.x+rnd()*B.w,y=B.y+rnd()*B.h;if(near(x,y)<t.width*1.32||inWater(x,y))continue;const urban=T.city;c.save();c.translate(x,y);if(urban&&i%3!==0){c.rotate(Math.floor(rnd()*4)*Math.PI/2);this.building(c,rnd,T);}else if(T.desert){if(i%12===0)this.tree(c,rnd,true);else if(i%4===0){c.fillStyle='#867a5860';c.beginPath();c.ellipse(0,0,3+rnd()*7,2+rnd()*4,rnd()*TAU,0,TAU);c.fill();}}else if(!T.city||i%3===0)this.tree(c,rnd,['melbourne','miami'].includes(t.id));c.restore();}
 if(T.city){for(let s=8;s<t.length;s+=25){for(const side of [-1,1]){const q=C.pose(t,s,side*(t.width*1.6+12+rnd()*14));if(near(q.x,q.y)<t.width*1.4||inWater(q.x,q.y))continue;c.save();c.translate(q.x,q.y);c.rotate(q.a);this.building(c,rnd,T);c.restore();}}}
 for(let distance=20;distance<t.length;distance+=90){const q=C.pose(t,distance,t.width*1.15);if(near(q.x,q.y)<t.width*.85||inWater(q.x,q.y))continue;c.save();c.translate(q.x,q.y);c.rotate(q.a);round(c,-7,-3,14,6,1,'#203741');line(c,-6,-2,6,-2,.6,'#d4ddcf');c.fillStyle='#e8d695';c.font='700 3px system-ui';c.textAlign='center';c.fillText('F1 CONSTANT',0,1);line(c,-8,7,8,7,.8,'#7e8989');c.restore();}
 for(let distance=0;distance<t.length;distance+=16){for(const side of [-1,1]){const q=C.pose(t,distance,side*t.width*.94);if(near(q.x,q.y)<t.width*.78||inWater(q.x,q.y))continue;c.save();c.translate(q.x,q.y);c.rotate(q.a);line(c,-5,0,5,0,.8,'#8e9b9c');line(c,-5,1.4,5,1.4,.45,'#d4d9ce');line(c,0,0,0,2.5,.65,'#64747a');c.restore();}}
 const road=this.road,pit=this.pitRoad;c.lineJoin=c.lineCap='round';c.strokeStyle='#e6e6cc';c.lineWidth=t.width*.42+2;c.stroke(pit);roadSurface(c,t,this);
 // Trait blanc de rive, gomme et texture légère, sans modifier le tracé.
 c.strokeStyle='#88969a35';c.lineWidth=.45;for(let s=0;s<t.length;s+=5){const q=C.pose(t,s,(rnd()-.5)*t.width*.8);line(c,q.x,q.y,q.x+Math.cos(q.a)*2,q.y+Math.sin(q.a)*2,.45,'#a2a8a528');}for(let s=0;s<t.length;s+=18){if(t.bends[Math.floor(s/t.step)%t.points.length]<.008)continue;c.strokeStyle='#10192348';c.lineWidth=1.7;c.stroke(path([0,5,10,15].map(z=>C.pose(t,s+z,-t.width*.10))));}
 c.strokeStyle=T.night?'#626e78':'#424b50';c.lineWidth=t.width*.42;c.stroke(pit);c.strokeStyle='#f4db7890';c.lineWidth=.8;c.setLineDash([3,4]);c.stroke(this.pitGuide);c.setLineDash([]);
 for(let n=0;n<22;n++){const q=C.pose(t,-(1+n*.75)*t.carLength,(n%2?1:-1)*t.width*.22);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.strokeStyle='#d5e1df8a';c.lineWidth=.9;line(c,t.carLength*.5,-t.carWidth*.65,t.carLength*.5,t.carWidth*.65,c.lineWidth,'#d5e1df8a');c.fillStyle='#d5e1df';c.font='600 '+(t.carWidth*.5)+'px Arial, sans-serif';c.textAlign='center';c.fillText(n===0?'P1':String(n+1),t.carLength*.68,0);c.restore();}
 const q=C.at(t,0);c.save();c.translate(q.x,q.y);c.rotate(q.a);const cell=t.width/10;for(let x=0;x<2;x++)for(let y=0;y<10;y++){c.fillStyle=(x+y)%2?'#eef0e6':'#14212a';c.fillRect(x*cell,-t.width/2+y*cell,cell,cell);}c.restore();
 for(let s=t.length*.10;s<t.length;s+=t.length*.20){const q=C.pose(t,s,t.width*2);if(near(q.x,q.y)<t.width*1.25||inWater(q.x,q.y))continue;c.save();c.translate(q.x,q.y);c.rotate(q.a);round(c,-32,-15,65,30,1,'#243b3255');round(c,-32,-15,61,25,1,'#dce3db');for(let i=0;i<5;i++){c.fillStyle=i%2?'#7b9292':'#b9c7c2';c.fillRect(-29,-12+i*4,55,3);for(let j=0;j<22;j++){c.fillStyle=['#e8b257','#e4e4d8','#ad6262','#40566f'][Math.floor(rnd()*4)];c.fillRect(-28+j*2.5,-11+i*4,1.2,1.4);}}c.restore();}
 if(T.city||T.night){for(let s=0;s<t.length;s+=38){const q=C.pose(t,s,t.width*.75);c.save();c.translate(q.x,q.y);if(T.night){c.fillStyle='#f0e9ab20';c.beginPath();c.arc(0,0,18,0,TAU);c.fill();c.fillStyle='#e5eacb';c.fillRect(-1,-1,2,2);}else{c.fillStyle='#bcc7c9';c.fillRect(-.7,-.7,1.4,1.4);}c.restore();}}
 this.paintLandmarks(c,t);this.buildMinimap(t);this.prepareRoad(t,rnd);this.hit=hit;this.prepareDetails(t);
 }
 prepareRoad(t,rnd){
  this.edgePaths=[-1,1].map(side=>path(t.points.map((_,i)=>C.pose(t,i*t.step,side*(t.width/2-1.3))),true));
  this.roadGrain=new Path2D();for(let d=0;d<t.length;d+=5){const q=C.pose(t,d,(rnd()-.5)*t.width*.8);this.roadGrain.moveTo(q.x,q.y);this.roadGrain.lineTo(q.x+Math.cos(q.a)*2,q.y+Math.sin(q.a)*2);}
  this.rubber=new Path2D();for(let d=0;d<t.length;d+=18){if(t.bends[Math.floor(d/t.step)%t.points.length]<.008)continue;[0,5,10,15].forEach((z,i)=>{const q=C.pose(t,d+z,-t.width*.10);if(!i)this.rubber.moveTo(q.x,q.y);else this.rubber.lineTo(q.x,q.y);});}
 }
 pitSurface(c,t){
  const road=t.pit,side=road.side;
  if(this.access!==road){
   this.access=road;
   const stroke=(start,end,offset)=>{
    const pts=[];
    for(let d=start;d<end;d+=.9)pts.push(C.pose(road,d,offset));
    pts.push(C.pose(road,end,offset));return path(pts);
   };
   this.lanePaint=stroke(0,road.length,-side*4.4);
   this.outsideLine=stroke(0,road.length,side*4.78);
   this.laneBarrier=stroke(road.serviceFrom+3,road.serviceTo-4,-side*6.4);
   this.garageLane=stroke(road.serviceFrom-12,road.serviceTo+10,side*8.15);
   this.boxLine=stroke(road.serviceFrom-11,road.serviceTo+8,side*4.46);
   this.boxWall=stroke(road.serviceFrom+2,road.serviceTo,side*14);
  }
  c.save();
  c.lineCap='butt';c.lineJoin='round';
  const stroke=(p,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke(p);};
  stroke(this.garageLane,11,'#767e82');
  stroke(this.pitRoad,10.4,this.paving);
  stroke(this.pitRoad,9.95,'#8daaba24');
  stroke(this.pitRoad,3.8,'#0e111a17');
  stroke(this.outsideLine,.34,'#f3f5e8');
  stroke(this.garageLane,9,'#929ba2');
  stroke(this.garageLane,5.1,'#515c6499');
  stroke(this.lanePaint,.7,'#222932');
  stroke(this.lanePaint,.38,'#f8f6df');
  stroke(this.laneBarrier,1.9,'#141e24');
  stroke(this.laneBarrier,1.18,'#d7e0e0');
  stroke(this.laneBarrier,.44,'#758087');
  stroke(this.boxWall,3.8,'#232e37');
  stroke(this.boxWall,2.4,'#adb5bc');
  stroke(this.boxLine,.3,'#fcf9eb');c.setLineDash([2.5,1.5]);
  stroke(this.laneBarrier,.22,'#20272f');stroke(this.boxLine,.46,'#ffc252');c.setLineDash([]);
  for(const d of [15,road.length-18]){
   const q=C.at(road,d);c.save();c.translate(q.x,q.y);c.rotate(Math.PI/2+q.a);
   c.textAlign='center';c.font='900 2.4px Arial';c.fillStyle='#fffbdf';c.fillText(d===15?'PIT':'OUT',0,1,6.8);c.restore();
  }
  if(this.paddockTrack!==t){
   const b=t.bounds,mask=new Path2D();mask.rect(b.minX-500,b.minY-500,b.maxX-b.minX+1000,b.maxY-b.minY+1000);mask.addPath(this.kerb);
   this.paddockMask=mask;this.paddockTrack=t;
  }
  c.clip(this.paddockMask,'evenodd');
  for(const [i,box] of this.pitBoxes.entries()){
   const q=C.at(road,box.stopAt),screen=this.screen(q),extra=this.v.s*36;
   if(screen.x< -extra||screen.y< -extra||screen.x>this.v.w+extra||screen.y>this.v.h+extra)continue;
   c.save();c.translate(q.x,q.y);c.rotate(q.a);
   c.save();c.scale(1,side);
   c.fillStyle='#131b2390';c.fillRect(-10.2,12.5,22,18);
   c.fillStyle='#282f38';c.fillRect(-10.8,13.4,21.6,17);
   c.fillStyle=box.color;c.fillRect(-10.6,13.5,21.2,2);
   c.fillStyle='#9199a2';c.fillRect(-10.6,17,21.2,13);
   for(let j=0;j<20;j++)line(c,j-10,17,j-10,30,.19,'#b1b8c2');
   for(const dx of [-7,-2,3]){
    round(c,dx,22.3,3.1,4.7,.3,'#29323c');
    for(let k=0;k<5;k++)line(c,dx+.35,23+k*.7,dx+2.7,23+k*.7,.33,'#697785');
   }
   for(const d of [-1,1]){
    round(c,d*7-1.6,11.1,3.2,2.3,.27,'#0d131e');
    line(c,d*7-1.5,11.55,d*7+1.5,11.55,.37,box.color);
    for(const n of [-1,0,1])round(c,d*7+n*.96-.36,11.9,.76,1.22,.19,'#414858');
    line(c,d*5.6,6.1,d*5.6,10.4,.15,'#f9d262');
   }
   c.restore();c.restore();
  }
  c.restore();this.drawGarage(c,t);
 }
 drawRoad(t){
  // Vector asphalt, kerbs and markings remain crisp at every camera zoom.
  const c=this.ctx,T=theme(t.id);c.save();c.lineJoin=c.lineCap='round';
  roadSurface(c,t,this);
  c.save();c.clip(this.asphalt);for(const r of this.rail){
   c.lineWidth=2.3;c.strokeStyle='#0a111817';c.stroke(r.rubber);
   c.lineWidth=.75;c.strokeStyle='#0a111824';c.stroke(r.rubber);
  }
  for(const e of this.edgePaths){c.lineWidth=.18;c.strokeStyle='#151c233d';c.stroke(e);}
  if(this.wetness>.1){c.globalAlpha=this.wetness*.26;c.strokeStyle='#c2dae8';c.lineWidth=1.5;c.stroke(this.roadGrain);}c.restore();
  this.pitSurface(c,t);
  for(let n=0;n<22;n++){const q=C.pose(t,-(1+n*.75)*t.carLength,(n%2?1:-1)*t.width*.22);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.strokeStyle='#d5e1df8a';c.lineWidth=.5;line(c,t.carLength*.5,-t.carWidth*.65,t.carLength*.5,t.carWidth*.65,c.lineWidth,'#d5e1df8a');c.fillStyle='#d5e1df';c.font='600 '+(t.carWidth*.5)+'px Arial, sans-serif';c.textAlign='center';c.fillText(n===0?'P1':String(n+1),t.carLength*.68,0);c.restore();}
  const q=C.at(t,0),cell=t.width/10;c.save();c.translate(q.x,q.y);c.rotate(q.a);for(let x=0;x<2;x++)for(let y=0;y<10;y++){c.fillStyle=(x+y)%2?'#eef0e6':'#14212a';c.fillRect(x*cell,-t.width/2+y*cell,cell,cell);}c.restore();this.paintLandmarks(c,t);c.restore();
 }
 nightLighting(race){
  const T=theme(race.track.id);this.nightFactor=T.night?(T.twilight&&race.options.session==='race'?.30+.70*clamp(race.time/(race.track.targetLap*race.options.laps)*1.7,0,1):1):0;
  if(!this.nightFactor)return;const c=this.ctx,v=this.v,t=race.track,B=this.sceneBounds,f=this.nightFactor;
  c.fillStyle='rgba(3,9,27,'+(f*.48)+')';c.fillRect(B.x,B.y,B.w,B.h);
  c.fillStyle='rgba(180,198,202,'+(f*.09)+')';c.fill(this.asphalt);if(T.twilight&&f<1){c.fillStyle='rgba(243,173,109,'+((1-f)*.12)+')';c.fill(this.asphalt);}
  for(const lamp of this.lamps){const screen=this.screen(lamp.aim),radius=t.width*1.35;if(screen.x<-radius*v.s||screen.x>v.w+radius*v.s||screen.y<-radius*v.s||screen.y>v.h+radius*v.s)continue;
   const glow=c.createRadialGradient(lamp.aim.x,lamp.aim.y,0,lamp.aim.x,lamp.aim.y,radius);glow.addColorStop(0,'rgba(247,236,197,'+(f*.27)+')');glow.addColorStop(.55,'rgba(218,235,242,'+(f*.09)+')');glow.addColorStop(1,'rgba(218,235,242,0)');c.fillStyle=glow;c.beginPath();c.arc(lamp.aim.x,lamp.aim.y,radius,0,TAU);c.fill();
   line(c,lamp.x,lamp.y,lamp.x-1,lamp.y-3,.55,'#77878c');c.save();c.translate(lamp.x-1,lamp.y-3);c.rotate(lamp.a);c.fillStyle='#fff4c9';c.shadowColor='#c5e9ff';c.shadowBlur=3*v.s;c.fillRect(-1.5,-.3,3,.6);c.restore();
  }
 }
 nightShadow(car,t){
  if(!this.nightFactor||!this.lamps?.length)return;
  let first=null,second=null,d1=Infinity,d2=Infinity;for(const lamp of this.lamps){const d=(car.x-lamp.x)**2+(car.y-lamp.y)**2;if(d<d1){second=first;d2=d1;first=lamp;d1=d;}else if(d<d2){second=lamp;d2=d;}}
  const a=1/Math.max(1,d1),b=second?1/Math.max(1,d2):0,x=(first.x*a+(second?.x||0)*b)/(a+b),y=(first.y*a+(second?.y||0)*b)/(a+b),distance=Math.hypot(car.x-x,car.y-y)||1,c=this.ctx;
  c.save();c.translate(car.x+(car.x-x)/distance*1.2,car.y+(car.y-y)/distance*1.2);c.rotate(car.a);c.scale(t.carLength*.53,t.carWidth*.72);const shadow=c.createRadialGradient(0,0,.1,0,0,1);shadow.addColorStop(0,'rgba(0,4,13,'+(this.nightFactor*.36)+')');shadow.addColorStop(.55,'rgba(0,4,13,'+(this.nightFactor*.20)+')');shadow.addColorStop(1,'rgba(0,4,13,0)');c.fillStyle=shadow;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();
 }
 spray(race){
  const wet=race.weather?.wet||0,rain=race.weather?.rain||0;if(wet<.18)return;const c=this.ctx,t=race.track,v=this.v;
  for(const car of race.cars){if(car.finished||car.onTrack===false||car.phase!=='track'||car.speed*t.kphPerUnit<55)continue;const q=this.screen(car);if(q.x<-80||q.y<-80||q.x>v.w+80||q.y>v.h+80)continue;
   const strength=clamp((car.speed*t.kphPerUnit-40)/220,0,1),length=t.carLength*(.4+rain*1.1)*strength,width=t.carWidth*(.5+rain),opacity=(.04+rain*.20)*wet*strength;c.save();c.translate(car.x,car.y);c.rotate(car.a);const g=c.createLinearGradient(-t.carLength*.4,0,-t.carLength*.6-length,0);g.addColorStop(0,'rgba(213,232,242,'+opacity+')');g.addColorStop(1,'rgba(213,232,242,0)');c.fillStyle=g;c.beginPath();c.ellipse(-t.carLength*.5-length*.5,0,length*.6,width*.7,0,0,TAU);c.fill();c.restore();
  }
 }
 rainEffect(race){
  const rain=race.weather?.rain||0;if(rain<.02)return;const c=this.ctx,v=this.v,reduced=this.reducedMotion.matches,density=clamp(v.w*v.h/450000,.55,1.45),count=Math.round((14+300*rain*rain)*density*(reduced?.5:1));
  if(!this.rainDrops){const rnd=C.random(56);this.rainDrops=Array.from({length:500},()=>({x:rnd(),y:rnd(),speed:.75+rnd()*.5,length:.7+rnd()*.6}));}
  c.fillStyle='rgba(12,26,48,'+(rain*.14)+')';c.fillRect(0,0,v.w,v.h);const speed=(180+rain*440)*(reduced?.65:1),length=4+rain*22;c.strokeStyle='rgba(208,230,244,'+(.11+rain*.29)+')';c.lineWidth=rain>.8?1.2:1;
  c.beginPath();for(let i=0;i<count;i++){const drop=this.rainDrops[i],x=((drop.x*(v.w+24)+race.time*(15+rain*40)*drop.speed)%(v.w+24))-12,y=(drop.y*(v.h+40)+race.time*speed*drop.speed)%(v.h+40)-20;c.moveTo(x,y);c.lineTo(x-(1+rain*6),y+length*drop.length);}c.stroke();
 }
 effects(race){
  const c=this.ctx,t=race.track,dt=clamp(race.time-this.effectAt,0,.05);this.effectAt=race.time;this.effectEmission+=dt;
  if(this.effectEmission>.045&&race.state==='racing'){
   this.effectEmission=0;
   for(const car of race.cars.filter(c=>c.onTrack!==false&&!c.finished&&(c.spin||(c.id===0&&c.slip>.25)))){
    const a=car.a+(car.spin?.angle||0);for(const side of [-1,1]){
     const x=car.x-Math.sin(a)*side*t.carWidth*.32,y=car.y+Math.cos(a)*side*t.carWidth*.32;
     this.trails.push({x,y,a,age:race.time});if(car.spin&&car.speed>12)this.smoke.push({x:x+(this.visualRandom()-.5)*t.carWidth*.2,y,age:race.time,r:t.carLength*(.10+this.visualRandom()*.05)});
    }
   }
   if(this.trails.length>220)this.trails.splice(0,this.trails.length-220);if(this.smoke.length>96)this.smoke.splice(0,this.smoke.length-96);
  }
  for(const tr of this.trails){const age=race.time-tr.age;if(age<0||age>9)continue;line(c,tr.x,tr.y,tr.x-Math.cos(tr.a)*t.carLength*.32,tr.y-Math.sin(tr.a)*t.carLength*.32,.5,'#10171f55');}
  this.smoke=this.smoke.filter(p=>race.time-p.age<1.25&&race.time>=p.age);
  for(const p of this.smoke){const age=race.time-p.age,r=p.r+age*t.carLength*.35,g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,`rgba(226,235,233,${.36*(1-age/1.25)})`);g.addColorStop(1,'rgba(226,235,233,0)');c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fill();}
 }
 paintWater(c,points,color='#478eaa'){const p=path(points,true);this.waterPaths.push(p);c.fillStyle=color;c.fill(p);c.strokeStyle='#b9d4c0';c.lineWidth=4;c.stroke(p);return p;}
 paintGeography(c,t,rnd){const b=t.bounds,w=b.maxX-b.minX,h=b.maxY-b.minY,cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2;const oval=(x,y,rx,ry,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);this.waterPaths.push(p);c.fillStyle=t.id==='singapore'?'#254c66':'#4a91a6';c.fill(p);c.strokeStyle='#c6cfb2';c.lineWidth=4;c.stroke(p);};
 if(t.id==='monaco'){
 // Coordonnées du fond local : le Port Hercule longe Tabac / Piscine / Rascasse.
 const p=([x,y])=>({x:(x-t.sourceOrigin.x)*t.sourceScale,y:(y-t.sourceOrigin.y)*t.sourceScale});const harbor=[[357,384],[439,373],[545,312],[805,302],[950,500],[950,950],[385,950],[385,625],[396,551],[372,500],[363,443]].map(p);this.paintWater(c,harbor,'#458fa8');
 c.save();c.clip(this.waterPaths.at(-1));for(let j=0;j<25;j++){const a=p([418+rnd()*220,405+rnd()*225]);line(c,a.x,a.y,a.x+40+rnd()*30,a.y-3,1.2,'#cce9e53b');}for(let k=0;k<3;k++){const q=p([420+k*55,470]);line(c,q.x,q.y,q.x+20,q.y+175,5,'#cec6ad');for(let n=0;n<5;n++){const x=q.x+(n%2?17:-10),y=q.y+n*32;c.save();c.translate(x,y);c.rotate(-.1);c.fillStyle='#173e5280';c.beginPath();c.ellipse(2,3,9,19,0,0,TAU);c.fill();c.fillStyle='#f1eee2';c.beginPath();c.moveTo(0,-19);c.quadraticCurveTo(11,-4,9,16);c.lineTo(-9,16);c.quadraticCurveTo(-11,-4,0,-19);c.fill();round(c,-5,-6,10,14,2,'#adc6d0');c.restore();}}c.restore();
 }else if(t.id==='montreal'){
 // Le circuit occupe une île-parc. Fleuve à l'extérieur, bassin olympique allongé.
 this.paintWater(c,[{x:b.minX-400,y:b.minY-400},{x:b.minX-30,y:b.minY-400},{x:b.minX-32,y:b.maxY+400},{x:b.minX-400,y:b.maxY+400}]);this.paintWater(c,[{x:b.maxX+28,y:b.minY-400},{x:b.maxX+400,y:b.minY-400},{x:b.maxX+400,y:b.maxY+400},{x:b.maxX+28,y:b.maxY+400}]);oval(b.maxX+60,cy,29,h*.44,-.045);
 }else if(t.id==='melbourne')oval(cx-30,cy+10,w*.24,h*.24,-.35);
 else if(t.id==='singapore'){oval(cx,cy+h*.44,w*.25,h*.18,.08);oval(b.maxX+95,cy+70,110,h*.5,-.1);}
 else if(t.id==='yas-marina')oval(cx+5,cy+h*.13,w*.21,h*.16,.15);
 else if(t.id==='jeddah')this.paintWater(c,[{x:b.minX-400,y:b.minY-400},{x:b.minX-35,y:b.minY-400},{x:b.minX-45,y:b.maxY+400},{x:b.minX-400,y:b.maxY+400}]);
 else if(t.id==='miami'){
 // Miami court autour du stade ; sa marina est un décor artificiel, pas l'océan.
 c.save();c.translate(cx,cy-20);round(c,-91,-60,182,120,28,'#d2d1bd');round(c,-72,-43,144,86,18,'#3e7071');round(c,-58,-32,116,64,11,'#5c8b4e');line(c,-2,-30,-2,30,1.5,'#dce9d4');c.restore();oval(b.minX+90,b.maxY+10,48,25,.1);
 }
 }
 paintLandmarks(c,t){if(t.id!=='monaco')return;const p=([x,y])=>({x:(x-t.sourceOrigin.x)*t.sourceScale,y:(y-t.sourceOrigin.y)*t.sourceScale});const q=p([465,500]);c.fillStyle='#def0dfb3';c.textAlign='center';c.font='700 7px system-ui';c.fillText('PORT HERCULE',q.x,q.y);const tube=[];for(let s=t.length*.505;s<t.length*.565;s+=3)tube.push(C.at(t,s));c.lineCap='butt';c.strokeStyle='#172630';c.lineWidth=t.width+8;c.stroke(path(tube));c.strokeStyle='#3b4146';c.lineWidth=t.width-2;c.stroke(path(tube));for(let i=0;i<tube.length;i+=3){const p=tube[i],a=C.at(t,t.length*.505+i*3).a;for(const side of [-1,1]){const x=p.x-Math.sin(a)*side*t.width*.38,y=p.y+Math.cos(a)*side*t.width*.38;line(c,x,y,x+Math.cos(a)*2,y+Math.sin(a)*2,1,'#f8e3aa');}}c.lineCap='round';}
 building(c,rnd,T){const w=13+rnd()*31,h=11+rnd()*25;c.fillStyle='#15253545';c.fillRect(-w/2+5,-h/2+6,w,h);const color=T.night?'#566674':['#d3d1bd','#bdc4bf','#d8c4af'][Math.floor(rnd()*3)];round(c,-w/2,-h/2,w,h,1,color);line(c,-w/2,-h/2,w/2,-h/2,2,T.night?'#a9c2d0':'#f0ebd9');for(let k=-w/2+3;k<w/2-4;k+=7)for(let j=-h/2+4;j<h/2-3;j+=7)round(c,k,j,4,3,0,T.night?(rnd()>.4?'#f2d78b':'#233741'):'#8c9c9c');round(c,-3,-3,8,6,0,T.night?'#40515c':'#a9b5ae');}
 tree(c,rnd,palm){c.fillStyle='#223d3260';c.beginPath();c.ellipse(3,5,10,7,0,0,TAU);c.fill();if(palm){for(let n=0;n<7;n++){c.save();c.rotate(n*TAU/7);c.fillStyle=n%2?'#5c8754':'#355e43';c.beginPath();c.ellipse(4,0,7,2,.3,0,TAU);c.fill();c.restore();}return;}for(let n=0;n<5;n++){const a=n*TAU/5;c.fillStyle=n%2?'#4c754e':'#3c6547';c.beginPath();c.arc(Math.cos(a)*4,Math.sin(a)*4,5+rnd()*2,0,TAU);c.fill();}c.fillStyle='#78915b';c.beginPath();c.arc(-2,-3,3,0,TAU);c.fill();}
 drawGarage(c,t){
  const side=t.pit.side,bay=side*t.carWidth*2.6,w=t.carLength*1.4,h=t.carWidth*1.56;
  // Keep all team markings inside the actual wheel-change box. The mask also
  // protects neighbouring sections of the circuit, including tight street tracks.
  if(this.garageMaskTrack!==t){const b=t.bounds,mask=new Path2D();mask.rect(b.minX-500,b.minY-500,b.maxX-b.minX+1000,b.maxY-b.minY+1000);mask.addPath(this.kerb);this.garageMask=mask;this.garageMaskTrack=t;}
  const near=dist=>{const q=this.screen(C.at(t.pit,dist)),m=this.v.s*23;return q.x>=-m&&q.x<=this.v.w+m&&q.y>=-m&&q.y<=this.v.h+m;};
  if(!this.pitBoxes.some(box=>near(box.stopAt)||near(box.stopAt-t.carLength*1.39)))return;
  c.save();c.clip(this.garageMask,'evenodd');
  for(const [i,box] of (this.pitBoxes||[]).entries()){
   if(!near(box.stopAt)&&!near(box.stopAt-t.carLength*1.39))continue;
   const wait=C.at(t.pit,box.stopAt-t.carLength*1.39);c.save();c.translate(wait.x-Math.sin(wait.a)*bay,wait.y+Math.cos(wait.a)*bay);c.rotate(wait.a);
   c.strokeStyle=box.color+'66';c.lineWidth=.35;c.setLineDash([1.2,1]);c.strokeRect(-t.carLength*.55,-t.carWidth*.65,t.carLength*1.1,t.carWidth*1.3);c.setLineDash([]);c.restore();
   const q=C.at(t.pit,box.stopAt);c.save();c.translate(q.x-Math.sin(q.a)*bay,q.y+Math.cos(q.a)*bay);c.rotate(q.a);
   // Text is width-limited. One shared circuit mask protects all eleven bays.
   round(c,-w/2,-h/2,w,h,.25,'#243943e8');c.fillStyle=box.color;c.fillRect(-w/2,-h/2,w,.45);
   c.strokeStyle=box.color;c.lineWidth=.4;c.strokeRect(-w/2+.2,-h/2+.2,w-.4,h-.4);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#edf1de';c.font='800 1.25px system-ui';c.fillText((box.name||'BOX').toUpperCase(),0,-h*.12,w*.86);
   c.fillStyle='#d0dcd8';c.font='700 .9px system-ui';c.fillText('GARAGE '+String(i+1).padStart(2,'0'),0,h*.23,w*.86);
   c.restore();
  }c.restore();
 }
 buildMinimap(t){const map=document.createElement('canvas');map.width=340;map.height=260;const c=map.getContext('2d'),b=t.bounds,s=Math.min(300/(b.maxX-b.minX),210/(b.maxY-b.minY)),x=170-(b.minX+b.maxX)*s/2,y=130-(b.minY+b.maxY)*s/2;this.map={canvas:map,s,x,y};c.setTransform(s,0,0,s,x,y);c.lineJoin='round';c.lineCap='round';c.strokeStyle='#698e9540';c.lineWidth=14/s;c.stroke(this.road);c.strokeStyle='#a9c1bd';c.lineWidth=3/s;c.stroke(this.road);c.strokeStyle='#82d9c590';c.lineWidth=1.5/s;c.stroke(this.pitRoad);}
 bridge(t){if(!t.bridge)return;const c=this.ctx,b=t.bridge,pts=[];for(let s=b.upper-b.half;s<=b.upper+b.half;s+=2)pts.push(C.at(t,s));const p=path(pts);c.lineCap='butt';c.lineJoin='round';c.strokeStyle='#10202480';c.lineWidth=t.width+12;c.stroke(p);c.strokeStyle='#c6cfc5';c.lineWidth=t.width+5;c.stroke(p);c.strokeStyle='#35424a';c.lineWidth=t.width;c.stroke(p);c.lineCap='round';}
 kerbVisual(car,time,kphPerUnit){
  if(!this.kerbFeedbackOn||this.reducedMotion.matches)return{x:0,y:0,angle:0};
  const strength=window.F1ArcadeAudio?.kerbStrength(car,kphPerUnit)||0,phase=time*Math.PI*36+car.id*.7;
  return{x:Math.sin(phase*.79)*.18*strength,y:Math.sin(phase)*.65*strength,angle:Math.sin(phase*.9)*.0012*strength};
 }
 car(t,car,time){const c=this.ctx,v=this.v,length=t.carLength,tyre=(C.TYRES[car.tyre]||C.TYRES.medium).color,team=car.teamId||car.teamName,key=[car.color,team,car.driverNumber||car.id+1,tyre,car.helmet?.base,car.helmet?.accent].join('|');if(!this.spriteCache.has(key)){if(this.spriteCache.size>=64){const first=this.spriteCache.keys().next().value,old=this.spriteCache.get(first);old.width=1;old.height=1;this.spriteCache.delete(first);}this.spriteCache.set(key,sprite(car.color,car.driverNumber||car.id+1,tyre,team,car.helmet));}const screen=this.screen(car),margin=length*v.s;
 if(screen.x < -margin||screen.x > v.w+margin||screen.y < -margin||screen.y > v.h+margin)return;
 this.nightShadow(car,t);
 c.save();c.translate(car.x+.25,car.y+.38);c.rotate(car.a);c.scale(length/216,length/216);
 round(c,-101,-31,195,62,18,'#05081373');round(c,-84,-40,158,80,22,'#06091552');c.restore();c.save();c.translate(car.x,car.y);c.rotate(car.a+(car.spin?.angle||0)+(car.bump||0)*Math.sin(time*38)*.015);if(car.boosting){const g=c.createLinearGradient(-length,0,-length*.4,0);g.addColorStop(0,'#76eed500');g.addColorStop(1,'#99ffeb99');for(const side of [-1,1]){
 const y=length*.135*side;
 line(c,-length,y,-length*.45,y,.16,g);
 line(c,-length*.87,y*.72,-length*.45,y*.72,.075,g);
 }}const vibration=this.kerbVisual(car,time,t.kphPerUnit);c.translate(vibration.x/v.s,vibration.y/v.s);c.rotate(vibration.angle);c.scale(length/216,length/216);let i=0;for(const x of [-58,57])for(const side of [-1,1]){const ws=car.phase==='service'?wheelState(car.pit,i):null,old=(C.TYRES[car.pit?.oldTyre]||C.TYRES[car.tyre]).color,fresh=(C.TYRES[car.pit?.newTyre]||C.TYRES[car.tyre]).color;wheel(c,x,side,ws?(ws.new?fresh:old):tyre,car.steer||0,ws?.offset||0,time*car.speed*2.5,car.braking);i++;}c.drawImage(this.spriteCache.get(key),-120,-60,240,120);
 if(car.braking||this.wetness>.22&&time%1<.52){
  const g=c.createRadialGradient(-103,0,1,-103,0,18);g.addColorStop(0,'#ff4240f2');g.addColorStop(1,'#ff252500');
  c.fillStyle=g;c.fillRect(-122,-18,36,36);round(c,-106,-5,4,10,1,'#ffb3a5');
 }if(this.nightFactor){const gloss=c.createLinearGradient(0,-12,0,12);gloss.addColorStop(0,'rgba(236,246,255,0)');gloss.addColorStop(.45,'rgba(236,246,255,'+(this.nightFactor*.22)+')');gloss.addColorStop(1,'rgba(236,246,255,0)');c.fillStyle=gloss;c.beginPath();c.ellipse(0,-3,60,7,0,0,TAU);c.fill();}c.restore();if(car.phase==='service')this.crew(car,t,false);}
 crew(car,t,large=false){const c=this.ctx,s=teamStyle(car.teamId||car.teamName,car.color),pit=car.pit,scale=large?1:t.carLength/216;c.save();if(!large){c.translate(car.x,car.y);c.rotate(car.a);c.scale(scale,scale);}
 const person=(x,y,side,reachX,reachY,working)=>{
  c.save();c.translate(x,y);c.fillStyle='#00000040';c.beginPath();c.ellipse(3,5,11,8,0,0,TAU);c.fill();
  line(c,-5,side*5,-9,side*15,5,'#182630');line(c,5,side*5,10,side*13,5,'#182630');
  round(c,-9,-6,18,17,6,s.body,'#dbe6e522');line(c,-7,-1,reachX-x-4,(reachY-y)*.65,5,s.body);line(c,7,-1,reachX-x+4,(reachY-y)*.65,5,s.body);
  line(c,reachX-x-4,(reachY-y)*.65,reachX-x-2,reachY-y,3,'#bbc6cd');line(c,reachX-x+4,(reachY-y)*.65,reachX-x+2,reachY-y,3,'#bbc6cd');
  c.fillStyle='#e8edf0';c.beginPath();c.ellipse(0,-side*5,6.5,7,0,0,TAU);c.fill();round(c,-5,-side*5-2,10,4,2,'#17242d');c.restore();
 };
 let i=0;for(const x of [-58,57])for(const side of [-1,1]){
  const ws=wheelState(pit,i),busy=ws.turning&&!ws.ready,withdraw=ws.ready?10:busy?0:5,toolY=side*(47+(busy?0:12)),jitter=ws.blocked?Math.sin(pit.service*24)*.7:0;
  person(x-17,side*(77+withdraw),side,x+jitter,toolY,true);
  // The pneumatic gun stays coaxial with the hub; a small recoil marks each retry.
  if(busy){line(c,x+jitter,side*40,x+jitter,side*57,4,'#89969e');round(c,x-4+jitter,side*52-4,8,8,2,'#303e48');line(c,x-5,side*60,x-18,side*86,1.3,'#10161d');c.fillStyle=ws.blocked?'#efad62':'#b4c6ce';c.beginPath();c.arc(x,side*40,2,ws.nutAngle,ws.nutAngle+Math.PI*1.5);c.fill();}
  if(large){
   const moving=ws.phase==='remove'||ws.phase==='fit',wheelY=side*(38+ws.offset),helperX=x+(ws.phase==='remove'?-25:25);
   person(helperX,side*(moving?72+ws.offset*.45:91),side,x,moving?wheelY+side*7:side*76,moving);
   // Used and fresh tyres wait on separate sides of the mechanic, never pop into the hub.
   if(ws.phase==='loosen'||ws.phase==='remove')wheel(c,x+29,side,(C.TYRES[pit.newTyre]||C.TYRES.medium).color,0,25,0);
   if(['fit','tighten','check','ready'].includes(ws.phase))wheel(c,x-29,side,(C.TYRES[pit.oldTyre]||C.TYRES.medium).color,0,25,0);
   c.fillStyle=ws.ready?'#79bfa7':ws.blocked?'#e6b174':'#9aadb5';c.font='600 8px system-ui';c.textAlign='center';c.fillText(ws.ready?'VALIDÉE':ws.stage,x,side>0?116:-110);
  }i++;
 }
 for(const x of [-115,115]){line(c,x,0,x+(x<0?-16:16),0,3,'#a4afb6');round(c,x-4,-7,8,14,2,'#65717b');person(x+(x<0?-28:28),0,1,x,0,true);}c.restore();}
 drawMap(race){const c=this.ctx,v=this.v,m=this.map,w=v.w<540?88:153,h=w*260/340,x=v.w-w-12,y=12;round(c,x,y,w,h+21,10,'#10252be8','#77938b55');c.drawImage(m.canvas,x,y+15,w,h);
 if(race.player.pitRequested||race.player.pit){
  c.save();c.translate(x+m.x*w/340,y+15+m.y*h/260);c.scale(m.s*w/340,m.s*h/260);
  c.lineWidth=2.2*340/w/m.s;c.strokeStyle='#7cdfff';c.stroke(this.pitRoad);c.restore();
 }
 for(const car of race.cars.filter(c=>c.onTrack!==false)){const qx=x+(car.x*m.s+m.x)/340*w,qy=y+15+(car.y*m.s+m.y)/260*h;c.fillStyle=car.id?car.color:'#ffe593';c.strokeStyle='#081820';c.lineWidth=1;c.beginPath();c.arc(qx,qy,car.id?2.3:3.3,0,TAU);c.fill();c.stroke();}c.font='800 8px system-ui';c.textAlign='left';c.fillStyle='#e2ece2';c.fillText((race.track.city||'CIRCUIT').toUpperCase(),x+8,y+13,w-16);}
  laneMarkings(race){
  const c=this.ctx,t=race.track,road=t.pit,p=race.player;
  const align=(q,fn)=>{c.save();c.translate(q.x,q.y);c.rotate(q.a);fn();c.restore();};
  for(const [d,entry]of [[road.limitStart,true],[road.limitEnd,false]]){
   align(C.at(road,d),()=>{
    line(c,0,-4.8,0,4.8,.44,'#e4f2ee');
    for(const side of [-1,1]){
     const y=side*3.2;
     round(c,-3.95,y-1.1,2.2,2.2,1.1,entry?'#e34946':'#d6ebe6');
     round(c,-3.72,y-.87,1.74,1.74,.87,'#fff');
     c.save();c.translate(-2.85,y);c.rotate(Math.PI/2);c.fillStyle='#192330';c.font='900 1.05px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('80',0,0);
     if(!entry)line(c,-.72,.72,.72,-.72,.24,'#1c2832');c.restore();
    }
   });
  }
  const active=p.pitRequested||p.pit;
  if(!active||p.finished)return;
  // The chevrons follow the actual split, the player's own bay and the exit.
  const bay=p.pitBox.stopAt,progress=p.pit?.distance||0;
  const point=d=>race.pitPosition({entryLane:p.pit?.entryLane??road.lane,avoid:p.pit?.avoid},d,race.pitLateral({done:d>=bay,stopAt:bay},d));
  for(let d=Math.ceil(progress/4)*4;d<Math.min(road.length-1,progress+142);d+=4){
   if(Math.abs(d-bay)<5||d>10&&d<21||d>road.length-24)continue;
   const q=point(d),n=point(d+1);
   align({...q,a:Math.atan2(n.y-q.y,n.x-q.x)},()=>{
    for(const side of [-1,1])line(c,-.63,side*.95,.37,0,.39,'#80e5ff');
   });
  }
  if(!p.pit?.done){
   align(point(bay),()=>{
    for(const sign of [-1,1])for(const side of [-1,1]){
     line(c,sign*5,side*2.7,sign*3.1,side*2.7,.48,'#ffe58f');
     line(c,sign*5,side*2.7,sign*5,side*1.25,.48,'#ffe58f');
    }
    const y=road.side*4.4;
    round(c,-5.7,y-1.32,11.4,2.64,.35,'#ffde81');
    c.fillStyle='#101b2a';c.font='900 1.46px Arial';c.textBaseline='middle';c.textAlign='center';
    c.fillText('VOTRE BOX',0,y,10.5);
   });
  }
 }
 pitStrip(race){
  const p=race.player,t=race.track,v=this.v,c=this.ctx,road=t.pit,pit=p.pit;
  if(p.finished||race.state!=='racing')return;
  const hand=p.handover!=null&&race.time-p.handover<1.6;
  const approaching=p.pitRequested&&(p.pitEntry-p.s)*t.metersPerUnit<=650;
  if(!approaching&&!pit&&!hand&&!p.rejoining)return;
  const left=pit?Math.max(0,(pit.stopAt-pit.distance)*.87):0;
  const side=road.side>0?'DROITE':'GAUCHE',dir=road.side>0?'→':'←';
  const color=hand?'#7df4b6':pit?.yielding||pit?.stack||p.pitQueue?'#ffcd68':'#85e2ff';
  let title='',info='';
  if(hand){title='À VOUS DE PILOTER';info='GAZ pour accélérer';}
  else if(p.rejoining){title='REPRISE DANS '+p.rejoining.toFixed(1)+' s';info='Préparez les gaz';}
  else if(!pit){
   title=p.pitQueue?'FILE AUX STANDS':p.approach?'ENTRÉE GUIDÉE':'ENTRÉE À '+side;
   info=dir+'  '+Math.max(0,Math.round((p.pitEntry-p.s)*t.metersPerUnit))+' m  ·  '+(p.approach?'Auto':'Gardez la main');
  }else if(pit.done){
   title=pit.yielding?'TRAFIC EN PISTE':pit.limiter?'SORTIE GUIDÉE':'ACCÉLÉRATION';
   info=pit.yielding?'Insertion guidée':pit.limiter?'Limiteur 80 km/h':'Retour en piste';
  }else{
   title=pit.stack?'BOX OCCUPÉ':left<24?'FREINAGE AUTO':pit.limiter?'LIMITEUR  80':'ENTRÉE GUIDÉE';
   info=pit.stack?'Attente du coéquipier':'Box '+String(race.pitBoxes.indexOf(p.pitBox)+1).padStart(2,'0')+'  ·  '+Math.round(left)+' m';
  }
  const compact=v.w<540,w=compact?Math.min(149,v.w-161):194,h=compact?44:54;
  const x=compact?v.w-w-8:(v.w-w)/2,y=compact?108:13;
  c.save();round(c,x,y,w,h,7,'#081521f5','#627589');c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+(compact?10:13)+'px Arial, sans-serif';c.fillStyle=color;c.fillText(title,x+w/2,y+h*.32,w-10);
  c.font='600 '+(compact?10:12)+'px Arial, sans-serif';c.fillStyle='#f6fafc';c.fillText(info,x+w/2,y+h*.68,w-10);
  if(pit){const u=clamp(pit.distance/road.length,0,1);line(c,x+6,y+h-2,x+w-6,y+h-2,2.3,'#405062');line(c,x+6,y+h-2,x+6+(w-12)*u,y+h-2,2.3,color);const bx=x+6+(w-12)*pit.stopAt/road.length;line(c,bx,y+h-5,bx,y+h+1,2.5,'#ffdc7f');}
  c.restore();
 }
 pitOverlay(race){
  const p=race.player;
  if(p.finished||p.spin){this.pitWasActive=false;this.pitEndAt=-Infinity;this.pitSnapshot=null;return;}
  const active=p.phase==='service';
  if(active){this.pitWasActive=true;this.pitEndAt=race.time;this.pitSnapshot=p.pit;}
  else if(this.pitWasActive){this.pitWasActive=false;this.pitEndAt=race.time;this.pitFinalTime=p.lastPitTime||this.pitSnapshot.duration;}
  if(!this.pitSnapshot||(!active&&race.time-this.pitEndAt>.49))return;
  const c=this.ctx,v=this.v,w=v.w,h=v.h,small=w<530,pit=active?p.pit:{...this.pitSnapshot,service:this.pitFinalTime};
  const wheels=[0,1,2,3].map(i=>wheelState(pit,i)),blocked=wheels.some(q=>q.blocked);
  const old=C.TYRES[pit.oldTyre]||C.TYRES.medium,fresh=C.TYRES[pit.newTyre]||C.TYRES.medium;
  const motion=C.pitMotion(pit),status=!active?'VOIE LIBRE':pit.waitingForTraffic?'TRAFIC':blocked?'ÉCROU BLOQUÉ':motion.phase;
  const band=clamp(h*.13,39,68),foot=clamp(h*.16,53,78);
  const team=teamStyle(p.teamId,p.color);
  c.save();c.fillStyle='#0c131d';c.fillRect(0,0,w,h);c.lineCap='butt';
  const rect={x:0,y:band,w,h:h-foot-band};
  let volume=false;
  if(this.pitView==='3d'&&window.F1Pit3D&&!this.disable3D){
   c.save();
   try{
    F1Pit3D.draw(c,rect,p,pit,active?0:clamp((race.time-this.pitEndAt)/.49,0,1),team,!!race.trial);
    volume=true;
   }catch(error){this.disable3D=true;console.warn('Caméra de secours des stands',error);}
   finally{c.restore();}
  }
  if(!volume){
   const scale=Math.min(w/375,rect.h/254);
  c.save();c.beginPath();c.rect(0,band,w,rect.h);c.clip();c.translate(w/2,band+rect.h/2);
  c.scale(scale,scale);
  c.fillStyle=this.paving;c.fillRect(-w/(2*scale),-rect.h/(2*scale),w/scale,rect.h/scale);
  for(const s of [-1,1]){
   c.fillStyle=team.body;c.fillRect(-w/scale,s*120-7,w*2/scale,14);
   line(c,-w/scale,110*s,w/scale,110*s,1.3,'#e1e3df');
   c.fillStyle='#ffffff0a';c.fillRect(-112,-54,224,108);
   for(let i=-380;i<400;i+=14)line(c,i,114*s,i+6,126*s,3,'#181e2977');
   for(const x of [-138,138]){
    c.fillStyle='#0b131887';c.fillRect(x-13,s*75-15,32,39);
    round(c,x-16,s*75-18,29,36,2,'#19212b','#939da6');
    for(let i=-12;i<=12;i+=6)line(c,x-12,s*75+i,x+9,s*75+i,3,team.body);
    for(const dx of [-13,10])round(c,x+dx,s*75-19,4,4,1,'#111722');
   }
   for(const x of [-111,111]){
    line(c,x,54*s,x,28*s,2.4,'#ffe099');line(c,x,54*s,x*.77,54*s,2.4,'#ffe099');
   }
  }
  c.restore();
   c.save();c.translate(w/2,band+rect.h/2);c.scale(scale,scale);
   const {lift,clear}=motion,release=active?0:clamp((race.time-this.pitEndAt)/.49,0,1);
   c.lineCap=c.lineJoin='round';
   const shift=release*release*68;
   const suit=team.body,edge=mix(suit,-.57);
   const crew=(x,y,a,hx,hy,role,reach=1)=>{
    c.save();c.translate(x,y);c.rotate(a);
    const dx=hx-x,dy=hy-y,tx=dx*Math.cos(a)+dy*Math.sin(a),ty=-dx*Math.sin(a)+dy*Math.cos(a);
    round(c,-10,-6,25,26,10,'#07101b67');
    for(const s of [-1,1]){
     line(c,5*s,4,8*s,15,7,edge);round(c,8*s-3.5,12,7,7,2,'#0e1114');
     line(c,7*s,3,9*s,12,2.5,suit);
     const ex=12*s+tx*.38,ey=ty*.46+2;
     line(c,8*s,-1,ex,ey,7.8,edge);
     line(c,8*s,-2,ex,ey,5.9,suit);
     line(c,ex,ey,tx+4*s,ty,5.8,edge);
     line(c,ex,ey-1,tx+4*s,ty,4.1,suit);
     line(c,tx+4*s,ty,tx+3*s,ty-3,5,'#18212a');
     line(c,tx+4*s-1.6,ty,tx+4*s+1.6,ty,1,team.accent);
    }
    const fabric=c.createLinearGradient(-11,0,11,0);
    fabric.addColorStop(0,edge);fabric.addColorStop(.4,mix(suit,.2));fabric.addColorStop(1,edge);
    round(c,-11,-7,22,18,6,fabric);
    round(c,-9,4,18,4,1,edge);line(c,-7,6,7,6,1,team.accent);
    for(const s of [-1,1])line(c,s*9,-3,s*8,2,1.3,team.secondary);
    c.translate(0,-reach*2);
    const gl=c.createRadialGradient(-3,-8,1,0,-3,10);
    gl.addColorStop(0,'#fff');gl.addColorStop(.28,role?'#eceeed':mix(suit,.4));gl.addColorStop(1,role?'#556477':edge);
    round(c,-7.2,-11,14.4,15,7,gl,'#171c24');
    round(c,-6.8,-11,13.6,5,2,'#0a1422');
    line(c,-4,-9,3,-10,1,'#93cbe6');line(c,-5,1,5,1,1.4,team.accent);c.restore();
   };
   // Cast shadows and hubs stay on the chassis as both sets of tyres move.
   c.save();c.translate(shift,0);
   c.fillStyle='#00000072';c.beginPath();c.ellipse(1,3+lift*3,107,38,0,0,TAU);c.fill();
   c.translate(0,-lift*2);
   carArt(c,p.color,p.driverNumber,old.color,{team:p.teamId,helmet:p.helmet,noWheels:true});
   for(const x of [-58,57])for(const side of [-1,1]){
    round(c,x-8,side*36-3,16,6,1,'#171e26');
    round(c,x-7,side*38-1.5,14,3,1,'#828c96');
    for(let n=-5;n<=5;n+=2)line(c,x+n,side*37,x+n,side*39,.6,'#333b45');
    round(c,x-2,side*39-2,4,4,1,'#e1b654');
   }
   c.restore();
   let i=0;
   for(const x of [-58,57])for(const side of [-1,1]){
    const ws=wheels[i++],mv=C.tyreMotion(ws);
    const a=side<0?Math.PI:0;
    for(const d of [-1,1]){
     const used=d<0,pos=used?mv.old:mv.fresh,u=used?mv.out:mv.incoming;
     const wx=x+pos.x+(used?0:shift),wy=pos.z+clear*(used?18:0);
     c.save();c.translate(0,-lift*(1-u)*2);
     round(c,wx-15,side*wy-5,33,15,4,'#0c14246b');
     wheel(c,wx,side,used?old.color:fresh.color,0,wy-38);c.restore();
     const moving=used?ws.phase==='remove':ws.phase==='fit';
     const atWheel=moving?1:used?(ws.phase==='loosen'?ws.progress:0):ws.phase==='remove'?ws.progress:ws.phase==='tighten'?1-ws.progress:0;
     const px=x+d*(34-atWheel*(1-u)*13),py=side*(88+clear*11-atWheel*(1-u)*24);
     const grip=used?ws.new||moving:!ws.new||moving;
     const hx=grip?wx:x+d*(34-19*atWheel),hy=grip?side*(wy+6):side*(71+clear*12-23*atWheel);
     crew(px,py,a,hx,hy,false,atWheel);
    }
    const kick=ws.turning?Math.sin(pit.service*82)*(ws.blocked?1.5:.6):0;
    const ty=side*(79-mv.tool*29+clear*9),yy=ty+side*19;
    c.beginPath();c.moveTo(x,ty);c.bezierCurveTo(x-25,ty+side*22,x+24,side*97,x-8,side*125);c.lineWidth=2.2;c.strokeStyle='#10141d';c.stroke();
    crew(x,yy,a,x+kick,ty+side*5,true,mv.tool);
    round(c,x-1.6+kick,ty-8,3.2,16,1,'#d9e3eb');
    round(c,x-4+kick,ty-4,8,8,2,'#16202a','#596572');
    line(c,x-2,ty,x+2,ty,2,ws.ready?'#70efbe':ws.blocked?'#ff8b38':'#f4c252');
   }
   // Stabilise the sidepods while the four teams work.
   for(const d of [-1,1])crew(0,d*(55+clear*38),d<0?Math.PI:0,0,d*(31+clear*41),false,lift);
   for(const d of [-1,1]){
    const roll=clear*(d>0?1:.6),dx=d*(109+(1-lift)*6+roll*9),dy=roll*(d>0?-64:17);
    c.save();c.translate(dx,dy);c.rotate(d>0?-clear*.58:0);
    for(const side of [-1,1])round(c,-4,side*8-2,10,4,1,'#151c25');
    line(c,0,-8,0,8,3,'#939da9');line(c,-d*10,0,d*16,0,4,'#ffc347');
    line(c,-d*10,0,d*16,0,1,'#ffecaf');
    round(c,-d*10-2,-4,4,8,1,'#1b2430');c.restore();
    crew(dx+31*d,dy,-d*Math.PI/2,dx+14*d,dy,true,lift);
   }
   c.restore();
  }
  c.fillStyle='#0c131d';c.fillRect(0,0,w,band);c.fillRect(0,h-foot,w,foot);
  const light=active?(blocked?'#ffad56':'#ff5166'):'#62ebb2';
  c.textAlign='left';c.textBaseline='middle';round(c,9,band*.5-6,12,12,6,light);
  line(c,0,band-1,w,band-1,2,light);
  round(c,6,band*.5-9,18,18,9,light+'42');
  c.fillStyle=light;c.font='900 '+(small?10:15)+'px Arial, sans-serif';c.fillText(status,28,band/2,w*.29);
  c.textAlign='center';c.fillStyle='#f7f8fa';c.font='800 '+(small?17:28)+'px monospace';c.fillText(pit.service.toFixed(2)+' s',w*.50,band/2,w*.30);
  c.font='800 '+(small?11:14)+'px Arial, sans-serif';c.fillStyle=old.color;c.fillText(small?old.letter:old.name,w*.733,band*.5,w*.116);
  c.fillStyle='#bcc3cb';c.fillText('→',w*.817,band/2);c.fillStyle=fresh.color;c.fillText(small?fresh.letter:fresh.name,w*.91,band/2,w*.14);
  for(const [col,index] of [0,1,2,3].entries()){
   const q=wheels[index],x=col*w/4,width=w/4,tone=q.ready?'#69e7b0':q.blocked?'#ff9457':'#ffd675';
   c.fillStyle='#97adbd';c.font='700 '+(small?9:11)+'px Arial, sans-serif';
   c.fillText((small?['ARG','ARD','AVG','AVD']:['ARRIÈRE G.','ARRIÈRE D.','AVANT G.','AVANT D.'])[index],x+width/2,h-foot*.72);
   c.fillStyle=tone;c.font='900 '+(small?9:13)+'px Arial, sans-serif';c.fillText(q.blocked?'BLOCAGE':q.stage,x+width/2,h-foot*.42,width-9);
   line(c,x+5,h-6,x+width-5,h-6,3,'#313e4f');line(c,x+5,h-6,x+5+(width-10)*(q.ready?1:({loosen:0,remove:1,fit:2,tighten:3,check:4}[q.phase]+q.progress)/5),h-6,3,tone);
  }
  c.restore();
 }
 render(race){this.pitBoxes=race.pitBoxes;const t=race.track;if(!this.resize(t))return;this.cameraPlan(race);
 if(!race.player.finished&&(race.player.phase==='service'||this.pitWasActive||race.time-this.pitEndAt<=.49&&this.pitSnapshot)){
  this.ctx.setTransform(this.v.d,0,0,this.v.d,0,0);this.pitOverlay(race);return;
 }this.wetness=race.weather?.wet||0;const c=this.ctx,v=this.v,p=race.player,B=this.sceneBounds;c.setTransform(v.d,0,0,v.d,0,0);c.fillStyle=theme(t.id).ground;c.fillRect(0,0,v.w,v.h);this.worldTransform(c);const radius=Math.hypot(v.w,v.h)*.85/v.s+t.width,focus=this.cameraFocus;
 const sx=Math.max(0,Math.floor((focus.x-radius-B.x)*B.scale)),sy=Math.max(0,Math.floor((focus.y-radius-B.y)*B.scale));
 const sw=Math.min(Math.ceil(radius*2*B.scale+2),this.scene.width-sx),sh=Math.min(Math.ceil(radius*2*B.scale+2),this.scene.height-sy);
 if(sw>0&&sh>0)c.drawImage(this.scene,sx,sy,sw,sh,B.x+sx/B.scale,B.y+sy/B.scale,sw/B.scale,sh/B.scale);
 this.surroundings(c,t);this.drawRoad(t);this.nightLighting(race);
 this.laneMarkings(race);
 this.guidance(race);this.effects(race);this.spray(race);
 const below=car=>t.bridge&&Math.abs(C.mod(car.s-t.bridge.lower+t.length/2,t.length)-t.length/2)<t.bridge.half;for(const car of race.cars.filter(c=>c.onTrack!==false))if(below(car)&&!car.finished)this.car(t,car,race.time);this.bridge(t);for(const car of [...race.cars.filter(car=>car.id&&car.onTrack!==false),p])if(!below(car)&&!car.finished)this.car(t,car,race.time);
 c.setTransform(v.d,0,0,v.d,0,0);if(!p.finished){const q=this.screen(p);const y=q.y+t.carLength*v.s*.55+3;c.save();c.lineJoin='round';c.beginPath();c.moveTo(q.x-9,y+6);c.lineTo(q.x,y);c.lineTo(q.x+9,y+6);c.strokeStyle='#101721';c.lineWidth=6;c.stroke();c.strokeStyle='#ffda65';c.lineWidth=3.5;c.stroke();c.restore();}
 this.drawMap(race);this.pitStrip(race);
 if(!p.finished&&race.state==='racing'&&p.phase==='track'){
  const you=this.screen(p);
  for(const side of [-1,1]){
   const overlap=race.cars.some(o=>o!==p&&o.onTrack!==false&&o.phase==='track'&&!o.finished&&
    Math.sign(o.lane-p.lane)===side&&Math.abs(o.lane-p.lane)<t.carWidth*2.15&&
    Math.abs(C.mod(o.s-p.s+t.length/2,t.length)-t.length/2)<t.carLength*1.10);
   if(!overlap)continue;
   const x=you.x+side*(t.carWidth*v.s*.65+5);
   c.save();c.lineCap='round';line(c,x,you.y-9,x,you.y+9,6,'#1a1b22');line(c,x,you.y-9,x,you.y+9,3,'#ff815e');c.restore();
  }
  const advice=C.cornerAdvice(race,p),pit=p.pitRequested&&(p.pitEntry-p.s)*t.metersPerUnit<=450;
  const draft=p.draft>.15&&race.curveCap(p.s)*t.kphPerUnit>348;
  const showTurn=this.guide&&advice.target>0&&advice.target<Math.abs(p.speed)*t.kphPerUnit-12&&(advice.brake||advice.ease);
  const z=race.cornerTrial,remaining=z?(z.apex-p.s)*t.metersPerUnit:0;
  let title=pit?'BOX  '+Math.max(0,Math.round((p.pitEntry-p.s)*t.metersPerUnit))+' m':showTurn?(advice.brake?'FREINER':'LEVER')+'  '+advice.target:draft?'ASPIRATION':p.understeer>.62?'SOUS-VIRAGE':'';
  if(z&&this.guide&&!showTurn){
   title=p.understeer>.56?'SOUS-VIRAGE':remaining>60?(z.side==='gauche'?'←  ':'→  ')+Math.round(remaining)+' m':remaining>0?(z.side==='gauche'?'←  CORDE':'CORDE  →'):'SORTIE';
  }
  if(title&&!p.approach&&!p.rejoining&&!(p.handover!=null&&race.time-p.handover<1.6)&&!(p.pitRequested&&(p.pitEntry-p.s)*t.metersPerUnit<=650)){
   const col=pit?'#78ceff':showTurn?advice.brake?'#ff8b79':'#ffce68':draft||z&&remaining<0?'#65f0cd':'#ffce87';
   const x=v.w/2,y=v.h<320?20:30;
   round(c,x-49,y-12,98,24,5,'#101722f2');c.textAlign='center';c.fillStyle=col;c.font='900 11px Arial, sans-serif';c.fillText(title,x,y+4,91);
  }
 }
 this.rainEffect(race);
 this.pitOverlay(race);
 }
 preview(canvas,color,team,compound='medium'){const d=2,w=canvas.clientWidth||320,h=canvas.clientHeight||160;canvas.width=w*d;canvas.height=h*d;const c=canvas.getContext('2d');c.scale(d,d);const g=c.createRadialGradient(w*.48,h*.48,8,w*.5,h*.5,w*.5);g.addColorStop(0,'#2e4b55');g.addColorStop(1,'#10202c');c.fillStyle=g;c.fillRect(0,0,w,h);for(let x=0;x<w;x+=18)line(c,x,0,x,h,1,'#92b4af10');for(let y=0;y<h;y+=18)line(c,0,y,w,y,1,'#92b4af10');c.translate(w/2,h/2);c.rotate(-.20);const scale=Math.min(w/265,h/120);c.scale(scale,scale);carArt(c,color,team?.driverNumber||1,C.TYRES[compound].color,{team,helmet:team?.helmet});}
}
window.F1ArcadeRenderer=Renderer;
})();
