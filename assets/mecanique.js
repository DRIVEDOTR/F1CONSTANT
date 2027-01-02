/* F1 Constant - banc d'essai WebGL. Une scène persistante par atelier. */
window.FC67rig=function({j,Scene,Perspective,Orbit,Ray,Point,Box,Light,Sky,renderer,env,white,tyres,hit,steer}){
 const P=Math.PI,A=P*2,cos=Math.cos,sin=Math.sin,V=(...a)=>new j.Vector(...a);
 const scene=new Scene, camera=new Perspective(30,1,.025,80);
 const layer=document.getElementById('x-orbit'), orbit=new Orbit(camera,layer);
 orbit.enablePan=false;orbit.enableDamping=false;orbit.minDistance=.5;orbit.maxDistance=28;
 scene.environment=env;scene.environmentIntensity=.73;
 scene.add(new Sky(0xf5f9ff,0x697388,.86));
 for(const [x,y,z,c,i] of [[-2,4,3,0xe7eeff,2.1],[4,2,-3,0xe6f5ff,3],[-1,-1,2,0xffeee0,.6]]){
  const light=new Light(c,i);light.position.set(x,y,z);scene.add(light)
 }
 let bench,update,pose,state,focus,active=false,drag,pressed,ratio=1,request=0;
 const paint=()=>{if(active&&layer.clientWidth)renderer.render(scene,camera)};
 function dirty(){if(active&&!request)request=requestAnimationFrame(()=>{request=0;paint()})}
 orbit.addEventListener('change',dirty);
 const place=(o,g,x,y,z,id)=>{g.add(o);o.position.set(x,y,z);if(id)o.userData.part=id;return o};
 const group=(g,x=0,y=0,z=0,id)=>place(new j.Group,g,x,y,z,id);
 const mat=(color,r=.32,m=.68,map=null)=>new j.Material({color,roughness:r,metalness:m,map,side:2});
 const basic=(color,map=null)=>new j.Basic({color,map,side:2,toneMapped:false});
 const mesh=(g,geo,m,x=0,y=0,z=0,id)=>place(new j.Mesh(geo,m),g,x,y,z,id);
 const box=(g,x,y,z,w,h,d,m,id)=>mesh(g,new j.Box(w,h,d),m,x,y,z,id);
 function cyl(g,x,y,z,r,h,m,n=48,axis='z',id){
  const o=mesh(g,new j.Cylinder(r,r,h,n),m,x,y,z,id);
  if(axis==='z')o.rotation.x=P/2;if(axis==='x')o.rotation.z=P/2;return o
 }
 function ring(g,x,y,z,r,w,m,axis='z',id){
  const o=mesh(g,new j.Torus(r,w,8,64),m,x,y,z,id);
  if(axis==='y')o.rotation.x=P/2;if(axis==='x')o.rotation.y=P/2;return o
 }
 const ball=(g,x,y,z,r,m,id)=>mesh(g,new j.Sphere(r,20,12),m,x,y,z,id);
 function align(o,a,b){
  const v=V(...b).sub(V(...a));o.scale.y=v.length();o.position.copy(V(...a).addScaledVector(v,.5));
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
 }
 const bar=(g,a,b,r,m,id)=>align(cyl(g,0,0,0,r,1,m,20,'y',id),a,b);
 function pipe(g,pts,r,m,id,n=36){return mesh(g,new j.Tube(new j.Curve(pts.map(a=>V(...a))),n,r,14,false),m,0,0,0,id)}
 const shape=(pts)=>{const s=new j.Shape;s.moveTo(...pts[0]);pts.slice(1).forEach(p=>s.lineTo(...p));s.closePath();return s};
 function slab(g,s,d,m,z=0,b=.008,id){
  const geom=new j.Extrude(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:18,steps:1});
  return mesh(g,geom,m,0,0,z-d*.5,id)
 }
 function rounded(w,h,r){const s=new j.Shape,x=w*.5,y=h*.5;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s}
 // Surfaces de révolution autour de l'axe du moyeu, UV continus sur le flanc et sur la bande de roulement.
 function lathe(g,p,m,axis='z',id,n=112,relief){
  const pos=[],uv=[],faces=[],stride=p.length;
  for(let i=0;i<=n;i++){
   const a=A*i/n;
   p.forEach(([z,r,v],k)=>{
    const d=relief?relief(i,k,a,z,r):0;
    pos.push((r-d)*cos(a),(r-d)*sin(a),z);uv.push(i/n,v??k/(stride-1));
    if(i&&k){const f=i*stride+k;faces.push(f-stride-1,f-1,f,f-stride-1,f,f-stride)}
   })
  }
  const geo=new j.Buffer;geo.setAttribute('position',new j.Attribute(pos,3));geo.setAttribute('uv',new j.Attribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();
  for(let i=0;i<stride;i++){const normal=geo.attributes.normal;normal.setXYZ(n*stride+i,normal.getX(i),normal.getY(i),normal.getZ(i))}
  const obj=mesh(g,geo,m,0,0,0,id);if(axis==='x')obj.rotation.y=P/2;if(axis==='y')obj.rotation.x=-P/2;return obj
 }
 function annulus(g,x,y,z,r,h,d,m,axis='z',id,n=80){
  const l=d*.5,b=Math.min(.007,l*.45,(r-h)*.27);
  const o=lathe(g,[[-l,h],[-l,r-b],[-l+b,r],[l-b,r],[l,r-b],[l,h],[l-b,h],[-l,h]],m,axis,id,n);o.position.set(x,y,z);return o
 }
 function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new j.Texture(c);t.colorSpace=white;t.anisotropy=4;t.needsUpdate=true;return t
 }
 function grain(w,h,color,amount){
  return texture(w,h,(c,w,h)=>{
   const a=c.createImageData(w,h);let seed=422;
   for(let i=0;i<a.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;
    const k=color+(seed/4294967296-.5)*amount;a.data.set([k,k+1,k+4,255],i)}
   c.putImageData(a,0,0)
  })
 }
 let steel,alloy,dark,bronze,rubber,red,carbon,gold,copper,voidMat;
 function finishes(){
  steel=mat(0xc4c9d1,.215,.91);alloy=mat(0xa6abb4,.325,.8);dark=mat(0x282e39,.29,.8);bronze=mat(0xb28449,.27,.87);gold=mat(0xffbf43,.245,.79);
  red=mat(0xcf0520,.19,.39);copper=mat(0xc26529,.235,.83);voidMat=mat(0x06080c,.8,.18);
  const leather=grain(256,256,47,38);rubber=mat(0xe4e5e9,.62,.06,leather);rubber.bumpMap=leather;rubber.bumpScale=.005;
  const weave=texture(256,256,(c,w,h)=>{
   for(let i=0;i<32;i++)for(let k=0;k<32;k++){
    const x=i*8,y=k*8,v=(i+k)%4<2,g=c.createLinearGradient(x,y,x+(v?8:0),y+(v?0:8));
    g.addColorStop(0,'#14161a');g.addColorStop(.5,v?'#454953':'#282b31');g.addColorStop(1,'#0e1016');
    c.fillStyle=g;c.fillRect(x,y,8,8);c.fillStyle='#05060848';for(let j=1;j<8;j+=2)c.fillRect(x+(v?j:0),y+(v?0:j),v?1:8,v?8:1)
   }
  });
  weave.wrapS=weave.wrapT=1000;weave.repeat.set(1.45,1.45);weave.rotation=.28;
  carbon=mat(0xfefeff,.34,.29,weave);carbon.bumpMap=weave;carbon.bumpScale=.0018
 }
 function screw(g,x,y,z,r=.022,m=steel){
  cyl(g,x,y,z,r,.016,m,18);cyl(g,x,y,z+.01,r*.55,.008,voidMat,6)
 }
 function home(){
  if(!active)return;
  const [eye,width,height,at=[0,0,0]]=pose,direction=V(...eye).normalize(),dist=Math.max(height,width/ratio)/(.5359);
  camera.position.copy(V(...at)).addScaledVector(direction,dist);camera.up.set(0,1,0);orbit.target.set(...at);
  orbit.minDistance=dist*.3;orbit.maxDistance=dist*2.7;orbit.update();dirty()
 }
 function fit(reset=false){
  if(!active||!layer.clientWidth||!layer.clientHeight)return;const w=layer.clientWidth,h=layer.clientHeight;
  const old=ratio;ratio=w/h;
  renderer.setSize(w,h,false);camera.aspect=ratio;camera.updateProjectionMatrix();if(reset||Math.abs(old-ratio)>.18)home();dirty()
 }
 function clean(){
  if(!bench)return;
  const old=new Set();bench.traverse(o=>{if(!o.isMesh)return;old.add(o.geometry);old.add(o.material);if(o.material.map)old.add(o.material.map)});
  scene.remove(bench);old.forEach(o=>o.dispose());bench=null;focus=null
 }
 function show(s){
  active=window.FC67active=true;layer.hidden=false;state=s;clean();finishes();bench=group(scene);
  update=makers[s.topic](bench,s);orbit.enabled=s.topic!=='wheel'||!s.turn;
  fit(true);draw(s,0)
 }
 function leave(){active=window.FC67active=false;layer.hidden=true;clean();state=null;drag=null}
 function draw(s,dt){if(!active)return;state=s;orbit.enabled=s.topic!=='wheel'||!s.turn;update(s,dt);if(focus)for(const obj of focus.keys())obj.visible=false;dirty()}
 function zoom(f){camera.position.sub(orbit.target).multiplyScalar(f).add(orbit.target);orbit.update();dirty()}
 const ray=new Ray;
 function pick(e){
  const r=layer.getBoundingClientRect();ray.setFromCamera(new Point((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
  for(const h of ray.intersectObject(bench,true)){
   let id,shown=true;
   for(let o=h.object;o;o=o.parent){if(!o.visible)shown=false;if(!id)id=o.userData.part}
   if(shown&&id)return id
  }
 }
 layer.addEventListener('pointerdown',e=>{
  if(!active)return;const r=layer.getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:Math.atan2(y,x),value:state.steer,central:Math.hypot(x,y)<r.height*.22};
  layer.setPointerCapture(e.pointerId)
 });
 layer.addEventListener('pointermove',e=>{
  if(!active||!drag||drag.id!==e.pointerId||state.topic!=='wheel'||state.iso||!state.turn)return;
  const r=layer.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const u=Math.atan2(y,x)-drag.a;
  const d=drag.central?(e.clientX-drag.x)*3.3/r.width:Math.atan2(sin(u),cos(u));
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)steer(Math.max(-100,Math.min(100,Math.round(drag.value+100*d/1.26))))
 });
 layer.addEventListener('pointercancel',()=>drag=null);
 layer.addEventListener('pointerup',e=>{
  if(!active||!drag||drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){const id=pick(e);if(id)hit(id)}
  drag=null
 });
 // Le gros plan conserve les transformations, les mêmes matériaux et l'angle des pièces.
 function isolate(id){
  const matches=[];
  bench.traverse(o=>{if(!o.isMesh)return;for(let p=o;p;p=p.parent){if(p.userData.part===id){matches.push(o);break}}});
  if(!matches.length)return false;
  const box=new Box;bench.updateMatrixWorld(true);
  for(const m of matches)box.expandByObject(m);
  const center=box.getCenter(V()),d=box.getSize(V()).length();
  if(!Number.isFinite(d)||!d)return false;
  focus=new Map();bench.traverse(o=>{if(o.isMesh&&!matches.includes(o)){focus.set(o,o.visible);o.visible=false}});
  pose=[id==='mguk'||id==='electric_path'?[-1.85,.57,1.12]:['clutch','quick','shift','downshift'].includes(id)&&state.topic==='wheel'?[.19,.1,-1]:[.32,.19,1],d*1.08,d*1.08,center.toArray()];home();return true
 }

 function wheel(root){
  pose=[[0,.035,1],2.96,2.589];
  const wheel=group(root,0,0,0,'steering'),cockpit=group(root,0,0,-.55,'cockpit');
  const edge=mat(0x121417,.26,.4),metal=mat(0x60626c,.24,.89);
  const a=new j.Shape;
  a.moveTo(-1.06,.425);a.lineTo(-.95,.678);a.quadraticCurveTo(-.904,.759,-.64,.736);
  a.lineTo(.64,.736);a.quadraticCurveTo(.904,.759,.95,.678);a.lineTo(1.06,.425);
  a.bezierCurveTo(.795,.32,.684,.55,.674,.25);a.lineTo(.68,.15);a.lineTo(.918,.115);a.lineTo(.918,-.052);
  a.quadraticCurveTo(.59,-.085,.61,-.389);a.quadraticCurveTo(.625,-.57,.807,-.576);
  a.lineTo(.749,-.747);a.quadraticCurveTo(.42,-.61,0,-.623);a.quadraticCurveTo(-.42,-.61,-.749,-.747);
  a.lineTo(-.807,-.576);a.quadraticCurveTo(-.625,-.57,-.61,-.389);a.quadraticCurveTo(-.59,-.085,-.918,-.052);
  a.lineTo(-.918,.115);a.lineTo(-.68,.15);a.lineTo(-.674,.25);a.bezierCurveTo(-.684,.55,-.795,.32,-1.06,.425);
  slab(wheel,a,.151,carbon,0,.026);
  const command=new Map,leds=[],dials=[];
  for(const s of [-1,1]){
   const handle=pipe(wheel,[[s*.966,.512,.006],[s*1.058,.309,.043],[s*1.087,.092,.057],[s*1.054,-.252,.054],[s*.947,-.568,.032],[s*.758,-.66,0]],.124,rubber,null,84);
   handle.scale.z=1.09;
   pipe(wheel,[[s*.75,.034,.002],[s*.965,.034,.04],[s*1.07,.08,.05]],.107,rubber);
   for(const [x,y,a] of [[.98,.494,.48],[.777,-.656,1.45]]){
    const seam=ring(wheel,s*x,y,.02,.126,.008,dark,'y');seam.rotation.z=s*a
   }
   for(const [n,id] of [[1,s<0?'downshift':'shift'],[-1,'clutch']]){
    const p=group(wheel,0,0,-.195,id);command.set(id,p);
    const blade=pipe(p,[[s*.57,n*.092,0],[s*.81,n*.094,.005],[s*.855,n*.15,0],[s*.8,n*.37,0]],.046,metal);
    blade.scale.z=.48;
    for(let i=0;i<6;i++)cyl(p,s*(.854-.010*i),n*(.157+.035*i),.023,.01,.004,voidMat,9)
   }
   const side=slab(cockpit,rounded(.66,2.53,.14),.56,red,0,.065);side.position.set(s*1.896,-.696,-.13);side.rotation.z=-s*.12;side.rotation.y=-s*.57;
   pipe(cockpit,[[s*1.51,-1.54,.101],[s*1.48,-.22,.177],[s*1.52,.38,.108],[s*1.637,.488,.07]],.044,red);
   bar(cockpit,[s*1.611,-1.54,.134],[s*1.61,.337,.15],.011,steel);
   pipe(cockpit,[[s*1.22,-1.69,-.132],[s*1.234,-.254,-.1],[s*1.154,.311,-.136],[s*.89,.48,-.55]],.054,carbon);
   for(let i=0;i<5;i++)screw(cockpit,s*(1.498+i*.014),-.86+i*.28,.204,.016);
   pipe(cockpit,[[s*1.52,-1.81,.19],[s*1.47,.31,0],[s*1.39,.51,-.1],[s*.56,.613,-.81]],.089,carbon);
   pipe(cockpit,[[s*1.32,.42,-.48],[s*1.195,.94,-.54],[s*1.06,1.43,-.65]],.081,dark,'halo');
   bar(cockpit,[s*.25,.05,-.21],[s*1.6,.24,-.58],.048,dark)
  }
  box(cockpit,0,-.38,-1.2,4.8,3.69,.15,voidMat);bar(cockpit,[0,0,-1.15],[0,1.8,-1.15],.1,carbon,'halo');
  for(const [z,r,m] of [[-.135,.3,dark],[-.235,.227,alloy],[-.283,.19,bronze],[-.4,.136,dark]])cyl(wheel,0,0,z,r,.11,m,40,'z','quick');
  function button(id,x,y,shade,r=.052){
   const b=group(wheel,x,y,.113,id);command.set(id,b);
   cyl(b,0,0,0,r+.021,.055,edge);ring(b,0,0,.031,r+.01,.005,metal);
   const button=mat(shade,.27,.12);cyl(b,0,0,.05,r,.05,button);ball(b,0,0,.073,r,button).scale.z=.28;
  }
  for(const side of [-1,1]){
   const l=side<0;
   button(l?'radio':'pit',side*.794,.606,0xfc1219);
   button(l?'drink':'boost',side*.638,.45,0xffd600);
   button(l?'ack':'aero',side*.565,.265,0x353942,.043);
   button(l?'minus':'plus',side*.516,.095,0x2d303a,.044);
   button(l?'neutral':'overtake',side*.569,-.086,l?0xfc1019:0xffe200);
   button(l?'migration':'enginebrake',side*.397,-.491,0x12141a,.041);
   for(const [x,y] of [[.499,.638],[.472,.257],[.54,-.342],[.316,-.54],[.689,.036],[.584,.618]])screw(wheel,side*x,y,.112,.02)
  }
  for(const [x,id,col] of [[-.349,'balance','#ef2438'],[0,'strategy','#ffc331'],[.349,'differential','#32c67a']]){
   const g=group(wheel,x,x?-.232:-.267,.124,id);dials.push([g,id]);
   cyl(g,0,0,.006,.136,.043,dark);
   const map=texture(256,256,(c,w,h)=>{
    c.translate(128,128);c.fillStyle=col;c.beginPath();c.arc(0,0,126,0,A);c.fill();
    c.textAlign='center';c.font='bold 17px sans-serif';c.fillStyle='#11161e';
    for(let i=0;i<12;i++){c.fillText(String(i+1),0,-94);c.fillRect(-2,-125,4,10);c.rotate(A/12)}
   });
   mesh(g,new j.Plane(.27,.27),Object.assign(basic(0xfafafa,map),{alphaTest:.5}),0,0,.031);
   cyl(g,0,0,.086,.093,.106,edge,20);ring(g,0,0,.14,.083,.005,dark);
   for(let i=0;i<22;i++){const u=i*A/22;cyl(g,.092*sin(u),.092*cos(u),.09,.005,.087,metal,6)}
   box(g,0,.061,.145,.012,.05,.006,basic(0xf8f8f6))
  }
  const screen=group(wheel,0,.313,.119,'display');slab(screen,rounded(.866,.52,.064),.024,edge,.003,.013);
  const lcd=texture(768,392,()=>{});mesh(screen,new j.Plane(.773,.395),basic(0xffffff,lcd),0,.005,.031,'screen');
  for(let i=0;i<11;i++){const x=(i-5)*.069;const m=basic(0x202632);
   cyl(wheel,x,.607,.123,.029,.03,edge);ball(wheel,x,.604,.141,.02,m);leds.push(m)}
  let last='';
  return s=>{
   wheel.rotation.z=-s.steer*.0126;cockpit.visible=!s.noCockpit;
   if(s.turn&&s.iso)orbit.enabled=true;
   if(s.iso&&focus)for(const obj of focus.keys())obj.visible=false;
   for(const [k,g] of command){
    const paddle=['clutch','downshift','shift'].includes(k);
    g.position.z=(paddle?-.195:.113)+(s.part===k?(paddle?.051:-.022):0)
   }
   for(const [g,k] of dials)g.rotation.z=k==='balance'?(56-s.bb)*.52:k==='strategy'?-s.page*.524:s.part===k?-.525:0;
   const key=[s.gear,s.page,s.cmd,s.bb,s.steer].join();
   if(key===last)return;last=key;
   const c=lcd.image.getContext('2d');const fade=c.createLinearGradient(0,0,720,380);fade.addColorStop(0,'#1a3043');fade.addColorStop(1,'#02080e');c.fillStyle=fade;c.fillRect(0,0,768,392);
   c.font='bold 32px monospace';c.textAlign='center';c.fillStyle='#a1e2ff';c.fillText(['RAPPORT','FREINS AVANT','MODE'][s.page],384,48);
   c.fillStyle='#fff';c.font='bold '+(s.page?'126':'249')+'px sans-serif';c.fillText(s.page===1?s.bb.toFixed(1).replace('.',',')+' %':s.page===2?'COURSE':(s.gear||'N'),384,s.page?234:284);
   c.font='bold 34px monospace';c.fillStyle='#70efcd';c.fillText(s.cmd.toUpperCase().slice(0,24),384,365,635);
   for(let i=0;i<16;i++){c.fillStyle=i<12?'#29db9b':'#f9ce52';c.fillRect(24,303-i*14,22,10);c.fillStyle='#41caff';c.fillRect(722,303-i*14,22,10)}
   lcd.needsUpdate=true;
   leds.forEach((m,i)=>m.color.setHex(i<(s.gear?Math.min(s.gear+4,11):0)?i<4?0x4ff68d:i<7?0xffdd35:0xff2535:0x303745))
  }
 }

 function tyreSet(g){
  const disc=group(g,0,0,.022,'brake'),clamp=group(g,0,0,.022,'caliper');
  const track=mat(0x514e50,.64,.27,grain(256,128,203,63));track.bumpMap=track.map;track.bumpScale=.003;
  annulus(disc,0,0,0,.509,.254,.079,track);
  annulus(disc,0,0,0,.295,.116,.14,dark);
  annulus(disc,0,0,.061,.14,.08,.185,steel);
  cyl(disc,0,0,.052,.09,.19,voidMat);
  for(const r of [.49,.477,.438,.369,.309,.285,.205,.152])ring(disc,0,0,r<.3?.071:.04,r,.0019,dark);
  for(let i=0;i<12;i++){
   const a=i*A/12;
   screw(disc,.258*cos(a),.258*sin(a),.076,.022);
   cyl(disc,.195*cos(a),.195*sin(a),.071,.024,.004,voidMat,20)
  }
  const holes=new j.Buffer,xyz=[],faces=[];
  for(let i=0;i<92;i++)for(let row=-1;row<=1;row++){
   const a=(i+row*.16)*A/92,off=xyz.length/3;
   for(let h=0;h<8;h++){
    const u=h*A/8,t=a+.015*cos(u);
    xyz.push(.5093*cos(t),.5093*sin(t),row*.019+.007*sin(u));
    if(h>1)faces.push(off,off+h-1,off+h)
   }
  }
  holes.setAttribute('position',new j.Attribute(xyz,3));holes.setIndex(faces);holes.computeVertexNormals();mesh(disc,holes,voidMat);
  const calBody=mat(0x4b4d51,.34,.86);
  const padShape=shape([[.356,-.228],[.46,-.228],[.508,-.117],[.508,.117],[.46,.228],[.356,.228],[.4,.092],[.4,-.092]]);
  const pads=[];
  for(const k of [-1,1]){
   const pad=slab(clamp,padShape,.025,voidMat,k*.06,.004,'pads');pads.push([pad,k]);
   slab(clamp,shape([[.372,-.245],[.476,-.245],[.542,-.13],[.556,.07],[.488,.245],[.373,.245],[.407,.032]]),.079,calBody,k*.113,.014)
  }
  for(const k of [-1,0,1]){
   const x=k?.453:.48;
   box(clamp,k?.495:.535,k*.158,0,.072,.077,.24,calBody);
   cyl(clamp,x,k*.174,.162,.042,.022,dark,28);screw(clamp,x,k*.174,.18,.022);
  }
  pipe(clamp,[[.434,.19,.171],[.53,.1,.172],[.537,.005,.174],[.512,-.12,.174],[.445,-.228,.17]],.012,steel);
  for(let i of [-1,1])bar(g,[-1.3,i*.46,-.89],[0,i*.228,-.127],.038,carbon,'v32arms');
  const rim=group(g,0,0,0,'wheel_1'),tyre=group(rim,0,0,0,'tyre');
  const lacquer=mat(0x292d38,.199,.81);
  annulus(rim,0,0,0,.661,.603,.698,lacquer);
  for(const s of [-1,1])for(const [r,m] of [[.657,steel],[.619,alloy],[.608,dark]])ring(rim,0,0,s*.348,r,.008,m);
  const spoke=new j.Shape;spoke.moveTo(.104,-.041);spoke.quadraticCurveTo(.198,-.029,.412,-.035);spoke.quadraticCurveTo(.5,-.029,.616,-.06);spoke.lineTo(.621,.025);spoke.quadraticCurveTo(.423,-.025,.302,.008);spoke.quadraticCurveTo(.184,.02,.104,.047);spoke.closePath();
  for(let n=0;n<10;n++){
   const arm=group(rim);arm.rotation.z=n*A/10;const o=slab(arm,spoke,.06,lacquer,.205,.009);o.rotation.y=-.169
  }
  cyl(rim,0,0,.201,.17,.077,lacquer);
  annulus(rim,0,0,.25,.123,.082,.07,steel);
  const nut=group(rim);cyl(nut,0,0,.3,.108,.073,bronze,12);cyl(nut,0,0,.344,.074,.025,dark);ring(nut,0,0,.358,.072,.005,steel);
  cyl(rim,-.487,.27,.325,.013,.076,steel,16);cyl(rim,-.487,.27,.371,.018,.02,bronze);
  const casing=mat(0xb9bec9,.518,.025);
  const tread=texture(2048,512,(c,w,h)=>{
   const a=c.createImageData(w,h);let seed=9;
   const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
   for(let i=0;i<a.data.length;i+=4){const v=56+rand()*39;a.data.set([v,v+1,v+4,255],i)}
   c.putImageData(a,0,0);
   for(let i=0;i<4200;i++){const x=w*rand(),y=h*rand();
    c.fillStyle=i%4?'#0c0e1890':'#b0a099a0';c.fillRect(x,y,1+rand()*6,rand()*3)}
   for(let i=0;i<55;i++){const x=w*rand(),y=h*rand();c.fillStyle='#24262b';c.beginPath();c.ellipse(x,y,rand()*11,rand()*4,rand(),0,A);c.fill()}
   for(const y of [146,239,363]){c.fillStyle='#1718226b';c.fillRect(0,y,w,1.3)}
   c.fillStyle='#d5cc9d9c';c.fillRect(515,138,4,236);c.fillStyle='#c9d0d480';c.fillRect(521,144,2,220)
  });
  casing.map=casing.bumpMap=tread;casing.bumpScale=.004;
  const wall=texture(1024,1024,()=>{});const decal=basic(0xffffff,wall);decal.transparent=true;decal.depthWrite=false;
  for(let k of [-1,1]){const plane=mesh(tyre,new j.Plane(2,2),decal,0,0,k*.421);plane.rotation.y=k<0?P:0;plane.material.side=0;
   for(const r of [.68,.69,.76,.873])ring(tyre,0,0,k*.413,r,.0045,r<.7?dark:rubber)}
  let last,skin,away=null;
  function compound(code){
   if(last===code)return;last=code;
   const {mark,color}=tyres[code],c=wall.image.getContext('2d');c.clearRect(0,0,1024,1024);c.save();c.translate(512,512);
   c.strokeStyle=c.fillStyle=color;c.lineWidth=15;
   for(let k=0;k<2;k++){
    c.beginPath();c.arc(0,0,424,-1.23,1.23);c.stroke();
    c.font='900 34px Arial';c.textAlign='center';const label=k?mark:'CONSTANT';
    for(let i=0;i<label.length;i++){c.save();c.rotate((i-(label.length-1)/2)*.064);c.fillText(label[i],0,-403);c.restore()}
    c.rotate(P)
   }
   c.fillStyle='#ebe3cf';c.beginPath();c.arc(393,37,8,0,A);c.fill();c.restore();wall.needsUpdate=true;
   if(skin){tyre.remove(skin);skin.geometry.dispose()}
   const profile=[[-.36,.648,0],[-.406,.682,.05],[-.416,.769,.1],[-.417,.855,.15],[-.405,.918,.2],[-.371,.971,.225]];
   for(let i=0;i<=100;i++){const u=i/50-1;profile.push([u*.337,1-.014*u**6,.25+.005*i])}
   for(const [z,r,v] of profile.slice(0,6).reverse())profile.push([-z,r,1-v]);
   const rain=code==='wet'||code==='inter';
   skin=lathe(tyre,profile,casing,'z',null,rain?368:136,rain?(i,k,a,z,r)=>{
    if(r<.967)return 0;const u=Math.abs(z),p=a/A*46-u*2.35+(z>0?.5:0);
    return Math.min(Math.abs(u-.14),Math.abs(u-.252))<.011||u<.013||p-Math.floor(p)<(code==='wet'?.21:.12)?(code==='wet'?.023:.014):0
   }:null)
  }
  return (s,dt)=>{
   compound(s.compound);
   rim.rotation.z=disc.rotation.z=-s.rotation;
   const target=+(s.shot==='frein');
   if(away===null||s.iso||s.instant)away=target;
   if(away!==target){
    away+=Math.sign(target-away)*Math.min(dt*1.35,Math.abs(target-away));
    s.between=away!==target
   }else s.between=false;
   const f=away*away*(3-2*away);
   rim.visible=away<.996;rim.position.z=.85*Math.min(1,f*3);rim.position.x=-Math.max(0,f-.185)*5.8;
   if(g===bench&&!s.iso)g.scale.setScalar(1+f*.467);
   nut.rotation.z=-away*17;nut.position.z=Math.min(away*2,.24);
   pads.forEach(([p,k])=>p.position.z=k*(.073-.018*s.brake/100));
   track.emissive.setHex(0xff3d06);track.emissiveIntensity=s.heat*1.22;
   clamp.position.x=.016*(1-s.brake/100);
  }
 }
 function tyresRig(g,s){
  pose=[[-.797,.169,1.18],2.65,2.29];
  return tyreSet(g)
 }
 function cog(g,n,r,w,m,id,axis='x'){
  const group0=group(g,0,0,0,id),pts=[],p=r*P/n;
  for(let i=0;i<n;i++)for(const [f,d] of [[-.5,-.75],[-.33,-.74],[-.248,-.1],[-.138,.56],[.138,.56],[.248,-.1],[.33,-.74]]){
   const a=(i+f)*A/n;pts.push([(r+p*d)*cos(a),(r+p*d)*sin(a)])
  }
  const body=shape(pts);
  const bore=new j.Shape;bore.absarc(0,0,r*.29,0,A,true);body.holes.push(bore);
  const o=slab(group0,body,w,m,0,.0029);
  if(axis==='x')o.rotation.y=P/2;if(axis==='y')o.rotation.x=-P/2;
  for(const sign of [-1,1]){
   const x=sign*(w*.5+.013);
   annulus(group0,axis==='x'?x:0,axis==='y'?x:0,axis==='z'?x:0,r*.78,r*.53,.011,dark,axis,undefined,44);
   ring(group0,axis==='x'?x:0,axis==='y'?x:0,axis==='z'?x:0,r*.735,.004,alloy,axis)
  }
  if(axis==='x'&&r>.245){
   for(let i=0;i<8;i++){
    const u=i*A/8,R=r*.639;
    cyl(group0,0,R*cos(u),R*sin(u),r*.066,w+.045,voidMat,14,'x');
    for(let k of [-1,1])ring(group0,k*(w*.5+.022),R*cos(u),R*sin(u),r*.069,.0039,steel,'x')
   }
  }
  return group0
 }
 function gearbox(g){
  pose=[[-1.02,.37,1.77],4.47,2.87,[.01,-.081,0]];
  const pairs=[],center=.732,module=center/32,caseMat=mat(0x7d848b,.34,.88);
  for(const s of [-1,1]){
   const shaft=group(g,0,s*center/2,0,'v32drive');
   cyl(shaft,0,0,0,.103,3.98,steel,64,'x');cyl(shaft,s*2.01,0,0,.076,.085,dark,20,'x');
   for(const k of [-1,1]){
    for(const [x,r,w,m] of [[1.63,.218,.14,dark],[1.726,.17,.045,steel],[1.766,.132,.029,bronze]])
     annulus(shaft,k*x,0,0,r,.097,w,m,'x');
    for(let i=0;i<19;i++){const a=i*A/19;cyl(shaft,k*1.878,.102*cos(a),.102*sin(a),.008,.204,alloy,6,'x')}
   }
  }
  const pairCount=[18,20,22,24,26,28,30,32];
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.352,n=pairCount[i],p=64-n;
   const m=mat(0xd0d5df,.211,.92),a=cog(g,n,n*module/2,.132,m,'gearbox'),b=cog(g,p,p*module/2,.132,m,'gearbox');
   a.position.set(x,center*.5,0);b.position.set(x,-center*.5,0);
   pairs.push({a,b,m,n,p});
   for(const sign of [-1,1])for(const j of [-1,1]){
    const y=sign*center/2;annulus(g,x+j*.085,y,0,.156,.101,.027,steel,'x','v32drive',44);
    annulus(g,x+j*.112,y,0,.147,.102,.018,bronze,'x','clutch',44)
   }
   if(i%2===0){annulus(g,x+.176,-center/2,0,.204,.107,.076,dark,'x','clutch',44);
    annulus(g,x+.176,center/2,0,.156,.107,.075,dark,'x','v32drive',44)}
  }
  const sleeve=group(g,0,-center/2,0,'clutch');
  annulus(sleeve,0,0,0,.211,.153,.083,gold,'x');
  bar(sleeve,[0,0,.194],[0,-.28,.536],.026,alloy);annulus(sleeve,0,-.28,.536,.07,.038,.103,steel,'x');
  cyl(g,0,-center/2-.28,.536,.034,3.26,steel,32,'x','v32drive');
  const caseGroup=group(g,0,0,0,'gearbox');
  for(const side of [-1,1]){
   const end=group(caseGroup,side*1.58,0,0);
   const casing=slab(end,rounded(1.18,1.97,.34),.091,caseMat,0,.011);casing.rotation.y=P/2;
   for(const y of [-center/2,center/2]){
    annulus(end,side*.063,y,0,.354,.24,.055,alloy,'x');ring(end,side*.098,y,0,.285,.011,steel,'x');
    for(let i=0;i<8;i++)cyl(end,side*.097,y+.311*sin(i*P/4),.311*cos(i*P/4),.024,.032,dark,6,'x')
   }
   for(const z of [.145,-.31]){box(caseGroup,0,side*.974,z,3.16,.071,.104,caseMat)}
   for(let i=0;i<8;i++){
    const x=(i-3.5)*.427;box(caseGroup,x,side*.966,-.293,.04,.055,.504,alloy);
    cyl(caseGroup,x,side*.966,.197,.057,.032,alloy,28);cyl(caseGroup,x,side*.966,.216,.031,.011,voidMat,18)
   }
  }
  box(caseGroup,0,0,-.609,3.16,1.96,.053,dark);
  let out=0;
  return (s,dt)=>{
   const picked=pairs[s.gear-1]||pairs[0];
   if(s.play)out-=dt*2.4*s.rate*picked.n/picked.p;
   pairs.forEach(({a,b,m,n,p},i)=>{
    a.rotation.x=s.rotation-P/2;b.rotation.x=-s.rotation*n/p+P/2+P/p;
    m.color.setHex(i===s.gear-1?0xffba39:0xbac0cb);m.emissive.setHex(i===s.gear-1?0x492203:0)
   });
   const x=picked.a.position.x;sleeve.position.x=x+((s.gear%2)?1:-1)*.142;
   sleeve.children[0].rotation.x=out;caseGroup.visible=!s.bare;
  }
 }

 function stream(g,points,color,n=8){
  const curve=new j.Curve(points.map(a=>V(...a))),m=basic(color),p=group(g);
  const dots=Array.from({length:n},()=>ball(p,0,0,0,.022,m));
  return (t,show=true,reverse=false)=>{
   p.visible=show;if(!show)return;
   dots.forEach((dot,i)=>{const u=(t+i/n)%1;dot.position.copy(curve.getPointAt(reverse?1-u:u))})
  }
 }
 function aero(g,s){
  const front=s.shot==='avant';pose=[[-1.76,1.19,.977],4.37,2.91,[0,.067,0]];
  const supports=group(g,0,0,0,front?'front':'rear'),foils=[];
  function wing(x,y,width,tilt,mat){
   const f=group(supports,x,y,0);
   const sh=new j.Shape;sh.moveTo(-width*.48,.045);sh.bezierCurveTo(-width*.74,-.08,-width*.145,-.232,width*.52,.094);sh.bezierCurveTo(0,.01,-width*.27,.039,-width*.48,.045);
   slab(f,sh,2.68,mat,0,.009);
   const trim=box(f,width*.474,.079,0,.039,.024,2.69,red);
   f.rotation.z=tilt;return f
  }
  wing(-.495,-.16,.83,.03,carbon);
  foils.push(wing(.116,.011,.486,.333,red),wing(.524,.211,.427,.52,carbon));
  for(let k of [-1,1]){
   const end=shape([[-.95,-.22],[-.83,-.354],[.69,-.354],[.81,.44],[.71,.565],[.36,.497],[-.69,.048]]);
   slab(supports,end,.023,red,k*1.377,.015);
   for(const [x,y] of [[-.54,-.136],[.116,.011],[.524,.211]])screw(supports,x,y,k*1.413,.041);
   if(front&&k===1){const lip=wing(-.85,-.261,.267,.02,dark);lip.scale.z=.98}
   if(!front)bar(supports,[-.39,-.27,k*.187],[-.51,front?.68:-.875,k*.187],.041,dark,front?'nose':'rear')
  }
  if(front){
   const pts=[],faces=[],profile=[[-.847,.315,.03,.021],[-.81,.317,.104,.074],[-.74,.331,.174,.102],[-.614,.356,.226,.123],[-.319,.429,.234,.135],[.01,.538,.242,.15],[.572,.718,.301,.188],[1.235,.863,.328,.221]];
   for(let i=0;i<profile.length;i++)for(let n=0;n<40;n++){
    const u=n*A/40,[x,y,w,h]=profile[i],a=40*i+n,b=40*i+(n+1)%40;
    const edge=t=>Math.sign(t)*Math.pow(Math.abs(t),.75);
    pts.push(x,y+h*edge(sin(u)),w*edge(cos(u)));
    if(i>0)faces.push(a-40,b-40,b,a-40,b,a)
   }
   const geo=new j.Buffer;geo.setAttribute('position',new j.Attribute(pts,3));geo.setIndex(faces);geo.computeVertexNormals();
   mesh(g,geo,red,0,0,0,'nose');
   for(let sign of [-1,1]){
    slab(g,shape([[-.631,-.153],[-.49,-.164],[-.36,.31],[-.577,.311]]),.036,carbon,sign*.134,.006,'nose');
    pipe(g,profile.slice(1).map(([x,y,w,h])=>[x,y-.043,sign*w*.974]),.009,dark,'nose')
   }
  }
  else{box(g,-.51,-.881,0,.39,.066,1.1,carbon,'floor');box(g,-.51,-.69,0,.098,.206,.139,basic(0xec1e29),'light')}
  const stems=foils.map(()=>bar(g,[0,0,0],[1,1,1],.017,steel,'rear'));
  const flows=Array.from({length:6},(_,i)=>Array.from({length:10},()=>ball(g,0,0,0,.015,basic(i<3?0x69cdfb:0x96fff0))));
  return s=>{
   const u=s.wing;foils.forEach((o,i)=>{
    const flip=!front&&s.style==='ferrari'&&i===1;
    o.rotation.z=(i?.52:.333)*(1-u)+(flip?P:0)*u;
    o.position.y=(i?.211:.011)+u*(front?-.07:flip?.085:.19);
    const tip=V(.158,0,0).applyEuler(o.rotation).add(o.position);
    align(stems[i],[-.51,.05,.01],[...tip.toArray()])
   });
   flows.forEach((line,i)=>line.forEach((o,j)=>{
    o.visible=s.air;const x=((s.time*.48+j/line.length)%1)*3.2-1.6;
    o.position.set(x,(i<3?.221:-.392)+(1-u)*Math.max(0,x+.43)**1.37*.438+u*.16*(x+1.6),((i%3)-1)*.92)
   }))
  }
 }
 function steering(g,s){
  pose=s.shot==='suspension'?[[.9,.45,1.74],2.08,1.41,[-.518,.57,0]]:[[.68,.74,2.28],3.7,2.69];
  const base=group(g,-1.23,.015,0,'v32frame');box(base,0,0,0,.226,1.456,1.318,carbon);
  const rim=group(g,1,0,0,'v32upright');annulus(rim,0,0,0,.453,.215,.127,dark,'x');
  cyl(rim,0,0,0,.215,.308,alloy,24,'x');cyl(rim,.172,0,0,.123,.144,bronze,12,'x');
  for(let k=0;k<8;k++){const a=k*A/8;cyl(rim,.087,.257*sin(a),.257*cos(a),.026,.061,steel,6,'x')}
  const arms=[];
  for(const z of [-.526,.526])for(const y of [-.271,.271]){
   const a=[-1.1,y,z];ball(g,...a,.082,alloy,'v32frame');bar(g,[-1.28,y,z],a,.066,dark,'v32frame');
   arms.push({o:bar(g,a,[.884,y,0],.042,carbon,'v32arms'),a,y});
   bar(rim,[-.15,y,0],[0,y*.5,0],.057,dark)
  }
  const rack=cyl(g,-.652,-.098,.617,.041,1.039,alloy,36,'x','v32rack');
  const tie=bar(g,[-.21,-.098,.617],[1,-.052,.31],.027,steel,'direction');
  const push=bar(g,[.89,-.27,0],[-.44,.613,0],.035,carbon,'v32rocker');
  const rocker=group(g,-.284,.51,0,'rocker');
  slab(rocker,shape([[-.154,.128],[.037,-.061],[.117,.18],[-.073,.245]]),.14,alloy);
  for(const x of [-.11,0,.071])screw(rocker,x,x? .153:0,.076,.038);
  bar(g,[-1.103,.446,0],[-.284,.51,0],.043,dark,'v32frame');
  const spring=group(g,0,0,0,'dampers');cyl(spring,0,0,0,.056,1,steel,30,'y');cyl(spring,0,-.196,0,.084,.572,dark,32,'y');
  for(const y of [-.435,.435])cyl(spring,0,y,0,.135,.066,gold,48,'y');
  const pts=Array.from({length:154},(_,i)=>[.11*cos(i*.357),i*.0054-.415,.11*sin(i*.357)]);
  pipe(spring,pts,.018,red,'suspension',180);
  return s=>{
   const h=s.bump*.0044,l=Math.sqrt(1.95**2-h**2),x=l-.95;
   const a=s.corner>=2?0:s.steer*.0048;
   rim.position.set(x,h,0);rim.rotation.y=a;
   arms.forEach(({o,a,y})=>align(o,a,[x-.15,h+y,0]));
   const target=V(0,-.053,.318).applyEuler(rim.rotation).add(rim.position);
   rack.position.x=target.x-Math.sqrt(Math.max(.02,1.212**2-(target.y+.098)**2-(target.z-.617)**2))-.52;
   align(tie,[rack.position.x+.52,-.098,.617],target.toArray());
   rocker.rotation.z=h*1.9;const pivot=(x,y)=>V(x,y,0).applyEuler(rocker.rotation).add(rocker.position).toArray();
   align(push,[x-.15,h-.27,0],pivot(.071,.153));align(spring,[-1.12,.664,0],pivot(-.11,.153));
  }
 }
 function turbo(g){
  pose=[[1.05,.46,1.93],4.17,2.48,[-.09,0,0]];
  const unit=group(g,.335,.04,0,'turbo'),hot=group(g,-.81,-.081,-.316,'exhaust');
  for(const [g0,m] of [[unit,alloy],[hot,bronze]]){
   ring(g0,0,0,0,.634,.215,m);annulus(g0,0,0,.086,.588,.419,.253,steel);
   annulus(g0,0,0,.203,.479,.42,.134,alloy);annulus(g0,0,0,.286,.479,.411,.037,steel);
   cyl(g0,0,0,-.107,.436,.132,voidMat);
   for(let i=0;i<10;i++){const a=i*A/10;screw(g0,.598*cos(a),.598*sin(a),.218,.026)}
  }
  const blade=shape([[.047,0],[.22,.079],[.392,.069],[.392,.086],[.202,.125],[.053,.041]]);
  const rotors=[unit,hot].map((o,k)=>{
   const imp=group(o,0,0,.108);
   for(let i=0;i<14;i++){const f=slab(imp,blade,.126,k?bronze:steel,0,.005);f.rotation.z=i*A/14}
   cyl(imp,0,0,.035,.092,.226,alloy);cyl(imp,0,0,.17,.057,.058,steel,6);return imp
  });
  const hotPath=[[-1.86,-.684,.489],[-1.515,-.562,.431],[-1.108,.509,.143],[-.755,.535,-.287]];
  const coldPath=[[.301,.664,.001],[1.108,.632,0],[1.456,.293,.051],[1.691,.158,.205]];
  for(const [path,m,id] of [[hotPath,bronze,'exhaust'],[coldPath,alloy,'chargeair']]){
   pipe(g,path,.166,m,id);for(let i=0;i<3;i++){const a=path[i],b=path[i+1];align(cyl(g,0,0,0,.191,.055,dark,40,'y',id),a,b).scale.y=.056}
  }
  const inlet=stream(g,[[1.17,.102,1.483],[.64,.072,.69],[.329,.046,.16]],0x55dafa);
  const air=stream(g,coldPath.map(([x,y,z])=>[x,y,z+.198]),0x73caff);
  const gases=stream(g,hotPath.map(([x,y,z])=>[x,y,z+.188]),0xff8731);
  return s=>{rotors.forEach(o=>o.rotation.z=s.rotation*3.1);
   const show=s.flow!=='none';inlet(s.time*.62,show);air(s.time*.59,show);gases(s.time*.81,show&&s.flow!=='air')}
 }
 function energy(g){
  pose=[[-1.84,.85,1.62],4.6,2.911,[-.04,-.055,0]];
  const motor=group(g,-.385,0,0,'mguk'),stator=mat(0x565e68,.265,.85);
  annulus(motor,0,0,0,.807,.669,1.52,stator,'x');
  for(let i=0;i<22;i++)ring(motor,-.51+i*.055,0,0,.806,.008,alloy,'x');
  for(const x of [-.727,.673]){
   annulus(motor,x,0,0,.86,.687,.092,dark,'x');
   for(let i=0;i<12;i++){const a=i*A/12;cyl(motor,x-.056,.776*sin(a),.776*cos(a),.036,.068,steel,6,'x')}
  }
  const coils=[];
  for(let i=0;i<18;i++){
   const k=group(motor,0,0,0,'electric_path');k.rotation.x=A*i/18;
   box(k,-.188,.574,0,1.2,.146,.094,dark);
   for(let i=0;i<5;i++){const w=ring(k,-.813+i*.034,.582,0,.087,.017,copper,'x');w.scale.x=1.236}
   coils.push(ball(k,-.868,.595,0,.021,basic(0xffcd6f)))
  }
  const rotor=group(motor,0,0,0,'mguk');
  cyl(rotor,-.179,0,0,.427,1.336,steel,64,'x');cyl(rotor,-.87,0,0,.431,.091,dark,64,'x');
  cyl(rotor,-.96,0,0,.194,.197,bronze,48,'x');cyl(rotor,-1.187,0,0,.129,.421,steel,24,'x');
  for(let i=0;i<8;i++){const a=i*P/4;cyl(rotor,-.924,.324*sin(a),.324*cos(a),.031,.057,steel,6,'x')}
  const pack=group(g,1.41,-.112,0,'battery');box(pack,0,0,0,1.19,1.078,1.366,carbon);
  const cells=[];for(let i=0;i<10;i++){
   cells.push(box(pack,-.509+i*.112,.579,0,.087,.124,1.204,basic(0x57e0bd)));
   box(pack,-.509+i*.112,0,.691,.068,.867,.02,alloy)
  }
  box(g,.591,.11,0,.376,.763,.925,alloy,'electronics');
  const paths=[-1,1].map(k=>{
   const path=[[-.41,.701,k*.458],[-.125,.947,k*.498],[.617,.878,k*.547],[1.194,.468,k*.48]];
   pipe(g,path,.061,mat(0xf46d13,.37,.09),'electric_path');
   return stream(g,path.map(([x,y,z])=>[x,y+.067,z]),0xfff198,6)
  });
  return s=>{
   const on=s.current&&s.power!=='thermal';
   rotor.rotation.x=s.rotation;paths.forEach(fn=>fn(s.time*.41,on,s.power==='boost'));
   cells.forEach((o,i)=>o.material.color.setHex(i*10<s.soc?0x52e6bf:0x36404d));
   coils.forEach((o,i)=>o.visible=on&&((s.time*3+i/4)%1)<.43)
  }
 }

 function drive(g){
  pose=[[-1.13,1.07,2.12],5.71,2.96,[-.19,0,0]];
  const cage=group(g,0,0,0,'v32diff'),shafts=[];
  const crown=cog(cage,42,.795,.13,steel,'v32diff');crown.position.x=.432;
  const pinion=cog(g,14,.245,.21,bronze,'v32drive','z');pinion.position.set(.428,0,-1.03);
  cyl(g,.428,0,-1.476,.131,.84,steel,28,'z','v32drive');
  for(const k of [-1,1]){
   const shaft=group(g,0,0,0,'v32drive');shafts.push(shaft);
   cyl(shaft,1.22*k,0,0,.077,1.986,steel,40,'x');
   const side=cog(shaft,16,.246,.094,bronze,'v32diff');side.position.x=k*.243;
   for(const [x,r,m] of [[.646,.214,alloy],[.75,.189,dark],[.843,.16,alloy],[1.68,.134,dark],[1.868,.158,steel],[2.011,.231,dark]]){
    cyl(shaft,k*x,0,0,r,.157,m,36,'x');ring(shaft,k*x,0,0,r,.009,steel,'x')
   }
   for(let i=0;i<6;i++)ring(shaft,k*(1.71-i*.047),0,0,.132-i*.008,.024,rubber,'x');
   box(shaft,k*1.231,.073,0,.551,.015,.025,basic(k<0?0xf9bd33:0x50cfff));
   box(shaft,k*2.08,.14,0,.057,.175,.038,basic(k<0?0xf9bd33:0x50cfff));
   annulus(cage,k*.378,0,0,.538,.296,.091,dark,'x');
   for(let i=0;i<10;i++){const a=i*A/10;cyl(cage,k*.444,.453*cos(a),.453*sin(a),.035,.059,alloy,6,'x')}
   bar(cage,[-.339,0,k*.46],[.343,0,k*.46],.059,dark)
  }
  const planets=[-1,1].map(k=>{const p=cog(cage,14,.19,.094,steel,'v32diff','y');p.position.y=.24*k;return p});
  cyl(cage,0,0,0,.061,.89,alloy,20,'y');
  let phase=0,delta=0;
  return (s,dt)=>{
   const d=dt*s.speed/21*s.rate;if(s.play){phase+=d;delta+=d*s.diff/100}
   cage.rotation.x=phase;pinion.rotation.z=-3*phase;
   planets.forEach((p,i)=>p.rotation.y=(i?-1:1)*delta*16/14);
   shafts.forEach((o,i)=>o.rotation.x=phase+(i?-1:1)*delta)
  }
 }
 function engine(g,s){
  const n=({v6:6,v8:8,v10:10,v12:12})[s.arch]||1,two=s.arch==='two',v=n>1;
  pose=v?[[1.31,.91,2.55],Math.max(4,n*.54+.8),3.64,[0,.582,0]]:[[.46,.304,1.999],2.549,3.225,[0,.763,0]];
  const shaft=group(g,0,0,0,'engine'),units=[],banks=v?n/2:1,span=banks*.893;
  const glass=Object.assign(mat(0x87ceeb,.25,.12),{transparent:true,opacity:.113,depthWrite:false});
  const crank=mat(0x54606b,.25,.84);
  for(let i=0;i<n;i++){
   const k=v?i%2:0,b=v?Math.floor(i/2):0;
   const x=(b-(banks-1)/2)*.893,offset=b*A/banks,beta=v?(k?1:-1)*P/4:0;
   const pivot=group(g,x,0,0,'pistons');pivot.rotation.x=beta;
   if(!k){
    const block=group(shaft,x,0,0);block.rotation.x=offset;
    for(const sign of [-1,1]){
     const web=slab(block,rounded(.353,.866,.167),.094,crank,0,.009);web.rotation.y=P/2;web.position.set(sign*.34,-.043,0);
     cyl(block,sign*.34,-.25,0,.216,.126,alloy,34,'x');cyl(block,sign*.419,0,0,.128,.145,steel,40,'x')
    }
    cyl(block,0,.296,0,.099,.664,steel,32,'x')
   }
   const yoke=group(pivot,v?(k?.128:-.128):0,0,0);
   const pin=group(yoke,0,0,0,'engine');annulus(pin,0,0,0,.138,.093,.162,bronze,'x');cyl(pin,0,0,0,.098,.173,steel,32,'x');
   const rod=bar(yoke,[0,0,0],[0,1,0],.065,alloy,'engine');
   const center=bar(yoke,[0,0,0],[0,1,0],.037,dark,'engine');
   const piston=group(pivot,0,0,0,'pistons');
   cyl(piston,0,0,0,.348,.345,alloy,88,'y');cyl(piston,0,.162,0,.353,.054,steel,88,'y');
   for(const dy of [.127,.089,.036]){ring(piston,0,dy,0,.35,.009,dark,'y');ring(piston,0,dy-.009,0,.35,.004,steel,'y')}
   cyl(piston,0,-.076,0,.076,.704,dark,48,'x');cyl(piston,0,-.076,0,.049,.714,steel,40,'x');
   const sleeve=annulus(pivot,0,1.18,0,.376,.366,1.033,glass,'y');
   for(const h of [.706,1.693])ring(pivot,0,h,0,.368,.017,alloy,'y');
   const gas=Object.assign(basic(0xff7623),{transparent:true,opacity:.27,depthWrite:false});
   const charge=cyl(pivot,0,0,0,.348,1,gas,48,'y','v39flow');
   const flash=ball(pivot,0,1.636,0,.082,basic(0xffe499),'v39flow');
   cyl(pivot,0,1.736,0,.042,.185,steel,16,'y','fuel_feed');cyl(pivot,0,1.88,0,.043,.115,mat(0xe4e3e1,.3,0),16,'y','fuel_feed');
   const valves=[];
   for(const sign of [-1,1]){
    const intake=sign<0,m=intake?alloy:bronze,id=intake?'chargeair':'exhaust';
    const valve=group(pivot,sign*.176,1.702,0,id);valve.visible=!two;
    cyl(valve,0,0,0,.123,.039,m,36,'y');cyl(valve,0,.175,0,.023,.34,steel,18,'y');
    const cam=group(pivot,sign*.176,2.106,0,id);cam.visible=!two;if(!two)cyl(cam,0,0,0,.042,.893,steel,28,'x');
    cyl(cam,0,.017,0,.083,.167,crank,32,'x');cyl(cam,0,-.046,0,.047,.171,alloy,32,'x');
    const edge=two?1.208:1.75;
    const tube=[[sign*.58,edge+.042,.145],[sign*.392,edge+.062,.063],[sign*.226,edge,0],[sign*.195,edge-.204,0]];
    pipe(pivot,tube.slice(0,3),.059,m,id);
    valves.push({valve,cam,intake,flow:stream(pivot,tube,intake?0x4abffa:0xff9a5c,4)})
   }
   units.push({piston,pin,rod,center,sleeve,charge,flash,valves,offset:offset-beta+(b%2?A:0)})
  }
  for(const k of [-1,1]){cyl(shaft,k*(span*.5+.09),0,0,.115,.39,steel,44,'x');annulus(shaft,k*(span*.5+.18),0,0,.174,.098,.061,gold,'x')}
  return s=>{
   const angle=s.angle*P/180-units[0].offset;shaft.rotation.x=angle;
   for(const u of units){
    const a=angle+u.offset,d=((a%(A*2))+A*2+1e-10)%(2*A),y=.296*cos(a),z=.296*sin(a),h=y+Math.sqrt(1.013**2-z*z)+.076;
    u.piston.position.y=h;u.pin.position.set(0,y,z);align(u.rod,[0,y,z],[0,h-.076,0]);align(u.center,[.044,y,z],[.044,h-.076,0]);
    u.sleeve.visible=s.sleeves;
    const phase=two?(d%A<145*P/180?2:d%A<220*P/180?0:1):Math.floor(d/P);
    u.charge.material.color.setHex([0x4bbdff,0xd4a03e,0xff621c,0x93979d][phase]);
    u.charge.position.y=(1.68+h+.192)/2;u.charge.scale.y=Math.max(.015,1.68-h-.192);
    u.flash.visible=two?d%A<.31:Math.abs(d-A)<.19;
    for(const {valve,cam,intake,flow} of u.valves){
     const isOpen=two?(d%A>2.51&&d%A<3.86):phase===(intake?0:3);
     cam.rotation.x=(d-(intake?P*.5:P*3.5))*.5;
     valve.position.y=1.702-(isOpen?.134*sin(d)**2:0);flow(s.angle/112,isOpen,!intake)
    }
   }
  }
 }
 function integrate(car){
  finishes();
  const carrier=new j.Group,renderWheel=wheel(carrier);
  renderWheel({steer:0,gear:4,page:0,bb:56,cmd:'Prêt'});
  const model=carrier.children[0];model.scale.setScalar(.405);
  model.traverse(o=>{if(o.isMesh){let p=o;while(p&&!p.userData.part)p=p.parent;o.userData.id=p?.userData.part||'steering'}});
  car.cockpit(model);
  const variants=new Map();
  function install(code){
   if(!variants.has(code)){
    const demo=new j.Group,drive=tyreSet(demo);
    drive({rotation:0,brake:0,heat:0,compound:code,shot:'pneu'});
    variants.set(code,demo.children.find(o=>o.userData.part==='wheel_1'))
   }
   for(const {g,c,i,sign} of car.corners){
    const mount=variants.get(code).clone(true);mount.position.copy(c);
    mount.scale.set(.352,.352,c.x<0?.334:.407);mount.rotation.y=sign<0?P:0;
    mount.traverse(o=>{if(o.isMesh)o.userData.id='wheel_'+i});
    g.clear();g.add(mount)
   }
  }
  window.FC67tyres=install;install(car.compound);
  for(const [i,pair] of car.gears.entries()){
   const n=18+i*2;
   for(const [mesh,n0] of [[pair.a,n],[pair.b,64-n]]){
    const t=cog(new j.Group,n,n0*.732/64,.129,mesh.material,'gearbox');
    const scale=.16/.732;
    mesh.geometry=t.children[0].geometry;mesh.clear();
    mesh.scale.set(scale,scale,scale*.54);
    for(const o of t.children.slice(1)){
     const child=o.clone();child.rotation.y-=P/2;child.position.set(0,0,o.position.x);child.userData.id='gearbox';mesh.add(child)
    }
   }
  }
 }


 const makers={wheel,tyres:tyresRig,gear:gearbox,energy,motor:turbo,engine,steering,drive,aero};
 return {integrate,show,leave,draw,fit,zoom,home,isolate,supports:k=>!!makers[k],get active(){return active}}
};

