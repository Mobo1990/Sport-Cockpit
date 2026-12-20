/* Duo – Sopotnia-Modus (22.12.2026 – 03.01.2027): zwei Wochen im Haus im Wald, über Weihnachten und Silvester.
   Vorhanden: Treppe, feste Stühle, eine 10-kg-Hantelscheibe. Draußen Wald, Schnee, früh dunkel. Viel Familienessen.
   Leitidee (aus Recherche + Tester-Befragung): die App wird kleiner, nicht größer. Ein aktiver Tag = EINS davon:
   Hütten-Training, 20 Minuten draußen, 3 Treppen-Runden oder ein Kurz-Workout. Jeder aktive Tag malt ein Stück vom
   gemeinsamen Waldbild (13 Teile, 24.12. und 31.12. sind geschenkt). Essen: Rahmen statt Defizit, Festtage ohne Rechnen,
   Festessen mit einem Tipp. Nichts geht verloren: nach dem 03.01. läuft alles wie vorher.
   Recherche: WW/Runna (Urlaubsmodus = Programm lockern statt pausieren, sauberes Ende), Bewegungs-Snacks auf der Treppe
   (BJSM 2025), 10 Minuten gehen nach dem Essen (Sci Rep 2025), Feiertage: Erhalt statt Defizit (NWCR).
   Gespeichert: S.prof.sopw (Willkommen gesehen), S.prof.sopoff (Datum, ab dem der Modus aus ist), S.prof.sopr (Rückblick zu),
   S.nut.days[d].tr (Treppen-Runden). Partner sieht die aktiven Tage über das Feld sp in input_text.sport_cockpit_<name>. */
'use strict';
const SOP_A='2026-12-22',SOP_Z='2027-01-03',SOP_FEST=['2026-12-24','2026-12-25','2026-12-26','2026-12-31'],SOP_JOKER=['2026-12-24','2026-12-31'];
const SOP_DAYS=(()=>{const o=[];for(let t=new Date(SOP_A+'T12:00');iso(t)<=SOP_Z;t.setDate(t.getDate()+1))o.push(iso(t));return o})();
const sopIn=d=>d>=SOP_A&&d<=SOP_Z;
const sopOffAt=()=>(S.prof&&S.prof.sopoff)||'';
/* Gilt der Modus an Tag d? Ausschalten wirkt ab dem Tag des Ausschaltens – frühere Tage behalten ihre Wertung. */
const sopDayOn=d=>sopIn(d)&&!(sopOffAt()&&d>=sopOffAt());
const sopOn=()=>sopDayOn(today());
const sopFest=d=>SOP_FEST.includes(d)&&sopDayOn(d);
const sopNo=d=>SOP_DAYS.indexOf(d)+1;
const sopLeft=()=>SOP_DAYS.length-sopNo(today());
function sopSet(k,v){S.prof=S.prof||{};if(v===undefined)delete S.prof[k];else S.prof[k]=v;S.metaT=Date.now();persist()}

/* ===================== TAGESLICHT (Sopotnia Wielka, 49,57° N / 19,28° O, MEZ) ===================== */
function sopSun(d){const x=new Date(d+'T12:00:00Z'),n=Math.floor((x-new Date(Date.UTC(x.getUTCFullYear(),0,0)))/864e5),g=2*Math.PI/365*(n-1),
 eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g)),
 dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g),
 la=49.57*Math.PI/180,ha=Math.acos(Math.cos(90.833*Math.PI/180)/(Math.cos(la)*Math.cos(dec))-Math.tan(la)*Math.tan(dec))*180/Math.PI,noon=720-4*19.28-eq+60;
 return{up:Math.round(noon-4*ha),down:Math.round(noon+4*ha)}}
const sopHm=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
/* Hinweis zur Waldrunde: bis wann es hell ist (im Tal wird es früher dunkel als der Sonnenuntergang) */
function sopLight(){const s=sopSun(today()),n=new Date(),m=n.getHours()*60+n.getMinutes();
 return m<s.up?`Hell ab ${sopHm(s.up)} Uhr`:m<s.down-20?`Hell bis ${sopHm(s.down)} Uhr`:m<s.down+25?'Es dämmert – nur noch mit Lampe':`Dunkel. Morgen hell ab ${sopHm(s.up)} Uhr`}

/* ===================== HÜTTEN-TRAINING: Treppe, Stuhl, 10-kg-Scheibe ===================== */
/* Übung: [Name, Anleitung, Leichter]. Reihenfolge so, dass „Kurz“ (4 Übungen) Beine, Ziehen, Drücken und Hüfte abdeckt. */
const SOP_HOME={
 push:{n:'Hütten-Training A',k:'A',sub:'Beine · Rücken · Brust · Schultern · Bauch',warm:[['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],['Katze-Kuh',40,'Rücken rund und hohl.']],
  circ:[['Kniebeugen mit Scheibe','Scheibe mit beiden Händen vor die Brust. Po nach hinten, Fersen am Boden.','Ohne Scheibe, nur bis zum Stuhl.'],
   ['Rudern mit Scheibe','Vorgebeugt, Rücken gerade. Scheibe mit beiden Händen zum Bauch ziehen.','Weniger weit vorbeugen.'],
   ['Liegestütze','Körper eine Linie, Brust Richtung Boden.','Hände auf die Stuhlkante, Stuhl an die Wand.'],
   ['Hüftbeugen mit Scheibe','Scheibe vor den Oberschenkeln. Po weit nach hinten, Rücken gerade, wieder aufrichten.','Ohne Scheibe, Hände an den Kopf.'],
   ['Scheibe über Kopf drücken','Im Stand, Bauch fest. Scheibe von der Brust nach oben drücken, weiteratmen.','Nur bis Stirnhöhe.'],
   ['Stütz mit Schulter-Tippen','Liegestütz-Position. Abwechselnd eine Hand zur anderen Schulter, Hüfte bleibt ruhig.','Knie auf den Boden.']],
  cool:[['Brustdehnung links',30,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Brustdehnung rechts',30,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Vorbeuge',40,'Knie leicht gebeugt, locker hängen lassen.']]},
 pull:{n:'Hütten-Training B',k:'B',sub:'Beine · Rücken · Arme · Po · Bauch',warm:[['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],['Schulterkreisen',40,'Große Kreise vor und zurück.']],
  circ:[['Ausfallschritt, Fuß auf dem Stuhl','Hinterer Fuß auf den Stuhl, Stuhl an die Wand. Das vordere Bein arbeitet.','Beide Füße am Boden.'],
   ['Rudern mit Scheibe','Vorgebeugt, Rücken gerade. Scheibe mit beiden Händen zum Bauch ziehen.','Weniger weit vorbeugen.'],
   ['Stuhl-Stütz','Hände an die Stuhlkante, Stuhl an die Wand. Ellbogen nach hinten beugen.','Knie gebeugt, Füße näher.'],
   ['Po-Heben mit Scheibe','Rückenlage, Scheibe auf die Hüfte, Füße nah am Po. Hüfte hoch, oben kurz halten.','Ohne Scheibe.'],
   ['Arme beugen mit Scheibe','Scheibe mit beiden Händen halten, Ellbogen am Körper, zur Brust heben.','Langsamer, kleinere Bewegung.'],
   ['Seitstütz','Hüfte hoch, nicht durchhängen.','Unteres Knie auf den Boden.']],
  cool:[['Quadrizepsdehnung links',30,'Ferse zum Po, am Stuhl festhalten.'],['Quadrizepsdehnung rechts',30,'Ferse zum Po, am Stuhl festhalten.'],['Kindhaltung',40,'Arme weit nach vorn, ruhig atmen.']]},
 legs:{n:'Hütten-Training C',k:'C',sub:'Beine · Rücken · Brust · Waden · Haltung',warm:[['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],['Weltbeste Dehnung',40,'Ausfallschritt, Arm zur Decke drehen.']],
  circ:[['Auf die Stufe steigen','Unterste Stufe, Hand am Geländer. Ganz aufrichten, langsam runter.','Kleiner, langsamer.'],
   ['Rudern mit Scheibe','Vorgebeugt, Rücken gerade. Scheibe mit beiden Händen zum Bauch ziehen.','Weniger weit vorbeugen.'],
   ['Liegestütze','Körper eine Linie, Brust Richtung Boden.','Hände auf die Stuhlkante, Stuhl an die Wand.'],
   ['Wadenheben an der Stufe','Fußballen auf die Stufenkante, Hand am Geländer. Ganz hoch, langsam tief.','Am Boden statt auf der Kante.'],
   ['Vierfüßler-Strecken','Vierfüßler, Arm und Gegenbein lang, kurz halten, Seiten im Wechsel.','Nur Arm oder nur Bein.'],
   ['Y-Heben vorgebeugt','Vorgebeugt, Arme als Y nach vorn oben heben.','Aufrechter stehen.']],
  cool:[['Hüftbeuger links',30,'Ausfallschritt, Hüfte nach vorn.'],['Hüftbeuger rechts',30,'Ausfallschritt, Hüfte nach vorn.'],['Vorbeuge',40,'Knie leicht gebeugt, locker hängen lassen.']]}};
/* Fortgeschritten (Stufe im Profil): schwerer über Tempo, einbeinig und Scheibe – nicht über mehr Gewicht */
const SOP_HARD={'Kniebeugen mit Scheibe':['Kniebeugen mit Scheibe','4 Sekunden runter, unten 1 Sekunde halten, zügig hoch. Scheibe vor der Brust.'],
 'Liegestütze':['Liegestütze, Füße auf dem Stuhl','Füße auf den Stuhl, Stuhl an die Wand. Brust Richtung Boden, 3 Sekunden runter.'],
 'Hüftbeugen mit Scheibe':['Hüftbeugen einbeinig mit Scheibe','Ein Bein nach hinten lang, Rücken gerade. Freie Hand an Stuhl oder Wand.'],
 'Ausfallschritt, Fuß auf dem Stuhl':['Ausfallschritt, Fuß auf dem Stuhl','Scheibe vor die Brust. 3 Sekunden runter, das vordere Bein arbeitet.'],
 'Po-Heben mit Scheibe':['Po-Heben einbeinig','Rückenlage, ein Bein gestreckt in die Luft. Hüfte hoch, oben 1 Sekunde halten.'],
 'Auf die Stufe steigen':['Auf die Stufe steigen','Scheibe vor die Brust. Ganz aufrichten, 3 Sekunden runter.'],
 'Rudern mit Scheibe':['Rudern mit Scheibe','Oben 1 Sekunde halten, 3 Sekunden ablassen. Rücken gerade.']};
/* Knieschonend: keine tiefe Kniebeuge, kein Ausfallschritt, keine Stufe */
const SOP_KNEE={'Kniebeugen mit Scheibe':['Kniebeugen bis zum Stuhl','Nur bis zum Stuhl absetzen, Knie hinter den Zehen.','Höherer Stuhl oder Kissen.'],
 'Ausfallschritt, Fuß auf dem Stuhl':['Po-Heben mit Scheibe','Rückenlage, Scheibe auf die Hüfte, Hüfte hoch.','Ohne Scheibe.'],
 'Auf die Stufe steigen':['Hüftbeugen mit Scheibe','Scheibe vor den Oberschenkeln. Po weit nach hinten, Rücken gerade.','Ohne Scheibe.']};
/* Schwanger-Modus: Übungen, die bleiben, mit vorsichtigerer Anleitung */
const SOP_PREG={'Rudern mit Scheibe':'Nur leicht vorbeugen, Rücken gerade. Scheibe zum Bauch ziehen, weiteratmen. Zu schwer? Knopf „Alternative“.',
 'Hüftbeugen mit Scheibe':'Scheibe vor den Oberschenkeln, Po nach hinten, Rücken gerade. Nur so tief, wie es angenehm ist.',
 'Arme beugen mit Scheibe':'Scheibe mit beiden Händen, Ellbogen am Körper, zur Brust heben. Weiteratmen.',
 'Auf die Stufe steigen':'Unterste Stufe, Hand fest am Geländer. Langsam hoch, langsam runter.',
 'Wadenheben an der Stufe':'Hand fest am Geländer. Ganz hoch, langsam tief.'};
const SOP_LR=['Ausfallschritt, Fuß auf dem Stuhl','Auf die Stufe steigen','Seitstütz','Hüftbeugen einbeinig mit Scheibe','Po-Heben einbeinig'];
SOP_LR.forEach(n=>HOME_LR.add(n));
function sopCirc(d){const kn=typeof kneeOn==='function'&&kneeOn(),preg=typeof pregOn==='function'&&pregOn(),hard=typeof woLv==='function'&&woLv()==='f'&&!preg;
 return SOP_HOME[d].circ.map(c=>{let x=c;if(kn&&SOP_KNEE[x[0]])x=SOP_KNEE[x[0]];if(hard&&SOP_HARD[x[0]])x=[SOP_HARD[x[0]][0],SOP_HARD[x[0]][1],x[2]];
  /* Schwanger-Modus: die schonende Übung steht schon in der Liste, nicht erst im Timer */
  if(preg&&typeof ALT!=='undefined'&&ALT[x[0]]&&ALT[x[0]].p)x=[ALT[x[0]].n,ALT[x[0]].h,x[2]&&!/Scheibe|Knie auf/.test(x[2])?x[2]:'Kleinere Bewegung, langsamer.'];
  else if(preg&&SOP_PREG[x[0]])x=[x[0],SOP_PREG[x[0]],x[2]];return x})}
/* Dauer von „Kurz“ bis „Lang“ (hängt von Stufe und Schwanger-Modus ab) */
function sopRange(){const o=S.prof.hlen,m=[];for(const k of ['k','l']){S.prof.hlen=k;m.push(...['push','pull','legs'].map(homeMin))}S.prof.hlen=o;return `${Math.min(...m)} bis ${Math.max(...m)} Minuten`}
/* Was bereitlegen: aus den Texten der Übungen */
function sopNeed(st){const t=st.map(x=>x[0]+' '+(x[2]||'')).join(' '),n=['Decke oder Teppich'];
 [[/Scheibe/,'10-kg-Scheibe'],[/Stuhl/,'fester Stuhl (an die Wand stellen)'],[/Stufe|Geländer/,'Treppe'],[/Wand/,'freie Wand']].forEach(([r,l])=>{if(r.test(t)&&!n.includes(l))n.push(l)});return n.join(', ')}
/* Strichmännchen: neue Namen auf vorhandene Figuren legen, Scheibe als Gewicht in den Händen */
{const M=MOVES,plate=(k,o)=>M[k]?{...M[k],...o}:null,A={
 'Kniebeugen mit Scheibe':plate('Rucksack-Kniebeugen',{load:['hand'],lr:9}),'Rudern mit Scheibe':plate('gym:rudern',{}),'Hüftbeugen mit Scheibe':plate('Hüftbeugen im Stand',{}),
 'Hüftbeugen einbeinig mit Scheibe':plate('Hüftbeugen im Stand',{}),'Scheibe über Kopf drücken':plate('gym:schulter',{}),'Stütz mit Schulter-Tippen':plate('Liegestütze',{hold:1}),
 'Stütz am Stuhl':plate('Stütz am Sofa',{}),'Ausfallschritt, Fuß auf dem Stuhl':plate('Bulgarische Split-Squats',{}),'Po-Heben mit Scheibe':plate('Glute Bridges',{load:['hip'],lr:9}),
 'Po-Heben einbeinig':plate('Glute Bridges',{}),'Arme beugen mit Scheibe':plate('gym:curl',{}),'Wadenheben an der Stufe':plate('Wadenheben',{})||plate('gym:waden',{}),
 'Liegestütze, Füße auf dem Stuhl':plate('Liegestütze',{}),'Liegestütze an der Stuhlkante':plate('Stütz am Sofa',{}),'Trizepsstrecken mit Scheibe':plate('gym:schulter',{}),'Scheibe drücken im Sitzen':plate('gym:schulter',{})};
 for(const [n,m] of Object.entries(A))if(m&&!M[n])M[n]=m}
/* Alternativen (Knopf „Alternative“; p:1 = im Schwanger-Modus automatisch): nichts flach auf dem Rücken, nichts über Kopf, Stütz erhöht */
if(typeof ALT!=='undefined')Object.assign(ALT,{
 'Scheibe über Kopf drücken':{n:'Wandengel',r:'ohne Gewicht, nichts über Kopf',h:'Rücken an die Wand, Arme von W nach Y schieben.',p:1},
 'Stütz mit Schulter-Tippen':{n:'Stütz am Stuhl',r:'erhöht, weniger Druck auf den Bauch',h:'Hände auf die Stuhlkante, Stuhl an die Wand. Körper eine Linie, Bauch sanft fest.',p:1},
 'Ausfallschritt, Fuß auf dem Stuhl':{n:'Ausfallschritt mit Halt',r:'beide Füße am Boden, stabiler',h:'Am Stuhl festhalten, kleiner Schritt. Hinteres Knie langsam Richtung Boden.',p:1},
 'Po-Heben mit Scheibe':{n:'Hüftbeugen im Stand',r:'im Stand statt Rückenlage',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.',p:1},
 'Po-Heben einbeinig':{n:'Hüftbeugen im Stand',r:'im Stand statt Rückenlage',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.',p:1},
 'Kniebeugen mit Scheibe':{n:'Kniebeugen bis zum Stuhl',r:'ohne Scheibe, mit Absetzen',h:'Nur bis zum Stuhl absetzen, Knie hinter den Zehen, langsam hoch.',p:1},
 'Hüftbeugen mit Scheibe':{n:'Hüftbeugen im Stand',r:'ohne Scheibe',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.'},
 'Rudern mit Scheibe':{n:'Schulterblätter zusammen',r:'aufrecht, ohne Gewicht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen, kurz halten.'},
 'Arme beugen mit Scheibe':{n:'Wand-Liegestütze',r:'ohne Gewicht',h:'Hände an die Wand, Brust zur Wand, Körper eine Linie.'},
 'Liegestütze, Füße auf dem Stuhl':{n:'Liegestütze',r:'Füße am Boden, leichter',h:'Körper eine Linie, Brust Richtung Boden.'},
 'Hüftbeugen einbeinig mit Scheibe':{n:'Hüftbeugen mit Scheibe',r:'beide Beine, stabiler',h:'Scheibe vor den Oberschenkeln. Po weit nach hinten, Rücken gerade.'},
 'Wadenheben an der Stufe':{n:'Wadenheben',r:'am Boden, sicherer Stand',h:'Am Stuhl festhalten. Langsam auf die Zehen, langsam ab.'}});
if(!MOVES['Kniebeugen bis zum Stuhl']&&MOVES['Stuhl-Kniebeugen'])MOVES['Kniebeugen bis zum Stuhl']=MOVES['Stuhl-Kniebeugen'];

/* ===================== AKTIVER TAG ===================== */
const SOP_WALK='Waldrunde',SOP_MET=4;/* gemütliches Gehen im Schnee, grob geschätzt */
if(typeof CMET!=='undefined'&&!CMET[SOP_WALK])CMET[SOP_WALK]=[3.3,4,5.3];
const sopSess=d=>S.sessions.filter(s=>iso(s.date)===d);
const sopOutMin=d=>Math.round(sopSess(d).reduce((a,s)=>a+(s.cardio||[]).reduce((b,c)=>b+(+c.min||0),0),0));
const sopStairs=d=>(S.nut.days[d]||{}).tr||0;
const sopTrained=d=>sopSess(d).some(s=>s.ex&&s.ex.length);
const sopShort=d=>((S.nut.days[d]||{}).ch||[]).some(x=>/^wo_/.test(x));
const SOP_OUT=20,SOP_ST=3,SOP_ST_PT=10;
/* Was hat den Tag aktiv gemacht (für Text) – leer = noch nichts */
function sopWhy(d){return sopTrained(d)?'Training':sopOutMin(d)>=SOP_OUT?'draußen':sopStairs(d)>=SOP_ST?'Treppe':sopShort(d)?'Kurz-Workout':''}
const sopActive=d=>!!sopWhy(d);
/* Bild-Teil eines Tages: selbst aktiv, Partner aktiv oder geschenkter Festtag (24.12., 31.12.) */
function sopPartner(){const p=(typeof partners!=='undefined'?partners:[]).find(x=>x.name);if(!p)return null;const m=parseInt(p.sp||'0',36)||0;return{name:p.name,has:i=>!!(m&(1<<i))}}
const sopMask=()=>SOP_DAYS.reduce((a,d,i)=>a|(d<=today()&&sopActive(d)?1<<i:0),0);
function sopPieces(){const td=today(),pa=sopPartner();return SOP_DAYS.map((d,i)=>{const me=d<=td&&sopActive(d),p=!!pa&&pa.has(i),gift=SOP_JOKER.includes(d)&&d<=td;return{d,i,me,pa:p,gift,on:me||p||gift,fut:d>td,today:d===td}})}

/* ===================== WALDRUNDE & TREPPE ===================== */
let sopUndo=null;/* {kind:'walk',id} | {kind:'stair'} – letzte Eingabe zurücknehmen statt nachfragen */
function sopWalk(min){const date=Date.now(),kg=wpKg(),d=today(),was=sopActive(d),p0=dayScore(d).pt;
 const s={id:'s_'+date,date,day:'cardio',start:date-min*60000,ex:[],cardio:[{type:SOP_WALK,min,kcal:Math.round(SOP_MET*kg*min/60),lvl:'m'}]};
 S.sessions.push(s);putSession(s);sopUndo={kind:'walk',id:s.id};render();sopAfterMove(d,was,p0,`${min} Minuten draußen`);
 if(min>=SOP_OUT)try{tell(`${S.prof.name||'Jemand'} war im Wald`,`${min} Minuten Waldrunde in Sopotnia. Die nächste zusammen?`)}catch(e){}}
function sopStair(){const d=today(),dd=ND(d),was=sopActive(d),p0=dayScore(d).pt;if((dd.tr||0)>=9)return;dd.tr=(dd.tr||0)+1;touch(d);sopUndo={kind:'stair'};render();sopAfterMove(d,was,p0,`Treppen-Runde ${dd.tr}`)}
function sopAfterMove(d,was,p0,sub){const now=sopActive(d),pts=dayScore(d).pt-p0;sopSay(now&&!was?`${sub}. Heute aktiv, Bildteil ${sopNo(d)} ist gemalt.`:`${sub} eingetragen.`);
 if(now&&!was)cheer({big:true,title:'Heute aktiv',sub:'Ein neues Stück Waldbild',pts});else if(pts>0)cheer({title:sub,sub:'eingetragen',pts})}
function sopUndoLast(){const d=today();if(!sopUndo)return;if(sopUndo.kind==='walk')dropSession(sopUndo.id);
 else{const dd=ND(d);dd.tr=Math.max(0,(dd.tr||0)-1);touch(d)}sopUndo=null;render();sopSay('Zurückgenommen.')}
/* Ansage für Screenreader (aria-live) */
const sopLive=(()=>{const e=document.createElement('div');e.id='sopLive';e.className='sr';e.setAttribute('role','status');e.setAttribute('aria-live','polite');document.body.appendChild(e);return e})();
function sopSay(t){sopLive.textContent='';setTimeout(()=>{sopLive.textContent=t},60)}

/* ===================== CHALLENGES FÜR DIE HÜTTE ===================== */
/* Ohne Sprünge, ohne Bauch- oder Rückenlage. pg = Variante im Schwanger-Modus, kn = knieschonend. sop:1 → nur an Sopotnia-Tagen im Topf. */
const SOP_CH=[
 {id:'sp_stuhl',k:'k',t:'20 Stuhl-Kniebeugen',s:'Hinsetzen, aufstehen. Langsam runter.',pt:5},
 {id:'sp_stufe',k:'k',t:'30 Stufen-Tritte',s:'Unterste Stufe: rauf, runter. Hand am Geländer.',pt:5,kn:{t:'30× Bein nach hinten',s:'Am Stuhl festhalten, Po anspannen, 15 je Seite.'}},
 {id:'sp_kante',k:'k',t:'10 Liegestütze an der Stuhlkante',s:'Stuhl an die Wand, Körper eine Linie.',pt:5,pg:{t:'10 Wand-Liegestütze',s:'Hände an die Wand, Brust zur Wand.'}},
 {id:'sp_waden',k:'k',t:'25× Wadenheben an der Stufe',s:'Hand am Geländer, ganz hoch, langsam tief.',pt:5},
 {id:'sp_trag',k:'k',t:'Scheibe 2 Minuten tragen',s:'Vor der Brust durchs Haus. Absetzen ist erlaubt.',pt:5,pg:{t:'15× Schulterblätter zusammen',s:'Ellbogen nach hinten, kurz halten.'}},
 {id:'sp_bein',k:'k',t:'30× Bein nach hinten',s:'Am Stuhl festhalten, Po anspannen, 15 je Seite.',pt:5},
 {id:'sp_stuetz',k:'k',t:'3 × 20 Sekunden Stütz am Stuhl',s:'Hände auf die Kante, Stuhl an die Wand.',pt:5},
 {id:'sp_holz',k:'k',t:'Holz holen oder Schnee schieben',s:'10 Minuten zählen. Aus den Beinen heben.',pt:10,pg:{t:'10 Minuten ums Haus gehen',s:'Feste Sohle. Bei Glätte drinnen bleiben.'}},
 {id:'sp_ruder',k:'k',t:'15× Rudern mit der Scheibe',s:'Vorgebeugt, Rücken gerade, zum Bauch ziehen.',pt:5,pg:{t:'15× Wandengel',s:'Rücken an die Wand, Arme von W nach Y.'}},
 {id:'sp_nach',k:'a',t:'10 Minuten raus nach dem Essen',s:'Einmal ums Haus reicht.',pt:5},
 {id:'sp_licht',k:'a',t:'Vor 12 Uhr ans Tageslicht',s:'10 Minuten draußen, auch bei Grau.',pt:5},
 {id:'sp_tee',k:'a',t:'Ein Becher Tee statt Süßgetränk',s:'Warm, ohne Zucker.',pt:5},
 {id:'sp_teller',k:'a',t:'Erst Fisch und Gemüse auf den Teller',s:'Dann der Rest. Die Reihenfolge reicht.',pt:5},
 {id:'sp_wasser',k:'a',t:'Zu jeder Mahlzeit ein Glas Wasser',s:'Steht eh auf dem Tisch.',pt:5},
 {id:'sp_dehn',k:'a',t:'5 Minuten dehnen im Warmen',s:'Brust, Hüfte, Beinrückseite.',pt:5},
 {id:'sp_tisch',k:'a',t:'Süßes nur am Tisch',s:'Nicht nebenbei aus der Schale.',pt:5},
 {id:'sp_handy',k:'a',t:'Eine Mahlzeit ohne Handy',s:'Liegt im anderen Zimmer.',pt:5},
 {id:'sp_schnee',k:'a',t:'Schneemann bauen',s:'Zählt als Bewegung. Wirklich.',pt:5},
 {id:'sp_zwei',k:'a',t:'Zu zweit 15 Minuten raus',s:'Ohne Ziel. Nur ihr zwei.',pt:10}].map(c=>({...c,sop:1}));
if(typeof CH!=='undefined')SOP_CH.forEach(c=>{if(!CH.some(x=>x.id===c.id))CH.push(c)});

/* ===================== FESTESSEN: SCHNELLWAHL ===================== */
/* Grobe Schätzwerte pro üblicher Portion: [id, Name, Portion, g, kcal, Eiweiß, KH, Fett] */
const SOP_FOOD=[['fest','Festessen, ganzer Teller','Vorspeise, Hauptgang, Nachtisch',700,1200,45,130,55],
 ['barszcz','Barszcz mit Uszka','1 Teller',250,180,5,28,5],['pierogi','Pierogi','6 Stück',240,400,12,58,13],['karp','Karpfen, paniert','1 Stück',150,350,27,12,21],
 ['hering','Hering in Öl','1 Portion',100,250,14,2,21],['bigos','Bigos','1 Teller',250,350,18,14,24],['golabki','Gołąbki','2 Stück',300,350,18,30,17],
 ['salat','Sałatka jarzynowa','1 Portion',150,250,4,14,20],['kutia','Kutia','1 Schälchen',100,300,7,42,11],['makowiec','Makowiec','1 Stück',80,300,6,38,13],
 ['sernik','Sernik','1 Stück',120,380,12,36,21],['piernik','Piernik','1 Stück',60,220,3,40,5],['suess','Plätzchen und Süßes','1 Handvoll',30,150,2,20,7],['kompot','Kompot','1 Glas',250,100,0,25,0]];
const SOP_SIZE=[['k','Klein',.6],['n','Normal',1],['g','Groß',1.5]];
let sopSheet=null;/* {kind:'welcome'|'info'|'food', size:'n', last:{id,name}} */
function sopFoodAdd(id){const f=SOP_FOOD.find(x=>x[0]===id);if(!f)return;const k=(SOP_SIZE.find(x=>x[0]===(sopSheet&&sopSheet.size))||SOP_SIZE[1])[2],d=today(),dd=ND(d);
 const it={id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:f[1]+(k===1?'':k<1?' (klein)':' (groß)'),g:Math.round(f[3]*k),meal:typeof mealNow==='function'?mealNow():'a',
  kcal:Math.round(f[4]*k),p:r1(f[5]*k),c:r1(f[6]*k),f:r1(f[7]*k),z:0,est:1};
 dd.items=dd.items||[];dd.items.push(it);touch(d);if(sopSheet)sopSheet.last={id:it.id,name:it.name};render();sopRender();sopSay(`${it.name} eingetragen.`)}
function sopFoodUndo(){if(!sopSheet||!sopSheet.last)return;const d=today(),dd=ND(d);dd.items=(dd.items||[]).filter(i=>i.id!==sopSheet.last.id);touch(d);sopSheet.last=null;render();sopRender();sopSay('Zurückgenommen.')}

/* ===================== WERTUNG (wird von game.js / nutrition.js aufgerufen) ===================== */
/* Kalorien: Rahmen ±20 % um den Erhaltungsbedarf statt Defizit-Zone; Festtage ohne Kalorien-Wertung, dafür pauschal +10 */
function sopBands(m){return [[-Math.round(m*.2),Math.round(m*.2),10,'Im Urlaubs-Rahmen'],[-Math.round(m*.3),Math.round(m*.3),5,'Fast im Rahmen']]}
/* Zusatzpunkte eines Sopotnia-Tages: [Punkte, Text][] */
function sopPoints(d){const o=[];if(!sopDayOn(d))return o;if(sopStairs(d)>=SOP_ST)o.push([SOP_ST_PT,'Treppe 3 Runden']);if(SOP_FEST.includes(d))o.push([10,'Festtag']);return o}

/* ===================== BILD: Haus im Wald, 13 Teile ===================== */
/* Jedes Teil ist eine Gruppe; Linien in Tinte/Tannengrün, wenige Akzente. Teil 3 (24.12.) = Stern, Teil 10 (31.12.) = Feuerwerk. */
const SOP_ART=[
 /* 1 Schneehügel und Weg */ '<path d="M0 150 C40 138 86 142 128 147 S226 156 320 140"/><path class="t" d="M150 180 C158 168 150 160 162 151"/><path class="t" d="M176 180 C182 168 174 161 184 152"/>',
 /* 2 Haus */ '<path d="M150 150 V112 H214 V150"/><path d="M142 114 L182 84 L222 114"/><path d="M172 150 V128 H186 V150"/><rect x="196" y="122" width="11" height="11"/>',
 /* 3 Stern (Heiligabend) */ '<path class="a" d="M182 34 l4.2 9.4 10.2 .9 -7.7 6.8 2.3 10 -9-5.3 -9 5.3 2.3-10 -7.7-6.8 10.2-.9z"/>',
 /* 4 große Tanne links */ '<path class="g" d="M70 58 L52 88 H62 L44 114 H56 L38 142 H102 L84 114 H96 L78 88 H88 Z"/><path class="g" d="M70 142 V154"/>',
 /* 5 Tannen rechts */ '<path class="g" d="M262 84 L248 108 H256 L242 132 H282 L268 108 H276 Z"/><path class="g" d="M262 132 V142"/><path class="g" d="M296 100 L286 118 H292 L282 136 H310 L300 118 H306 Z"/><path class="g" d="M296 136 V143"/>',
 /* 6 Berge */ '<path class="t" d="M0 118 L46 74 L74 98 L118 52 L160 96"/><path class="t" d="M204 92 L242 60 L286 96 L320 78"/><path class="t" d="M108 62 L118 52 L128 62"/>',
 /* 7 Rauch und Licht im Fenster */ '<path d="M204 100 V90 H212 V106"/><path class="t" d="M208 84 c-6-6 6-10 0-16 s6-10 0-16"/><rect class="af" x="196" y="122" width="11" height="11"/><path d="M201.5 122 V133 M196 127.5 H207"/>',
 /* 8 Zaun */ '<path d="M228 150 V136 M240 151 V137 M252 152 V138 M222 142 H258 M222 147 H258"/>',
 /* 9 Schneemann */ '<circle cx="118" cy="140" r="9"/><circle cx="118" cy="125" r="6.5"/><path d="M112 118 H124 M114 118 V111 H122 V118"/><path class="a" d="M118 126 l7 1.5"/><path d="M109 136 L99 130 M127 136 L137 130"/>',
 /* 10 Feuerwerk (Silvester) */ '<path class="a" d="M276 34 v-12 M276 34 v12 M276 34 h-12 M276 34 h12 M276 34 l-8.5-8.5 M276 34 l8.5 8.5 M276 34 l-8.5 8.5 M276 34 l8.5-8.5"/><path class="a" d="M236 22 v-7 M236 22 v7 M236 22 h-7 M236 22 h7"/>',
 /* 11 Mond und Sterne */ '<path d="M40 30 a15 15 0 1 0 14 22 a12 12 0 1 1 -14 -22z"/><path class="t" d="M84 22 v6 M81 25 h6 M128 28 v5 M125.5 30.5 h5 M22 70 v5 M19.5 72.5 h5"/>',
 /* 12 Ihr zwei */ '<g transform="translate(86 -9)"><circle cx="142" cy="158" r="4.2"/><path d="M142 162.5 V174 M142 166 L136 171 M142 166 L149 169 M142 174 L138 180 M142 174 L146 180"/><circle cx="156" cy="160" r="3.8"/><path d="M156 164 V174 M156 167 L149 169 M156 167 L162 171 M156 174 L152 180 M156 174 L160 180"/></g>',
 /* 13 Schneefall */ '<g class="s"><circle cx="24" cy="100" r="1.6"/><circle cx="96" cy="40" r="1.6"/><circle cx="150" cy="60" r="1.6"/><circle cx="200" cy="44" r="1.6"/><circle cx="238" cy="96" r="1.6"/><circle cx="300" cy="58" r="1.6"/><circle cx="170" cy="20" r="1.6"/><circle cx="60" cy="126" r="1.6"/><circle cx="312" cy="112" r="1.6"/><circle cx="134" cy="96" r="1.6"/></g>'];
/* Zeichen-Reihenfolge: Hintergrund (Berge, Mond) zuerst, Vordergrund zuletzt */
const SOP_Z_ORDER=[5,10,0,3,4,1,6,2,7,8,9,11,12];
const SOP_PART=['Schneehügel und Weg','Haus','Stern','große Tanne','Tannen am Hang','Berge','Rauch und Licht im Fenster','Zaun','Schneemann','Feuerwerk','Mond und Sterne','ihr zwei','Schneefall'];
/* all=true: fertiges Bild (Willkommen); sonst nach Stand */
function sopArt(all,cls=''){const P=all?SOP_DAYS.map((d,i)=>({i,on:true})):sopPieces(),n=P.filter(p=>p.on).length;
 return `<svg class="sopart ${cls}" viewBox="0 0 320 184" role="img" aria-label="${all?'Waldbild: Haus im verschneiten Wald':`Waldbild, ${n} von ${SOP_DAYS.length} Teilen gemalt`}">${SOP_Z_ORDER.map(i=>P[i]).map(p=>`<g class="${p.on?'on':'off'}">${SOP_ART[p.i]}</g>`).join('')}</svg>`}
const SOP_TREE='<svg class="soptree" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L7 10 H9.5 L5 16.5 H19 L14.5 10 H17 Z"/><path d="M12 16.5 V21"/></svg>';
const sopDm=d=>{const x=new Date(d+'T12:00');return x.getDate()+'.'+(x.getMonth()+1)+'.'};
/* Sammelkarte auf der Startseite: Bild + 13 Tage als Zeile (Stand immer auch als Text) */
function sopPicHtml(){const P=sopPieces(),n=P.filter(p=>p.on).length,pa=sopPartner(),me=S.prof.name||'Ich',td=P.find(p=>p.today);
 const txt=p=>p.fut?'kommt noch':p.gift?'Festtag, geschenkt':p.me&&p.pa?'ihr beide aktiv':p.me?`${me} aktiv`:p.pa?`${pa.name} aktiv`:p.today?'heute noch offen':'Ruhetag';
 return `<section class="soppic" aria-labelledby="sopPicH"><div class="soph"><h3 id="sopPicH">Euer Waldbild</h3><span><b>${n}</b> von ${SOP_DAYS.length} Teilen</span></div>
 ${sopArt(false)}
 <ol class="sopdays" aria-label="Die 13 Tage">${P.map(p=>`<li class="${p.on?'on':''}${p.today?' td':''}${p.fut?' fut':''}"><span class="sr">${sopDm(p.d)} ${SOP_PART[p.i]}: ${txt(p)}</span><b aria-hidden="true">${new Date(p.d+'T12:00').getDate()}</b><i aria-hidden="true">${p.fut?'':p.gift&&!p.me&&!p.pa?'★':p.me&&p.pa?'✓✓':p.on?'✓':p.today?'':'–'}</i></li>`).join('')}</ol>
 <p class="sopcap">${td&&td.on?`Heute gemalt: ${SOP_PART[td.i]}.`:td?`Heute zu holen: ${SOP_PART[td.i]}.`:''} ${pa?`✓ einer von euch, ✓✓ beide.`:'Ein aktiver Tag malt ein Teil.'} ★ Festtag, geschenkt.</p></section>`}

/* ===================== STARTSEITE ===================== */
function sopMarkHtml(){const no=sopNo(today());return `<button class="sopmark" data-sop="info" aria-haspopup="dialog">${SOP_TREE}<span>Sopotnia · Tag ${no} von ${SOP_DAYS.length}</span><em aria-hidden="true">›</em></button>`}
/* Karte „Heute bewegen“: drei Wege, einer reicht */
function sopTodayHtml(){const d=today(),why=sopWhy(d),nx=typeof homeNext==='function'?homeNext():'push',P=SOP_HOME[nx]||SOP_HOME.push,tr=sopTrained(d),out=sopOutMin(d),st=sopStairs(d),preg=typeof pregOn==='function'&&pregOn();
 const run=typeof wo!=='undefined'&&wo&&!wo.done,min=typeof homeMin==='function'?homeMin(nx):0,fest=SOP_FEST.includes(d);
 const ok=t=>`<em class="sopok">${t}</em>`;
 return `<section class="soptoday" aria-labelledby="sopTodayH"><div class="soph"><h3 id="sopTodayH">Heute bewegen</h3><span>${why?'geschafft':fest?'Festtag: alles kann, nichts muss':'eins davon reicht'}</span></div>
 <p class="sopstate${why?' ok':''}">${why?`Heute aktiv (${why}). Teil ${sopNo(d)} vom Waldbild ist gemalt.`:fest?`Teil ${sopNo(d)} vom Waldbild ist heute geschenkt.`:`Noch offen. Ein Weg reicht für Teil ${sopNo(d)} vom Waldbild.`}</p>
 <div class="sopway"><div class="sopwt"><b>${esc(P.n)}</b><span>Treppe, Stuhl, Scheibe · ${min} min · +30</span></div>
  ${tr?ok('erledigt ✓'):`<button class="primary" data-home="${nx}" aria-label="${esc(P.n)} starten, ${min} Minuten">Starten</button>`}</div>
 ${tr?'':typeof homeLenHtml==='function'?homeLenHtml(nx):''}
 <div class="sopway col"><div class="sopwt"><b>Waldrunde</b><span>${out?`${out} min heute${out>=SOP_OUT?' · +15 ✓':` · noch ${SOP_OUT-out} bis +15`}`:`ab ${SOP_OUT} Minuten · +15`} · ${esc(sopLight())}</span></div>
  <div class="sopmins" role="group" aria-label="Waldrunde eintragen">${[20,30,45,60].map(m=>`<button data-sop="walk" data-v="${m}" aria-label="${m} Minuten Waldrunde eintragen">${m}<small> min</small></button>`).join('')}</div></div>
 <div class="sopway"><div class="sopwt"><b>Treppe</b><span>${preg?'Gehtempo, Hand am Geländer':'1 Minute zügig rauf und runter'} · ${SOP_ST} Runden über den Tag · +${SOP_ST_PT}</span>
  <span class="sopdots" role="img" aria-label="${st} von ${SOP_ST} Treppen-Runden">${Array.from({length:Math.max(SOP_ST,st)},(_,i)=>`<i class="${i<st?'on':''}"></i>`).join('')}</span></div>
  <button class="soprnd" data-sop="stair" aria-label="Eine Treppen-Runde eintragen, bisher ${st}">+ Runde</button></div>
 ${sopUndo?`<button class="glink sopundo" data-sop="undo">Letzte Eingabe zurücknehmen</button>`:''}</section>`}
/* Zeile unter den Mahlzeiten: Festessen-Schnellwahl */
const sopFoodBtn=()=>`<button class="sopfood" data-sop="food" aria-haspopup="dialog"><b>Festessen eintragen</b><span>Schnellwahl mit Schätzwerten · ein Tipp</span><em aria-hidden="true">›</em></button>`;
/* Festtag: statt Kalorien-Tacho eine ruhige Zeile */
function sopFestHtml(t){return `<div class="sopfest"><b>Festtag.</b> Heute wird nicht gerechnet.<small>${t.kcal>0?`${fmt(Math.round(t.kcal))} kcal eingetragen. `:''}Eintragen geht trotzdem, es zählt nur nicht.</small></div>`}
/* Letzter Tag und danach: Rückblick */
function sopStats(){const ds=SOP_DAYS.filter(d=>d<=today());return{act:ds.filter(sopActive).length,tr:ds.reduce((a,d)=>a+(sopTrained(d)?1:0),0),out:ds.reduce((a,d)=>a+sopOutMin(d),0),st:ds.reduce((a,d)=>a+sopStairs(d),0),pt:ds.reduce((a,d)=>a+dayScore(d).pt,0),n:sopPieces().filter(p=>p.on).length}}
function sopRecapHtml(){const td=today(),last=td===SOP_Z&&sopOn(),after=td>SOP_Z&&td<=dayShift(SOP_Z,7)&&!(S.prof&&S.prof.sopr)&&!sopOffAt();if(!last&&!after)return '';const s=sopStats();if(after&&!s.n)return '';
 return `<section class="soprecap" aria-labelledby="sopRecH"><div class="soph"><h3 id="sopRecH">${last?'Letzter Tag in Sopotnia':'Das war Sopotnia'}</h3>${after?`<button class="glink" data-sop="recapok">Ausblenden</button>`:''}</div>
 ${sopArt(false)}<ul class="sopnum"><li><b>${s.act}</b><span>aktive Tage</span></li><li><b>${s.tr}</b><span>Hütten-Trainings</span></li><li><b>${fmt(s.out)}</b><span>Minuten draußen</span></li><li><b>${s.st}</b><span>Treppen-Runden</span></li></ul>
 <p class="sopcap">${s.n} von ${SOP_DAYS.length} Teilen gemalt · ${fmt(s.pt)} Punkte in den zwei Wochen. ${last?'Ab morgen läuft Duo wieder wie zu Hause: dein Ziel, dein Plan, alles noch da.':'Duo läuft wieder wie vorher: dein Ziel, dein Plan, alles noch da.'}</p></section>`}

/* ===================== DIALOGE: Willkommen, Info, Festessen ===================== */
const sopEl=(()=>{const d=document.createElement('div');d.id='sop';d.className='sopdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');document.body.appendChild(d);return d})();
let sopBack=null;
function sopOpen(kind){sopBack=document.activeElement;sopSheet={kind,size:'n',last:null};sopRender();const f=sopEl.querySelector('[data-focus]')||sopEl.querySelector('button');if(f)setTimeout(()=>f.focus(),40)}
function sopClose(){const k=sopSheet&&sopSheet.kind;sopSheet=null;sopRender();if(k==='welcome'&&!(S.prof&&S.prof.sopw))sopSet('sopw',1);const b=sopBack;sopBack=null;if(b&&document.contains(b))try{b.focus()}catch(e){}else{const m=document.querySelector('.sopmark');if(m)m.focus()}}
const SOP_IC={dumb:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',tree:'<path d="M12 3 L7 10 H9.5 L5 16.5 H19 L14.5 10 H17 Z"/><path d="M12 16.5 V21"/>',
 plate:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',pic:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/>'};
const sopIc=k=>`<svg class="sopic" viewBox="0 0 24 24" aria-hidden="true">${SOP_IC[k]}</svg>`;
function sopPregHtml(){return typeof pregOn==='function'&&pregOn()?`<p class="soppreg"><b>Schwanger-Modus bleibt an.</b> Treppe im Gehtempo mit Hand am Geländer, die Scheibe nie über Kopf, nichts flach auf dem Rücken. Bei Glätte drinnen bleiben. Bei Schwindel, Schmerz oder Blutung sofort aufhören. Mit Hebamme oder Ärztin absprechen.</p>`:''}
function sopWelcomeHtml(){return `<div class="sopw"><div class="sopwart">${sopArt(true,'sopfall')}</div>
 <div class="sopwb"><p class="sopdate">22.12. – 03.01.</p><h2 id="sopT" tabindex="-1">Willkommen in Sopotnia${S.prof&&S.prof.name?', '+esc(S.prof.name):''}</h2>
 <p class="soplead">Ich habe Duo für das Haus im Wald umgestellt. Eins am Tag reicht.</p>
 <ul class="sopl"><li>${sopIc('dumb')}<div><b>Training mit dem, was da ist</b><span>Treppe, Stuhl, 10-kg-Scheibe. ${sopRange()}.</span></div></li>
 <li>${sopIc('tree')}<div><b>Der Wald zählt</b><span>20 Minuten draußen sind ein aktiver Tag.</span></div></li>
 <li>${sopIc('plate')}<div><b>Feiertage ohne Rechnen</b><span>Festessen mit einem Tipp. An Festtagen zählt nichts.</span></div></li>
 <li>${sopIc('pic')}<div><b>Ein Bild für euch zwei</b><span>Jeder aktive Tag malt ein Stück.</span></div></li></ul>
 ${sopPregHtml()}
 <button class="primary" data-sop="go" data-focus>Los geht's</button>
 <button class="glink" data-sop="off">Lieber wie immer</button>
 <p class="sopfine">Nichts geht verloren. Ab dem 04.01. läuft alles wie vorher.</p></div></div>`}
function sopInfoHtml(){const on=sopOn(),left=sopLeft(),s=sopSun(today());
 return `<div class="sops"><div class="sopsh"><h2 id="sopT" tabindex="-1">Sopotnia-Modus</h2><button class="sopx" data-sop="close" aria-label="Schließen" data-focus>✕</button></div>
 <p class="soplead">${on?(left>0?`Noch ${left} ${left===1?'Tag':'Tage'}, bis zum 03.01.`:'Heute ist der letzte Tag.'):'Der Modus ist aus.'} Danach läuft Duo von selbst wieder wie zu Hause.</p>
 <h3>Das ist anders</h3><ul class="sopul"><li>Training: drei Hütten-Trainings mit Treppe, Stuhl und 10-kg-Scheibe. Zählt wie Studio (+30).</li>
 <li>Aktiver Tag: Training, ${SOP_OUT} Minuten draußen, ${SOP_ST} Treppen-Runden oder ein Kurz-Workout. Eins reicht.</li>
 <li>Essen: Rahmen statt Defizit. Am 24., 25., 26. und 31.12. wird nicht gerechnet (+10 gibt es trotzdem).</li>
 <li>Challenges: ohne Geräte, ohne Sprünge, passend zur Hütte.</li><li>Ruhetage kosten nichts. 24.12. und 31.12. sind im Waldbild geschenkt.</li></ul>
 <h3>Draußen</h3><ul class="sopul"><li>Heute hell von ${sopHm(s.up)} bis ${sopHm(s.down)} Uhr. Im Tal wird es früher dunkel.</li><li>Feste Sohle, Mütze, Handschuhe. Handy geladen mitnehmen.</li>
 <li>Zu zweit gehen oder sagen, wohin. Umkehrzeit ausmachen.</li><li>Bei Glatteis: kurze Runde ums Haus oder Treppe.</li></ul>
 ${sopPregHtml()}
 <div class="sopact">${on?`<button class="ghostb" data-sop="off">Modus beenden</button>`:sopIn(today())?`<button class="primary" data-sop="on">Modus wieder einschalten</button>`:''}<button class="primary" data-sop="close">Schließen</button></div></div>`}
function sopFoodHtml(){const sz=sopSheet.size,k=(SOP_SIZE.find(x=>x[0]===sz)||SOP_SIZE[1])[2],preg=typeof pregOn==='function'&&pregOn(),fest=sopFest(today());
 return `<div class="sops"><div class="sopsh"><h2 id="sopT" tabindex="-1">Festessen eintragen</h2><button class="sopx" data-sop="close" aria-label="Schließen">✕</button></div>
 <p class="soplead">Antippen trägt ein. Die Werte sind grobe Schätzungen${fest?' – heute ist Festtag, es wird nichts gewertet':''}.</p>
 <div class="sopsize" role="group" aria-label="Portion">${SOP_SIZE.map(([v,l])=>`<button data-sop="size" data-v="${v}" aria-pressed="${sz===v}"${v==='n'?' data-focus':''}>${l}</button>`).join('')}</div>
 ${sopSheet.last?`<p class="soplast" role="status"><span>${esc(sopSheet.last.name)} eingetragen.</span><button class="glink" data-sop="foodundo">Zurücknehmen</button></p>`:''}
 <ul class="sopfl">${SOP_FOOD.map(f=>`<li><button data-sop="eat" data-v="${f[0]}" aria-label="${esc(f[1])}, ${esc(f[2])}, etwa ${Math.round(f[4]*k)} Kilokalorien, ${Math.round(f[5]*k)} Gramm Eiweiß, eintragen"><span><b>${esc(f[1])}</b><small>${esc(f[2])}${k===1?'':k<1?', kleiner':', größer'}</small></span><em>≈ ${fmt(Math.round(f[4]*k))} kcal<small>${Math.round(f[5]*k)} g Eiweiß</small></em></button></li>`).join('')}</ul>
 ${preg?`<p class="soppreg"><b>Im Schwanger-Modus:</b> Fisch und Pilze durchgegart. Bei rohem Hering, Räucherfisch und Nachtisch mit rohem Ei lieber nachfragen. Mohn-Gerichte in kleinen Portionen, Kutia gibt es manchmal mit Alkohol. Im Zweifel: Hebamme oder Ärztin.</p>`:''}
 <div class="sopact"><button class="primary" data-sop="close">Fertig</button></div></div>`}
function sopRender(){if(!sopSheet){sopEl.className='sopdlg';sopEl.innerHTML='';document.documentElement.classList.remove('sopopen');return}
 const k=sopSheet.kind,sc=sopEl.firstElementChild?sopEl.firstElementChild.scrollTop:0;sopEl.className='sopdlg on '+k;sopEl.setAttribute('aria-labelledby','sopT');document.documentElement.classList.add('sopopen');
 sopEl.innerHTML=k==='welcome'?sopWelcomeHtml():k==='food'?sopFoodHtml():sopInfoHtml();if(sopEl.firstElementChild)sopEl.firstElementChild.scrollTop=sc}
/* Fokus bleibt im Dialog; Escape schließt */
document.addEventListener('keydown',ev=>{if(!sopSheet)return;if(ev.key==='Escape'){ev.preventDefault();sopClose();return}if(ev.key!=='Tab')return;
 const f=[...sopEl.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')].filter(e=>!e.disabled);if(!f.length)return;const a=f[0],z=f[f.length-1];
 if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}else if(!sopEl.contains(document.activeElement)){ev.preventDefault();a.focus()}});
document.addEventListener('click',ev=>{if(ev.target===sopEl&&sopSheet&&sopSheet.kind!=='welcome'){sopClose();return}const b=ev.target.closest('[data-sop]');if(!b)return;const a=b.dataset.sop;
 if(a==='info'||a==='food')sopOpen(a);
 else if(a==='close'||a==='go')sopClose();
 else if(a==='off'){sopSet('sopoff',today());if(!S.prof.sopw)S.prof.sopw=1;sopSheet=null;sopRender();if(typeof homeNext==='function')day=lastDay()?DAYS[lastDay()].nx:'push';render();toast('Sopotnia-Modus ist aus','Wieder einschalten: Mehr → Sopotnia-Modus');sopSay('Sopotnia-Modus ist aus. Wieder einschalten unter Mehr.')}
 else if(a==='on'){sopSet('sopoff',undefined);sopSheet=null;sopRender();render();toast('Sopotnia-Modus ist an','Bis zum 03.01.');sopSay('Sopotnia-Modus ist an.')}
 else if(a==='walk')sopWalk(+b.dataset.v);
 else if(a==='stair')sopStair();
 else if(a==='undo')sopUndoLast();
 else if(a==='size'){sopSheet.size=b.dataset.v;sopRender();const n=sopEl.querySelector(`[data-sop=size][data-v="${b.dataset.v}"]`);if(n)n.focus()}
 else if(a==='eat'){const v=b.dataset.v;sopFoodAdd(v);const n=sopEl.querySelector(`[data-sop=eat][data-v="${v}"]`);if(n)n.focus()}
 else if(a==='foodundo'){sopFoodUndo();const n=sopEl.querySelector('[data-sop=size][aria-pressed=true]');if(n)n.focus()}
 else if(a==='recapok'){sopSet('sopr',1);render()}});
/* Einstellungen (Mehr): Schalter, sichtbar ab jetzt bis kurz nach der Reise */
function sopSettingsHtml(){const td=today();if(td>dayShift(SOP_Z,7))return '';const on=sopDayOn(td),before=td<SOP_A;
 return `<section class="meal sopset" style="margin-top:24px"><header><h3>Sopotnia-Modus</h3><span>${before?'startet am 22.12.':on?'an bis 03.01.':sopIn(td)?'aus':'vorbei'}</span></header>
 <p class="tip" style="padding:0 0 10px">22.12. bis 03.01.: Hütten-Training mit Treppe, Stuhl und 10-kg-Scheibe, Waldrunden, Festessen-Schnellwahl, Waldbild. Danach läuft alles wie vorher.</p>
 <div class="actions">${sopOffAt()?`<button data-sop="on">${before?'Doch mitmachen':'Wieder einschalten'}</button>`:`<button data-sop="off">${before?'Nicht mitmachen':'Modus beenden'}</button>`}${on?`<button data-sop="info">Was ist anders?</button>`:''}</div></section>`}
/* Willkommen: einmal, beim ersten Öffnen im Zeitraum (nicht während Einrichtung, Training oder offenem Eingabefenster) */
function sopMaybeWelcome(){if(sopSheet||!sopOn()||(S.prof&&S.prof.sopw))return;if(typeof profOK==='function'&&!profOK())return;if(typeof obOpen!=='undefined'&&obOpen)return;
 if(document.querySelector('.wo.on,.gym.on')||(typeof sheet!=='undefined'&&sheet))return;view='home';sopOpen('welcome')}
{const _r=render;render=function(){_r();if(sopSheet&&sopSheet.kind!=='welcome'&&!sopOn()&&sopSheet.kind!=='info'){sopSheet=null;sopRender()}sopMaybeWelcome()}}
