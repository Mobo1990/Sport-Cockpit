/* Sport Cockpit – Kurz-Workouts mit Timer (aus den Coach-Challenges startbar) */
'use strict';
/* Schritte: [Name, Sekunden, Hinweis]. Name 'Pause' = Erholung. */
const WO={
 core:{n:'Core-Workout',min:6,lv:1,steps:[['Unterarmstütz',40,'Bauch und Po fest, Körper eine Linie.'],['Pause',20],['Crunches',40,'Langsam hoch, Blick zur Decke.'],['Pause',20],['Seitstütz links',30,'Hüfte hoch, nicht durchhängen.'],['Seitstütz rechts',30,'Hüfte hoch, nicht durchhängen.'],['Pause',20],['Beinheben',40,'Rücken bleibt am Boden, Beine langsam ab.'],['Pause',20],['Mountain Climbers',40,'Knie zügig zur Brust, Hüfte tief.'],['Pause',20],['Unterarmstütz',40,'Letzte Runde – durchhalten!']]},
 zirkel:{n:'Kurz-Zirkel',min:7,lv:1,steps:[['Hampelmänner',30,'Zum Warmwerden, locker.'],['Kniebeugen',40,'Fersen am Boden, tief runter.'],['Pause',15],['Liegestütze',40,'Knie am Boden ist okay.'],['Pause',15],['Ausfallschritte',40,'Abwechselnd links und rechts.'],['Pause',15],['Glute Bridges',40,'Oben kurz halten.'],['Pause',15],['Burpees',30,'Eigenes Tempo.'],['Pause',15],['Unterarmstütz',40,'Zum Schluss alles geben.']]}};
/* Mobility (5–6 und 10 min) mit Varianten: js/focus.js */
const PREP=10;/* Zeit zum Bereitlegen – „Los geht’s ›“ startet sofort */
let wo=null,woTick=null,woLock=null;
const woEl=(()=>{const d=document.createElement('div');d.id='wo';d.className='gym wo';d.setAttribute('role','dialog');d.setAttribute('aria-label','Kurz-Workout');d.setAttribute('aria-modal','true');document.body.appendChild(d);return d})();
/* Ansage für Screenreader: ein Knoten, der beim Neuzeichnen wieder eingehängt wird; gemeldet werden nur Wechsel, nie Sekunden */
const woLive=(()=>{const e=document.createElement('div');e.id='woLive';e.className='sr';e.setAttribute('role','status');e.setAttribute('aria-live','polite');return e})();
function woAnnounce(){if(!wo||wo.done)return;const st=woSteps(),c=st[wo.i],n=st[wo.i+1];if(!c)return;const lb=c[0]==='Pause'?`Pause, ${Math.round(c[1])} Sekunden. ${c[2]||''}${n&&n[0]!=='Pause'?'. Danach: '+n[0]:''}`:`${(typeof homeLabel==='function'&&homeLabel(wo.k,c))||''} ${c[0]}`.trim();woLive.textContent='';setTimeout(()=>{woLive.textContent=lb},150)}
/* Knieschonende Varianten für die Timer-Workouts (Profil „knieschonend“ oder Schalter vor dem Start) */
const KNEE_WO={'Kniebeugen':['Stuhl-Kniebeugen','Nur bis zum Stuhl absetzen, Knie hinter den Zehen.'],'Ausfallschritte':['Glute Bridges','Rückenlage, Hüfte hoch und kurz halten – ohne Druck aufs Knie.'],
 'Hampelmänner':['Step-Jacks','Ohne Sprung: abwechselnd seitlich raustippen, Arme hoch.'],'Burpees':['Burpees ohne Sprung','Beine nacheinander zurücksetzen, aufrichten ohne Sprung.']};
const KNEE_HINT={'Hüftbeuger links':'Kissen oder Handtuch unters hintere Knie.','Hüftbeuger rechts':'Kissen oder Handtuch unters hintere Knie.','Weltbeste Dehnung':'Kissen unters hintere Knie, Schritt etwas kürzer.',
 'Quadrizepsdehnung links':'Nur so weit ziehen, wie es angenehm ist – Handtuch um den Fuß hilft.','Quadrizepsdehnung rechts':'Nur so weit ziehen, wie es angenehm ist – Handtuch um den Fuß hilft.'};
const woKneeSteps=st=>st.map(x=>KNEE_WO[x[0]]?[KNEE_WO[x[0]][0],x[1],KNEE_WO[x[0]][1],x[3]]:KNEE_HINT[x[0]]?[x[0],x[1],KNEE_HINT[x[0]],x[3]]:x);
const woHasKnee=k=>woBase(k,0).some(x=>KNEE_WO[x[0]]||KNEE_HINT[x[0]]);
/* Zwischen Dehnungen 5 Sekunden zum Wechseln: „Seite wechseln“ bzw. bei den Dehn-Programmen „In Position gehen“ */
const woSide=n=>String(n).replace(/\s+(links|rechts)$/,'');
/* Zwischen zwei verschiedenen Übungen ohne Pause: 8 s (Dehnen 5 s) „In Position gehen“ (Orga-Zeit), links → rechts: 6 s „Seite wechseln“ */
const WO_GAP=8,WO_SIDE=6;
function woGaps(k,st){const out=[];st.forEach((x,i)=>{out.push(x);const nx=st[i+1];if(!nx||x[0]==='Pause'||nx[0]==='Pause')return;
  if(/links$/.test(x[0])&&/rechts$/.test(nx[0])&&woSide(x[0])===woSide(nx[0]))out.push(['Pause',WO_SIDE,'Seite wechseln']);else if(k!=='becken')out.push(['Pause',/^(mobil|flex_)/.test(k)?5:WO_GAP,'In Position gehen'])});return k!=='becken'&&typeof pregGaps==='function'?pregGaps(out):out}
/* Grundprogramm (bei Mobility die Variante), Stufe (Core/Zirkel: Fortgeschritten +10 s Übung, −5 s Pause), dann Tausch */
function woBase(k,v){const W=WO[k];return W.vars?W.vars[v==null?woVarIdx(k):v].steps:W.steps}
const woLvSteps=st=>st.map(x=>x[0]==='Pause'?[x[0],Math.max(10,x[1]-5),x[2],x[3]]:[x[0],x[1]+10,x[2],x[3]]);
function woSwap(x){if(x[0]==='Pause'||typeof ALT==='undefined')return x;const b=woSide(x[0]),a=ALT[b];if(!a)return x;const force=wo.preg&&a.p?'Schwanger-Modus':wo.knee&&a.k?'Knieschonend':'';
 return force||(wo.sw||{})[b]?[a.n+x[0].slice(b.length),x[1],a.h,{...(x[3]||{}),orig:b,force,why:a.r}]:x}
function woSteps(){let st=woBase(wo.k,wo.v);if(WO[wo.k].lv&&wo.lv==='f')st=woLvSteps(st);if(wo.knee)st=woKneeSteps(st);st=woGaps(wo.k,st.map(woSwap));return [['Gleich geht’s los',PREP,st[0][0]],...st]}
function woStart(k,ch){wo={k,ch,i:0,left:PREP,paused:false,done:false,last:Date.now(),knee:kneeOn(),lv:typeof woLv==='function'?woLv():'a',preg:typeof pregOn==='function'&&pregOn(),sw:{},v:WO[k].vars?woVarIdx(k):null};woAC();if(woExtra().length)wo.paused=true;woRun();woRender();
 try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>woLock=l).catch(()=>{})}catch(e){}}
function woRun(){clearInterval(woTick);woTick=setInterval(()=>{if(!wo||wo.paused||wo.done)return;const now=Date.now();wo.left-=(now-wo.last)/1000;wo.last=now;
 if(wo.left<=0)woNext();else{woUpd();const s=Math.ceil(wo.left);if(s!==wo.ls){wo.ls=s;const c=woSteps()[wo.i];if(!WO[wo.k].calm&&s>0&&s<=(c[0]==='Pause'||wo.i===0?3:5))woClick(s%2)}}},200)}
/* Töne (an/aus, Standard an; iPhone-Stummschalter stellt sie ohnehin stumm): Übungsstart = kurzer Doppelton aufwärts, Pause = tiefer Ton,
   letzte 5 s einer Übung (3 s einer Pause) = leises Uhr-Ticken */
const woSnd=()=>{try{return localStorage.getItem('sc.wotone')!=='0'}catch(e){return true}};
function woAC(){try{const C=window._woAC||(window._woAC=new (window.AudioContext||window.webkitAudioContext)());if(C.state==='suspended')C.resume();return C}catch(e){return null}}
function woTone(f,d,v,at,type){try{const C=woAC();if(!C)return;const o=C.createOscillator(),g=C.createGain(),t=C.currentTime+(at||0);o.type=type||'sine';o.frequency.value=f;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(C.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
function woBeep(n){if(!woSnd())return;for(let i=0;i<n;i++)woTone(880,.1,.09,i*.18)}
const woClick=hi=>{if(woSnd())woTone(hi?1800:1400,.035,.07,0,'triangle')};
const woGo=()=>{if(woSnd()){woTone(784,.09,.1);woTone(1175,.16,.1,.11)}};
const woRest=()=>{if(woSnd())woTone(523,.2,.08)};
function woBuzz(){try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
function woNext(){const st=woSteps();wo.i++;wo.last=Date.now();wo.t0=Date.now();if(wo.i>=st.length){woFinish();return}wo.left=st[wo.i][1];woBuzz();const c0=st[wo.i];if(WO[wo.k].calm)woBeep(c0[0]==='Pause'?1:2);else if(c0[2]==='Seite wechseln')woBeep(2);else if(c0[0]==='Pause')woRest();else woGo();woRender();woAnnounce();
 if(typeof homeSay==='function'){const c=st[wo.i],n=st[wo.i+1];homeSay(c[0]==='Pause'?(c[2]||'Pause')+(n&&n[0]!=='Pause'?'. Als Nächstes: '+n[0]+(n[2]?'. '+n[2]:''):''):c[0])}}
function woFinish(){const W0=WO[wo.k];wo.done=true;clearInterval(woTick);woBuzz();try{woLock&&woLock.release()}catch(e){}woLock=null;
 const d=today(),dd=ND(d),p0=dayScore(d).pt;if(/^home_/.test(wo.k)&&typeof homeFinish==='function')homeFinish(wo.k);if(/^fo_/.test(wo.k))foFinish(wo.k);/* Heim-Training zählt als Krafteinheit */if(wo.ch&&!(dd.ch||[]).includes(wo.ch)){const before=chDone(d).length;dd.ch=[...(dd.ch||[]),wo.ch];touch(d);
  if(chDone(d).length===3&&before<3)tell(`${S.prof.name||'Jemand'} hat alle Challenges geschafft`,`Heute alle 3 Coach-Challenges erledigt (+${chPoints(d)} Punkte). Und du?`)}
 wo.pts=dayScore(d).pt-p0;woRender();render();W0.calm?0:cheer({big:true,title:cheerWord(),sub:woTitle()+' geschafft',pts:wo.pts})}
function woClose(){clearInterval(woTick);try{woLock&&woLock.release()}catch(e){}woLock=null;wo=null;woRender()}
const woTitle=()=>{const W=WO[wo.k];return W.vars?W.n+' · '+W.vars[wo.v].t:W.n};
const woMinNow=()=>Math.round(woSteps().slice(1).reduce((a,x)=>a+x[1],0)/60);
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function woUpd(){const st=woSteps(),cur=st[wo.i],t=document.getElementById('woT'),r=document.getElementById('woR');if(!t)return;
 t.textContent=cur[0]!=='Pause'&&wo.i>0&&cur[3]&&cur[3].set?Math.floor(cur[1]-Math.max(0,wo.left)):Math.max(0,Math.ceil(wo.left));if(r)r.style.strokeDashoffset=(301.6*(1-wo.left/cur[1])).toFixed(1);
 const est=st.some(x=>x[3]&&x[3].est),rest=st.slice(wo.i+1).reduce((a,x)=>a+((x[3]&&x[3].est)||x[1]),0)+(cur[3]&&cur[3].est?Math.max(0,cur[3].est-(cur[1]-wo.left)):wo.left),tl=document.getElementById('woTotal');if(tl){const F=WO[wo.k].fo;tl.textContent=(F?(F.lv==='f'?'Fortgeschritten':'Anfänger')+' · ':'')+(est?'ca. '+Math.max(1,Math.round(rest/60))+' min':mmss(rest))+' übrig'}}
/* Startbildschirm: Variante, Stufe, knieschonend, was bereitlegen, Schwanger-Hinweis */
function woPrepHtml(W,st){const ch=(k,a,on,l)=>`<button class="${a==='knee'?'woknee':'wochip'}" data-wo-a="${a}" data-v="${k}" aria-pressed="${on}">${l}</button>`,fav=S.prof&&S.prof['mv_'+wo.k];let h='';
 if(W.vars)h+=wo.vopen?`<div class="wochips" role="group" aria-label="Variante">${ch('','mv',fav===undefined||fav==='','Täglich neu')}${W.vars.map((v,i)=>ch(i,'mv',String(fav)===String(i),esc(v.t))).join('')}</div>`
  :`<div class="wochips"><button class="wochip" data-wo-a="vopen" aria-expanded="false">Variante: ${esc(W.vars[wo.v].t)}${fav===undefined||fav===''?' (täglich neu)':''} ›</button></div>`;
 if(W.lv)h+=`<div class="wochips" role="group" aria-label="Stufe">${ch('a','lv',wo.lv==='a','Anfänger')}${ch('f','lv',wo.lv==='f','Fortgeschritten')}</div>`;
 if(woHasKnee(wo.k))h+=`<div class="wochips">${ch('','knee',!!wo.knee,wo.knee?'Knieschonend an':'Knieschonend')}</div>`;
 if(typeof woNeed==='function'&&!woExtra().length)h+=`<p class="woneed"><b>Bereitlegen:</b> ${esc(woNeed(st.slice(1)))}</p>`;
 if(W.note)h+=`<p class="woneed wonote">${esc(W.note)}</p>`;
 return h}
const woSndBtn=()=>{const on=woSnd(),say=on&&typeof homeSayOn==='function'&&homeSayOn();return `<button class="wosnd${on?' on':''}" data-wo-a="snd" aria-label="Ton: ${on?say?'Töne und Ansage':'Töne an':'aus'} – tippen zum Ändern">${on?say?'Ton: an + Ansage':'Ton: an':'Ton: aus'}</button>`};
/* Was außer der Matte gebraucht wird – steht dann groß oben und die Vorbereitung wartet auf „Los geht’s“ */
function woExtra(){if(!wo||typeof woNeed!=='function')return [];return woNeed(woSteps().slice(1)).split(', ').filter(x=>x&&x!=='Matte')}
/* Fertig: Teilen (Teilen-Menü des Handys) und an den Partner melden */
const woShareText=()=>`Ich habe gerade ${woMinNow()} Minuten ${woTitle()} geschafft${wo.pts>0?` (+${wo.pts} Punkte)`:''}. – Duo`;
function woShareHtml(W){const pa=typeof sharePartner==='function'&&sharePartner(),auto=W.fo&&W.fo.len===20;
 return `<div class="woshare"><button data-wo-a="share">Teilen</button>${pa&&HA.token&&!auto?`<button data-wo-a="tell"${wo.told?' disabled':''}>${wo.told?'Gesendet':'An '+esc(pa)}</button>`:auto&&pa?`<small>${esc(pa)} bekommt automatisch Bescheid</small>`:''}</div>`}
/* Fertig: gleich ein neues Training anbieten – derselbe Bereich mit anderen Übungen oder ein anderer Bereich */
function woMoreHtml(W){if(W.calm||W.home||typeof foSuggest!=='function')return '';const a=W.fo&&W.fo.a,w=foWeek(),rest=FO_ORDER.filter(x=>x!==a),o=rest.find(x=>!w.has(x))||rest.slice().sort((x,y)=>w.get(x)-w.get(y))[0];
 return `<div class="womore"><b>Noch eins?</b>${a?`<button data-fo="${a}"><b>${esc(FO[a].n)} nochmal</b><small>mit anderen Übungen · ${foMinOf(a)} min</small></button>`:''}<button data-fo="${o}"><b>${esc(FO[o].n)}</b><small>${esc(FO[o].w)} · ${foMinOf(o)} min</small></button></div>`}
/* Knopf „Alternative“: tauscht die aktuelle (in der Pause: die nächste) Übung für den Rest des Trainings – gleiche Zeit */
function woAltHtml(st){if(typeof ALT==='undefined')return '';const cur=st[wo.i],inP=cur[0]==='Pause'||wo.i===0,t=inP?st[wo.i+1]:cur;if(!t||t[0]==='Pause')return '';const m=t[3]||{};
 if(m.orig)return m.force||inP?'':`<button class="woalt back" data-wo-a="alt" data-v="${esc(m.orig)}" aria-label="Zurück zu ${esc(m.orig)}">Zurück zu ${esc(m.orig)}</button>`;
 const a=ALT[woSide(t[0])];return a?`<button class="woalt" data-wo-a="alt" data-v="${esc(woSide(t[0]))}" aria-label="Alternative: ${esc(a.n)}, ${esc(a.r)}"><b>Alternative</b><small>${esc(a.r)}</small></button>`:''}
function woRender(){if(!wo){woEl.classList.remove('on');woEl.innerHTML='';return}woEl.classList.add('on');const W=WO[wo.k],st=woSteps();
 /* Fokus über das Neuzeichnen retten (sonst fällt er nach jedem Knopf auf die Seite zurück) */
 const fa=document.activeElement,fin=fa&&woEl.contains(fa),fk=fin&&fa.dataset?(fa.dataset.woA||''):'';woEl.setAttribute('aria-label',woTitle());
 if(wo.done){const c=CH.find(x=>x.id===wo.ch);woEl.innerHTML=`<div class="gh"><button class="gx" data-wo-a="close" aria-label="Schließen">✕</button><div><b>${esc(woTitle())}</b><small>Fertig</small></div></div>
  <div class="wobody">${W.calm?`<p class="wodone cond calm">Gut gemacht</p><p class="wosub">${woMinNow()} Minuten für deinen Beckenboden${wo.pts>0?` · +${wo.pts} Punkte`:''}. Am besten 2× am Tag ein paar Runden.</p>`:`<p class="wodone cond${wo.preg?' calm':''}">${wo.preg?'Gut gemacht':'Geschafft!'}</p><p class="wosub">${woMinNow()} Minuten ${esc(woTitle())} erledigt${W.fo&&wo.preg&&woMinNow()<W.fo.len-1?` – kürzer als ${W.fo.len} min, weil die Pausen im Schwanger-Modus länger sind`:''}</p>`}${W.fo?foSumHtml(W.fo):c?`<p class="wosub"><b>+${c.pt} Punkte</b></p>`:''}${W.home&&typeof homeDoneHtml==='function'&&homeLast?homeDoneHtml():(W.fo?foDoneHtml():'')+(W.calm?'':woShareHtml(W)+woMoreHtml(W))+'<button class="primary" data-wo-a="close">Zurück zur Startseite</button>'}</div>`;return}
 const cur=st[wo.i],nx=st[wo.i+1],isP=cur[0]==='Pause'||wo.i===0,work=st.slice(1).filter(x=>x[0]!=='Pause'),wi=wo.i===0?0:work.indexOf(cur)+1;
 /* In Vorbereitung und Pausen: die nächste Übung komplett zeigen (Name, Anleitung, Figur), damit man in Ruhe lesen kann */
 const pv=wo.i===0||(cur[0]==='Pause'&&!W.calm&&nx&&nx[0]!=='Pause'),ex=pv?(wo.i===0?st[1]:nx):cur,isEx=pv||cur[0]!=='Pause',m=(isEx&&ex[3])||{},
  side=s=>/ (links|rechts)$/.test(s)?(/links$/.test(s)?'linke':'rechte'):'',title=isEx?woSide(ex[0]):(cur[2]||'Durchatmen'),need=wo.i===0?woExtra():[];
 const lab=wo.i===0?'Bereit machen':cur[0]==='Pause'?(/^(Seite wechseln|In Position gehen|In Ruhe umlagern)$/.test(cur[2])?cur[2]:'Pause · '+(cur[2]||'Durchatmen')):(typeof homeLabel==='function'&&homeLabel(wo.k,cur))||'Übung '+(wi>0?wi:'')+' von '+work.length;
 woEl.innerHTML=`<div class="gh wogh"><button class="gx" data-wo-a="close" aria-label="Abbrechen">✕</button><div><b>${esc(W.fo?FO[W.fo.a].n:woTitle())}</b><small id="woTotal"></small></div>${woSndBtn()}</div>
 <div class="gprog">${st.slice(1).map((x,i)=>`<i class="${i+1<wo.i?'d':i+1===wo.i?'c':''}${x[0]==='Pause'?' p':''}"></i>`).join('')}</div>
 <div class="wobody${!isP&&m.set?' wost':''}${isP?' rest':''}${wo.i===0?' woprep':''}${W.home?' wohome':''}${cur[0]==='Pause'&&/^Gleich Satz/.test(cur[2]||'')?' wosp':''}"><small class="wok">${esc(lab)}</small>
  ${need.length?`<p class="wobring"><b>Erst bereitlegen:</b> ${esc(need.join(', '))}</p>`:''}${wo.i===0&&wo.preg&&!W.calm?`<p class="woneed wopreg"><b>Schwanger-Modus an${typeof pregTxt==='function'&&pregTxt()?' · Woche '+pregTxt():''}</b> · mehr Zeit zum Umlagern.${W.note?'':' Bei Schmerz oder Schwindel aufhören.'}</p>`:''}
  ${pv?`<p class="woside">Als Nächstes${side(ex[0])?' · '+side(ex[0])+' Seite':''}</p>`:side(cur[0])?`<p class="woside">${m.set?(side(cur[0])==='linke'?'Linkes':'Rechtes')+' Bein':(side(cur[0])==='linke'?'Linke':'Rechte')+' Seite'}</p>`:''}
  <h2 class="won${title.length>20?' long':''}">${esc(title)}</h2>${m.orig?`<p class="woswp">${m.force||'Alternative'} statt ${esc(m.orig)}</p>`:''}${isEx&&ex[2]&&ex[0]!=='Pause'?`<p class="wosub">${esc(ex[2])}</p>`:''}${m.set&&typeof sopSetTip==='function'&&sopTipShow(cur)?`<p class="woset">${esc(sopSetTip(m,ex[0]))}</p>`:''}${m.easy?`<p class="woeasy">${m.hard?`<b>Schwerer:</b> ${esc(m.hard)} · `:''}<b>Leichter:</b> ${esc(m.easy)} · <b>Schmerz?</b> Aufhören.</p>`:''}${!pv&&/^fo_/.test(wo.k)&&m.rd&&foReps(woSide(cur[0])).last?`<p class="wolast">Letztes Mal ${foReps(woSide(cur[0])).last} Wiederholungen – schaffst du ${foReps(woSide(cur[0])).last+1}?</p>`:''}${!pv&&m.rd&&typeof homeReps==='function'&&!HOME_HOLD.test(cur[0])&&homeReps(cur[0]).last?`<p class="wolast">Letztes Mal ${homeReps(cur[0]).last} Wiederholungen – schaffst du ${homeReps(cur[0]).last+1}?</p>`:''}
  ${(()=>{const fn=isEx?ex[0]:(nx?nx[0]:'');if(!fn||fn==='Pause')return '';const mf=moveFor(fn),fe=cur[0]==='Pause'&&W.calm?'Alles weich lassen, ausatmen':mf&&mf.m.feel;return moveSvg(fn,'wofig'+(isP?' soon':''))+(fe?`<p class="wofeel">Spürst du hier: <b>${esc(fe)}</b></p>`:'')})()}
  <div class="woring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="48" class="bg"/><circle id="woR" cx="55" cy="55" r="48" class="fg" stroke-dasharray="301.6" stroke-dashoffset="0"/></svg><b id="woT" class="cond">${!isP&&m.set?Math.floor(cur[1]-wo.left):Math.ceil(wo.left)}</b></div>${!isP&&m.set?`<p class="woup">${wo.preg?`Sekunden · nach ${cur[1]} ist Schluss`:wo.paused?'Angehalten':'Sekunden im Satz – du hörst nach Gefühl auf'}</p>`:''}
  ${cur[0]==='Pause'&&/^Gleich Satz/.test(cur[2]||'')&&typeof sopRirHtml==='function'?sopRirHtml(nx):''}${cur[0]==='Pause'&&/^(Gleich Satz|Nächste Übung|Zum Schluss)/.test(cur[2]||'')?'<button class="woplus" data-wo-a="plus" aria-label="Pause um 30 Sekunden verlängern">+ 30 Sekunden</button>':''}
  ${wo.i===0?woPrepHtml(W,st):''}${!isP&&m.set?'':woAltHtml(st)}${pv?'':!isP&&m.set?`<p class="wonx">${m.fin?'Danach: Dehnen':!nx?'':nx[0]!=='Pause'||nx[2]==='Seite wechseln'?'Danach: gleich die andere Seite':/^Gleich Satz/.test(nx[2]||'')?`Danach: ${Math.round(nx[1])} Sekunden Satzpause`:'Danach: Pause, dann die nächste Übung'}</p>${m.fin?'':'<button class="glink woskipex" data-wo-a="skipex">Übung auslassen ›</button>'}${woAltHtml(st)}`:(()=>{const nw=st.slice(wo.i+1).find(x=>x[0]!=='Pause');return nw?`<p class="wonx">${nx&&nx[0]==='Pause'?'Nach der Pause':'Als Nächstes'}: <b>${esc(nw[0])}</b> · ${nw[1]} s</p>`:'<p class="wonx">Letzte Übung!</p>'})()}</div>
 <div class="gfoot${wo.i===0&&wo.paused?' one':''}">${wo.i===0?(wo.paused?'<button class="primary wolong" data-wo-a="skip">Alles bereit – los geht’s ›</button>':'<button data-wo-a="pause">Anhalten</button><button class="primary" data-wo-a="skip">Los geht’s ›</button>')
  :!isP&&m.set?`<button class="woskip" data-wo-a="pause">${wo.paused?'Weiter':'Anhalten'}</button><button class="primary wolong" data-wo-a="skip">Satz fertig ›</button>`:isP&&wo.i>0&&st.some(x=>x[3]&&x[3].set)?`<button class="woskip" data-wo-a="pause">${wo.paused?'Weiter':'Anhalten'}</button><button class="primary wolong" data-wo-a="skip">Pause beenden ›</button>`:`<button class="woskip" data-wo-a="skip">${isP?'Pause beenden':'Überspringen'} ›</button><button class="primary" data-wo-a="pause">${wo.paused?'Weiter':'Anhalten'}</button>`}</div>`;woEl.appendChild(woLive);woUpd();woFit();
 if(fin&&!woEl.contains(document.activeElement)||fin&&document.activeElement===document.body){const b=(fk&&fk!=='skip'&&fk!=='skipex'&&woEl.querySelector('[data-wo-a="'+fk+'"]'))||woEl.querySelector('.gfoot .primary');if(b)try{b.focus({preventScroll:true})}catch(e){}}}
/* Passt nicht alles auf den Bildschirm (kleine iPhones, lange Namen): Strichmännchen bis 96 px verkleinern statt Knöpfe wegzuschieben */
function woFit(){const B=woEl.querySelector('.wobody'),f=woEl.querySelector('.wofig');if(!B||!f)return;f.style.height='';const over=B.scrollHeight-B.clientHeight;if(over>0)f.style.height=Math.max(wo&&wo.i===0?64:96,f.getBoundingClientRect().height-over-4)+'px'}
window.addEventListener('resize',()=>{if(wo&&!wo.done)woFit()});
document.addEventListener('click',ev=>{const s=ev.target.closest('[data-wo]');if(s){ev.stopPropagation();woStart(s.dataset.wo,s.dataset.woc);return}
 const b=ev.target.closest('[data-wo-a]');if(!b||!wo)return;const a=b.dataset.woA;woAC();
 if(a==='close'){if(!wo.done&&wo.i>0&&!confirm('Workout wirklich abbrechen? Es zählt dann nicht.'))return;woClose()}else if(a==='pause'){wo.paused=!wo.paused;wo.last=Date.now();woRender();if(wo.i>0){woLive.textContent='';setTimeout(()=>{if(wo)woLive.textContent=wo.paused?'Angehalten':'Läuft weiter'},120)}}
 else if(a==='skipex'){const st=woSteps(),e=(st[wo.i][3]||{}).ex;let j=wo.i+1;while(j<st.length&&(st[j][0]==='Pause'||((st[j][3]||{}).ex===e&&!(st[j][3]||{}).fin)))j++;wo.i=(st[j-1]&&st[j-1][0]==='Pause'?j-2:j-1);woNext()}else if(a==='skip'){if(wo.i>0&&Date.now()-(wo.t0||0)<700)return;/* Doppeltipp: nicht gleich den nächsten Schritt überspringen */if(wo.i===0)wo.paused=false;/* „Alles bereit – los geht’s“ startet die Uhr */woNext()}else if(a==='plus'){wo.left+=30;wo.last=Date.now();woUpd();if(typeof woLive!=='undefined'){woLive.textContent='';setTimeout(()=>{woLive.textContent='Pause um 30 Sekunden verlängert'},100)}}else if(a==='knee'){wo.knee=!wo.knee;if(wo.i===0)wo.paused=true;woRender()}
 else if(a==='snd'){const say=typeof homeSayOn==='function'&&homeSayOn(),on=woSnd(),n=!on?[1,0]:!say?[1,1]:[0,0];/* aus → Ton → Ton + Ansage → aus */
  try{localStorage.setItem('sc.wotone',n[0]?'1':'0');localStorage.setItem('sc.wosay',n[1]?'1':'0')}catch(e){}if(n[0])woGo();if(n[1]&&typeof homeSay==='function')homeSay('Ansage an');woRender()}
 else if(a==='share'){const t=woShareText();(async()=>{try{if(navigator.share){await navigator.share({title:'Duo',text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);note('Text kopiert – jetzt einfügen, wo du willst')}catch(e){note(t)}})()}
 else if(a==='tell'){if(wo.told)return;wo.told=1;tell(`${S.prof.name||'Jemand'} hat trainiert`,`${woMinNow()} min ${woTitle()} geschafft${wo.pts>0?` (+${wo.pts} Punkte)`:''}. Und du?`);woRender()}else if(a==='alt'){const n=b.dataset.v;wo.sw=wo.sw||{};wo.sw[n]=!wo.sw[n];woRender();if(typeof homeSay==='function'){const c=woSteps()[wo.i];homeSay(c[0]==='Pause'?'':c[0])}}
 else if(a==='vopen'){wo.vopen=true;wo.paused=true;woRender()}
 else if(a==='mv'){wo.paused=true;wo.vopen=false;S.prof['mv_'+wo.k]=b.dataset.v;S.metaT=Date.now();persist();wo.v=woVarIdx(wo.k);woRender()}
 else if(a==='lv'){wo.paused=true;S.prof.wlv=b.dataset.v;S.metaT=Date.now();persist();wo.lv=woLv();if(/^fo_/.test(wo.k))foBuild(wo.k.slice(3));woRender()}},true);
