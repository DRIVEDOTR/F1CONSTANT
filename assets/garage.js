'use strict';
/* Le garage ne simule aucun tour. Les commandes alimentent les mêmes réglages
   que la grille, les essais et la reprise de championnat. */
window.F1Garage=function({preview,forecast,compare,champion,solo,standings,playSolo,playChamp,prepareOptions}){

 const $=id=>document.getElementById(id),root=$('arGarage'),dialog=$('rgDialog'),C=F1ArcadeCore;
 const steps=['Écurie','Pilote','Épreuve','Format','Météo','Pneus'];
 const titles=['Choisis ton écurie','Choisis ton pilote','Où veux-tu courir ?','Prépare ta course','Choisis la météo','Choisis tes pneus'];
 const pages=[...root.querySelectorAll('.rg-step')],session=$('arSession'),team=$('arTeam'),driver=$('arDriver'),circuit=$('arCircuit');
 const season=()=>session.value==='championship',qual=()=>$('arChampQual').checked,selected=()=>[...$('arChampTracks').querySelectorAll('input:checked')];
 const laps=n=>n+' tour'+(Number(n)>1?'s':'');
 const pick=(select,value)=>{if(select.value!==value){select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));}};
 const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const buttons=(id,fn)=>[...$(id).querySelectorAll('button')].forEach(fn);
 const add=(id,html,action)=>{const b=document.createElement('button');b.type='button';b.innerHTML=html;b.onclick=action;$(id).append(b);return b;};
 const paint={ferrari:'#ff343d',mercedes:'#20e2bf',mclaren:'#ff8507',redbull:'#4579ff',racingbulls:'#739aff',alpine:'#55baef',haas:'#ec4855',audi:'#ff4228',williams:'#2184ff',astonmartin:'#00c498',cadillac:'#c0bdb0'};
 let step=0,reached=0,lastTeam='',lastMap='',tyreChosen=false;
 const nav=steps.map((s,i)=>add('rgSteps','<b>0'+(i+1)+'</b><span>'+s+'</span>',()=>show(i)));
 function show(i,focus=true){
  if(i>2&&season()&&!selected().length)i=2;
  step=i;reached=Math.max(reached,i);
  pages.forEach((p,j)=>p.hidden=j!==i);
  $('rgTitle').textContent=titles[i];$('rgCount').textContent='Étape '+(i+1)+' / 6';
  $('rgBack').hidden=!i;$('rgNext').hidden=i===5;$('arStart').hidden=i!==5;
  $('rgNext').textContent='Suivant  →';
  render();
  if(focus){
   $('rgTitle').focus({preventScroll:true});
   const box=root.getBoundingClientRect();
   if(box.top<0||box.bottom>innerHeight)root.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 $('rgNext').onclick=()=>show(step+1);
 $('rgBack').onclick=()=>show(step-1);
 root.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{
  const s=step===0?team:circuit;
  pick(s,s.options[(s.selectedIndex+Number(b.dataset.shift)+s.length)%s.length].value);
 });
 root.addEventListener('keydown',e=>{
  if(![0,2].includes(step)||step===2&&season()||e.target.matches('select,input')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();pages[step].querySelector('[data-shift="'+(e.key==='ArrowLeft'?'-1':'1')+'"]').click();
 });
 function drivers(t){
  if(lastTeam!==t.id){
   lastTeam=t.id;$('rgDrivers').replaceChildren();
   for(const id of t.drivers){
    const d=DRIVERS_2026.find(d=>d.id===id);
    const b=add('rgDrivers','<i>'+d.number+'</i><img alt=""><span>'+d.first+' <strong>'+d.last+'</strong></span>',()=>pick(driver,id));
    b.dataset.id=id;b.setAttribute('aria-label',d.first+' '+d.last+', numéro '+d.number);
    const img=b.querySelector('img');
    img.onerror=()=>{
     if(img.dataset.local){img.hidden=true;return;}
     img.dataset.local='true';img.src=d.fallbackImage;
     const link=document.createElement('a');link.textContent=d.photoCredit+' · '+d.photoLicense;
     link.href=d.photoPage;link.target='_blank';link.rel='noopener';
     const wrap=document.createElement('div');b.replaceWith(wrap);wrap.append(b,link);
    };
    img.src=d.image;
   }
  }
  buttons('rgDrivers',b=>pressed(b,b.dataset.id===driver.value));
  $('rgTeam').textContent=t.name+'  ·  '+t.chassis;
 }
 function map(track){
  if(lastMap===track.id)return;
  const svg=$('rgTrack'),doc=new DOMParser().parseFromString(CIRCUIT_SVGS[track.id],'image/svg+xml');
  const lines=[...doc.querySelectorAll('.map-layer-sectors polyline')].map(l=>l.getAttribute('points'));
  const pts=lines.join(' ').trim().split(/\s+/).map(p=>p.split(',').map(Number));
  const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),left=Math.min(...x),top=Math.min(...y);
  const w=Math.max(...x)-left,h=Math.max(...y)-top,m=Math.max(w,h)*.06;
  svg.setAttribute('viewBox',[left-m,top-m,w+2*m,h+2*m].join(' '));
  svg.setAttribute('aria-label','Tracé du circuit de '+track.city);svg.replaceChildren();
  const line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',lines.join(' '));
  line.setAttribute('vector-effect','non-scaling-stroke');svg.append(line,line.cloneNode());
  const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('cx',x[0]);dot.setAttribute('cy',y[0]);dot.setAttribute('r',m*.45);svg.append(dot);
  $('rgCity').textContent=track.city;
  $('rgLocation').textContent=track.flag+' '+track.country+'  ·  '+String(track.stats.lengthKm).replace('.',',')+' km';
  lastMap=track.id;
 }
 function setSession(mode){
  session.value=mode?'championship':qual()?'qualifying':'race';
  render();
 }
 root.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>setSession(b.dataset.event==='season'));
 $('arChampTracks').onchange=render;
 for(const id of ['arChampAll','arChampNone'])$(id).addEventListener('click',()=>render());
 for(const n of [0,1,2,3])add('rgQual',n?laps(n):'Sans',()=>{
  $('arChampQual').checked=!!n;if(n)$('rgQualLaps').value=n;setSession(season());
 });
 for(const n of [2,3,5])add('rgLaps',laps(n),()=>pick($('arLaps'),String(n)));
 const sun='<circle cx="32" cy="32" r="13" fill="#ffca59"/><path d="M32 5v8m0 38v8M5 32h8m38 0h8M13 13l6 6m26 26 6 6M13 51l6-6m26-26 6-6" stroke="#ffca59" stroke-width="4"/>';
 const cloud='<path d="M16 45a10 10 0 0 1-1-20 15 15 0 0 1 29-1 11 11 0 1 1 3 21" fill="#e1edfe"/>';
 const weather=[
  ['dry','Sec','Soleil constant',sun],
  ['variable','Variable','Averses possibles','<g transform="translate(22 2) scale(.65)">'+sun+'</g><g transform="translate(0 6)">'+cloud+'</g>'],
  ['rain','Pluie','Départ sur le mouillé',cloud+'<path d="M22 51l-3 7m14-7-3 7m14-7-3 7" stroke="#6ab9ff" stroke-width="4"/>']
 ];
 for(const [key,name,hint,icon] of weather)add('rgWeather','<svg aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round">'+icon+'</svg><strong>'+name+'</strong><small>'+hint+'</small>',()=>pick($('arWeather'),key)).dataset.key=key;
 const uses=['Adhérence','Équilibre','Endurance','Piste humide','Forte pluie'];
 Object.entries(C.TYRES).forEach(([key,t],i)=>{
  const b=add('rgTyres','<i aria-hidden="true">'+t.letter+'</i><strong>'+t.name+'</strong><small>'+uses[i]+'</small>',()=>chooseTyre(key));
  b.style.setProperty('--rubber',t.color);b.dataset.key=key;
 });
 function chooseTyre(key){tyreChosen=true;$('arTyre').value=key;render();}
 function tyres(t,d,track){
  const w=forecast(),choice=$('arTyre');
  if(!tyreChosen)choice.value=C.recommendedTyre(w);
  const a=C.tyreAdvice(choice.value,0,w);
  buttons('rgTyres',b=>pressed(b,b.dataset.key===choice.value));
  $('rgForecast').textContent=w.phase+'  ·  Piste à '+Math.round(w.trackTemp)+' °C  ·  Conseil : '+C.TYRES[a.recommended].name.toLowerCase();
  $('arTyreAdvice').textContent=a.warning||'Adhérence au départ adaptée à la piste.';
  $('arTyreAdvice').classList.toggle('rg-warn',!!a.warning);
  const info=[t.name,d.last,season()?selected().length+' GP':track.city,(qual()?'Qualifs '+laps($('rgQualLaps').value)+' + ':'')+'GP '+laps($('arLaps').value),weather.find(x=>x[0]===$('arWeather').value)[1]];
  $('rgSummary').replaceChildren();
  info.forEach((s,i)=>{const b=add('rgSummary','',()=>show(i));b.textContent=s;b.title='Modifier · '+steps[i];});
  $('arStart').textContent=qual()?'Lancer les qualifications  →':season()?'Lancer le championnat  →':'Lancer le Grand Prix  →';
  if(dialog.open&&!$('rgCompare').hidden)compare(w,choice.value,chooseTyre);
 }
 function resumeLinks(){
  const c=champion(),r=solo();
  $('rgContinue').hidden=!r;$('rgChamp').hidden=!c;$('rgResume').hidden=!c&&!r;
  if(r)$('rgContinue').textContent='▶  Reprendre · '+r;
  if(c)$('rgChamp').textContent='▶  Reprendre le championnat · '+(c.rounds.length+1)+' / '+c.circuits.length;
 }
 function render(){
  const t=TEAMS_2026[team.selectedIndex],d=DRIVERS_2026.find(d=>d.id===driver.value),track=CIRCUITS_2026[circuit.selectedIndex];
  const count=selected().length,blocked=season()&&!count;
  root.style.setProperty('--paint',paint[t.id]||t.teamA);
  resumeLinks();
  nav.forEach((b,j)=>{
   b.disabled=j>reached||blocked&&j>2;
   if(j===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   b.classList.toggle('rg-done',j<step);b.setAttribute('aria-label','Étape '+(j+1)+' · '+steps[j]);
  });
  $('rgNext').disabled=blocked&&step===2;
  const pos=$('rgPosition');pos.textContent='';pos.hidden=step!==0&&!(step===2&&!season());
  if(!pos.hidden){const s=step===0?team:circuit;pos.textContent=(s.selectedIndex+1)+' / '+s.length;}
  if(step===0){
   $('rgShow').querySelector('.rg-watermark').textContent=t.chassis;
   $('rgTeamName').textContent=t.name;
   $('rgTeamInfo').textContent=t.flag+' '+t.country+'  ·  '+t.chassis;
   preview();
  }else if(step===1)drivers(t);
  else if(step===2){
   root.querySelectorAll('[data-event]').forEach(b=>pressed(b,season()===(b.dataset.event==='season')));
   $('arChampSetup').hidden=!season();$('rgSingle').hidden=season();
   if(!season())map(track);
   $('rgRounds').textContent=count?count+' Grand'+(count>1?'s':'')+' Prix':'Choisis au moins un circuit';
  }else if(step===3){
   buttons('rgQual',(b,i)=>pressed(b,i===(qual()?Number($('rgQualLaps').value):0)));
   buttons('rgLaps',(b,i)=>pressed(b,i===$('arLaps').selectedIndex));
   $('arStopRule').textContent=Number($('arLaps').value)>2?'Un changement de pneus obligatoire en course.':'Arrêt aux stands facultatif.';
  }else if(step===4)buttons('rgWeather',b=>pressed(b,b.dataset.key===$('arWeather').value));
  else tyres(t,d,track);
 }
 const panels={Practice:'Essais libres',Options:'Options de jeu',Saves:'Records et sauvegardes',Compare:'Performances des pneus'};
 const sound=document.querySelector('#arcadeGame > .ar-details');
 function close(){
  if(dialog.open)dialog.close();
  if(sound.parentElement===$('rgSound'))$('arcadeGame').append(sound);
 }
 root.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.panel;
  for(const name in panels)$('rg'+name).hidden=name!==key;
  $('rgDialogTitle').textContent=panels[key];
  if(key==='Options'){$('rgSound').append(sound);prepareOptions();}
  if(key==='Practice'){
   $('rgPracticeTrack').replaceChildren(...Array.from(circuit.options,o=>o.cloneNode(true)));
   $('rgPracticeTrack').value=circuit.value;
   $('rgTrialInfo').textContent=driver.selectedOptions[0].text+' · '+C.TYRES[$('arTyre').value].name;
  }
  dialog.showModal();dialog.scrollTop=0;$('rgClose').focus({preventScroll:true});
  if(key==='Compare')render();
 });
 $('rgPracticeTrack').onchange=e=>pick(circuit,e.target.value);
 dialog.addEventListener('close',()=>{if(!dialog.open){close();resumeLinks();}});
 $('rgClose').onclick=close;
 $('rgStandings').onclick=()=>{close();standings();};
 $('rgContinue').onclick=playSolo;$('rgChamp').onclick=playChamp;
 for(const id of ['arPractice','arCornerPractice'])$(id).addEventListener('click',close,true);
 show(0,false);
 return {render,close,resumeLinks,show,resetWeather(){tyreChosen=false;},returnToGarage(index=step){show(index);}};
};
