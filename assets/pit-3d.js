/* Pit lane. Two perspective cameras, one world. Depth-buffered 3D surfaces
 * are rasterised locally so the crew is also visible without WebGL. */
(()=>{'use strict';
const C=F1ArcadeCore,{clamp}=C,TAU=2*Math.PI;
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
const unit=p=>{const f=1/(Math.hypot(...p)||1);return p.map(n=>n*f);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const fabric='#202837',carbon='#141b25',alloy='#a9b5c2',white='#eff6fa',black='#070b11',gold='#ffc04a';
const colors=new Map(),circles=new Map();
function rgb(hex){
 if(!colors.has(hex)){const n=parseInt(String(hex).slice(1),16);colors.set(hex,[n>>16,n>>8&255,n&255]);}
 return colors.get(hex);
}
function circle(n){
 if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[Math.cos(i*TAU/n),Math.sin(i*TAU/n)]));
 return circles.get(n);
}
class Mesh{
 constructor(){this.v=[];this.faces=[];}
 vertex(x,y,z,n,col,gloss=.1){
  const [a,b,c]=n,r=rgb(col),lit=clamp(.65+.19*b+.40*Math.max(0,.32*a+.84*b-.42*c)+.17*Math.max(0,c),.38,1.26);
  const gleam=gloss*(190*Math.max(0,.37*a+.91*b+.18*c)**25+115*Math.max(0,-.55*a+.65*b+.52*c)**13+58*Math.max(0,-a*.5+b*.32-c*.79)**7);
  this.v.push(x,y,z,Math.min(255,r[0]*lit+gleam),Math.min(255,r[1]*lit+gleam*1.04),Math.min(255,r[2]*(lit+.045)+gleam*1.08));
 }
 quad(i,j,k,l){this.faces.push(i,j,k,i,k,l);}
 connect(a,b,n){for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(a+6*i,a+6*j,b+6*j,b+6*i);}}
 box(x,y,z,w,h,d,col,gloss=.1){
  const p=[x,y,z],r=[w/2,h/2,d/2];
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
   const j=(i+1)%3,k=(i+2)%3,q=[...p],n=[0,0,0],idx=this.v.length;
   n[i]=sign;q[i]+=sign*r[i];
   for(let z=0;z<4;z++){
    q[j]=p[j]+(z===0||z===3?-1:1)*r[j];q[k]=p[k]+(z<2?-1:1)*r[k];
    this.vertex(q[0],q[1],q[2],n,col,gloss);
   }
   this.quad(idx,idx+6,idx+12,idx+18);
  }
 }
 tube(a,b,r,col,n=8,r2=r,spec=.2){
  const u=unit(add(b,a,-1)),v=unit(cross(u,Math.abs(u[1])<.9?[0,1,0]:[1,0,0])),w=cross(u,v),idx=this.v.length;
  for(const [x,y] of circle(n)){
   const h=[v[0]*x+w[0]*y,v[1]*x+w[1]*y,v[2]*x+w[2]*y];
   this.vertex(a[0]+r*h[0],a[1]+r*h[1],a[2]+r*h[2],h,col,spec);
   this.vertex(b[0]+r2*h[0],b[1]+r2*h[1],b[2]+r2*h[2],h,col,spec);
  }
  for(let i=0;i<n;i++){
   const j=idx+12*i,k=idx+12*((i+1)%n);
   this.quad(j,k,k+6,j+6);
   if(i>0&&i<n-1)this.faces.push(idx,j,k,idx+6,j+6,k+6);
  }
 }
 ball(x,y,z,rx,ry,rz,col,n=10,spec=.14){
  const steps=Math.ceil(n*.55);
  for(let i=0;i<=steps;i++){
   const a=Math.PI*i/steps,c=Math.cos(a),s=Math.sin(a),j=this.v.length;
   for(const [dx,dz] of circle(n))this.vertex(x+rx*dx*s,y+ry*c,z+rz*dz*s,[dx*s,c,dz*s],col,spec);
   if(i)this.connect(j-n*6,j,n);
  }
 }
 shell(sections,col,z=0,n=16){
  for(const [i,[x,y,w,h]] of sections.entries()){
   const j=this.v.length;
   for(const [s,c] of circle(n))this.vertex(x,y+c*h,z+s*w,[0,c,s],col,.55);
   if(i)this.connect(j-n*6,j,n);
  }
 }
 lathe(x,y,z,sections,n=28){
  for(let i=0;i<sections.length;i++){
   const [dz,r,col,shine=.1]=sections[i],j=this.v.length;
   const a=sections[Math.max(0,i-1)],b=sections[Math.min(i+1,sections.length-1)],u=unit([b[0]-a[0],a[1]-b[1],0]);
   for(const [vx,vy] of circle(n))this.vertex(x+vx*r,y+vy*r,z+dz,[u[0]*vx,u[0]*vy,u[1]],col,shine);
   if(i)this.connect(j-n*6,j,n);
  }
 }
 freeze(){this.v=Float32Array.from(this.v);this.faces=Uint32Array.from(this.faces);return this;}
}
class Camera{
 constructor(detail){this.detail=detail;this.layer=document.createElement('canvas');this.ctx=this.layer.getContext('2d');this.q=new Float32Array(50000);}
 set(rect,density){
  const d=this.detail,f=rect.w/rect.h;this.rect=rect;
  const w=Math.ceil(rect.w*density),h=Math.ceil(rect.h*density);
  if(w!==this.w||h!==this.h){
   this.layer.width=this.w=w;this.layer.height=this.h=h;
   this.img=this.ctx.createImageData(w,h);this.z=new Float32Array(w*h);
  }
  this.img.data.fill(0);this.z.fill(-1e6);
  const yaw=d?.54:.38,pitch=d?.32:clamp(.93-.16*(f-1.25),.61,.92);
  this.co=Math.cos(yaw);this.si=Math.sin(yaw);this.cp=Math.cos(pitch);this.sp=Math.sin(pitch);
  this.aim=d?[57,16,42]:[4,14,1];
  this.scale=d?Math.min(w/55,h/48):Math.min(w/320,h/(238*this.sp+38));
  this.focal=d?170:810;this.my=h*(d?.54:.465);
 }
 project(x,y,z){
  x-=this.aim[0];y-=this.aim[1];z-=this.aim[2];
  const a=x*this.si+z*this.co,d=a*this.cp+y*this.sp,f=this.scale*this.focal/(this.focal-d);
  return [this.w/2+(x*this.co-z*this.si)*f,this.my+(a*this.sp-y*this.cp)*f];
 }
 mesh(mesh,dx=0,dy=0,dz=0){
  const {v,faces}=mesh;
  if(this.q.length<v.length)this.q=new Float32Array(v.length+1024);
  const {q,co,si,cp,sp,focal,scale,aim,w,h,z:depth}=this,pix=this.img.data;
  dx-=aim[0];dy-=aim[1];dz-=aim[2];
  for(let i=0;i<v.length;i+=6){
   const x=v[i]+dx,y=v[i+1]+dy,z=v[i+2]+dz,a=x*si+z*co,d=a*cp+y*sp,f=scale*focal/(focal-d);
   q[i]=w/2+(x*co-z*si)*f;q[i+1]=this.my+(a*sp-y*cp)*f;q[i+2]=d*f;
  }
  // Affine barycentric gradients. Interpolate reciprocal depth, diffuse
  // lighting and specular highlights. Draw only the nearest surface.
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2],x=q[a],y=q[a+1],xb=q[b],yb=q[b+1],xc=q[c],yc=q[c+1];
   const l=Math.max(0,Math.ceil(Math.min(x,xb,xc))),r=Math.min(w-1,Math.floor(Math.max(x,xb,xc)));
   if(l>r)continue;
   const top=Math.max(0,Math.ceil(Math.min(y,yb,yc))),bottom=Math.min(h-1,Math.floor(Math.max(y,yb,yc)));
   if(top>bottom)continue;
   const ux=xb-x,uy=yb-y,vx=xc-x,vy=yc-y,det=ux*vy-uy*vx;
   if(Math.abs(det)<.001)continue;
   const db=vy/det,dc=-uy/det,z=q[a+2],zb=q[b+2]-z,zc=q[c+2]-z;
   for(let j=top;j<=bottom;j++){
    let f=(l-x)*db-(j-y)*vx/det,g=(l-x)*dc+(j-y)*ux/det,idx=j*w+l;
    for(let k=l;k<=r;k++,idx++,f+=db,g+=dc){
     if(f<-.00001||g<-.00001||f+g>1.00001)continue;
     const at=z+f*zb+g*zc;
     if(at<=depth[idx])continue;
     depth[idx]=at;
     const p=idx*4,h=1-f-g;
     pix[p]=v[a+3]*h+v[b+3]*f+v[c+3]*g;
     pix[p+1]=v[a+4]*h+v[b+4]*f+v[c+4]*g;
     pix[p+2]=v[a+5]*h+v[b+5]*f+v[c+5]*g;
     pix[p+3]=255;
    }
   }
  }
 }
 composite(c){
  this.ctx.putImageData(this.img,0,0);const r=this.rect;
  c.drawImage(this.layer,r.x,r.y,r.w,r.h);
 }
}
function tyre(band){
 const m=new Mesh(),rubber='#242832',silver='#9ba9b7',side='#171b23';
 m.lathe(0,0,0,[[-7.05,9,side],[-7.18,11,side],[-7.1,13.4,side],[-6.3,14.55,rubber],[-5,15,rubber],[5,15,rubber],[6.3,14.55,rubber],[7.1,13.4,side],[7.18,11,side],[7.05,9,side]],44);
 for(const d of [-1,1]){
  const ring=(r,R,z,color)=>m.lathe(0,0,0,[[z*d,r,color],[z*d,R,color]],42);
  ring(11.9,12.95,7.23,band);ring(13.45,13.7,7.11,band);
  ring(8.7,9.55,7.1,silver);ring(3,8.7,5.9,black);ring(7.5,8,6.1,fabric);
  for(const [a,b] of circle(10))m.tube([a*2.7,b*2.7,7*d],[a*8.6-b,b*8.6+a,6.65*d],.7,'#667281',5,.45,.6);
  ring(1.7,3.8,7.4,alloy);ring(3.2,3.6,7.45,carbon);
 }
 if(band==='#58a9f5'||band==='#58d194')for(const z of [-3,0,3])m.lathe(0,0,0,[[z-.45,15.07,black],[z+.45,15.07,black]],38);
 return m.freeze();
}
function chassis(p,t){
 const m=new Mesh(),red=t.body,mark=t.accent,trim=t.secondary;
 m.box(-20,3.1,0,119,3,58,carbon);m.box(-86,6,0,18,4,50,carbon);
 for(let i=-3;i<=3;i++)m.box(-89,7,i*7,15,7,1,black);
 m.shell([[-87,9,1,1],[-76,10,8,6],[-46,14,10,10],[-24,16,15,14],[8,15,14,11],[22,14,12,10],[44,12,8,7],[79,9,5,4],[96,8,3,3],[99,8,0,0]],red);
 m.shell([[-78,13,1,2],[-61,19,4,5],[-31,27,6.5,10],[-21,29,6,12],[-15,33,5,7],[-14,34,0,0]],red);
 m.ball(-14.6,35,0,1.7,4.2,4.3,black);
 m.box(-22,42,0,4,2.1,16,mark);
 m.ball(-1,25,0,16,4,10,carbon,18);
 m.ball(-2,29,0,7.7,7.8,7.4,p.helmet?.base||white,18,.75);
 m.ball(-1.4,29.3,0,7.8,2.9,7.6,black,16,.68);
 m.ball(-2,34.8,0,5.6,2.8,5.3,p.helmet?.accent||mark);
 m.tube([22,32,0],[28,19,0],1.3,carbon);
 for(const d of [-1,1]){
  const halo=[[-14,26,d*11],[-8,36,d*12],[4,37,d*11],[16,35,d*7],[22,32,0]];
  for(let i=1;i<halo.length;i++)m.tube(halo[i-1],halo[i],1.36,carbon);
  m.shell([[-64,8,0,0],[-45,11,5,6],[-23,13,10,10],[0,15,12,10],[12,16,10,8],[14,16,0,0]],red,d*17,14);
  m.ball(12,17,d*18,2.7,4.9,8.9,carbon);
  m.tube([-52,13,d*18],[6,19,d*28],1.3,trim);
  m.tube([-57,7,d*29],[20,6,d*29],1.1,mark);
  for(let i=0;i<6;i++)m.tube([-13-i*3.1,23-i*.38,d*14],[-16-i*3.1,21-i*.4,d*22],.91,carbon,6);
  m.tube([11,21,d*11],[17,25,d*24],1.1,carbon);
  m.box(17,25,d*24,5,3,8,red);
  m.tube([-81,11,d*6],[-94,31,d*12],1.6,carbon);
  m.box(-95,25,d*36,16,20,1.8,red);
  m.box(92,7,d*43,22,10,2,red);
  for(const x of [-58,57]){
   for(const a of [-1,1])for(const h of [7,18])m.tube([x+17*a,h,d*(x>0?5:12)],[x,15,d*34],1.04,carbon,7);
   m.tube([x-9,24,7*d],[x,11,33*d],.85,alloy);
   m.tube([x,15,30*d],[x,15,36*d],8.25,'#4e5864',24);
   m.tube([x,15,36*d],[x,15,37*d],7.45,'#97816c',20);
   m.box(x-5,15,37*d,3.2,9,2,mark);
   m.tube([x,15,36*d],[x,15,46*d],2.3,alloy,12);
   for(const [a,b] of circle(10))m.ball(x+a*5.7,15+b*5.7,37.1*d,.48,.48,.33,black,5);
  }
 }
 m.box(-95,32,0,14,3,72,carbon);
 m.box(-99,35,0,5,2,71,red);
 m.box(-89,31,0,2,2,71,trim);
 for(let i=0;i<3;i++)m.box(98-i*6,3+i*2.4,0,7,1.7,87-i*6,i===1?trim:carbon);
 m.tube([35,19,0],[89,12,0],1.03,trim);
 return m.freeze();
}
// Posed body segments. Shoulder, elbow and wrist follow the tool or tyre.
// Knee pads, suit piping and tinted visors keep the poses legible at distance.
function crewMember(m,t,hip,hands,up,gun=false){
 const center=add(hands[0],hands[1]).map(v=>v*.5);
 const front=unit([center[0]-hip[0],0,center[2]-hip[2]]),side=[-front[2],0,front[0]];
 const pt=(p,x,y,z)=>[p[0]+x*side[0]+z*front[0],p[1]+y,p[2]+x*side[2]+z*front[2]];
 const suit=t.body,trim=t.accent,shoulder=pt(hip,0,13+up*2,9-up*4),head=pt(shoulder,0,8.6,3);
 m.tube(hip,shoulder,6.4,suit,11,8.1);
 m.tube(hip,pt(hip,0,3,2),6.6,fabric);
 m.tube(pt(shoulder,-6,0,0),pt(shoulder,6,0,0),5,suit);
 m.tube(pt(shoulder,-6,-2,-6.4),pt(shoulder,6,-2,-6.4),1.2,t.secondary);
 m.ball(...head,6.2,6.7,6.2,gun?trim:white,12,.66);
 m.ball(...pt(head,0,0,1.1),6.14,3,6.25,'#172439',11,.5);
 m.tube(pt(head,0,4.6,-4),pt(head,0,5.4,4),1.6,gun?white:suit);
 for(const d of [-1,1]){
  const knee=pt(hip,d*6,5-hip[1]+(d>0?up*5:0),d>0?9:5);
  const foot=pt(hip,d*7,2.5-hip[1],d>0?6-up*5:-10);
  m.tube(pt(hip,d*3,0,0),knee,4.7,suit,7,3.9);
  m.tube(knee,foot,3.7,fabric,7,2.8);
  m.ball(...knee,4.3,4,4,carbon,7);
  m.tube(foot,pt(foot,0,0,6),2.65,black);
  const a=pt(shoulder,d*7,0,0),h=hands[d>0?1:0];
  const elbow=pt(add(a,add(h,a,-1),.51),d*3,-3,-3);
  m.tube(a,elbow,3.55,suit,8,3.2);m.ball(...elbow,3.4,3.4,3.4,suit,7);
  m.tube(elbow,h,3.12,suit,7,2.25);
  m.tube(add(elbow,add(h,elbow,-1),.66),h,2.65,carbon,8,2.55);
  m.ball(...h,3,2.8,3,carbon,7);
  m.tube(pt(a,0,3,-.6),pt(a,0,2.8,2),2,trim,6);
 }
}
function animate(pit,t,release){
 const arm=new Mesh(),crew=new Mesh(),tools=new Mesh(),detail=new Mesh(),wheels=[],shadows=[];
 const {lift,clear}=C.pitMotion(pit),dy=lift*3.4,shift=release**2*63;
 let i=0;
 for(const x of [-58,57])for(const d of [-1,1]){
  const state=C.wheelState(pit,i++),u=C.tyreMotion(state);
  const old=[x+u.old.x,15+dy*(1-u.out),d*(u.old.z+clear*15)],fresh=[x+u.fresh.x+shift,15+dy*(1-u.incoming),d*u.fresh.z];
  wheels.push({old,fresh});
  for(const a of [-1,1]){
   const used=a<0,w=used?old:fresh;
   let reach=0;
   if(used)reach=state.phase==='loosen'?state.progress:state.phase==='remove'?1-u.out:0;
   else reach=state.phase==='remove'?u.out:state.phase==='fit'?1-u.incoming:0;
   const hold=used?state.phase!=='loosen'||reach>.02:!state.new||state.phase==='fit';
   const hx=x+a*(36-12*reach),hz=d*(88-25*reach+11*clear);
   const cx=hold?w[0]+a*11:x+a*(31-13*reach);
   const hands=[-1,1].map(n=>[cx,hold?w[1]+n*7:21+n*6,hold?w[2]+d*5:d*(65-15*reach+13*clear)]);
   crewMember(crew,t,[hx,15+4*clear,hz],hands,clear);
   shadows.push([hx,hz,18,19]);
  }
  const finger=u.tool,gun=x===57&&d>0?detail:tools;
  const z=d*(46+32*(1-finger)+clear*6),y=15+dy+clear*6;
  const j=state.blocked?Math.sin(pit.service*44)*.55:0;
  gun.tube([x+j,y,z-d],[x+j,y,z+6*d],2.65,alloy,10,2.2,.7);
  gun.tube([x+j,y,z+5*d],[x+j,y,z+13*d],3.8,carbon,10);
  gun.tube([x+j,y,z+6*d],[x+j,y,z+7*d],3.85,gold,10);
  gun.tube([x+j,y,z+12*d],[x+j,y,z+14*d],3,state.ready?'#55edac':t.accent);
  gun.tube([x,y-1,z+9*d],[x,y-8,z+11*d],1.7,fabric);
  const theta=state.turning?state.nutAngle:0;
  gun.tube([x+2.6*Math.cos(theta),y+2.6*Math.sin(theta),z],[x+2.6*Math.cos(theta),y+2.6*Math.sin(theta),z+d*4],.5,gold,5);
  // The wheel nut is captive. A close-up of the wrench includes the
  // operator's grip and both flexible lines, never an unattached tool.
  const nut=state.new?fresh:old;
  gun.tube([nut[0],nut[1],nut[2]+6.9*d],[nut[0],nut[1],nut[2]+8.4*d],2.42,gold,6);
  gun.tube([x,y-8,z+11*d],[x-4,y-15,z+16*d],1.2,black);
  gun.tube([x-4,y-15,z+16*d],[x-19,1,z+18*d],1,black);
  if(gun===detail){
  arm.tube([x-1.5,y-5,z+11*d],[x-3,y-9,z+19*d],3.2,carbon);
  arm.tube([x-3,y-9,z+19*d],[x-6,y-12,z+22*d],3.46,t.accent);
  arm.tube([x-5,y-11,z+21*d],[x-13,y-12,z+37*d],3.7,t.body,10,4.4);
  arm.tube([x+2.7,y-.9,z+10*d],[x+5,y-1.2,z+20*d],2.85,carbon);
  arm.tube([x+5,y-1.2,z+20*d],[x+7,y-1,z+23*d],3.05,t.accent);
  arm.tube([x+7,y-1,z+23*d],[x+10,y-2,z+33*d],3.33,t.body);
  for(let n=0;n<3;n++)arm.tube([x+3.1,y-2.7+1.35*n,z+6*d],[x+3.9,y-2.7+1.35*n,z+10*d],.7,'#394356');
   if(state.phase==='remove'||state.phase==='fit'){
    const w=state.phase==='remove'?old:fresh,direction=state.phase==='remove'?-1:1;
    for(const h of [-1,1]){
     const hand=[w[0]+direction*11,w[1]+h*8,w[2]+6],wrist=add(hand,[direction*6,h*2,4]);
     arm.ball(...hand,2.9,3.8,2.55,carbon,9);
     arm.tube(hand,wrist,2.8,carbon);
     arm.tube(wrist,add(wrist,[direction*18,1,6]),3.2,t.body,9,4);
     for(const g of [-1,0,1])arm.tube([hand[0]+direction*2,hand[1]+g*1.4,hand[2]+1.6],[hand[0]-direction*2.7,hand[1]+g*1.2,hand[2]+1.9],.75,'#364354',6);
    }
   }
  }
  const loc=d*(79+20*(1-finger)+clear*8);
  crewMember(crew,t,[x,13+clear*8,loc],[[x-2,y-5,z+11*d],[x+2,y,z+9*d]],clear,true);
  shadows.push([x,loc,14,16]);
  tools.tube([x,y-8,z+11*d],[x-3,1.3,loc],.93,black,6);
  tools.tube([x-3,1.3,loc],[x-17,1.3,118*d],.94,black,6);
 }
 for(const d of [-1,1]){
  const z=d*(57+clear*39);
  crewMember(crew,t,[0,18+clear*7,z],[[-6,18+dy,z-d*28],[6,18+dy,z-d*28]],clear);
  shadows.push([0,z,15,16]);
  const x=d*(110+clear*8),side=clear*(d>0?-68:18);
  tools.tube([x,3,side-11],[x,3,side+11],2.2,alloy);
  for(const j of [-1,1])tools.box(x,3,side+j*10,8,6,4,carbon);
  tools.tube([x-12*d,2+dy,side],[x,5,side],2.5,gold);
  tools.tube([x,4,side],[x+16*d,19-lift*4,side],2.3,gold);
  tools.tube([x+16*d,19-lift*4,side-7],[x+16*d,19-lift*4,side+7],1.8,black);
  const hx=x+36*d;
  crewMember(crew,t,[hx,19+clear*4,side],[-1,1].map(n=>[x+16*d,19-lift*4,side+n*6]),clear,true);
  shadows.push([hx,side,19,16]);
 }
 return {arm,crew,tools,detail,wheels,shadows,shift,dy};
}
function floor(c,cam,t,state){
 const {w,h,scale}=cam;
 const grad=c.createRadialGradient(w*.52,h*.46,0,w*.51,h*.47,Math.max(w,h)*.69);
 grad.addColorStop(0,'#79858d');grad.addColorStop(.58,'#55616a');grad.addColorStop(1,'#24313e');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 const stripe=(x,z,X,Z,width,color)=>{
  c.beginPath();c.moveTo(...cam.project(x,0,z));c.lineTo(...cam.project(X,0,Z));c.lineWidth=scale*width;c.strokeStyle=color;c.stroke();
 };
 for(let i=-6;i<=6;i++){
  stripe(65*i,-310,65*i,310,.53,'#141a2144');stripe(65*i+.7,-310,65*i+.7,310,.48,'#ecf6fe25');
  stripe(-520,65*i,520,65*i,.5,'#141a2144');
 }
 for(const s of [-1,1]){
  stripe(-510,119*s,510,119*s,14,t.body);stripe(-510,109*s,510,109*s,2.2,white);
  stripe(-510,39*s,510,39*s,16,'#19202914');
  for(let i=-21;i<=21;i++)stripe(i*16,126*s,i*16+8,112*s,4,'#0c182552');
  for(let i=-3;i<=3;i++)stripe(-310,39*s+i*1.65,310,39*s+i*1.65,.85,'#1c202514');
  for(const d of [-1,1]){
   stripe(d*109,s*24,d*109,s*52,2.3,'#ffec92');stripe(d*109,s*52,d*85,s*52,2.3,'#ffec92');
   stripe(d*57,s*23,d*57,s*51,1.65,white);
   for(let i=0;i<5;i++)stripe(d*(131+i*8),s*50,d*(137+i*8),s*39,2,'#ced4db66');
  }
 }
 const shade=(x,z,a,b,alpha)=>{
  const [u,v]=cam.project(x,0,z);c.save();c.translate(u,v);c.rotate(.26);
  c.scale(a*scale,b*scale*cam.sp);const g=c.createRadialGradient(0,0,0,0,0,1.3);
  g.addColorStop(0,'#040c18');g.addColorStop(.60,'#050d19c7');g.addColorStop(1,'#04091800');
  c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(-1.3,-1.3,2.6,2.6);c.restore();
 };
 shade(state.shift,3,115,42,.8);
 for(const a of state.shadows)shade(...a,.69);
 for(const {old,fresh} of state.wheels)for(const p of [old,fresh])shade(p[0],p[2],17,11,.83);
}
let main,close,cache,stamp,slow=false;
function draw(c,rect,car,pit,release=0,style,trial=false){
 const start=performance.now(),t=style||{body:car.color,accent:gold,secondary:white};
 const key=[car.driverId,t.body,pit.oldTyre,pit.newTyre].join('/');
 if(!main){main=new Camera(false);close=new Camera(true);}
 if(!cache||cache.key!==key){
  const band=k=>(C.TYRES[k]||C.TYRES.medium).color;
  cache={key,body:chassis(car,t),old:tyre(band(pit.oldTyre)),fresh:tyre(band(pit.newTyre))};
 }
 const a=animate(pit,t,release),{x,y,w,h}=rect;
 const stacked=w/h<1.36;
 const cut=stacked?Math.round(h*.56):Math.round(w*(w/h<1.9?.705:.665));
 const wide=stacked?{x,y,w,h:cut}:{x,y,w:cut,h};
 const detail=stacked?{x,y:y+cut+2,w,h:h-cut-2}:{x:x+cut+2,y,w:w-cut-2,h};
 const density=clamp(Math.sqrt((slow?385000:940000)/(w*h)),.73,1.85);
 for(const cam of [main,close]){
  const r=cam.detail?detail:wide;
  if(r.h<4||r.w<4)continue;
  cam.set(r,density);
  c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
  c.save();c.translate(r.x,r.y);c.scale(r.w/cam.w,r.h/cam.h);floor(c,cam,t,a);c.restore();
  cam.mesh(cache.body,a.shift,a.dy,0);
  for(const pair of cam.detail?[a.wheels[3]]:a.wheels){
   cam.mesh(cache.old,...pair.old);cam.mesh(cache.fresh,...pair.fresh);
  }
  cam.mesh(a.detail);if(cam.detail)cam.mesh(a.arm);
  if(!cam.detail){cam.mesh(a.tools);cam.mesh(a.crew);}
  cam.composite(c);
  const small=r.w<300||r.h<195;
  const text=cam.detail?'AVANT DROIT  /  '+C.wheelState(pit,3).stage:(trial?'3D   /   RALENTI × 0,4':'3D   /   N° '+String(car.driverNumber||1).padStart(2,'0'));
  c.font='800 '+(small?9:11)+'px system-ui';c.textAlign='left';c.textBaseline='middle';
  const width=Math.min(r.w-12,c.measureText(text).width+21);
  c.fillStyle='#08111dea';c.fillRect(r.x+7,r.y+7,width,20);c.fillStyle=cam.detail?'#8ce5ff':'#ffdd8f';c.fillRect(r.x+7,r.y+7,3,20);
  c.fillStyle=white;c.fillText(text,r.x+17,r.y+17,width-14);
  c.restore();
 }
 if(stamp&&start-stamp<150&&performance.now()-start>39)slow=true;
 stamp=start;
}
window.F1Pit3D={draw};
})();
