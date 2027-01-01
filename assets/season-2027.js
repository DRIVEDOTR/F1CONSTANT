/* New seasons are separate from the 2026 historical dataset and the game. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validURL = v => typeof v==='string' && /^https:\/\//.test(v) ? esc(v) : '#';
  const labels = {'season-circuits':'Circuits F1 · 2027','season-drivers':'Pilotes F1 · 2027','season-teams':'Écuries F1 · 2027','season-managers':'Managers F1 · 2027','season-results':'Saisons & résultats','academy':'F1 Academy · 2027','formula-e':'Formule E · Saison 13'};
  Object.assign(titles,labels);
  const viewsWithSeason=new Set(Object.keys(labels));
  const oldViews=new Set(['circuits','drivers','teams','managers','archives','game','quiz','loupe']);
  const date = (v, options={day:'numeric',month:'long'}) => new Intl.DateTimeFormat('fr-FR',{...options,timeZone:'UTC'}).format(new Date(v+'T12:00:00Z'));
  // en-CA can vary by implementation, so derive stable ISO dates via parts.
  const today = () => {const a=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>a.find(p=>p.type===k).value).join('-');};
  const daysUntil = v => Math.round((Date.parse(v+'T12:00:00Z')-Date.parse(today()+'T12:00:00Z'))/86400000);
  const period = e => e.start===e.end?date(e.start):e.start.slice(0,7)===e.end.slice(0,7)?Number(e.start.slice(8))+' - '+date(e.end):date(e.start)+' - '+date(e.end);
  const norm = v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const validColor = v=>/^#[0-9a-f]{6}$/i.test(v||'')?v:'#334155';
  let db, activeSeriesTab={academy:'calendar',fe:'calendar'}, filter='all', query='';
  let lastLoad=0;
  const source = key => {const s=db.sources[key];return s?'<a href="'+validURL(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a>':'';};
  const sourceLine = (...keys) => '<p class="s27-source">Vérifié le '+date(db.verified,{day:'numeric',month:'long',year:'numeric'})+' · '+[...new Set(keys)].filter(Boolean).map(source).filter(Boolean).join(' · ')+'</p>';
  const official = (url,label) => '<a href="'+validURL(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const jump = (view,label) => '<button type="button" data-season-jump="'+esc(view)+'">'+esc(label)+'</button>';
  const stat = (v,l) => '<div class="s27-stat"><strong>'+esc(v)+'</strong><span>'+esc(l)+'</span></div>';
  const tag = (v,c='') => '<span class="s27-tag '+c+'">'+esc(v)+'</span>';
  const hero = (series,title,desc) => '<header class="s27-hero"><span class="s27-eyebrow">'+esc(series.name)+' · '+esc(series.season)+'</span><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></header>';
  const next = series => series.events.find(e=>e.end>=today());
  const fullDrivers = s => s.drivers || (s.teams||[]).flatMap(t=>(t.drivers||[]).map(d=>({...d,team:t.name,color:t.color,teamId:t.id})));
  const nextBox = s => {const e=next(s);if(!e)return '<div class="s27-empty">Saison terminée selon le calendrier disponible.</div>';const d=daysUntil(e.start);return '<div class="s27-next"><div><span class="s27-eyebrow">Prochain rendez-vous</span><h3>'+esc(e.flag)+' '+esc(e.name)+' · '+esc(e.city)+'</h3><p>'+esc(period(e))+' · '+esc(e.circuit)+'</p>'+ (e.sprint?tag('Sprint + Grand Prix','s27-sprint'):'')+'</div><strong>'+esc(d>0?'J-'+d:'Ce week-end')+'</strong></div>';};
  function eventCard(e,key){
    const isF1=key==='f1', double=key==='fe'&&e.roundEnd>e.round;
    const label=isF1?(e.sprint?'Sprint + Grand Prix':'Grand Prix seul'):key==='academy'?'Manche F1 Academy':double?'Double E-Prix':'E-Prix';
    const times=e.localTimes;
    const sessions=times?'<div class="s27-sessions">'+(times.sprint?'<div><span>Sprint</span><strong>'+esc(times.sprint)+'</strong></div>':'')+'<div><span>Qualifications</span><strong>'+esc(times.qualifying||'À confirmer')+'</strong></div><div><span>Grand Prix</span><strong>'+esc(times.race||'À confirmer')+'</strong></div></div><p>Horaires locaux du circuit. Pour les séances précises : '+official(db.series.f1.officialCalendar,'calendrier officiel')+'.</p>':'';
    return '<article class="s27-card s27-event"><div class="s27-kicker"><span>Manche '+esc(e.round)+(double?' & '+esc(e.roundEnd):'')+'</span><span>'+esc(e.flag||'')+'</span></div><h3>'+esc(isF1?'GP · '+e.name:e.name)+'</h3><p class="s27-date">'+esc(period(e))+'</p><p>'+esc(e.circuit)+'<br>'+esc(e.country)+'</p><div class="s27-tags">'+tag(label,e.sprint?'s27-sprint':double?'s27-new':'')+(e.status==='provisoire'?tag('Sous réserve','s27-warn'):'')+(e.note&&(/Premier|Première|Retour/.test(e.note))?tag('Nouveauté','s27-new'):'')+'</div>'+(e.note?'<p>'+esc(e.note)+'</p>':'')+'<details><summary>Programme et circuit</summary>'+sessions+(isF1&&e.archiveId?'<p>Plan et repères du tracé : édition 2026.</p><button type="button" data-season-circuit="'+esc(e.archiveId)+'">Voir le tracé 2026</button>':isF1?'<p>Fiche du tracé 2027 à compléter après vérification.</p>':'')+'<p class="s27-source">'+source(e.source)+'</p></details></article>';
  }
  function calendar(s,key,filterValue='all',term=''){
    const events=s.events.filter(e=>(filterValue!=='sprint'||e.sprint)&&(filterValue!=='normal'||!e.sprint)&&(filterValue!=='double'||e.roundEnd>e.round)&&(!term||norm([e.name,e.city,e.circuit,e.country].join(' ')).includes(norm(term))));
    if(!events.length)return '<p class="s27-empty">Aucune épreuve ne correspond à la recherche.</p>';
    let out='',month='';
    for(const e of events){const m=e.start.slice(0,7);if(m!==month){if(month)out+='</div>';month=m;out+='<h3 class="s27-month">'+esc(date(e.start,{month:'long',year:'numeric'}))+'</h3><div class="s27-grid">';}out+=eventCard(e,key);}
    return out+'</div>';
  }
  function driverCard(d,key){
    const init=d.name.split(/\s+/).slice(0,2).map(p=>p[0]).join('');
    const image=d.image&&/^images\/drivers\/[a-z-]+\.jpg$/.test(d.image)?'<img src="'+esc(d.image)+'" alt="Portrait de '+esc(d.name)+' (2026)" loading="lazy">':'<div class="s27-initials" aria-hidden="true">'+esc(init)+'</div>';
    return '<article class="s27-card s27-team" style="--team-color:'+validColor(d.color)+'"><div class="s27-person">'+image+'<div><span class="s27-eyebrow">'+esc(d.flag||'')+' '+esc(d.number?'N° '+d.number:'')+'</span><h3>'+esc(d.name)+'</h3><small>'+esc(d.team||d.partner||'Écurie à confirmer')+'</small>'+(d.partner?'<small>Partenaire : '+esc(d.partner)+'</small>':'')+(d.country?'<small>'+esc(d.country)+'</small>':'')+'</div></div><div class="s27-tags" style="margin-top:12px">'+tag(d.status==='confirmé'?'Confirmé':'À confirmer',d.status==='confirmé'?'s27-ok':'s27-warn')+(d.numberStatus?.startsWith('À confirmer')?tag('Numéro à confirmer','s27-warn'):'')+'</div>'+(d.note?'<p class="s27-note">'+esc(d.note)+'</p>':'')+(d.image?'<p class="s27-source">Portrait d’archive 2026</p>':'')+(d.archiveId&&key==='f1'?'<button type="button" data-season-driver="'+esc(d.archiveId)+'">Fiche historique 2026</button>':'')+'<p class="s27-source">'+source(d.source)+'</p></article>';
  }
  function teamCard(t,key){
    return '<article class="s27-card s27-team" style="--team-color:'+validColor(t.color)+'"><h3>'+esc(t.name)+'</h3>'+(t.country?'<p>'+esc(t.country)+'</p>':'')+(t.drivers||[]).map(d=>'<div class="s27-teamline"><span>'+esc(d.flag||'')+' '+esc(d.name)+'</span>'+(d.number?tag('N° '+d.number,d.numberStatus?.startsWith('À confirmer')?'s27-warn':''):'')+'</div>').join('')+(t.manager?'<p class="s27-note">'+esc(t.managerRole)+' : <strong>'+esc(t.manager)+'</strong></p>':'')+(t.note?'<p>'+esc(t.note)+'</p>':'')+(t.archiveId&&key==='f1'?'<button type="button" data-season-team="'+esc(t.archiveId)+'">Fiche historique 2026</button>':'')+'<p class="s27-source">'+source(t.source)+'</p></article>';
  }
  function standings(s){
    const st=s.standings||{};const available=st.drivers?.length||st.teams?.length;
    const table=(title,rows)=>'<article class="s27-card"><h3>'+esc(title)+'</h3>'+(rows?.length?'<div class="s27-table-wrap"><table class="s27-table"><thead><tr><th>Pos.</th><th>Nom</th><th>Pts</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.position)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.points)+'</td></tr>').join('')+'</tbody></table></div>':'<p>Classement non encore publié ou vérifié.</p>')+'</article>';
    return '<div class="s27-grid">'+table('Pilotes',st.drivers)+table('Écuries',st.teams)+'</div><p class="s27-note">'+(available&&st.asOf?'Résultats au '+esc(date(st.asOf,{day:'numeric',month:'long',year:'numeric'}))+'.':'Pas de classement fictif : les résultats seront ajoutés après leur publication officielle.')+' '+official(s.officialResults,'Résultats officiels')+(st.source?' · '+source(st.source):'')+'</p>';
  }
  function renderHome(){
    const f=db.series.f1;const a=db.series.academy;const e=db.series.fe;
    $('seasonHome').innerHTML=hero(f,'En route pour 2027','Trois championnats à suivre, un seul paddock.')+nextBox(f)+
      '<div class="s27-homecards">'+[['f1',f,'24 Grands Prix · 10 Sprints','season-circuits','#d71935'],['academy',a,a.events.length+' manches · '+fullDrivers(a).length+' pilotes annoncées','academy','#6142b8'],['fe',e,e.events.reduce((n,x)=>n+(x.roundEnd-x.round+1),0)+' courses · GEN4','formula-e','#007d91']].map(([key,s,info,view,color])=>'<article class="s27-card" style="--team-color:'+color+'"><span class="s27-eyebrow">'+esc(s.season)+'</span><h3>'+esc(s.name)+'</h3><p>'+esc(key==='f1'?f.events.length+' Grands Prix · '+f.events.filter(x=>x.sprint).length+' Sprints':info)+'</p><p>'+(next(s)?'Prochain : '+esc(next(s).name)+' · '+esc(period(next(s))):'Saison terminée')+'</p>'+jump(view,'Explorer')+'</article>').join('')+'</div><h3>Championnat F1 2027</h3>'+standings(f)+sourceLine('f1Calendar','f1Grid','academyCalendar','feCalendar');
  }
  function renderCircuits(){
    let s=db.series.f1;
    $('view-season-circuits').innerHTML=hero(s,'Calendrier et circuits','Grands Prix, Sprints, horaires et accès aux tracés disponibles.')+'<div class="s27-stats">'+stat(s.events.length,'Grands Prix')+stat(s.events.filter(e=>e.sprint).length,'Week-ends Sprint')+stat(s.testing?period(s.testing):'À confirmer','Essais de présaison')+'</div>'+nextBox(s)+'<div class="s27-actions">'+jump('circuits','Atlas détaillé 2026')+' '+official(s.officialCalendar,'Calendrier officiel F1')+'</div><div class="s27-filters"><input id="s27CircuitSearch" type="search" aria-label="Rechercher un Grand Prix" placeholder="Circuit, ville ou pays…" value="'+esc(query)+'">'+[['all','Tous'],['sprint','Sprints'],['normal','GP seuls']].map(([v,l])=>'<button type="button" data-season-filter="'+v+'" aria-pressed="'+(v===filter)+'">'+l+'</button>').join('')+'</div><div id="s27CircuitList">'+calendar(s,'f1',filter,query)+'</div>'+sourceLine('f1Calendar','f1Times');
    $('s27CircuitSearch').addEventListener('input',ev=>{query=ev.target.value;$('s27CircuitList').innerHTML=calendar(s,'f1',filter,query);});
  }
  function renderF1(){
    const s=db.series.f1,ds=fullDrivers(s);
    $('view-season-drivers').innerHTML=hero(s,'La grille 2027','Les pilotes confirmés et leurs écuries, avec accès aux fiches historiques.')+'<div class="s27-stats">'+stat(ds.length,'Pilotes annoncés')+stat(s.teams.length,'Écuries')+'</div><div class="s27-actions">'+jump('drivers','Fiches complètes 2026')+'</div><p class="s27-note">Les portraits disponibles sont datés de 2026. Les numéros annoncés restent distincts de la confirmation FIA.</p><div class="s27-grid" style="margin-top:14px">'+ds.map(d=>driverCard(d,'f1')).join('')+'</div>'+sourceLine('f1Grid','f1Numbers');
    $('view-season-teams').innerHTML=hero(s,'Les écuries 2027','Duos de pilotes et direction confirmée. Les nouvelles livrées seront ajoutées après présentation.')+'<div class="s27-actions">'+jump('teams','Écuries 2026')+'</div><div class="s27-grid" style="margin-top:14px">'+s.teams.map(t=>teamCard(t,'f1')).join('')+'</div>'+sourceLine('f1Grid','aston');
    $('view-season-managers').innerHTML=hero(s,'Les managers 2027','Responsables sportifs et structures de direction annoncés pour la saison.')+'<div class="s27-actions">'+jump('managers','Managers 2026')+'</div><div class="s27-grid" style="margin-top:14px">'+s.teams.map(t=>'<article class="s27-card s27-team" style="--team-color:'+validColor(t.color)+'"><span class="s27-eyebrow">'+esc(t.name)+'</span><h3>'+esc(t.manager||'À confirmer')+'</h3><p>'+esc(t.managerRole||'Fonction à confirmer')+'</p><div class="s27-tags" style="margin-top:12px">'+tag(t.managerStatus==='confirmé'?'Confirmé':'À confirmer',t.managerStatus==='confirmé'?'s27-ok':'s27-warn')+'</div>'+(t.note?'<p class="s27-note">'+esc(t.note)+'</p>':'')+'<p class="s27-source">'+source(t.managerSource)+'</p></article>').join('')+'</div>'+sourceLine('f1Grid','aston');
    $('view-season-results').innerHTML=hero(s,'Saisons et résultats','Suivez la saison actuelle ou consultez les archives du championnat depuis 1950.')+'<div class="s27-actions">'+jump('archives','Archives 1950-2026')+jump('season-circuits','Calendrier 2027')+'</div><h3 class="s27-month">Classement 2027</h3>'+standings(s)+sourceLine('f1Grid');
  }
  const archiveYear={academy:0,fe:0};
  const archiveTab={academy:'standings',fe:'standings'};
  const compactName=v=>norm(v).replace(/[^a-z0-9]/g,'');
  const mediaURL=v=>typeof v==='string' && /^https:\/\/(contentfulproxy\.stadion\.io|res\.cloudinary\.com)\//i.test(v)?esc(v):'';
  function seriesPhoto(url,alt,label,profile,kind='driver'){
    const valid=mediaURL(url);
    if(!valid)return '<div class="s27-media-fallback">'+esc(kind==='driver'?'Portrait non disponible':'Visuel non disponible')+'</div>';
    return '<figure class="s27-media s27-media-'+kind+'"><img src="'+valid+'" alt="'+esc(alt)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"><div class="s27-media-fallback" hidden>Image momentanément indisponible'+(profile?' · '+official(profile,'voir la fiche officielle'):'')+'</div><figcaption>'+esc(label||'Image officielle')+(profile?' · '+official(profile,'Source'):'')+'</figcaption></figure>';
  }
  function infoTable(title,rows,cols,empty='Données à compléter après vérification.'){
    return '<article class="s27-card s27-history-table"><h3>'+esc(title)+'</h3>'+(rows?.length?'<div class="s27-table-wrap"><table class="s27-table"><thead><tr>'+cols.map(c=>'<th scope="col">'+esc(c[0])+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+cols.map(c=>'<td>'+esc(c[1](r)??'Non renseigné')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="s27-note">'+esc(empty)+'</p>')+'</article>';
  }
  const posCols=[['Pos.',r=>r.position],['Nom',r=>r.name],['Pts',r=>r.points]];
  function career(s,person){
    const match=(s.archives||[]).flatMap(a=>(a.drivers||[]).filter(r=>compactName(r.name)===compactName(person.name)).map(r=>({year:a.label,position:r.position,points:r.points,team:r.team})));
    return match.length?'<details><summary>Historique dans le championnat</summary><div class="s27-career">'+match.map(r=>'<div><strong>'+esc(r.year)+'</strong><span>P'+esc(r.position)+' · '+esc(r.points)+' pts'+(r.team?' · '+esc(r.team):'')+'</span></div>').join('')+'</div></details>':'';
  }
  function seriesDriverCard(s,d,key){
    return '<article class="s27-card s27-team s27-profile" style="--team-color:'+validColor(d.color)+'">'+seriesPhoto(d.photo,'Photo de '+d.name,d.photoLabel,d.profile)+'<div class="s27-kicker"><span>'+esc(d.flag||'')+' '+esc(d.country||'')+'</span><span>'+esc(d.number?'N° '+d.number:'')+'</span></div><h3>'+esc(d.name)+'</h3><p>'+esc(d.team||'Écurie à confirmer')+'</p>'+(d.partner?'<p>Partenaire : '+esc(d.partner)+'</p>':'')+'<div class="s27-tags">'+tag(d.status==='confirmé'?'Confirmé':'À confirmer',d.status==='confirmé'?'s27-ok':'s27-warn')+'</div>'+career(s,d)+(d.profile?'<p class="s27-source">'+official(d.profile,'Biographie et fiche officielle')+'</p>':'')+'<p class="s27-source">'+source(d.source)+'</p></article>';
  }
  function seriesTeamCard(s,t,key){
    const car=s.car;
    return '<article class="s27-card s27-team s27-profile" style="--team-color:'+validColor(t.color)+'">'+seriesPhoto(t.carImage,'Monoplace de '+t.name,t.carImageLabel,t.profile,'car')+'<h3>'+esc(t.name)+'</h3>'+(t.base?'<p>Base : '+esc(t.base)+'</p>':'')+(t.country?'<p>'+esc(t.country)+'</p>':'')+(t.note?'<p>'+esc(t.note)+'</p>':'')+'<p><strong>'+esc(t.carModel||car?.name||'Monoplace à confirmer')+'</strong></p>'+(t.carModelSource?'<p class="s27-source">'+source(t.carModelSource)+'</p>':'')+'<div>'+((t.drivers||[]).length?t.drivers.map(d=>'<div class="s27-teamline"><span>'+esc(d.flag||'')+' '+esc(d.name)+'</span>'+(d.number?tag('N° '+d.number):'')+'</div>').join(''):'<p>Effectif 2027 non confirmé.</p>')+'</div>'+(t.manager?'<p>'+esc(t.managerRole||'Direction')+' : <strong>'+esc(t.manager)+'</strong></p>':'')+(car?'<details><summary>Fiche technique de la monoplace</summary>'+carSpecs(car)+'</details>':'')+'<p class="s27-source">'+source(t.source)+(t.profile?' · '+official(t.profile,'Fiche de l’écurie'):'')+'</p></article>';
  }
  function carSpecs(car){
    return '<dl class="s27-techspec">'+car.specs.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="s27-note">'+esc(car.year)+'</p><p class="s27-source">'+source(car.source)+(car.modelSource?' · '+source(car.modelSource):'')+'</p>';
  }
  function cars(s,key){
    if(!s.car)return '<p class="s27-empty">Fiche technique en cours de vérification.</p>';
    let c=s.car;
    return '<article class="s27-card s27-car-hero"><div><span class="s27-eyebrow">'+esc(key==='fe'?'Électrique':'Monotype')+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.intro)+'</p></div>'+carSpecs(c)+'</article>'+(c.generations?infoTable('Les générations de Formule E',c.generations,[['Génération',r=>r[0]],['Saisons',r=>r[1]],['Puissance max.',r=>r[2]],['Vitesse max.',r=>r[3]],['Récupération max.',r=>r[4]]]):'')+'<h3 class="s27-month">Monoplaces et livrées par écurie</h3><div class="s27-grid">'+(s.teams||[]).map(t=>seriesTeamCard(s,t,key)).join('')+'</div>';
  }
  function managerCards(s,key){
    return '<p class="s27-note">'+esc(key==='academy'?'Fonctions sportives des équipes de F1 Academy, identifiées pour 2026. Les reconductions en 2027 ne sont pas présumées.':'Responsables sportifs de la saison 2027. Une fiche ancienne est indiquée comme telle.')+'</p><div class="s27-grid">'+(s.teams||[]).map(t=>'<article class="s27-card s27-team s27-profile" style="--team-color:'+validColor(t.color)+'"><span class="s27-eyebrow">'+esc(t.name)+'</span><h3>'+esc(t.manager||'À confirmer')+'</h3><p>'+esc(t.managerRole||'Fonction à confirmer')+'</p>'+tag(t.managerStatus==='confirmé'?'Confirmé':t.managerStatus==='archive'?'Archive 2026':'À confirmer',t.managerStatus==='confirmé'?'s27-ok':'s27-warn')+'<p class="s27-source">'+source(t.managerSource)+(t.profile?' · '+official(t.profile,'Fiche de l’écurie'):'')+'</p></article>').join('')+'</div>';
  }
  function archived(s,key){
    if(!s.archives?.length)return '<p class="s27-empty">Archives en cours de vérification.</p>';
    let a=s.archives[Math.min(archiveYear[key],s.archives.length-1)],tab=archiveTab[key];
    let selector='<div class="s27-tabs" aria-label="Choisir la saison historique">'+s.archives.map((v,i)=>'<button type="button" data-archive-year="'+i+'" data-series="'+key+'" aria-pressed="'+(a===v)+'">'+esc(v.label)+'</button>').join('')+'</div>';
    if(a.notStarted)return selector+'<p class="s27-empty">'+esc(a.note)+'</p>';
    const archiveTabs=[['standings','Classements'],['drivers','Pilotes'],['teams','Écuries & voitures'],['managers','Managers']];
    let titles='<div class="s27-archive-summary">'+stat(a.drivers.length,key==='academy'?'Pilotes classées':'Pilotes classés')+stat(a.teams.length,'Écuries classées')+stat(a.generation,'Génération')+'</div>';
    let nav='<div class="s27-tabs s27-subtabs" aria-label="Données de la saison">'+archiveTabs.map(([v,l])=>'<button type="button" data-archive-tab="'+v+'" data-series="'+key+'" aria-pressed="'+(v===tab)+'">'+esc(l)+'</button>').join('')+'</div>';
    let body;
    if(tab==='drivers')body=infoTable('Pilotes de '+a.label,a.drivers,[['Pos.',r=>r.position],['Pilote',r=>r.name],['Écurie',r=>r.team],['N°',r=>r.number],['Pts',r=>r.points]]);
    else if(tab==='teams')body=infoTable('Écuries de '+a.label,a.teams,[['Pos.',r=>r.position],['Écurie',r=>r.name],['Monoplace',r=>r.car||a.generation],['Pts',r=>r.points]]);
    else if(tab==='managers')body='<div class="s27-grid">'+a.teams.map(t=>'<article class="s27-card s27-profile"><span class="s27-eyebrow">'+esc(t.name)+'</span><h3>'+esc(t.manager||'Non documenté')+'</h3><p>'+esc(t.managerRole||'Responsable de cette saison à vérifier')+'</p>'+(t.managerSource?'<p class="s27-source">'+official(t.managerSource,'Source datée')+'</p>':'')+'</article>').join('')+'</div><p class="s27-note">Les fonctions et les titulaires sont propres à cette saison. Une donnée absente n’est jamais déduite d’une saison ultérieure.</p>';
    else body='<div class="s27-history-columns">'+infoTable('Classement pilotes',a.drivers,posCols)+infoTable('Classement écuries',a.teams,posCols)+'</div>'+(a.manufacturers?.length?infoTable('Classement constructeurs',a.manufacturers,posCols):'');
    return selector+titles+nav+body+'<p class="s27-source">'+official(a.driverSource,'Classement officiel pilotes')+' · '+official(a.teamSource,'Classement officiel écuries')+(a.rosterSource?' · '+official(a.rosterSource,'Effectifs de la saison'):'')+(a.manufacturerSource?' · '+official(a.manufacturerSource,'Constructeurs'):'')+'</p>';
  }
  function renderSeries(key){
    const s=db.series[key],root=$('view-'+(key==='fe'?'formula-e':'academy'));root.dataset.series=key;
    const tab=activeSeriesTab[key], ds=fullDrivers(s);
    const tabs=[['calendar','Calendrier'],['drivers',key==='academy'?'Pilotes femmes':'Pilotes'],['teams','Écuries'],['cars','Monoplaces'],['managers','Managers'],['standings','Classements'],['archives','Archives']];
    const rounds=key==='fe'?s.events.reduce((n,e)=>n+(e.roundEnd-e.round+1),0):s.events.length;
    let body;
    if(tab==='calendar')body=calendar(s,key);
    if(tab==='drivers')body='<div class="s27-grid s27-photo-grid">'+ds.map(d=>seriesDriverCard(s,d,key)).join('')+'</div>';
    if(tab==='teams')body='<div class="s27-grid">'+(s.teams||[]).map(t=>seriesTeamCard(s,t,key)).join('')+'</div>';
    if(tab==='cars')body=cars(s,key);
    if(tab==='managers')body=managerCards(s,key);
    if(tab==='standings')body=standings(s);
    if(tab==='archives')body=archived(s,key);
    root.innerHTML=hero(s,key==='fe'?'Le championnat électrique':'Les femmes en monoplace',s.description)+'<div class="s27-stats">'+stat(rounds,key==='fe'?'Courses':'Manches')+stat(s.events.length,'Rendez-vous')+stat(ds.length,key==='academy'?'Pilotes annoncées':'Pilotes listés')+'</div>'+nextBox(s)+'<p class="s27-note">'+esc(s.note||'')+'</p><div class="s27-tabs" aria-label="Rubriques du championnat">'+tabs.map(([v,l])=>'<button type="button" data-season-tab="'+v+'" data-series="'+key+'" aria-pressed="'+(tab===v)+'">'+l+'</button>').join('')+'</div>'+body+sourceLine(s.calendarSource,s.gridSource);
  }
  document.addEventListener('error',ev=>{const img=ev.target;if(img?.matches?.('.s27-media img')){img.hidden=true;const fallback=img.nextElementSibling;if(fallback)fallback.hidden=false;}},true);
  document.addEventListener('click',ev=>{
    const y=ev.target.closest('[data-archive-year]'),t=ev.target.closest('[data-archive-tab]');
    if(y){archiveYear[y.dataset.series]=Number(y.dataset.archiveYear);renderSeries(y.dataset.series);}
    if(t){archiveTab[t.dataset.series]=t.dataset.archiveTab;renderSeries(t.dataset.series);}
  });
  function showLegacyHome(){
    const home=$('view-home'),nextGp=$('nextGP'),hero=home.querySelector('.hero'),qual=home.querySelector('.home-qualifying');
    // Keep the original data nodes connected so their existing refresh code continues to work.
    const details=document.createElement('details');details.className='s27-legacy-home';
    details.innerHTML='<summary>Archives 2026 · classements et qualifications</summary>';
    if(hero)details.append(hero);if(qual)details.append(qual);
    if(nextGp)nextGp.hidden=true;
    home.append(details);
  }
  const route=()=>{
    const active=document.querySelector('.view.active')?.id.replace('view-','');
    if(!active)return;
    $('seasonDisplay').textContent=oldViews.has(active)?'2026':active==='formula-e'?'S13':'2027';
    if(viewsWithSeason.has(active))$('pageTitle').textContent=labels[active];
  };
  document.addEventListener('click',ev=>{
    const jump=ev.target.closest('[data-season-jump]'),c=ev.target.closest('[data-season-circuit]'),d=ev.target.closest('[data-season-driver]'),t=ev.target.closest('[data-season-team]'),f=ev.target.closest('[data-season-filter]'),tab=ev.target.closest('[data-season-tab]');
    if(jump){showView(jump.dataset.seasonJump);route();}
    if(c){const i=CIRCUITS_2026.findIndex(x=>x.id===c.dataset.seasonCircuit);if(i>=0){showView('circuits');selectCircuit(i);route();}}
    if(d){showView('drivers');openDriverDetail(d.dataset.seasonDriver);route();}
    if(t){showView('teams');openTeamDetail(t.dataset.seasonTeam);route();}
    if(f){filter=f.dataset.seasonFilter;document.querySelectorAll('[data-season-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===f)));$('s27CircuitList').innerHTML=calendar(db.series.f1,'f1',filter,query);}
    if(tab){activeSeriesTab[tab.dataset.series]=tab.dataset.seasonTab;renderSeries(tab.dataset.series);}
  });
  const observer=new MutationObserver(route);document.querySelectorAll('.view').forEach(v=>observer.observe(v,{attributes:true,attributeFilter:['class']}));
  showLegacyHome();
  function validate(x){return x?.schema===1&&/^\d{4}-\d{2}-\d{2}$/.test(x.verified)&&x.sources&&['f1','academy','fe'].every(k=>Array.isArray(x.series?.[k]?.events)&&x.series[k].events.length&&x.series[k].events.every(e=>e.start&&e.end&&e.name));}
  function draw(){renderHome();renderCircuits();renderF1();renderSeries('academy');renderSeries('fe');route();}
  function fail(){for(const id of ['seasonHome',...Object.keys(labels).map(v=>'view-'+v)]){$(id).innerHTML='<p class="s27-empty">Les données 2027 ne sont pas disponibles. <button type="button" data-season-retry>Réessayer</button> '+jump('archives','Consulter les archives')+'</p>';}}
  async function load(){
    lastLoad=Date.now();
    try{
      const response=await fetch('data/season-2027.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);
      const data=await response.json();if(!validate(data))throw Error('Données invalides');
      if(!db||JSON.stringify(data)!==JSON.stringify(db)){db=data;draw();}
      try{localStorage.setItem('f1constant-season27-v1',JSON.stringify(data));}catch(_){}
    }catch(_){if(!db)fail();}
  }
  try{const saved=JSON.parse(localStorage.getItem('f1constant-season27-v1'));if(validate(saved)){db=saved;draw();}}catch(_){}
  document.addEventListener('click',e=>{if(e.target.closest('[data-season-retry]'))load();});
  load();setInterval(()=>{if(!document.hidden){load();if(db)renderHome();}},900000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastLoad>900000)load();});
})();
