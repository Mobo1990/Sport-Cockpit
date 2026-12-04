/* Duo – Muskelaufbau zu Hause: gezielt Po, Bauch, Beine, Rücken, Nacken & Schultern (Anfänger/Fortgeschritten, 10 oder 20 min).
   Dazu für alle Timer-Workouts: Knopf „Alternative“ (gleichwertige, schonendere Übung, gleiche Zeit), Schwanger-Modus (S.prof.preg)
   und Mobility-Varianten. Recherche: Alive-App (Übung im Training tauschen), NTC (Stufen), ACOG/NASM/ACE (Schwangerschaft:
   nicht lange flach auf Rücken oder Bauch, keine Crunches, keine Sprünge, Stütz erhöht/auf Knien), Nacken: Kinn zurückziehen und
   isometrisches Halten (~6–10 s), Schulterblätter zusammen. 20 min zählen als Krafteinheit, 10 min als Kurz-Workout (+10). */
'use strict';
/* Neue Strichmännchen (Feld 200×140, Boden y=122; Seitenansicht schaut nach rechts) */
{const M=MOVES,F=MV_FLOOR,Q={head:[148,84],neck:[136,90],hip:[86,90],elbow:[136,106],hand:[138,F],knee:[84,F],foot:[58,F]},
 CHAIR=x=>[`${x},92 ${x+30},92`,`${x+4},92 ${x+4},121`,`${x+26},92 ${x+26},121`,`${x+2},92 ${x+2},56`],
 FR={head:[100,20],neck:[100,34],hip:[100,72],kneeL:[96,97],footL:[94,F],kneeR:[104,97],footR:[106,F]},
 ST={head:[100,20],neck:[100,34],hip:[98,72],knee:[100,97],foot:[100,F]},
 strip=(k,o)=>{const b={...M[k]};delete b.load;return{...b,...o}};
 Object.assign(M,{
 'Vierfüßler-Strecken':{dur:3.4,hold:true,poses:[Q,{...Q,elbowL:[136,106],handL:[138,F],elbowR:[160,88],handR:[182,86],kneeR:[84,F],footR:[58,F],kneeL:[60,90],footL:[34,88]}]},
 'Vierfüßler-Schweben':{dur:3,hold:true,poses:[Q,{...Q,hip:[86,84],knee:[86,110],foot:[60,F]}]},
 'Bein nach hinten':{dur:2.2,poses:[Q,{...Q,kneeR:[84,F],footR:[58,F],kneeL:[62,78],footL:[60,52]}]},
 'Oberkörper aufdrehen':{dur:4,hold:true,poses:[Q,{...Q,head:[140,78],elbowR:[128,66],handR:[126,42]}]},
 'Innenschenkel-Wippen':{dur:3.2,poses:[{...Q,kneeR:[106,118],footR:[130,F]},{...Q,head:[128,96],neck:[118,100],hip:[66,104],kneeR:[100,118],footR:[130,F],kneeL:[84,F],footL:[58,F]}]},
 'Schmetterling':{dur:5,hold:true,poses:[{head:[100,58],neck:[100,72],hip:[100,112],kneeL:[72,104],footL:[96,118],kneeR:[128,104],footR:[104,118],elbowL:[88,94],handL:[96,114],elbowR:[112,94],handR:[104,114]},
  {head:[100,66],neck:[100,80],hip:[100,112],kneeL:[66,114],footL:[96,118],kneeR:[134,114],footR:[104,118],elbowL:[86,100],handL:[96,116],elbowR:[114,100],handR:[104,116]}]},
 'Po-Dehnung im Sitzen':{dur:5,hold:true,props:CHAIR(66),poses:[{head:[94,38],neck:[94,52],hip:[86,90],elbow:[104,70],hand:[118,82],kneeL:[118,92],footL:[118,F],kneeR:[130,84],footR:[110,88]},
  {head:[120,48],neck:[110,58],hip:[86,90],elbow:[118,76],hand:[126,86],kneeL:[118,92],footL:[118,F],kneeR:[130,84],footR:[110,88]}]},
 'Taube':{dur:5,hold:true,poses:[{head:[122,58],neck:[116,72],hip:[100,108],elbow:[124,100],hand:[130,F],kneeR:[130,120],footR:[110,F],kneeL:[70,120],footL:[40,F]},
  {head:[146,96],neck:[130,98],hip:[100,110],elbow:[150,112],hand:[166,120],kneeR:[130,120],footR:[110,F],kneeL:[70,120],footL:[40,F]}]},
 'Nackendehnung':{dur:5,hold:true,poses:[{...FR,elbowL:[92,54],handL:[90,72],elbowR:[108,54],handR:[110,72]},{...FR,head:[88,24],elbowL:[78,22],handL:[90,10],elbowR:[110,54],handR:[112,72]}]},
 'Seitdehnung':{dur:5,hold:true,poses:[{...FR,elbowL:[92,54],handL:[90,72],elbowR:[108,54],handR:[110,72]},{...FR,head:[84,24],neck:[90,36],spine:[94,56],elbowL:[84,54],handL:[88,70],elbowR:[100,10],handR:[80,2]}]},
 'Unterarmstütz auf Knien':{dur:3,poses:[{head:[146,92],neck:[136,98],hip:[92,108],knee:[68,F],foot:[46,108],elbow:[136,F],hand:[156,F]},{head:[146,91],neck:[136,97],hip:[92,106],knee:[68,F],foot:[46,108],elbow:[136,F],hand:[156,F]}]},
 'Seitstütz auf Knien':{dur:3,poses:[{head:[146,70],neck:[136,78],hip:[96,104],knee:[72,120],foot:[52,104],elbowL:[136,F],handL:[154,F],elbowR:[126,58],handR:[120,38]},
  {head:[146,68],neck:[136,76],hip:[96,100],knee:[72,120],foot:[52,104],elbowL:[136,F],handL:[154,F],elbowR:[126,56],handR:[120,36]}]},
 'Stütz am Sofa':{dur:3,props:['150,94 196,94 196,121'],poses:[{head:[158,70],neck:[148,78],hip:[100,100],knee:[70,111],foot:[40,F],elbow:[160,94],hand:[180,94]},{head:[158,69],neck:[148,77],hip:[100,98],knee:[70,110],foot:[40,F],elbow:[160,94],hand:[180,94]}]},
 'Liegestütze auf Knien':{dur:2,poses:[{head:[150,66],neck:[140,74],hip:[94,104],knee:[70,F],foot:[48,108],elbow:[140,98],hand:[140,F]},{head:[151,98],neck:[140,104],hip:[94,112],knee:[70,F],foot:[48,108],elbow:[124,104],hand:[140,F]}]},
 'Wand-Liegestütze':{dur:2.2,wall:160,poses:[{head:[142,30],neck:[134,40],hip:[112,74],knee:[104,98],foot:[96,F],elbow:[148,44],hand:[159,40]},{head:[149,32],neck:[141,42],hip:[116,76],knee:[106,99],foot:[96,F],elbow:[146,58],hand:[159,40]}]},
 'Kniebeuge mit Armen hoch':{dur:2.2,poses:[{...ST,elbow:[110,22],hand:[116,6]},{head:[100,46],neck:[96,58],hip:[78,92],knee:[110,94],foot:[100,F],elbow:[110,44],hand:[122,30]}]},
 'Knie zum Ellbogen im Stand':{dur:1.6,poses:[{...FR,elbowL:[80,26],handL:[94,18],elbowR:[120,26],handR:[106,18]},{...FR,head:[104,24],neck:[102,38],kneeL:[96,97],footL:[94,F],kneeR:[92,72],footR:[106,96],elbowL:[92,58],handL:[96,30],elbowR:[120,30],handR:[106,22]}]},
 'Ausfallschritt mit Halt':{...M['Ausfallschritte'],props:['144,60 144,121'],poses:M['Ausfallschritte'].poses.map((p,i)=>({...p,elbow:[122,i?72:56],hand:[144,i?80:64]}))},
 'Muschel':{dur:2.4,poses:[{head:[46,106],neck:[58,110],hip:[100,114],elbowL:[60,120],handL:[50,121],elbowR:[80,108],handR:[96,110],kneeL:[132,112],footL:[118,121],kneeR:[132,108],footR:[118,118]},
  {head:[46,106],neck:[58,110],hip:[100,114],elbowL:[60,120],handL:[50,121],elbowR:[80,108],handR:[96,110],kneeL:[132,112],footL:[118,121],kneeR:[122,84],footR:[118,117]}]},
 'Breite Kniebeugen':{dur:2.4,poses:[{...FR,kneeL:[86,97],footL:[76,F],kneeR:[114,97],footR:[124,F],elbowL:[92,52],handL:[100,58],elbowR:[108,52],handR:[100,58]},
  {head:[100,40],neck:[100,54],hip:[100,92],kneeL:[74,100],footL:[76,F],kneeR:[126,100],footR:[124,F],elbowL:[92,72],handL:[100,78],elbowR:[108,72],handR:[100,78]}]},
 'Wandsitzen':{dur:3,wall:60,poses:[{head:[68,38],neck:[68,52],hip:[70,90],knee:[104,90],foot:[104,F],elbow:[78,72],hand:[96,86]},{head:[68,39],neck:[68,53],hip:[70,91],knee:[104,91],foot:[104,F],elbow:[78,73],hand:[96,87]}]},
 'Wadenheben':strip('gym:waden',{}),
 'Hüftbeugen im Stand':{dur:2.6,poses:[{...ST,elbow:[112,28],hand:[104,24]},{head:[144,52],neck:[132,56],hip:[88,74],knee:[98,97],foot:[100,F],elbow:[140,38],hand:[136,48]}]},
 'Y-Heben vorgebeugt':{dur:2.4,poses:[{head:[132,40],neck:[120,46],hip:[82,70],knee:[88,96],foot:[86,F],elbow:[122,66],hand:[124,86]},{head:[132,40],neck:[120,46],hip:[82,70],knee:[88,96],foot:[86,F],elbow:[142,38],hand:[162,30]}]},
 'Wandengel':{dur:3,poses:[{...FR,elbowL:[76,40],handL:[74,20],elbowR:[124,40],handR:[126,20]},{...FR,elbowL:[84,14],handL:[78,0],elbowR:[116,14],handR:[122,0]}]},
 'Kinn zurückziehen':{dur:3,hold:true,poses:[{...ST,head:[106,20],elbow:[100,54],hand:[100,72]},{...ST,head:[96,21],elbow:[100,54],hand:[100,72]}]},
 'Nacken-Halten vorn':{dur:3,hold:true,poses:[{...ST,elbow:[100,54],hand:[100,72]},{...ST,head:[102,20],elbow:[126,36],hand:[112,16]}]},
 'Nacken-Halten seitlich':{dur:3,hold:true,poses:[{...FR,elbowL:[92,54],handL:[90,72],elbowR:[108,54],handR:[110,72]},{...FR,head:[98,20],elbowL:[76,26],handL:[88,18],elbowR:[108,54],handR:[110,72]}]},
 'Nacken-Halten hinten':{dur:3,hold:true,poses:[{...ST,elbow:[100,54],hand:[100,72]},{...ST,head:[98,20],elbow:[84,24],hand:[92,12]}]},
 'Schulterblätter zusammen':{dur:2.4,poses:[{...ST,elbow:[106,52],hand:[118,44]},{...ST,neck:[102,34],head:[103,20],elbow:[88,54],hand:[104,46]}]},
 'Bein nach hinten im Stand':{dur:2.2,wall:154,poses:[{...ST,elbow:[124,50],hand:[152,52]},{...ST,kneeR:[100,97],footR:[100,F],kneeL:[82,94],footL:[62,108],elbow:[124,50],hand:[152,52]}]},
 'Seitliches Beinheben im Stand':{dur:2,poses:[{...FR,elbowL:[92,54],handL:[90,72],elbowR:[108,54],handR:[110,72]},{...FR,head:[96,20],neck:[97,34],kneeR:[114,96],footR:[132,114],elbowL:[92,54],handL:[90,72],elbowR:[108,54],handR:[110,72]}]},
 'Rückenlage-Strecken':{dur:3,poses:[{head:[46,112],neck:[58,114],hip:[100,116],elbow:[64,96],hand:[66,78],knee:[100,94],foot:[122,94]},
  {head:[46,112],neck:[58,114],hip:[100,116],elbowL:[44,100],handL:[28,104],elbowR:[64,96],handR:[66,78],kneeL:[100,94],footL:[122,94],kneeR:[124,110],footR:[150,112]}]}});
 const A={'Breite Kniebeugen mit Rucksack':'Breite Kniebeugen','Hüftbeugen mit Rucksack':'Hüftbeugen im Stand','Wadenheben mit Halt':'Wadenheben','Wadenheben einbeinig':'Wadenheben',
  'Po-Heben einbeinig':'Hip Thrust am Sofa','Rudern einarmig':'gym:rudern','Schulterdrücken mit Flaschen':'gym:schulter','Arme beugen mit Flaschen':'gym:curl','Seitschritte im Stand':'Step-Jacks'};
 for(const [n,k] of Object.entries(A))if(M[k]&&!M[n])M[n]=strip(k,{});
 /* Gedehnte Stelle anzeigen */
 const P=(k,o)=>M[k]&&Object.assign(M[k],o);
 P('Oberkörper aufdrehen',{hl:['torso'],feel:'Oberer Rücken, Drehung der Wirbelsäule'});P('Innenschenkel-Wippen',{hl:[['hip','kneeR']],feel:'Innenseite Oberschenkel'});
 P('Schmetterling',{hl:[['hip','kneeL'],['hip','kneeR']],feel:'Innenseite Oberschenkel, Hüfte'});P('Po-Dehnung im Sitzen',{hl:[['hip','kneeR']],feel:'Po und äußere Hüfte'});
 P('Taube',{hl:[['hip','kneeR']],feel:'Po und Hüfte des vorderen Beins'});P('Nackendehnung',{feel:'Seitlicher Nacken'});P('Seitdehnung',{hl:['torso'],feel:'Seitlicher Rumpf'})}

/* Alternativen: gleicher Muskel, schonender, gleiche Zeit. p:1 = im Schwanger-Modus automatisch tauschen
   (flach auf Rücken/Bauch, Crunch-Bewegung, Sprünge, voller Stütz, wackliger Stand). */
const ALT={
 'Unterarmstütz':{n:'Stütz am Sofa',r:'erhöht, weniger Druck auf den Bauch',h:'Unterarme aufs Sofa, Körper eine Linie, Bauch fest.',p:1},
 'Unterarmstütz auf Knien':{n:'Stütz am Sofa',r:'erhöht, leichter',h:'Unterarme aufs Sofa, Körper eine Linie, Bauch fest.'},
 'Crunches':{n:'Vierfüßler-Strecken',r:'ohne Rückenlage, ohne Crunch',h:'Vierfüßler, Arm und Gegenbein lang, kurz halten, Seiten im Wechsel.',p:1},
 'Beinheben':{n:'Vierfüßler-Schweben',r:'ohne Rückenlage',h:'Vierfüßler, Knie 2 cm vom Boden heben und halten.',p:1},
 'Rückenlage-Strecken':{n:'Vierfüßler-Strecken',r:'ohne Rückenlage',h:'Vierfüßler, Arm und Gegenbein lang, kurz halten, Seiten im Wechsel.',p:1},
 'Seitstütz':{n:'Seitstütz auf Knien',r:'kürzerer Hebel, leichter',h:'Unteres Knie bleibt am Boden, Hüfte hoch.',p:1},
 'Mountain Climbers':{n:'Knie zum Ellbogen im Stand',r:'im Stand, ohne Stütz',h:'Im Stand Knie zum Gegen-Ellbogen, zügig im Wechsel.',p:1},
 'Hampelmänner':{n:'Step-Jacks',r:'ohne Sprung, leise',h:'Ohne Sprung: abwechselnd seitlich raustippen, Arme hoch.',p:1,k:1},
 'Burpees':{n:'Kniebeuge mit Armen hoch',r:'ohne Sprung, ohne Boden',h:'Tief in die Hocke, beim Hochkommen Arme nach oben.',p:1,k:1},
 'Liegestütze':{n:'Wand-Liegestütze',r:'im Stand, leichter',h:'Hände an die Wand, Brust zur Wand, Körper eine Linie.',p:1},
 'Liegestütze auf Knien':{n:'Wand-Liegestütze',r:'im Stand, leichter',h:'Hände an die Wand, Brust zur Wand, Körper eine Linie.',p:1},
 'Liegestütze mit Po hoch':{n:'Schulterdrücken mit Flaschen',r:'im Stand, Kopf oben',h:'Im Stand volle Flaschen über den Kopf drücken.',p:1},
 'Glute Bridges':{n:'Po-Heben am Sofa',r:'Oberkörper erhöht statt flach',h:'Schultern erhöht ans Sofa – nicht flach liegen. Hüfte hoch.',p:1},
 'Po-Heben am Boden':{n:'Po-Heben am Sofa',r:'Oberkörper erhöht statt flach',h:'Schultern erhöht ans Sofa – nicht flach liegen. Hüfte hoch.',p:1},
 'Fersen ranziehen (Handtuch)':{n:'Hüftbeugen im Stand',r:'im Stand statt Rückenlage',h:'Hände an den Kopf, Po weit nach hinten, Rücken gerade.',p:1},
 'Superman':{n:'Vierfüßler-Strecken',r:'ohne Bauchlage',h:'Vierfüßler, Arm und Gegenbein lang, kurz halten.',p:1},
 'Rücken heben in Bauchlage':{n:'Vierfüßler-Strecken',r:'ohne Bauchlage',h:'Vierfüßler, Arm und Gegenbein lang, kurz halten.',p:1},
 'Arme heben in Bauchlage':{n:'Y-Heben vorgebeugt',r:'im Stand statt Bauchlage',h:'Im Stand vorgebeugt, Arme als Y nach vorn oben heben.',p:1},
 'Kniebeugen':{n:'Stuhl-Kniebeugen',r:'knieschonend, mit Halt',h:'Nur bis zum Stuhl absetzen, wieder aufstehen.',k:1},
 'Kniebeugen mit Rucksack':{n:'Stuhl-Kniebeugen',r:'knieschonend, ohne Last',h:'Ohne Rucksack, nur bis zum Stuhl absetzen.',k:1},
 'Breite Kniebeugen':{n:'Stuhl-Kniebeugen',r:'knieschonend, mit Halt',h:'Füße breit, nur bis zum Stuhl absetzen.',k:1},
 'Breite Kniebeugen mit Rucksack':{n:'Breite Kniebeugen',r:'ohne Last',h:'Ohne Rucksack, Füße breit, Knie nach außen.'},
 'Wandsitzen':{n:'Po-Heben am Sofa',r:'knieschonend',h:'Schultern ans Sofa, Hüfte hoch, oben Po fest.',k:1},
 'Ausfallschritte':{n:'Stuhl-Kniebeugen',r:'stabiler, knieschonend',h:'Nur bis zum Stuhl absetzen, wieder aufstehen.'},
 'Ausfallschritt mit Halt':{n:'Bein nach hinten im Stand',r:'knieschonend, mit Halt',h:'An der Wand festhalten, Bein gestreckt nach hinten, Po fest.',k:1},
 'Bulgarische Split-Squats':{n:'Ausfallschritt mit Halt',r:'beide Füße am Boden, stabiler',h:'An Stuhl oder Wand festhalten, kleiner Schritt.',p:1},
 'Ausfallschritt, Fuß auf dem Sofa':{n:'Ausfallschritt mit Halt',r:'beide Füße am Boden, stabiler',h:'An Stuhl oder Wand festhalten, kleiner Schritt.',p:1},
 'Auf die Stufe steigen':{n:'Ausfallschritt mit Halt',r:'ohne Stufe, mit Halt',h:'An Stuhl oder Wand festhalten, kleiner Schritt.'},
 'Wadenheben einbeinig':{n:'Wadenheben mit Halt',r:'beide Beine, mit Halt',h:'An der Wand festhalten, langsam hoch und runter.'},
 'Bein nach hinten':{n:'Bein nach hinten im Stand',r:'ohne Kniedruck, mit Halt',h:'An der Wand festhalten, Bein gestreckt nach hinten, Po fest.'},
 'Po-Heben einbeinig':{n:'Bein nach hinten im Stand',r:'leichter, mit Halt',h:'An der Wand festhalten, Bein gestreckt nach hinten, Po fest.'},
 'Po-Heben am Sofa':{n:'Breite Kniebeugen',r:'ohne Liegen',h:'Füße breit, Knie nach außen, oben Po fest.'},
 'Seitliches Beinheben':{n:'Muschel',r:'kürzerer Hebel, leichter',h:'Seitlich liegen, Knie gebeugt, oberes Knie öffnen.'},
 'Rudern mit Wasserflaschen':{n:'Schulterblätter zusammen',r:'ohne Gewicht, aufrecht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen.'},
 'Rudern einarmig':{n:'Schulterblätter zusammen',r:'ohne Gewicht, aufrecht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen, je Seite betont.'},
 'Y-Heben vorgebeugt':{n:'Wandengel',r:'aufrecht, Rücken an der Wand',h:'Rücken an die Wand, Arme von W nach Y schieben.'},
 'Wandengel':{n:'Schulterblätter zusammen',r:'kleinere Bewegung',h:'Ellbogen nach hinten, Schulterblätter fest zusammen.'},
 'Stuhl-Stütz':{n:'Wand-Liegestütze',r:'weniger Druck auf die Schultern',h:'Hände an die Wand, Ellbogen eng am Körper.'},
 'Schulterdrücken mit Flaschen':{n:'Wandengel',r:'ohne Gewicht',h:'Rücken an die Wand, Arme von W nach Y schieben.'},
 'Arme beugen mit Flaschen':{n:'Arme beugen mit Flaschen',r:'',h:''},
 'Nacken-Halten vorn':{n:'Kinn zurückziehen',r:'sanfter',h:'Kopf gerade nach hinten schieben, Doppelkinn, halten.'},
 'Nacken-Halten hinten':{n:'Kinn zurückziehen',r:'sanfter',h:'Kopf gerade nach hinten schieben, Doppelkinn, halten.'},
 'Nacken-Halten seitlich':{n:'Nackendehnung',r:'Dehnen statt Drücken',h:'Ohr sanft zur Schulter, ruhig atmen.'},
 'Vierfüßler-Schweben':{n:'Vierfüßler-Strecken',r:'Knie bleiben am Boden',h:'Vierfüßler, Arm und Gegenbein lang, kurz halten.'},
 'Taube':{n:'Po-Dehnung im Sitzen',r:'auf dem Stuhl, sanfter',h:'Auf dem Stuhl Knöchel aufs Knie, aufrecht nach vorn lehnen.'},
 'Weltbeste Dehnung':{n:'Hüftbeuger',r:'einfacher, knieschonend mit Kissen',h:'Kniestand, Kissen unters Knie, Hüfte nach vorn schieben.'}};
delete ALT['Arme beugen mit Flaschen'];
const pregOn=()=>!!S.prof&&S.prof.preg==='1';

/* Bereiche: [Name, Anleitung, einseitig] – Anfänger (a) und Fortgeschritten (f) */
const FO={
 po:{n:'Po',w:'Po und Hüfte',warm:['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],cool:[['Po-Dehnung im Sitzen',30,'Knöchel aufs Knie, aufrecht nach vorn lehnen.',1]],
  a:[['Po-Heben am Boden','Rückenlage, Füße nah am Po, Hüfte hoch, oben Po fest.'],['Bein nach hinten','Vierfüßler, Knie gebeugt, Fußsohle zur Decke drücken.',1],['Breite Kniebeugen','Füße breit, Knie nach außen, Po nach hinten.'],['Muschel','Seitlich liegen, Knie gebeugt, oberes Knie öffnen.',1],['Seitliches Beinheben','Seitlich liegen, oberes Bein gestreckt heben.',1],['Hüftbeugen im Stand','Hände an den Kopf, Po weit nach hinten, Rücken gerade.']],
  f:[['Po-Heben am Sofa','Schultern ans Sofa, Rucksack auf die Hüfte, wenn du magst. Oben 1 s halten.'],['Ausfallschritt, Fuß auf dem Sofa','Hinterer Fuß aufs Sofa, tief runter, vorderes Bein arbeitet.',1],['Breite Kniebeugen mit Rucksack','Rucksack vor der Brust, Füße breit, tief runter.'],['Po-Heben einbeinig','Schultern ans Sofa, ein Bein hoch, Hüfte hoch.',1],['Bein nach hinten','Vierfüßler, Fußsohle zur Decke, oben 1 s halten.',1],['Seitliches Beinheben','Seitlich liegen, Bein hoch, langsam ab.',1]]},
 bauch:{n:'Bauch',w:'Bauch und Rumpf',warm:['Katze-Kuh',40,'Rücken rund und hohl.'],cool:[['Kindhaltung',40,'Arme weit nach vorn, ruhig atmen.']],
  a:[['Unterarmstütz auf Knien','Knie am Boden, Körper bis zu den Knien eine Linie.'],['Rückenlage-Strecken','Rückenlage, Arme hoch, Arm und Gegenbein langsam strecken.'],['Seitstütz auf Knien','Unteres Knie am Boden, Hüfte hoch.',1],['Vierfüßler-Strecken','Vierfüßler, Arm und Gegenbein lang, kurz halten.'],['Vierfüßler-Schweben','Vierfüßler, Knie 2 cm vom Boden heben und halten.'],['Knie zum Ellbogen im Stand','Knie zum Gegen-Ellbogen, zügig im Wechsel.']],
  f:[['Unterarmstütz','Körper eine Linie, Bauch und Po fest.'],['Crunches','Langsam hoch, Blick zur Decke.'],['Seitstütz','Hüfte hoch, nicht durchhängen.',1],['Beinheben','Rücken bleibt am Boden, Beine langsam ab.'],['Mountain Climbers','Knie zügig zur Brust, Hüfte tief.'],['Rückenlage-Strecken','Langsam strecken, unterer Rücken bleibt am Boden.']]},
 beine:{n:'Beine',w:'Oberschenkel und Waden',warm:['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],cool:[['Quadrizepsdehnung',30,'Ferse zum Po, an der Wand festhalten.',1]],
  a:[['Stuhl-Kniebeugen','Bis zum Stuhl absetzen, wieder aufstehen.'],['Wandsitzen','Rücken an die Wand, Knie im rechten Winkel, halten.'],['Ausfallschritt mit Halt','An Stuhl oder Wand festhalten, hinteres Knie Richtung Boden.',1],['Wadenheben','Langsam auf die Zehen, langsam ab.'],['Po-Heben am Boden','Rückenlage, Füße nah am Po, Hüfte hoch.'],['Seitschritte im Stand','Zügig seitlich tippen, Arme mit.']],
  f:[['Kniebeugen mit Rucksack','Rucksack vor der Brust, Po nach hinten, tief runter.'],['Ausfallschritt, Fuß auf dem Sofa','Hinterer Fuß aufs Sofa, tief runter.',1],['Wandsitzen','Rücken an die Wand, Knie im rechten Winkel, halten.'],['Auf die Stufe steigen','Unterste Stufe, ganz aufrichten, langsam runter.',1],['Wadenheben einbeinig','Ein Bein, an der Wand halten, ganz hoch.',1],['Breite Kniebeugen mit Rucksack','Füße breit, Rucksack vor der Brust.']]},
 ruecken:{n:'Rücken',w:'Oberer und unterer Rücken',warm:['Schulterkreisen',40,'Große Kreise vor und zurück.'],cool:[['Kindhaltung',40,'Arme weit nach vorn, ruhig atmen.']],
  a:[['Vierfüßler-Strecken','Vierfüßler, Arm und Gegenbein lang, kurz halten.'],['Rudern mit Wasserflaschen','Vorgebeugt, Rücken gerade, Flaschen zum Bauch ziehen.'],['Superman','Bauchlage, Arme und Beine leicht heben, kurz halten.'],['Hüftbeugen im Stand','Hände an den Kopf, Po nach hinten, Rücken gerade.'],['Y-Heben vorgebeugt','Vorgebeugt, Arme als Y nach vorn oben heben.'],['Schulterblätter zusammen','Ellbogen nach hinten, Schulterblätter fest zusammen.']],
  f:[['Rudern einarmig','Eine Hand auf dem Stuhl, Rucksack oder Flasche zur Hüfte ziehen.',1],['Rücken heben in Bauchlage','Arme und Beine heben, 2 s halten.'],['Hüftbeugen mit Rucksack','Rucksack vor der Brust, Po nach hinten, Rücken gerade.'],['Y-Heben vorgebeugt','Volle Flaschen in den Händen, Arme als Y heben.'],['Arme heben in Bauchlage','Bauchlage, Arme als Y heben, 2 s halten.'],['Rudern mit Wasserflaschen','Volle Flaschen, Ellbogen weit nach hinten.']]},
 nacken:{n:'Nacken & Schultern',w:'Nacken, Schultern, Haltung',warm:['Schulterkreisen',40,'Große Kreise vor und zurück.'],cool:[['Nackendehnung',25,'Ohr sanft zur Schulter, ruhig atmen.',1]],
  a:[['Kinn zurückziehen','Kopf gerade nach hinten schieben (Doppelkinn), 5 s halten, lösen.'],['Nacken-Halten vorn','Hand an die Stirn, Kopf dagegen drücken ohne Bewegung, 6 s halten, lösen.'],['Schulterblätter zusammen','Ellbogen nach hinten, Schulterblätter fest zusammen.'],['Nacken-Halten seitlich','Hand an die Schläfe, sanft dagegen drücken, 6 s halten.',1],['Wandengel','Rücken an die Wand, Arme von W nach Y schieben.'],['Y-Heben vorgebeugt','Vorgebeugt, Arme als Y nach vorn oben heben.']],
  f:[['Kinn zurückziehen','Doppelkinn, 10 s halten, lösen.'],['Nacken-Halten seitlich','Hand an die Schläfe, kräftig dagegen drücken, 10 s halten.',1],['Nacken-Halten hinten','Hände an den Hinterkopf, Kopf nach hinten drücken, 10 s halten.'],['Y-Heben vorgebeugt','Volle Flaschen in den Händen, Arme als Y heben.'],['Rudern mit Wasserflaschen','Volle Flaschen, Ellbogen weit nach hinten.'],['Schulterdrücken mit Flaschen','Im Stand Flaschen über den Kopf drücken.']]}};
FO.arme={n:'Arme & Brust',w:'Brust, Schultern, Arme',warm:['Schulterkreisen',40,'Große Kreise vor und zurück.'],cool:[['Brustdehnung',30,'Unterarm an die Wand, Oberkörper wegdrehen.',1]],
 a:[['Wand-Liegestütze','Hände an die Wand, Brust zur Wand, Körper eine Linie.'],['Arme beugen mit Flaschen','Ellbogen am Körper, volle Flaschen zu den Schultern.'],['Liegestütze auf Knien','Knie am Boden, Brust Richtung Boden.'],['Schulterdrücken mit Flaschen','Im Stand Flaschen über den Kopf drücken.'],['Stuhl-Stütz','Hände an die Stuhlkante, Ellbogen nach hinten beugen.'],['Stütz am Sofa','Unterarme aufs Sofa, Körper eine Linie halten.']],
 f:[['Liegestütze','Körper eine Linie, Brust bis knapp über den Boden.'],['Stuhl-Stütz','Füße weit weg, tief runter.'],['Liegestütze mit Po hoch','Po hoch, Kopf Richtung Boden – für die Schultern.'],['Arme beugen mit Flaschen','Volle Flaschen, langsam ablassen.'],['Schulterdrücken mit Flaschen','Volle Flaschen, ganz nach oben.'],['Unterarmstütz','Körper eine Linie, Bauch fest.']]};
/* Vorschlag: feste Reihenfolge (erst Po, Bauch, Beine …), der erste Bereich, der diese Woche noch fehlt */
const FO_ORDER=['po','bauch','beine','ruecken','arme','nacken'];
/* Stufe: einmal wählen, gilt für Fokus, Core und Zirkel. Fortgeschritten: +10 s Übung, −5 s Pause */
const woLv=()=>S.prof&&S.prof.wlv==='f'?'f':'a';
const FO_T={a:[40,20],f:[50,15]};
const foLen=()=>S.prof&&S.prof.flen==='20'?20:10;
const foSideSplit=(n,s,h,m)=>[[n+' links',s,h,m],[n+' rechts',s,h,m]];
/* Runden und Übungszeit so wählen, dass es wirklich ~10 bzw. ~20 min sind (inkl. „Seite wechseln“) */
function foMake(P,ex,w,r,rn){const st=[P.warm];for(let k=1;k<=rn;k++){ex.forEach(([n,h,lr],i)=>{const m={rd:k,rn,ex:i+1,en:ex.length};if(lr)st.push(...foSideSplit(n,w,h,m));else st.push([n,w,h,m]);if(i<ex.length-1)st.push(['Pause',r,'Kurz durchatmen'])});
  if(k<rn)st.push(['Pause',45,`Runde ${k} geschafft – kurz trinken`])}
 P.cool.forEach(c=>c[3]?st.push(...foSideSplit(c[0],c[1],c[2])):st.push(c.slice(0,3)));return st}
function foSteps(a,lv,len){const P=FO[a],[w,r]=FO_T[lv],ex=foPick(a,lv,len===20?6:4),T=len*60-PREP,tot=st=>woGaps('fo_',st).reduce((s,x)=>s+x[1],0);let best=null;
 for(let rn=1;rn<=5;rn++)for(let w2=w-15;w2<=w+(pregOn()?0:20);w2+=5){/* schwanger: Übungen nicht länger als üblich */const t=tot(foMake(P,ex,w2,r,rn));if(t>T+30)continue;const sc=Math.abs(t-T)+Math.abs(w2-w)*1.5;if(!best||sc<best.sc)best={sc,rn,w2}}
 if(!best)best={rn:1,w2:w-10};return foMake(P,ex,best.w2,r,best.rn)}
const stepSec=st=>st.reduce((t,x)=>t+x[1],0);
function foBuild(a){const lv=woLv(),len=foLen(),st=foSteps(a,lv,len);WO['fo_'+a]={n:FO[a].n+' · '+(lv==='f'?'Fortgeschritten':'Anfänger'),min:Math.round(woGaps('fo_'+a,st).reduce((t,x)=>t+x[1],0)/60),steps:st,fo:{a,lv,len},note:a==='pole'?'Stange fest? Hände trocken. Füße bleiben immer am Boden.':a==='bauch'&&pregOn()?'Bauch sanft fest, weiteratmen. Wölbt sich die Bauchmitte wie ein Zelt: kleiner machen.':''};return WO['fo_'+a]}
function foStart(a){if(!FO[a])return;foBuild(a);woStart('fo_'+a,foLen()===10?'wo_fo':null)}
/* Was brauche ich? (aus den Anleitungen) */
function woNeed(st){if(wo&&WO[wo.k]&&WO[wo.k].need)return WO[wo.k].need;const t=st.map(x=>x[0]+' '+(x[2]||'')).join(' '),n=['Matte'];
 [[/Rucksack/,'Rucksack (ca. 5 kg)'],[/Flasche/,'2 volle Wasserflaschen'],[/Sofa/,'Sofa'],[/Stuhl/,'fester Stuhl'],[/Wand/,'freie Wand'],[/Stufe/,'Treppenstufe'],[/Handtuch/,'Handtuch'],[/Band/,'Band'],[/Stange/,'Pole-Stange']].forEach(([r,l])=>{if(r.test(t))n.push(l)});return n.join(', ')}
/* Diese Woche trainierte Bereiche */
const foWeek=()=>{const m=new Map();(typeof weekDaysIso==='function'?weekDaysIso():[today()]).forEach(d=>((S.nut.days[d]||{}).fo||[]).forEach(a=>m.set(a,(m.get(a)||0)+1)));m.has=k=>(m.get(k)||0)>0;return m};
const foSuggest=()=>{const w=foWeek();return FO_ORDER.find(a=>!w.has(a))||FO_ORDER.slice().sort((x,y)=>w.get(x)-w.get(y))[0]};
/* Fertig: Bereich für die Woche merken; 20 min = Krafteinheit (Wochenziel, Serie, Partner sieht es) */
const FO_DAY={po:'legs',beine:'legs',bauch:'push',arme:'push',ruecken:'pull',nacken:'pull'};
function foFinish(k){const f=WO[k]&&WO[k].fo;if(!f)return;const d=today(),dd=ND(d);dd.fo=[...(dd.fo||[]),f.a];touch(d);
 S.prof.fov={...(S.prof.fov||{}),[f.a]:((S.prof.fov||{})[f.a]||0)+1};S.metaT=Date.now();persist();/* nächstes Mal andere Übungen */
 if(f.len===20){const date=Date.now(),s={id:'s_'+date,date,day:FO_DAY[f.a],start:date-WO[k].min*60000,ex:[{id:'fo_'+f.a,name:FO[f.a].n+' (gezielt)',home:true,sets:[{kg:0,reps:1}]}]};
  S.sessions.push(s);putSession(s);try{announce(s,[])}catch(e){}}}
/* Wiederholungen (freiwillig): pro Tag gespeichert, im Training „Letztes Mal X – schaffst du X+1?“ */
const FO_HOLD=/(Unterarmstütz|Seitstütz|Stütz am Sofa|Halten|Wandsitzen|Schweben|zurückziehen)/;
function foReps(n){let last=null,best=0;Object.keys(S.nut.days).sort().forEach(d=>{const v=(S.nut.days[d].frep||{})[n];if(v){last=v;best=Math.max(best,v)}});return{last,best}}
let foRepOpen=false;
function foDoneHtml(){const st=woSteps().slice(1),names=[...new Set(st.filter(x=>x[0]!=='Pause'&&x[3]&&x[3].rd&&!FO_HOLD.test(x[0])).map(x=>woSide(x[0])))];if(!names.length)return '';
 return foRepOpen?`<div class="hwrep"><b>Wiederholungen der letzten Runde</b><small>Freiwillig. Leer lassen, was du nicht weißt.</small>${names.map(n=>{const r=foReps(n);return `<label><span>${esc(n)}${r.last?`<i>letztes Mal: ${r.last}</i>`:''}</span><input inputmode="numeric" data-frep="${esc(n)}" aria-label="Wiederholungen ${esc(n)}"></label>`}).join('')}<button class="primary hwok" data-fo-set="saverep">Speichern</button></div>`
 :`<button class="glink" data-fo-set="repopen">+ Wiederholungen eintragen (freiwillig)</button>`}
function foSaveReps(){const d=today(),dd=ND(d),r={...(dd.frep||{})},rec=[];document.querySelectorAll('[data-frep]').forEach(i=>{const v=Math.round(num(i.value)||0),n=i.dataset.frep;if(v>0&&v<500){if(foReps(n).best&&v>foReps(n).best)rec.push(n);r[n]=v}});
 dd.frep=r;touch(d);persist();foRepOpen=false;woClose();render();if(rec.length)cheer({title:'Neuer Rekord!',sub:rec.join(' · ')})}
/* Abschluss: Punkte, Wochenstand, was der Partner sieht */
function foSumHtml(f){const w=foWeek(),hw=typeof homeWeek==='function'?homeWeek():null,pa=typeof sharePartner==='function'&&sharePartner();
 return `<div class="hwsum"><b class="cond">+${Math.max(0,wo.pts||0)}</b><span>Punkte · ${f.len===20?'zählt als Krafteinheit':'Kurz-Workout'}</span>
 ${hw?`<span>${f.len===20?`Wochenziel: ${hw.n} von ${hw.g} Krafteinheiten${hw.n>=hw.g?' – geschafft':''}`:`Krafteinheiten diese Woche: ${hw.n} von ${hw.g} (zählen ab 20 min)`}</span>`:''}<span>Diese Woche: ${[...FO_ORDER,'pole'].filter(a=>w.has(a)).map(a=>esc(FO[a].n)+' '+w.get(a)+'×').join(' · ')}</span>
 ${f.len===20&&pa?`<span>${esc(pa)} sieht: „${esc(S.prof.name||'')} hat ${esc(FO[f.a].n)} trainiert“</span>`:''}</div>`}
/* Startseite / Training-Tab */
function foHtml(){const w=foWeek(),sug=foSuggest(),lv=woLv(),len=foLen(),kn=typeof kneeOn==='function'&&kneeOn();
 return `<section class="fo"><h3 class="sh">Muskelaufbau zu Hause <small class="chn">gezielt, ohne Geräte</small></h3>
 <div class="fosw"><div role="group" aria-label="Länge">${[['10','10 min'],['20','20 min']].map(([k,l])=>`<button data-fo-set="flen" data-v="${k}" aria-pressed="${String(len)===k}">${l}</button>`).join('')}</div>
 <div role="group" aria-label="Stufe">${[['a','Anfänger'],['f','Fortgeschritten']].map(([k,l])=>`<button data-fo-set="wlv" data-v="${k}" aria-pressed="${lv===k}">${l}</button>`).join('')}</div></div>
 <button class="primary fogo" data-fo="${sug}"><b>${esc(FO[sug].n)} starten · ${foMinOf(sug)} min</b><small>${w.has(sug)?'am wenigsten trainiert':'diese Woche noch nicht dran'}${pregOn()&&foMinOf(sug)<len?' · kürzer, weil die Pausen länger sind':''}</small></button>
 ${poleOn()?`<button class="fopole${w.has('pole')?' ok':''}" data-fo="pole"><b>Pole-Kraft · ${len} min</b><small>an deiner Pole-Stange · Rücken, Schultern, Griff${w.has('pole')?` · diese Woche ${w.get('pole')}×`:''}</small></button>`:''}
 <div class="fol">${FO_ORDER.filter(a=>a!==sug).map(a=>`<button data-fo="${a}" class="${w.has(a)?'ok':''}"><b>${esc(FO[a].n)}</b><small>${esc(FO[a].w)}</small>${w.has(a)?`<em>diese Woche ${w.get(a)}×</em>`:''}</button>`).join('')}</div>
 <p class="wohint"><b>20 min</b> = Krafteinheit · <b>10 min</b> = +${WO_FREE} Punkte · jede Übung hat eine „Alternative“.</p>
 <div class="foopt"><button class="foprg" data-fo-set="knee" aria-pressed="${kn}">Knieschonend</button><button class="foprg" data-fo-set="preg" aria-pressed="${pregOn()}">Schwanger</button><button class="foprg" data-fo-set="pole" aria-pressed="${!!poleOn()}">${poleOn()?'✓ ':''}Pole-Stange</button></div>
 ${pregOn()?pregWeekHtml():''}
 ${pregOn()?'<details class="fopreg"><summary>Mit Hebamme oder Ärztin absprechen. Bei Schmerz sofort aufhören. <u>Mehr</u></summary>Angepasst: nichts flach auf Rücken oder Bauch, keine Crunches, keine Sprünge, Stütz erhöht, Stand mit Halt. Auch bei Schwindel oder Blutung sofort aufhören.</details>':''}
 ${!kn&&!pregOn()?'<details class="fopreg"><summary>Was bedeuten die Knöpfe? <u>Mehr</u></summary>Knieschonend: ohne tiefe Kniebeugen und Sprünge. Schwanger: ohne Rücken- und Bauchlage, ohne Crunches. Pole-Stange: zeigt Übungen an deiner Stange.</details>':kn?'<p class="fopreg">Knieschonend an: ohne tiefe Kniebeugen, Ausfallschritte und Sprünge.</p>':''}</section>`}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-fo]');if(b){ev.stopPropagation();foStart(b.dataset.fo);return}
 const s=ev.target.closest('[data-fo-set]');if(!s)return;const k=s.dataset.foSet;S.prof=S.prof||{};
 if(k==='repopen'){foRepOpen=true;woRender();return}if(k==='pedit'||k==='pdate'){pregEdit=k==='pdate'?'d':'w';const bx=s.closest('.pregbox');if(bx){bx.outerHTML=pregWeekHtml();const i=document.querySelector('.pregbox input');if(i)i.focus()}return}if(k==='saverep'){foSaveReps();return}
 if(k==='pole'){S.prof.heq={...(S.prof.heq||{}),pole:poleOn()?0:1}}else if(k==='preg')S.prof.preg=pregOn()?'':'1';else if(k==='knee')S.prof.knee=S.prof.knee==='1'?'':'1';else S.prof[k]=s.dataset.v;S.metaT=Date.now();persist();
 if(wo&&!wo.done){if(k==='preg'){wo.preg=pregOn();if(/^fo_/.test(wo.k))foBuild(wo.k.slice(3))}if(k==='wlv'){wo.lv=woLv();if(/^fo_/.test(wo.k))foBuild(wo.k.slice(3))}woRender()}else render()},true);

/* Mobility: Varianten statt immer gleich; „Täglich neu“ oder eine feste Lieblingsvariante (S.prof.mv_<k>) */
WO.mobil={n:'Mobility',min:6,vars:[
 {t:'Hüfte & Po',steps:[['Katze-Kuh',40,'Im Vierfüßler, Rücken rund und hohl.'],['Hüftbeuger links',35,'Kniestand, Hüfte nach vorn schieben.'],['Hüftbeuger rechts',35,'Kniestand, Hüfte nach vorn schieben.'],
  ['Po-Dehnung im Sitzen links',35,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Po-Dehnung im Sitzen rechts',35,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Schmetterling',40,'Fußsohlen zusammen, Knie sinken lassen.'],
  ['Innenschenkel-Wippen links',30,'Vierfüßler, ein Bein gestreckt zur Seite, Po nach hinten wippen.'],['Innenschenkel-Wippen rechts',30,'Vierfüßler, ein Bein gestreckt zur Seite, Po nach hinten wippen.'],['Kindhaltung',40,'Knie weit, Arme nach vorn, ruhig atmen.']]},
 {t:'Rücken & Schultern',steps:[['Schulterkreisen',40,'Große Kreise, vor und zurück.'],['Katze-Kuh',40,'Im Vierfüßler, Rücken rund und hohl.'],['Oberkörper aufdrehen links',35,'Vierfüßler, Arm zur Decke aufdrehen, Blick folgt.'],['Oberkörper aufdrehen rechts',35,'Vierfüßler, Arm zur Decke aufdrehen, Blick folgt.'],
  ['Brustdehnung links',30,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Brustdehnung rechts',30,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Nackendehnung links',25,'Ohr sanft zur Schulter.'],['Nackendehnung rechts',25,'Ohr sanft zur Schulter.'],
  ['Seitdehnung links',25,'Arm über den Kopf, zur Seite neigen.'],['Seitdehnung rechts',25,'Arm über den Kopf, zur Seite neigen.'],['Kindhaltung',40,'Arme weit nach vorn, ruhig atmen.']]},
 {t:'Ganzkörper',steps:[['Schulterkreisen',30,'Große Kreise, vor und zurück.'],['Weltbeste Dehnung links',40,'Ausfallschritt, Arm zur Decke drehen.'],['Weltbeste Dehnung rechts',40,'Ausfallschritt, Arm zur Decke drehen.'],
  ['Oberkörper aufdrehen links',30,'Vierfüßler, Arm zur Decke aufdrehen.'],['Oberkörper aufdrehen rechts',30,'Vierfüßler, Arm zur Decke aufdrehen.'],['Po-Dehnung im Sitzen links',30,'Knöchel aufs Knie, nach vorn lehnen.'],['Po-Dehnung im Sitzen rechts',30,'Knöchel aufs Knie, nach vorn lehnen.'],
  ['Quadrizepsdehnung links',30,'Ferse zum Po, an der Wand festhalten.'],['Quadrizepsdehnung rechts',30,'Ferse zum Po, an der Wand festhalten.'],['Vorbeuge',40,'Knie leicht gebeugt, locker hängen lassen.']]}]};
WO.mobil10={n:'Mobility 10 min',min:10,vars:[
 {t:'Hüfte & Beine',steps:[['Katze-Kuh',45,'Im Vierfüßler, Rücken rund und hohl.'],['Weltbeste Dehnung links',45,'Ausfallschritt, Arm zur Decke drehen.'],['Weltbeste Dehnung rechts',45,'Ausfallschritt, Arm zur Decke drehen.'],
  ['Taube links',50,'Vorderes Bein gebeugt am Boden, hinteres lang, nach vorn sinken.'],['Taube rechts',50,'Vorderes Bein gebeugt am Boden, hinteres lang, nach vorn sinken.'],['Schmetterling',60,'Fußsohlen zusammen, Knie sinken lassen.'],
  ['Innenschenkel-Wippen links',40,'Ein Bein gestreckt zur Seite, Po nach hinten wippen.'],['Innenschenkel-Wippen rechts',40,'Ein Bein gestreckt zur Seite, Po nach hinten wippen.'],['Hüftbeuger links',45,'Kniestand, Hüfte nach vorn schieben.'],['Hüftbeuger rechts',45,'Kniestand, Hüfte nach vorn schieben.'],
  ['Wadendehnung links',30,'Hände an die Wand, hintere Ferse am Boden.'],['Wadendehnung rechts',30,'Hände an die Wand, hintere Ferse am Boden.'],['Vorbeuge',45,'Knie leicht gebeugt, locker hängen lassen.']]},
 {t:'Rücken, Schultern, Nacken',steps:[['Schulterkreisen',45,'Große Kreise, vor und zurück.'],['Katze-Kuh',45,'Im Vierfüßler, Rücken rund und hohl.'],['Oberkörper aufdrehen links',45,'Vierfüßler, Arm zur Decke aufdrehen.'],['Oberkörper aufdrehen rechts',45,'Vierfüßler, Arm zur Decke aufdrehen.'],
  ['Brustdehnung links',40,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Brustdehnung rechts',40,'Unterarm an die Wand, Oberkörper wegdrehen.'],['Trizepsdehnung links',30,'Ellbogen sanft nach hinten ziehen.'],['Trizepsdehnung rechts',30,'Ellbogen sanft nach hinten ziehen.'],
  ['Nackendehnung links',30,'Ohr sanft zur Schulter.'],['Nackendehnung rechts',30,'Ohr sanft zur Schulter.'],['Seitdehnung links',35,'Arm über den Kopf, zur Seite neigen.'],['Seitdehnung rechts',35,'Arm über den Kopf, zur Seite neigen.'],['Kindhaltung',60,'Arme weit nach vorn, ruhig atmen.'],['Vorbeuge',45,'Knie leicht gebeugt.']]},
 {t:'Ganzkörper',steps:[['Schulterkreisen',40,'Große Kreise, vor und zurück.'],['Katze-Kuh',40,'Im Vierfüßler, Rücken rund und hohl.'],['Weltbeste Dehnung links',45,'Ausfallschritt, Arm zur Decke drehen.'],['Weltbeste Dehnung rechts',45,'Ausfallschritt, Arm zur Decke drehen.'],
  ['Oberkörper aufdrehen links',40,'Vierfüßler, Arm zur Decke aufdrehen.'],['Oberkörper aufdrehen rechts',40,'Vierfüßler, Arm zur Decke aufdrehen.'],['Po-Dehnung im Sitzen links',40,'Knöchel aufs Knie, nach vorn lehnen.'],['Po-Dehnung im Sitzen rechts',40,'Knöchel aufs Knie, nach vorn lehnen.'],
  ['Schmetterling',50,'Fußsohlen zusammen, Knie sinken lassen.'],['Quadrizepsdehnung links',40,'Ferse zum Po, an der Wand festhalten.'],['Quadrizepsdehnung rechts',40,'Ferse zum Po, an der Wand festhalten.'],
  ['Brustdehnung links',35,'Unterarm an die Wand.'],['Brustdehnung rechts',35,'Unterarm an die Wand.'],['Kindhaltung',50,'Arme weit nach vorn, ruhig atmen.']]}]};
/* Variante heute: fest gewählt oder täglich neu (6 und 10 min am selben Tag verschieden) */
function woVarIdx(k){const W=WO[k];if(!W||!W.vars)return 0;const f=S.prof&&S.prof['mv_'+k];if(f!==undefined&&f!==''&&W.vars[+f])return +f;return (Math.floor(Date.now()/864e5)+(k==='mobil10'?1:0))%W.vars.length}

/* Beckenboden (5 min, ruhig): Anspannen und Loslassen in 4 Positionen + schnelles Anspannen. Recherche: NHS/Tommy's/HSE/Mayo –
   bis 10 s halten, dazwischen loslassen, weiteratmen, Po und Bauch locker; Anfänger beginnen mit wenigen Sekunden.
   Pole-Kraft: nur mit eingeschalteter Pole-Stange (S.prof.heq.pole), Füße bleiben am Boden, kein Hängen kopfüber. */
{const M=MOVES,F=MV_FLOOR,POLE=x=>`${x},-10 ${x},122`,CH=[`66,92 96,92`,`70,92 70,121`,`92,92 92,121`,`68,92 68,56`],
 SIT={head:[90,38],neck:[90,52],hip:[86,90],knee:[118,92],foot:[118,F],elbow:[100,72],hand:[96,84]},
 FOUR={head:[148,84],neck:[136,90],hip:[86,90],elbow:[136,106],hand:[138,F],knee:[84,F],foot:[58,F]},
 SIDE={head:[46,106],neck:[58,110],hip:[100,114],elbowL:[60,120],handL:[50,121],elbowR:[80,108],handR:[96,110],knee:[132,112],foot:[118,121]},
 ST={head:[100,20],neck:[100,34],hip:[98,72],knee:[100,97],foot:[100,F],elbow:[104,54],hand:[100,68]},
 BB='Beckenboden: innen nach oben ziehen – Po bleibt locker';
 Object.assign(M,{
 'Bauchatmung':{dur:5,hold:true,props:CH,poses:[SIT,{...SIT,head:[90,36],neck:[90,50],hand:[100,84]}],feel:'Bauch wird beim Einatmen weit'},
 'Beckenboden im Sitzen':{dur:4,hold:true,props:CH,poses:[SIT,{...SIT,head:[90,35],neck:[90,49],hip:[86,88]}],feel:BB},
 'Schnell anspannen im Sitzen':{dur:1,props:CH,poses:[SIT,{...SIT,head:[90,35],neck:[90,49],hip:[86,88]}],feel:BB},
 'Beckenboden im Vierfüßler':{dur:4,hold:true,poses:[FOUR,{...FOUR,hip:[86,87],head:[148,86]}],feel:BB},
 'Beckenboden in Seitenlage':{dur:4,hold:true,poses:[SIDE,{...SIDE,hip:[100,112],head:[46,104]}],feel:BB},
 'Beckenboden im Stand':{dur:4,hold:true,poses:[ST,{...ST,head:[100,17],neck:[100,31],hip:[98,70]}],feel:BB},
 'Schnell anspannen im Stand':{dur:1,poses:[ST,{...ST,head:[100,17],neck:[100,31],hip:[98,70]}],feel:BB},
 'Schultern runter an der Stange':{dur:3,hold:true,props:[POLE(150)],poses:[{head:[128,30],neck:[126,42],hip:[118,80],knee:[120,100],foot:[124,F],elbow:[140,22],hand:[148,8]},
  {head:[128,24],neck:[126,36],hip:[118,74],knee:[120,98],foot:[124,F],elbow:[140,20],hand:[148,8]}],feel:'Rücken unter den Schulterblättern'},
 'Knie heben an der Stange':{dur:2,props:[POLE(86)],poses:[{head:[100,22],neck:[97,36],hip:[94,72],knee:[96,97],foot:[96,F],elbow:[88,18],hand:[88,0]},
  {head:[100,22],neck:[97,36],hip:[94,72],kneeL:[96,97],footL:[96,F],kneeR:[124,70],footR:[124,98],elbow:[88,18],hand:[88,0]}]},
 'Kniebeuge an der Stange':{dur:2.4,props:[POLE(150)],poses:[{head:[110,20],neck:[110,34],hip:[106,72],knee:[108,97],foot:[110,F],elbow:[128,50],hand:[148,54]},
  {head:[118,50],neck:[114,62],hip:[88,96],knee:[120,98],foot:[110,F],elbow:[132,72],hand:[148,72]}]},
 'Kniebeuge einbeinig an der Stange':{dur:2.6,props:[POLE(162)],poses:[{head:[110,20],neck:[110,34],hip:[106,72],kneeL:[108,97],footL:[110,F],kneeR:[118,94],footR:[136,104],elbow:[134,50],hand:[160,54]},
  {head:[118,50],neck:[114,62],hip:[90,98],kneeL:[120,98],footL:[110,F],kneeR:[124,104],footR:[148,104],elbow:[136,72],hand:[160,72]}]},
 'Liegestütz an der Stange':{dur:2.2,props:[POLE(150)],poses:[{head:[138,56],neck:[128,64],hip:[96,86],knee:[78,104],foot:[60,F],elbow:[138,66],hand:[148,62]},
  {head:[142,52],neck:[134,62],hip:[100,86],knee:[80,104],foot:[60,F],elbow:[128,76],hand:[148,62]}]},
 'Beinschwung an der Stange':{...M['Bein nach hinten im Stand'],wall:undefined,props:[POLE(150)]}});
 M['Rudern an der Stange, flach']={...M['Stangen-Rudern']}}
const BB_POS=[['Sitzen','Beckenboden im Sitzen','Aufrecht sitzen. Sanft nach innen oben ziehen – wie beim Zurückhalten von Urin. Weiteratmen.'],
 ['Vierfüßler','Beckenboden im Vierfüßler','Rücken gerade. Anspannen, nach innen oben ziehen, Bauch locker, weiteratmen.'],
 ['Seitenlage','Beckenboden in Seitenlage','Seitlich liegen, Kopf auf dem Arm. Anspannen und halten, ruhig weiteratmen.'],
 ['Stand','Beckenboden im Stand','Aufrecht stehen. Anspannen und halten, Po bleibt locker.']];
/* Anfänger: 5 s halten, Fortgeschritten: 10 s. Loslassen 5 s. Wird beim Abruf gebaut (Stufe aus dem Profil). */
function bbSteps(){const h=woLv()==='f'?10:5,n=woLv()==='f'?[5,4,4,4]:[5,4,4,4],st=[['Bauchatmung',30,'Hand auf den Bauch. Tief einatmen, Bauch wird weit – langsam aus.']];
 BB_POS.forEach(([p,name,hint],k)=>{for(let i=1;i<=n[k];i++){st.push([name,h,hint,{bb:p,n:i,of:n[k]}]);st.push(['Pause',5,'Loslassen'])}
  if(k===0)st.push(['Schnell anspannen im Sitzen',20,'Kurz anspannen, sofort loslassen – im eigenen Takt, etwa 10-mal.',{bb:'Schnell'}],['Pause',10,'Loslassen'])});
 st.push(['Schnell anspannen im Stand',20,'Kurz anspannen, sofort loslassen – etwa 10-mal.',{bb:'Schnell'}]);return st}
Object.defineProperty(WO,'becken',{enumerable:true,configurable:true,get(){const st=bbSteps();return{n:'Beckenboden',min:Math.round(stepSec(st)/60),steps:st,calm:1,
 need:'fester Stuhl, Matte',note:'2 Töne = anspannen ('+(woLv()==='f'?'10':'5')+' s), 1 Ton = loslassen. Weiteratmen, Po locker. Bei Beschwerden oder nach der Geburt: Hebamme oder Ärztin fragen.'}}});
{const hl=homeLabel;homeLabel=(k,c)=>k==='becken'&&c&&c[3]&&c[3].bb?(c[3].bb==='Schnell'?'Schnell anspannen':`${c[3].bb} · Anspannen ${c[3].n} von ${c[3].of}`):hl(k,c)}

/* Pole-Kraft: eigener Bereich, nur mit Pole-Stange */
FO.pole={n:'Pole-Kraft',w:'Rücken, Schultern, Griff',warm:['Schulterkreisen',40,'Große Kreise, dazu Handgelenke kreisen.'],cool:[['Brustdehnung',30,'Unterarm an die Stange, Oberkörper wegdrehen.',1]],
 a:[['Rudern an der Stange','Stange mit beiden Händen, Füße nah dran, nach hinten lehnen, Brust zur Stange ziehen.'],['Schultern runter an der Stange','Hände hoch, Füße am Boden. Schultern runterziehen, 2 s halten.'],
  ['Knie heben an der Stange','Rücken an die Stange, Hände oben, Knie im Wechsel hoch.'],['Liegestütz an der Stange','Hände an der Stange auf Brusthöhe, Füße zurück, Brust zur Stange beugen.'],
  ['Kniebeuge an der Stange','Stange vor dir halten, Po nach hinten, tief runter.'],['Beinschwung an der Stange','Seitlich zur Stange, äußeres Bein gestreckt nach hinten heben.',1]],
 f:[['Rudern an der Stange, flach','Füße weiter vor, flacher lehnen, Brust zur Stange, 1 s halten.'],['Schultern runter an der Stange','Mehr Gewicht in die Hände, Füße am Boden, 3 s halten.'],
  ['Knie heben an der Stange','Rücken an die Stange, beide Hände hoch, Knie bis zur Brust, langsam ab.'],['Liegestütz an der Stange','Hände tiefer greifen, Körper eine Linie, Brust zur Stange.'],
  ['Kniebeuge einbeinig an der Stange','Ein Bein vorn in der Luft, an der Stange halten, langsam runter.',1],['Beinschwung an der Stange','Seitlich zur Stange, Bein hoch nach hinten, oben 1 s halten.',1]]};
FO_DAY.pole='pull';
Object.assign(ALT,{'Rudern an der Stange':{n:'Schulterblätter zusammen',r:'ohne Zug, aufrecht',h:'Ellbogen nach hinten, Schulterblätter fest zusammen.'},
 'Rudern an der Stange, flach':{n:'Rudern an der Stange',r:'aufrechter, weniger Gewicht',h:'Füße nah an der Stange, Brust zur Stange ziehen.'},
 'Schultern runter an der Stange':{n:'Schulterblätter zusammen',r:'leichter, ohne Zug',h:'Ellbogen nach hinten, Schulterblätter fest zusammen.'},
 'Knie heben an der Stange':{n:'Knie zum Ellbogen im Stand',r:'ohne Griff über dem Kopf',h:'Knie zum Gegen-Ellbogen, im Wechsel.'},
 'Liegestütz an der Stange':{n:'Wand-Liegestütze',r:'aufrechter, weniger Gewicht',h:'Hände an die Wand, Brust zur Wand.'},
 'Kniebeuge an der Stange':{n:'Stuhl-Kniebeugen',r:'nur bis zum Stuhl',h:'Bis zum Stuhl absetzen, wieder aufstehen.',k:1},
 'Kniebeuge einbeinig an der Stange':{n:'Kniebeuge an der Stange',r:'beide Beine, sicherer Stand',h:'Stange vor dir halten, Po nach hinten.',p:1,k:1},
 'Beinschwung an der Stange':{n:'Muschel',r:'im Liegen, kleinere Bewegung',h:'Seitlich liegen, Knie gebeugt, oberes Knie öffnen.'}});
const poleOn=()=>typeof homeEq==='function'&&homeEq().pole;

/* Abwechslung: jeder Bereich hat 7–8 Übungen, pro Training werden 4 (10 min) bzw. 6 (20 min) genommen.
   Nach jedem fertigen Training rückt die Auswahl weiter (S.prof.fov) – so wiederholt sich nichts direkt. */
function foPool(a,lv){const P=FO[a];return pregOn()&&P.pg?P.pg:P[lv]}
function foPick(a,lv,n){const L=foPool(a,lv),v=((S.prof&&S.prof.fov)||{})[a]||0,st=L.length>n?(v*n)%L.length:v%L.length;return Array.from({length:Math.min(n,L.length)},(_,i)=>L[(st+i)%L.length])}
/* Po Anfänger: nur noch Po-Übungen (vorher mit Kniebeugen eher Beine) */
FO.po.a=[['Po-Heben am Boden','Rückenlage, Füße nah am Po. Hüfte hoch, oben Po fest drücken, langsam ab.'],['Bein nach hinten','Vierfüßler, Knie gebeugt, Fußsohle zur Decke drücken. Rücken bleibt gerade.',1],
 ['Muschel','Seitlich liegen, Knie gebeugt, Füße zusammen. Oberes Knie öffnen, Becken bleibt still.',1],['Hüftbeugen im Stand','Hände an den Kopf, Po weit nach hinten, Rücken gerade. Beim Aufrichten Po fest.'],
 ['Po-Heben mit Halten','Rückenlage, Hüfte hoch, oben 3 Sekunden halten und Po fest drücken, langsam ab.'],['Seitliches Beinheben','Seitlich liegen, oberes Bein gestreckt, Fußspitze nach vorn. Langsam heben und senken.',1],
 ['Bein nach hinten im Stand','An der Wand festhalten, Bein gestreckt nach hinten schieben, Po fest.',1],['Seitliches Beinheben im Stand','An der Wand festhalten, Bein gestreckt zur Seite heben, Oberkörper bleibt aufrecht.',1]];
FO.po.f.push(['Muschel','Seitlich liegen, oberes Knie öffnen, oben 2 Sekunden halten.',1],['Po-Heben mit Halten','Schultern ans Sofa, Hüfte hoch, oben 3 Sekunden halten.']);
/* Bauch: mehr Auswahl; in der Schwangerschaft eigene Bauch-Übungen statt allgemeiner Ersatzübungen */
FO.bauch.a.push(['Bergsteiger am Sofa','Hände aufs Sofa, Körper eine Linie. Knie langsam im Wechsel Richtung Brust.'],['Bauchnabel einziehen','Vierfüßler. Ausatmen, Bauchnabel sanft Richtung Wirbelsäule ziehen, 5 Sekunden halten, lösen.']);
FO.bauch.f.push(['Vierfüßler-Schweben','Vierfüßler, Knie 2 cm vom Boden heben, Rücken flach, halten.'],['Bauchnabel einziehen','Vierfüßler. Ausatmen, Bauchnabel fest Richtung Wirbelsäule ziehen, 10 Sekunden halten.']);
FO.bauch.pg=[['Stütz am Sofa','Unterarme aufs Sofa, Körper eine Linie. Bauch sanft fest, ruhig weiteratmen.'],['Bauchnabel einziehen','Vierfüßler. Ausatmen, Bauchnabel sanft Richtung Wirbelsäule ziehen, 5 Sekunden halten, lösen.'],
 ['Seitstütz auf Knien','Unteres Knie am Boden, Hüfte hoch. Die seitlichen Bauchmuskeln arbeiten.',1],['Vierfüßler-Schweben','Vierfüßler, Bauchnabel sanft rein, Knie 2 cm vom Boden heben und halten. Weiteratmen.'],
 ['Knie zum Ellbogen im Stand','Im Stand Knie zum Gegen-Ellbogen, Oberkörper leicht eindrehen, im Wechsel.'],['Bergsteiger am Sofa','Hände aufs Sofa, Körper eine Linie. Knie langsam im Wechsel Richtung Brust.'],
 ['Vierfüßler-Strecken','Vierfüßler, Arm und Gegenbein lang, Becken bleibt ruhig, Bauch fest.']];
/* Ausfallschritt mit Halt: genauer erklärt */
{const AH='Großer Schritt, das vordere Bein arbeitet. Eine Hand an Stuhl oder Wand. Hinteres Knie langsam Richtung Boden, vorderes Knie bleibt über dem Fuß. Über die vordere Ferse hochdrücken.';
 FO.beine.a.forEach(x=>{if(x[0]==='Ausfallschritt mit Halt')x[1]=AH});
 ['Bulgarische Split-Squats','Ausfallschritt, Fuß auf dem Sofa','Auf die Stufe steigen'].forEach(k=>{if(ALT[k])ALT[k].h=AH})}
Object.assign(ALT,{'Po-Heben mit Halten':{n:'Po-Heben am Sofa',r:'Oberkörper erhöht statt flach',h:'Schultern erhöht ans Sofa – nicht flach liegen. Hüfte hoch, oben halten.',p:1},
 'Bergsteiger am Sofa':{n:'Knie zum Ellbogen im Stand',r:'im Stand, ohne Stütz',h:'Im Stand Knie zum Gegen-Ellbogen, zügig im Wechsel.'},
 'Bauchnabel einziehen':{n:'Bauchatmung',r:'im Sitzen',h:'Aufrecht sitzen, beim Ausatmen Bauchnabel sanft nach innen ziehen.'}});
{const M=MOVES,F=MV_FLOOR,B={head:[160,58],neck:[150,66],hip:[100,94],elbow:[156,80],hand:[160,94],kneeL:[70,108],footL:[40,F],kneeR:[70,108],footR:[40,F]};
 if(M['Po-Heben am Boden']&&!M['Po-Heben mit Halten'])M['Po-Heben mit Halten']={...M['Po-Heben am Boden'],dur:4};
 if(M['Beckenboden im Vierfüßler'])M['Bauchnabel einziehen']={...M['Beckenboden im Vierfüßler'],feel:'Tiefe Bauchmuskeln, wie ein Gürtel'};
 M['Bergsteiger am Sofa']={dur:1.8,props:['150,94 196,94 196,121'],poses:[{...B,kneeR:[124,102],footR:[104,114]},{...B,kneeL:[124,102],footL:[104,114]}],feel:'Bauch, Schultern'}}

/* Schwangerschaft: Woche oder errechneter Termin (S.prof.pdue) -> SSW. Je weiter, desto mehr Zeit zum Umlagern und längere Pausen. */
const pregDue=()=>(S.prof&&S.prof.pdue)||'';
const pregDays=()=>{const d=pregDue();return d?280-Math.round((new Date(d+'T12:00')-new Date(today()+'T12:00'))/864e5):-1};
const pregWeek=()=>{const n=pregDays();return n<0?0:Math.min(42,Math.floor(n/7))};
const pregTxt=()=>{const n=pregDays();return n<0?'':Math.min(42,Math.floor(n/7))+'+'+(n%7)};
/* Stufen: ohne Angabe wie 2. Drittel; 1. Drittel +2 s; 2. Drittel Pausen +25 %, Umlagern +4 s; 3. Drittel Pausen +50 %, Umlagern +8 s */
function pregAdj(){if(!pregOn())return null;const w=pregWeek();return !w||(w>=14&&w<28)?{f:1.25,add:4,t:'Pausen etwas länger, mehr Zeit zum Umlagern'}:w<14?{f:1,add:2,t:'etwas mehr Zeit zwischen den Übungen'}:{f:1.5,add:8,t:'Pausen deutlich länger, viel Zeit zum Umlagern – langsam über die Seite aufstehen'}}
function pregGaps(st){const a=pregAdj();if(!a)return st;return st.map(x=>x[0]!=='Pause'?x:x[2]==='In Position gehen'||x[2]==='Seite wechseln'?['Pause',x[1]+a.add,x[2]==='In Position gehen'&&a.add>=4?'In Ruhe umlagern':x[2],x[3]]:['Pause',Math.round(x[1]*a.f/5)*5,x[2],x[3]])}
let pregEdit='';
const pregDate=()=>{try{return new Date(pregDue()+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}catch(e){return pregDue()}};
function pregWeekHtml(){const w=pregWeek(),a=pregAdj(),ed=pregEdit||(!w?'w':'');
 return `<div class="pregbox">${!ed?`<p class="fossi" title="Termin ${esc(pregDate())}"><b>Schwangerschaftswoche ${pregTxt()}</b> · längere Pausen <button class="glink" data-fo-set="pedit">ändern</button></p>`
 :`<div class="fossw">${ed==='d'?`<label>Errechneter Termin <input type="date" data-preg="due" value="${esc(pregDue())}"></label><button class="glink" data-fo-set="pedit">lieber Woche eintragen</button>`
  :`<label>Schwangerschaftswoche <input type="number" inputmode="numeric" min="4" max="42" data-preg="w" value="${w||''}" placeholder="z. B. 24"></label><button class="glink" data-fo-set="pdate">oder Termin eintragen</button>`}</div>
 <p class="fossi">Je weiter die Schwangerschaft, desto längere Pausen und mehr Zeit zum Umlagern.</p>`}</div>`}
/* Fokus-Startknopf: echte Minuten (im Schwanger-Modus kürzer, weil die Übungen nicht länger werden) */
const foMinOf=a=>{if(!pregOn())return foLen();const st=foSteps(a,woLv(),foLen());return Math.round(woGaps('fo_'+a,st).reduce((t,x)=>t+x[1],0)/60)};
document.addEventListener('change',ev=>{const t=ev.target,k=t.dataset&&t.dataset.preg;if(!k)return;S.prof=S.prof||{};
 if(k==='w'){const v=Math.round(num(t.value)||0);if(v>=1&&v<=42){pregEdit='';const d=new Date(today()+'T12:00');d.setDate(d.getDate()+280-v*7);S.prof.pdue=d.toISOString().slice(0,10)}else if(!t.value)S.prof.pdue=''}
 else S.prof.pdue=/^\d{4}-\d\d-\d\d$/.test(t.value)?t.value:'';pregEdit='';
 S.metaT=Date.now();persist();if(wo&&!wo.done&&/^fo_/.test(wo.k)){foBuild(wo.k.slice(3));woRender()}else{const bx=t.closest('.pregbox');if(bx)bx.outerHTML=pregWeekHtml();else render()}});

/* Alternativen auch für die Schwangeren-Bauchübungen */
for(const [k,v] of Object.entries({'Stütz am Sofa':{n:'Vierfüßler-Schweben',r:'auf allen vieren, leichter',h:'Vierfüßler, Knie 2 cm vom Boden heben und halten. Weiteratmen.'},
 'Seitstütz auf Knien':{n:'Knie zum Ellbogen im Stand',r:'im Stand, ohne Stütz',h:'Im Stand Knie zum Gegen-Ellbogen, Oberkörper leicht eindrehen.'},
 'Knie zum Ellbogen im Stand':{n:'Bauchnabel einziehen',r:'ruhiger, im Vierfüßler',h:'Vierfüßler. Ausatmen, Bauchnabel sanft Richtung Wirbelsäule ziehen, halten.'},
 'Vierfüßler-Strecken':{n:'Bauchnabel einziehen',r:'ruhiger, ohne Strecken',h:'Vierfüßler. Ausatmen, Bauchnabel sanft Richtung Wirbelsäule ziehen, halten.'}}))if(!ALT[k])ALT[k]=v;
