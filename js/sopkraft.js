/* Duo – Sopotnia: Trainingsart wählen (Ausdauer = Zirkel wie bisher, Muskelaufbau = Sätze am Stück) und Po-Training
   mit Hantelscheibe, Mini-Band (Schlaufe) oder langem Band.
   Recherche: Leichte Last baut ähnlich Muskel auf wie schwere, wenn die Sätze nah ans Muskelversagen gehen (Schoenfeld 2017,
   Lopez 2021); bis zum Versagen muss es nicht sein (Refalo 2023). Satzpausen ab ~60 s sind leicht im Vorteil (Singer 2024).
   Po: Step-ups, Hip Thrust, Split Squat und Band-Hip-Thrust mit sehr hoher Aktivierung des großen Gesäßmuskels (Neto 2020);
   Mini-Band an Knöcheln/Füßen fordert die seitliche Gesäßmuskulatur stärker als über den Knien (Cambridge 2012, Lewis 2018).
   Darum endet ein Satz nach Gefühl („Satz fertig“), nicht nach Uhr – die Uhr zählt hoch und deckelt nur.
   Schwanger-Modus: eigene Auswahl ohne flache Rückenlage, 3 Sätze, kürzer, längere Pausen, 2–3 Wiederholungen Reserve. */
'use strict';
const sopStyle=()=>S.prof&&S.prof.sopst==='m'?'m':'a';
const sopSets=d=>sopHut()&&(d==='po'||sopStyle()==='m');
const SOP_EQ={plate:['Scheibe','10-kg-Scheibe'],loop:['Mini-Band','Mini-Band (Schlaufe)'],band:['Langes Band','langes Band']};
const sopPoEq=()=>SOP_EQ[S.prof&&S.prof.sopeq]?S.prof.sopeq:(sopPreg()?'loop':'plate');

/* Übung: [Name, Anleitung, Leichter]. Reihenfolge: erst die großen einbeinigen Übungen im Stand (Ausfallschritt, Aufsteigen), dann Hüftstrecken. */
const SOP_PO={
 plate:[['Ausfallschritt, Fuß auf dem Stuhl','Stuhl an die Wand, Scheibe vor die Brust, langer Schritt, Oberkörper leicht vor. Tief runter, halb hoch, wieder tief, dann ganz hoch.','Ohne Scheibe, ohne den halben Weg.'],
  ['Auf den Stuhl steigen','Stuhl an die Wand, Scheibe vor die Brust. Hochsteigen, 3 Sekunden absenken, unten nicht abdrücken.','Unterste Treppenstufe, ohne Scheibe.'],
  ['Po-Heben einbeinig am Stuhl','Schultern auf die Stuhlkante, Stuhl an die Wand, Scheibe auf die Hüfte. Ein Bein hoch, Hüfte hochdrücken, oben 2 Sekunden halten. Kinn zur Brust.','Beide Füße am Boden.'],
  ['Hüftbeugen einbeinig mit Scheibe','Scheibe in einer Hand, die andere am Stuhl. Ein Bein nach hinten, Po weit nach hinten, Rücken lang, 3 Sekunden runter.','Hinteren Fuß am Boden antippen.'],
  ['Kniebeuge einbeinig zum Stuhl','Scheibe vor die Brust. Auf einem Bein 4 Sekunden absetzen, mit so wenig Hilfe wie möglich hoch.','Beim Aufstehen beide Beine.']],
 loop:[['Auf den Stuhl steigen','Stuhl an die Wand, Band über den Knien. Hochsteigen, das Knie bleibt außen, 3 Sekunden absenken.','Unterste Treppenstufe.'],
  ['Po-Heben einbeinig am Stuhl mit Mini-Band','Schultern auf die Stuhlkante, Stuhl an die Wand, Band über den Knien. Ein Bein hoch, Knie nach außen, Hüfte hoch, oben 3 Sekunden halten.','Beide Füße am Boden.'],
  ['Po-Heben einbeinig, Fuß auf dem Stuhl','Rückenlage, eine Ferse auf den Stuhl, anderes Bein hoch. Hüfte hochdrücken, oben kurz halten.','Beide Fersen auf den Stuhl.'],
  ['Seitschritte mit Mini-Band','Band um die Füße, halbe Hocke. Kleine Schritte zur Seite, das Band bleibt immer gespannt.','Band über die Knie.'],
  ['Abspreizen in Seitlage mit Mini-Band','Seitlage, Band über den Knöcheln. Oberes Bein gestreckt heben, Fußspitze leicht nach unten, langsam ab.','Band über die Knie.']],
 band:[['Ausfallschritt, Fuß auf dem Stuhl','Stuhl an die Wand, Band unter dem vorderen Fuß, Enden an den Schultern. Tief runter, halb hoch, wieder tief, dann ganz hoch.','Ohne Band.'],
  ['Auf den Stuhl steigen','Stuhl an die Wand, ohne Band. Hochsteigen, 4 Sekunden absenken, unten nicht abdrücken.','Unterste Treppenstufe.'],
  ['Po-Heben am Stuhl mit Band','Schultern auf die Stuhlkante, Stuhl an die Wand. Band über die Hüfte, Enden unter den Füßen. Hüfte hoch, oben 2 Sekunden halten.','Band lockerer greifen.'],
  ['Durchziehen mit Band','Band tief am Treppenpfosten, Rücken zum Pfosten, Band zwischen den Beinen greifen. Po weit nach hinten, dann Hüfte kräftig nach vorn.','Näher an den Pfosten.'],
  ['Hüftbeugen mit Band','Band doppelt unter den Füßen, Enden greifen. Po weit nach hinten, Rücken lang, 3 Sekunden runter.','Band einfach statt doppelt.']]};
/* Zum Schluss ein Ausbrenner für den Po (nicht für die Oberschenkel): ein Satz Po-Heben, so viele wie gehen */
const SOP_PO_FIN={plate:['Po-Heben am Stuhl','Scheibe auf die Hüfte. Erst einbeinig, bis nichts mehr sauber geht, Seite wechseln – dann beidbeinig weiter bis Schluss.'],
 loop:['Po-Heben am Stuhl','Band über den Knien. Erst einbeinig, bis nichts mehr sauber geht, Seite wechseln – dann beidbeinig weiter bis Schluss.'],
 band:['Po-Heben am Stuhl','Band über die Hüfte, Enden unter den Füßen. Erst einbeinig, bis nichts mehr sauber geht, Seite wechseln – dann beidbeinig weiter bis Schluss.']};
/* Schwanger-Modus: nichts flach auf dem Rücken (auch kein Po-Heben am Stuhl), nichts einbeinig ohne Halt, die Scheibe nur, wer Last gewohnt ist */
const SOP_PO_PG={
 loop:[['Seitschritte mit Mini-Band','Band über den Knien, leicht in die Hocke. Kleine Schritte zur Seite, eine Hand an der Wand.','Ohne Band.'],
  ['Stuhl-Kniebeuge mit Mini-Band','Band über den Knien. Bis zum Stuhl absetzen, Knie nach außen, beim Aufstehen ausatmen.','Ohne Band.'],
  ['Auf die Stufe steigen','Unterste Stufe, Hand fest am Geländer, ohne Band. Langsam hoch, langsam runter.','Kleinere Stufe.'],
  ['Abspreizen in Seitlage mit Mini-Band','Auf der Seite liegen, Kopf auf dem Arm, Band über den Knien. Oberes Bein heben, langsam ab.','Ohne Band.'],
  ['Bein nach hinten mit Mini-Band','Vierfüßler, Band über den Knien. Knie gebeugt, Fußsohle zur Decke. Rücken bleibt ruhig.','Ohne Band.']],
 band:[['Kniebeuge mit Band','Band unter den Füßen, Enden an den Schultern. Bis zum Stuhl absetzen, beim Aufstehen ausatmen.','Ohne Band.'],
  ['Hüftbeugen mit Band','Band unter den Füßen, Enden greifen. Po nach hinten, Rücken lang. Nur so tief, wie es angenehm ist.','Band lockerer greifen.'],
  ['Durchziehen mit Band','Band tief am Treppenpfosten, Rücken zum Pfosten, Band zwischen den Beinen greifen. Nur so weit vorbeugen, wie der Bauch Platz hat, langsam aufrichten.','Näher an den Pfosten.'],
  ['Auf die Stufe steigen','Unterste Stufe, Hand fest am Geländer, ohne Band. Langsam hoch, langsam runter.','Kleinere Stufe.'],
  ['Bein nach hinten mit Band','Vierfüßler, Band um die Fußsohle, Enden unter den Händen. Bein nach hinten strecken, Rücken bleibt ruhig.','Ohne Band.']],
 plate:[['Kniebeuge zum Stuhl mit Scheibe','Scheibe eng vor die Brust – nur, wenn du Gewicht gewohnt bist. Bis zum Stuhl absetzen, beim Aufstehen ausatmen.','Ohne Scheibe.'],
  ['Hüftbeugen mit Scheibe','Scheibe vor den Oberschenkeln – oder ohne. Po nach hinten, Rücken lang, langsam aufrichten.','Ohne Scheibe.'],
  ['Auf die Stufe steigen','Unterste Stufe, Hand fest am Geländer, ohne Scheibe. Langsam hoch, langsam runter.','Kleinere Stufe.'],
  ['Ausfallschritt im Stand','Kleiner Schritt, eine Hand am Stuhl, ohne Scheibe. Gerade runter und hoch, Füße bleiben stehen.','Weniger tief.'],
  ['Breite Kniebeuge mit Scheibe','Füße breit, Scheibe eng vor die Brust, Knie nach außen. Nur so tief, wie es angenehm ist.','Ohne Scheibe.']]};
['Po-Heben einbeinig am Stuhl','Po-Heben einbeinig, Fuß auf dem Stuhl','Bein nach hinten mit Mini-Band','Abspreizen in Seitlage mit Mini-Band','Ausfallschritt mit Band','Bein nach hinten mit Band',
 'Muschel mit Mini-Band','Po-Heben einbeinig am Stuhl mit Mini-Band','Ausfallschritt im Stand','Kniebeuge einbeinig zum Stuhl','Auf den Stuhl steigen','Auf die Stufe steigen','Ausfallschritt, Fuß auf dem Stuhl','Hüftbeugen einbeinig mit Scheibe'].forEach(n=>HOME_LR.add(n));
const sopPoList=()=>(sopPreg()?SOP_PO_PG:SOP_PO)[sopPoEq()];
/* Was bereitlegen fürs Po-Training: aus den Texten, das gewählte Gerät ausdrücklich dazu */
function sopPoNeed(L){const n=sopNeed(L.map(x=>[x[0],0,x[1]])),e=SOP_EQ[sopPoEq()][1];return sopPoEq()==='plate'||n.includes(e)?n:n+', '+e}
/* Po-Training als viertes Hütten-Training (zählt als Krafteinheit, Tag „Beine“) */
SOP_HOME.po={n:'Po-Training',k:'Po',sub:'Po · Hüfte · Beinrückseite',
 get warm(){return [sopPreg()?['Stuhl-Kniebeugen',40,'Zum Aufwärmen: locker bis zum Stuhl absetzen und wieder aufstehen.']:['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],['Hüftbeugen im Stand',40,'Ohne Gewicht: Po weit nach hinten, Rücken lang. Zum Aufwärmen.'],...(sopPreg()?[]:[['Ausfallschritte ohne Gewicht',40,'Locker, abwechselnd links und rechts. Zum Einstimmen auf den ersten Satz.']])]},
 get circ(){return sopPoList()},
 cool:[['Po-Dehnung im Sitzen links',30,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Po-Dehnung im Sitzen rechts',30,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Hüftbeuger links',30,'Ausfallschritt, Hüfte nach vorn.'],['Hüftbeuger rechts',30,'Ausfallschritt, Hüfte nach vorn.']]};
/* Strichmännchen: neue Namen auf vorhandene Figuren legen */
{const M=MOVES,f=(...k)=>{for(const x of k)if(M[x])return{...M[x]};return null},A={
 'Po-Heben einbeinig am Stuhl':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben am Stuhl':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben am Stuhl mit Mini-Band':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben einbeinig am Stuhl mit Mini-Band':f('Hip Thrust am Sofa','Glute Bridges'),'Ausfallschritte ohne Gewicht':f('Ausfallschritte'),
 'Po-Heben am Stuhl mit Band':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben einbeinig, Fuß auf dem Stuhl':f('Glute Bridges'),'Breite Kniebeuge mit Scheibe':f('Breite Kniebeugen','Kniebeugen'),
 'Seitschritte mit Mini-Band':f('Band-Seitschritte','Seitschritte im Stand'),'Bein nach hinten mit Mini-Band':f('Bein nach hinten'),'Bein nach hinten mit Band':f('Bein nach hinten'),
 'Abspreizen in Seitlage mit Mini-Band':f('Seitliches Beinheben'),'Muschel mit Mini-Band':f('Muschel'),'Kniebeuge-Pulse mit Mini-Band':f('Breite Kniebeugen','Kniebeugen'),
 'Stuhl-Kniebeuge mit Mini-Band':f('Stuhl-Kniebeugen','Kniebeugen'),'Kniebeuge mit Band':f('Stuhl-Kniebeugen','Kniebeugen'),'Kniebeugen mit Band':f('Kniebeugen'),
 'Kniebeuge zum Stuhl mit Scheibe':f('Stuhl-Kniebeugen','Kniebeugen'),'Durchziehen mit Band':f('Hüftbeugen im Stand'),'Hüftbeugen mit Band':f('Hüftbeugen im Stand'),
 'Ausfallschritt mit Band':f('Ausfallschritte'),'Ausfallschritt im Stand':f('Ausfallschritte'),'Po-Dehnung im Sitzen':f('Po-Dehnung im Sitzen')};
 for(const [n,m] of Object.entries(A))if(m&&!M[n])M[n]=m}

/* Sätze: [Übungen, Sätze] je Länge. Schwanger-Modus nie mehr als 3 Sätze und 5 Übungen. */
function sopSetCfg(d){const k=(S.prof&&S.prof.hlen)||'n',pg=sopPreg(),po=d==='po';
 const T=pg?{k:[3,3],n:[4,3],l:[5,3]}:{k:[3,3],n:[4,3],l:[po?5:4,4]},[e,r]=T[k]||T.n;
 /* max = Deckel der Uhr, est = übliche Satzdauer (für die Minuten-Angabe), rest = Satzpause, next = Pause vor der nächsten Übung */
 /* Schwanger-Modus: pregGaps verlängert die Pausen noch um rund ein Viertel – so kommen etwa 90 Sekunden heraus */
 return{e,r,max:pg?40:120,est:pg?35:50,rest:pg?70:75,next:pg?70:90}}
const sopSetList=d=>(d==='po'?sopPoList():sopCirc(d).filter(([n])=>!HOME_HOLD.test(n)&&!/Stütz/.test(n))).slice(0,sopSetCfg(d).e);
function sopSetSteps(d){const P=HOME[d],c=sopSetCfg(d),L=sopSetList(d),st=[...P.warm];
 L.forEach(([n,h,e],i)=>{for(let k=1;k<=c.r;k++){const m={rd:k,rn:c.r,ex:i+1,en:L.length,easy:e,set:1,est:c.est,...(sopHard()?{hard:sopUp(n)}:{})};
   if(HOME_LR.has(n)){const sd=Math.round(c.max*.7/5)*5,m2={...m,est:Math.round(c.est*.7)};st.push([n+' links',sd,h,m2],[n+' rechts',sd,h,m2])}else st.push([n,c.max,h,m]);
   if(k<c.r)st.push(['Pause',c.rest,`Gleich Satz ${k+1} von ${c.r}`])}
  if(i<L.length-1)st.push(['Pause',c.next,'Nächste Übung'])});
 const f=d==='po'&&!sopPreg()&&SOP_PO_FIN[sopPoEq()];
 if(f)st.push(['Pause',60,'Zum Schluss: Ausbrenner'],[f[0],180,f[1],{rd:1,rn:1,ex:L.length+1,en:L.length+1,set:1,fin:1,est:75}]);
 return [...st,...P.cool]}
/* Minuten-Angabe: Sätze enden nach Gefühl, darum mit der üblichen Satzdauer rechnen statt mit dem Deckel */
const sopEstSec=x=>(x[3]&&x[3].est)||x[1];
/* Hinweis unter der Übung: wann der Satz zu Ende ist. Nach „mehr wären gegangen“ wird der nächste Satz schwerer. */
/* Eine Stufe schwerer, je Übung – ohne mehr Gewicht */
function sopUp(n){return /Ausfallschritt/.test(n)?'unten 2 Sekunden halten, 4 Sekunden runter':/steigen/.test(n)?'5 Sekunden absenken, unten nur antippen':/Po-Heben einbeinig/.test(n)?'oben 3 Sekunden halten, 4 Sekunden ab'
 :/Po-Heben/.test(n)?'einbeinig, oben 3 Sekunden halten':/Hüftbeugen einbeinig/.test(n)?'4 Sekunden runter, unten 1 Sekunde halten':/Kniebeuge einbeinig/.test(n)?'5 Sekunden absetzen, ohne Hilfe hoch'
 :/Seitschritte/.test(n)?'tiefer in die Hocke, kleinere Schritte':/Abspreizen|Bein nach hinten/.test(n)?'oben 2 Sekunden halten':/mit Band|Durchziehen/.test(n)?'Band eine Handbreit kürzer greifen':'4 Sekunden runter, unten 2 Sekunden halten'}
const sopMore=name=>typeof wo!=='undefined'&&wo&&wo.rir&&wo.rir[woSide(name)]===4;
function sopSetTip(m,name){if(sopPreg())return 'Hör auf, wenn noch 2–3 gegangen wären. Ausatmen, nicht pressen – du solltest dabei noch sprechen können. Druck nach unten? Aufhören.';
 if(m.fin)return 'Ein Satz, ohne Pause. Oben 1 Sekunde halten.';
 return sopMore(name)?`Dieser Satz schwerer: ${sopUp(woSide(name))}.`
  :`Langsam: 3 Sekunden runter. ${m.rd===m.rn?'Letzter Satz: bis höchstens noch eine ginge.':'Hör auf, wenn du nur noch 1–2 schaffen würdest.'}`}
/* In der Satzpause steht der Hinweis nur, wenn sich etwas ändert (nächster Satz schwerer) */
const sopTipShow=cur=>!(cur[0]==='Pause'&&/^Gleich Satz/.test(cur[2]||''));
const sopRirTxt=(v,n,last)=>v===0?(last?'Am Anschlag. Im letzten Satz darf es so sein.':'Am Anschlag. Nächsten Satz eine früher aufhören.'):v===2?'Genau richtig. So weiter.':v===4?`Nächster Satz schwerer: ${sopUp(n)}.`:'';
/* Satzpause: kurze Frage zur Anstrengung (nicht im Schwanger-Modus), Wiederholungen freiwillig */
function sopRirHtml(next){if(!next)return '';const last=!!(next[3]&&next[3].rd===next[3].rn),n=woSide(next[0]),v=wo.rir&&wo.rir[n],rp=(wo.reps&&wo.reps[n])||'',lr=typeof HOME_LR!=='undefined'&&HOME_LR.has(n);
 const reps=typeof HOME_HOLD!=='undefined'&&HOME_HOLD.test(n)?'':`<label class="woreps"><span>Wiederholungen eben${lr?', pro Seite':''} <small>(freiwillig)</small></span><input inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${rp}" data-wo-reps="${esc(n)}"></label>`;
 if(sopPreg())return `<div class="worir"><p class="worest">${/Seitlage|Bein nach hinten/.test(n)?'Locker durchatmen. Vom Boden über die Seite aufstehen.':'In der Pause locker gehen, einen Schluck trinken.'}</p>${reps}</div>`;
 return `<fieldset class="worir"><legend>Wie viele wären noch gegangen?</legend>${[[0,'0','keine mehr'],[2,'1–2','eine bis zwei'],[4,'3+','drei oder mehr']].map(([k,l,al])=>`<label><input type="radio" name="worir" value="${k}"${v===k?' checked':''} data-wo-rir="${esc(n)}" aria-label="${l}, ${al}"><span aria-hidden="true">${l}</span></label>`).join('')}
 <p class="worirt">${sopRirTxt(v,n,last)}</p>${reps}</fieldset>`}
document.addEventListener('input',ev=>{const i=ev.target.closest&&ev.target.closest('[data-wo-reps]');if(!i||typeof wo==='undefined'||!wo)return;const v=Math.round(+String(i.value).replace(/\D/g,'')||0);wo.reps=wo.reps||{};
 if(v>0&&v<500)wo.reps[i.dataset.woReps]=Math.max(v,0);else delete wo.reps[i.dataset.woReps]});
document.addEventListener('change',ev=>{const i=ev.target.closest&&ev.target.closest('[data-wo-rir]');if(i&&typeof wo!=='undefined'&&wo){wo.rir=wo.rir||{};wo.rir[i.dataset.woRir]=+i.value;woRender();
  const j=document.querySelector(`[data-wo-rir][value="${i.value}"]`);if(j){try{j.focus({preventScroll:true})}catch(e){}}
  if(typeof woLive!=='undefined'){woLive.textContent='';const nx=woSteps()[wo.i+1],t=sopRirTxt(+i.value,i.dataset.woRir,!!(nx&&nx[3]&&nx[3].rd===nx[3].rn));setTimeout(()=>{woLive.textContent=t},120)}return}
 const s=ev.target.closest&&ev.target.closest('[data-sopk]');if(!s)return;const k=s.dataset.sopk;
 if(k==='style')sopSet('sopst',s.value==='m'?'m':'');else if(k==='eq')sopSet('sopeq',s.value);render();
 sopKeep={sel:`[data-sopk="${k}"][value="${s.value}"]`,t:Date.now()+2500};sopKeepFocus()});
/* Fokus bleibt auf der gewählten Option – auch wenn Speichern oder Abgleich die Seite kurz danach neu zeichnen */
let sopKeep=null;
function sopKeepFocus(){if(!sopKeep||Date.now()>sopKeep.t)return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected)return;const j=document.querySelector(sopKeep.sel);if(j)try{j.focus({preventScroll:true})}catch(e){}}
{const _r=render;render=function(){_r();sopKeepFocus()}}

/* ===================== TRAINING-TAB ===================== */
const sopRadio=(k,v,on,l,s)=>`<label class="sopopt"><input type="radio" name="sop_${k}" value="${v}"${on?' checked':''} data-sopk="${k}"><span><b>${l}</b>${s?`<small>${s}</small>`:''}</span></label>`;
/* Umschalter Ausdauer | Muskelaufbau: gilt für A, B und C. Das Po-Training läuft immer in Sätzen. */
function sopStyleHtml(){const m=sopStyle()==='m',pg=sopPreg();
 return `<fieldset class="sopsw"><legend>Trainingsart</legend><div>${sopRadio('style','a',!m,'Ausdauer','Übungen durchwechseln')}${sopRadio('style','m',m,'Muskelaufbau',pg?'3 Sätze je Übung':'3–4 Sätze je Übung')}</div>
 <p>${m?(pg?'Eine Übung, drei Sätze am Stück. Du hörst auf, wenn noch 2–3 gegangen wären.':'Eine Übung, drei bis vier Sätze am Stück. Du beendest jeden Satz selbst.'):'Zirkel: jede Übung einmal, kurze Pausen, mehrere Runden.'}</p>${m&&!pg?'<p class="sopeat">Dazu gehört Essen: am Trainingstag und am Tag danach bis ans Kalorien-Ziel, zu jeder Mahlzeit ein bis zwei handtellergroße Portionen Eiweiß (Quark, Eier, Fisch, Fleisch, Linsen).</p>':''}</fieldset>`}
const sopSetInfo=d=>{const c=sopSetCfg(d);return `${sopSetList(d).length} Übungen · ${c.r} Sätze`};
/* Karte „Po-Training“ unter dem Plan: Gerät wählen, Übungen ansehen, starten */
function sopPoCardHtml(){const eq=sopPoEq(),pg=sopPreg(),L=sopSetList('po'),min=homeMin('po'),f=!pg&&SOP_PO_FIN[eq],c=sopSetCfg('po');
 return `<section class="soppo" aria-labelledby="sopPoH"><div class="sopband">${sopLights()}<div class="soph"><h3 id="sopPoH" tabindex="-1">Po-Training</h3><span>${c.r} Sätze je Übung</span></div></div>
 <p class="soppol">${pg?'Ruhige, kräftige Sätze für Po und Hüfte, nichts flach auf dem Rücken. Höchstens jeden zweiten Tag.':'Harte, langsame Sätze für den Po. Höchstens jeden zweiten Tag, drei Mal pro Woche – der Muskel wächst in der Pause.'}</p>
 <fieldset class="sopsw eq"><legend>Womit?</legend><div>${Object.entries(SOP_EQ).map(([k,v])=>sopRadio('eq',k,eq===k,v[0])).join('')}</div>
 ${pg&&eq==='plate'?'<p>Die Scheibe nur, wenn du Gewicht gewohnt bist. Jede Übung geht auch ohne.</p>':!pg&&eq==='loop'?'<p>Das Mini-Band trifft vor allem den seitlichen Po. Für den meisten Aufbau: Scheibe oder langes Band.</p>':''}</fieldset>
 <details class="sopfree soppoex"><summary>Liste: ${L.length} Übungen · ${c.r} Sätze${f?' + Ausbrenner':''}</summary><ol class="hwl">${L.map(([x,h])=>`<li>${moveSvg(x,'hwfig',x)}<div><b>${esc(x)}</b><span>${esc(h)}</span></div></li>`).join('')}${f?`<li>${moveSvg(f[0],'hwfig',f[0])}<div><b>Ausbrenner: ${esc(f[0])}</b><span>${esc(f[1])}</span></div></li>`:''}</ol>
 <p class="hwnote"><b>Du brauchst:</b> ${esc(sopPoNeed(L))}.</p></details>
 ${pg?'<p class="hwnote soppon"><b>Schmerz am Schambein oder Kreuzbein?</b> Übungen auf einem Bein und mit gespreizten Beinen auslassen (Seitschritte, Abspreizen, Stufe, Ausfallschritt) – im Training „Übung auslassen“. Füße enger, kleinere Bewegungen.</p><p class="hwnote soppon"><b>Druck nach unten oder Urinverlust?</b> Satz beenden, danach leichter weiter. Bleibt es, für heute aufhören.</p><p class="hwnote soppon"><b>Vorher:</b> eine Kleinigkeit essen, Wasser hinstellen.':'<p class="hwnote soppon">Sichtbar wird es nach sechs bis acht Wochen – hier legst du den Anfang.'}</p>
 <button class="primary hwgo sopgo2" data-home="po">Po-Training starten · ca. ${min} min</button></section>`}
/* Von der Startseite zum Po-Training springen */
function sopGoPo(){view='train';render();const h=document.getElementById('sopPoH');if(h){try{h.scrollIntoView({block:'start'})}catch(e){}try{h.focus({preventScroll:true})}catch(e){}}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-sopgo]');if(b&&b.dataset.sopgo==='po')sopGoPo()});
