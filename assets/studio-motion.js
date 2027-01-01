/* Projections de l'atelier. Repère de travail 540 × 302, sans déformation de l’illustration. */
window.FC62draw=function(c,s){
 const {shot,time:t,rotation:a}=s,pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin;
 const gold='#ffbf4a',mint='#55f6c2',blue='#71defe',red='#ff5646',white='#fff';
 c.setTransform(c.canvas.width/540,0,0,c.canvas.height/302,0,0);c.clearRect(0,0,540,302);
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const stroke=(pts,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const text=(x,y,v,color=white,size=12)=>{c.fillStyle=color;c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillText(v,x,y)};
 const gradient=(x,y,u,v,cols)=>{const g=c.createLinearGradient(x,y,u,v);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
 const steel=['#242a34','#858d98','#f9fcff','#919ba7','#32343c','#7a828b'];
 function flow(points,color,f=1,speed=1){
  c.save();c.lineCap='round';c.lineDashOffset=-t*speed*48;c.setLineDash([17,35]);c.globalAlpha=.72;stroke(points,color,1.35*f);c.setLineDash([]);
  c.shadowBlur=6;c.shadowColor=color;
  for(let i=0;i<4;i++){let p=((t*speed*.21+i/4)%1)*(points.length-1),k=Math.floor(p),q=p-k;
   dot(...points[k].map((x,n)=>x+(points[k+1][n]-x)*q),1.9*f,color)}
  c.restore()
 }
 function local(x,y,scx,scy,fn,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scx,scy);fn();c.restore()}
 function ring(r,color,w=1,start=0,end=tau){c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function disk(r){dot(0,0,r,gradient(-r,-r,r,r,steel));dot(0,0,.81*r,'#10151d');ring(.59*r,'#858893',1.3)}
 if(s.pass){
  const u=s.passTime,d=window.F1Lab36.scenario(u,s.assist),gap=d.b-d.a;
  c.fillStyle=gradient(0,0,0,302,['#192835','#0e171c','#19222e']);c.fillRect(0,0,540,302);
  for(let y of [42,254]){
   c.fillStyle=white;c.fillRect(0,y,540,3);for(let i=0;i<16;i++){c.fillStyle=i%2?'#f02737':white;c.fillRect(i*40-d.a*7%80,y===42?30:257,40,12)}
  }
  for(let i=0;i<14;i++){let x=i*58-d.a*7%58;c.fillStyle='#eee2';c.fillRect(x,144,31,2)}
  function racecar(x,y,col,tail){
   local(x,y,1,1,()=>{
    if(tail){for(let j of [-1,1])flow([[-32,12*j],[-66,15*j],[-126,21*j],[-180,26*j]],'#8ce1ff66',.8,2)}
    c.shadowColor='#000a';c.shadowBlur=7;c.shadowOffsetY=3;
    if(s.cars){
     c.drawImage(s.cars[tail?1:0],-47,-23.5,94,47);c.shadowBlur=0;c.shadowOffsetY=0;
     if(u>=8&&u<16&&s.assist&&!tail)flow([[-43,0],[-60,0],[-80,0]],mint,1.5,2);
     return
    }
    c.fillStyle='#10141d';c.fillRect(-24,-11,42,22);c.fillRect(-30,-12,6,24);c.fillRect(22,-14,8,28);
    c.shadowBlur=0;c.shadowOffsetY=0;
    for(const j of [-1,1])for(const x of [-19,17]){
     stroke([[x-5,0],[x,11*j],[x+5,0]],'#69717d',1.5);
     c.fillStyle=gradient(x-5,0,x+6,0,['#030405','#424448','#151821','#000']);c.fillRect(x-6,j*12-4,12,8)
    }
    const fill=gradient(0,-10,0,10,['#170e17',col,'#ffffff',col,'#17101c']);
    c.beginPath();c.moveTo(-26,-3);c.bezierCurveTo(-14,-3,-5,-14,6,-9);c.lineTo(9,-4);c.lineTo(28,-2);c.lineTo(28,2);c.lineTo(9,4);c.lineTo(6,9);c.bezierCurveTo(-5,14,-14,3,-26,3);c.fillStyle=fill;c.fill();
    dot(3,0,5,'#121721');dot(2,0,2.7,'#ffd44d');stroke([[-28,-11],[-28,11]],col,2);
    if(u>=8&&u<16&&s.assist&&!tail)flow([[-29,0],[-60,0],[-80,0]],mint,1.5,2)
   })
  }
  // The gap is plotted on a compressed scale so both cars stay in frame.
  const separation=420*Math.tanh(gap/38),xc=270-separation*.5;racecar(xc+separation,105,'#419bfa',true);racecar(xc,105+97*Math.max(d.lane,Math.min(1,Math.max(0,(109-Math.abs(separation))/35))),'#ff122a',false);
  text(270,21,'Écart  '+Math.abs(gap).toFixed(1).replace('.',',')+' m   ·   '+(gap>0?'Bleue devant':'Rouge devant'),white,12);
  text(137,290,'ROUGE   '+Math.round(d.va*3.6)+' km/h','#ff7a7a');text(391,290,'BLEUE   '+Math.round(d.vb*3.6)+' km/h',blue);return
 }
 if(shot==='volant'){
  c.fillStyle='#030d19';c.fillRect(222,75,114,52);
  text(279,85,['GEAR','BRAKE','MODE'][s.page],blue,7);
  text(279,111,s.page===1?s.bb.toFixed(1)+'%':s.page===2?'RACE':s.gear||'N',white,s.page?16:29);
  text(279,123,s.cmd.toUpperCase().slice(0,23),mint,7);
  for(let n=0;n<9;n++){let col=n<3?mint:n<6?gold:red;c.shadowBlur=5;c.shadowColor=col;dot(239+n*11.35,58.8,3,n<=s.gear?col:'#351f21')}c.shadowBlur=0;
  if(s.pin){local(s.pin[0],s.pin[1],1,1,()=>ring(13+sin(t*4),mint,2))}
 }else if(shot==='monoplace'){
  if(s.air){
   for(let i=0;i<3;i++)flow([[-10,173-i*22],[88,155-i*25],[172,117-i*19],[260,83-i*15],[366,62-i*19],[550,66-i*16]],'#8adcff',.85,1.2+s.wing);
   flow([[3,246],[150,252],[275,250],[425,206],[546,159]],mint,1.2,1.45)
  }
 }else if(shot==='avant'||shot==='arriere'){
  const front=shot==='avant';
  for(let n=0;n<4;n++){
   const h=n*13,bend=(1-s.wing)*52;
   flow(front?[[-20,250-h],[109,230-h],[202,200-h],[305,187-h],[439,167-h-bend],[543,149-h-bend]]:[[536,103-h],[435,98-h],[355,91-h],[214,89-h],[80,85-h-bend],[-6,87-h-bend]],blue,1,1.5+s.wing)
  }
  if(!front){const x=385,y=173;const light=c.createRadialGradient(x,y,0,x,y,32);light.addColorStop(0,'#ff190866');light.addColorStop(1,'#ff150000');dot(x,y,32,light)}
 }else if(shot==='pneu'){
  local(340,149,.585,1,()=>{
   ring(135,s.tint,5.25);
   if(a>0){
    dot(0,0,109,'#0a0c11');ring(110,'#838894',2);ring(105,'#353a45',3);ring(83,'#272b31',33);
    for(let i=0;i<32;i++)dot(86*cos(a+i*pi/16),86*sin(a+i*pi/16),2,'#121316');
    for(let i=0;i<10;i++){
     c.save();c.rotate(a+i*pi/5);c.beginPath();c.moveTo(14,-13);c.bezierCurveTo(53,-7,84,-1,107,-8);c.lineTo(107,7);c.bezierCurveTo(62,0,28,5,16,14);c.closePath();c.fillStyle=gradient(0,-9,0,8,['#777f88','#30323b','#10131b','#020307','#929aa2']);c.fill();c.restore()
    }
    disk(22);ring(120,'#ffffffcc',4,a,a+.18)
   }
  },-.052)
 }else if(shot==='frein'){
  c.save();c.beginPath();c.moveTo(392,56);c.lineTo(397,86);c.lineTo(388,133);c.lineTo(393,223);c.lineTo(386,260);c.lineTo(236,294);c.lineTo(231,31);c.closePath();c.clip();
  local(343,159,.692,1,()=>{
   ring(89,'rgba(255,60,8,'+s.heat*.81+')',52);
   for(let n=0;n<30;n++)ring(98,'#03050888',4,a+n*tau/30,a+n*tau/30+.035);
   ring(108,'#ffbc5f',3,a,a+.18);ring(77,'#d7e1ebaa',2,a+pi,a+pi+.11)
  },.094);c.restore();
  if(s.brake)flow([[454,154],[428,154],[399,154]],gold,1.3,s.brake*.025)
 }else if(shot==='turbo'){
  local(361,152,.81,1,()=>{
   dot(0,0,75,'#070a0e');
   for(let i=0;i<12;i++){
    const u=i*pi/6+3*a,d=.5+.4*cos(u);
    c.save();c.rotate(u);c.beginPath();c.moveTo(12,-5);c.bezierCurveTo(34,-9,55,-1,73,-14);c.lineTo(74,7);c.bezierCurveTo(51,11,37,2,12,5);c.closePath();
    c.fillStyle=gradient(0,-12,0,9,['#12151c','#20232c','#686875','rgb('+[232*d,235*d,252*d].map(Math.round)+')','#10131a']);c.fill();c.restore()
   }
   disk(18);dot(0,0,8,'#929396');disk(6)
  },-.08);flow([[127,-8],[59,29],[46,97],[76,159],[153,185]],gold,1,1.4);
 }else if(shot==='hybride'){
  local(176,164,.67,1,()=>{ring(18,'#c6d6de',2,a,a+.65);ring(11,'#484854',2,a+pi,a+pi+.82)});
  if(s.power!=='thermal'&&s.current){
   const path=[[542,141],[481,100],[448,42],[382,12],[305,26],[271,71]];
   flow(s.power==='boost'?path:path.reverse(),s.power==='boost'?gold:mint,1.6,1.7)
   local(231,151,.675,1,()=>{ring(89,s.power==='boost'?gold:mint,4,a,a+1.6);ring(89,white,2,a+pi,a+pi+1.6)})
  }
 }else if(shot==='boite'){
  for(const [x,y,r] of [[182,99,47],[253,83,44],[321,69,41],[395,60,35],[201,192,50],[272,174,50],[331,155,48],[389,144,45],[449,129,42]]){
   const sign=y<110?1:-1;
   local(x,y,.39,1,()=>{const v=sign*a*(sign===1?1:.45+s.gear*.07);ring(r,'#e4f4ff99',3,v,v+.27);ring(r-3,'#151921aa',3,v+pi,v+pi+.23)},-.29)
  }
  if(s.gear)flow([[142,111],[158+(s.gear-1)*32,105-(s.gear-1)*6.8],[184+(s.gear-1)*32,200-(s.gear-1)*8.4],[503,121]],gold,1.35,.95)
 }else if(shot==='pont'){
  for(const sign of [-1,1])local(270+sign*136,163,.17,1,()=>{for(let k=0;k<4;k++){const u=(sign<0?-1:1)*a*(1+sign*s.diff/100)+k*pi/2;ring(20,k?white:gold,4,u,u+.4)}})
 }else if(shot==='suspension'){
  if(s.bump>2)flow([[440,155],[413,145],[374-s.bump*.57,129-s.bump*.18]],gold,1.5,1.4)
 }else if(shot==='triangles'){
  flow([[174,26],[219,93],[274,140+s.steer*.16],[348,157-s.bump*.35]],blue,1,1.3)
 }else if(shot==='halo'){
  for(const j of [-1,1])flow([[270,85],[270+j*97,87],[270+j*146,104],[270+j*176,153]],mint,.9,.72);
  flow([[270,92],[270,157],[270,225]],mint,.9,.72)
 }else if(shot==='assemblage'){
  for(const j of [-1,1])flow([[210+j*42,178],[259+j*27,157],[291+j*18,137]],gold,1,.85)
 }else if(shot==='piston'){
  // Slider-crank cutaway, constant rod length, two crank revolutions per four-stroke cycle.
  local(442,179,1,1,()=>{
   const q=s.angle*pi/180,dy=25*cos(q),dx=25*sin(q),py=-dy-Math.sqrt(77**2-dx**2);
   c.fillStyle='#070e17ed';c.beginPath();c.roundRect(-75,-167,150,266,16);c.fill();
   c.fillStyle=['#5dd4ff70','#9aaee066','#ff7522bd','#888b9466'][Math.floor(s.angle/180)%4];c.fillRect(-39,-136,78,py+122);
   for(const j of [-1,1]){
    c.fillStyle=gradient(-6+j*42,0,6+j*42,0,steel);c.fillRect(j*42-4,-137,8,106);
    const y=-136+((j<0&&s.angle<180)||(j>0&&s.angle>=540)?9*Math.abs(sin(q)):0);
    stroke([[j*22,-158],[j*22,y]],'#bcc4ca',4);stroke([[j*22-11,y],[j*22+11,y]],'#cbd8e2',5)
   }
   local(0,0,1,1,()=>{disk(35);stroke([[0,0],[dx,-dy]],'#727781',23);disk(11)});
   stroke([[dx,-dy],[0,py]],'#9ba1ac',13);stroke([[dx,-dy],[0,py]],'#353f49',7);
   local(dx,-dy,1,1,()=>disk(11));
   c.fillStyle=gradient(-34,0,34,0,steel);c.fillRect(-37,py-15,74,31);c.fillStyle='#171d28';for(let i=0;i<3;i++)c.fillRect(-37,py-12+3*i,74,1.6);
   local(0,py+4,1,1,()=>disk(8));
   text(0,62,['Admission','Compression','Détente','Échappement'][Math.floor(s.angle/180)%4],white,13);
   text(0,82,Math.round(s.angle)+'°',gold,12)
  })
 }
};
