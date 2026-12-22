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

/* Übung: [Name, Anleitung, Leichter]. Reihenfolge: die schwerste Hüftstreck-Übung zuerst, einbeinig vor beidbeinig. */
const SOP_PO={
 plate:[['Po-Heben einbeinig am Stuhl','Schultern auf die Stuhlkante, Stuhl an die Wand, Scheibe auf die Hüfte. Ein Bein hoch, Hüfte hochdrücken, oben 2 Sekunden halten. Kinn zur Brust.','Beide Füße am Boden.'],
  ['Ausfallschritt, Fuß auf dem Stuhl','Scheibe vor die Brust, langer Schritt, Oberkörper leicht vor. Tief runter, halb hoch, wieder tief, dann ganz hoch.','Ohne Scheibe, ohne den halben Weg.'],
  ['Auf den Stuhl steigen','Stuhl an die Wand, Scheibe vor die Brust. Hochsteigen, 3 Sekunden absenken, unten nicht abdrücken.','Unterste Treppenstufe, ohne Scheibe.'],
  ['Hüftbeugen einbeinig mit Scheibe','Scheibe in beiden Händen, ein Bein nach hinten. Po weit nach hinten, Rücken lang, 3 Sekunden runter.','Hinteren Fuß am Boden antippen.'],
  ['Breite Kniebeuge mit Scheibe','Füße breit, Scheibe vor die Brust, Knie nach außen. Unten 2 Sekunden halten.','Ohne Scheibe.']],
 loop:[['Po-Heben am Stuhl mit Mini-Band','Schultern auf die Stuhlkante, Stuhl an die Wand, Band über den Knien, Scheibe auf die Hüfte. Knie nach außen drücken, oben 3 Sekunden halten.','Ohne Scheibe.'],
  ['Po-Heben einbeinig, Fuß auf dem Stuhl','Rückenlage, eine Ferse auf den Stuhl, anderes Bein hoch. Hüfte hochdrücken, oben kurz halten.','Beide Fersen auf den Stuhl.'],
  ['Seitschritte mit Mini-Band','Band um die Füße, halbe Hocke. Kleine Schritte zur Seite, das Band bleibt immer gespannt.','Band über die Knie.'],
  ['Bein nach hinten mit Mini-Band','Vierfüßler, Band über den Knien. Knie gebeugt, Fußsohle zur Decke, oben 2 Sekunden halten.','Ohne Band.'],
  ['Abspreizen in Seitlage mit Mini-Band','Seitlage, Band über den Knöcheln. Oberes Bein gestreckt heben, Fußspitze leicht nach unten, langsam ab.','Band über die Knie.']],
 band:[['Po-Heben am Stuhl mit Band','Schultern auf die Stuhlkante, Stuhl an die Wand. Band über die Hüfte, Enden unter den Füßen. Hüfte hoch, oben 2 Sekunden halten.','Band lockerer greifen.'],
  ['Durchziehen mit Band','Band tief am Treppenpfosten, Rücken zum Pfosten, Band zwischen den Beinen greifen. Po weit nach hinten, dann Hüfte kräftig nach vorn.','Näher an den Pfosten.'],
  ['Ausfallschritt mit Band','Band unter dem vorderen Fuß, Enden an den Schultern. Tief runter, halb hoch, wieder tief, dann ganz hoch.','Ohne Band.'],
  ['Hüftbeugen mit Band','Band doppelt unter den Füßen, Enden greifen. Po weit nach hinten, Rücken lang, 3 Sekunden runter.','Band einfach statt doppelt.'],
  ['Bein nach hinten mit Band','Vierfüßler, Band um die Fußsohle, Enden unter den Händen. Bein nach hinten strecken, hinten 2 Sekunden halten.','Ohne Band.']]};
/* Zum Schluss ein Ausbrenner: ein Satz, so viele wie gehen */
const SOP_PO_FIN={plate:['Po-Heben am Stuhl','Beide Füße am Boden, Scheibe auf die Hüfte. Ohne Pause, so viele wie gehen.'],
 loop:['Kniebeuge-Pulse mit Mini-Band','Band über den Knien, in der Hocke bleiben. Kleine Bewegungen, Knie nach außen.'],
 band:['Kniebeugen mit Band','Band unter den Füßen, Enden an den Schultern. Ohne Pause, so viele wie gehen.']};
/* Schwanger-Modus: nichts flach auf dem Rücken, nichts einbeinig ohne Halt, die Scheibe nur, wer Last gewohnt ist */
const SOP_PO_PG={
 loop:[['Seitschritte mit Mini-Band','Band über den Knien, leicht in die Hocke. Kleine Schritte zur Seite, eine Hand an der Wand.','Ohne Band.'],
  ['Stuhl-Kniebeuge mit Mini-Band','Band über den Knien. Bis zum Stuhl absetzen, Knie nach außen, beim Aufstehen ausatmen.','Ohne Band.'],
  ['Abspreizen in Seitlage mit Mini-Band','Seitlage, Kopf auf dem Arm, Band über den Knien. Oberes Bein heben, langsam ab.','Ohne Band.'],
  ['Muschel mit Mini-Band','Seitlage, Knie gebeugt, Band über den Knien. Oberes Knie öffnen, Füße bleiben zusammen.','Ohne Band.'],
  ['Bein nach hinten mit Mini-Band','Vierfüßler, Band über den Knien. Knie gebeugt, Fußsohle zur Decke. Rücken bleibt ruhig.','Ohne Band.']],
 band:[['Kniebeuge mit Band','Band unter den Füßen, Enden an den Schultern. Bis zum Stuhl absetzen, beim Aufstehen ausatmen.','Ohne Band.'],
  ['Hüftbeugen mit Band','Band unter den Füßen, Enden greifen. Po nach hinten, Rücken lang. Nur so tief, wie es angenehm ist.','Band lockerer greifen.'],
  ['Durchziehen mit Band','Band tief am Treppenpfosten, Rücken zum Pfosten, Band zwischen den Beinen greifen. Po nach hinten, Hüfte nach vorn.','Näher an den Pfosten.'],
  ['Bein nach hinten mit Band','Vierfüßler, Band um die Fußsohle, Enden unter den Händen. Bein nach hinten strecken, Rücken bleibt ruhig.','Ohne Band.'],
  ['Po-Heben am Stuhl mit Band','Schultern auf die Stuhlkante, Stuhl an die Wand, Oberkörper bleibt schräg. Band über die Hüfte, Enden unter den Füßen. Hüfte hoch, ausatmen.','Ohne Band.']],
 plate:[['Kniebeuge zum Stuhl mit Scheibe','Scheibe eng vor die Brust – nur, wenn du Gewicht gewohnt bist. Bis zum Stuhl absetzen, beim Aufstehen ausatmen.','Ohne Scheibe.'],
  ['Breite Kniebeuge mit Scheibe','Füße breit, Scheibe eng vor die Brust, Knie nach außen. Nur so tief, wie es angenehm ist.','Ohne Scheibe.'],
  ['Auf die Stufe steigen','Unterste Stufe, Hand fest am Geländer, ohne Scheibe. Langsam hoch, langsam runter.','Kleinere Stufe.'],
  ['Ausfallschritt im Stand','Kleiner Schritt, eine Hand am Stuhl, ohne Scheibe. Gerade runter und hoch, Füße bleiben stehen.','Weniger tief.'],
  ['Hüftbeugen mit Scheibe','Scheibe vor den Oberschenkeln – oder ohne. Po nach hinten, Rücken lang, langsam aufrichten.','Ohne Scheibe.']]};
['Po-Heben einbeinig am Stuhl','Po-Heben einbeinig, Fuß auf dem Stuhl','Bein nach hinten mit Mini-Band','Abspreizen in Seitlage mit Mini-Band','Ausfallschritt mit Band','Bein nach hinten mit Band',
 'Muschel mit Mini-Band','Ausfallschritt im Stand'].forEach(n=>HOME_LR.add(n));
const sopPoList=()=>(sopPreg()?SOP_PO_PG:SOP_PO)[sopPoEq()];
/* Po-Training als viertes Hütten-Training (zählt als Krafteinheit, Tag „Beine“) */
SOP_HOME.po={n:'Po-Training',k:'Po',sub:'Po · Hüfte · Beinrückseite',
 warm:[['Seitschritte im Stand',40,'Locker warm werden, Arme mit.'],['Hüftbeugen im Stand',40,'Ohne Gewicht: Po weit nach hinten, Rücken lang. Zum Aufwärmen.']],
 get circ(){return sopPoList()},
 cool:[['Po-Dehnung im Sitzen links',30,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Po-Dehnung im Sitzen rechts',30,'Knöchel aufs Knie, aufrecht nach vorn lehnen.'],['Hüftbeuger links',30,'Ausfallschritt, Hüfte nach vorn.'],['Hüftbeuger rechts',30,'Ausfallschritt, Hüfte nach vorn.']]};
/* Strichmännchen: neue Namen auf vorhandene Figuren legen */
{const M=MOVES,f=(...k)=>{for(const x of k)if(M[x])return{...M[x]};return null},A={
 'Po-Heben einbeinig am Stuhl':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben am Stuhl':f('Hip Thrust am Sofa','Glute Bridges'),'Po-Heben am Stuhl mit Mini-Band':f('Hip Thrust am Sofa','Glute Bridges'),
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
 return{e,r,max:pg?40:70,est:pg?35:50,rest:pg?70:75,next:pg?70:90}}
const sopSetList=d=>(d==='po'?sopPoList():sopCirc(d).filter(([n])=>!HOME_HOLD.test(n)&&!/Stütz/.test(n))).slice(0,sopSetCfg(d).e);
function sopSetSteps(d){const P=HOME[d],c=sopSetCfg(d),L=sopSetList(d),st=[...P.warm];
 L.forEach(([n,h,e],i)=>{for(let k=1;k<=c.r;k++){const m={rd:k,rn:c.r,ex:i+1,en:L.length,easy:e,set:1,est:c.est};
   if(HOME_LR.has(n)){const sd=Math.round(c.max*.7/5)*5,m2={...m,est:Math.round(c.est*.7)};st.push([n+' links',sd,h,m2],[n+' rechts',sd,h,m2])}else st.push([n,c.max,h,m]);
   if(k<c.r)st.push(['Pause',c.rest,`Gleich Satz ${k+1} von ${c.r}`])}
  if(i<L.length-1)st.push(['Pause',c.next,'Nächste Übung'])});
 const f=d==='po'&&!sopPreg()&&SOP_PO_FIN[sopPoEq()];
 if(f)st.push(['Pause',60,'Zum Schluss: Ausbrenner'],[f[0],45,f[1],{rd:1,rn:1,ex:L.length+1,en:L.length+1,set:1,fin:1,est:45}]);
 return [...st,...P.cool]}
/* Minuten-Angabe: Sätze enden nach Gefühl, darum mit der üblichen Satzdauer rechnen statt mit dem Deckel */
const sopEstSec=x=>(x[3]&&x[3].est)||x[1];
/* Hinweis unter der Übung: wann der Satz zu Ende ist. Nach „mehr wären gegangen“ wird der nächste Satz schwerer. */
function sopSetTip(m,name){if(sopPreg())return 'Hör auf, wenn noch 2–3 gegangen wären. Beim Hochkommen ausatmen, nicht pressen. Du kannst noch sprechen.';
 if(m.fin)return 'Ein Satz. So viele, wie sauber gehen.';
 const more=typeof wo!=='undefined'&&wo&&wo.rir&&wo.rir[woSide(name)]===4;
 return more?'Dieser Satz schwerer: 4 Sekunden runter, unten 2 Sekunden halten. Aufhören, wenn noch 1–3 gegangen wären.':'Langsam: 3 Sekunden runter. Aufhören, wenn noch 1–3 gegangen wären – meist nach 10 bis 20.'}
/* Satzpause: kurze Frage zur Anstrengung (nicht im Schwanger-Modus) */
function sopRirHtml(next){if(sopPreg()||!next)return '';const n=woSide(next[0]),v=wo.rir&&wo.rir[n];
 return `<fieldset class="worir"><legend>Wie viele wären noch gegangen?</legend>${[[0,'0–1'],[2,'2–3'],[4,'mehr']].map(([k,l])=>`<label><input type="radio" name="worir" value="${k}"${v===k?' checked':''} data-wo-rir="${esc(n)}"><span>${l}</span></label>`).join('')}
 <p role="status">${v===4?'Dann wird der nächste Satz schwerer: langsamer runter, unten halten.':v===0?'Genau richtig. Nutz die Pause ganz.':v===2?'Passt so. Weiter im gleichen Tempo.':''}</p></fieldset>`}
document.addEventListener('change',ev=>{const i=ev.target.closest&&ev.target.closest('[data-wo-rir]');if(i&&typeof wo!=='undefined'&&wo){wo.rir=wo.rir||{};wo.rir[i.dataset.woRir]=+i.value;woRender();
  const j=document.querySelector(`[data-wo-rir][value="${i.value}"]`);if(j)try{j.focus({preventScroll:true})}catch(e){}return}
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
 <p>${m?(pg?'Eine Übung, drei Sätze am Stück, dazwischen 90 Sekunden Pause. Du hörst auf, wenn noch 2–3 Wiederholungen gegangen wären.':'Eine Übung, drei bis vier Sätze am Stück, bis der Muskel müde ist. Du beendest jeden Satz selbst. Muskeln mögen Eiweiß: zu jeder Mahlzeit etwas davon.'):'Zirkel: jede Übung einmal, kurze Pausen, mehrere Runden. Der Puls bleibt oben.'}</p></fieldset>`}
const sopSetInfo=d=>{const c=sopSetCfg(d);return `${sopSetList(d).length} Übungen · ${c.r} Sätze`};
/* Karte „Po-Training“ unter dem Plan: Gerät wählen, Übungen ansehen, starten */
function sopPoCardHtml(){const eq=sopPoEq(),pg=sopPreg(),L=sopPoList(),min=homeMin('po'),f=!pg&&SOP_PO_FIN[eq],c=sopSetCfg('po');
 return `<section class="soppo" aria-labelledby="sopPoH"><div class="sopband">${sopLights()}<div class="soph"><h3 id="sopPoH" tabindex="-1">Po-Training</h3><span>${pg?'in deinem Tempo':'auf Muskelaufbau'}</span></div></div>
 <p class="soppol">${pg?'Drei Sätze je Übung, ruhig und kräftig. Nichts flach auf dem Rücken.':'Schwere, langsame Sätze für Po und Hüfte. Höchstens jeden zweiten Tag, der Muskel wächst in der Pause.'}</p>
 <fieldset class="sopsw eq"><legend>Womit?</legend><div>${Object.entries(SOP_EQ).map(([k,v])=>sopRadio('eq',k,eq===k,v[0])).join('')}</div>
 ${pg&&eq==='plate'?'<p>Die Scheibe nur, wenn du Gewicht gewohnt bist. Jede Übung geht auch ohne.</p>':!pg&&eq==='loop'?'<p>Das Mini-Band trifft vor allem den seitlichen Po. Für den meisten Aufbau: Scheibe oder langes Band.</p>':''}</fieldset>
 <details class="sopfree soppoex"><summary>${L.length} Übungen · ${c.r} Sätze${f?' · Ausbrenner':''}</summary><ol class="hwl">${L.map(([x,h])=>`<li>${moveSvg(x,'hwfig',x)}<div><b>${esc(x)}</b><span>${esc(h)}</span></div></li>`).join('')}${f?`<li>${moveSvg(f[0],'hwfig',f[0])}<div><b>Ausbrenner: ${esc(f[0])}</b><span>${esc(f[1])}</span></div></li>`:''}</ol>
 <p class="hwnote"><b>Du brauchst:</b> ${esc(sopNeed(L.map(x=>[x[0],0,x[1]])))}.</p></details>
 ${pg?`<p class="hwnote sopstop">${esc(SOP_STOP)}</p>`:''}
 <button class="primary hwgo" data-home="po">Po-Training starten · ${min} min</button></section>`}
/* Von der Startseite zum Po-Training springen */
function sopGoPo(){view='train';render();const h=document.getElementById('sopPoH');if(h){try{h.scrollIntoView({block:'start'})}catch(e){}try{h.focus({preventScroll:true})}catch(e){}}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-sopgo]');if(b&&b.dataset.sopgo==='po')sopGoPo()});
