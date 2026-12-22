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
/* Geräte-Schalter für die automatischen Tests: sie laufen mit echtem Datum und sollen den Modus nicht sehen */
const sopDev=(()=>{try{return localStorage.getItem('sc.nosop')==='1'}catch(e){return false}})();
const sopDayOn=d=>!sopDev&&sopIn(d)&&!(sopOffAt()&&d>=sopOffAt());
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
/* Fortgeschritten (Stufe im Profil): schwerer über einbeinig, Tempo und Hebel – nicht über mehr Gewicht. 50 s Übung, 25 s Pause. */
const SOP_HARD={'Kniebeugen mit Scheibe':['Kniebeuge einbeinig zum Stuhl','Auf einem Bein 4 Sekunden absetzen, Scheibe vor der Brust. Hoch mit so wenig Hilfe wie möglich.'],
 'Rudern mit Scheibe':['Rudern einarmig mit Scheibe','Freie Hand auf den Stuhl. Scheibe am Rand greifen, zur Hüfte ziehen, 5 Sekunden ablassen.'],
 'Liegestütze':['Liegestütze, Füße auf dem Stuhl','Füße auf den Stuhl, Stuhl an die Wand. 3 Sekunden runter, Brust knapp über den Boden.'],
 'Hüftbeugen mit Scheibe':['Hüftbeugen einbeinig mit Scheibe','Ein Bein nach hinten lang, Rücken gerade, 3 Sekunden runter. Freie Hand an Stuhl oder Wand.'],
 'Scheibe über Kopf drücken':['Liegestütze mit Po hoch, Füße auf dem Stuhl','Füße auf den Stuhl, Stuhl an die Wand. Po hoch wie ein umgedrehtes V. Kopf Richtung Boden, hochdrücken.'],
 'Ausfallschritt, Fuß auf dem Stuhl':['Ausfallschritt, Fuß auf dem Stuhl','Stuhl an die Wand, Scheibe vor die Brust. 3 Sekunden runter, unten kurz halten.'],
 'Stütz mit Schulter-Tippen':['Unterarmstütz','Füße auf den Stuhl, Stuhl an die Wand. Körper eine Linie, bis zum Ende halten.'],
 'Stuhl-Stütz':['Stuhl-Stütz','Stuhl an die Wand, Beine gestreckt. 3 Sekunden runter, bis die Oberarme waagerecht sind.'],
 'Po-Heben mit Scheibe':['Po-Heben einbeinig','Rückenlage, Scheibe auf die Hüfte, ein Bein in die Luft. Oben 1 Sekunde halten.'],
 'Arme beugen mit Scheibe':['Arme beugen mit Scheibe','Zügig hoch, 5 Sekunden ablassen. Ellbogen bleiben am Körper.'],
 'Auf die Stufe steigen':['Auf den Stuhl steigen','Stuhl an die Wand, Scheibe vor die Brust. Ganz aufrichten, 3 Sekunden runter.'],
 'Wadenheben an der Stufe':['Wadenheben einbeinig an der Stufe','Ein Fußballen auf der Kante, Hand am Geländer. Ganz hoch, 3 Sekunden tief.'],
 'Vierfüßler-Strecken':['Kniebeugen mit Scheibe','Scheibe vor die Brust. 4 Sekunden runter, unten 1 Sekunde halten, zügig hoch.'],
 'Y-Heben vorgebeugt':['Stütz mit Schulter-Tippen','Füße auf den Stuhl, Stuhl an die Wand. Hand zur anderen Schulter, Hüfte bleibt ruhig.']};
const SOP_HARD_T=[50,25];
/* Knieschonend: keine tiefe Kniebeuge, kein Ausfallschritt, keine Stufe */
const SOP_KNEE={'Kniebeugen mit Scheibe':['Kniebeugen bis zum Stuhl','Nur bis zum Stuhl absetzen, Knie zeigen Richtung Zehen.','Höherer Stuhl oder Kissen.'],
 'Ausfallschritt, Fuß auf dem Stuhl':['Po-Heben mit Scheibe','Rückenlage, Scheibe auf die Hüfte, Hüfte hoch.','Ohne Scheibe.'],
 'Auf die Stufe steigen':['Hüftbeugen mit Scheibe','Scheibe vor den Oberschenkeln. Po weit nach hinten, Rücken gerade.','Ohne Scheibe.']};
/* Schwanger-Modus: was bleibt, bekommt eine vorsichtigere Fassung – die Scheibe ist nie Pflicht */
const SOP_PREG={'Rudern mit Scheibe':['Rudern vorgebeugt','Leicht vorbeugen, Rücken gerade. Ellbogen nach hinten ziehen. Ohne Gewicht oder mit zwei Wasserflaschen.'],
 'Hüftbeugen mit Scheibe':['Hüftbeugen im Stand','Hände an den Kopf, Po nach hinten, Rücken gerade. Nur so tief, wie es angenehm ist, langsam aufrichten.'],
 'Arme beugen mit Scheibe':['Arme beugen','Mit Wasserflaschen oder ohne Gewicht. Ellbogen am Körper, weiteratmen.'],
 'Stuhl-Stütz':['Wand-Liegestütze','Hände eng an die Wand, Ellbogen am Körper. Brust zur Wand.'],
 'Auf die Stufe steigen':['Auf die Stufe steigen','Unterste Stufe, Hand fest am Geländer. Langsam hoch, langsam runter.'],
 'Wadenheben an der Stufe':['Wadenheben an der Stufe','Hand fest am Geländer. Ganz hoch, langsam tief.']};
const SOP_LR=['Ausfallschritt, Fuß auf dem Stuhl','Auf die Stufe steigen','Seitstütz','Hüftbeugen einbeinig mit Scheibe','Po-Heben einbeinig','Kniebeuge einbeinig zum Stuhl','Rudern einarmig mit Scheibe','Auf den Stuhl steigen','Wadenheben einbeinig an der Stufe'];
SOP_LR.forEach(n=>HOME_LR.add(n));
function sopCirc(d){if(d==='po'&&typeof sopPoList==='function')return sopPoList();const kn=typeof kneeOn==='function'&&kneeOn(),preg=typeof pregOn==='function'&&pregOn(),hard=typeof woLv==='function'&&woLv()==='f'&&!preg;
 return SOP_HOME[d].circ.map(c=>{let x=c;if(kn&&SOP_KNEE[x[0]])x=SOP_KNEE[x[0]];if(hard&&SOP_HARD[x[0]])x=[SOP_HARD[x[0]][0],SOP_HARD[x[0]][1],x[2]];
  /* Schwanger-Modus: die schonende Übung steht schon in der Liste, nicht erst im Timer */
  if(preg&&typeof ALT!=='undefined'&&ALT[x[0]]&&ALT[x[0]].p)x=[ALT[x[0]].n,ALT[x[0]].h,x[2]&&!/Scheibe|Knie auf/.test(x[2])?x[2]:'Kleinere Bewegung, langsamer.'];
  else if(preg&&SOP_PREG[x[0]])x=[SOP_PREG[x[0]][0],SOP_PREG[x[0]][1],'Kleinere Bewegung, langsamer.'];return x})}
/* Übungs- und Pausenzeit: Schwanger-Modus bleibt bei 40/20 (wird nicht länger), Fortgeschritten 50/25 */
function sopWR(d){const preg=typeof pregOn==='function'&&pregOn(),w2=sopW2();return preg?HOME_LV[0]:typeof woLv==='function'&&woLv()==='f'?(w2?[55,20]:SOP_HARD_T):HOME_LV[Math.min(HOME_LV.length-1,homeLv(d)+(w2?1:0))]}
/* Dauer von „Kurz“ bis „Lang“ (hängt von Stufe und Schwanger-Modus ab) */
function sopRange(){const o=S.prof.hlen,m=[];for(const k of ['k','l']){S.prof.hlen=k;m.push(...['push','pull','legs'].map(homeMin))}S.prof.hlen=o;return `${Math.min(...m)} bis ${Math.max(...m)} Minuten`}
/* Was bereitlegen: aus den Texten der Übungen */
function sopNeed(st){const t=st.map(x=>x[0]+' '+(x[2]||'')).join(' '),n=['Decke oder Teppich'];
 [[/Scheibe/,'10-kg-Scheibe'],[/Stuhl/,'fester Stuhl (an die Wand stellen)'],[/Stufe|Geländer|Treppenpfosten/,'Treppe'],[/Wand/,'freie Wand']].forEach(([r,l])=>{if(r.test(t)&&!n.includes(l))n.push(l)});return n.join(', ')}
/* Strichmännchen: neue Namen auf vorhandene Figuren legen, Scheibe als Gewicht in den Händen */
{const M=MOVES,plate=(k,o)=>M[k]?{...M[k],...o}:null,A={
 'Kniebeugen mit Scheibe':plate('Rucksack-Kniebeugen',{load:['hand'],lr:9}),'Rudern mit Scheibe':plate('gym:rudern',{}),'Hüftbeugen mit Scheibe':plate('Hüftbeugen im Stand',{}),
 'Hüftbeugen einbeinig mit Scheibe':plate('Hüftbeugen im Stand',{}),'Scheibe über Kopf drücken':plate('gym:schulter',{}),'Stütz mit Schulter-Tippen':plate('Liegestütze',{hold:1}),
 'Stütz am Stuhl':plate('Stütz am Sofa',{}),'Ausfallschritt, Fuß auf dem Stuhl':plate('Bulgarische Split-Squats',{}),'Po-Heben mit Scheibe':plate('Glute Bridges',{load:['hip'],lr:9}),
 'Po-Heben einbeinig':plate('Glute Bridges',{}),'Arme beugen mit Scheibe':plate('gym:curl',{}),'Wadenheben an der Stufe':plate('Wadenheben',{})||plate('gym:waden',{}),
 'Liegestütze, Füße auf dem Stuhl':plate('Liegestütze',{}),'Kniebeuge einbeinig zum Stuhl':plate('Stuhl-Kniebeugen',{})||plate('Kniebeugen',{}),'Rudern einarmig mit Scheibe':plate('Rudern einarmig',{})||plate('gym:rudern',{}),
 'Liegestütze mit Po hoch, Füße auf dem Stuhl':plate('Pike-Liegestütze',{}),'Auf den Stuhl steigen':plate('Step-ups',{}),'Wadenheben einbeinig an der Stufe':plate('Wadenheben',{})||plate('gym:waden',{}),
 'Rudern vorgebeugt':plate('Y-Heben vorgebeugt',{})||plate('Schulterblätter zusammen',{}),'Arme beugen':M['gym:curl']?(()=>{const b={...M['gym:curl']};delete b.load;return b})():null,'Liegestütze an der Stuhlkante':plate('Stütz am Sofa',{}),'Trizepsstrecken mit Scheibe':plate('gym:schulter',{}),'Scheibe drücken im Sitzen':plate('gym:schulter',{})};
 for(const [n,m] of Object.entries(A))if(m&&!M[n])M[n]=m}
/* Alternativen (Knopf „Alternative“; p:1 = im Schwanger-Modus automatisch): nichts flach auf dem Rücken, nichts über Kopf, Stütz erhöht */
if(typeof ALT!=='undefined')Object.assign(ALT,{
 'Scheibe über Kopf drücken':{n:'Wandengel',r:'ohne Gewicht, nichts über Kopf',h:'Rücken an die Wand, Arme von W nach Y schieben.',p:1},
 'Stütz mit Schulter-Tippen':{n:'Stütz am Stuhl',r:'erhöht, weniger Druck auf den Bauch',h:'Hände auf die Stuhlkante, Stuhl an die Wand. Körper eine Linie. Wölbt sich der Bauch spitz vor: an die Wand wechseln.',p:1},
 'Ausfallschritt, Fuß auf dem Stuhl':{n:'Ausfallschritt mit Halt',r:'beide Füße am Boden, stabiler',h:'Am Stuhl festhalten, kleiner Schritt. Hinteres Knie langsam Richtung Boden.',p:1},
 'Po-Heben mit Scheibe':{n:'Hüftbeugen im Stand',r:'im Stand statt Rückenlage',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.',p:1},
 'Po-Heben einbeinig':{n:'Hüftbeugen im Stand',r:'im Stand statt Rückenlage',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.',p:1},
 'Kniebeugen mit Scheibe':{n:'Kniebeugen bis zum Stuhl',r:'ohne Scheibe, mit Absetzen',h:'Nur bis zum Stuhl absetzen, Knie zeigen Richtung Zehen, langsam hoch.',p:1},
 'Hüftbeugen mit Scheibe':{n:'Hüftbeugen im Stand',r:'ohne Scheibe',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.'},
 'Rudern mit Scheibe':{n:'Schulterblätter zusammen',r:'aufrecht, ohne Gewicht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen, kurz halten.'},
 'Arme beugen mit Scheibe':{n:'Wand-Liegestütze',r:'ohne Gewicht',h:'Hände an die Wand, Brust zur Wand, Körper eine Linie.'},
 'Liegestütze, Füße auf dem Stuhl':{n:'Liegestütze',r:'Füße am Boden, leichter',h:'Körper eine Linie, Brust Richtung Boden.'},
 'Hüftbeugen einbeinig mit Scheibe':{n:'Hüftbeugen mit Scheibe',r:'beide Beine, stabiler',h:'Scheibe vor den Oberschenkeln. Po weit nach hinten, Rücken gerade.'},
 'Wadenheben an der Stufe':{n:'Wadenheben',r:'am Boden, sicherer Stand',h:'Am Stuhl festhalten. Langsam auf die Zehen, langsam ab.'},
 'Kniebeuge einbeinig zum Stuhl':{n:'Kniebeugen mit Scheibe',r:'beide Beine',h:'Scheibe vor die Brust. 4 Sekunden runter, zügig hoch.'},
 'Rudern einarmig mit Scheibe':{n:'Rudern mit Scheibe',r:'beide Hände, leichter zu greifen',h:'Vorgebeugt, Rücken gerade. Scheibe zum Bauch ziehen, 3 Sekunden ablassen.'},
 'Liegestütze mit Po hoch, Füße auf dem Stuhl':{n:'Scheibe über Kopf drücken',r:'im Stand',h:'Bauch fest. Scheibe von der Brust nach oben drücken, 3 Sekunden ablassen.'},
 'Auf den Stuhl steigen':{n:'Auf die Stufe steigen',r:'niedriger, sicherer',h:'Unterste Stufe, Scheibe vor die Brust. Ganz aufrichten, 3 Sekunden runter.'},
 'Wadenheben einbeinig an der Stufe':{n:'Wadenheben an der Stufe',r:'beide Beine',h:'Fußballen auf die Kante, Hand am Geländer.'},
 'Rudern vorgebeugt':{n:'Schulterblätter zusammen',r:'aufrecht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen, kurz halten.'}});
if(!MOVES['Kniebeugen bis zum Stuhl']&&MOVES['Stuhl-Kniebeugen'])MOVES['Kniebeugen bis zum Stuhl']=MOVES['Stuhl-Kniebeugen'];

/* ===================== AKTIVER TAG ===================== */
const SOP_WALK='Waldrunde',SOP_MET=4;/* gemütliches Gehen im Schnee, grob geschätzt */
if(typeof CMET!=='undefined'&&!CMET[SOP_WALK])CMET[SOP_WALK]=[3.3,4,5.3];
const sopSess=d=>S.sessions.filter(s=>iso(s.date)===d);
const sopOutMin=d=>Math.round(sopSess(d).reduce((a,s)=>a+(s.cardio||[]).reduce((b,c)=>b+(+c.min||0),0),0));
const sopStairs=d=>(S.nut.days[d]||{}).tr||0;
const sopTrained=d=>sopSess(d).some(s=>s.ex&&s.ex.length);
const sopShort=d=>((S.nut.days[d]||{}).ch||[]).some(x=>/^wo_/.test(x));
const SOP_ST_PT=10,SOP_W2='2026-12-29';/* ab hier Woche 2: das Training zieht an */
/* Tagesziele: im Schwanger-Modus sanft (20 min, 3 Runden), sonst fordernder (30 min, 5 Runden) */
const sopOutG=()=>typeof pregOn==='function'&&pregOn()?20:30,sopStG=()=>typeof pregOn==='function'&&pregOn()?3:5;
const sopW2=d=>(d||today())>=SOP_W2;
const sopPreg=()=>typeof pregOn==='function'&&pregOn();
const sopHard=()=>!sopPreg()&&typeof woLv==='function'&&woLv()==='f';
/* Eine Fassung der Abbruchzeichen – am Trainingsplan und am Workout-Start */
const SOP_STOP_K='Blutung, Fruchtwasser, Wehen, Schwindel, Atemnot, Brustschmerz: sofort aufhören. Notruf 112. Alle Zeichen stehen beim Training.';
const SOP_STOP='Sofort aufhören und Hebamme oder Ärztin anrufen bei: Blutung, Flüssigkeitsabgang, hartem Bauch oder Wehen, Schwindel, Atemnot, Brustschmerz, Wadenschmerz, starkem Kopfschmerz – oder wenn du dein Kind deutlich weniger spürst. Bei Brustschmerz, Atemnot oder starker Blutung: Notruf 112. Sonst gilt: nicht nüchtern trainieren, trinken, nicht überhitzen, in ganzen Sätzen sprechen können.';
/* Was hat den Tag aktiv gemacht (für Text) – leer = noch nichts */
const sopStepsOk=d=>stepGoal()>0&&daySteps(d)>=stepGoal();
function sopWhy(d){return sopTrained(d)?'Training':sopOutMin(d)>=sopOutG()?'draußen':sopStairs(d)>=sopStG()?'Treppe':sopShort(d)?'Kurz-Workout':sopStepsOk(d)?'Schritte':''}
const sopActive=d=>!!sopWhy(d);
/* Wie viele der vier Wege heute geschafft sind (Schritte, Training, draußen, Treppe). Tagesziel: drei von vier (Schwanger-Modus: zwei), gibt +10. */
const sopCount=d=>(sopStepsOk(d)?1:0)+(sopTrained(d)||sopShort(d)?1:0)+(sopOutMin(d)>=sopOutG()?1:0)+(sopStairs(d)>=sopStG()?1:0);
const sopGoalN=()=>typeof pregOn==='function'&&pregOn()?2:3,sopGoalTxt=()=>`${['','eins','zwei','drei'][sopGoalN()]} von vier`,sopStrong=d=>sopCount(d)>=sopGoalN();
/* Bild-Teil eines Tages: selbst aktiv, Partner aktiv oder geschenkter Festtag (24.12., 31.12.) */
function sopPartner(){const p=(typeof partners!=='undefined'?partners:[]).find(x=>x.name);if(!p)return null;const m=parseInt(p.sp||'0',36)||0;return{name:p.name,has:i=>!!(m&(1<<i)),n:SOP_DAYS.filter((d,i)=>m&(1<<i)).length}}
const sopStrongN=()=>SOP_DAYS.filter(d=>d<=today()&&sopStrong(d)).length;
const sopMask=()=>SOP_DAYS.reduce((a,d,i)=>a|(d<=today()&&sopActive(d)?1<<i:0),0);
function sopPieces(){const td=today(),pa=sopPartner();return SOP_DAYS.map((d,i)=>{const me=d<=td&&sopActive(d),p=!!pa&&pa.has(i),gift=SOP_JOKER.includes(d)&&d<=td;return{d,i,me,pa:p,gift,on:me||p||gift,fut:d>td,today:d===td,st:d<=td&&sopStrong(d)}})}

/* ===================== WALDRUNDE & TREPPE ===================== */
let sopUndo=null;/* {kind:'walk',id} | {kind:'stair'} – letzte Eingabe zurücknehmen statt nachfragen */
/* Nach dem Neuzeichnen den Fokus zurück auf denselben Knopf (sonst landet er bei Tastatur/VoiceOver am Seitenanfang) */
function sopFocus(sel){const e=document.querySelector(sel);if(!e)return;if(!/^(BUTTON|A|INPUT|SUMMARY)$/.test(e.tagName)&&!e.hasAttribute('tabindex'))e.setAttribute('tabindex','-1');try{e.focus({preventScroll:true})}catch(x){}}
function sopWalk(min){const date=Date.now(),kg=wpKg(),d=today(),was=sopActive(d),p0=dayScore(d).pt;
 const s={id:'s_'+date,date,day:'cardio',start:date-min*60000,ex:[],cardio:[{type:SOP_WALK,min,kcal:Math.round(SOP_MET*kg*min/60),lvl:'m'}]};
 S.sessions.push(s);putSession(s);sopUndo={kind:'walk',id:s.id};render();sopFocus(`[data-sop=walk][data-v="${min}"]`);sopAfterMove(d,was,p0,`${min} Minuten draußen`);
 if(min>=sopOutG())try{tell(`${S.prof.name||'Jemand'} war im Wald`,`${min} Minuten Waldrunde in Sopotnia. Die nächste zusammen?`)}catch(e){}}
function sopStair(){const d=today(),dd=ND(d),was=sopActive(d),p0=dayScore(d).pt;if((dd.tr||0)>=9)return;dd.tr=(dd.tr||0)+1;touch(d);sopUndo={kind:'stair'};render();sopFocus('[data-sop=stair]');sopAfterMove(d,was,p0,`Treppen-Runde ${dd.tr}`)}
/* Eine Rückmeldung reicht: großer Moment (cheer sagt es an) oder leise Ansage */
function sopAfterMove(d,was,p0,sub){const now=sopActive(d),pts=dayScore(d).pt-p0;
 if(sopCount(d)===sopGoalN()&&pts>=10){cheer({big:true,title:'Tagesziel geschafft',sub:`${sub} · ${sopGoalTxt()}`,pts});return}
 if(now&&!was)cheer({big:true,title:'Heute aktiv',sub:`${sub} · ${SOP_PART[sopNo(d)-1]} ist gemalt`,pts});else if(pts>0)cheer({title:sub,sub:'eingetragen',pts});else sopSay(`${sub} eingetragen.`)}
function sopUndoLast(){const d=today();if(!sopUndo)return;if(sopUndo.kind==='walk')dropSession(sopUndo.id);
 else{const dd=ND(d);dd.tr=Math.max(0,(dd.tr||0)-1);touch(d)}sopUndo=null;render();sopFocus('#sopTodayH');sopSay('Zurückgenommen.')}
/* Ansage für Screenreader (aria-live): auf der Seite und – weil aria-modal alles andere ausblendet – eine eigene im Dialog */
const sopLive=(()=>{const e=document.createElement('div');e.id='sopLive';e.className='sr';e.setAttribute('role','status');e.setAttribute('aria-live','polite');document.body.appendChild(e);return e})();
function sopSay(t){const e=(sopSheet&&document.getElementById('sopDlgLive'))||sopLive;e.textContent='';setTimeout(()=>{e.textContent=t},60)}

/* ===================== CHALLENGES FÜR DIE HÜTTE ===================== */
/* Ohne Sprünge, ohne Bauch- oder Rückenlage. pg = Variante im Schwanger-Modus, kn = knieschonend, hd = Fortgeschritten.
   sop:1 → nur an Sopotnia-Tagen im Topf. */
const SOP_CH=[
 {id:'sp_stuhl',k:'k',t:'20 Stuhl-Kniebeugen',s:'Hinsetzen, aufstehen. Langsam runter.',pt:5,hd:{t:'20 Kniebeugen einbeinig zum Stuhl',s:'10 je Seite. Langsam absetzen, mit wenig Hilfe hoch.'}},
 {id:'sp_stufe',k:'k',t:'30 Stufen-Tritte',s:'Unterste Stufe: rauf, runter. Hand am Geländer.',pt:5,kn:{t:'30× Bein nach hinten',s:'Am Stuhl festhalten, Po anspannen, 15 je Seite.'},hd:{t:'30× auf den Stuhl steigen',s:'Stuhl an die Wand. 15 je Seite, langsam runter.'}},
 {id:'sp_kante',k:'k',t:'10 Liegestütze an der Stuhlkante',s:'Stuhl an die Wand, Körper eine Linie.',pt:5,pg:{t:'10 Wand-Liegestütze',s:'Hände an die Wand, Brust zur Wand.'},hd:{t:'20 Liegestütze, Füße auf dem Stuhl',s:'Stuhl an die Wand. Pausen sind erlaubt.'}},
 {id:'sp_waden',k:'k',t:'25× Wadenheben an der Stufe',s:'Hand am Geländer, ganz hoch, langsam tief.',pt:5,hd:{t:'2 × 15 Wadenheben einbeinig',s:'An der Stufenkante, Hand am Geländer.'}},
 {id:'sp_trag',k:'k',t:'Scheibe 2 Minuten tragen',s:'Vor der Brust durchs Haus. Absetzen ist erlaubt.',pt:5,pg:{t:'15× Schulterblätter zusammen',s:'Ellbogen nach hinten, kurz halten.'},hd:{t:'Scheibe 4 Minuten tragen',s:'Vor der Brust, am Stück. Treppe zählt doppelt.'}},
 {id:'sp_bein',k:'k',t:'30× Bein nach hinten',s:'Am Stuhl festhalten, Po anspannen, 15 je Seite.',pt:5,hd:{t:'20× Hüftbeugen einbeinig mit Scheibe',s:'10 je Seite, Rücken gerade, 3 Sekunden runter.'}},
 {id:'sp_stuetz',k:'k',t:'3 × 20 Sekunden Stütz am Stuhl',s:'Hände auf die Kante, Stuhl an die Wand.',pt:5,hd:{t:'3 × 45 Sekunden Unterarmstütz',s:'Am Boden, Körper eine Linie.'}},
 {id:'sp_holz',k:'k',t:'Holz holen oder Schnee schieben',s:'10 Minuten zählen. Aus den Beinen heben.',pt:10,pg:{t:'10 Minuten an die frische Luft',s:'Vor der Tür reicht. Feste Sohle, bei Glätte drinnen bleiben.'}},
 {id:'sp_ruder',k:'k',t:'15× Rudern mit der Scheibe',s:'Vorgebeugt, Rücken gerade, zum Bauch ziehen.',pt:5,pg:{t:'15× Wandengel',s:'Rücken an die Wand, Arme von W nach Y.'},hd:{t:'2 × 12 Rudern einarmig je Seite',s:'Hand auf den Stuhl, 5 Sekunden ablassen.'}},
 {id:'sp_nach',k:'a',t:'10 Minuten raus nach dem Essen',s:'Einmal ums Haus reicht.',pt:5},
 {id:'sp_licht',k:'a',t:'Vor 12 Uhr ans Tageslicht',s:'10 Minuten draußen, auch bei Grau.',pt:5},
 {id:'sp_tee',k:'a',t:'Ein Becher Tee im Warmen',s:'In Ruhe, mit Blick nach draußen.',pt:5},
 {id:'sp_teller',k:'a',t:'Erst Fisch und Gemüse auf den Teller',s:'Dann der Rest. Die Reihenfolge reicht.',pt:5,pg:{t:'Erst Gemüse auf den Teller',s:'Dann der Rest. Die Reihenfolge reicht.'}},
 {id:'sp_wasser',k:'a',t:'Zu jeder Mahlzeit ein Glas Wasser',s:'Steht eh auf dem Tisch.',pt:5},
 {id:'sp_dehn',k:'a',t:'5 Minuten dehnen im Warmen',s:'Brust, Hüfte, Beinrückseite.',pt:5},
 {id:'sp_tisch',k:'a',t:'Süßes am Tisch genießen',s:'Im Sitzen schmeckt es besser als nebenbei.',pt:5},
 {id:'sp_handy',k:'a',t:'Eine Mahlzeit ohne Handy',s:'Liegt im anderen Zimmer.',pt:5},
 {id:'sp_schnee',k:'a',t:'Schneemann bauen',s:'Zählt als Bewegung. Wirklich.',pt:5,pg:{t:'10 Minuten an die frische Luft',s:'Vor der Tür reicht. Feste Sohle, bei Glätte drinnen bleiben.'}},
 {id:'sp_zwei',k:'a',t:'Zu zweit 15 Minuten raus',s:'Ohne Ziel. Nur ihr zwei.',pt:10}].map(c=>({...c,sop:1}));
if(typeof CH!=='undefined')SOP_CH.forEach(c=>{if(!CH.some(x=>x.id===c.id))CH.push(c)});
/* Welche Fassung einer Challenge gilt (für game.js): Schwanger-Modus vor knieschonend vor Fortgeschritten */
function chVar(c){if(c.pg&&sopPreg())return{...c.pg,l:'Variante im Schwanger-Modus'};if(c.kn&&kneeOn())return{...c.kn,l:'knieschonende Variante'};
 if(c.hd&&typeof woLv==='function'&&woLv()==='f'&&!sopPreg())return{...c.hd,l:'Fortgeschritten'};return null}

/* ===================== FESTESSEN: SCHNELLWAHL ===================== */
/* Grobe Schätzwerte pro üblicher Portion: [id, Name, Portion, g, kcal, Eiweiß, KH, Fett, polnisch?]. Lieber etwas zu hoch als zu niedrig geschätzt. */
const SOP_FOOD=[['fest','Festessen, ganzer Teller','Vorspeise, Hauptgang, Nachtisch',800,1500,55,170,66,0],
 ['barszcz','Barszcz mit Uszka','1 Teller',250,180,5,28,5,1],['pierogi','Pierogi','6 Stück',240,450,13,64,15,1],['karp','Karpfen, paniert','1 Stück',150,400,28,14,25,0],
 ['hering','Hering in Öl','1 Portion',100,250,14,2,21,0],['bigos','Bigos','1 Teller',250,350,18,14,24,1],['golabki','Gołąbki mit Soße','2 Stück',300,420,20,34,22,1],
 ['salat','Sałatka jarzynowa','1 Portion',150,250,4,14,20,1],['kutia','Kutia','1 Schälchen',100,400,9,56,15,1],['makowiec','Makowiec','1 Stück',80,350,7,44,16,1],
 ['sernik','Sernik','1 Stück',120,380,12,36,21,1],['piernik','Piernik','1 Stück',60,220,3,40,5,1],['suess','Plätzchen und Süßes','1 Handvoll',40,200,3,26,9,0],['kompot','Kompot','1 Glas',250,100,0,25,0,1]];
/* Hinweise im Schwanger-Modus direkt am Gericht (üblich: roher/gereifter Fisch, rohes Ei, viel Mohn, Alkohol meiden) */
const SOP_FOOD_PG={hering:'Roh gereift – im Schwanger-Modus besser auslassen.',salat:'Mit Mayonnaise – nach rohem Ei fragen.',kutia:'Viel Mohn, manchmal mit Alkohol – nachfragen, kleine Portion.',makowiec:'Viel Mohn – kleine Portion.',piernik:'Manchmal mit Alkohol getränkt – nachfragen.'};
const SOP_SIZE=[['k','Klein',.6],['n','Normal',1],['g','Groß',1.5]];
let sopSheet=null;/* {kind:'welcome'|'info'|'food', size:'n', last:{id,name}} */
function sopFoodAdd(id){const f=SOP_FOOD.find(x=>x[0]===id);if(!f)return;const k=(SOP_SIZE.find(x=>x[0]===(sopSheet&&sopSheet.size))||SOP_SIZE[1])[2],d=today(),dd=ND(d);
 const it={id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:f[1]+(k===1?'':k<1?' (klein)':' (groß)'),g:Math.round(f[3]*k),meal:typeof mealNow==='function'?mealNow():'a',
  kcal:Math.round(f[4]*k),p:r1(f[5]*k),c:r1(f[6]*k),f:r1(f[7]*k),z:0,est:1};
 dd.items=dd.items||[];dd.items.push(it);touch(d);if(sopSheet)sopSheet.last={id:it.id,name:it.name};render();sopRender();sopSay(`${it.name} eingetragen.`)}
function sopFoodUndo(){if(!sopSheet||!sopSheet.last)return;const d=today(),dd=ND(d);dd.items=(dd.items||[]).filter(i=>i.id!==sopSheet.last.id);touch(d);sopSheet.last=null;render();sopRender();sopSay('Zurückgenommen.')}

/* ===================== WERTUNG (wird von game.js / nutrition.js / away.js aufgerufen) ===================== */
/* Kalorien: enger Rahmen am Erhaltungsbedarf (siehe sopBands) – für alle Ziele. Im Schwanger-Modus ohne Untergrenze
   (kein belohntes „wenig essen“). Festtage ohne Kalorien-Wertung, dafür pauschal +10. */
function sopBands(m,d){const fest=!!d&&SOP_FEST.includes(d),lo=Math.round(m*.1),bonus=Math.round(m*.1),nm=fest?'Im Festtags-Rahmen':'Im Urlaubs-Rahmen';
 /* Eng am Ziel: 10 % darunter bis zum Ziel. Festtage: gezählt wird weiter, Bonus bis 10 % über dem Ziel – mehr nicht. Schwanger-Modus: keine Untergrenze, bis 10 % darüber. */
 return sopPreg()?[[-m,bonus,10,nm]]:[[-lo,fest?bonus:0,10,nm],[-Math.round(m*.15),fest?Math.round(m*.15):Math.round(m*.05),5,'Fast im Rahmen']]}
/* Zusatzpunkte eines Sopotnia-Tages: [Punkte, Text][] */
function sopPoints(d){const o=[];if(!sopDayOn(d))return o;if(sopStairs(d)>=sopStG())o.push([SOP_ST_PT,`Treppe ${sopStG()} Runden`]);if(sopStrong(d))o.push([10,'Tagesziel geschafft']);return o}
/* Wochenziel in den Sopotnia-Wochen: höchstens 3 Krafteinheiten, damit die Serie über die Feiertage nicht reißt */
function sopWeekGoal(mon,g){const a=new Date(mon),days=[...Array(7)].map((_,i)=>{const x=new Date(a);x.setDate(x.getDate()+i);return iso(x)});return g}/* Wochenziel bleibt, wie es ist – ihr wollt fitter zurückkommen */

/* ===================== BILD: Blockhaus in der Schneenacht, 13 Teile ===================== */
/* Weihnachtlich wie Michells Vorlage: Blockhaus mit Lichterkette, Kranz und Girlande, Schneenacht, Smartie mit Mütze, Nero mit Geweih.
   Jedes Teil ist eine Gruppe; der Schnee liegt immer. Teil 3 (24.12.) = Stern, Teil 10 (31.12.) = Feuerwerk. Die Tiere kommen früh (Teil 2 und 4). */
const SOP_BULB=(pts)=>pts.map(([x,y],i)=>`<circle class="dt b${i%4}" cx="${x}" cy="${y}" r="5.5" opacity=".28"/><circle class="b${i%4}" cx="${x}" cy="${y}" r="2.5"/>`).join('');
const SOP_FLAKE=(x,y,r)=>`<path class="ln" stroke="#fff" stroke-width=".9" stroke-linecap="round" d="M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}M${x-r*.7} ${y-r*.7}L${x+r*.7} ${y+r*.7}M${x-r*.7} ${y+r*.7}L${x+r*.7} ${y-r*.7}"/>`;
/* Immer da: Berge, Schnee, Spuren im Schnee */
const SOP_BASE='<defs><linearGradient id="sopSn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dde8ee"/></linearGradient><radialGradient id="sopGl"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><linearGradient id="sopWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#f5b54a"/></linearGradient></defs>'
 +'<path fill="#1d4b47" opacity=".6" d="M0 132 L34 96 L58 116 L94 80 L128 118 L168 98 L204 122 L244 86 L280 114 L320 96 V160 H0Z"/><path fill="#e8f1f1" opacity=".45" d="M94 80 L84 91 L91 89 L96 94 L102 89 L106 93Z M244 86 L234 97 L241 95 L246 100 L252 95 L256 99Z M34 96 L27 104 L33 102 L37 106 L41 103Z"/>'
 +'<circle fill="#fff" opacity=".55" cx="72" cy="30" r="1"/><circle fill="#fff" opacity=".4" cx="150" cy="12" r=".9"/><circle fill="#fff" opacity=".5" cx="222" cy="26" r="1"/><circle fill="#fff" opacity=".4" cx="296" cy="52" r=".9"/><circle fill="#fff" opacity=".45" cx="108" cy="52" r=".8"/>'
 +'<path fill="url(#sopSn)" d="M0 152 C50 138 104 144 160 148 S262 154 320 140 V200 H0Z"/><path fill="#d3e1e8" opacity=".75" d="M0 176 C40 166 70 172 104 180 S150 190 196 184 S270 170 320 178 V200 H0Z"/><path fill="#eef4f6" d="M20 160 q16 -7 34 -1 q-18 -1 -34 1z M250 158 q20 -8 44 -2 q-24 -1 -44 2z"/>'
 +'<path fill="#e3ecf0" d="M150 200 C154 184 150 172 157 152 H173 C178 172 182 186 190 200Z"/><g fill="#c2d2da"><ellipse cx="160" cy="160" rx="2.2" ry="1.2"/><ellipse cx="167" cy="166" rx="2.2" ry="1.2"/><ellipse cx="161" cy="173" rx="2.4" ry="1.3"/><ellipse cx="170" cy="180" rx="2.4" ry="1.3"/><ellipse cx="164" cy="188" rx="2.6" ry="1.4"/><ellipse cx="174" cy="195" rx="2.6" ry="1.4"/></g>';
const SOP_LOGEND=(x)=>[116.5,126,135.5,145].map(y=>`<circle fill="#8a5a36" cx="${x}" cy="${y}" r="4.6"/><circle class="dt" fill="none" stroke="#5f3b22" stroke-width=".8" cx="${x}" cy="${y}" r="2.6"/><circle class="dt" fill="#5f3b22" cx="${x}" cy="${y}" r=".8"/>`).join('');
const SOP_ART=[
 /* 1 Blockhaus */ '<path fill="#7a3e2b" d="M188 100 V80 H201 V104Z"/><path class="ln" stroke="#5a2a1c" stroke-width=".7" d="M188 86H201M188 92H201M188 98H201M194.5 80V86M191 86V92M198 86V92M194.5 92V98"/><path fill="#fff" d="M186 81 q8.5 -6 17 0 v3 h-17z"/>'
  +'<path fill="#9a6640" d="M116 150 V112 H208 V150Z"/><path class="ln" stroke="#6b4327" stroke-width="1.1" d="M116 121.5H208M116 131H208M116 140.5H208"/><path class="ln" stroke="#b88356" stroke-width=".6" opacity=".7" d="M118 115H206M118 124.5H206M118 134H206M118 143.5H206"/>'
  +SOP_LOGEND(116)+SOP_LOGEND(208)
  +'<path fill="#8a5a36" d="M106 114 L162 76 L218 114Z"/><path class="ln" stroke="#6b4327" stroke-width=".9" d="M128 106H196M140 98H184M151 90H173"/><circle fill="#3a2a22" cx="162" cy="98" r="5"/><path class="ln" stroke="#6b4327" stroke-width="1" d="M157 98H167M162 93V103"/>'
  +'<path fill="#fff" d="M98 118 L162 68 L226 118 L217 118 q-3 4 -6 0 q-3 4 -7 0 L162 84 L120 118 q-4 4 -7 0 q-3 4 -6 0Z"/><path fill="#dbe7ee" d="M162 84 L204 118 l4 0 L162 80 L116 118 l4 0Z"/><path class="dt" fill="#eaf6ff" d="M112 119 l1.4 7 1.4 -7z M124 119 l1.2 5 1.2 -5z M200 119 l1.2 6 1.2 -6z M211 119 l1.4 8 1.4 -8z M136 113 l1 4 1 -4z M190 113 l1 4 1 -4z"/>'
  +'<path fill="#5f3b22" d="M152 150 V123 H172 V150Z"/><path fill="#7b4c2c" d="M154 150 V125 H170 V150Z"/><path class="ln" stroke="#5f3b22" stroke-width=".8" d="M159.3 125V150M164.6 125V150"/><circle class="dt" fill="#f3c867" cx="167.5" cy="138.5" r="1.2"/><path fill="#fff" d="M148 150 h28 v3 q-14 3 -28 0z"/>'
  +'<rect fill="#5f3b22" x="124" y="118" width="20" height="20" rx="1.5"/><rect fill="#243a44" x="126.5" y="120.5" width="15" height="15"/><rect fill="#5f3b22" x="180" y="118" width="20" height="20" rx="1.5"/><rect fill="#243a44" x="182.5" y="120.5" width="15" height="15"/><path fill="#fff" d="M122 138 h24 v2.6 q-12 2 -24 0z M178 138 h24 v2.6 q-12 2 -24 0z"/>'
  +'<g><circle fill="#8a5a36" cx="216" cy="146.5" r="3.4"/><circle fill="#9a6640" cx="223" cy="146.5" r="3.4"/><circle fill="#8a5a36" cx="219.5" cy="141" r="3.4"/><circle class="dt" fill="#5f3b22" cx="216" cy="146.5" r="1"/><circle class="dt" fill="#5f3b22" cx="223" cy="146.5" r="1"/><circle class="dt" fill="#5f3b22" cx="219.5" cy="141" r="1"/><path class="dt" fill="#fff" d="M215 138.6 q4.5 -3 9 0 q-4.5 1 -9 0z"/></g>',
 /* 2 Smartie mit Mütze */ '<path fill="#7c8088" d="M100 186 q14 -4 12 -16 q-1 -6 -7 -5 q4 3 2 8 q-2 6 -10 6z"/><path fill="#8d9199" d="M56 197 q-5 -20 6 -31 q-3 -2 0 -5 q3 2 5 1 q13 -6 26 0 q2 1 5 -1 q3 3 0 5 q11 11 6 31z"/><path fill="#b4b8be" d="M68 197 q-2 -16 12 -22 q14 6 12 22z"/><path class="ln" stroke="#9da1a8" stroke-width=".8" stroke-linecap="round" d="M74 182 q2 5 1 10 M80 180 v12 M86 182 q-2 5 -1 10"/>'
  +'<ellipse fill="#c9ccd1" cx="70" cy="196" rx="6.5" ry="3.2"/><ellipse fill="#c9ccd1" cx="90" cy="196" rx="6.5" ry="3.2"/><path class="ln" stroke="#8d9199" stroke-width=".7" d="M68 195v2.4M72 195v2.4M88 195v2.4M92 195v2.4"/>'
  +'<path fill="#8d9199" d="M66 140 L62 127 L75 134Z M94 140 L98 127 L85 134Z"/><path class="dt" fill="#e9a9b3" d="M66.5 137 L65 131 L71 134.5Z M93.5 137 L95 131 L89 134.5Z"/>'
  +'<path fill="#9a9ea6" d="M60 150 q-5 -3 -1 -7 q-2 -6 5 -8 q16 -9 32 0 q7 2 5 8 q4 4 -1 7 q3 5 -3 7 q-3 6 -9 5 q-8 4 -16 0 q-6 1 -9 -5 q-6 -2 -3 -7z"/><ellipse fill="#c9ccd1" cx="80" cy="155" rx="9" ry="6"/>'
  +'<ellipse class="dt" fill="#f0a23a" cx="73" cy="147.5" rx="3.3" ry="2.9"/><ellipse class="dt" fill="#f0a23a" cx="87" cy="147.5" rx="3.3" ry="2.9"/><ellipse class="dt" fill="#1c1a18" cx="73" cy="147.8" rx="1.2" ry="2.3"/><ellipse class="dt" fill="#1c1a18" cx="87" cy="147.8" rx="1.2" ry="2.3"/><circle class="dt" fill="#fff" cx="73.9" cy="146.6" r=".6"/><circle class="dt" fill="#fff" cx="87.9" cy="146.6" r=".6"/>'
  +'<path class="ln" stroke="#4b4e55" stroke-width="1.5" stroke-linecap="round" d="M68.5 143 l7 2 M91.5 143 l-7 2"/><path class="dt" fill="#d98a96" d="M78 151.6 h4 l-2 2.3z"/><path class="ln" stroke="#5b5e66" stroke-width=".9" stroke-linecap="round" d="M80 154 v1.6 M80 155.6 q-3 -1.6 -5 1 M80 155.6 q3 -1.6 5 1"/><path class="ln" stroke="#eef0f2" stroke-width=".6" stroke-linecap="round" d="M71 154 l-11 -2 M71 156 l-11 1.5 M89 154 l11 -2 M89 156 l11 1.5"/>'
  +'<path fill="#d9412b" d="M65 138 C66 119 87 114 96 128 L108 141 L98 141Z"/><path class="dt" fill="#b93322" d="M88 122 q8 5 12 14 l-4 4 q-2 -10 -8 -18z"/><path fill="#fff" d="M62 136.5 q18 -6 36 0 a3.4 3.4 0 0 1 -1 6.6 q-17 -5 -34 0 a3.4 3.4 0 0 1 -1 -6.6z"/><circle fill="#fff" cx="108.5" cy="142" r="4.6"/><circle class="dt" fill="#e6eef2" cx="110" cy="143.5" r="2"/>',
 /* 3 Stern (Heiligabend) */ '<circle class="dt" fill="url(#sopGl)" cx="162" cy="44" r="30"/><path class="ln" stroke="#f3c867" stroke-width="1" stroke-linecap="round" opacity=".8" d="M162 16V24M162 64V70M134 44H141M183 44H190M143 25L148 30M181 25L176 30"/><path fill="#f3c867" d="M162 28 l4.9 11 12 1.1 -9.1 8 2.7 11.8 -10.5 -6.3 -10.5 6.3 2.7 -11.8 -9.1 -8 12 -1.1z"/><path class="dt" fill="#fff3cf" d="M162 28 l4.9 11 -4.9 9.5z M162 48.5 l10.5 11.4 -10.5 -6.3z M149.1 40.1 l12.9 8.4 -10.2 -.4z"/>',
 /* 4 Nero mit Geweih */ '<path class="ln" stroke="#8a5a36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M229 127 C226 118 221 113 216 105 M223.5 117 l-7 1 M220 111 l3 -8 M247 127 C250 118 255 113 260 105 M252.5 117 l7 1 M256 111 l-3 -8"/><path class="dt" fill="#d9412b" d="M226 128 q12 -6 24 0 l-1 3.4 q-11 -5 -22 0z"/>'
  +'<path fill="#17171a" d="M214 197 C209 172 220 157 238 157 C256 157 267 172 262 197Z"/><path fill="#b9722e" d="M229 197 C228 181 231 170 238 170 C245 170 248 181 247 197Z"/><path fill="#17171a" d="M225 197 v-22 q0 -4 3.5 -4 t3.5 4 v22z M244 197 v-22 q0 -4 3.5 -4 t3.5 4 v22z"/><ellipse fill="#b9722e" cx="228.5" cy="196" rx="5" ry="2.8"/><ellipse fill="#b9722e" cx="247.5" cy="196" rx="5" ry="2.8"/>'
  +'<path fill="#17171a" d="M226 134 L219 116 L233 127Z M250 134 L257 116 L243 127Z"/><path class="dt" fill="#4a3a36" d="M225.5 130 L222 121 L229.5 127Z M250.5 130 L254 121 L246.5 127Z"/><path fill="#17171a" d="M224.5 139 C224.5 124 251.5 124 251.5 139 L248.5 153 C245 162 231 162 227.5 153Z"/>'
  +'<path fill="#b9722e" d="M230.5 147 q7.5 -6 15 0 l-1.4 8.5 q-6.1 5 -12.2 0z"/><ellipse class="dt" fill="#b9722e" cx="231.6" cy="134" rx="2" ry="1.4"/><ellipse class="dt" fill="#b9722e" cx="244.4" cy="134" rx="2" ry="1.4"/>'
  +'<ellipse class="dt" fill="#5a3418" cx="231.8" cy="138.4" rx="2.3" ry="2.1"/><ellipse class="dt" fill="#5a3418" cx="244.2" cy="138.4" rx="2.3" ry="2.1"/><circle class="dt" fill="#0c0c0d" cx="231.8" cy="138.6" r="1.2"/><circle class="dt" fill="#0c0c0d" cx="244.2" cy="138.6" r="1.2"/><circle class="dt" fill="#fff" cx="232.6" cy="137.6" r=".55"/><circle class="dt" fill="#fff" cx="245" cy="137.6" r=".55"/>'
  +'<path class="dt" fill="#0c0c0d" d="M235 145.4 q3 -2 6 0 q-.6 3 -3 3 t-3 -3z"/><path class="ln" stroke="#0c0c0d" stroke-width=".9" stroke-linecap="round" d="M238 148.4 v2 M238 150.4 q-3 2.2 -5.4 .4 M238 150.4 q3 2.2 5.4 .4"/><path class="dt" fill="#e8727f" d="M235.6 151.6 h4.8 v3 a2.4 2.4 0 0 1 -4.8 0z"/>'
  +'<path fill="#d9412b" d="M227.6 157 q10.4 5 20.8 0 l.6 4 q-11 5 -22 0z"/><circle class="dt" fill="#f3c867" cx="238" cy="163.6" r="2.4"/><circle class="dt" fill="#c9962e" cx="238" cy="163.6" r=".9"/>',
 /* 5 Lichterkette am Dach */ '<path class="ln" stroke="#20352c" stroke-width="1" d="M104 116 Q133 100 162 76 Q191 100 220 116"/>'+SOP_BULB([[110,113.5],[120.5,107.5],[131,101],[141.5,93.5],[152,85.5],[162,78.5],[172,85.5],[182.5,93.5],[193,101],[203.5,107.5],[214,113.5]]),
 /* 6 große Tanne */ '<path fill="#6b4327" d="M48 150 h8 v13 h-8z"/><path fill="#1f5d45" d="M52 56 L34 90 H43 L24 120 H35 L14 152 H90 L69 120 H80 L61 90 H70 Z"/><path fill="#17493a" d="M52 56 L61 90 H52Z M61 90 L69 120 H52 V90Z M69 120 L90 152 H52 V120Z"/>'
  +'<path fill="#fff" d="M52 56 L45 70 q3.5 3 7 -1 q3.5 4 7 1z M36 94 q8 -7 16 -2 q8 -5 16 2 l-4 -8 h-24z M27 124 q12 -8 25 -2 q13 -6 25 2 l-5 -8 h-40z M17 152 q17 -9 35 -3 q18 -6 35 3 l-4 -6 h-62z"/>'
  +'<g class="dt"><circle fill="#d9412b" cx="45" cy="104" r="2.6"/><circle fill="#f3c867" cx="60" cy="110" r="2.6"/><circle fill="#7fd0f0" cx="38" cy="134" r="2.8"/><circle fill="#d9412b" cx="55" cy="138" r="2.8"/><circle fill="#f3c867" cx="70" cy="140" r="2.8"/><circle fill="#7fd0f0" cx="52" cy="82" r="2.3"/><circle fill="#fff" opacity=".7" cx="44.2" cy="103.2" r=".8"/><circle fill="#fff" opacity=".7" cx="54.2" cy="137.2" r=".8"/></g><path class="dt" fill="#f3c867" d="M52 47 l2 4.6 5 .5 -3.8 3.3 1.1 4.9 -4.3 -2.6 -4.3 2.6 1.1 -4.9 -3.8 -3.3 5 -.5z"/>',
 /* 7 Licht in den Fenstern, Rauch */ '<ellipse class="dt" fill="#ffd77a" opacity=".28" cx="134" cy="156" rx="16" ry="4.5"/><ellipse class="dt" fill="#ffd77a" opacity=".28" cx="190" cy="156" rx="16" ry="4.5"/><rect fill="url(#sopWin)" x="126.5" y="120.5" width="15" height="15"/><rect fill="url(#sopWin)" x="182.5" y="120.5" width="15" height="15"/><circle fill="#f5b54a" cx="162" cy="98" r="4"/>'
  +'<path class="dt" fill="#c23a2a" d="M126.5 120.5 h6 q-1 8 -6 11z M141.5 120.5 h-6 q1 8 6 11z M182.5 120.5 h6 q-1 8 -6 11z M197.5 120.5 h-6 q1 8 6 11z"/><path class="ln" stroke="#5f3b22" stroke-width="1.1" d="M134 120.5V135.5M126.5 128H141.5M190 120.5V135.5M182.5 128H197.5"/>'
  +'<path class="dt" fill="#fff" d="M133 135.5 v-4.5 h2 v4.5z M189 135.5 v-4.5 h2 v4.5z"/><path class="dt" fill="#ff9d2e" d="M134 127 q1.8 2.4 0 4 q-1.8 -1.6 0 -4z M190 127 q1.8 2.4 0 4 q-1.8 -1.6 0 -4z"/>'
  +'<g fill="#cfd9dd" opacity=".6"><circle cx="195" cy="72" r="4"/><circle cx="199" cy="62" r="5"/><circle cx="194" cy="51" r="6"/><circle cx="201" cy="39" r="6.5"/></g>',
 /* 8 Kranz und Girlande */ '<path class="ln" stroke="#1f5d45" stroke-width="2.6" stroke-linecap="round" d="M118 114.5 q7.5 7 15 0 t15 0 15 0 15 0 15 0 15 0"/>'+SOP_BULB([[125.5,118],[140.5,118],[155.5,118],[170.5,118],[185.5,118],[200.5,118]])
  +'<circle class="ln" fill="none" stroke="#1f5d45" stroke-width="3.6" cx="162" cy="133" r="5.4"/><circle class="ln" fill="none" stroke="#2f7a58" stroke-width="1.2" stroke-dasharray="1.6 1.8" cx="162" cy="133" r="5.4"/><circle class="dt" fill="#d9412b" cx="157.4" cy="130.6" r="1.1"/><circle class="dt" fill="#d9412b" cx="166.4" cy="135.8" r="1.1"/><circle class="dt" fill="#d9412b" cx="163.2" cy="127.8" r="1.1"/><path fill="#d9412b" d="M162 138 l-4.5 -2.4 v5z M162 138 l4.5 -2.4 v5z M160.8 138.6 l-1.6 5 2.2 -1.2z M163.2 138.6 l1.6 5 -2.2 -1.2z"/>'
  +'<path fill="#2a2420" d="M177 150 v-9 h-2 l3.5 -3 3.5 3 h-2 v9z"/><rect class="dt" fill="#ffd77a" x="177.4" y="142" width="2.2" height="6.4"/><circle class="dt" fill="url(#sopGl)" cx="178.5" cy="145" r="9"/>',
 /* 9 Tannen am Hang */ '<path fill="#6b4327" d="M265.5 130 h5 v12 h-5z M300 136 h4 v9 h-4z"/><path fill="#246a4d" d="M268 78 L254 104 H262 L246 132 H290 L274 104 H282 Z"/><path fill="#1a5240" d="M268 78 L282 104 H268Z M274 104 L290 132 H268 V104Z"/><path fill="#fff" d="M268 78 L262 90 q3 3 6 -1 q3 4 6 1z M256 108 q6 -6 12 -2 q6 -4 12 2 l-4 -7 h-16z M248 132 q10 -7 20 -3 q10 -4 20 3 l-3 -5 h-34z"/>'
  +'<path fill="#246a4d" d="M302 98 L292 117 H298 L287 138 H317 L306 117 H312 Z"/><path fill="#1a5240" d="M302 98 L312 117 H302Z M306 117 L317 138 H302 V117Z"/><path fill="#fff" d="M302 98 L297 108 q2.5 2.4 5 -.8 q2.5 3.2 5 .8z M290 138 q6 -5 12 -2.4 q6 -2.6 12 2.4 l-2 -4 h-20z"/>'
  +'<path class="ln" stroke="#6b4327" stroke-width="1.6" stroke-linecap="round" d="M232 150 v-9 M246 151 v-9 M229 144 H249 M229 147.6 H249"/><path class="dt" fill="#fff" d="M230.4 140.4 h3.2 v1.2 h-3.2z M244.4 141.4 h3.2 v1.2 h-3.2z"/>',
 /* 10 Feuerwerk (Silvester) */ '<circle class="dt" fill="url(#sopGl)" cx="270" cy="40" r="22"/><path class="ln" stroke="#f3c867" stroke-width="1.6" stroke-linecap="round" d="M270 33v-10 M270 47v10 M263 40h-10 M277 40h10 M265 35l-7 -7 M275 45l7 7 M265 45l-7 7 M275 35l7 -7"/><g class="dt" fill="#fff3cf"><circle cx="270" cy="20" r="1.3"/><circle cx="270" cy="60" r="1.3"/><circle cx="250" cy="40" r="1.3"/><circle cx="290" cy="40" r="1.3"/><circle cx="255.8" cy="25.8" r="1.3"/><circle cx="284.2" cy="54.2" r="1.3"/><circle cx="255.8" cy="54.2" r="1.3"/><circle cx="284.2" cy="25.8" r="1.3"/></g>'
  +'<path class="ln" stroke="#ff6f61" stroke-width="1.4" stroke-linecap="round" d="M232 20v-6 M232 28v6 M228 24h-6 M236 24h6 M229 21l-4.4 -4.4 M235 27l4.4 4.4 M229 27l-4.4 4.4 M235 21l4.4 -4.4"/><path class="ln" stroke="#7fd0f0" stroke-width="1.3" stroke-linecap="round" d="M302 64v-5 M302 72v5 M298 68h-5 M306 68h5 M299.2 65.2l-3.4 -3.4 M304.8 70.8l3.4 3.4 M299.2 70.8l-3.4 3.4 M304.8 65.2l3.4 -3.4"/><path class="ln" stroke="#f3c867" stroke-width=".8" stroke-dasharray="1 2.4" stroke-linecap="round" opacity=".7" d="M270 62 q-2 30 -8 60 M232 36 q1 20 -3 40"/>',
 /* 11 Mond und Schneefall */ '<circle class="dt" fill="url(#sopGl)" cx="42" cy="36" r="26"/><path fill="#fff3cf" d="M40 20 a17 17 0 1 0 16 24 a13.5 13.5 0 1 1 -16 -24z"/><g fill="#fff"><circle cx="20" cy="86" r="1.8"/><circle cx="96" cy="38" r="1.6"/><circle cx="132" cy="58" r="1.4"/><circle cx="206" cy="46" r="1.8"/><circle cx="240" cy="92" r="1.4"/><circle cx="304" cy="30" r="1.6"/><circle cx="118" cy="20" r="1.3"/><circle cx="12" cy="130" r="1.4"/><circle cx="310" cy="120" r="1.8"/><circle cx="84" cy="100" r="1.3"/><circle cx="228" cy="64" r="1.3"/><circle cx="176" cy="16" r="1.6"/><circle cx="282" cy="10" r="1.3"/><circle cx="100" cy="70" r="1"/><circle cx="216" cy="100" r="1"/><circle cx="8" cy="52" r="1.1"/><circle cx="262" cy="70" r="1"/><circle cx="146" cy="36" r="1"/></g>'
  +SOP_FLAKE(26,60,3)+SOP_FLAKE(110,88,2.6)+SOP_FLAKE(222,18,3)+SOP_FLAKE(300,88,2.6)+SOP_FLAKE(186,66,2.2),
 /* 12 Ihr zwei */ '<g transform="translate(-56 -37) scale(1.25)"><path class="ln" stroke="#2a2420" stroke-width="2.2" stroke-linecap="round" d="M139 176 L137 185 M145 176 L147 185 M155 176 L153 185 M160.5 176 L162.5 185"/><path fill="#2f6f8f" d="M136 176 q-1 -12 6 -13 q7 1 6 13z"/><path fill="#b0452f" d="M152 176 q-1 -11 5.5 -12 q6.5 1 5.5 12z"/><path class="ln" stroke="#2f6f8f" stroke-width="2.2" stroke-linecap="round" d="M147 167 L151 171"/><path class="ln" stroke="#b0452f" stroke-width="2.2" stroke-linecap="round" d="M153 168 L151 171"/><circle fill="#f0c9a6" cx="142" cy="158.6" r="4.2"/><circle fill="#f0c9a6" cx="157.5" cy="160" r="3.9"/><path fill="#d9412b" d="M137.6 157.4 q4.4 -7.4 8.8 0z"/><circle class="dt" fill="#fff" cx="142" cy="152.6" r="1.3"/><path fill="#f3c867" d="M153.4 158.8 q4.1 -7 8.2 0z"/><circle class="dt" fill="#fff" cx="157.5" cy="154.2" r="1.2"/><path class="dt" fill="#f3c867" d="M138.4 162.6 h7.2 v2 h-7.2z M144 164 h2 v5 h-2z"/><path class="dt" fill="#1f5d45" d="M154.2 163.6 h6.6 v1.9 h-6.6z"/><path class="dt" fill="#2a2420" d="M134.6 184 h4 v2 h-4z M145.4 184 h4 v2 h-4z M150.6 184 h4 v2 h-4z M160.6 184 h4 v2 h-4z"/></g>',
 /* 13 Schneemann */ '<ellipse class="dt" fill="#cfdde4" cx="293" cy="188" rx="13" ry="2.6"/><circle fill="#fbfcfd" stroke="#c4d1d8" stroke-width="1" cx="292" cy="176" r="11.5"/><circle fill="#fbfcfd" stroke="#c4d1d8" stroke-width="1" cx="292" cy="159" r="7.8"/><path class="ln" stroke="#6b4327" stroke-width="1.3" stroke-linecap="round" d="M281.5 170 l-9 -6 M276 166.4 l-1 -4 M302.5 170 l9 -6 M308 166.4 l1 -4"/>'
  +'<path fill="#2a2420" d="M283.6 152.6 h16.8 v1.8 h-16.8z M287 152.6 v-8.6 h10 v8.6z"/><path class="dt" fill="#d9412b" d="M287 149 h10 v2 h-10z"/><path class="dt" fill="#f08a3a" d="M292 159.4 l8.6 1.6 -8.6 1.2z"/><circle class="dt" fill="#2a2420" cx="289.2" cy="156.8" r="1"/><circle class="dt" fill="#2a2420" cx="294.8" cy="156.8" r="1"/><g class="dt" fill="#2a2420"><circle cx="288.4" cy="162.6" r=".6"/><circle cx="290.4" cy="163.6" r=".6"/><circle cx="292.6" cy="164" r=".6"/><circle cx="294.8" cy="163.6" r=".6"/><circle cx="292" cy="172" r="1.1"/><circle cx="292" cy="177" r="1.1"/><circle cx="292" cy="182" r="1.1"/></g>'
  +'<path fill="#1f5d45" d="M285 165 q7 3.6 14 0 l.6 3 q-7.3 3.6 -14.6 0z M296.4 167.6 l3.6 7.4 -3 .8 -2.6 -7z"/><path class="ln" stroke="#f3c867" stroke-width=".7" d="M288 166.6v2.6M292 167.4v2.6M296 166.6v2.6"/>'];
/* Zeichen-Reihenfolge: Hintergrund zuerst, die Tiere ganz vorn */
const SOP_Z_ORDER=[10,5,8,-1,0,6,4,7,2,9,12,11,1,3];
const SOP_PART=['Blockhaus','Smartie mit Mütze','Weihnachtsstern','Nero mit Geweih','Lichterkette am Dach','große Tanne','Licht in den Fenstern','Kranz und Girlande','Tannen am Hang','Feuerwerk','Mond und Schneefall','ihr zwei','Schneemann'];
/* all=true: fertiges Bild; sonst nach Stand. Noch nicht gemalte Teile stehen als ruhige Schatten da. */
function sopArt(all,cls=''){const P=all?SOP_DAYS.map((d,i)=>({i,on:true})):sopPieces(),n=P.filter(p=>p.on).length;
 return `<svg class="sopart ${cls}" viewBox="0 0 320 200" role="img" aria-label="${all?'Waldbild: Blockhaus in der Schneenacht mit Katze und Hund':`Waldbild, ${n} von ${SOP_DAYS.length} Teilen gemalt`}">${SOP_Z_ORDER.map(i=>i<0?`<g class="on">${SOP_BASE}</g>`:`<g class="${P[i].on?'on':'off'}">${SOP_ART[i]}</g>`).join('')}</svg>`}
/* Lichterkette als Schmuck (steht still – nichts blinkt dauerhaft) */
const sopLights=()=>`<div class="soplts" aria-hidden="true">${[...Array(11)].map((_,i)=>`<i class="b${i%4}"></i>`).join('')}</div>`;
const SOP_TREE='<svg class="soptree" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L7 10 H9.5 L5 16.5 H19 L14.5 10 H17 Z"/><path d="M12 16.5 V21"/></svg>';
const sopDm=d=>{const x=new Date(d+'T12:00');return x.getDate()+'.'+(x.getMonth()+1)+'.'};
/* Sammelkarte auf der Startseite: Bild + 13 Tage als Zeile (Stand immer auch als Text) */
function sopPicHtml(){const P=sopPieces(),n=P.filter(p=>p.on).length,pa=sopPartner(),me=S.prof.name||'Ich',td=P.find(p=>p.today);
 const txt=p=>p.fut?'kommt noch':p.gift?'Festtag, geschenkt':p.me&&p.pa?'ihr beide aktiv':p.me?`${me} aktiv`:p.pa?`${pa.name} aktiv`:p.today?'heute noch offen':'Ruhetag';
 return `<section class="soppic" aria-labelledby="sopPicH"><div class="sopband">${sopLights()}<div class="soph"><h3 id="sopPicH">Euer Waldbild</h3><span><b>${n}</b> von ${SOP_DAYS.length} Teilen</span></div></div>
 ${sopArt(false)}
 <ol class="sopdays" role="list" aria-label="Die 13 Tage">${P.map(p=>`<li class="${p.on?'on':''}${p.st?' st':''}${p.today?' td':''}${p.fut?' fut':''}"${p.today?' aria-current="date"':''}><span class="sr">${p.today?'Heute, ':''}${sopDm(p.d)} ${SOP_PART[p.i]}: ${txt(p)}${p.st?', Tagesziel geschafft':''}</span><b aria-hidden="true">${new Date(p.d+'T12:00').getDate()}</b><i aria-hidden="true">${p.fut?'':p.gift?'★':p.st?'◆':p.me&&p.pa?'✓✓':p.on?'✓':p.today?'':'–'}</i></li>`).join('')}</ol>
 <p class="sopcap">${td?`${td.on?'Heute gemalt':'Heute zu holen'}: <b>${SOP_PART[td.i]}</b>. `:''}${pa?'<span aria-hidden="true">✓ einer, ✓✓ beide, ◆ Tagesziel, ★ geschenkt.</span>':'<span aria-hidden="true">✓ aktiv, ◆ Tagesziel, ★ geschenkt.</span>'}</p></section>`}

/* ===================== STARTSEITE ===================== */
function sopMarkHtml(){const no=sopNo(today());return `<button class="sopmark" data-sop="info" aria-haspopup="dialog">${SOP_TREE}<span>Sopotnia · Tag ${no} von ${SOP_DAYS.length}</span><em aria-hidden="true">›</em></button>`}
/* Die drei Wege (Training, Waldrunde, Treppe) */
function sopWaysHtml(){const d=today(),nx=typeof homeNext==='function'?homeNext():'push',P=SOP_HOME[nx]||SOP_HOME.push,tr=sopTrained(d),out=sopOutMin(d),st=sopStairs(d),preg=sopPreg(),min=typeof homeMin==='function'?homeMin(nx):0,w=typeof homeWeek==='function'?homeWeek():null;
 const sn=daySteps(d),sg=stepGoal();
 return `<div class="sopway col"><div class="sopwt"><b>Schritte</b><span>${fmt(sn)} von ${fmt(sg)}${sn>=sg?' <span aria-hidden="true">✓</span>':` · noch ${fmt(sg-sn)}`} · kommen von der Uhr</span></div><div class="sopbar" role="img" aria-label="Schritte: ${Math.min(100,Math.round(sn/Math.max(1,sg)*100))} Prozent vom Tagesziel"><i style="width:${Math.min(100,sn/Math.max(1,sg)*100).toFixed(1)}%"></i></div></div>
 <div class="sopway"><div class="sopwt"><b>${esc(P.n)}</b><span>${typeof sopStyle==='function'&&sopStyle()==='m'?'Muskelaufbau · ca. ':'Ausdauer · '}${min} min${w&&sopHard()?`<br>Woche: ${w.n} von ${w.g} Krafteinheiten`:''}</span></div>
  ${tr?`<em class="sopok">erledigt <span aria-hidden="true">✓</span></em>`:`<button class="primary" data-home="${nx}" aria-label="${esc(P.n)} starten, ${min} Minuten">Starten</button>`}</div>
 ${typeof sopGoPo==='function'?`<button class="soppolink" data-sopgo="po"><span>Oder: <b>Po-Training</b> · ca. ${homeMin('po')} min</span><em aria-hidden="true">›</em></button>`:''}
 <div class="sopway col"><div class="sopwt"><b>Waldrunde</b><span>${out?`${out} Minuten heute${out>=sopOutG()?' <span aria-hidden="true">✓</span>':` · noch ${sopOutG()-out}, dann zählt die Runde`}`:`ab ${sopOutG()} Minuten`} · ${esc(sopLight())}</span></div>
  <div class="sopmins" role="group" aria-label="Waldrunde eintragen">${(preg?[20,40,60]:[30,45,60]).map(m=>`<button data-sop="walk" data-v="${m}" aria-label="${m} min Waldrunde eintragen">${m}<small>&nbsp;min</small></button>`).join('')}</div></div>
 <div class="sopway"><div class="sopwt"><b>Treppe</b><span>${preg?'Gehtempo, Hand am Geländer':'1 Minute zügig rauf, kontrolliert runter'} · ${st>=sopStG()?`${st} Runden <span aria-hidden="true">✓</span>`:st?`noch ${sopStG()-st}, dann zählt die Treppe`:`${sopStG()} Runden über den Tag`}</span>
  <span class="sopdots" role="img" aria-label="${st} von ${sopStG()} Treppen-Runden">${Array.from({length:Math.max(sopStG(),st)},(_,i)=>`<i class="${i<st?'on':''}"></i>`).join('')}</span></div>
  <button class="soprnd" data-sop="stair" aria-label="Eine Treppen-Runde eintragen, bisher ${st}">+ Runde</button></div>
 ${sopUndo?`<button class="glink sopundo" data-sop="undo">Letzte Eingabe zurücknehmen</button>`:''}`}
/* Karte „Heute bewegen“: drei Wege, einer reicht. An Festtagen eingeklappt – frei ist frei. */
function sopTodayHtml(){const d=today(),why=sopWhy(d),n=sopCount(d),free=SOP_JOKER.includes(d),part=SOP_PART[sopNo(d)-1];
 const head=`<div class="sopband">${sopLights()}<div class="soph"><h3 id="sopTodayH" tabindex="-1">Heute bewegen</h3><span>${n>=sopGoalN()?'Tagesziel geschafft':free&&!n?'Festtag. Frei.':`${n} von ${sopGoalN()} geschafft`}</span></div></div>`;
 const done=n>=sopGoalN()?`<p class="sopstate ok">Tagesziel geschafft, +10. Gemalt: ${part}.</p>`:why?`<p class="sopstate ok">Heute aktiv (${why}), gemalt: ${part}. Noch eins, dann steht das Tagesziel.</p>`:free?`<p class="sopstate ok">Heute geschenkt: ${part}.</p>`:`<p class="sopstate">Ziel: ${sopGoalTxt()}. ${sopPreg()?'An müden Tagen reicht eins.':'Eins malt schon das Bild.'}</p>`;
 if(free)return `<section class="soptoday fest" aria-labelledby="sopTodayH">${head}${done}<details class="sopfree"${why||sopUndo?' open':''}><summary>Trotzdem bewegen</summary>${sopWaysHtml()}</details></section>`;
 return `<section class="soptoday" aria-labelledby="sopTodayH">${head}${done}${sopWaysHtml()}</section>`}
/* Zeile unter den Mahlzeiten: Festessen-Schnellwahl */
const sopFoodBtn=()=>`<button class="sopfood" data-sop="food" aria-haspopup="dialog"><b>Festessen eintragen</b><span>Schnellwahl · ein Tipp</span><em aria-hidden="true">›</em></button>`;
/* Festtag: statt Kalorien-Tacho eine ruhige Zeile – ohne Zahlen */
function sopFestHtml(){return `<div class="sopfest"><b>Festtag.</b> Heute wird nicht gerechnet.</div>`}
const sopEatHtml=t=>`<div class="sopfest eat"><b>Essen nach Hunger.</b> ${t.kcal?`Eingetragen: ${fmt(Math.round(t.kcal))} kcal, ${fmt(Math.round(t.p))} g Eiweiß.`:'Eintragen, wenn du magst.'}</div>`;
/* Letzter Tag und danach: Rückblick. Danach ist das Bild als Erinnerung ganz ausgemalt. */
function sopStats(){const ds=SOP_DAYS.filter(d=>d<=today());return{act:ds.filter(sopActive).length,tr:ds.reduce((a,d)=>a+(sopTrained(d)?1:0),0),out:ds.reduce((a,d)=>a+sopOutMin(d),0),st:ds.reduce((a,d)=>a+sopStairs(d),0),pt:ds.reduce((a,d)=>a+dayScore(d).pt,0),n:sopPieces().filter(p=>p.on).length}}
function sopRecapHtml(){const td=today(),last=td===SOP_Z&&sopOn(),after=td>SOP_Z&&td<=dayShift(SOP_Z,7)&&!(S.prof&&S.prof.sopr)&&!sopOffAt();if(!last&&!after)return '';const s=sopStats(),pa=sopPartner();if(after&&!s.n)return '';
 return `<section class="soprecap" aria-labelledby="sopRecH"><div class="sopband">${sopLights()}<div class="soph"><h3 id="sopRecH">${last?'Letzter Tag in Sopotnia':'Das war Sopotnia'}</h3>${after?`<button class="glink" data-sop="recapok">Ausblenden</button>`:''}</div></div>
 ${sopArt(after)}<ul class="sopnum" role="list"><li><b>${s.act}</b><span>aktive Tage</span></li>${sopStrongN()?`<li><b>${sopStrongN()}</b><span>Tagesziele</span></li>`:''}<li><b>${s.tr}</b><span>Hütten-Trainings</span></li><li><b>${fmt(s.out)}</b><span>Minuten draußen</span></li><li><b>${s.st}</b><span>Treppen-Runden</span></li></ul>
 <p class="sopcap">${after?`Zusammen ${s.n} von ${SOP_DAYS.length} Teilen gemalt. `:''}${last?'Ab morgen läuft Duo wieder wie zu Hause.':'Duo läuft wieder wie zu Hause.'} Ziel, Plan und Serie sind noch da.</p></section>`}

/* ===================== DIALOGE: Willkommen, Info, Festessen ===================== */
const sopEl=(()=>{const d=document.createElement('div');d.id='sop';d.className='sopdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div id="sopBody"></div><div id="sopDlgLive" class="sr" role="status" aria-live="polite"></div>';document.body.appendChild(d);return d})();
const sopBody=sopEl.firstElementChild;
/* Hintergrund für Screenreader und Tastatur stilllegen, solange der Dialog offen ist */
function sopInert(on){[...document.body.children].forEach(e=>{if(e===sopEl||e.tagName==='SCRIPT')return;if(on){if(!e.inert){e.inert=true;e.dataset.sopi='1'}}else if(e.dataset.sopi){e.inert=false;delete e.dataset.sopi}})}
let sopBack='';/* Selektor des Auslösers – der Knopf selbst wird beim Neuzeichnen ersetzt */
function sopOpen(kind){sopBack=kind==='food'?'.sopfood':'.sopmark';sopSheet={kind,size:'n',last:null};sopRender();
 /* Überschrift fokussieren, ohne zu scrollen: VoiceOver liest von oben, auf kleinen Geräten bleibt das Bild sichtbar */
 setTimeout(()=>{const h=document.getElementById('sopT');if(h)try{h.focus({preventScroll:true})}catch(e){}},40)}
function sopClose(){const k=sopSheet&&sopSheet.kind;sopSheet=null;sopRender();if(k==='welcome'&&!(S.prof&&S.prof.sopw))sopSet('sopw',1);sopFocus(sopBack||'.sopmark');sopBack=''}
const SOP_IC={dumb:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',tree:'<path d="M12 3 L7 10 H9.5 L5 16.5 H19 L14.5 10 H17 Z"/><path d="M12 16.5 V21"/>',
 eat:'<path d="M7 3v8a3 3 0 0 0 3 3v7M10 3v6M13 3v8"/><path d="M17 21V3c2 1 3 4 3 7h-3"/>',pic:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/>'};
const sopIc=k=>`<svg class="sopic" viewBox="0 0 24 24" aria-hidden="true">${SOP_IC[k]}</svg>`;
/* Schwanger-Modus: was beim Bewegen gilt, mit den üblichen Abbruchzeichen */
function sopPregHtml(long){if(!sopPreg())return '';
 return `<p class="soppreg"><b>Schwanger-Modus bleibt an.</b> Treppe im Gehtempo mit Hand am Geländer, nichts über Kopf, nichts flach auf dem Rücken, die Scheibe ist nie Pflicht.${long?' So anstrengen, dass du noch in ganzen Sätzen sprechen kannst. Trinken, nicht überhitzen. Sofort aufhören und ärztlich abklären bei Blutung, Flüssigkeitsabgang, hartem Bauch oder Wehen, Schwindel, Atemnot, Brustschmerz, Wadenschmerz oder starkem Kopfschmerz. Die App ersetzt nicht die Absprache mit Hebamme oder Ärztin.':' Mit Hebamme oder Ärztin absprechen.'}</p>`}
function sopWelcomeHtml(){return `<div class="sopw">${sopLights()}<div class="sopwart"><img src="icons/sopotnia.webp" width="900" height="585" alt="Verschneites Blockhaus mit Lichterkette. Davor eine graue Katze mit Weihnachtsmütze und ein Hund mit Rentiergeweih."><div class="sopflakes" aria-hidden="true">${[...Array(14)].map((_,i)=>`<i style="left:${(i*7.3+3)%100}%;animation-delay:${(i*.23%1.6).toFixed(2)}s"></i>`).join('')}</div></div>
 <div class="sopwb"><p class="sopdate">22.12. – 03.01.</p><h2 id="sopT" tabindex="-1">Willkommen in Sopotnia${S.prof&&S.prof.name?', '+esc(S.prof.name):''}</h2>
 <p class="soplead">Duo ist auf Hütte umgestellt. Das Ziel: fitter zurückkommen.</p>
 <ul class="sopl" role="list"><li>${sopIc('dumb')}<div><b>Training mit dem, was da ist</b><span>${sopPreg()?'Treppe, Stuhl, Wand':'Treppe, Stuhl, 10-kg-Scheibe'}. ${sopRange()}.</span></div></li>
 <li>${sopIc('tree')}<div><b>${sopGoalTxt().replace(/^./,c=>c.toUpperCase())} am Tag</b><span>Schritte von der Uhr, Training, ${sopOutG()} Minuten Wald, ${sopStG()} Treppen-Runden. ${sopPreg()?'In deinem Tempo.':'In Woche 2 zieht das Training an.'}</span></div></li>
 <li>${sopIc('eat')}<div><b>Essen im Blick</b><span>Kalorien zählen weiter, mit Urlaubs-Rahmen. An Festtagen gibt es einen Bonus. Festessen mit einem Tipp.</span></div></li>
 <li>${sopIc('pic')}<div><b>Ein Bild für euch zwei</b><span>Jeder aktive Tag malt ein Stück. Mit Smartie und Nero.</span></div></li></ul>
 ${sopPregHtml(false)}
 <button class="primary" data-sop="go">Los geht's</button>
 <button class="glink" data-sop="off">Lieber wie immer</button>
 <p class="sopfine">Nichts geht verloren. Ab dem 04.01. läuft alles wie vorher.</p></div></div>`}
function sopInfoHtml(){const on=sopOn(),left=sopLeft(),s=sopSun(today()),preg=sopPreg();
 return `<div class="sops"><div class="sopsh">${sopLights()}<h2 id="sopT" tabindex="-1">Sopotnia-Modus</h2><button class="sopx" data-sop="close" aria-label="Schließen">✕</button></div>
 <p class="soplead">${on?(left>0?`Noch ${left} ${left===1?'Tag':'Tage'}, bis zum 03.01.`:'Heute ist der letzte Tag.'):'Der Modus ist aus.'} Danach läuft Duo von selbst wieder wie zu Hause.</p>
 <h3>Das ist anders</h3><ul class="sopul"><li>Training: drei Hütten-Trainings mit Treppe, Stuhl und 10-kg-Scheibe${preg?' – für dich ohne Scheibe':''}. Zählt wie Studio.</li>
 <li>Aktiver Tag: Schritte-Ziel, Training, ${sopOutG()} Minuten draußen oder ${sopStG()} Treppen-Runden – eins malt das Bild. Tagesziel: ${sopGoalTxt()} (+10). Die Schritte kommen von der Uhr. Ein Kurz-Workout zählt wie ein Training.</li>
 <li>${preg?'Dein Training bleibt im gleichen Takt, der Sprechtest gilt.':'Ab dem 29.12. läuft Woche 2: länger arbeiten, kürzer pausieren.'}</li>
 <li>Essen: Kalorien zählen weiter. ${preg?'Dein Rahmen: bis 10 % über dem Ziel, ohne Untergrenze.':'Rahmen: 10 % unter dem Ziel bis zum Ziel. Am 24., 25., 26. und 31.12. gibt es einen Festtags-Bonus von 10 % obendrauf.'}</li>
 <li>${preg?'Serien: Ruhetage kosten nichts.':'Serien: Das Wochenziel bleibt, Hütten-Trainings zählen wie Studio. Festtage unterbrechen die Alkoholfrei-Serie nicht.'}</li>
 <li>Waldbild: Ein aktiver Tag von einem von euch malt ein Teil. 24.12. und 31.12. sind geschenkt.</li></ul>
 <h3>Draußen</h3><ul class="sopul"><li>Heute hell von ${sopHm(s.up)} bis ${sopHm(s.down)} Uhr. Im Tal wird es früher dunkel.</li><li>Feste Sohle, Mütze, Handschuhe. Handy geladen mitnehmen.</li>
 <li>Zu zweit gehen oder sagen, wohin. Umkehrzeit ausmachen.</li><li>Bei Glatteis drinnen bleiben: Treppe oder Hütten-Training.</li></ul>
 ${sopPregHtml(true)}${preg?`<p class="soppreg"><b>Essen im Schwanger-Modus:</b> Fisch und Pilze durchgegart. Roh gereiften Hering, Räucherfisch, rohes Ei (Mayonnaise, Cremes) und Alkohol besser auslassen, Mohn-Gerichte in kleinen Portionen. Die Hinweise stehen auch an den Gerichten.</p>`:''}
 <div class="sopact">${on?`<button class="ghostb" data-sop="off">Modus beenden</button>`:sopIn(today())?`<button class="primary" data-sop="on">Modus wieder einschalten</button>`:''}<button class="primary" data-sop="close">Schließen</button></div></div>`}
function sopFoodHtml(){const sz=sopSheet.size,k=(SOP_SIZE.find(x=>x[0]===sz)||SOP_SIZE[1])[2],preg=sopPreg(),fest=sopFest(today());
 return `<div class="sops"><div class="sopsh">${sopLights()}<h2 id="sopT" tabindex="-1">Festessen eintragen</h2><button class="sopx" data-sop="close" aria-label="Schließen">✕</button></div>
 <p class="soplead">Antippen trägt ein. Grobe Schätzwerte${fest?' – heute gilt der Festtags-Rahmen':''}.</p>
 ${preg?`<p class="soppreg"><b>Im Schwanger-Modus:</b> Fisch, Fleisch und Pilze durchgegart, kein Alkohol. Rohwurst, rohen Schinken, Räucherfisch und Rohmilchkäse besser auslassen. Hinweise stehen an den Gerichten. Im Zweifel Hebamme oder Ärztin fragen.</p>`:''}
 <div class="sopsize" role="group" aria-label="Portion">${SOP_SIZE.map(([v,l])=>`<button data-sop="size" data-v="${v}" aria-pressed="${sz===v}">${l}</button>`).join('')}</div>
 <p class="soplast"${sopSheet.last?'':' hidden'}><span>${sopSheet.last?esc(sopSheet.last.name)+' eingetragen.':''}</span><button class="glink" data-sop="foodundo">Zurücknehmen</button></p>
 <ul class="sopfl" role="list">${SOP_FOOD.map(f=>{const pg=preg&&SOP_FOOD_PG[f[0]];return `<li><button data-sop="eat" data-v="${f[0]}"><span><b${f[8]?' lang="pl"':''}>${esc(f[1])}</b><small>${esc(f[2])}${k===1?'':k<1?', kleiner':', größer'}</small>${pg?`<small class="soppg">${esc(pg)}</small>`:''}</span><em><span aria-hidden="true">≈ ${fmt(Math.round(f[4]*k))} kcal</span><span class="sr">, etwa ${Math.round(f[4]*k)} Kilokalorien, </span><small>${Math.round(f[5]*k)} g Eiweiß</small><span class="sr">, eintragen</span></em></button></li>`}).join('')}</ul>
 <div class="sopact"><button class="primary" data-sop="close">Fertig</button></div></div>`}
function sopRender(){if(!sopSheet){sopEl.className='sopdlg';sopBody.innerHTML='';document.documentElement.classList.remove('sopopen');sopInert(false);return}
 const k=sopSheet.kind,sc=sopBody.firstElementChild?sopBody.firstElementChild.scrollTop:0;sopEl.className='sopdlg on '+k;sopEl.setAttribute('aria-labelledby','sopT');document.documentElement.classList.add('sopopen');sopInert(true);
 sopBody.innerHTML=k==='welcome'?sopWelcomeHtml():k==='food'?sopFoodHtml():sopInfoHtml();if(sopBody.firstElementChild)sopBody.firstElementChild.scrollTop=sc}
/* Fokus bleibt im Dialog; Escape schließt */
document.addEventListener('keydown',ev=>{if(!sopSheet)return;if(ev.key==='Escape'){ev.preventDefault();sopClose();return}if(ev.key!=='Tab')return;
 const f=[...sopEl.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')].filter(e=>!e.disabled&&e.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
 if(ev.shiftKey&&(document.activeElement===a||!f.includes(document.activeElement))){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&document.activeElement===z){ev.preventDefault();a.focus()}else if(!sopEl.contains(document.activeElement)||document.activeElement.id==='sopT'){ev.preventDefault();(ev.shiftKey?z:a).focus()}});
document.addEventListener('click',ev=>{if(ev.target===sopEl&&sopSheet&&sopSheet.kind!=='welcome'){sopClose();return}const b=ev.target.closest('[data-sop]');if(!b)return;const a=b.dataset.sop;
 if(a==='info'||a==='food')sopOpen(a);
 else if(a==='close'||a==='go')sopClose();
 else if(a==='off'){sopSet('sopoff',today());if(!S.prof.sopw)S.prof.sopw=1;sopSheet=null;sopRender();if(typeof homeNext==='function')day=lastDay()?DAYS[lastDay()].nx:'push';render();toast('Sopotnia-Modus ist aus','Wieder einschalten: Mehr → Sopotnia-Modus');sopFocus('.sopset [data-sop=on], main h1')}
 else if(a==='on'){sopSet('sopoff',undefined);sopSheet=null;sopRender();render();toast('Sopotnia-Modus ist an','Bis zum 03.01.');sopFocus('.sopset [data-sop=off], .sopmark')}
 else if(a==='walk')sopWalk(+b.dataset.v);
 else if(a==='stair')sopStair();
 else if(a==='undo')sopUndoLast();
 else if(a==='size'){sopSheet.size=b.dataset.v;sopRender();sopFocus(`#sop [data-sop=size][data-v="${b.dataset.v}"]`)}
 else if(a==='eat'){const v=b.dataset.v;sopFoodAdd(v);sopFocus(`#sop [data-sop=eat][data-v="${v}"]`)}
 else if(a==='foodundo'){sopFoodUndo();sopFocus('#sop [data-sop=size][aria-pressed=true]')}
 else if(a==='recapok'){sopSet('sopr',1);render();sopFocus('main h1')}});
/* Einstellungen (Mehr): Schalter, sichtbar ab jetzt bis kurz nach der Reise */
function sopSettingsHtml(){const td=today();if(td>dayShift(SOP_Z,7))return '';const on=sopDayOn(td),before=td<SOP_A;
 return `<section class="meal sopset" style="margin-top:24px"><header><h3>Sopotnia-Modus</h3><span>${before?(sopOffAt()?'abgewählt':'startet am 22.12.'):on?'an bis 03.01.':sopIn(td)?'aus':'vorbei'}</span></header>
 <p class="tip" style="padding:0 0 10px">22.12. bis 03.01.: Hütten-Training mit Treppe, Stuhl und 10-kg-Scheibe, Waldrunden, Festessen-Schnellwahl, Waldbild. Danach läuft alles wie vorher.</p>
 <div class="actions">${sopOffAt()?`<button data-sop="on">${before?'Doch mitmachen':'Wieder einschalten'}</button>`:`<button data-sop="off">${before?'Nicht mitmachen':'Modus beenden'}</button>`}${on?`<button data-sop="info">Was ist anders?</button>`:''}</div></section>`}
/* Willkommen: einmal, beim ersten Öffnen im Zeitraum (nicht während Einrichtung, Training oder offenem Eingabefenster) */
function sopMaybeWelcome(){if(sopSheet||!sopOn()||(S.prof&&S.prof.sopw))return;if(typeof profOK==='function'&&!profOK())return;if(typeof obOpen!=='undefined'&&obOpen)return;
 if(document.querySelector('.wo.on,.gym.on')||(typeof sheet!=='undefined'&&sheet))return;view='home';sopOpen('welcome')}
{const _r=render;render=function(){_r();sopSplash();sopMaybeWelcome()}}

/* Beim Öffnen in der Sopotnia-Zeit: kurz das weihnachtliche Logo (einmal je App-Start, nicht vor dem Willkommen) */
let sopSplashed=false;
function sopSplash(){if(sopSplashed)return;sopSplashed=true;try{if(!sopOn()||!(S.prof&&S.prof.sopw))return;const e=document.createElement('div');e.className='sopsplash';e.setAttribute('aria-hidden','true');e.innerHTML='<img src="icons/xmas-512.png" width="220" height="220" alt="">';document.body.appendChild(e);
 const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;setTimeout(()=>e.classList.add('out'),calm?600:900);setTimeout(()=>e.remove(),calm?650:1400)}catch(x){}}
