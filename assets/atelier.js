/* F1 Constant • Atelier de mécanique, saison de référence 2026 */
window.FC62=function(lib){
 const {parts,info,extra,sources,ready,stage,benchNode:bench}=lib;
 const host=document.getElementById('f1Loupe');
 const T=[
 ['explore','La monoplace','monoplace halo','Comment une F1 tient-elle dans un virage ?','L’air pousse la voiture vers la piste. Les pneus peuvent alors mieux accrocher. Touche une partie de la voiture pour découvrir son rôle.','Compare la trajectoire de l’air sur les ailerons et sous le plancher. La répartition de l’appui entre les deux essieux influence la réponse de la voiture en entrée de virage.'],
 ['tyres','Pneus et freins','pneu frein','Qu’est-ce qui arrête la voiture ?','Le frein ralentit la roue. C’est le pneu en contact avec la piste qui ralentit la voiture. Retire la roue pour voir le disque.','Le couple de freinage vient du frottement des plaquettes sur le disque. La charge verticale et l’adhérence disponible limitent l’effort que le pneu transmet au sol.'],
 ['steering','Direction et suspension','triangles suspension','Pourquoi la roue peut-elle monter sans se détacher ?','Les bras de suspension pivotent comme des charnières. Sur une bosse, ils guident la roue pendant que le ressort se comprime.','La biellette de direction fait pivoter le porte-moyeu. Le poussoir transmet le débattement au basculeur qui comprime le ressort et actionne l’amortisseur.'],
 ['aero','Aérodynamique','avant arriere','Pourquoi changer la position des ailerons ?','En virage, l’air plaque la voiture au sol. En ligne droite, les volets changent d’angle pour que l’air freine moins la voiture.','Sur les portions autorisées en 2026, les volets avant et arrière modifient l’équilibre entre appui et traînée. Le mode Overtake agit séparément sur l’énergie électrique.'],
 ['wheel','Volant','volant','À quoi servent tous ces boutons ?','Le pilote passe les vitesses avec ses doigts. Essaie les palettes gauche et droite et observe le chiffre au centre.','Les palettes transmettent des demandes électroniques. Le pilote dispose aussi de réglages de freinage et de différentiel. L’affectation des commandes varie selon le pilote.'],
 ['motor','V6 et turbo','turbo','Comment les gaz font-ils entrer plus d’air ?','En sortant du moteur, les gaz font tourner une turbine. Elle entraîne une autre roue qui comprime l’air entrant. Regarde ensuite le trajet de cet air dans le V6.','Un arbre relie la turbine au compresseur. Comprimer l’air le réchauffe. L’échangeur le refroidit avant son entrée dans les cylindres. Le V6 2026 fonctionne sans MGU-H.'],
 ['gear','Boîte de vitesses','boite','Pourquoi passer les vitesses ?','Comme sur un vélo, un petit rapport aide à démarrer. Sur un grand rapport, les roues font plus de chemin pour un même tour de moteur.','Les pignons des deux arbres restent en prise. Le crabot solidarise un pignon avec son arbre. À régime égal, une démultiplication plus forte augmente le couple de sortie et réduit la vitesse de rotation.'],
 ['drive','Transmission','pont','Pourquoi les roues ne tournent-elles pas toujours ensemble ?','Dans un virage, la roue extérieure parcourt plus de chemin. Le différentiel lui permet de tourner plus vite que sa voisine.','La couronne entraîne le boîtier du différentiel. Les satellites permettent un écart de régime entre les deux demi-arbres. Le curseur impose cet écart pour l’observer.'],
 ['engine','Pistons et moteurs','piston','Comment un piston fait-il tourner les roues ?','Le piston monte et descend. Comme ta jambe sur une pédale de vélo, il pousse une pièce qui tourne. La bielle le relie au vilebrequin.','Le vilebrequin accomplit deux tours par cycle à quatre temps. La bielle transforme la poussée sur le piston en couple. Le décalage entre les cylindres répartit les temps moteurs.'],
 ['energy','Énergie hybride','hybride','Où va l’énergie quand on freine ?','Une partie chauffe les freins. Une autre peut faire tourner une machine électrique qui recharge la batterie. À l’accélération, elle aide le moteur.','En générateur, le MGU-K oppose un couple à la transmission. L’électronique convertit l’électricité pour charger la batterie. En traction, la chaîne fonctionne dans l’autre sens.'],
 ['build','Assemblage','assemblage','Par quoi commence-t-on ?','On part de la coque qui protège le pilote. Ajoute les groupes de pièces un à un et regarde ce qui se cache sous la carrosserie.','Ce montage par fonctions permet de repérer les interfaces entre la cellule, le groupe propulseur et les trains roulants. L’ordre réel de montage dépend de l’écurie.']
 ];
 const shots={
  monoplace:['Monoplace','perspective',['front',181,218,'Aileron','avant'],['v32arms',236,142,'Direction','triangles'],['tyre',324,172,'Roue','pneu'],['halo',295,83,'Cockpit','halo'],['sidepod',393,128,'Pontons'],['rear',450,57,'Arrière','arriere'],['cover',358,67,'Moteur','turbo'],['floor',408,182,'Plancher']],
  halo:['Cockpit','halo',['halo',212,81,'Halo'],['seat',317,190,'Baquet'],['safety',204,181,'Harnais'],['airbox',271,40,'Prise d’air'],['steering',267,224,'Volant','volant']],
  avant:['Avant','noseWing',['front',285,218,'Volets'],['nose',156,117,'Nez'],['tyre',489,65,'Pneu','pneu'],['v32arms',323,60,'Triangles','triangles']],
  arriere:['Arrière','backWing',['rear',334,66,'Volet'],['light',400,175,'Feu'],['exhaust',333,147,'Échappement'],['floor',307,237,'Diffuseur'],['wheel_2',180,190,'Roue','pneu']],
  triangles:['Triangles','steering',['v32arms',257,101,'Triangle'],['v32rack',220,158,'Biellette'],['v32rocker',324,70,'Poussoir','suspension'],['v32upright',398,157,'Moyeu'],['tyre',478,139,'Roue','pneu']],
  suspension:['Amortisseur','frontSusp',['v32rocker',192,151,'Basculeur'],['dampers',315,104,'Amortisseur'],['v32frame',437,158,'Ancrage'],['suspension',177,73,'Ressort']],
  pneu:['Pneu','tyre',['tyre',192,114,'Gomme'],['wheel_1',344,82,'Jante'],['brake',328,153,'Voir le frein','frein']],
  frein:['Frein','brake',['brake',289,104,'Disque'],['caliper',425,153,'Étrier'],['pads',393,219,'Plaquettes'],['v32upright',375,155,'Moyeu'],['v32arms',192,90,'Suspension','triangles']],
  volant:['Volant','wheel',['radio',157,59,'Radio'],['drink',181,82,'Boisson'],['pit',403,59,'Stands'],['boost',379,82,'Boost'],['neutral',191,165,'Neutre'],['overtake',368,165,'Overtake'],['balance',226,186,'Freins'],['strategy',280,194,'Strat.'],['differential',334,187,'Diff.'],['display',280,102,'Page'],['downshift',153,116,'−'],['shift',406,116,'+'],['minus',199,138,'BB−'],['plus',360,137,'BB+'],['ack',192,109,'OK'],['aero',367,108,'Aéro'],['clutch',162,200,'Embrayage'],['migration',219,228,'BMIG'],['enginebrake',342,227,'EB']],
  turbo:['Turbo','turbo',['turbo',363,150,'Compresseur'],['exhaust',61,103,'Gaz chauds'],['chargeair',253,77,'Air comprimé'],['engine',149,179,'V6','piston']],
  boite:['Boîte','gear',['gearbox',248,81,'Pignons'],['v32drive',114,190,'Arbre'],['v32diff',479,125,'Pont','pont']],
  pont:['Pont arrière','rearAxle',['v32diff',274,163,'Différentiel'],['v32drive',146,161,'Demi-arbre'],['v32arms',369,77,'Suspension','triangles'],['wheel_3',48,119,'Roue','pneu']],
  piston:['Piston','cylinder',['pistons',116,129,'Piston'],['engine',260,173,'Bielle'],['v39flow',437,76,'Cycle']],
  hybride:['MGU-K','mguk',['mguk',175,164,'Rotor'],['electric_path',279,90,'Bobinage'],['electronics',420,53,'Câbles'],['battery',488,125,'Vers la batterie']],
  assemblage:['Montage','perspective',['front',181,228,'Aileron'],['nose',216,176,'Nez'],['cockpit',285,131,'Cellule'],['wheel_1',418,139,'Roue'],['halo',335,64,'Halo']]
 };
 const memberships=[
 'front nose tyre suspension halo cockpit sidepod floor rear airbox cover engine brake seat light exhaust steering safety pedals v39helmet radiator',
 'tyre wheel_0 wheel_1 wheel_2 wheel_3 brake pads caliper v32upright',
 'direction suspension v32rack v32arms v32upright v32frame v32rocker rocker dampers',
 'front rear floor nose sidepod cover light aero overtake',
 'steering screen shift downshift radio drink pit neutral enginebrake balance differential strategy migration aero boost overtake clutch quick display ack plus minus mark reverse start confirm',
 'turbo engine pistons chargeair airbox v39flow fuel fuel_feed coolant radiator exhaust mguk',
 'gearbox v32drive v32diff shift clutch',
 'v32diff v32drive gearbox engine mguk pedals wheel_2 wheel_3',
 'pistons v39flow engine fuel_feed',
 'mguk battery electronics electric_path boost overtake',
 'cockpit floor fuel battery engine radiator seat suspension brake tyre front cover halo'
 ].map(v=>v.split(' '));
 const easy={
 display:'Appuie plusieurs fois pour changer de page. Tu peux lire le rapport de vitesse, le réglage des freins ou le mode de conduite.',
 pit:'Dans les stands, les mécaniciens marchent tout près des voitures. Le limiteur aide le pilote à respecter la vitesse autorisée.',
 start:'Avant le départ, le pilote vérifie ses réglages sur l’écran. C’est lui qui relâche les palettes d’embrayage pour partir.',
 ack:'Un message du stand arrive sur le volant. Le pilote appuie sur OK pour dire « J’ai bien lu ».',
 minus:'Ici, tu diminues la part du freinage assurée par les roues avant. Regarde le pourcentage baisser sur l’écran.',
 plus:'Ici, tu augmentes la part du freinage assurée par les roues avant. Regarde le pourcentage monter sur l’écran.',
 radio:'Le pilote appuie sur ce bouton pour parler à son ingénieur. Il peut lui signaler que ses pneus commencent à glisser.',
 drink:'Ce bouton permet au pilote de boire grâce à un tuyau qui arrive dans son casque. Il garde ses mains sur le volant.',
 neutral:'N signifie « point mort ». Aucun rapport n’est engagé. Le moteur peut tourner sans entraîner les roues.',
 reverse:'Le pilote peut demander la marche arrière pour se dégager. Dans cet atelier, la voiture reste sur place.',
 confirm:'Après avoir choisi un réglage, le pilote appuie ici pour le valider.',
 mark:'Imagine une bosse qui fait rebondir la voiture. Le pilote marque cet instant pour le retrouver avec ses ingénieurs après le tour.',
 front:'Comme une aile d’avion à l’envers, il pousse l’avant de la voiture vers la piste. Les roues avant accrochent mieux pour tourner.',
 nose:'En cas de choc de face, le nez peut s’écraser pour absorber une partie de l’énergie et protéger le pilote.',
 tyre:'Il s’aplatit légèrement là où il touche la piste. Cette petite surface sert à accélérer, tourner et freiner.',
 suspension:'Elle guide la roue sur les bosses et aide le pneu à rester en contact avec la piste.',
 halo:'Cet arceau très solide fait passer une partie des efforts d’un choc autour de la tête du pilote et vers la coque.',
 cockpit:'C’est l’espace du pilote dans une coque rigide. Elle doit conserver une place pour son corps lors d’un choc.',
 sidepod:'Ces entrées sur les côtés conduisent de l’air frais aux radiateurs. Comme sur un vélo, on se refroidit mieux quand l’air circule.',
 floor:'L’air sous le plancher peut créer une pression plus faible. La différence de pression contribue à plaquer la voiture au sol.',
 rear:'L’aileron appuie sur l’arrière pour l’aider à rester stable. En ligne droite, son volet pivote pour réduire la résistance de l’air.',
 airbox:'Cette ouverture au-dessus du casque capte une partie de l’air dont le moteur a besoin pour brûler le carburant.',
 cover:'Cette enveloppe guide l’air autour du moteur. Retire-la pour découvrir les mécanismes cachés.',
 brake:'Il tourne avec la roue. Quand les plaquettes le serrent, le frottement le ralentit et il chauffe.',
 engine:'Six pistons font tourner un même axe. Leurs poussées se relaient pour faire avancer la voiture.',
 turbo:'Les gaz qui sortent du moteur font tourner une turbine. Elle entraîne le compresseur que tu vois ici.',
 battery:'Elle garde une partie de l’énergie récupérée pour rendre un coup de pouce à la prochaine accélération.',
 mguk:'C’est une machine à deux talents. Elle aide à accélérer et peut aussi produire de l’électricité quand la voiture ralentit.',
 electronics:'Ces circuits adaptent l’électricité pour la faire passer entre la batterie et le moteur électrique.',
 gearbox:'Elle choisit comment transmettre la rotation du moteur. Pour démarrer, les roues ont besoin de beaucoup de force. Ensuite, elles doivent tourner plus vite.',
 radiator:'Le liquide chaud traverse de petits tubes. L’air qui passe autour de ces tubes emporte la chaleur.',
 seat:'Le siège épouse le corps du pilote. Un harnais le maintient en place, même lors d’un gros freinage.',
 fuel:'Le réservoir garde le carburant derrière le pilote, à l’intérieur de la coque protectrice.',
 light:'Le feu aide les pilotes qui suivent à repérer la voiture, surtout quand les pneus soulèvent beaucoup d’eau.',
 exhaust:'Les gaz brûlés quittent les cylindres et entraînent la turbine du turbo avant de sortir.',
 steering:'Sur ce volant, tu peux régler la voiture sans lâcher les poignées. Essaie les palettes derrière le volant.',
 screen:'Le grand chiffre indique la vitesse engagée. Les lumières aident le pilote à choisir quand passer la suivante.',
 pedals:'Le pied droit accélère. Le pied gauche appuie sur le frein. Les mains peuvent rester sur le volant.',
 pistons:'Le piston coulisse dans un tube. La bielle relie ce piston à un axe coudé qui tourne, le vilebrequin.',
 dampers:'Le ressort rend l’énergie qu’il a emmagasinée sur une bosse. L’amortisseur ralentit ce mouvement pour éviter les rebonds.',
 caliper:'Cette pince reste fixée au support de la roue. Ses petits pistons poussent les plaquettes contre le disque.',
 pads:'Elles pincent les deux côtés du disque, comme les patins sur la jante de certains vélos.',
 fuel_feed:'Une pompe envoie le carburant sous pression. Chaque injecteur en pulvérise une petite quantité dans un cylindre.',
 chargeair:'Le compresseur serre l’air comme une pompe à vélo. L’air chauffe, puis un échangeur le refroidit avant le moteur.',
 coolant:'Un liquide emporte la chaleur du moteur vers les radiateurs, puis repart faire un tour.',
 electric_path:'Quand la batterie se vide, elle aide à faire tourner les roues. Quand la voiture ralentit, le trajet de l’énergie peut s’inverser.',
 rocker:'Comme une bascule, cette pièce pivote et change la direction du mouvement pour appuyer sur le ressort.',
 direction:'Le volant fait tourner une petite roue dentée. Elle pousse une barre qui oriente les deux roues avant.',
 safety:'Les sangles retiennent le pilote dans son siège. Un système séparé permet de combattre un départ de feu.',
 v32frame:'Ces attaches sont les points autour desquels les bras peuvent pivoter sans se détacher de la voiture.',
 v32arms:'Ces bras en forme de triangle guident la roue quand elle monte et descend.',
 v32upright:'Il porte le centre de la roue. Un roulement permet à la roue de tourner autour de ce support.',
 v32rocker:'Quand la roue monte, une tige fait pivoter une petite bascule qui comprime le ressort.',
 v32rack:'En tournant, la petite roue dentée déplace une barre de gauche à droite. Les deux tiges au bout font tourner les roues.',
 v32drive:'Suis le chemin du mouvement. Le moteur entraîne la boîte, puis le différentiel et les deux roues arrière.',
 v32diff:'Dans un virage, la roue extérieure roule plus loin que la roue intérieure. Ce mécanisme les laisse tourner à des vitesses différentes.',
 v39helmet:'Le casque suit les mouvements de la tête. Le halo reste fixé à la coque autour du pilote.',
 v39flow:'Dans le cylindre, l’air et le carburant se mélangent. Une étincelle déclenche la combustion qui pousse le piston.',
 shift:'Tire la palette de droite pour monter un rapport. Regarde le chiffre changer sur l’écran.',
 downshift:'Tire la palette de gauche pour descendre un rapport.',
 migration:'Pendant un même freinage, ce réglage peut déplacer une partie du freinage de l’avant vers l’arrière ou dans l’autre sens.',
 balance:'Il répartit le freinage entre l’avant et l’arrière. Essaie + et − pour modifier la part à l’avant.',
 clutch:'Au départ, ces palettes servent à relier progressivement le moteur aux roues.',
 quick:'Cette fixation permet de retirer le volant pour entrer dans la voiture ou en sortir.',
 differential:'Cette molette règle la façon dont les deux roues arrière partagent l’effort dans les virages.',
 strategy:'Cette molette permet de choisir un groupe de réglages préparés avec les ingénieurs.',
 enginebrake:'Quand le pilote lâche l’accélérateur, le moteur peut aider à ralentir la voiture. Ce réglage change cet effet.',
 aero:'La commande demande un changement d’angle des volets quand la voiture est dans une zone autorisée.',
 boost:'Le pilote demande plus de puissance si la batterie contient assez d’énergie.',
 overtake:'Si le pilote est assez proche au point de détection, ce mode lui permet d’utiliser davantage d’énergie électrique pour attaquer.'
 };
 for(let i=0;i<4;i++)easy['wheel_'+i]=i<2?'Cette roue pivote pour guider la voiture et participe au freinage.':'Le moteur entraîne cette roue par un demi-arbre. Elle participe aussi au freinage.';
 const quiz=[
 ['Que fait l’appui ?','Il plaque la F1 au sol','Il allège les pneus','Les pneus peuvent ainsi transmettre davantage de force à la piste.'],
 ['Quelle pièce tourne avec la roue ?','L’étrier','Le disque','Les plaquettes serrent le disque. L’étrier est fixé au porte-moyeu.'],
 ['Que fait l’amortisseur après une bosse ?','Il limite les rebonds','Il fait tourner la roue','Il freine les oscillations du ressort.'],
 ['En ligne droite, que cherche-t-on à réduire ?','La taille des roues','La traînée','Les volets changent d’angle pour réduire la résistance de l’air.'],
 ['Quelle commande sert à monter un rapport ici ?','La radio','La palette droite','Les mains restent sur les poignées du volant.'],
 ['Qu’est-ce qui entraîne la turbine du turbo ?','Les gaz d’échappement','La batterie','La turbine et le compresseur sont reliés par un arbre.'],
 ['Quel rapport aide à démarrer ?','La première','La huitième','La première multiplie davantage le couple aux roues.'],
 ['Quelle roue va plus loin dans un virage ?','La roue intérieure','La roue extérieure','Elle suit un arc de cercle plus grand.'],
 ['Combien de tours dure un cycle à quatre temps ?','Deux','Quatre','Le piston monte deux fois et descend deux fois.'],
 ['Que peut faire le MGU-K au freinage ?','Brûler du carburant','Recharger la batterie','La transmission peut entraîner le MGU-K en générateur.'],
 ['Quelle pièce protège le pilote au centre de la voiture ?','Le capot moteur','La cellule de survie','La coque entoure le pilote et reçoit les ancrages du halo.']
 ];
 const keys=[0,1,0,1,1,0,0,1,0,1,1];
 const root=document.createElement('div');root.id='x62';host.append(root);
 const q=sel=>root.querySelector(sel),id=name=>q('#x-'+name),list=sel=>[...root.querySelectorAll(sel)];
 const fmt=n=>String(n).padStart(2,'0'),image=name=>'images/loupe/'+name+'.webp',clean=v=>String(v||'').replace(/ ; /g,'. ').replace(/ : /g,' - ').replace(/—/g,'-');
 const button=(act,txt,cls='',active=false)=>'<button type="button" class="'+cls+(active?' on':'')+'" data-x="'+act+'">'+txt+'</button>';
 const options=(obj,val)=>Object.entries(obj).map(([v,n])=>'<option value="'+v+'" '+(String(val)===v?'selected':'')+'>'+n+'</option>').join('');
 const select=(key,obj,val,label)=>'<label class="xsel"><span>'+label+'</span><select data-k="'+key+'" aria-label="'+label+'">'+options(obj,val)+'</select></label>';
 const slider=(key,label,min,max,val,step=1)=>'<label class="xrange"><span>'+label+'</span><input aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-r="'+key+'"><output data-o="'+key+'">'+Math.round(val)+'</output></label>';
 const src=([label,url]=[])=>!url?"":'<a href="'+url+'" rel="noopener" target="_blank">'+clean(label)+' ↗</a>';
 let s={},expert=false,compound='medium',done=new Set(),last=0,frame=0,focused=false,sound=false;
 try{expert=localStorage.getItem('fc62-level')==='pro';done=new Set(JSON.parse(localStorage.getItem('fc62-done')||'[]'))}catch{}
 const flowNames={both:'Air + carburant',air:'Air admis',fuel:'Carburant',coolant:'Liquide de refroidissement',coolingair:'Air des radiateurs',electric:'Propulsion électrique',recovery:'Récupération',none:'Masquer les flux'};
 const cameraNames={perspective:'Toute la F1',front:'Face',side:'Profil',top:'Dessus',rear:'Arrière',under:'Dessous',noseWing:'Aileron avant',backWing:'Aileron arrière',tyre:'Roue avant',brake:'Frein sans roue',cockpit:'Place du pilote',halo:'Halo',steering:'Crémaillère',frontSusp:'Suspension avant',rearSusp:'Suspension arrière',engine:'V6 ouvert',cylinder:'Cylindre',turbo:'Compresseur',gear:'Pignons',chain:'Transmission',rearAxle:'Différentiel',mguk:'Moteur électrique',wheel:'Volant'};
 const corners=['Avant droite','Avant gauche','Arrière droite','Arrière gauche'],arch={four:'4 temps',two:'2 temps',three:'3 temps ?',v6:'V6',v8:'V8',v10:'V10',v12:'V12'};
 const passNames=['Suivre dans le sillage','Réduire la traînée','Déployer l’énergie','Passer à côté','Freiner et récupérer'];
 const phaseNames=['Admission','Compression','Combustion et détente','Échappement'];
 const brief=['Le piston descend. L’air entre par la soupape ouverte.','Les soupapes sont fermées. Le piston remonte et comprime la charge.','La bougie déclenche la combustion. Les gaz en expansion poussent le piston vers le bas.','En remontant, le piston chasse les gaz brûlés par la soupape ouverte.'];
 const order=[0,4,2,1,3,8,5,9,6,7,10];
 const lessons=['La monoplace','Pneus et freins','Direction et suspension','Aérodynamique','Volant','V6 et turbo','Boîte de vitesses','Transmission','Pistons et moteurs','Énergie hybride','Assemblage'];
 const activities=['Repère les pièces de la F1.','Freine et observe le disque.','Passe sur une bosse et regarde le ressort.','Compare la ligne droite et le virage.','Tourne le volant et change de rapport.','Suis les gaz et l’air comprimé.','Compare la première et la huitième.','Accélère, puis simule un virage.','Avance temps par temps.','Freine pour recharger la batterie.','Remonte la F1 en onze étapes.'];
 const sections=['Prendre le volant','Comprendre le moteur','Transmettre la puissance'];
 const groups=[order.slice(0,5),order.slice(5,8),order.slice(8)];
 const route=(n)=>fmt(order.indexOf(n)+1);
 const backIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 12H5m7-7-7 7 7 7"/></svg>';
 const menuIcon='<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><rect width="6.7" height="6.7" rx="1"/><rect x="9" width="6.7" height="6.7" rx="1"/><rect y="9" width="6.7" height="6.7" rx="1"/><rect x="9" y="9" width="6.7" height="6.7" rx="1"/></svg>';
 const cards=groups.map((arr,i)=>'<section><h3>'+sections[i]+'</h3>'+arr.map(n=>'<button type="button" data-x="t:'+n+'"><img alt="" loading="lazy" src="'+image(T[n][2].split(' ')[0])+'"><b>'+route(n)+'</b><span>'+lessons[n]+'</span><i>›</i></button>').join('')+'</section>').join('');
 const hotspots=[[3,181,218,'Aileron'],[2,226,137,'Direction'],[1,326,167,'Pneu et frein'],[4,294,85,'Volant'],[9,388,137,'Hybride'],[6,448,92,'Boîte'],[5,362,59,'Turbo'],[10,405,188,'Assemblage']];
 const names=order.map(n=>'<option value="'+n+'">'+route(n)+'   /   '+lessons[n]+'</option>').join('');
 root.innerHTML=`
 <div class="xline">
  <nav id="x-route" class="xroute" aria-label="Navigation dans la loupe">${button('home',menuIcon+' Sommaire')}${button('back',backIcon+' Retour')}<select id="x-topic" aria-label="Choisir un atelier">${names}</select>${button('next','Suivant →','xnext')}</nav>
  <div id="x-count"></div>
  <div class="xtabs">${button('easy','Découverte')}${button('pro','Expert')}</div>
  ${button('search','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg> 74 pièces','xfind')}
 </div>
 <div id="x-home">
  <div class="xintro">
   <div class="xhero"><img src="${image('monoplace')}" alt="Monoplace rouge vue de trois quarts avant">${hotspots.map(([n,x,y,label])=>'<button type="button" data-x="t:'+n+'" style="left:'+x/5.4+'%;top:'+y/3.02+'%" aria-label="'+label+'" class="xpin '+(x>360?'toleft':'')+'"><i></i><span>'+label+'</span></button>').join('')}<span class="xtouch">Touche un repère pour ouvrir un atelier</span></div>
   <div class="xwelcome"><div class="xeyebrow">Visite guidée · 11 ateliers</div><h2>Comment fonctionne une F1 ?</h2><p>Du geste du pilote jusqu’aux roues, suis la visite ou choisis une pièce sur la voiture.</p>${button('t:0','Commencer la visite →','xprimary')}<div id="x-resume"></div></div>
  </div>
  <div class="xfoot"><h3>Les ateliers</h3><span id="x-score"></span></div>
  <div id="x-map">${cards}</div>
 </div>
 <div id="x-work" hidden>
 <div id="x-breadcrumb"></div>
 <div class="xbody">
 <div class="xleft">
  <div class="xmedia">
   <div class="xbar"><div id="x-tabs"></div><div>${button('ref','Gros plan')}${button('expand','<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13"/></svg>','xexpand')}</div></div>
   <div id="x-scene">
    <div id="x-photo"><img draggable="false" alt="" id="x-img"><canvas width="1080" height="604" id="x-motion" aria-hidden="true"></canvas><div id="x-pins"></div></div>
    <div id="x-model"></div><div id="x-orbit" hidden></div><div id="x-tools"></div><button id="x-piece" type="button" data-x="notes" hidden></button>
   </div>
   <div class="xread"><span id="x-read" role="status" aria-live="off"></span>${button('reset','↺ Recommencer')}</div>
  </div>
  <div id="x-tip" aria-live="polite"></div>
  <div id="x-control"></div>
 </div>
 <div class="xright">
  <div class="xnotes" id="x-story"></div>
  <div id="x-index"></div>
 </div></div>
 <div id="x-extras"></div>
 </div>
 <details class="xsources"><summary>Modèles et sources techniques</summary><p>Monoplace générique inspirée de la saison 2026. Illustrations de synthèse et maquettes pédagogiques. Les cotes, réglages, trajets de l’air, temps, vitesses et niveaux de charge sont illustratifs. Les gros plans montrent le principe des pièces et peuvent différer de la maquette. La simulation ne reproduit ni la télémétrie ni les plans d’une écurie.</p>${Object.values(sources).map(src).join('')}${src(['Mercedes-AMG Petronas, W17, fiche technique 2026','https://www.mercedesamgf1.com/f1-w17-2026-technical-specifications'])}${src(['Formula 1, terminologie du règlement 2026','https://corp.formula1.com/f1-2026-regulations-terminology-update/'])}</details>
 <dialog id="x-detail" aria-label="Gros plan"><div class="xline"><strong id="x-caption"></strong>${button('dismiss','Fermer ×')}</div><div id="x-zoom"></div><p>Touche un repère pour retrouver son explication dans l’atelier.</p></dialog>
<dialog id="x-dialog" aria-label="Toutes les pièces"><div class="xline"><strong>Les 74 pièces et commandes</strong>${button('close','Fermer ×')}</div><input type="search" id="x-query" aria-label="Rechercher une pièce" placeholder="Piston, batterie, radio…"><div id="x-results"></div></dialog>`;
 if(ready){id('model').append(stage,bench);stage.hidden=bench.hidden=true}
 const ctx=id('motion').getContext('2d');
 function search(){
  const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const v=norm(id('query').value.trim());
  id('results').innerHTML=Object.entries(parts).filter(([k,p])=>norm(k+' '+p.slice(0,2).join(' ')).includes(v)).map(([k,p])=>button('find:'+k,'<small>'+p[1]+'</small>'+clean(p[0]))).join('')||'<p>Aucune pièce trouvée. Essaie un autre mot.</p>'
 }
 id('query').oninput=search;
 let landed=true,lastTopic=null,trail=[];
 const rig=ready?lib.createRig({hit:k=>{if(!s.iso&&parts[k])partFor(k)},steer:v=>{s.steer=v;draw(0)}}):null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scroll=()=>{if(root.getBoundingClientRect().top< -4)root.scrollIntoView({block:'start',behavior:'instant'})};
 function progress(){
  id('score').textContent=done.size+' / 11 défis réussis';
  list('#x-map button').forEach(el=>{const n=+el.dataset.x.split(':')[1];el.querySelector('b').textContent=done.has(n)?'✓':route(n);el.classList.toggle('solved',done.has(n))});
  id('count').innerHTML=landed?'<b>Explorer la monoplace</b>':'';
  for(const [k,v] of [['pro',expert],['easy',!expert]]){
   const el=q('[data-x="'+k+'"]');el.classList.toggle('on',v);el.setAttribute('aria-pressed',v)
  }
  if(landed)return;
  const i=order.indexOf(s.index);
  id('topic').value=s.index;
  q('#x-route [data-x="back"]').hidden=!trail.length;
  q('#x-route [data-x="next"]').textContent=i===10?'Terminer ✓':'Suivant →';
  id('breadcrumb').innerHTML='<div class="xsteps" aria-label="Progression">'+order.map((n,j)=>'<button data-x="t:'+n+'" aria-label="'+route(n)+' · '+lessons[n]+'" title="'+lessons[n]+'" '+(n===s.index?'aria-current="step"':'')+' class="'+(n===s.index?'now':done.has(n)?'solved':'')+'"></button>').join('')+'</div><div class="xinst"><span>'+activities[s.index]+'</span><small>'+(s.iso?'Pièce isolée':s.model?(s.topic==='wheel'&&s.turn?'Glisse pour braquer':'Glisse pour tourner · Pince pour zoomer'):s.pass?'Simulation':'Sélectionne un repère')+'</small></div>'
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;last=0;stopSound();
  if(ready){rig.leave();lib.release();lib.stopPit();if(s.axis&&s.axis!=='off')lib.cut('off',50)}
 }
 function home(){
  clear();landed=true;trail=[];root.classList.add('landing');id('work').hidden=true;id('home').hidden=false;id('route').hidden=true;
  id('resume').innerHTML=lastTopic==null?'':button('t:'+lastTopic,'Reprendre · '+lessons[lastTopic]);progress();scroll()
 }
 id('topic').onchange=e=>choose(+e.target.value);
 function choose(index,shot,part,record=true){
  if(!landed&&record&&s.index!==index){trail.push(s.index);if(trail.length>30)trail.shift()}
  clear();landed=false;root.classList.remove('landing');id('home').hidden=true;id('work').hidden=false;id('route').hidden=false;
  lastTopic=index;
  const [topic,,views]=T[index];shot=shot||views.split(' ')[0];
  s={topic,index,shot,views:views.split(' '),part,play:false,model:false,bench:false,pass:false,time:0,rotation:0,angle:0,rate:1,gear:topic==='wheel'?4:1,wing:0,target:0,air:false,steer:0,bump:0,corner:1,brake:0,gas:58,diff:0,heat:0,spin:3.4,bb:56,page:0,cmd:'Prêt',soc:72,power:topic==='energy'?'boost':'thermal',current:true,arch:'four',step:1,flow:'both',style:'ferrari',passTime:0,assist:true,auto:false,rpm:3600,speed:0,tint:lib.tyres[compound].color,removed:new Set(),skin:'full',axis:'off',depth:50,cam:shots[shot][1],wheels:[true,true,true,true],sleeves:true,turn:true,compound,instant:reduced};
  if(ready){lib.choose(topic);if(topic==='aero')lib.wing(s.style)}
  if(!part&&['motor','engine','tyres','gear'].includes(topic)&&!reduced)s.play=true;
  mount();render();scroll()
 }
 function near(key,part){
  const n=T.findIndex(v=>v[2].split(' ').includes(key));if(n<0)return;
  if(n!==s.index){choose(n,key,part&&memberships[n].includes(part)?part:null);return}
  s.shot=key;s.part=part||null;s.component=null;
  if(s.topic==='explore'){s.play=false;s.air=false}
  if(s.topic==='tyres'&&rig?.active){s.between=true;last=0;render();return}
  if(s.topic==='aero'){s.wing=s.target=0}
  mount();render()
 }
 function mount(){
  if(ready){rig.leave();lib.release();if(s.axis!=='off'){lib.cut('off',50);s.axis='off'}}
  s.iso=false;s.context=false;s.between=false;s.cam=shots[s.shot][1];s.model=!!ready&&s.topic!=='explore';
  visible();
  if(s.model){if(rig.supports(s.topic))rig.show(s);else{lib.camera('perspective');lib.skin('full')}}
 }
 function setMode(model,cam,isolated){
  if(!ready)return;
  if(!model){mount();return}
  if(isolated&&rig.active&&!(s.topic==='tyres'&&s.shot==='frein'&&['tyre','wheel_1'].includes(isolated))&&rig.isolate(isolated)){s.iso=true;render();return}
  rig.leave();lib.release();
  s.model=true;s.cam=cam||'perspective';s.context=true;s.iso=false;s.pass=false;
  visible();lib.camera(s.cam);
  if(['perspective','front','top','side','rear','under'].includes(s.cam))lib.skin(s.skin);
  if(s.topic==='motor')lib.flow(s.flow);
  if(isolated){s.iso=true;lib.isolate(isolated)}
  render()
 }
 function visible(){
  id('photo').hidden=s.model;id('model').hidden=!s.model;
  if(ready){stage.hidden=!s.model;bench.hidden=true}
  id('img').hidden=s.pass;id('pins').hidden=s.pass;
  q('[data-x="expand"]').setAttribute('aria-label',focused?'Quitter le plein écran':'Agrandir l’atelier')
 }
 function marks(){
  return shots[s.shot].slice(2).map(([k,x,y,label],i)=>'<button type="button" style="left:'+x/5.4+'%;top:'+y/3.02+'%" class="xpin '+(s.part===k?'selected ':'')+(x>370?'toleft':'')+'" data-x="pin:'+i+'" aria-label="'+label+'" title="'+label+'"><i></i><span>'+label+'</span></button>').join('')
 }
 function pins(){
  if(s.model||s.pass)return;
  id('img').src=image(s.shot);id('img').alt=shots[s.shot][0]+' - illustration interactive';
  id('pins').className=s.shot==='volant'?'xwheel':'';id('pins').innerHTML=marks()
 }
 function pin(i){
  const [key,x,y,label,to]=shots[s.shot][2+i];
  if(id('detail').open){id('detail').close();if(to&&!memberships[s.index].includes(key))return near(to,key);return partFor(key)}
  if(to)return near(to,key);
  partFor(key)
 }
 function partFor(k,find=false){
  if(!parts[k]||s.iso)return;
  if(find){
   const i=[4,1,2,3,5,6,7,8,9,0,10].find(i=>memberships[i].includes(k));
   const a=({pistons:8,v32drive:7,v32diff:7,mguk:9,battery:9,electric_path:9,engine:5,tyre:1,brake:1,halo:0,v39flow:8})[k]??i??0;
   const shot=T[a][2].split(' ').find(v=>shots[v].slice(2).some(p=>p[0]===k&&!p[4]));
   choose(a,shot,k)
  }
  s.part=k;s.component=null;s.touched=k;
  if(s.topic==='wheel'&&!find&&k!=='steering'&&k!=='quick'&&k!=='cockpit'&&k!=='halo'){command(k==='screen'?'display':k);return}
  notes();pins();draw(0)
 }

 function command(key,already=false){
  s.part=key;
  if(ready)Object.assign(s,lib.command(key,already));
  else{
   if(key==='shift')s.gear=Math.min(8,s.gear+1);if(key==='downshift')s.gear=Math.max(1,s.gear-1);
   if(key==='neutral')s.gear=0;if(key==='display')s.page=(s.page+1)%3;if(key==='plus'||key==='minus')s.bb=Math.min(65,Math.max(50,s.bb+(key==='plus'?.5:-.5)))
  }
  if(key==='balance'||key==='plus'||key==='minus')s.page=1;
  if(['shift','downshift','neutral'].includes(key))s.page=0;
  s.cmd={plus:'Freins +',minus:'Freins −',shift:'Rapport +',downshift:'Rapport −',radio:'Radio ouverte',drink:'Boisson',display:'Page '+(s.page+1)}[key]||parts[key][0].split(' · ')[0];
  const p=shots.volant.slice(2).find(v=>v[0]===key);s.pin=p?p.slice(1,3):null;
  if(ready&&s.iso){lib.release();lib.isolate(key)}
  render()
 }
 window.FC62pick=k=>{if(parts[k]&&!s.iso&&!rig?.active){s.part=k;notes()}};
 function notes(){
  const [,title,,question,simple,technical]=T[s.index],p=parts[s.part],k=s.part;
  const tab=s.topic==="engine"?lib.engines[s.three?'three':s.arch]:null;
  const details=p&&expert?[p[2],...(info[k]||[]),p[3]].filter((v,i,a)=>v&&a.indexOf(v)===i).map(t=>'<p>'+clean(t)+'</p>').join(''):'';
  const sub=p&&expert?(extra[k]||[]).map(([n,t,u])=>'<details><summary>'+clean(n)+'</summary><p>'+clean(t)+'</p>'+src(sources[u])+'</details>').join(''):'';
  const text=p?expert?details:'<p>'+clean(easy[k]||p[2])+'</p>':'<p>'+(expert?technical:simple)+'</p>';
  const quizRow=quiz[s.index];
  const component=tab&&lib.components[s.component];
  const tap=id('piece');
  tap.hidden=!(s.model&&p&&!s.iso&&s.touched===k&&!s.pass&&!s.pit);
  if(!tap.hidden)tap.textContent=p[0]+' ↓';
  id('tip').innerHTML=component||p?'<b>'+clean((component||p)[0])+'</b> '+clean(component?component[1]:expert?p[2]:easy[k]||p[2])+' '+button('notes','Lire la fiche ↓'):'';

  id('story').innerHTML='<div class="xeyebrow">'+fmt(order.indexOf(s.index)+1)+' / 11 &nbsp; '+title+'</div><h2>'+clean(p?p[0]:question)+'</h2>'+text+
   (p?'<div class="xrow">'+(ready?(!s.pass&&!s.pit?button('isolate',s.iso?'Replacer la pièce':'Isoler en 3D','xprimary'):''):'')+button('lesson','← Explication')+'</div>'+sub+(expert?src(sources[p[4]]):''):'')+
   (tab?'<h4>'+clean(tab.title)+'</h4><p>'+clean(tab.intro)+'</p>'+(expert?'<p>'+clean(tab.expert)+'</p>'+src([tab.source,tab.url]):''):'')+
   (s.component&&tab?'<p><b>'+lib.components[s.component][0]+'</b> '+clean(lib.components[s.component][1])+'</p>':'')+
   (!p?'<div class="xquiz"><strong>Défi du pilote</strong><p>'+quizRow[0]+'</p><div class="xrow">'+button('answer:0',quizRow[1])+button('answer:1',quizRow[2])+'</div><div id="x-answer" role="status"></div></div>':'');
  if(s.answered!=null&&!p)answer(s.answered);
  if(!s.pass&&!s.pit&&!s.iso)id('story').insertAdjacentHTML('beforeend',button('next',s.index===10?'Retour au sommaire':('Suite · '+T[order[order.indexOf(s.index)+1]][1]+' →'),'xcontinue'));
  if(p)id('tip').insertAdjacentHTML('beforeend',button('lesson','Fermer ×'));

  id('index').innerHTML=select('part',{'':'Choisis une pièce',...Object.fromEntries(memberships[s.index].map(k=>[k,clean(parts[k][0])]))},s.part||'','Pièces de cet atelier');
 }
 function answer(i){
  const ok=keys[s.index]===i;s.answered=i;
  if(ok){done.add(s.index);try{localStorage.setItem('fc62-done',JSON.stringify([...done]))}catch{}progress()}
  id('answer').innerHTML=(ok?'<b>Bravo !</b> ':'<b>Essaie encore.</b> ')+quiz[s.index][3]
 }
 function controls(keep=false){
  const b=button,mode=s.model;
  const play=txt=>b('play',s.play?'Ⅱ Pause':'▶ '+txt,'xprimary');
  const rate=select('rate',{'0.25':'× 0,25','0.5':'× 0,5','1':'× 1','2':'× 2'},s.rate,'Vitesse');
  const row=(...values)=>'<div class="xrow">'+values.join('')+'</div>';
  const wing=row(b('wing:0','Virage','',!s.target),b('wing:1','Ligne droite','',!!s.target));
  const gear=row(...Array.from({length:8},(_,i)=>b('gear:'+(i+1),i+1,'xgear',s.gear===i+1)));
  const tyres=Object.fromEntries(Object.entries(lib.tyres).map(([v,n])=>[v,n.name]));
  const power=row(b('power:thermal','Thermique','',s.power==='thermal'),b('power:boost','Aide électrique','',s.power==='boost'),s.topic==='energy'?b('power:regen','Récupération','',s.power==='regen'):'');
  let main='',support='';
  const shortcut=(cam,txt)=>ready?b('cam:'+cam,txt):'';
  let more='Plus de réglages';
  if(s.pass){
   main=row(play('Voir la manœuvre'),b('assist',s.assist?'Overtake activé':'Sans Overtake','',s.assist),b('backpass','← Ailerons'))+slider('passTime','Temps (s)',0,20,s.passTime,.1)+'<p id="x-phase"></p><small>Écart visuel comprimé. Les vitesses sont simulées.</small>'
  }else if(s.pit)main=row(b('stopPit','Annuler l’arrêt','xprimary'));
  else if(s.iso){
   main=row(b('isolate','← Revenir à l’atelier','xprimary'),rig.active&&!['wheel','explore','build','energy','drive'].includes(s.topic)?play('Animer'):'');
  }else if(s.context){
   main=row(b('return','← Revenir à l’atelier','xprimary'),s.topic==='motor'||s.topic==='drive'?play('Observer le circuit'):'');
   if(s.topic==='motor')main+=select('flow',flowNames,s.flow,'Circuit');
   if(s.topic==='tyres')main+=row(...corners.map((v,i)=>b('wh:'+i,(s.wheels[i]?'Retirer · ':'Reposer · ')+v,'',!s.wheels[i])));
   if(s.topic==='explore')main+=row(b('skin:full','Carrosserie','',s.skin==='full'),b('skin:ghost','Transparente','',s.skin==='ghost'),b('skin:open','Retirée','',s.skin==='open'));
   more='Coupe et démontage'
  }else switch(s.topic){
   case 'explore':
    main=row(play(s.shot==='halo'?'Suivre les efforts':'Suivre l’air'),shortcut('perspective','Explorer en 3D'),s.shot==='halo'?b('to:volant','Prendre le volant →'):shortcut('open','Retirer la carrosserie'));break;
   case 'tyres':
    main=row(play('Faire tourner'),b(s.shot==='frein'?'replace':'remove',s.shot==='frein'?'Remonter la roue':'Retirer la roue'),b('stop','Freiner'))+slider('brake','Freinage',0,100,s.brake);
    main+=row(...Object.entries(lib.tyres).map(([v,n])=>b('tyre:'+v,'<i style="border-color:'+n.color+'"></i>'+n.name.split(' ·')[0],'xtyre',v===compound)));
    main+='<p>'+lib.tyres[compound].use+' · '+lib.tyres[compound].text+'</p>';
    more='Arrêt au stand et démontage';
    if(ready)support=row(select('pit',tyres,s.nextTyre||'wet','Train à monter'),b('pit','▶ Arrêt au stand'),shortcut('perspective','Les quatre roues'));break;
   case 'steering':
    main=row(play('Passer une bosse'),b('center','Recentrer'),select('corner',corners,s.corner,'Roue'))+(s.corner<2?slider('steer','Direction',-100,100,s.steer):'<p>La direction agit uniquement sur les roues avant.</p>')+slider('bump','Compression',0,100,s.bump);
    support=row(shortcut('steering','Voir la crémaillère'),shortcut('frontSusp','Train avant'),shortcut('rearSusp','Train arrière'));more='Situer sur la voiture';break;
   case 'aero':
    main=wing+row(b('air',s.play&&s.air?'Ⅱ Pause':'▶ Observer le flux','xprimary'),b('pass','Dépassement en 5 étapes →'));
    if(s.shot==='arriere')support=row(select('style',{ferrari:'Ferrari · retournement',redbull:'Red Bull · Miami'},s.style,'Aileron arrière 2026'))+'<p>Deux principes de pivotement reconstitués. Le tracé de l’air est indicatif.</p>';
    more='Comparer les volets';break;
   case 'wheel':
    main=slider('steer','Braquer',-100,100,s.steer)+row(b('cmd:downshift','− Rétrograder'),'<strong class="xnumber">'+(s.gear||'N')+'</strong>',b('cmd:shift','+ Monter'),b('center','Recentrer'));
    if(ready)main+=row(b('turn',s.turn?'Glisser pour regarder en 3D':'Glisser pour braquer'),b('context',s.noCockpit?'Montrer le cockpit':'Masquer le cockpit'));
    more='Toutes les commandes du volant';support=row(...memberships[4].slice(4).map(k=>b('cmd:'+k,parts[k][0].split(' · ')[0],'',k===s.part)));break;
   case 'motor':
    main=row(play('Démarrer le turbo'),b('flow',s.flow==='none'?'Afficher les flux':'Masquer les flux'),rate);
    more='Dans le moteur';support=row(shortcut('engine','Circuits du V6'),b('v6','Voir les six pistons →'))+'<p>En bleu, l’air qui entre dans le compresseur. En orange, les gaz d’échappement qui entraînent la turbine.</p>';break;
   case 'gear':
    main=gear+row(play('Animer les pignons'),rate,ready?b('case',s.bare?'Remettre le carter':'Retirer le carter'):'')+'<p>En doré, la paire engagée. Les autres paires restent en prise, avec un pignon libre sur l’arbre de sortie.</p>';break;
   case 'drive':
    main=row(play('Accélérer'),b('auto','Tour automatique','',s.auto),b('gear:0','N','',s.gear===0),b('lower','−'),'<strong class="xnumber" id="x-gear">'+(s.gear||'N')+'</strong>',b('higher','+'))+slider('gas','Accélérateur',0,100,s.gas)+slider('brake','Freinage',0,100,s.brake)+slider('diff','Écart en virage',-45,45,s.diff);
    more='Énergie, ralenti et son';support=power+row(rate,shortcut('chain','Chaîne complète'),b('sound',sound?'Couper le son':'Son moteur'))+(sound?slider('volume','Volume',0,50,s.volume??20):'')+'<p>Valeurs simulées. La rotation est ralentie pour observer le mécanisme. Le son suit le régime du moteur.</p>';break;
   case 'engine':
    main=row(play('Lancer le cycle'),b('phase','Temps suivant'),rate)+slider('angle','Vilebrequin',0,lib.engines[s.arch].cycle-1,s.angle)+'<p id="x-phase"></p>';
    more='Pièces du moteur';if(ready){main+=row(...Object.entries(arch).map(([k,n])=>b('arch:'+k,n,'',(s.three?'three':s.arch)===k)));support=row(...Object.entries(lib.components).map(([k,v])=>b('component:'+k,v[0])),b('sleeves','Chemises transparentes','',s.sleeves))}break;
   case 'energy':
    main=power+row(play('Suivre l’énergie'),b('charge','Repartir à 72 %'))+'<div class="xcharge"><span>Batterie</span><meter id="x-meter" min="0" max="100" value="'+s.soc+'"></meter><b id="x-soc"></b></div><p id="x-phase"></p>';break;
   case 'build':
    main=row(play('Monter la F1'),b('step:-1','− Une étape'),b('step:1','+ Une étape'))+slider('step','Montage',1,11,s.step)+'<p id="x-phase"></p>';
    more='Choisir une étape';support=row(...lib.assembly.map(([,n],i)=>b('build:'+(i+1),fmt(i+1)+' · '+n,'',Math.ceil(s.step)===i+1)));break
  }

  if(mode&&!rig?.active&&!s.iso&&!s.pit){
   support+='<details><summary>Coupe et démontage</summary>'+row(select('axis',{off:'Sans coupe',x:'Longueur',y:'Hauteur',z:'Largeur'},s.axis,'Plan de coupe'),b('removePart','Retirer la pièce choisie'),b('restore','Tout remettre'))+slider('depth','Position',0,100,s.depth)+'<p id="x-cutread">'+(s.removed.size?[...s.removed].map(k=>parts[k][0]).join(' · '):'Choisis une pièce sur la maquette ou dans la liste. La coupe laisse les surfaces ouvertes.')+'</p></details>'
  }
  if(s.context&&support.startsWith('<details>'))support=support.replace('<details><summary>Coupe et démontage</summary>','').replace('</details>','');
  const wasOpen=q('#x-control .xmore')?.open;
  if(!keep)id('control').innerHTML=main+(support?'<details class="xmore" '+(wasOpen&&s.detailKey===s.topic+more?'open':'')+'><summary>'+more+'</summary><div class="xsupport">'+support+'</div></details>':'');
  s.detailKey=s.topic+more;
  if(!ready)id('control').insertAdjacentHTML('beforeend','<p>WebGL est indisponible. Les vues illustrées, les explications et les défis restent accessibles.</p>');
  const cams=Object.fromEntries(['perspective','front','top','side','rear','under','cockpit','halo','steering','frontSusp','rearSusp','engine','chain'].map(v=>[v,cameraNames[v]]));
  id('tools').innerHTML=!mode||s.pit?'':row(!rig.active&&!s.iso?select('camera',cams,s.cam,'Caméra'):'',b('in','+'),b('out','−'),b('recenter','↺'));
  for(const [k,v] of [['in','Zoom avant'],['out','Zoom arrière'],['recenter','Recentrer la vue']])q('#x-tools [data-x="'+k+'"]')?.setAttribute('aria-label',v)
 }
 function render(){
  visible();progress();
  id('tabs').innerHTML=s.pass?'<strong>Dépassement</strong>':s.pit?'<strong>Dans les stands</strong>':s.iso||s.context?button(s.iso?'isolate':'return','← Atelier'):(s.views.length===1?'<strong>'+lessons[s.index]+'</strong>':s.views.map(k=>button('shot:'+k,shots[k][0],'',k===s.shot)).join(''));
  q('[data-x="ref"]').hidden=s.pit||s.pass||!s.model||s.iso;
  id('index').hidden=s.iso||s.pass||s.pit;
  pins();notes();controls();draw(0);schedule()
 }

 function read(){
  const phase=id('phase'),view=s.model?'Glisse pour tourner · Pince pour zoomer':'Touche une pièce pour l’explorer';
  let txt=s.iso?'Pièce isolée · '+clean(parts[s.part][0]):view;
  if(s.pass){
   const i=Math.min(4,Math.floor(s.passTime/4));txt=(i+1)+'/5   '+passNames[i];
   phase.textContent=['La rouge se rapproche dans le sillage de la bleue.','Les deux pilotes peuvent utiliser le mode ligne droite.','La rouge se décale. '+(s.assist?'Elle dispose ici du mode Overtake.':'Compare avec un tour où elle dispose du mode Overtake.'),'L’écart dépend de la différence de vitesse entre les voitures.','Les pilotes freinent. Une partie de l’énergie retourne dans la batterie.'][i];
  }else if(s.pit)txt=lib.pitInfo().text;
  else if(!s.iso){
   switch(s.topic){
    case 'explore':if(s.shot==='halo'&&s.play)txt='Efforts transmis aux trois ancrages';else if(s.air&&s.play)txt='Air au-dessus et sous la voiture';break;
    case 'tyres':txt=(s.spin<.04?'À l’arrêt':s.play?'En rotation':'En pause')+' · '+(s.heat>.42?'Disque très chaud':s.heat>.09?'Disque chaud':'Disque froid');break;
    case 'steering':txt=corners[s.corner]+' · '+(s.steer===0?'Tout droit':s.steer<0?'Gauche':'Droite')+' · Compression '+Math.round(s.bump)+' %';break;
    case 'aero':txt=s.wing>.97?'Ligne droite · Traînée réduite':s.wing<.03?'Virage · Plus d’appui':'Volets en mouvement';break;
    case 'wheel':txt=s.cmd+' · '+Math.round(s.steer*.722)+'° · Freins avant '+s.bb.toFixed(1).replace('.',',')+' %';break;
    case 'gear':{const n=16+2*s.gear;txt='Rapport '+s.gear+' / 8 · '+(expert?n+' et '+(64-n)+' dents · Réduction '+((64-n)/n).toFixed(2).replace('.',',')+' ×':s.gear===1?'Plus de force au démarrage':s.gear===8?'Plus de vitesse à régime égal':'Observe les deux pignons dorés')};break;
    case 'drive':txt=Math.round(s.speed)+' km/h · '+Math.round(s.rpm)+' tr/min · Batterie '+Math.round(s.soc)+' %';if(id('gear'))id('gear').textContent=s.gear||'N';break;
    case 'engine':{
     const i=Math.min(3,Math.floor(s.angle/180));
     txt=s.arch==='two'?'Deux temps · '+Math.round(s.angle)+'°':phaseNames[i]+' · '+Math.round(s.angle)+'°';
     if(phase)phase.textContent=s.arch==='two'?(s.angle<145?'Détente. Les gaz poussent le piston.':s.angle<220?'Balayage. Les gaz frais chassent les gaz brûlés.':'Compression. Le piston remonte.'):(lib.engines[s.arch].n>1?'Cylindre de référence. ':'')+brief[i];break
    }
    case 'build':txt='Étape '+Math.ceil(s.step)+' / 11';if(phase)phase.textContent=lib.assembly[Math.ceil(s.step)-1]?.[1]||'La coque est le point de départ.';break;
    case 'energy':txt=s.power==='boost'?'Batterie → MGU-K → roues':s.power==='regen'?'Roues → MGU-K → batterie':'Moteur thermique → roues';
    if(!id('meter'))break;id('meter').value=s.soc;id('soc').textContent=Math.round(s.soc)+' %';
    phase.textContent=!s.current?(s.soc<=0?'Batterie vide. Passe en récupération.':'Batterie pleine. Essaie l’aide électrique.'):s.power==='thermal'?'Charge stable dans cet exemple.':s.power==='regen'?'La machine électrique devient génératrice.':'Le moteur électrique aide le V6.';break
   }
  }
  if(id('read').textContent!==txt)id('read').textContent=txt;
  for(const el of list('[data-r]')){
   let k=el.dataset.r,val=s[k];if(val==null)continue;if(document.activeElement!==el||s.auto||k==='angle'||k==='step'||k==='passTime'||k==='bump')el.value=val;
   const o=q('[data-o="'+k+'"]');o.textContent=k==='rate'?val:k==='step'?Math.ceil(val)+'/11':k==='angle'?Math.round(val)+'°':k==='passTime'?val.toFixed(1):Math.round(val)+'%'
  }
 }
 function stopSound(){window.F1Audio?.stop('loupe')}
 function draw(dt){
  if(rig?.active){if(s.topic==='drive')lib.tick(s,dt);rig.draw(s,dt)}
  else if(ready&&s.model)lib.tick(s,dt);
  if(!s.model)window.FC62draw(ctx,s);
  read()
 }
 function schedule(){if(!frame&&(s.play||s.pit||s.between)&&!document.hidden&&host.offsetParent!==null)frame=requestAnimationFrame(run)}
 function run(now){
  frame=0;if(!s.play&&!s.pit&&!s.between)return;
  if(host.offsetParent===null||document.hidden){last=0;stopSound();return}
  const dt=Math.min(.09,last?(now-last)/1000:0),d=dt*s.rate;last=now;s.time+=d;
  let end=false;if(!s.play&&!s.pit&&s.between){draw(dt);schedule();return}
  if(s.pit){if(!lib.pitInfo().running){s.pit=false;s.play=false;s.shot='pneu';s.compound=compound;mount();render();id('read').textContent='Train monté · '+lib.tyres[compound].name;return}}
  else if(s.pass){s.passTime=Math.min(20,s.passTime+dt);end=s.passTime>=20}
  else{
   s.angle=(s.angle+d*99)%lib.engines[s.arch].cycle;
   if(s.topic==='tyres'){
    const delta=Math.min(s.spin,s.brake/100*2.7*d);
    s.heat=Math.max(0,Math.min(1,s.heat+delta*(s.spin*2-delta)/11.56-.033*d));s.spin-=delta;
    s.rotation+=d*s.spin;if(s.spin<=.03)end=true
   }else s.rotation+=d*(s.topic==='drive'?s.speed/18:2.4);
   if(s.topic==='aero'||s.topic==='explore')s.wing+=Math.sign(s.target-s.wing)*Math.min(d*1.3,Math.abs(s.target-s.wing));
   if(s.topic==='aero'&&!s.air&&s.target===s.wing)end=true;
   if(s.topic==='steering')s.bump=50-50*Math.cos(s.time*2.8);
   if(s.topic==='energy'){
    s.soc=Math.min(100,Math.max(0,s.soc+d*(s.power==='boost'?-6:s.power==='regen'?5:0)));
    s.current=!(s.power==='regen'&&s.soc>=100||s.power==='boost'&&s.soc<=0);
    if(!s.current)end=true
   }
   if(s.topic==='drive'){
    if(s.auto){
     s.gas=s.time<13?88:0;s.brake=s.time<13?0:64;
     if(s.rpm>10400&&s.gear<8&&s.time<13)changeGear(s.gear+1);
     if(s.time>=13&&s.rpm<6100&&s.gear>1)changeGear(s.gear-1);
     if(s.time>13&&s.speed<=.2){s.auto=false;end=true}
    }
    if(!ready){s.speed=Math.min(310,Math.max(0,s.speed+d*(s.gas*.24-s.brake*.65-2)));s.rpm=3600+s.speed*25}
   }
   if(s.topic==='build'){s.step=Math.min(11,s.step+d*.83);end=s.step>=11}
  }
  draw(dt);
  if(end){s.play=false;last=0;stopSound();controls();read();schedule()}else schedule()
 }
 function changeGear(v){s.gear=Math.min(8,Math.max(0,v));if(ready)lib.gear(s.gear)}
 function start(){s.play=true;last=0;schedule()}
 function toggle(force){
  if(s.play&&!force){s.play=false;last=0;stopSound();render();return}
  if(s.topic==='tyres'&&s.spin<=.03){s.spin=3.4;s.brake=0}
  if(s.step>=11)s.step=1;if(s.passTime>=20)s.passTime=0;
  if(s.topic==='explore'&&!s.iso){s.air=true;if(s.model)setMode(false)}
  if(s.topic==='aero'&&!s.pass)s.air=true;
  start();render()
 }
 function change(k,v){
  if(k==='part'){if(v)partFor(v);else{s.part=null;render()}return}
  if(k==='pit'){s.nextTyre=v;return}
  if(k==='camera'){setMode(true,v);return}
  if(k==='rate'){s.rate=+v;return}
  if(k==='corner'){s.corner=+v;s.bump=0;if(s.corner>=2)s.steer=0}
  if(k==='flow'){s.flow=v;lib.flow(v);start()}
  if(k==='style'){s.style=v;lib.wing(v);s.target=1-s.target;start()}
  if(k==='axis'){s.axis=v;lib.cut(v,s.depth);return}
  render()
 }

 function range(k,v){
  s[k]=v;
  if(['passTime','angle','step','bump'].includes(k)){s.play=false;stopSound();const p=q('[data-x="play"]');if(p)p.textContent='▶ Reprendre'}
  if(k==='brake'||k==='gas'||k==='diff'){
   if(s.topic==='drive'){
    s.auto=false;if(k==='gas')s.brake=0;if(k==='brake'&&v>0)s.gas=0;
   }
   if(s.topic==='tyres'&&s.spin<.05)s.spin=3.4;
   if(!s.play){start();const p=q('[data-x="play"]');if(p)p.textContent='Ⅱ Pause'}
  }
  if(k==='depth')lib.cut(s.axis,v);
  if(k==='volume')window.F1Audio?.volume(v/100);
  draw(0)
 }
 root.addEventListener('change',e=>{if(e.target.dataset.k)change(e.target.dataset.k,e.target.value)});
 root.addEventListener('input',e=>{if(e.target.dataset.r)range(e.target.dataset.r,+e.target.value)});
 function expand(){
  focused=!focused;root.classList.toggle('focus62',focused);
  document.body.classList.toggle('xlock',focused);visible()
 }
 function back(){
  if(s.pass||s.context||s.iso||s.pit){resume();return}
  if(s.part){s.part=null;render();return}
  if(trail.length)choose(trail.pop(),null,null,false);else home()
 }
 function resume(){
  if(s.pit){lib.stopPit();compound=s.compound;lib.compound(compound)}s.pit=false;s.pass=false;s.play=false;s.auto=false;s.air=false;stopSound();
  if(s.context&&s.topic==='tyres')s.wheels.fill(true);
  if(ready&&(!rig.active||!s.iso)){lib.choose(s.topic);lib.gear(s.gear);if(s.topic==='aero')lib.wing(s.style)}
  mount();render()
 }
 root.addEventListener('click',async e=>{
  const target=e.target.closest('button[data-x]');if(!target)return;e.stopPropagation();
  const [k,v]=target.dataset.x.split(':');
  // Sur téléphone, dégager la pièce si le menu en masque le haut.
  if(s?.model&&root.clientWidth<=780&&target.closest('#x-control')&&!target.closest('details')){
   const scene=id('scene').getBoundingClientRect();
   const delta=id('route').getBoundingClientRect().bottom+10-scene.top;
   if(delta>0&&target.getBoundingClientRect().bottom+delta<innerHeight-16)
    (focused?root:window).scrollBy({top:-delta,behavior:'instant'})
  }
  switch(k){
   case 'back':if(trail.length)choose(trail.pop(),null,null,false);else home();return;
   case 'home':home();return;
   case 'notes':id('story').scrollIntoView({block:'start'});return;
   case 'next':if(s.index===10)home();else choose(order[order.indexOf(s.index)+1]);return;
   case 'reset':choose(s.index,s.shot);s.play=false;render();return;
   case 't':return choose(+v);
   case 'easy':case 'pro':expert=k==='pro';try{localStorage.setItem('fc62-level',expert?'pro':'easy')}catch{}if(landed){progress();return}break;
   case 'expand':expand();return;
   case 'ref':
    id('caption').textContent=shots[s.shot][0]+' · Gros plan';
    id('zoom').innerHTML='<img src="'+image(s.shot)+'" alt="'+shots[s.shot][0]+'">'+marks();id('detail').showModal();return;
   case 'dismiss':id('detail').close();return;
   case 'shot':near(v);return;
   case 'pin':pin(+v);return;
   case 'to':near(v);return;
   case 'answer':answer(+v);return;
   case 'search':id('query').value='';search();id('dialog').showModal();id('query').focus();return;
   case 'close':id('dialog').close();return;
   case 'find':id('dialog').close();s.iso=false;partFor(v,true);return;
   case 'lesson':s.part=null;s.component=null;if(s.iso)return resume();break;
   case 'return':case 'stopPit':case 'backpass':return resume();
   case 'isolate':if(s.iso)return resume();s.play=false;stopSound();setMode(true,'perspective',s.part);return;
   case 'skin':s.skin=v;lib.skin(v);break;
   case 'cam':s.play=s.topic==='motor';stopSound();if(v==='open'){s.skin='open';setMode(true,'perspective')}else setMode(true,v);return;
   case 'in':case 'out':(rig.active?rig:lib).zoom(k==='in'?.78:1.28);return;
   case 'recenter':if(rig.active)rig.home();else if(s.iso){lib.release();lib.isolate(s.part)}else setMode(true,s.cam);return;
   case 'play':toggle();return;
   case 'air':if(s.air&&s.play){s.air=s.play=false}else{s.air=true;start()}break;
   case 'remove':case 'replace':return near(k==='remove'?'frein':'pneu',k==='remove'?'brake':'tyre');
   case 'stop':s.brake=86;if(s.spin<.04)s.spin=2.5;start();break;
   case 'tyre':s.part='tyre';s.tint=lib.tyres[v].color;s.compound=compound=v;if(ready)lib.compound(v);
    if(s.shot!=='pneu')return near('pneu','tyre');break;
   case 'wh':s.wheels[v]=!s.wheels[v];lib.openWheel(+v,s.wheels[v]);break;
   case 'pit':s.play=false;s.pit=true;s.part=null;s.brake=s.heat=0;s.skin='full';setMode(true,'perspective');compound=s.nextTyre||'wet';s.tint=lib.tyres[compound].color;lib.pit(compound);last=0;break;
   case 'center':s.steer=0;s.bump=0;s.play=false;if(ready)lib.steer(0);break;
   case 'wing':s.target=+v;start();break;
   case 'pass':s.pass=true;s.passTime=0;s.model=false;s.iso=false;s.part=null;if(ready){rig.leave();lib.release();s.cars=lib.passCars()}start();break;
   case 'assist':s.assist=!s.assist;s.passTime=0;start();break;
   case 'cmd':command(v);return;
   case 'turn':s.turn=!s.turn;if(s.turn)rig.home();break;
   case 'context':s.noCockpit=!s.noCockpit;break;
   case 'case':s.bare=!s.bare;break;
   case 'flow':s.flow=s.flow==='none'?'both':'none';break;
   case 'lower':case 'higher':case 'gear':s.auto=false;changeGear(k==='gear'?+v:k==='lower'?Math.max(1,s.gear-1):Math.min(8,s.gear+1));start();break;
   case 'auto':s.auto=!s.auto;if(s.auto){s.time=0;changeGear(1);toggle(true);return}s.play=false;stopSound();break;
   case 'sound':try{sound=await window.F1Audio.enable('loupe',!sound);window.F1Audio.volume((s.volume??20)/100)}catch{sound=false}break;
   case 'power':s.power=v;s.current=true;start();break;
   case 'charge':s.soc=72;s.current=true;break;
   case 'phase':s.play=false;{const n=lib.engines[s.arch].cycle;s.angle=s.arch==='two'?(s.angle<145?145:s.angle<220?220:0):(Math.floor(s.angle/180)+1)*180%n}break;
   case 'v6':choose(8);s.arch='v6';mount();start();break;
   case 'arch':s.angle=0;s.play=false;s.component=s.part=null;s.three=v==='three';s.arch=s.three?'four':v;mount();if(!s.three)start();break;
   case 'component':s.component=v;s.part=null;break;
   case 'sleeves':s.sleeves=!s.sleeves;break;
   case 'step':case 'build':s.play=false;s.step=Math.min(11,Math.max(1,k==='step'?Math.floor(s.step)+Number(v):+v));break;
   case 'removePart':if(!s.part){id('cutread').textContent='Choisis d’abord une pièce dans la liste de cet atelier.';return}
    lib.hide(s.part);s.removed.add(s.part);id('cutread').textContent='Pièces retirées - '+[...s.removed].map(k=>parts[k][0]).join(' · ');return;
   case 'restore':choose(s.index,s.shot);if(s.topic!=='build')setMode(true,'perspective');return
  }
  render()
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!id('dialog').open&&!id('detail').open&&host.offsetParent!==null){
  if(focused)expand();else if(!landed)back()
 }});
 if(ready)new ResizeObserver(()=>{if(s.model){if(rig.active)rig.fit();else lib.resize()}}).observe(id('scene'));

 function suspend(){if(document.hidden||host.offsetParent===null){stopSound();last=0;if(focused&&host.offsetParent===null)expand()}else schedule()}
 document.addEventListener('visibilitychange',suspend);
 new MutationObserver(suspend).observe(document.getElementById('view-loupe'),{attributes:true,attributeFilter:['class']});
 q('.xexpand').title='Agrandir ou réduire';
 host.querySelector('.lab').hidden=true;
 home()
};
