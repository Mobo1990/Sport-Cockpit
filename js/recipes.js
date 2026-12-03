/* Duo – Rezept-Empfehlung nach dem Training (Rezepte von Chefkoch, live über Home Assistant).
   HA: rest_command.sport_cockpit_rezepte (Suche, {q,limit}) und rest_command.sport_cockpit_rezept (Einzelrezept, {id}).
   Ablauf: wer heute trainiert hat, sieht statt „Als Nächstes: Push“ eine Karte „Training erledigt – jetzt zählt das Essen“
   mit einem gut bewerteten, eiweißreichen Rezept, das zu den eigenen Lebensmitteln und dem Rest-Budget passt.
   Zubereitung in der App (mit Quelle) + Link zum Original mit Fotos. Ergebnis pro Tag zwischengespeichert. */
'use strict';
const REC_WORDS=['Hähnchen','Pute','Lachs','Thunfisch','Rind','Hack','Garnelen','Quark','Skyr','Hüttenkäse','Ei','Linsen','Kichererbsen','Tofu','Feta','Bohnen'];
/* Suchbegriffe je Mahlzeit – mit Gericht-Wort, sonst liefert Chefkoch vor allem Kuchen und Brötchen (z. B. bei „Skyr“) */
const REC_DEF={f:['Skyr Bowl','Rührei','Protein Porridge'],m:['Hähnchen Pfanne','Linsen Curry','Thunfisch Salat'],a:['Hähnchen Pfanne','Lachs Pfanne','Hackfleisch Pfanne'],s:['Quark Dessert','Skyr Creme','Hüttenkäse']},REC_VEG={f:['Skyr Bowl','Rührei','Protein Porridge'],m:['Linsen Curry','Kichererbsen Pfanne','Feta Ofen'],a:['Linsen Curry','Tofu Pfanne','Shakshuka'],s:['Quark Dessert','Skyr Creme','Hüttenkäse']};
const REC_BAKE=/kuchen|torte|brötchen|brot\b|muffin|keks|plätzchen|waffel|cheesecake|zopf|stollen/i;
let REC=null,recBusy=false,recOpen=null,recIdx=0,recPor=1,recServ=0,recHide='',recLock=null;
const recPref=()=>{try{return JSON.parse(localStorage.getItem('sc.recpref'))||{}}catch(e){return{}}};/* {veg:1, no:[ids], seen:{id:datum}} */
const recSavePref=p=>{try{localStorage.setItem('sc.recpref',JSON.stringify(p))}catch(e){}};
/* nur am Wortanfang: „gehackt“, „Grind…“ o. ä. sind kein Fleisch */
const REC_MEAT=/(^|[^a-zäöüß])(hähnchen|hühn|huhn|pute|rind|schwein|hackfleisch|hack\b|speck|schinken|wurst|lachs|thunfisch|fisch|garnele|lamm|salami|kassler|bacon|chorizo|chicken|beef|pork)/i;
const recMeat=r=>REC_MEAT.test(r.t)||r.ing.some(i=>REC_MEAT.test(i.nm||i.n));
try{REC=JSON.parse(localStorage.getItem('sc.rec'))||null;if(REC&&(REC.v!==2||(REC.list||[]).some(r=>r.ing.length&&!('nm' in r.ing[0]))))REC=null}catch(e){}
const recMeal=()=>{const h=new Date().getHours();return h<11?'f':h<15?'m':h<21?'a':'s'};
const recMealN={f:'Frühstück',m:'Mittagessen',a:'Abendessen',s:'Snack'};
function trainedToday(){return S.sessions.some(s=>iso(s.date)===today()&&s.ex&&s.ex.length)}
/* Was isst die Person gern? Eiweißreiche Begriffe aus den letzten 30 Tagen zählen */
function recFav(){const c={},t0=Date.now();for(let i=0;i<30;i++){const d=iso(t0-i*864e5);for(const it of ((S.nut.days[d]||{}).items||[]))for(const w of REC_WORDS)if(new RegExp('(^|[^a-zäöü])'+w.toLowerCase(),'i').test(' '+it.name.toLowerCase()))c[w]=(c[w]||0)+1}
 return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
async function recCall(service,data){const r=await haCall([{type:'call_service',domain:'rest_command',service,service_data:data,return_response:true}]);const m=r[0]||{};
 if(!m.success)throw new Error((m.error&&m.error.message)||'HA');const res=(m.result||{}).response||{};if(res.status&&res.status>=400)throw new Error('Chefkoch '+res.status);
 let c=res.content;if(typeof c==='string'){try{c=JSON.parse(c)}catch(e){}}return c||{}}
const recNum=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:0};
/* Chefkoch-Einzelrezept in unsere kompakte Form bringen */
/* „Pro Portion: kJ/kcal: 1755/421 · EW: 32,4 g · F: 16,7 g · KH: 33,4 g“ aus dem Rezepttext lesen (genauer als unvollständige Chefkoch-Werte) */
function recTextNut(t){t=String(t||'');const k=t.match(/kcal[^\d]*(?:\d+\s*\/\s*)?(\d+)/i),g=re=>{const m=t.match(re);return m?recNum(m[1]):0};
 if(!k||!/pro\s+(portion|person|stück)/i.test(t))return null;return{kCalories:+k[1],proteinContent:g(/(?:EW|Eiweiß|Protein)\s*:?\s*([\d.,]+)/i),fatContent:g(/\bF(?:ett)?\s*:\s*([\d.,]+)/i),carbohydrateContent:g(/\bKH\s*:?\s*([\d.,]+)/i)}}
function recCompact(r){const tn=recTextNut(r.instructions),n0=r.nutrition||{},part=n0.status==='partial',n=tn&&tn.proteinContent?tn:part?{}:n0,serv=recNum(r.servings)||1,ing=[];let gsum=0;
 for(const g of r.ingredientGroups||[])for(const i of g.ingredients||[]){const a=recNum(i.amount),u=String(i.unit||'');ing.push({n:String(i.name||'')+(i.usageInfo?' '+i.usageInfo:''),nm:String(i.name||''),a,u});if(/^(g|ml)$/i.test(u))gsum+=a;else if(/^kg|^l$/i.test(u))gsum+=a*1000}
 const steps=String(r.instructions||'').split(/\n\s*\n|\r\n\r\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&!/^pro\s+(portion|person|stück)\s*:/i.test(x));
 const img=r.previewImageUrlTemplate?String(r.previewImageUrlTemplate).replace('<format>','crop-480x320'):'';
 return{id:String(r.id),t:String(r.title||'Rezept'),url:r.siteUrl||('https://www.chefkoch.de/rezepte/'+r.id),img,r:recNum((r.rating||{}).rating),v:recNum((r.rating||{}).numVotes),
  prep:recNum(r.preparationTime)||0,min:recNum(r.totalTime||r.preparationTime)||0,serv,kcal:Math.round(recNum(n.kCalories||r.kCalories)),p:Math.round(recNum(n.proteinContent)),c:Math.round(recNum(n.carbohydrateContent)),f:Math.round(recNum(n.fatContent)),
  g:gsum?Math.round(gsum/serv):0,ing,steps}}
/* Suchen, Details holen, passend filtern und sortieren */
async function recLoad(force){if(recBusy||!HA.url||!HA.token)return;const d=today(),meal=recMeal();if(!force&&REC&&REC.d===d&&REC.meal===meal&&(REC.list||[]).length)return;
 recBusy=true;if(view==='home')render();if(typeof rhOn!=='undefined'&&rhOn)rhRender();
 try{const pf=recPref(),veg=!!pf.veg,fav=recFav().filter(w=>!veg||!REC_MEAT.test(w)),qs=[...new Set([...(meal==='m'||meal==='a'?fav.slice(0,1).map(w=>w+' schnell'):[]),...(veg?REC_VEG:REC_DEF)[meal]])].slice(0,3),seen=new Set(),cand=[],no=new Set(pf.no||[]),recent=pf.seen||{},wkAgo=iso(Date.now()-7*864e5);
  for(const q of qs){let res;try{res=await recCall('sport_cockpit_rezepte',{q,limit:12})}catch(e){continue}
   for(const x of (res.results||[])){const r=x.recipe||x;if(!r||!r.id||seen.has(r.id)||(meal!=='s'&&REC_BAKE.test(r.title||''))||recNum(r.preparationTime)>40||no.has(String(r.id))||(recent[r.id]&&recent[r.id]>wkAgo&&recent[r.id]<today()))continue;seen.add(r.id);cand.push({id:r.id,q,img:r.previewImageUrlTemplate?String(r.previewImageUrlTemplate).replace('<format>','crop-480x320'):'',score:recNum((r.rating||{}).rating)*Math.log10(10+recNum((r.rating||{}).numVotes))})}}
  cand.sort((a,b)=>b.score-a.score);
  const sc=dayScore(d),left=Math.max(0,sc.g.kcal-sc.t.kcal),list=[];
  /* Streng: aktive Zeit ≤ 30 min (Backofen-Zeit zählt nicht), gesamt ≤ 60, ≤ 14 Zutaten, genug Eiweiß. Locker als Rückfall, damit nie „nichts“ kommt. */
  const pMin=meal==='f'||meal==='s'?12:18,loose=[];
  for(const c of cand.slice(0,10)){let r;try{r=recCompact(await recCall('sport_cockpit_rezept',{id:c.id}))}catch(e){continue}if(!r.img)r.img=c.img;
   if(!r.p||!r.kcal)continue;if(veg&&recMeat(r))continue;r.q=c.q;r.fav=fav.some(w=>c.q.startsWith(w));
   const act=r.prep||r.min;if(r.p>=pMin&&act<=30&&r.min<=60&&r.ing.length<=14&&!(left>300&&r.kcal>left+150))list.push(r);else if(r.p>=8&&act<=45)loose.push(r)}
  if(!list.length)list.push(...loose.sort((a,b)=>b.p/b.kcal-a.p/a.kcal).slice(0,3));
  list.sort((a,b)=>(b.p/b.kcal*1000+b.r*3+(b.fav?8:0)+(b.img?5:0))-(a.p/a.kcal*1000+a.r*3+(a.fav?8:0)+(a.img?5:0)));
  REC={v:2,d,meal,list:list.slice(0,5),err:list.length?'':'nichts'};recIdx=0}
 catch(e){REC={d,meal,list:[],err:String(e.message||e)}}
 recBusy=false;try{localStorage.setItem('sc.rec',JSON.stringify(REC))}catch(e){}if(view==='home'&&!sheet)render();if(typeof rhOn!=='undefined'&&rhOn)rhRender()}
function recWhy(r){const sc=dayScore(today()),need=Math.max(0,Math.round(sc.g.p-sc.t.p)),left=Math.max(0,Math.round(sc.g.kcal-sc.t.kcal)),b=[];
 if(r.fav)b.push(`du isst gern ${r.q}`);b.push(`${r.p} g Eiweiß${need?` – dir fehlen noch ${need} g`:''}`);if(left)b.push(`passt in deine ${fmt(left)} kcal`);return 'Passt: '+b.join(' · ')+'.'}
/* Karte auf der Startseite (ersetzt „Als Nächstes“, wenn heute trainiert wurde) */
function recSeen(r){const p=recPref();p.seen=p.seen||{};if(!p.seen[r.id]){p.seen[r.id]=today();recSavePref(p)}}
const REC_HOT=/hot honey|hot\b|chili|cayenne|scharf|sambal|harissa|wasabi|jalape|tabasco|wein|rum\b|likör/i;
const recMild=r=>!r.ing.some(i=>REC_HOT.test(i.n))&&!REC_HOT.test(r.t);
let recJust=null;/* gerade über die Karte eingetragen: {id,t,d} für „Rückgängig“ */
function recLeft(){const sc=dayScore(today());return{need:Math.max(0,Math.round(sc.g.p-sc.t.p)),left:sc.g.kcal?Math.max(0,Math.round(sc.g.kcal-sc.t.kcal)):null}}
function recHomeHtml(){const last=S.sessions.filter(s=>iso(s.date)===today()&&s.ex.length).pop(),meal=recMeal(),{need,left}=recLeft();
 const done=`<div class="rdone"><i aria-hidden="true">✓</i><div><b>${esc(last&&last.ex[0]&&last.ex[0].home?last.ex[0].name:DAYS[last.day]?DAYS[last.day].n:'Training')} erledigt</b><span>Jetzt zählt das Essen.${need?` Noch ${need} g Eiweiß.`:''}</span></div></div>`;
 if(recJust&&recJust.d===today()&&ND(today()).items.some(i=>i.id===recJust.id))return `<section class="rcard rok"><div class="rbd"><small>Eingetragen · ${recMealN[meal]}</small><h3>${esc(recJust.t)}</h3>
  <p>${recJust.txt}</p><p class="rfit ok">${left==null?'':left?`Jetzt noch frei: ${fmt(left)} kcal · `:'Kalorien für heute erreicht · '}${need?`es fehlen noch ${need} g Eiweiß`:'Eiweiß-Ziel erreicht'}</p>
  <div class="rbtn"><button data-rec="undo">Rückgängig</button><button class="ghost" data-rec="view">Rezept ansehen</button></div></div></section>`;
 if(!HA.url||!HA.token||recHide===today())return done;
 if(!REC||REC.d!==today()||REC.meal!==meal){setTimeout(()=>recLoad(),0);return done+`<section class="rcard rload"><p>Duo sucht ein passendes Rezept bei Chefkoch …</p></section>`}
 if(recBusy)return done+`<section class="rcard rload"><p>Duo sucht ein passendes Rezept bei Chefkoch …</p></section>`;
 const L=REC.list||[],r=L[recIdx%Math.max(1,L.length)];
 if(!r)return REC.err&&REC.err!=='nichts'?done+`<section class="rcard rload"><p>Rezepte gerade nicht erreichbar.</p><button data-rec="reload">Nochmal suchen</button></section>`:done;
 recSeen(r);const ok=!left||r.kcal<=left,np=Math.max(0,need-r.p);
 return done+`<section class="rcard">${r.img?`<img src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div class="rbd"><div class="rtop"><small>Dein ${recMealN[meal]} · Chefkoch</small><button class="rvegc" data-rec="veg" aria-pressed="${!!recPref().veg}">${recPref().veg?'✓ Vegetarisch':'Vegetarisch'}</button></div><h3>${esc(r.t)}</h3>
  <div class="rkpi"><span><b>${r.p} g</b>Eiweiß</span><span><b>${fmt(r.kcal)}</b>kcal</span><span><b>${r.prep||r.min||'–'}</b>Min. Arbeit</span></div>
  <p class="rfit${ok?' ok':''}">${ok?'Passt zu deinem Ziel':`Etwas über deinem Rest (${fmt(left)} kcal) – ein halber Teller passt`}${need?` · nach diesem Teller ${np?`fehlen noch ${np} g Eiweiß`:'ist dein Eiweiß-Ziel erreicht'}`:''}</p>
  <p class="rmeta">pro Teller${recMild(r)?' · nicht scharf, auch für Kinder':''}</p>
  <div class="rbtn"><button class="primary" data-rec="open">So geht's</button><button data-rec="quick">1 Teller eintragen</button></div>
  <div class="rlinks">${L.length>1?'<button class="glink" data-rec="next">Anderes Rezept</button>':''}<button class="glink" data-rec="no">Nicht mein Fall</button><button class="glink" data-rec="hide">Heute nicht</button></div></div></section>`}
/* Zubereitung in der App: Portionen umrechnen, Zutaten abhaken, große Schritte, Bildschirm bleibt an. Eintragen mit Menge + Vorschau. */
const recEl=(()=>{const d=document.createElement('div');d.id='recv';d.className='recv';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Rezept');document.body.appendChild(d);return d})();
const recAmt=(a,f)=>{const v=a*f;return v>=10?Math.round(v):Math.round(v*4)/4};
function recRender(){const r=recOpen;if(!r){recEl.classList.remove('on');recEl.innerHTML='';try{recLock&&recLock.release()}catch(e){}recLock=null;return}recEl.classList.add('on');
 if(!recLock){try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>recLock=l).catch(()=>{})}catch(e){}}
 const sv=recServ||1,f=sv/r.serv,pn=typeof sharePartner==='function'?sharePartner():null,P=recPor;
 recEl.innerHTML=`<header class="gh"><button class="gx" data-rec="close" aria-label="Schließen">✕</button><div><b>${esc(r.t)}</b><span>Chefkoch · ${r.prep?r.prep+' min Arbeit'+(r.min>r.prep?', gesamt '+r.min+' min':'')+' · ':r.min?'ca. '+r.min+' min · ':''}Bildschirm bleibt an</span></div></header>
 <section class="recb">${r.img?`<img src="${esc(r.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
 <div class="rkpi r4"><span><b>${r.p} g</b>Eiweiß</span><span><b>${fmt(r.kcal)}</b>kcal</span><span><b>${r.c} g</b>Kohlenh.</span><span><b>${r.f} g</b>Fett</span></div>
 <p class="rnote">pro Teller, Nährwerte laut Chefkoch · ${recMeat(r)?'mit Fleisch/Fisch':'ohne Fleisch'}${r.r?` · ★ ${fmt(Math.round(r.r*10)/10)} (${fmt(r.v)} Bewertungen)`:''}${recMild(r)?' · nicht scharf, auch für Kinder':''}</p>
 <h3>Ich koche für</h3><div class="rserv rpor">${[1,2,3,4].map(n=>`<button data-rec="serv" data-v="${n}" aria-pressed="${sv===n}">${n}</button>`).join('')}<em>${sv===1?'Person':'Personen'}</em></div>
 ${sv>1?`<p class="rnote">Eingetragen wird nur dein Teller.${pn?` Isst ${esc(pn)} mit, kannst du es unten für ${esc(pn)} vormerken.`:''}</p>`:''}
 <h3>Zutaten <span>für ${sv} ${sv===1?'Person':'Personen'}</span></h3>
 <ul class="ring">${r.ing.map((i,k)=>`<li><label><input type="checkbox" data-rec="tick" data-i="${k}"><span><b>${i.a?fmt(recAmt(i.a,f))+' ':''}${esc(i.u)}</b> ${esc(i.n)}</span></label></li>`).join('')}</ul>
 <h3>So geht's <span>${r.min?'insgesamt ca. '+r.min+' min':''}</span></h3><ol class="rsteps">${r.steps.map((x,k)=>{const t=recStepMin(x);return `<li>${esc(x)}${t?`<button class="rtim" data-rec="tim" data-k="${k}" data-m="${t}">${recTim&&recTim.k===k?recTimTxt():`Timer ${t} min`}</button>`:''}</li>`}).join('')}</ol>
 <p class="rsrc"><a href="${esc(r.url)}" target="_blank" rel="noopener">Original mit Fotos bei Chefkoch&nbsp;↗</a> <span>(öffnet den Browser)</span></p></section>
 <footer class="gf rfoot"><div class="rpor"><em>Du isst</em>${[[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2']].map(([v,l])=>`<button data-rec="por" data-v="${v}" aria-pressed="${P===v}">${l}</button>`).join('')}<em class="rpv">Teller = <b>${fmt(Math.round(r.kcal*P))} kcal · ${Math.round(r.p*P)} g Eiweiß</b></em></div>
 ${pn?`<label class="rshare"><input type="checkbox" id="recPa"${recPa?' checked':''}> Auch für ${esc(pn)} vormerken <span>(sie bestätigt selbst)</span></label>`:''}
 <button class="primary" data-rec="add">Eintragen</button></footer>`}
let recPa=false,recTim=null;
/* Zeitangaben aus dem Chefkoch-Text („10 Minuten“, „ca. 5–8 Min.“) als Timer anbieten */
function recStepMin(x){const m=String(x).match(/(\d{1,3})\s*(?:[-–]|bis)?\s*(\d{1,3})?\s*(?:Minuten|Min\b|Min\.)/i);return m?+(m[2]||m[1]):0}
const recTimTxt=()=>{const l=Math.max(0,Math.round((recTim.end-Date.now())/1000));return l?`läuft: ${Math.floor(l/60)}:${String(l%60).padStart(2,'0')} · Stopp`:'Fertig!'};
function recTick(){if(!recTim)return;const b=recEl.querySelector(`.rtim[data-k="${recTim.k}"]`);if(b)b.textContent=recTimTxt();
 if(Date.now()>=recTim.end){try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}note('Timer fertig');clearInterval(recTim.iv);recTim.done=1;return}}
function recAdd(r,P,pa){const d=today(),meal=recMeal(),g=Math.round((r.g||400)*P),it={id:'i'+Date.now().toString(36),name:r.t+' (Chefkoch)',g,meal,kcal:Math.round(r.kcal*P),p:Math.round(r.p*P),c:Math.round(r.c*P),f:Math.round(r.f*P),z:0,rid:r.id},wb=cheerFrom(d);
 ND(d).items.push(it);touch(d);recOpen=null;recPor=1;recServ=0;recPa=false;
 recJust={id:it.id,t:r.t,d,txt:`${P===1?'1 Teller':fmt(P)+' Teller'} · ${fmt(it.kcal)} kcal · ${it.p} g Eiweiß${pa?' – auch an '+esc(sharePartner())+' geschickt':''}`};
 recRender();render();if(rhOn)rhRender();if(pa&&typeof shareSend==='function')shareSend([{...it,pg:g}],meal,d);
 note(`Eingetragen: ${P===1?'1 Teller':fmt(P)+' Teller'} · ${fmt(it.kcal)} kcal · ${it.p} g Eiweiß`);cheerDiff(d,wb)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rec]');if(!b)return;const a=b.dataset.rec,L=(REC&&REC.list)||[],r=L[recIdx%Math.max(1,L.length)];
 if(a==='tick')return;
 if(a==='open'&&r){recOpen=r;recPor=1;recServ=0;recPa=false;recRender()}
 else if(a==='view'){const x=recJust&&((REC&&REC.list)||[]).find(y=>String(y.id)===String((ND(today()).items.find(i=>i.id===recJust.id)||{}).rid));recJust=null;if(x){recOpen=x;recPor=1;recServ=0;recRender()}render()}
 else if(a==='quick'&&r){recAdd(r,1,false)}
 else if(a==='undo'&&recJust){const d=recJust.d;ND(d).items=ND(d).items.filter(i=>i.id!==recJust.id);touch(d);recJust=null;render();note('Wieder entfernt')}
 else if(a==='close'){if(recTim){clearInterval(recTim.iv);recTim=null}recOpen=null;recRender()}
 else if(a==='tim'){const k=+b.dataset.k;if(recTim){clearInterval(recTim.iv);const same=recTim.k===k;recTim=null;b.textContent='Timer '+b.dataset.m+' min';if(same)return}
  document.querySelectorAll('.rtim').forEach(x=>x.textContent='Timer '+x.dataset.m+' min');recTim={k,end:Date.now()+(+b.dataset.m)*60000};recTim.iv=setInterval(recTick,1000);recTick()}
 else if(a==='serv'){recServ=+b.dataset.v;recPa=!!($('recPa')&&$('recPa').checked);recRender()}else if(a==='por'){recPa=!!($('recPa')&&$('recPa').checked);recPor=+b.dataset.v;recRender()}
 else if(a==='add'){if(recOpen)recAdd(recOpen,recPor,!!($('recPa')&&$('recPa').checked))}
 else if(a==='next'){recIdx++;render()}else if(a==='reload'){recLoad(true)}
 else if(a==='hide'){recHide=today();render()}
 else if(a==='no'&&r){const p=recPref();p.no=[...(p.no||[]),r.id];recSavePref(p);REC.list=L.filter(x=>x.id!==r.id);recIdx=0;if(!REC.list.length)recLoad(true);else render();note('Kommt nicht wieder')}
 else if(a==='veg'){const p=recPref();p.veg=p.veg?0:1;recSavePref(p);recOpen=null;recRender();recLoad(true);note(p.veg?'Ab jetzt vegetarische Vorschläge':'Wieder alle Vorschläge')}});

/* Rezepte jederzeit: eine Zeile ganz unten auf der Startseite → Seite „Rezepte“ mit
   1) dem eiweißreichen Vorschlag für die aktuelle Mahlzeit, 2) Trend der Woche (kuratierte Food-Trends, die 2025/26 auf
   Instagram/TikTok und bei Chefkoch oft gekocht werden – nur alltagstaugliche mit genug Eiweiß, wechselt montags) und 3) Suche.
   Die Karte nach dem Training bleibt unverändert. */
const REC_TREND=[
 {n:'Scharfes Honig-Hähnchen',q:'Hot Honey Chicken',w:'Honig mit Chili auf knusprigem Hähnchen. Scharf.'},
 {n:'Hüttenkäse-Bowl',q:'Hüttenkäse Bowl',w:'Hüttenkäse als Bowl – viel Eiweiß, kaum Aufwand.'},
 {n:'Cremiges Tomaten-Hähnchen',q:'Marry Me Chicken',w:'Hähnchen in Sahne mit getrockneten Tomaten.'},
 {n:'Lachs-Reis-Bowl',q:'Lachs Reis Bowl',w:'Lachs, Reis, Gurke, Sojasoße – schnell in einer Schüssel.'},
 {n:'Ofen-Feta mit Hähnchen',q:'Feta Hähnchen Ofen',w:'Der Ofen-Feta, diesmal mit Hähnchen – alles auf ein Blech.'},
 {n:'Skyr-Tiramisu',q:'Skyr Tiramisu',w:'Tiramisu mit Skyr statt Mascarpone – Nachtisch mit Eiweiß.'},
 {n:'Burger-Wraps aus der Pfanne',q:'Smash Burger Tacos',w:'Hackfleisch flach auf den Wrap gedrückt und knusprig gebraten.'},
 {n:'Hüttenkäse-Wrap',q:'Hüttenkäse Wrap',w:'Fladen aus Hüttenkäse und Ei, im Ofen gebacken.'},
 {n:'Eiweiß-Pfannkuchen',q:'Protein Pancakes',w:'Pfannkuchen mit Quark oder Skyr – Frühstück mit Eiweiß.'},
 {n:'Gyros-Pfanne',q:'Gyros Pfanne Hähnchen',w:'Hähnchen-Gyros aus der Pfanne mit Tzatziki.'}];
const recWeekNo=()=>Math.floor((wk(Date.now())/864e5+4)/7);
const recTrend=()=>REC_TREND[recWeekNo()%REC_TREND.length];
let RT=null,rtBusy=false,rhOn=false,rhQ='',rhF={t:0,p:0,v:0,k:0},rhRes=null,rhBusy=false,rhMap={};
try{RT=JSON.parse(localStorage.getItem('sc.rect'))||null;if(RT&&RT.v!==2)RT=null}catch(e){}
/* Kandidaten suchen, Details parallel holen, nur mit Nährwerten */
async function recFind(q,n){const res=await recCall('sport_cockpit_rezepte',{q,limit:16}),seen=new Set(),bake=REC_BAKE.test(q),c=[];
 for(const x of (res.results||[])){const r=x.recipe||x;if(!r||!r.id||seen.has(r.id)||(!bake&&REC_BAKE.test(r.title||'')))continue;seen.add(r.id);c.push({id:r.id,img:r.previewImageUrlTemplate?String(r.previewImageUrlTemplate).replace('<format>','crop-480x320'):'',s:recNum((r.rating||{}).rating)*Math.log10(10+recNum((r.rating||{}).numVotes))})}
 c.sort((a,b)=>b.s-a.s);const L=await Promise.all(c.slice(0,n).map(x=>recCall('sport_cockpit_rezept',{id:x.id}).then(recCompact).then(r=>{if(!r.img)r.img=x.img;return r}).catch(()=>null)));return L.filter(r=>r&&r.p&&r.kcal)}
async function recTrendLoad(force){const t=recTrend(),w=recWeekNo();if(rtBusy||!HA.url||!HA.token)return;if(!force&&RT&&RT.v===2&&RT.w===w&&RT.q===t.q&&RT.r)return;rtBusy=true;rhRender();
 try{const L=(await recFind(t.q,5)).filter(r=>(r.prep||r.min||30)<=45);L.sort((a,b)=>(b.p/b.kcal*1000+b.r*3+(b.img?20:0))-(a.p/a.kcal*1000+a.r*3+(a.img?20:0)));RT={v:2,w,q:t.q,r:L[0]||null,err:L.length?'':'nichts'}}
 catch(e){RT={w,q:t.q,r:null,err:String(e.message||e)}}rtBusy=false;try{localStorage.setItem('sc.rect',JSON.stringify(RT))}catch(e){}rhRender();if(view==='home'&&!sheet&&!rhOn)render()}
async function recSearch(){const q=rhQ.trim();if(!q||rhBusy)return;rhBusy=true;rhRes=null;rhRender();
 try{rhRes=await recFind(q,8)}catch(e){rhRes={err:String(e.message||e)}}rhBusy=false;rhRender()}
const rhFilter=L=>L.filter(r=>(!rhF.t||(r.prep||r.min||99)<=30)&&(!rhF.p||r.p>=25)&&(!rhF.k||recMild(r))&&(!rhF.v||!recMeat(r)));
/* Eine Zeile mit Bild, Zahlen und ob es heute passt */
function rhItem(r,full){rhMap[r.id]=r;const {need,left}=recLeft(),ok=!left||r.kcal<=left;
 return `<div class="rhit">${r.img?`<img src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b>${esc(r.t)}</b>
 <span>${r.p} g Eiweiß · ${fmt(r.kcal)} kcal · ${r.prep||r.min||'–'} min Arbeit${r.r?` · ★ ${fmt(Math.round(r.r*10)/10)}`:''}</span>
 <span>${recMild(r)?'auch für Kinder':'<b class="rhot">scharf</b>'} · ${recMeat(r)?'mit Fleisch/Fisch':'ohne Fleisch'}</span>
 ${full?`<small class="${ok?'ok':''}">${ok?`Passt heute${left!=null&&left?` · danach noch ${fmt(Math.max(0,left-r.kcal))} kcal frei (Tagesziel ${fmt(dayScore(today()).g.kcal)})`:''}`:`Über deinem Rest (${fmt(left)} kcal) – ein halber Teller passt`}</small>`:''}
 <div class="rhb"><button class="${full?'primary':''}" data-rh="open" data-id="${esc(r.id)}">So geht's</button>${full?`<button data-rh="quick" data-id="${esc(r.id)}">1 Teller eintragen</button>`:''}</div></div></div>`}
const rhEl=(()=>{const d=document.createElement('div');d.id='rhub';d.className='recv rhub';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Rezepte');document.body.appendChild(d);return d})();
function rhRender(){if(!rhOn){rhEl.classList.remove('on');rhEl.innerHTML='';return}rhEl.classList.add('on');const t=recTrend(),meal=recMeal(),ha=HA.url&&HA.token;rhMap={};
 const L=(REC&&REC.d===today()&&REC.meal===meal&&REC.list)||[],r=L[recIdx%Math.max(1,L.length)],q0=document.activeElement&&document.activeElement.id==='rhQ';
 const res=Array.isArray(rhRes)?rhFilter(rhRes):null;
 rhEl.innerHTML=`<header class="gh"><button class="gx" data-rh="close" aria-label="Schließen">✕</button><div><b>Rezepte</b><span>von Chefkoch</span></div></header>
 <section class="recb">${!ha?'<p class="rnote">Rezepte kommen über Home Assistant. Verbinde es im Profil.</p>':''}
 <h3>Für dein ${recMealN[meal]}</h3>${!ha?'':recBusy||!REC||REC.d!==today()||REC.meal!==meal?'<p class="rnote">Duo sucht ein passendes Rezept …</p>':r?rhItem(r,1)+(L.length>1?'<button class="glink" data-rh="next">Anderes Rezept</button>':''):'<p class="rnote">Gerade nichts Passendes gefunden.</p>'}
 <h3>Trend der Woche <span>neu jeden Montag</span></h3><div class="rtr"><b>${esc(t.n)}</b><p>${esc(t.w)}</p></div>
 ${!ha?'':rtBusy||!RT||RT.w!==recWeekNo()||RT.q!==t.q?'<p class="rnote">Duo sucht das bestbewertete Rezept dazu …</p>':RT.r?rhItem(RT.r,1):`<p class="rnote">Gerade kein Rezept dazu erreichbar.</p><button class="glink" data-rh="treload">Nochmal suchen</button>`}
 <h3>Rezept suchen</h3><form class="rhs" data-rh-form="1"><input id="rhQ" type="search" enterkeyhint="search" placeholder="z. B. Lachs" value="${esc(rhQ)}" aria-label="Rezept suchen"><button class="primary" type="submit">Suchen</button></form>
 <div class="rhf" role="group" aria-label="Filter">${[['t','unter 30 min'],['p','viel Eiweiß'],['v','ohne Fleisch'],['k','für Kinder']].map(([k,l])=>`<button data-rh="flt" data-v="${k}" aria-pressed="${!!rhF[k]}">${l}</button>`).join('')}</div>
 ${rhBusy?'<p class="rnote">Suche bei Chefkoch …</p>':rhRes&&rhRes.err?'<p class="rnote">Suche gerade nicht erreichbar.</p>':res?res.length?res.map(x=>rhItem(x,1)).join(''):`<p class="rnote">Nichts gefunden${rhRes.length?' – Filter lockern?':''}.</p>`:''}
 </section>`;if(q0){const i=$('rhQ');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
function rhOpen(){rhOn=true;rhRender();if(HA.url&&HA.token){recLoad();recTrendLoad()}}
/* Zeile auf der Startseite: Foto des Trend-Rezepts (einmal pro Woche geladen und gespeichert) */
function recHubHtml(){const t=recTrend(),ha=HA.url&&HA.token,fresh=RT&&RT.v===2&&RT.w===recWeekNo()&&RT.q===t.q;if(ha&&!fresh&&!rtBusy)setTimeout(()=>recTrendLoad(),0);
 const img=fresh&&RT.r&&RT.r.img;return `<button class="rhubc" data-rh="hub">${img?`<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div><b>Rezepte</b><small>Trend der Woche: ${esc(t.n)} · Suche</small></div><em aria-hidden="true">›</em></button>`}
document.addEventListener('submit',ev=>{if(!ev.target.closest('[data-rh-form]'))return;ev.preventDefault();const i=$('rhQ');rhQ=i?i.value:'';if(i)i.blur();recSearch()});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rh]');if(!b)return;const a=b.dataset.rh,r=rhMap[b.dataset.id];
 if(a==='hub')rhOpen();else if(a==='close'){rhOn=false;rhRender()}
 else if(a==='open'&&r){recOpen=r;recPor=1;recServ=0;recPa=false;recRender()}
 else if(a==='quick'&&r){recAdd(r,1,false);rhRender()}
 else if(a==='next'){recIdx++;rhRender()}else if(a==='treload')recTrendLoad(true)
 else if(a==='flt'){const k=b.dataset.v;rhF[k]=rhF[k]?0:1;rhRender()}});
