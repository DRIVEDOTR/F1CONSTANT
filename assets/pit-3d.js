/* Scène 3D légère : géométrie en volume projetée en perspective, sans réseau ni WebGL. */
(()=>{'use strict';
const C=F1ArcadeCore,TAU=Math.PI*2;
const shade=(hex,k)=>{const n=parseInt((/^#[0-9a-f]{6}$/i.test(hex)?hex:'#bdc5c9').slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>C.clamp(Math.round(v*k),0,255).toString(16).padStart(2,'0')).join('');};
class Scene{
 constructor(c,rect){this.c=c;this.rect=rect;this.faces=[];const elevation=Math.PI*.244,azimuth=Math.PI*.325;this.view=[Math.cos(elevation)*Math.cos(azimuth),Math.sin(elevation),Math.cos(elevation)*Math.sin(azimuth)];this.right=[Math.sin(azimuth),0,-Math.cos(azimuth)];this.up=[-Math.sin(elevation)*Math.cos(azimuth),Math.cos(elevation),-Math.sin(elevation)*Math.sin(azimuth)];this.scale=Math.min(rect.w/397,rect.h/283);}
 project(p){const dot=v=>p[0]*v[0]+(p[1]-15)*v[1]+p[2]*v[2],depth=dot(this.view),k=650/(650-depth);return{x:this.rect.x+this.rect.w*.50+dot(this.right)*this.scale*k,y:this.rect.y+this.rect.h*.48-dot(this.up)*this.scale*k,depth};}
 poly(points,color,light=1){const q=points.map(p=>this.project(p));this.faces.push({q,color:shade(color,light),z:q.reduce((s,p)=>s+p.depth,0)/q.length});}
 box(x,y,z,dx,dy,dz,color){const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>[x+v[0]*dx/2,y+v[1]*dy/2,z+v[2]*dz/2]);for(const [ids,k]of [[[0,1,2,3],.64],[[4,7,6,5],.90],[[0,4,5,1],.55],[[3,2,6,7],1.14],[[1,5,6,2],.96],[[0,3,7,4],.75]])this.poly(ids.map(i=>p[i]),color,k);}
 tube(a,b,r,color,n=7){const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);if(len<.001)return;const u=d.map(v=>v/len),ref=Math.abs(u[1])<.9?[0,1,0]:[1,0,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v=cross(u,ref),vl=Math.hypot(...v);v.forEach((_,i)=>v[i]/=vl);const w=cross(u,v),ring=p=>Array.from({length:n},(_,i)=>p.map((q,j)=>q+r*(v[j]*Math.cos(i*TAU/n)+w[j]*Math.sin(i*TAU/n))));const ra=ring(a),rb=ring(b);for(let i=0;i<n;i++)this.poly([ra[i],ra[(i+1)%n],rb[(i+1)%n],rb[i]],color,.72+.24*Math.sin(i*TAU/n));this.poly(rb,color,1.1);this.poly(ra,color,.8);}
 sphere(x,y,z,rx,ry,rz,color){for(let j=0;j<4;j++)for(let i=0;i<8;i++){const p=(u,v)=>[x+rx*Math.cos(u)*Math.sin(v),y+ry*Math.cos(v),z+rz*Math.sin(u)*Math.sin(v)];this.poly([p(i*TAU/8,j*Math.PI/4),p((i+1)*TAU/8,j*Math.PI/4),p((i+1)*TAU/8,(j+1)*Math.PI/4),p(i*TAU/8,(j+1)*Math.PI/4)],color,.65+.4*(1-j/4));}}
 wheel(x,y,z,color,angle=0){const n=24,r=15,w=13;for(let i=0;i<n;i++){const a=i*TAU/n+angle,b=(i+1)*TAU/n+angle,p=(a,z)=>[x+r*Math.cos(a),y+r*Math.sin(a),z];this.poly([p(a,z-w/2),p(b,z-w/2),p(b,z+w/2),p(a,z+w/2)],'#1e2329',.76+.3*Math.sin(a));}
 for(const side of [-1,1]){const zz=z+side*w/2;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,ring=(r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a),zz];this.poly([ring(r,a),ring(r,b),ring(10,b),ring(10,a)],'#222a31',.9);this.poly([ring(12.6,a),ring(12.6,b),ring(12,b),ring(12,a)],color);this.poly([[x,y,zz],ring(8,a),ring(8,b)],'#707c83',i%3===0?1.05:.55);}this.tube([x,y,zz],[x,y,zz+side*1.2],2,'#a7b3b9',8);}}
 body(color,lift){const sections=[[-87,7,14],[-65,13,19],[-37,27,26],[-12,28,25],[17,16,23],[45,7,14],[97,3,11]],y=lift;for(let i=0;i<sections.length-1;i++){const [x,w,h]=sections[i],[xx,ww,hh]=sections[i+1],a=[[x,y+5,-w],[x,y+h,-w*.7],[x,y+h,w*.7],[x,y+5,w]],b=[[xx,y+5,-ww],[xx,y+hh,-ww*.7],[xx,y+hh,ww*.7],[xx,y+5,ww]];for(let j=0;j<4;j++)this.poly([a[j],a[(j+1)%4],b[(j+1)%4],b[j]],color,[.75,1.15,.94,.6][j]);}for(let x=-82;x<39;x+=12)this.box(x,y+4,0,12,5,62,'#18212b');this.box(-94,y+30,0,14,4,72,color);this.box(-95,y+23,-37,16,22,2,color);this.box(-95,y+23,37,16,22,2,color);for(let i=0;i<3;i++)this.box(86+i*5,y+6+i*2,0,6,2,87-i*4,i===1?'#c1c9cb':'#202933');this.box(93,y+10,-44,22,13,2,color);this.box(93,y+10,44,22,13,2,color);this.sphere(-2,y+25,0,20,3,12,'#0a131c');}
 person(x,z,side,tx,tz,color,time,ready=false){const crouch=ready?6:0,hip=[x,16+crouch,z],shoulder=[x+(tx-x)*.24,28+crouch,z-side*8],head=[shoulder[0]+1,37+crouch,z-side*11];for(const d of [-1,1]){const knee=[x+d*7,10,z+side*4],foot=[x+d*10,3,z+side*14];this.tube([hip[0]+d*5,hip[1],hip[2]],knee,4,color);this.tube(knee,foot,3.5,'#24333c');this.box(foot[0]+2,2,foot[2],10,4,6,'#18212a');}
 this.tube(hip,shoulder,8,color,12);this.sphere(...head,7,8,7,'#e2e8e6');this.tube([head[0],head[1]+4,head[2]-5],[head[0],head[1]+4,head[2]+5],2.2,color);this.box(head[0]+1,head[1],head[2]-side*5,12,4,5,'#182d3d');for(const d of [-1,1]){const a=[shoulder[0]+d*7,shoulder[1]-2,shoulder[2]],hand=[tx+d*2,16,tz],elbow=[(a[0]+hand[0])*.5,24,(a[2]+hand[2])*.5+side*3];this.tube(a,elbow,3.6,color);this.tube(elbow,hand,3.1,color);this.sphere(...hand,3,3,3,'#e5e7dd');}}
 paint(){const c=this.c;this.faces.sort((a,b)=>a.z-b.z);for(const f of this.faces){c.beginPath();f.q.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=f.color;c.fill();c.strokeStyle=f.color;c.lineWidth=.35;c.stroke();}}
}
function draw(c,rect,car,pit,release=0){c.save();c.beginPath();c.rect(rect.x,rect.y,rect.w,rect.h);c.clip();const s=new Scene(c,rect),time=pit.service||0,color=car.color||'#d9233b',old=C.TYRES[pit.oldTyre||car.tyre].color,fresh=C.TYRES[pit.newTyre||car.tyre].color,motion=C.pitMotion(pit),lift=motion.lift*3,clear=motion.clear,shift=release**2*53;
  c.fillStyle='#414f55';c.fillRect(rect.x,rect.y,rect.w,rect.h);
 for(const d of [-1,1]){
  s.box(0,-.8,d*116,720,.5,9,color);
  s.box(0,-.8,d*109,720,.5,1.4,'#e1ebdf');
 }s.box(0,-.7,0,230,1,110,'#47545b');for(const z of [-57,57])s.box(0,0,z,232,.4,1.1,'#e6dc9d');for(const x of [-115,115])s.box(x,0,0,1,.5,114,'#e6dc9d');
 // Workshop scenery: garage bays, tool carts, coiled hoses and soft contact shadows.
 s.box(-151,20,-103,22,40,45,'#283943');s.box(-138,41,-103,10,4,45,color);for(let y=8;y<35;y+=8)s.box(-138,y,-103,.8,1,38,'#7c8a90');
 for(const x of [-58,57])for(const z of [-38,38])s.sphere(x,.2,z,22,.5,15,'#253037');
 s.paint();s.faces=[];
 for(let x=-360;x<360;x+=60)s.box(x,-.3,0,.4,.2,660,'#67737a');
 for(const d of [-1,1])for(const x of [-58,57]){
  for(let n=-1;n<=1;n++)s.sphere(x+n*33,.4,d*81,16,.5,20,'#253037');
  for(let i=0;i<5;i++)s.box(x+12*i-30,.4,d*107,5,.3,5,'#c7cddd');
 }
 s.paint();s.faces=[];
 const project=s.project.bind(s);s.project=p=>project([p[0]+shift,p[1],p[2]]);
 s.body(color,lift);
 for(const d of [-1,1]){
  s.tube([-82,16+lift,d*6],[-95,29+lift,d*13],1.6,'#1e2b37');
  s.tube([10,17+lift,d*11],[16,23+lift,d*26],1.1,'#14222f');
  s.box(16,23+lift,d*26,6,4,8,color);
  s.tube([-38,21+lift,d*18],[-13,21+lift,d*23],1.2,'#dde4e3');
  for(let n=0;n<6;n++)s.tube([-24-n*3,23+lift,d*15],[-26-n*3,24+lift,d*21],.95,'#172431');
 }
 s.box(-95,32+lift,0,11,1.4,68,'#192532');
 s.box(-99,34+lift,0,2,1,69,color);
 s.box(-22,32+lift,0,13,13,13,color);s.box(-14,33+lift,0,2,7,9,'#162331');s.box(-20,40+lift,0,6,2,20,'#ffc946');
 s.sphere(-3,29+lift,0,8,8,7,car.helmet?.base||'#e9cb42');s.box(3,31+lift,0,2,3,11,'#10232d');
 // Raised halo, anchored to the monocoque, and fixed suspension links.
 const halo=[[-16,30+lift,-12],[-2,41+lift,-14],[15,39+lift,-8],[21,36+lift,0],[15,39+lift,8],[-2,41+lift,14],[-16,30+lift,12]];for(let i=1;i<halo.length;i++)s.tube(halo[i-1],halo[i],1.7,'#192b34');s.tube([21,36+lift,0],[32,15+lift,0],1.7,'#192b34');
 let i=0;
 for(const x of [-58,57])for(const side of [-1,1]){
  const ws=C.wheelState(pit,i++),m=C.tyreMotion(ws);
  for(const dx of [-13,13]){
   s.tube([x+dx,9+lift,side*13],[x,15+lift,side*38],1,'#96a2a9');
   s.tube([x+dx,19+lift,side*13],[x,15+lift,side*38],.85,'#2b3b44');
  }
  s.tube([x,15+lift,side*33],[x,15+lift,side*40],6,'#86949b');
  s.tube([x,15+lift,side*40],[x,15+lift,side*43],2.2,'#be9c52');
  s.wheel(x+m.fresh.x,15+lift*(1-m.incoming),side*m.fresh.z,fresh);
  s.wheel(x+m.old.x-shift,15+lift*(1-m.out),side*(m.old.z+clear*15),old);
 }
 s.project=project;i=0;
 for(const x of [-58,57])for(const side of [-1,1]){
  const ws=C.wheelState(pit,i++),m=C.tyreMotion(ws);
  const jitter=ws.blocked?Math.sin(time*24)*.6:0,toolZ=side*(78-33*m.tool+clear*8);
  s.person(x,toolZ+side*22,side,x+jitter,toolZ+side*6,color,time,ws.ready);
  for(const d of [-1,1]){
   const active=d<0?ws.phase==='remove':ws.phase==='fit';
   const tyre=d<0?m.old:m.fresh,hold=d<0?ws.new||active:!ws.new||active;
   const near=active?1:d<0&&ws.phase==='loosen'?ws.progress:d>0&&ws.phase==='remove'?ws.progress:0;
   const tx=hold?x+tyre.x:x+d*(32-16*near),tz=hold?tyre.z+5+(d<0?clear*15:0):66-20*near+clear*8;
   s.person(x+d*(34-14*near),side*(tz+23),side,tx,side*tz,color,time,ws.ready);
  }
  s.tube([x+jitter,15+lift,toolZ-side*3],[x+jitter,15+lift,toolZ+side*11],2.3,'#b4bcc0');
  s.box(x+jitter,15+lift,toolZ+side*7,7,7,8,ws.ready?'#51eeba':'#293e49');
  s.tube([x,11,toolZ+side*7],[x-8,1,side*111],.8,'#10232b');
 }
 for(const d of [-1,1]){
  s.person(0,d*(55+clear*35),d,0,d*(28+clear*33),color,time,clear>.2);
  const x=d*(108+(1-lift/3)*8),z=clear*(d>0?-68:13);
  s.tube([x,3,z-8],[x,3,z+8],2,'#89969a');
  s.tube([x-9*d,3+lift,z],[x+19*d,15,z],2.2,'#ffc347');
  s.person(x+29*d,z+12,1,x+15*d,z,color,time,clear>.1);
 }
 s.paint();c.restore();}
window.F1Pit3D={draw};
})();
