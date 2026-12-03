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
/* Knieschonende Varianten für die Timer-Workouts (Profil „knieschonend“ oder Schalter vor dem Start) */
const KNEE_WO={'Kniebeugen':['Stuhl-Kniebeugen','Nur bis zum Stuhl absetzen, Knie hinter den Zehen.'],'Ausfallschritte':['Glute Bridges','Rückenlage, Hüfte hoch und kurz halten – ohne Druck aufs Knie.'],
 'Hampelmänner':['Step-Jacks','Ohne Sprung: abwechselnd seitlich raustippen, Arme hoch.'],'Burpees':['Burpees ohne Sprung','Beine nacheinander zurücksetzen, aufrichten ohne Sprung.']};
const KNEE_HINT={'Hüftbeuger links':'Kissen oder Handtuch unters hintere Knie.','Hüftbeuger rechts':'Kissen oder Handtuch unters hintere Knie.','Weltbeste Dehnung':'Kissen unters hintere Knie, Schritt etwas kürzer.',
 'Quadrizepsdehnung links':'Nur so weit ziehen, wie es angenehm ist – Handtuch um den Fuß hilft.','Quadrizepsdehnung rechts':'Nur so weit ziehen, wie es angenehm ist – Handtuch um den Fuß hilft.'};
const woKneeSteps=st=>st.map(x=>KNEE_WO[x[0]]?[KNEE_WO[x[0]][0],x[1],KNEE_WO[x[0]][1],x[3]]:KNEE_HINT[x[0]]?[x[0],x[1],KNEE_HINT[x[0]],x[3]]:x);
const woHasKnee=k=>woBase(k,0).some(x=>KNEE_WO[x[0]]||KNEE_HINT[x[0]]);
/* Zwischen Dehnungen 5 Sekunden zum Wechseln: „Seite wechseln“ bzw. bei den Dehn-Programmen „In Position gehen“ */
const woSide=n=>String(n).replace(/\s+(links|rechts)$/,'');
function woGaps(k,st){const out=[];st.forEach((x,i)=>{out.push(x);const nx=st[i+1];if(!nx||x[0]==='Pause'||nx[0]==='Pause')return;
  if(/links$/.test(x[0])&&/rechts$/.test(nx[0])&&woSide(x[0])===woSide(nx[0]))out.push(['Pause',5,'Seite wechseln']);else if(/^flex_/.test(k))out.push(['Pause',5,'In Position gehen'])});return out}
/* Grundprogramm (bei Mobility die Variante), Stufe (Core/Zirkel: Fortgeschritten +10 s Übung, −5 s Pause), dann Tausch */
function woBase(k,v){const W=WO[k];return W.vars?W.vars[v==null?woVarIdx(k):v].steps:W.steps}
const woLvSteps=st=>st.map(x=>x[0]==='Pause'?[x[0],Math.max(10,x[1]-5),x[2],x[3]]:[x[0],x[1]+10,x[2],x[3]]);
function woSwap(x){if(x[0]==='Pause'||typeof ALT==='undefined')return x;const b=woSide(x[0]),a=ALT[b];if(!a)return x;const force=wo.preg&&a.p?'Schwanger-Modus':wo.knee&&a.k?'Knieschonend':'';
 return force||(wo.sw||{})[b]?[a.n+x[0].slice(b.length),x[1],a.h,{...(x[3]||{}),orig:b,force,why:a.r}]:x}
function woSteps(){let st=woBase(wo.k,wo.v);if(WO[wo.k].lv&&wo.lv==='f')st=woLvSteps(st);if(wo.knee)st=woKneeSteps(st);st=woGaps(wo.k,st.map(woSwap));return [['Gleich geht’s los',PREP,st[0][0]],...st]}
function woStart(k,ch){wo={k,ch,i:0,left:PREP,paused:false,done:false,last:Date.now(),knee:kneeOn(),lv:typeof woLv==='function'?woLv():'a',preg:typeof pregOn==='function'&&pregOn(),sw:{},v:WO[k].vars?woVarIdx(k):null};woRun();woRender();
 try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>woLock=l).catch(()=>{})}catch(e){}}
function woRun(){clearInterval(woTick);woTick=setInterval(()=>{if(!wo||wo.paused||wo.done)return;const now=Date.now();wo.left-=(now-wo.last)/1000;wo.last=now;
 if(wo.left<=0)woNext();else woUpd()},200)}
function woBeep(n){try{const C=window._woAC||(window._woAC=new (window.AudioContext||window.webkitAudioContext)());for(let i=0;i<n;i++){const o=C.createOscillator(),g=C.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(C.destination);o.start(C.currentTime+i*.18);o.stop(C.currentTime+i*.18+.1)}}catch(e){}}
function woBuzz(){try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
function woNext(){const st=woSteps();wo.i++;wo.last=Date.now();if(wo.i>=st.length){woFinish();return}wo.left=st[wo.i][1];woBuzz();if(st[wo.i][2]==='Seite wechseln')woBeep(2);else if(WO[wo.k].calm)woBeep(st[wo.i][0]==='Pause'?1:2);woRender();
 if(typeof homeSay==='function'){const c=st[wo.i],n=st[wo.i+1];homeSay(c[0]==='Pause'?(c[2]||'Pause')+(n&&n[0]!=='Pause'?'. Als Nächstes: '+n[0]:''):c[0])}}
function woFinish(){const W0=WO[wo.k];wo.done=true;clearInterval(woTick);woBuzz();try{woLock&&woLock.release()}catch(e){}woLock=null;
 const d=today(),dd=ND(d),p0=dayScore(d).pt;if(/^home_/.test(wo.k)&&typeof homeFinish==='function')homeFinish(wo.k);if(/^fo_/.test(wo.k))foFinish(wo.k);/* Heim-Training zählt als Krafteinheit */if(wo.ch&&!(dd.ch||[]).includes(wo.ch)){const before=chDone(d).length;dd.ch=[...(dd.ch||[]),wo.ch];touch(d);
  if(chDone(d).length===3&&before<3)tell(`${S.prof.name||'Jemand'} hat alle Challenges geschafft`,`Heute alle 3 Coach-Challenges erledigt (+${chPoints(d)} Punkte). Und du?`)}
 wo.pts=dayScore(d).pt-p0;woRender();render();W0.calm?0:cheer({big:true,title:cheerWord(),sub:woTitle()+' geschafft',pts:wo.pts})}
function woClose(){clearInterval(woTick);try{woLock&&woLock.release()}catch(e){}woLock=null;wo=null;woRender()}
const woTitle=()=>{const W=WO[wo.k];return W.vars?W.n+' · '+W.vars[wo.v].t:W.n};
const woMinNow=()=>Math.round(woSteps().slice(1).reduce((a,x)=>a+x[1],0)/60);
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function woUpd(){const st=woSteps(),cur=st[wo.i],t=document.getElementById('woT'),r=document.getElementById('woR');if(!t)return;
 t.textContent=Math.max(0,Math.ceil(wo.left));if(r)r.style.strokeDashoffset=(301.6*(1-wo.left/cur[1])).toFixed(1);
 const rest=st.slice(wo.i+1).reduce((a,x)=>a+x[1],0)+wo.left,tl=document.getElementById('woTotal');if(tl)tl.textContent=mmss(rest)+' übrig'}
/* Startbildschirm: Variante, Stufe, knieschonend, was bereitlegen, Schwanger-Hinweis */
function woPrepHtml(W,st){const ch=(k,a,on,l)=>`<button class="${a==='knee'?'woknee':'wochip'}" data-wo-a="${a}" data-v="${k}" aria-pressed="${on}">${l}</button>`,fav=S.prof&&S.prof['mv_'+wo.k];let h='';
 if(W.vars)h+=wo.vopen?`<div class="wochips" role="group" aria-label="Variante">${ch('','mv',fav===undefined||fav==='','Täglich neu')}${W.vars.map((v,i)=>ch(i,'mv',String(fav)===String(i),esc(v.t))).join('')}</div>`
  :`<div class="wochips"><button class="wochip" data-wo-a="vopen" aria-expanded="false">Variante: ${esc(W.vars[wo.v].t)}${fav===undefined||fav===''?' (täglich neu)':''} ›</button></div>`;
 if(W.lv)h+=`<div class="wochips" role="group" aria-label="Stufe">${ch('a','lv',wo.lv==='a','Anfänger')}${ch('f','lv',wo.lv==='f','Fortgeschritten')}</div>`;
 if(woHasKnee(wo.k))h+=`<div class="wochips">${ch('','knee',!!wo.knee,wo.knee?'Knieschonend an':'Knieschonend')}</div>`;
 if(typeof woNeed==='function')h+=`<p class="woneed"><b>Bereitlegen:</b> ${esc(woNeed(st.slice(1)))}</p>`;
 if(W.note)h+=`<p class="woneed">${esc(W.note)}</p>`;if(W.calm)h+='<div class="wochips"><button class="wochip" data-wo-a="beep">Ton testen</button></div>';if(wo.preg&&!W.calm)h+='<p class="woneed"><b>Schwanger-Modus an</b> · bei Schmerz oder Schwindel aufhören</p>';return h}
/* Knopf „Alternative“: tauscht die aktuelle (in der Pause: die nächste) Übung für den Rest des Trainings – gleiche Zeit */
function woAltHtml(st){if(typeof ALT==='undefined')return '';const cur=st[wo.i],inP=cur[0]==='Pause'||wo.i===0,t=inP?st[wo.i+1]:cur;if(!t||t[0]==='Pause')return '';const m=t[3]||{};
 if(m.orig)return m.force||inP?'':`<button class="woalt back" data-wo-a="alt" data-v="${esc(m.orig)}" aria-label="Zurück zu ${esc(m.orig)}">Zurück zu ${esc(m.orig)}</button>`;
 const a=ALT[woSide(t[0])];return a?`<button class="woalt" data-wo-a="alt" data-v="${esc(woSide(t[0]))}" aria-label="Alternative: ${esc(a.n)}, ${esc(a.r)}"><b>Alternative</b><small>${esc(a.r)}</small></button>`:''}
function woRender(){if(!wo){woEl.classList.remove('on');woEl.innerHTML='';return}woEl.classList.add('on');const W=WO[wo.k],st=woSteps();
 if(wo.done){const c=CH.find(x=>x.id===wo.ch);woEl.innerHTML=`<div class="gh"><button class="gx" data-wo-a="close" aria-label="Schließen">✕</button><div><b>${esc(woTitle())}</b><small>Fertig</small></div></div>
  <div class="wobody">${W.calm?`<p class="wodone cond calm">Gut gemacht</p><p class="wosub">${woMinNow()} Minuten für deinen Beckenboden${wo.pts>0?` · +${wo.pts} Punkte`:''}. Am besten 2× am Tag ein paar Runden.</p>`:`<p class="wodone cond">Geschafft!</p><p class="wosub">${woMinNow()} Minuten ${esc(woTitle())} erledigt</p>`}${W.fo?foSumHtml(W.fo):c?`<p class="wosub"><b>+${c.pt} Punkte</b></p>`:''}${W.home&&typeof homeDoneHtml==='function'&&homeLast?homeDoneHtml():(W.fo?foDoneHtml():'')+'<button class="primary" data-wo-a="close">Zurück zur Startseite</button>'}</div>`;return}
 const cur=st[wo.i],nx=st[wo.i+1],isP=cur[0]==='Pause'||wo.i===0,work=st.slice(1).filter(x=>x[0]!=='Pause'),wi=wo.i===0?0:work.indexOf(cur)+1;
 woEl.innerHTML=`<div class="gh"><button class="gx" data-wo-a="close" aria-label="Abbrechen">✕</button><div><b>${esc(woTitle())}</b><small id="woTotal"></small></div></div>
 <div class="gprog">${st.slice(1).map((x,i)=>`<i class="${i+1<wo.i?'d':i+1===wo.i?'c':''}${x[0]==='Pause'?' p':''}"></i>`).join('')}</div>
 <div class="wobody${isP?' rest':''}${W.home?' wohome':''}"><small class="wok">${wo.i===0?'Bereit machen':cur[0]==='Pause'?'Pause':(typeof homeLabel==='function'&&homeLabel(wo.k,cur))||'Übung '+(wi>0?wi:'')+' von '+work.length}</small>
  ${cur[0]==='Pause'&&nx&&/ (links|rechts)$/.test(nx[0])?`<p class="woside">Gleich: ${/links$/.test(nx[0])?'linke':'rechte'} Seite</p>`:''}${/ (links|rechts)$/.test(cur[0])?`<p class="woside">${/links$/.test(cur[0])?'Linke':'Rechte'} Seite</p>`:''}<h2 class="won${(cur[0]==='Pause'?(cur[2]||''):woSide(cur[0])).length>20?' long':''}">${esc(cur[0]==='Pause'?(cur[2]||'Durchatmen'):woSide(cur[0]))}</h2>${cur[3]&&cur[3].orig&&cur[0]!=='Pause'?`<p class="woswp">${cur[3].force||'Alternative'} statt ${esc(cur[3].orig)}</p>`:''}${cur[2]&&cur[0]!=='Pause'&&wo.i>0?`<p class="wosub">${esc(cur[2])}</p>`:''}${cur[3]&&cur[3].easy&&cur[0]!=='Pause'?`<p class="woeasy"><b>Leichter:</b> ${esc(cur[3].easy)} · <b>Schmerz?</b> Aufhören.</p>`:''}${/^fo_/.test(wo.k)&&cur[3]&&cur[3].rd&&cur[0]!=='Pause'&&foReps(woSide(cur[0])).last?`<p class="wolast">Letztes Mal ${foReps(woSide(cur[0])).last} Wiederholungen – schaffst du ${foReps(woSide(cur[0])).last+1}?</p>`:''}${cur[3]&&cur[3].rd&&typeof homeReps==='function'&&!HOME_HOLD.test(cur[0])&&homeReps(cur[0]).last?`<p class="wolast">Letztes Mal ${homeReps(cur[0]).last} Wiederholungen – schaffst du ${homeReps(cur[0]).last+1}?</p>`:''}
  ${(()=>{const fn=cur[0]==='Pause'?(nx?nx[0]:''):(wo.i===0?st[1][0]:cur[0]);if(!fn||fn==='Pause')return '';const mf=moveFor(fn),fe=cur[0]==='Pause'&&W.calm?'Alles weich lassen, ausatmen':mf&&mf.m.feel;return moveSvg(fn,'wofig'+(cur[0]==='Pause'||wo.i===0?' soon':''))+(fe?`<p class="wofeel">Spürst du hier: <b>${esc(fe)}</b></p>`:'')})()}
  <div class="woring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="48" class="bg"/><circle id="woR" cx="55" cy="55" r="48" class="fg" stroke-dasharray="301.6" stroke-dashoffset="0"/></svg><b id="woT" class="cond">${Math.ceil(wo.left)}</b></div>
  ${wo.i===0?woPrepHtml(W,st):''}${woAltHtml(st)}${nx?`<p class="wonx">Als Nächstes: <b>${esc(nx[0]==='Pause'?(nx[2]||'Pause'):nx[0])}</b>${nx[0]==='Pause'?'':' · '+nx[1]+' s'}</p>`:'<p class="wonx">Letzte Runde!</p>'}</div>
 <div class="gfoot"><button data-wo-a="pause">${wo.paused?'Weiter':'Anhalten'}</button><button class="primary" data-wo-a="skip">${wo.i===0?'Los geht’s ›':isP?'Weiter ›':'Überspringen ›'}</button></div>`;woUpd();woFit()}
/* Passt nicht alles auf den Bildschirm (kleine iPhones, lange Namen): Strichmännchen bis 96 px verkleinern statt Knöpfe wegzuschieben */
function woFit(){const B=woEl.querySelector('.wobody'),f=woEl.querySelector('.wofig');if(!B||!f)return;f.style.height='';const over=B.scrollHeight-B.clientHeight;if(over>0)f.style.height=Math.max(96,f.getBoundingClientRect().height-over-4)+'px'}
window.addEventListener('resize',()=>{if(wo&&!wo.done)woFit()});
document.addEventListener('click',ev=>{const s=ev.target.closest('[data-wo]');if(s){ev.stopPropagation();woStart(s.dataset.wo,s.dataset.woc);return}
 const b=ev.target.closest('[data-wo-a]');if(!b||!wo)return;const a=b.dataset.woA;
 if(a==='close'){if(!wo.done&&wo.i>0&&!confirm('Workout wirklich abbrechen? Es zählt dann nicht.'))return;woClose()}else if(a==='pause'){wo.paused=!wo.paused;wo.last=Date.now();woRender()}else if(a==='skip')woNext();else if(a==='knee'){wo.knee=!wo.knee;if(wo.i===0)wo.paused=true;woRender()}
 else if(a==='beep'){woBeep(2);setTimeout(()=>woBeep(1),900)}else if(a==='alt'){const n=b.dataset.v;wo.sw=wo.sw||{};wo.sw[n]=!wo.sw[n];woRender();if(typeof homeSay==='function'){const c=woSteps()[wo.i];homeSay(c[0]==='Pause'?'':c[0])}}
 else if(a==='vopen'){wo.vopen=true;wo.paused=true;woRender()}
 else if(a==='mv'){wo.paused=true;wo.vopen=false;S.prof['mv_'+wo.k]=b.dataset.v;S.metaT=Date.now();persist();wo.v=woVarIdx(wo.k);woRender()}
 else if(a==='lv'){wo.paused=true;S.prof.wlv=b.dataset.v;S.metaT=Date.now();persist();wo.lv=woLv();if(/^fo_/.test(wo.k))foBuild(wo.k.slice(3));woRender()}},true);
