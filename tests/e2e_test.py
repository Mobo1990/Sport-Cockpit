"""End-to-End-Test für das Sport Cockpit.
Startet einen lokalen Webserver und einen nachgebauten Home Assistant, spielt die
wichtigsten Abläufe im Browser durch und bricht bei Fehlern ab.
Aufruf:  python3 tests/e2e_test.py"""
import json, os, subprocess, sys, time, pathlib, datetime
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
procs = [subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL),
         subprocess.Popen([sys.executable, str(ROOT / "tests" / "mock_ha.py")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)]
for f in ("/tmp/calls.log", "/tmp/store.json", "/tmp/todo.json"):
    if os.path.exists(f): os.remove(f)
time.sleep(1.5)
ok = 0
def food_todo():
    return [t for t in json.load(open("/tmp/todo.json")) if json.loads(t["description"] or "{}").get("kind") not in ("avatar", "reward")]
def check(cond, msg):
    global ok
    if not cond: raise AssertionError(msg)
    ok += 1; print("  ✓", msg)

AI_REPLY = {"content": [{"type": "text", "text": json.dumps({"art": "teller", "items": [
    {"name": "Hähnchenbrust", "g": 180, "kcal100": 165, "p100": 31, "c100": 0, "f100": 3.6},
    {"name": "Reis gekocht", "g": 200, "kcal100": 130, "p100": 2.7, "c100": 28, "f100": 0.3}]})}]}

try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 400, "height": 860})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        api_reqs = []
        def ai_route(r):
            try: api_reqs.append(json.loads(r.request.post_data or "{}"))
            except Exception: pass
            r.fulfill(status=200, content_type="application/json", body=json.dumps(AI_REPLY))
        pg.route("https://api.anthropic.com/**", ai_route)
        off_calls = []
        OFF_REPLY = {"products": [{"code": "4001", "product_name": "Testriegel Kakao", "brands": "Marke", "nutriments": {"energy-kcal_100g": 380, "proteins_100g": 30, "carbohydrates_100g": 40, "sugars_100g": 5, "fat_100g": 9}}]}
        def off_route(r):
            off_calls.append(r.request.url); r.fulfill(status=200, content_type="application/json", body=json.dumps(OFF_REPLY))
        pg.route("https://world.openfoodfacts.org/**", off_route)
        OFF = {"busy": False}
        def off_route2(r):
            off_calls.append(r.request.url)
            if OFF["busy"]: r.fulfill(status=200, content_type="text/html", body="<!DOCTYPE html><title>Page temporarily unavailable</title>")
            else: r.fulfill(status=200, content_type="application/json", body=json.dumps(OFF_REPLY))
        pg.unroute("https://world.openfoodfacts.org/**"); pg.route("https://world.openfoodfacts.org/**", off_route2)
        def off_search(r):
            u = r.request.url
            if "proxy" in u or "kinder" in u: r.abort(); return
            if "snickers" in u.lower():
                n = {"energy-kcal_100g": 488, "proteins_100g": 8.6, "carbohydrates_100g": 60, "fat_100g": 23}
                r.fulfill(status=200, content_type="application/json", body=json.dumps({"hits": [{"code": "5000159461122", "product_name": "Snickers", "nutriments": n}]})); return
            if "snikers" in u.lower():
                r.fulfill(status=200, content_type="application/json", body=json.dumps({"hits": []})); return
            if "quarkteil" in u:
                r.fulfill(status=200, content_type="application/json", body=json.dumps({"hits": [{"code": "4201", "product_name_de": "Quarkteil Mager", "brands": ["xx:Aldi"], "nutriscore_data": {"components": {"positive": [{"id": "proteins", "value": 12}], "negative": [{"id": "energy", "value": 281.1}, {"id": "sugars", "value": 4.1}]}}}]})); return
            off_calls.append(u)
            if OFF["busy"]: r.fulfill(status=503, content_type="text/html", body="busy")
            else: r.fulfill(status=200, content_type="application/json", body=json.dumps({"hits": OFF_REPLY["products"]}))
        pg.route("https://search.openfoodfacts.org/**", off_search)
        pg.goto("http://localhost:8765/"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(500)
        check(pg.evaluate("document.documentElement.classList.contains('th-duo')"), "Neues Duo-Design ist Standard")
        pg.evaluate("localStorage.setItem('sc.ui','classic')"); pg.reload(); pg.wait_for_timeout(400)

        print("Name & Icon")
        man = pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
        check(man["name"] == "Duo" and man["short_name"] == "Duo" and pg.title() == "Duo", "App heißt Duo (Manifest + Titel)")
        check(pg.evaluate("fetch('icons/icon-maskable-512.png').then(r=>r.ok)") and any(i.get("purpose") == "maskable" for i in man["icons"]), "Icons inkl. maskable vorhanden")

        print("Onboarding")
        check(pg.is_visible(".ob"), "Profil-Pflicht beim ersten Start")
        pg.click("[data-ob=go]"); check("ausfüllen" in pg.text_content("#obmsg"), "Ohne Angaben geht es nicht weiter")
        for k, v in [("name", "Michell"), ("year", "1990"), ("height", "182"), ("weight", "85")]: pg.fill("#p_" + k, v)
        pg.click(".ob [data-n=goal][data-v=fit]"); pg.wait_for_timeout(200)
        check(pg.is_visible(".ob") and pg.evaluate("S.nut.goal") == "fit", "Ziel antippen schließt die Einrichtung nicht und wird übernommen")
        pg.click("[data-ob=go]"); pg.wait_for_timeout(300)
        check(pg.is_visible(".hero2"), "Startseite erscheint")
        check(pg.is_visible(".eatday") and "Kalorien" in pg.text_content(".eatday"), "Startseite: kompakte Essen-Zeile")
        check(pg.get_attribute("#sync", "data-st") == "", "Status-Punkt grau ohne Home Assistant")
        print("Challenges")
        check(pg.locator(".chi").count() == 3, "3 Coach-Challenges auf der Startseite")
        pt0 = int(pg.text_content(".pts b")); pg.click(".chi >> nth=0"); pg.wait_for_timeout(200)
        check(pg.locator(".chi.ok").count() == 1 and int(pg.text_content(".pts b")) > pt0, "Challenge abgehakt, Punkte steigen")
        pg.click(".chi >> nth=1"); pg.click(".chi >> nth=2"); pg.wait_for_timeout(200)
        check("Bonus" in pg.text_content(".chn") and "Alle Challenges" in pg.text_content(".chips"), "Alle 3 geschafft: Bonus")
        pg.click(".chi >> nth=2"); pg.wait_for_timeout(200)
        check(pg.locator(".chi.ok").count() == 2, "Haken lässt sich wieder entfernen")
        print("Tagesziele")
        check(pg.is_visible(".dgoals") and "2 l" in pg.text_content(".dgoals"), "Tagesziele Wasser/Schritte auf der Startseite (Standard 2 l)")
        pg.click(".nav >> text=Mehr"); pg.fill("#p_wgoal", "1"); pg.fill("#p_sgoal", "8000"); pg.click(".nav >> text=Start"); pg.wait_for_timeout(200)
        check("/ 1 l" in pg.text_content(".dgoals") and "8.000" in pg.text_content(".dgoals"), "Eigene Ziele aus dem Profil")
        pt0 = int(pg.text_content(".pts b")); pg.click(".dg [data-h=water][data-v='750']"); pg.wait_for_timeout(150)
        check(pg.evaluate("S.nut.days[today()].water") == 750, "Flasche = 0,75 l")
        pg.click(".dg [data-h=wml]"); pg.fill("#wMl", "330"); pg.click("[data-h=wmlok]"); pg.wait_for_timeout(150)
        check(pg.evaluate("S.nut.days[today()].water") == 1080 and "−330" in pg.text_content(".dgoals"), "Eigene Menge in ml eintragen, Rückgängig nimmt genau diese Menge")
        pg.click("[data-h=wundo]"); pg.wait_for_timeout(150)
        check(pg.evaluate("S.nut.days[today()].water") == 750 and pg.locator("[data-h=wundo]").count() == 0, "Rückgängig: −330 ml, danach kein zweites Rückgängig")
        pg.click(".dg [data-h=water][data-v='300']"); pg.wait_for_timeout(200)
        check(pg.evaluate("S.nut.days[today()].water") == 1050 and "−300 ml zurück" in pg.text_content(".dgoals"), "Glas = 300 ml, Rückgängig zeigt −300 ml")
        check("Wasserziel +10" in pg.text_content(".chips") and int(pg.text_content(".pts b")) == pt0 + 10, "Wasserziel erreicht: +10")
        pg.fill("#hSt", "8500"); pg.click("[data-h=steps]"); pg.wait_for_timeout(200)
        check("Schrittziel +10" in pg.text_content(".chips"), "Schritte eingetragen, Schrittziel +10")
        print("Duo-Design")
        pg.click(".nav >> text=Mehr"); pg.wait_for_timeout(200); pg.click("[data-ui=duo]"); pg.wait_for_timeout(200)
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(300)
        check(pg.evaluate("document.documentElement.classList.contains('th-duo')") and pg.is_visible(".dh .gw svg") and pg.locator(".dgoals").count() == 0, "Ansicht Duo: neue Karte 'Heute' mit Kalorien-Tacho statt Balken")
        n = pg.evaluate("Math.ceil(waterGoal()/300)")
        check(pg.locator(".dh .wg").count() == n, "Wasser als Gläser (je 300 ml)")
        w0 = pg.evaluate("(S.nut.days[today()]||{}).water||0"); pg.click(".dh .wg >> nth=0"); pg.wait_for_timeout(200)
        check(pg.evaluate("S.nut.days[today()].water") == w0 + 300, "Glas antippen: +300 ml")
        pg.evaluate("cheerHide()")
        box = pg.locator(".dh .wg >> nth=1").bounding_box(); pg.mouse.move(box["x"]+10, box["y"]+10); pg.mouse.down(); pg.wait_for_timeout(750); pg.mouse.up(); pg.wait_for_timeout(200)
        check(pg.is_visible("#wMl") and pg.evaluate("S.nut.days[today()].water") == w0 + 300, "Glas lange drücken: eigene Menge statt +300")
        pg.click("[data-h=wml]"); pg.wait_for_timeout(100)
        pg.click(".dh [data-h=stepin]"); pg.wait_for_timeout(100)
        check(pg.is_visible("#hSt"), "Schritte-Ring antippen: Schritte eintragen")
        pg.click(".dh [data-h=stepin]"); pg.wait_for_timeout(100)
        check(pg.locator(".dh .mr .mi").count() == 3, "Drei Ringe: Protein, Schritte, Punkte")
        pg.click(".dh [data-h=ptsinfo]"); pg.wait_for_timeout(150)
        check(pg.is_visible(".dh .ptsl") and "Punkte gibt es für" in pg.text_content(".dh .ptsl"), "Punkte-Ring antippen: woher die Punkte kommen")
        pg.click(".dh [data-h=ptsinfo]"); pg.wait_for_timeout(100)
        w_old = pg.evaluate("(S.nut.days[today()]||{}).w||null"); pg.fill("#hW", "84,6"); pg.click(".dh [data-h=w]"); pg.wait_for_timeout(150)
        check(pg.evaluate("S.nut.days[today()].w") == 84.6 and "Gewogen +5" in pg.evaluate("dayScore(today()).why.join()"), "Gewicht direkt auf der Startseite eintragen")
        pg.evaluate("w=>{const dd=ND(today());if(w)dd.w=w;else delete dd.w;persist()}", w_old)
        check(pg.evaluate("(()=>{const o=S.prof.knee;S.prof.knee='1';view='train';day='legs';render();openGym();const t=document.getElementById('gym').textContent;gym.open=false;renderGym();S.prof.knee=o;view='home';render();return /Knie schonen/.test(t)})()"), "Knieschonend: Hinweis direkt in der Anleitung der Bein-Übung")
        check(pg.evaluate("(()=>{const d=dayShift(today(),-200),dd=ND(d);dd.w=80;dd.wsrc='prof';const a=dayScore(d).why.includes('Gewogen +5');dd.wsrc='';const b=dayScore(d).why.includes('Gewogen +5');delete S.nut.days[d];return !a&&b})()"), "Gewicht aus der Einrichtung zählt nicht als 'Gewogen'")
        check(pg.evaluate("(()=>{const m=advNow().getMonth();return m!==10||!!document.querySelector('.advslim')})()"), "Duo: Adventskalender vor dem 1.12. als schmale Leiste")
        pg.click(".nav >> text=Training"); pg.wait_for_timeout(200)
        n_c = pg.locator(".ex.exc").count(); pg.click(".ex.exc .exbtn >> nth=0"); pg.wait_for_timeout(150)
        check(n_c > 0 and pg.locator(".ex:not(.exc) .sets").count() >= 1, "Duo: Übungen eingeklappt, Antippen klappt sie auf")
        pg.click(".excl >> nth=0"); pg.wait_for_timeout(150)
        check(pg.locator(".ex.exc").count() == n_c, "Duo: Übung wieder einklappen")
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(200)
        pg.click(".nav >> text=Mehr"); pg.wait_for_timeout(200); pg.click("[data-ui=classic]"); pg.wait_for_timeout(200)
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(300)
        check(not pg.evaluate("document.documentElement.classList.contains('th-duo')") and pg.is_visible(".dgoals") and pg.evaluate("localStorage.getItem('sc.ui')") == "classic", "Zurück zur klassischen Ansicht, auf dem Gerät gemerkt")
        print("Duell, Wochen-Challenge, Cardio")
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(150)
        if pg.locator(".board[data-bd]").count():
            pg.click(".board .bmid"); pg.wait_for_timeout(150)
            check(pg.is_visible(".bdet .bdrow") and "Wochenpunkte zählen" in pg.text_content(".bdet"), "Duell antippen: Punkte pro Tag und Erklärung")
            pg.click(".board .bmid"); pg.wait_for_timeout(100)
        check(pg.evaluate("(()=>{const o=weekly;weekly=()=>({k:'h',g:99,t:'99 Tage Wasser',u:'Tage',s:'x'});const h=weeklyHtml();weekly=o;return /nicht mehr zu schaffen/.test(h)})()"), "Wochen-Challenge: 'nicht mehr zu schaffen', wenn die Tage nicht reichen")
        check(pg.evaluate("metKcal({type:'Fahrrad / Ergometer',min:30,lvl:'m'})") > 200, "Cardio: Kalorien auch für Rad & Co. geschätzt")
        r = pg.evaluate("""(()=>{const n0=S.sessions.length,d0=day;day='legs';const dr=draftFor('legs');dr.ex[dayEx('legs')[0].id][0].kg='40';dr.cardio=[{type:'Laufband',min:'30',km:'',lvl:'m'}];finish();
          const s=S.sessions[S.sessions.length-1],keep=drafts.legs&&drafts.legs.ex[dayEx('legs')[0].id][0].kg==='40',h=summary&&summary.co?'Cardio erledigt':'';
          S.sessions=S.sessions.filter(x=>x!==s);delete drafts.legs;saveDrafts();summary=null;day=d0;persist();render();return [s.day,keep,/Cardio erledigt/i.test(h),S.sessions.length===n0].join('/')})()""")
        check(r == "cardio/true/true/true", "Nur Cardio vor dem Training: zählt als Cardio, Legs bleibt offen (" + r + ")")
        r = pg.evaluate("""(()=>{const e=dayEx('legs')[0],rows=[{done:true},{done:false}];const o=exOpen.has(e.id);exOpen.delete(e.id);exShut.delete(e.id);const a=exIsOpen(e.id,rows);exShut.add(e.id);const b=exIsOpen(e.id,rows);exShut.delete(e.id);if(o)exOpen.add(e.id);return a+'/'+b})()""")
        check(r == "true/false", "Laufende Übung lässt sich trotzdem einklappen (" + r + ")")
        print("Erfolgs-Momente")
        pg.evaluate("cheerHide()")
        check(pg.evaluate("(()=>{const d=today(),dd=ND(d),o=dd.water;dd.water=0;const wb=cheerFrom(d);dd.water=waterGoal();cheerDiff(d,wb);dd.water=o;return document.getElementById('cheer').className})()") == "cheer on small" and "Wasserziel" in pg.text_content("#cheer"), "Wasserziel erreicht: kleine Einblendung mit Lob und Punkten")
        pg.evaluate("cheer({big:true,title:'Alle 3 geschafft!',sub:'Challenges heute erledigt',pts:30})"); pg.wait_for_timeout(900)
        check(pg.evaluate("document.getElementById('cheer').className") == "cheer on big" and "+30" in pg.text_content("#cheer em"), "Großer Moment: Vollbild mit Konfetti und hochzählenden Punkten")
        pg.click("#cheer"); pg.wait_for_timeout(100)
        check(not pg.is_visible("#cheer"), "Antippen schließt den Moment")
        print("Alkoholfrei")
        check(pg.is_visible(".afc") and "0" == pg.text_content(".afn b") and pg.locator(".afwk .afd").count() == 7, "Alkoholfrei-Karte, Serie 0, Wochenleiste mit 7 Tagen")
        check("Gestern ist noch offen" in pg.text_content(".afc"), "Hinweis: gestern noch nicht beantwortet")
        pg.click(".afwk .afd >> nth=5"); pg.wait_for_timeout(150); pg.click(".afbtn"); pg.wait_for_timeout(200)
        af_new = pg.evaluate("today()>=AF_NEW_AB")
        check(pg.text_content(".afn b") == "2" and ("Alkoholfrei Tag 2 +5" if af_new else "Alkoholfrei Tag 2 +6") in pg.text_content(".chips"), "Gestern + heute: Serie 2, Punkte für heute")
        check("Gestern ist noch offen" not in pg.text_content(".afc"), "Hinweis verschwindet nach Eintrag für gestern")
        pg.evaluate("for(let i=2;i<7;i++){ND(dayShift(today(),-i)).af=1};render()")
        check(pg.text_content(".afn b") == "7" and ("Alkoholfrei Tag 7 +15" if af_new else "+31") in pg.text_content(".chips"), "7 Tage: Tagespunkte plus Meilenstein")
        check(pg.evaluate("[afDay('2026-11-24',7),afDay('2026-11-24',12),afDay('2026-11-25',7),afDay('2026-11-25',12),afDay('2026-11-25',30)].join('/')") == "31/15/15/5/30", "Alkoholfrei ab 25.11.: +5 pro Tag, kleinere Meilensteine; ältere Tage unverändert")
        pg.click(".afno"); pg.wait_for_timeout(150)
        check(pg.text_content(".afn b") == "0" and "Alkoholfrei" not in pg.text_content(".chips") and pg.evaluate("S.nut.days[today()].af") == -1, "Hatte Alkohol: Serie auf 0")
        pg.click(".afwk .afd >> nth=3"); pg.wait_for_timeout(100)
        check(pg.evaluate("S.nut.days[dayShift(today(),-3)].af") == -1, "Tag in der Wochenleiste nachträglich auf Alkohol setzen")
        pg.click(".afno"); pg.wait_for_timeout(100); pg.click(".afbtn"); pg.wait_for_timeout(100)
        check(pg.text_content(".afn b") == "3", "Serie zählt nur bis zum letzten Alkohol-Tag")
        check(pg.evaluate("(()=>{lastPub='';const t=publish.toString();return /af:/.test(t)})()"), "Alkoholfrei-Status geht an Home Assistant (22-Uhr-Erinnerung)")
        pg.click(".afbtn"); pg.wait_for_timeout(100)
        print("Kalorien-Ziel")
        r = pg.evaluate("""(()=>{const N=S.nut,o={goal:N.goal,gh:N.gh};N.goal='aufbau';N.gh=[];setGoal('fit');
          const keep=goalAt('2020-01-01'),now=goalAt(today()),day={items:[{meal:'f'},{meal:'m'}]},g={kcal:2000,bmr:1700},P=k=>kcalPts('2026-12-01',g,{kcal:k},day).p;
          const r=[keep,now,GOAL_ADD.fit,P(2000),P(1800),P(2300),P(2400),P(1650),kcalPts('2026-12-01',g,{kcal:2000},{items:[{meal:'f'}]}).p];
          N.goal=o.goal;N.gh=o.gh;return r.join('/')})()""")
        check(r == "aufbau/fit/-250/10/5/5/0/0/0", "Fitter werden: leichtes Defizit +10, Überschuss 0, Hungern 0, erst ab 2 Mahlzeiten; alte Tage behalten ihr Ziel")
        check(pg.evaluate("(()=>{const old=[],neu=new Set();for(let i=0;i<120;i++){const d=dayShift('2026-11-24',-i),e=dayShift('2026-11-25',i);old.push(dayCh(d).map(c=>c.id).join());dayCh(e).forEach(c=>neu.add(c.id))}return !old.some(x=>/read30|breathe5|phone2230|thanks3|talk20/.test(x))&&['read30','talk20'].every(i=>neu.has(i))})()"), "Kopf-Aufgaben erst ab 25.11. im Challenge-Topf, ältere Tage unverändert")
        print("Knieschonend")
        tst = "(()=>{const o=dayCh;dayCh=()=>['squat20','burpee10','veg'].map(i=>CH.find(c=>c.id===i));const r=chHtml();dayCh=o;return r})()"
        h0 = pg.evaluate(tst)
        check("Knie schonen: 20 Stuhl-Kniebeugen" in h0 and "Knie schonen: 10 Burpees ohne Sprung" in h0, "Challenges bieten die knieschonende Variante an")
        pg.evaluate("S.prof.knee='1'")
        h1 = pg.evaluate(tst)
        check("<b>20 Stuhl-Kniebeugen</b>" in h1 and "<b>20 Kniebeugen</b>" not in h1 and "knieschonende Variante" in h1, "Profil knieschonend: Challenge zeigt direkt die schonende Variante")
        check(pg.evaluate("(()=>{wo={k:'zirkel',i:0,knee:true};const n=woSteps().map(x=>x[0]);wo=null;return !n.some(x=>/^(Kniebeugen|Ausfallschritte|Hampelmänner|Burpees)$/.test(x))&&n.includes('Stuhl-Kniebeugen')&&n.slice(1).filter(x=>x!=='Pause').every(x=>moveFor(x))})()"), "Kurz-Zirkel knieschonend: Varianten mit eigenem Strichmännchen")
        pg.evaluate("woStart('zirkel')"); pg.wait_for_timeout(150)
        check(pg.get_attribute(".woknee", "aria-pressed") == "true" and "Step-Jacks" in pg.text_content("#wo"), "Workout startet knieschonend, Schalter vor dem Start")
        pg.click(".woknee"); pg.wait_for_timeout(100)
        check(pg.get_attribute(".woknee", "aria-pressed") == "false" and "Hampelmänner" in pg.text_content("#wo"), "Schalter vor dem Start wechselt zurück zur normalen Variante")
        pg.click("#wo [data-wo-a=close]"); pg.evaluate("S.prof.knee=''")
        check(pg.evaluate("['squat','ausfall','presse','strecker'].every(id=>guideOf({id,v:CAT[id].v[0]}).k)"), "Gym-Übungen mit Knie-Belastung: Hinweis zum Knie schonen")
        print("Kurz-Workout")
        pg.evaluate("window.__wk=weekly;weekly=()=>({...__wk(),k:'s'});render()")
        check(pg.locator("#view .woq .wopick [data-wo]").count() == 4 and pg.evaluate("!!(document.querySelector('.woq').compareDocumentPosition(document.querySelector('.weekbox'))&4)"), "Kurz-Workouts immer auf der Startseite, über den Challenges der Woche")
        pg.evaluate("weekly=__wk;render()")
        pg.evaluate("woStart('core','wo_core')"); pg.wait_for_timeout(200)
        check(pg.is_visible("#wo.on") and "Als Nächstes" in pg.text_content(".woside") and "Unterarmstütz" in pg.text_content(".won") and pg.text_content(".wosub"), "Workout-Timer startet mit Vorbereitung und zeigt die erste Übung mit Anleitung")
        pg.click("[data-wo-a=skip]"); check("Unterarmstütz" in pg.text_content(".won"), "Erste Übung: Unterarmstütz")
        pg.click("[data-wo-a=pause]"); t1 = pg.text_content("#woT"); pg.wait_for_timeout(1300)
        check(pg.text_content("#woT") == t1, "Pause hält den Timer an")
        while pg.is_visible("[data-wo-a=skip]"): pg.click("[data-wo-a=skip]")
        check("Geschafft" in pg.text_content("#wo"), "Workout beendet")
        check("wo_core" in pg.evaluate("JSON.stringify(S.nut.days[today()].ch)"), "Workout-Challenge automatisch abgehakt")
        check(pg.evaluate("dayCh(today()).some(c=>c.id==='wo_core') || dayScore(today()).why.includes('Kurz-Workout +10')"), "Kurz-Workout ohne Challenge: +10")
        check(pg.evaluate("(()=>{const d=today(),dd=ND(d),o=dd.ch,ids=dayCh(d).map(c=>c.id);dd.ch=['wo_core','wo_zirkel','wo_mobil'].filter(x=>!ids.includes(x));const w=dayScore(d).why,n=w.filter(x=>x==='Kurz-Workout +10').length;dd.ch=o;return n===1&&!w.some(x=>/Core|Zirkel|Mobility/.test(x))})()"), "Mehrere Kurz-Workouts: zusammen nur einmal +10")
        pg.click("#wo [data-wo-a=close]"); check(not pg.is_visible("#wo.on"), "Workout-Ansicht schließt")

        print("Home Assistant")
        pg.click(".nav >> text=Mehr"); pg.fill("#haUrl", "http://localhost:8123"); pg.fill("#haTok", "tok"); pg.click("[data-s=ha]"); pg.wait_for_timeout(2500)
        check("Synchronisiert" in pg.text_content("#sync"), "Sync mit HA")
        check(pg.get_attribute("#sync", "data-st") == "ok", "Status-Punkt grün nach Sync")

        print("Unterwegs")
        pg.click(".nav >> text=Kalender"); pg.wait_for_timeout(200)
        check(pg.is_visible(".cgrid") and pg.locator(".cgrid .cc.tdy").count() == 1 and pg.locator(".cgrid .cc .cdots .cd.me").count() == pg.evaluate("new Set(S.sessions.map(s=>iso(s.date)).filter(d=>d.slice(0,7)===today().slice(0,7))).size"), "Kalender-Tab: Monat mit heute, Trainingstage markiert")
        check(pg.is_visible(".awq [data-aw=quick]") and "Sonst ist nichts eingetragen" in pg.text_content(".away.list") and "liest keinen Kalender" in pg.text_content(".awpriv"), "Kalender: Schnellwahl 'Ich bin unterwegs', Hinweis zur Privatsphäre")
        pg.click(".awq [data-aw=new]:not([data-k])"); pg.wait_for_timeout(150)
        gz = pg.is_checked("#awGanz") and pg.locator("#awVt").count() == 0; pg.uncheck("#awGanz"); pg.wait_for_timeout(150)
        check(gz and all(pg.is_visible(x) for x in ["#awWas","#awOrt","#awVon","#awBis","#awVt","#awBt"]) and pg.locator(".awq").count() == 0, "Genauer eintragen: Was, Wo, Tag; Uhrzeiten nach 'Ganztägig' aus – sofort sichtbar, oben statt der Schnellwahl")
        pg.fill("#awWas", "tecis Workshop"); pg.fill("#awOrt", "Köln")
        tm = (datetime.date.today() + datetime.timedelta(days=1)).isoformat(); pg.fill("#awVon", tm); pg.dispatch_event("#awVon", "change"); pg.fill("#awVt", "08:00")
        pg.check("#awN")
        try: pg.wait_for_function("(document.getElementById('awBis')||{}).value===%r" % (datetime.date.today() + datetime.timedelta(days=2)).isoformat(), timeout=3000)
        except Exception: pass
        check(pg.input_value("#awWas") == "tecis Workshop" and pg.input_value("#awBis") == (datetime.date.today() + datetime.timedelta(days=2)).isoformat(), "Übernachtung: Ende springt auf den Folgetag, Eingaben bleiben")
        pg.fill("#awBt", "18:00"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1500)
        calls = [json.loads(l) for l in open("/tmp/calls.log")]
        ce = [c for c in calls if c.get("service") == "create_event"]
        check(len(ce) == 1 and ce[0]["service_data"]["summary"] == "Michell: tecis Workshop" and ce[0]["service_data"]["description"].startswith("Übernachtung") and ce[0]["service_data"]["start_date_time"] == tm + " 08:00:00", "Eintrag landet im HA-Kalender Unterwegs")
        check(any(c.get("service") == "sport_cockpit_meldung" and ("unterwegs" in c["service_data"]["titel"] or "Reise" in c["service_data"]["titel"]) and "Köln" in c["service_data"]["nachricht"] for c in calls), "Partner bekommt sofort eine Nachricht")
        check(pg.locator(".away.list .awr").count() == 1 and "Morgen" in pg.text_content(".away.list") and "Über Nacht" in pg.text_content(".away.list"), "Liste zeigt: morgen, Köln, über Nacht")
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(200)
        check(pg.is_visible(".away .awr") and "Köln" in pg.text_content(".away"), "Startseite zeigt die Unterwegs-Karte")
        check(pg.evaluate("(()=>{const a=document.querySelector('#main .away')||document.querySelector('.away'),w=document.querySelector('.weekbox');return !!(a&&w&&(w.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING))})()"), "Unterwegs-Karte steht unten auf der Startseite (nach der Woche)")
        tmd = (datetime.date.today() + datetime.timedelta(days=1)); pg.click(".away [data-v=cal]"); pg.wait_for_timeout(200)
        if tmd.month != datetime.date.today().month: pg.click("[data-calm='1']"); pg.wait_for_timeout(150)
        check(pg.locator(f".cc[data-cal='{tmd.isoformat()}'] .cic .aic.me").count() == 1, "Kalender zeigt Unterwegs-Symbol (in meiner Farbe) am Termin")
        pg.click(f".cc[data-cal='{tmd.isoformat()}']"); pg.wait_for_timeout(150)
        check("Köln" in pg.text_content(".calday"), "Tag antippen zeigt den Unterwegs-Eintrag")
        pg.click(".calday [data-aw=edit]"); pg.wait_for_timeout(200); pg.click("#awForm [data-aw=del]"); pg.wait_for_timeout(150); pg.click("#awForm [data-aw=del]"); pg.wait_for_timeout(1200)
        check(pg.locator(".away .awr").count() == 0 and any(json.loads(l).get("type") == "calendar/event/delete" for l in open("/tmp/calls.log")), "Eintrag antippen → Bearbeiten → Löschen (zweimal) entfernt ihn aus HA")
        pg.click("[data-aw=quick][data-n='1'][data-night='1']"); pg.wait_for_timeout(1500)
        ce = [json.loads(l) for l in open("/tmp/calls.log")]; ce = [c for c in ce if c.get("service") == "create_event"]
        check(len(ce) == 2 and ce[-1]["service_data"]["summary"] == "Michell: auf Reise" and ce[-1]["service_data"]["start_date"] == tmd.isoformat() and ce[-1]["service_data"]["description"] == "Übernachtung\nArt: reise", "Ein Tipp 'Morgen mit Übernachtung' trägt ein (ohne Pflichtfelder)")
        check(pg.is_visible(".awok") and "Pauline" in pg.text_content(".awok"), "Bestätigung: Eingetragen, Pauline bekommt eine Nachricht")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200)
        check(pg.locator(".away .awr").count() == 0 and sum(1 for l in open("/tmp/calls.log") if json.loads(l).get("type") == "calendar/event/delete") == 2, "Rückgängig nimmt den Eintrag wieder raus")
        pg.click("[data-aw=kind][data-v='urlaub']"); pg.click("[data-aw=quick][data-n='1']:not([data-night])"); pg.wait_for_timeout(1500)
        ce = [json.loads(l) for l in open("/tmp/calls.log")]; ce = [c for c in ce if c.get("service") == "create_event"]
        check(ce[-1]["service_data"]["summary"] == "Michell: im Urlaub", "Art wählbar: 'Urlaub' statt 'unterwegs'")
        pg.click("[data-aw=detail]"); pg.wait_for_timeout(200)
        pre = pg.is_visible("#awOrt") and pg.input_value("#awVon") == tmd.isoformat()
        pg.fill("#awOrt", "Mallorca"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1800)
        cl = [json.loads(l) for l in open("/tmp/calls.log")]; ce = [c for c in cl if c.get("service") == "create_event"]
        check(pre and ce[-1]["service_data"].get("location") == "Mallorca" and ce[-1]["service_data"]["summary"] == "Michell: im Urlaub" and sum(1 for c in cl if c.get("type") == "calendar/event/delete") == 3 and pg.locator(".away .awr").count() == 1, "Nach dem Schnell-Eintrag: 'Wo, was, Uhrzeit ergänzen' ersetzt den Eintrag mit Ort")
        pg.click(".away [data-aw=edit]"); pg.wait_for_timeout(200)
        pre = pg.input_value("#awOrt") == "Mallorca" and "bearbeiten" in pg.text_content("#awForm")
        pg.uncheck("#awGanz"); pg.wait_for_timeout(150); pg.fill("#awVt", "17:00"); pg.fill("#awBt", "23:30"); pg.check("#awMit"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1800)
        cl = [json.loads(l) for l in open("/tmp/calls.log")]; ce = [c for c in cl if c.get("service") == "create_event"]
        check(pre and ce[-1]["service_data"].get("start_date_time") == tmd.isoformat() + " 17:00:00" and "Mit: Pauline" in ce[-1]["service_data"]["description"] and sum(1 for c in cl if c.get("type") == "calendar/event/delete") == 4 and pg.locator(".away .awr").count() == 1 and "17:00" in pg.text_content("#view") and "Pauline" in pg.text_content("#view"), "Eintrag nachträglich bearbeiten: Uhrzeit 17–23:30 und 'Pauline ist auch dabei' ersetzen den alten Eintrag")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200); pg.click("[data-aw=kind][data-v='unterwegs']")
        r = pg.evaluate("""(()=>{const o=partners;partners=[{name:'Pauline',td:{d:today(),k:(2).toString(36),c:(4).toString(36)}}];const f=tdPartner(),y=iso(Date.now()-864e5),v=iso(Date.now()-2*864e5),r=[f(y),f(v),f(today())].join('/');partners=o;return r})()""")
        check(r == "k/c/", "Partner-Trainingstage aus HA: Kraft gestern, Cardio vorgestern")
        r = pg.evaluate("""(()=>{const o=AWAY,mon=wk(Date.now()),d0=iso(mon+12*36e5),d1=iso(mon+36*36e5);AWAY=[{wer:S.prof.name,s:d0,start:new Date(d0+'T00:00').getTime(),stop:new Date(d1+'T23:59').getTime()}];const g=weekGoal(mon);AWAY=o;return g})()""")
        check(r == pg.evaluate("Math.max(1,S.goal-1)"), "Fair: 2 Tage unterwegs senken das Wochenziel um 1")
        r = pg.evaluate("""(()=>{const o=AWAY,mon=wk(Date.now()),mk=(i,art,h0,h1,nacht)=>{const d=iso(mon+i*864e5+12*36e5);return{wer:S.prof.name,art,nacht:!!nacht,allDay:false,s:d,start:new Date(d+'T'+h0).getTime(),stop:new Date(d+'T'+h1).getTime()}};
          AWAY=[mk(0,'treffen','17:00','23:59'),mk(1,'treffen','17:00','23:59')];const g=weekGoal(mon);
          const td=today(),t=s=>new Date(td+'T'+s).getTime();AWAY=[{wer:S.prof.name,art:'unterwegs',allDay:false,nacht:false,s:td,start:t('15:00'),stop:t('23:00')}];const h1=awayHotelHtml();
          AWAY=[{wer:S.prof.name,art:'reise',allDay:true,nacht:true,s:iso(Date.now()-864e5),start:Date.now()-864e5,stop:Date.now()+864e5}];const dd=ND(td),c0=dd.ch;dd.ch=[];awayHotelOff='';const h2=awayHotelHtml();dd.ch=c0;
          AWAY=[{wer:'Pauline',art:'treffen',allDay:false,s:td,start:t('17:00'),stop:t('23:00')}];view='cal';render();const ic=!!document.querySelector(`.cc[data-cal="${td}"] .cic .aic.pa`);
          AWAY=o;render();return [g===S.goal,h1==='',h2!=='',ic].join(',')})()""")
        check(r == "true,true,true,true", "Abend weg (Treffen) senkt das Ziel nicht · Hotel-Training nur bei Übernachtung · Bier-Symbol in Paulines Farbe (" + r + ")")
        r = pg.evaluate("""(()=>{const o=AWAY,td=today(),t=s=>new Date(td+'T'+s).getTime();
          AWAY=[{uid:'z1',wer:'Michell',mit:'Pauline',was:'Frauenarzt',ort:'',art:'arzt',allDay:false,nacht:false,s:td,start:t('15:00'),stop:t('16:00')},{uid:'z2',wer:'Pauline',mit:'',was:'Geburtstag Oma',ort:'',art:'geburtstag',allDay:true,nacht:false,s:iso(Date.now()+864e5),start:new Date(iso(Date.now()+864e5)+'T00:00').getTime(),stop:new Date(iso(Date.now()+864e5)+'T23:59').getTime()}];
          const h=awayTodayHtml(),c=awayCounts(AWAY[0]);AWAY=o;return [/Heute/.test(h)&&/15:00/.test(h)&&/Frauenarzt/.test(h)&&/<i class="me">M<\/i><i class="pa">P<\/i>/.test(h),/Morgen/.test(h)&&/Geburtstag Oma/.test(h),c].join(',')})()""")
        check(r == "true,true,false", "Startseite oben: 'Heute 15:00 Frauenarzt – Michell & Pauline', 'Morgen Geburtstag'; Termine senken das Wochenziel nicht (" + r + ")")
        pg.click(".awq [data-aw=new][data-k=termin]"); pg.wait_for_timeout(150)
        okf = pg.locator(".awkind.awall button").count() == 6 and pg.get_attribute("#awWas", "placeholder") == "z. B. Steuerberater"; pg.click("[data-aw=morek]"); pg.wait_for_timeout(100); okf = okf and pg.locator(".awkind.awall button").count() == 15
        pg.click("[data-aw=kind][data-v=arzt]"); pg.fill("#awWas", "Frauenarzt"); pg.uncheck("#awGanz"); pg.wait_for_timeout(100); pg.fill("#awVt", "15:00"); pg.fill("#awBt", "16:00"); pg.check("#awMit"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1500)
        ce = [c for c in [json.loads(l) for l in open("/tmp/calls.log")] if c.get("service") == "create_event"]
        check(okf and ce[-1]["service_data"]["summary"] == "Michell: Frauenarzt" and "Art: arzt" in ce[-1]["service_data"]["description"] and "Mit: Pauline" in ce[-1]["service_data"]["description"], "Termin eintragen: 6 Arten sofort, 15 unter 'Mehr Arten', Arzt-Termin zusammen mit Pauline")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200)
        cl = [json.loads(l) for l in open("/tmp/calls.log")]
        check(any(c.get("type") == "calendar/event/subscribe" for c in cl) and pg.evaluate("AWAY.every(a=>!!a.uid)"), "Kalender wird per Abo geladen – jeder Eintrag hat seine ID (Bearbeiten/Löschen funktionieren im echten HA)")
        pg.click(".awq [data-aw=new][data-k=termin]"); pg.wait_for_timeout(150)
        pg.click("[data-aw=kind][data-v=geburtstag]"); pg.fill("#awWas", "Geburtstag Oma"); pg.fill("#awNz", "Geschenk besorgen"); pg.click("[data-aw=rep][data-v=y]"); pg.wait_for_timeout(100); pg.click("[data-aw=save]"); pg.wait_for_timeout(1500)
        cl = [json.loads(l) for l in open("/tmp/calls.log")]; cr = [c for c in cl if c.get("type") == "calendar/event/create"]
        check(len(cr) == 1 and cr[-1]["event"]["rrule"] == "FREQ=YEARLY" and "Notiz: Geschenk besorgen" in cr[-1]["event"]["description"] and pg.evaluate("AWAY.filter(a=>a.rep==='y').length") >= 2 and "jährlich" in pg.text_content("#view") and "Geschenk besorgen" in pg.text_content("#view"), "Geburtstag 'jedes Jahr' mit Notiz: als Serie in HA, Wiederholungen sichtbar")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200)
        pg.click(".awq [data-aw=new][data-k=termin]"); pg.wait_for_timeout(150)
        d0 = pg.input_value("#awVon"); pg.fill("#awWas", "Glühwein"); pg.uncheck("#awGanz"); pg.wait_for_timeout(100); pg.fill("#awVt", "17:00"); pg.fill("#awBt", "01:00"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1500)
        ce = [c for c in [json.loads(l) for l in open("/tmp/calls.log")] if c.get("service") == "create_event"]
        d1 = pg.evaluate("d=>iso(new Date(d+'T12:00').getTime()+864e5)", d0)
        check(ce[-1]["service_data"]["start_date_time"] == d0 + " 17:00:00" and ce[-1]["service_data"]["end_date_time"] == d1 + " 01:00:00", "17:00 bis 01:00 am selben Tag wird als 'bis nach Mitternacht' gespeichert (statt stillem Abbruch)")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200)
        pg.click(".awq [data-aw=new][data-k=termin]"); pg.wait_for_timeout(150)
        pg.evaluate("([a,b])=>{document.getElementById('awVon').value=a;document.getElementById('awBis').value=b}", [d1, d0]); pg.click("[data-aw=save]"); pg.wait_for_timeout(300)
        check(pg.is_visible(".awerr") and "Bis-Tag" in pg.text_content(".awerr"), "Fehler beim Eintragen steht sichtbar im Formular")
        pg.click("[data-aw=cancel]"); pg.wait_for_timeout(100)
        pg.click(".awq [data-aw=new][data-k=termin]"); pg.wait_for_timeout(150)
        pg.click("[data-aw=kind][data-v=arzt]"); pg.fill("#awWas", "Hautarzt"); pg.fill("#awOrt", "Praxis X"); pg.check("#awPriv"); pg.click("[data-aw=save]"); pg.wait_for_timeout(1500)
        ce = [c for c in [json.loads(l) for l in open("/tmp/calls.log")] if c.get("service") == "create_event"]
        check(ce[-1]["service_data"]["summary"] == "Michell: Termin" and "location" not in ce[-1]["service_data"] and "Privat: 1" in ce[-1]["service_data"]["description"] and "Hautarzt" in pg.text_content("#view") and "nur für dich" in pg.text_content("#view").lower(), "Privat: HA/Pauline sehen nur 'Termin', ich sehe Hautarzt + Ort")
        pg.click("[data-aw=undo]"); pg.wait_for_timeout(1200)
        r = pg.evaluate("""(()=>{const c=s=>getComputedStyle(document.querySelector(s)).backgroundColor,a=[c('.clegend .cd.me'),c('.clegend .cd.pa')];document.documentElement.classList.add('me-w');const b=[c('.clegend .cd.me'),c('.clegend .cd.pa')];document.documentElement.classList.remove('me-w');return a[0]===b[1]&&a[1]===b[0]&&a[0]!==a[1]})()""")
        check(r, "Kalender: feste Personenfarben – bei ihr ist er Salbei, sie Rosé (wie auf seinem Handy)")
        check(any(c.get("service") == "set_value" and c["service_data"]["entity_id"] == "input_text.sport_cockpit_michell_tage" for c in [json.loads(l) for l in open("/tmp/calls.log")]), "Eigene Trainingstage werden für den Partner-Kalender geteilt")

        print("Anzeigetafel & Profilbild")
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(200)
        check(pg.is_visible(".board") and "Pauline" in pg.text_content(".board") and "Woche" in pg.text_content(".board"), "Anzeigetafel oben: du und Pauline mit Wochenpunkten")
        import base64
        open("/tmp/sc_face.png", "wb").write(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNkYGBgYGBgYGBgYGBgAAAABQABkJ8yHQAAAABJRU5ErkJggg=="))
        import zlib, struct
        def _png(w, h, px):
            raw = b"".join(b"\x00" + b"".join(bytes(px(x, y)) for x in range(w)) for y in range(h))
            ch = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
            return b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + ch(b"IDAT", zlib.compress(raw)) + ch(b"IEND", b"")
        open("/tmp/sc_face2.png", "wb").write(_png(400, 200, lambda x, y: (220, 40, 40) if x < 200 else (40, 60, 220)))
        pg.set_input_files(".board input[data-pic=file]", "/tmp/sc_face2.png"); pg.wait_for_timeout(600)
        check(pg.is_visible("#crop.on #cstage") and pg.is_visible("#czoom"), "Foto gewählt: Ausschnitt wählen (verschieben, zoomen)")
        bx = pg.locator("#cstage").bounding_box(); pg.mouse.move(bx["x"]+200, bx["y"]+140); pg.mouse.down(); pg.mouse.move(bx["x"]+20, bx["y"]+140, steps=8); pg.mouse.up()
        pg.evaluate("void(cropZoom(1.5))"); pg.click("[data-crop=ok]"); pg.wait_for_timeout(400)
        px = pg.evaluate("""new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.drawImage(i,0,0);r([...x.getImageData(80,80,1,1).data].slice(0,3))};i.src=S.prof.pic})""")
        check(px[2] > 150 and px[0] < 120 and not pg.is_visible("#crop.on"), "Gewählter Ausschnitt wird übernommen (rechte, blaue Bildhälfte)")
        check(pg.evaluate("(S.prof.pic||'').startsWith('data:image/jpeg') && S.prof.pic.length < 40000") and pg.is_visible(".board .ava.me img"), "Profilbild gewählt, klein gerechnet, auf der Tafel")
        td = json.load(open("/tmp/todo.json"))
        check(any(json.loads(t["description"]).get("kind") == "avatar" and json.loads(t["description"]).get("from") == "michell" for t in td), "Profilbild für Pauline in Home Assistant abgelegt")
        print("Gym Mode")
        pg.click(".nav >> text=Start"); pg.click(".tile.big"); pg.wait_for_timeout(300)
        check(pg.is_visible("#gym.on"), "Gym Mode öffnet")
        check(pg.evaluate("getComputedStyle(document.querySelector('[data-g=kg]')).touchAction") == "manipulation" and "maximum-scale=1" in pg.get_attribute("meta[name=viewport]", "content"), "Kein Doppeltipp-/Eingabe-Zoom (touch-action, Viewport)")
        check(pg.evaluate("document.documentElement.classList.contains('gym-open')"), "Hintergrund gesperrt, solange Gym Mode offen ist")
        check(pg.input_value("#gkg") == "40" and "Start 40 kg" in pg.text_content(".gsg"), "Erstes Mal: Startgewicht 40 kg vorausgefüllt (Bankdrücken Langhantel)")
        check(pg.evaluate("(()=>{const s=S.prof.sex;S.prof.sex='w';const r=[startKg({id:'bank',v:'Langhantel'}),startKg({id:'seit',v:'Kurzhantel',step:1}),startKg({id:'klimm',v:'Assistiert'})];S.prof.sex=s;return r.join('/')})()") == "25/4/45", "Frauen: 60 % (mind. leere Stange), Hilfe bei Assistiert höher")
        check("leerer Stange" in pg.text_content(".gwarm"), "Aufwärmsatz mit leerer Stange vor dem ersten Satz")
        check("Brust" in pg.text_content(".gmu") and pg.evaluate("document.querySelector('.ghow').compareDocumentPosition(document.querySelector('.gset'))&4"), "Muskeln und Erklärung direkt unter der Übung")
        pg.click("[data-g=how]"); check(pg.locator(".gsteps li").count() >= 4, "Einstellung und Ausführung aufklappbar")
        pg.click("[data-g=anim]"); check(pg.locator("#gym svg.gymfig animate").count() > 0, "Bewegungsablauf als animiertes Strichmännchen")
        check("Schrägbankdrücken" in pg.text_content(".gnx"), "Vorschau 'Als Nächstes' oben rechts")
        pg.click("[data-g=busy]"); pg.wait_for_timeout(100); check("Übung 2" in pg.text_content(".gh"), "Gerät besetzt: springt zur nächsten offenen Übung")
        pg.click("[data-g=prev]"); pg.wait_for_timeout(100)
        pg.fill("#gkg", "49,2"); pg.click("[data-g=kg][data-d='1']"); check(pg.input_value("#gkg") == "52,5", "Plus/Minus rastet auf das Raster ein (49,2 → 52,5)")
        pg.fill("#gkg", "4600"); pg.fill("#grp", "8"); pg.evaluate("document.querySelector('[data-g=set]').click()"); pg.wait_for_timeout(100)
        check("Satz 1" in pg.text_content(".gok") and not pg.evaluate("drafts.push.ex.bank[0].done"), "Unmögliches Gewicht (4.600 kg) wird nicht gespeichert")
        ok = False
        for _ in range(3):  # CI ist langsamer: nach dem abgewiesenen Satz kann die Ansicht noch einmal neu aufgebaut werden
            pg.wait_for_timeout(300); pg.fill("#gkg", "80")
            try: pg.wait_for_function("(document.getElementById('gplate')||{}).textContent.includes('pro Seite 25 + 5')", timeout=2000); ok = True; break
            except Exception: pass
        check(ok, "Scheiben pro Seite bei Langhantel (" + str(pg.text_content("#gplate")) + ")")
        w0 = pg.evaluate("(S.nut.days[today()]||{}).water||0"); pg.click("#gym [data-g=water]"); pg.wait_for_timeout(150)
        check(pg.evaluate("S.nut.days[today()].water") == w0 + 500 and pg.input_value("#gkg") == "80" and "Wasser" in pg.text_content(".gwater"), "Gym Mode: 0,5 l trinken eintragen, Eingabe bleibt")
        pg.click("#gym [data-g=wundo]"); pg.wait_for_timeout(150); check(pg.evaluate("S.nut.days[today()].water") == w0, "Gym Mode: Trinken zurücknehmen")
        pg.evaluate("renderGym()"); check(pg.input_value("#gkg") == "80", "Eingetipptes Gewicht bleibt nach Neuaufbau (z. B. Pausenende)")
        pg.fill("#grp", "8")
        pg.evaluate("document.getElementById('gbody').scrollTop=150"); sc0 = pg.evaluate("document.getElementById('gbody').scrollTop")
        pg.evaluate("document.querySelector('[data-g=set]').click()"); pg.wait_for_timeout(200)
        check(sc0 > 0 and pg.evaluate("document.getElementById('gbody').scrollTop") == sc0, "Nach 'Satz fertig' bleibt die Ansicht an derselben Stelle")
        check("Satz 2" in pg.text_content(".gset"), "Satz 1 gespeichert, Satz 2 als Nächstes")
        pg.fill("#gkg", "82,5"); pg.fill("#grp", "6"); pg.click("[data-g=rpe][data-r=h]"); pg.wait_for_timeout(100)
        check(pg.input_value("#gkg") == "82,5" and pg.input_value("#grp") == "6" and pg.get_attribute("[data-g=rpe][data-r=h]", "aria-pressed") == "true", "'hart' gilt für den aktuellen Satz, Gewicht und Wdh. bleiben stehen")
        pg.click(".gsets [data-i='0']"); pg.fill("#gekg", "77,5"); pg.fill("#gerp", "9"); pg.click("[data-g=esave]"); pg.wait_for_timeout(100)
        check(pg.evaluate("drafts.push.ex.bank[0].kg+'x'+drafts.push.ex.bank[0].reps") == "77,5x9", "Erledigten Satz nachträglich ändern")
        pg.click(".gsets [data-i='3']"); pg.click("[data-g=edel]"); pg.wait_for_timeout(100)
        check(pg.evaluate("drafts.push.ex.bank.length") == 3, "Satz entfernen")
        check("3 Sekunden" not in pg.text_content("#gbody"), "Challenge-Hinweis nicht vor dem letzten Satz")
        pg.fill("#gkg", "80"); pg.fill("#grp", "8"); pg.evaluate("document.querySelector('[data-g=set]').click()"); pg.wait_for_timeout(100)
        check("3 Sekunden" in pg.text_content(".gch"), "Letzter Satz: 3-Sekunden-Challenge")
        check(pg.evaluate("Object.keys(CAT).every(id=>GUIDE[id]&&MOVES['gym:'+id]&&moveSvg('gym:'+id).includes('<animate'))"), "Anleitung und Strichmännchen für alle Gym-Übungen")
        check(pg.evaluate("Object.keys(MOVES).filter(k=>k.includes('|')).length>=30 && Object.entries(CAT).every(([id,c])=>c.v.every(v=>{const m=gymMove({id,v});return m&&moveSvg(m).includes('<animate')})) && gymMove({id:'rudern',v:'Kabelzug sitzend'})!==gymMove({id:'rudern',v:'Langhantel'})"), "Eigene Animation je Ausführung (z. B. Rudern am Kabelzug)")
        check(pg.evaluate("['push','pull','legs'].every(d=>WO['flex_'+d].steps.every(x=>moveFor(x[0])))"), "Dehn-Programme mit Strichmännchen für jede Dehnung")
        g = pg.evaluate("woGaps('flex_legs',WO.flex_legs.steps).filter(x=>x[0]==='Pause').map(x=>x[1]+' '+x[2])")
        check("6 Seite wechseln" in g and "5 In Position gehen" in g and len(g) == len(pg.evaluate("WO.flex_legs.steps")) - 1, "Dehnen: 6 s zum Seitenwechsel / 5 s In Position gehen")
        check(pg.evaluate("['Quadrizepsdehnung links','Brustdehnung rechts','Kindhaltung','Vorbeuge'].every(n=>moveSvg(n).includes('mvhl')&&moveFor(n).m.feel)"), "Dehnen: gedehnte Stelle markiert und benannt")
        check(pg.evaluate("(()=>{const o=clone(S.plan),v=S.planV;S.plan.push=S.plan.push.filter(x=>x.id!=='fly');S.planV=1;const a=planMigrate(),ok=a&&S.plan.push[S.plan.push.length-1].id==='fly'&&S.plan.pull.filter(x=>x.id==='revfly').length===1&&!planMigrate();S.plan=o;S.planV=v;return ok})()"), "7. Übung wird einmalig an bestehende Pläne angehängt")
        check(pg.evaluate("['push','pull','legs'].every(d=>S.plan[d].length===7)"), "Neuer Plan: 7 Übungen pro Tag")
        pg.evaluate("gym.fin={day:'push',pts:30,sets:12,vol:4000,prevVol:3200,prs:[],ups:[{n:'Bankdrücken',d:2.5}],dur:48};renderGym()")
        t = pg.text_content("#gym")
        check("+30 Punkte" in t and "Sauber" in t and "+25 %" in t and "+2,5 kg" in t and "48" in t and "Dehnen starten" in t, "Abschluss im Gym Mode: Glückwunsch, Dauer, Steigerung, Dehnen-Angebot")
        pg.evaluate("gym.fin=null;renderGym()")
        pg.click("[data-g=next]"); pg.wait_for_timeout(200)
        check("Übung 2" in pg.text_content(".gh"), "Wechsel zur nächsten Übung")
        pg.click("[data-g=close]"); pg.wait_for_timeout(200)
        check(not pg.is_visible("#gym.on"), "Gym Mode schließt")
        pg.click("text=Training abschließen"); pg.wait_for_timeout(2500)
        check("erledigt" in pg.text_content("#view").lower(), "Training abgeschlossen")
        pg.click("#view [data-wo=flex_push]"); pg.wait_for_timeout(200)
        check(pg.is_visible("#wo.on") and "Dehnen nach Push" in pg.text_content("#wo"), "Nach dem Training: 5 min Dehnen startbar")
        pg.click("#wo [data-wo-a=close]")
        calls = open("/tmp/calls.log").read()
        check("sport_cockpit_meldung" in calls, "Partner-Meldung an HA gesendet")
        check("input_text.sport_cockpit_michell" in calls, "Tageswerte an HA gesendet")

        print("Walking Pad")
        pg.click(".nav >> text=Training"); pg.click("[data-a=day][data-d=cardio]"); pg.wait_for_timeout(200)
        if not pg.is_visible("select[data-f=type]"): pg.click("[data-a=cadd]"); pg.wait_for_timeout(150)
        pg.select_option("select[data-f=type] >> nth=0", label="Walking Pad · 7 % Steigung"); pg.wait_for_timeout(200)
        check(pg.is_visible("[data-f=kmh]") and "pro Stunde" in pg.text_content(".wpk"), "Walking Pad: Tempo-Feld und kcal pro Stunde")
        pg.fill("[data-f=min] >> nth=0", "30"); pg.fill("[data-f=kmh]", "4"); pg.wait_for_timeout(150)
        check("≈ 237 kcal" in pg.text_content(".wpk"), "30 min, 4 km/h, 85 kg: ≈ 237 kcal (ACSM)")
        check(not pg.is_checked("[data-a=ceat]"), "Einrechnen ins Essensziel ist standardmäßig aus")
        kz0 = pg.evaluate("goals(today()).kcal"); pg.check("[data-a=ceat]")
        pg.click("text=Training abschließen"); pg.wait_for_timeout(1500)
        check(pg.evaluate("S.sessions.some(s=>(s.cardio||[]).some(c=>c.kcal===237&&c.kmh===4&&c.km===2&&c.eat===192))"), "Einheit mit kcal, Tempo, Strecke und Netto-kcal gespeichert")
        check(pg.evaluate("goals(today()).kcal") == kz0 + 192, "Mit Haken: Essensziel steigt um den Mehrverbrauch (+192 kcal)")
        print("Essen")
        pg.click(".nav >> text=Start"); pg.click("[data-h=meal][data-m=f]"); pg.fill("#fq", "skyr"); pg.wait_for_timeout(200)
        pg.click(".frow >> nth=0"); pg.click("[data-n=addit]"); pg.wait_for_timeout(200)
        check("Skyr" in pg.text_content("#view"), "Lebensmittel eingetragen")
        if pg.locator("#view [data-mvi]").count():
            iid = pg.get_attribute("#view [data-mvi] >> nth=0", "data-mvi")
            pg.evaluate("scrollTo(0,document.querySelector('section.meal[data-meal=f]').getBoundingClientRect().top+scrollY-120)"); pg.wait_for_timeout(100)
            box = pg.locator(f"[data-mvi='{iid}']").bounding_box(); tgt = pg.locator("section.meal[data-meal=m]").bounding_box()
            pg.mouse.move(box["x"]+30, box["y"]+15); pg.mouse.down(); pg.wait_for_timeout(600)
            pg.mouse.move(tgt["x"]+40, tgt["y"]+20, steps=8); pg.mouse.up(); pg.wait_for_timeout(200)
            check(pg.evaluate(f"ND(today()).items.find(i=>i.id==='{iid}').meal") == "m", "Essen halten und auf Mittag ziehen: verschoben")
            pg.locator(f"[data-mvi='{iid}']").scroll_into_view_if_needed(); box = pg.locator(f"[data-mvi='{iid}']").bounding_box()
            pg.mouse.move(box["x"]+30, box["y"]+15); pg.mouse.down(); pg.wait_for_timeout(600); pg.mouse.up(); pg.wait_for_timeout(400)
            check(pg.is_visible(".mvmenu"), "Nur halten: Menü 'Verschieben nach'")
            pg.click(".mvmenu [data-m=f]"); pg.wait_for_timeout(150)
            check(pg.evaluate(f"ND(today()).items.find(i=>i.id==='{iid}').meal") == "f" and not pg.is_visible(".mvmenu"), "Über das Menü zurück zum Frühstück")
        print("Belohnungen")
        pg.click(".nav [data-v=rew]"); pg.wait_for_timeout(200)
        check(pg.is_visible(".rwacc") and "Unser Punktekonto" in pg.text_content(".rwacc") and pg.locator(".rwacc .rwduo .ava").count() == 2, "Tab Belohnung öffnet das gemeinsame Punktekonto mit beiden Profilbildern")
        pg.click("[data-rw=new]"); pg.click("[data-rw=idea] >> nth=1"); pg.wait_for_timeout(100)
        check(pg.input_value("#rwN") == "Kino mit Popcorn", "Vorschlag aus den Ideen übernommen")
        check(pg.evaluate("rwIcon('Kinoabend mit Popcorn').includes(RW_IC.popcorn) && rwIcon('Sushi-Abend').includes(RW_IC.sushi) && rwIcon('Irgendwas').includes(RW_IC.gift)"), "Belohnungen bekommen passende Symbole (sonst Geschenk)")
        pg.fill("#rwC", "100"); pg.click("[data-rw=send]"); pg.wait_for_timeout(1500)
        rw = [json.loads(t["description"]) for t in json.load(open("/tmp/todo.json")) if json.loads(t["description"] or "{}").get("kind") == "reward"]
        check(len(rw) == 1 and rw[0]["st"] == "proposed" and rw[0]["by"] == "michell", "Belohnung vorgeschlagen, wartet auf Pauline")
        pg.click("[data-a=view][data-v=home] >> nth=0"); pg.wait_for_timeout(100)
        print("Gemeinsam gegessen")
        pg.click(".nav >> text=Start"); pg.click("[data-h=meal][data-m=a]"); pg.fill("#fq", "reis"); pg.wait_for_timeout(200)
        pg.click(".frow >> nth=0"); pg.fill("#gIn", "200"); pg.wait_for_timeout(100)
        check(pg.is_visible("[data-sh-in=on]") and "Pauline" in pg.text_content(".shchk"), "Mengen-Schritt: 'Auch für Pauline eintragen'")
        pg.check("[data-sh-in=on]"); pg.wait_for_timeout(150)
        check(pg.input_value("#shG") == "200", "Paulines Menge vorgeschlagen (gleich viel)")
        pg.fill("#shG", "150"); pg.click("[data-n=addit]"); pg.wait_for_timeout(1500)
        td = food_todo()
        check(len(td) == 1 and json.loads(td[0]["description"])["to"] == "pauline" and json.loads(td[0]["description"])["items"][0]["g"] == 150, "Geteiltes Essen liegt für Pauline bereit (150 g)")
        check(pg.evaluate("S.nut.shr") < 1, "Verhältnis gelernt (Pauline isst weniger)")
        print("Suche")
        pg.click(".nav >> text=Start"); pg.click("[data-h=meal][data-m=f]"); pg.wait_for_timeout(150)
        pg.evaluate("window.__fq = document.getElementById('fq')")
        pg.type("#fq", "hahnchen", delay=20); pg.wait_for_timeout(100)
        check(pg.evaluate("window.__fq === document.getElementById('fq')"), "Suchfeld bleibt beim Tippen bestehen (Tastatur springt nicht)")
        check("Hähnchen" in pg.text_content("#fres"), "Suche ohne Umlaut findet Hähnchen")
        pg.fill("#fq", "brust hahn"); pg.wait_for_timeout(100)
        check("Hähnchen" in pg.text_content("#fres"), "Mehrere Wörter in beliebiger Reihenfolge")
        pg.evaluate("void(window.__offFetch0 = offFetch, offFetch = async c => c === '4005' ? {status: 1, product: {code: c, product_name: 'Proxyhafer', nutriments: {'energy-kcal_100g': 370, proteins_100g: 13, carbohydrates_100g: 60, fat_100g: 7}}} : {status: 0})")
        pg.fill("#fq", "proxyriegel"); pg.wait_for_timeout(1500)
        check("Proxyhafer" in pg.text_content("#fres") and "370" in pg.text_content("#fres") and pg.evaluate("sheet.results.find(r=>r.name==='Proxyhafer').brand") == "Mühle", "Fehlende Nährwerte werden pro Produkt nachgeladen (Suchindex ohne Nährwerte)")
        check("Proxyriegel Erdnuss" in pg.text_content("#fres") and "sport_cockpit_food_search" in open("/tmp/calls.log").read(), "Ist die schnelle Suche nicht erreichbar: Suche über Home Assistant")
        pg.evaluate("offCache.set(normQ('kinderriegel'),[])"); pg.evaluate("offCache.delete(normQ('kinderriegel'))")
        pg.fill("#fq", "kinderriegel"); pg.wait_for_timeout(5000)
        t = pg.text_content("#fres")
        check("Kinder Riegel" in t and t.index("Kinder Riegel") < t.index("Fruchtriegel"), "Zusammengesetztes Wort ('kinderriegel') findet 'Kinder Riegel' und zeigt es zuerst")
        pg.fill("#fq", "proxyriegel"); pg.wait_for_timeout(300)
        check(pg.evaluate("(()=>{const j=JSON.parse(localStorage.getItem('sc.offcache2')||'{}');return Object.values(j).every(x=>x.r.length>0)})()"), "Leere Suchergebnisse werden nicht zwischengespeichert")
        check("ohne Nährwerte" in pg.text_content("#fres") and "Proxysnack Gurke (Aldi)" in pg.text_content("#fres"), "Treffer ohne Nährwerte werden angezeigt")
        pg.click("[data-name='Proxysnack Gurke (Aldi)']"); pg.wait_for_timeout(150)
        check(pg.input_value("#cN") == "Proxysnack Gurke (Aldi)", "Antippen öffnet 'Eigenes Produkt' mit Namen vorausgefüllt")
        pg.click("[data-n=back]"); pg.wait_for_timeout(150)
        pg.evaluate("void(offFetch = async c => c === '4201' ? {status: 1, product: {code: c, product_name: 'Quarkteil Mager', nutriments: {'energy-kcal_100g': 67, proteins_100g: 12, carbohydrates_100g: 4.1, fat_100g: 0.2}}} : {status: 0})")
        pg.wait_for_timeout(4200); pg.fill("#fq", "quarkteil"); pg.wait_for_timeout(1500)
        check("Quarkteil Mager" in pg.text_content("#fres") and "67 kcal" in pg.text_content("#fres"), "Suchindex ohne Nährwerte: kcal und Eiweiß aus dem Nutri-Score")
        pg.click("#fres [data-n=pick] >> text=Quarkteil Mager"); pg.wait_for_timeout(500)
        check(pg.evaluate("sheet.food.c") == 4.1 and not pg.evaluate("!!sheet.food.part"), "Beim Antippen werden Kohlenhydrate und Fett nachgeladen")
        pg.click("[data-n=back]"); pg.wait_for_timeout(150)
        check(pg.evaluate("[sugFix('magerkwark'),sugFix('skir'),sugFix('kinderiegel'),sugFix('nutela'),sugFix('magerquark')].join('|')") == "Magerquark|Skyr|Kinderriegel|Nutella|", "Meintest du: Tippfehler werden über das Wörterbuch korrigiert")
        pg.fill("#fq", "bananne"); pg.wait_for_timeout(100)
        check("Meintest du" in pg.text_content("#fres") and "Banane" in pg.text_content("#fres"), "Tippfehler in eigenen/eingebauten Lebensmitteln: 'Meintest du …?'")
        pg.wait_for_timeout(4200); pg.fill("#fq", "snikers"); pg.wait_for_timeout(6000)
        check(pg.is_visible("[data-n=sug]") and "Snickers" in pg.text_content("[data-n=sug]") and "488 kcal" in pg.text_content("#fres"), "Online: 'Meintest du: Snickers?' und passende Treffer")
        pg.fill("#fq", "snackgurke"); pg.wait_for_timeout(100)
        check("Gurke" in pg.text_content("#fres"), "'snackgurke' findet die eingebaute 'Gurke'")
        pg.wait_for_timeout(3000)
        off_calls.clear()
        pg.fill("#fq", "testriegel"); pg.wait_for_timeout(1500)
        n_off = len(off_calls)
        check("Testriegel Kakao" in pg.text_content("#fres") and n_off >= 1 and "search.openfoodfacts.org" in off_calls[0], "Ohne HA-Suchdienst: direkte schnelle Suche (search.openfoodfacts.org) als Rückfall")
        pg.fill("#fq", "testriege"); pg.fill("#fq", "testriegel"); pg.wait_for_timeout(1000)
        check("Testriegel Kakao" in pg.text_content("#fres") and len(off_calls) == n_off, "Gleiche Online-Suche kommt aus dem Zwischenspeicher")
        check(pg.evaluate("'testriegel' in JSON.parse(localStorage.getItem('sc.offcache2')||'{}')"), "Online-Treffer werden auf dem Gerät gemerkt")
        OFF["busy"] = True; pg.fill("#fq", "kakaoriegel"); pg.wait_for_timeout(4500)
        check("gestört" in pg.text_content("#fres") and pg.is_visible("#fres [data-n=off]") and pg.is_visible("#fres [data-n=scan]"), "Störung von Open Food Facts wird erkannt, mit Scan- und Nochmal-Knopf")
        OFF["busy"] = False; pg.click("#fres [data-n=off]"); pg.wait_for_timeout(500)
        check("Testriegel Kakao" in pg.text_content("#fres"), "Nochmal versuchen klappt")
        print("Barcode")
        pg.evaluate("""void(offFetch = async c => c === '4000417025005' ? {status: 1, product: {code: c, product_name: 'Scan-Müsli', brands: 'Test', nutriments: {'energy-kcal_100g': 380, proteins_100g: 10, carbohydrates_100g: 60, sugars_100g: 12, fat_100g: 8}, serving_quantity: '50'}} : {status: 0})""")
        pg.route("https://unpkg.com/**", lambda r: r.abort())
        pg.click(".srch [data-n=scan]"); pg.wait_for_timeout(300)
        check(pg.evaluate("eanOk('4000417025005') && !eanOk('4000417025006')"), "Prüfziffer filtert Fehllesungen")
        pg.fill("#codeIn", "4000417025006"); pg.click("[data-n=code]")
        try: pg.wait_for_function("(document.getElementById('scanmsg')||{}).textContent.includes('nicht gefunden')", timeout=8000)
        except Exception: pass
        check(pg.is_visible("#scanbox") and "nicht gefunden" in pg.text_content("#scanmsg"), "Nicht gefunden: Scanner bleibt offen, Hinweis erscheint")
        check(pg.is_visible("label.scanpic") and pg.get_attribute("#scanPic", "capture") == "environment", "Alternative: Barcode mit der Kamera fotografieren")
        pg.evaluate("void(window.Html5QrcodeSupportedFormats={}, window.Html5Qrcode=class{constructor(){}scanFile(f){return f.name==='r.jpg'?Promise.resolve('4000417025005'):Promise.reject(new Error('none'))}clear(){}}, scanLib=Promise.resolve(), window.__oc=offCode, offCode=c=>{window.__photo=c})")
        pg.set_input_files("#scanPic", "/tmp/sc_face.png")
        try: pg.wait_for_function("window.__photo", timeout=8000)
        except Exception: pass
        check(pg.evaluate("window.__photo") == "4000417025005", "Foto: hochkant aufgenommener Barcode wird gedreht erkannt")
        pg.evaluate("void(offCode=__oc, scanLib=null, sheet.step='scan', render())"); pg.wait_for_timeout(200)
        pg.evaluate("void(scanner={stop(){throw new Error('Cannot stop, scanner is not scanning')},clear(){}})")
        pg.fill("#codeIn", "4000417025005"); pg.click("[data-n=code]")
        try: pg.wait_for_selector("#gIn", timeout=8000)
        except Exception: pass
        check(pg.is_visible("#gIn") and pg.input_value("#gIn") == "50", "Barcode gefunden: Mengen-Schritt mit Portion (50 g)")
        pg.click("[data-n=back]"); pg.wait_for_timeout(100)
        pg.unroute("https://unpkg.com/**")
        print("Kein Springen")
        pg.fill("#fq", ""); pg.wait_for_timeout(100)
        box = lambda: pg.evaluate("(()=>{const r=document.querySelector('.sheetin').getBoundingClientRect(),f=document.getElementById('fq').getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),Math.round(f.top)]})()")
        b0 = box(); pg.type("#fq", "quark", delay=20); pg.wait_for_timeout(150)
        check(box() == b0, "Fenster und Suchfeld bleiben beim Tippen an derselben Stelle")
        pg.click("[data-n=setmeal][data-m=a]"); pg.wait_for_timeout(150)
        check(box() == b0 and "noanim" in pg.get_attribute(".sheet", "class"), "Neu zeichnen ohne Einblend-Animation und ohne Verschieben")
        check(pg.evaluate("document.documentElement.classList.contains('sheet-open')"), "Hintergrund gesperrt, solange das Fenster offen ist")
        pg.click("[data-n=close]"); pg.wait_for_timeout(100)

        print("Sprache")
        pg.click(".nav >> text=Start"); pg.click("[data-h=meal][data-m=m]"); pg.click("[data-say=open]"); pg.wait_for_timeout(150)
        check(pg.is_visible("#sayIn"), "Sprach-Eingabe öffnet sich")
        pg.evaluate("void(SR=class{start(){setTimeout(()=>this.onerror({error:'service-not-allowed'}),10)}stop(){}},render())"); pg.wait_for_timeout(100)
        pg.click("[data-say=mic]"); pg.wait_for_timeout(300)
        check(pg.is_visible(".sayerr") and "Tastatur" in pg.text_content(".sayerr") and not pg.is_visible("[data-say=mic]"), "Gesperrte Spracherkennung (iPhone-App): sichtbarer Hinweis, Tastatur-Diktat statt Knopf")
        pg.evaluate("localStorage.removeItem('sc.srOff')")
        ci = b.new_page(user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148")
        ci.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true});window.webkitSpeechRecognition=function(){}")
        ci.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); ci.goto("http://localhost:8765/"); ci.wait_for_timeout(300)
        check(ci.evaluate("IOS_APP === true && SR === null"), "iPhone-Homescreen-App: keine Browser-Spracherkennung (Absturzgefahr), nur Tastatur-Diktat")
        ci.close()
        pg.fill("#sayIn", "200 g Reis und 2 Eier zum Frühstück"); pg.click("[data-say=go]"); pg.wait_for_timeout(300)
        names = pg.evaluate("sheet.ai.map(x=>x.f.name+':'+x.g).join('|')")
        check("Reis" in names and ":200" in names and "Ei" in names and ":116" in names and pg.evaluate("sheet.meal") == "f", "Ohne Schlüssel: '200 g Reis und 2 Eier zum Frühstück' erkannt (Ei 2 x 58 g, Frühstück)")
        pg.click("[data-ai=add]"); pg.wait_for_timeout(200)
        check(pg.evaluate("S.nut.days[today()].items.filter(i=>i.meal==='f').length") >= 2, "Per Sprache eingetragen")
        print("Foto-Erkennung")
        pg.click(".nav >> text=Mehr"); pg.fill("#aiKey", "sk-ant-test"); pg.click("[data-ais=save]")
        pg.click(".nav >> text=Essen"); pg.click("[data-n=add][data-m=m]")
        img = ROOT / "icons" / "icon-192.png"
        pg.set_input_files(".srch input[type=file]", str(img)); pg.wait_for_timeout(1500)
        check(pg.locator(".airow").count() == 2, "Foto erkannt: 2 Lebensmittel")
        pg.click("[data-ai=add]"); pg.wait_for_timeout(300)
        check("Hähnchenbrust" in pg.text_content("#view"), "Foto-Ergebnis eingetragen")

        print("Sprache mit Claude")
        pg.click(".nav >> text=Start"); pg.click("[data-h=meal][data-m=a]"); pg.click("[data-say=open]"); pg.fill("#sayIn", "Hähnchen mit Reis"); pg.click("[data-say=go]"); pg.wait_for_timeout(800)
        check(pg.locator(".airow").count() == 2 and "Per Sprache" in pg.text_content(".sheetin"), "Mit Schlüssel: Claude versteht den Satz (2 Lebensmittel zum Bestätigen)")
        req = [x for x in api_reqs if "Gesagt" in json.dumps(x)]
        check(bool(req) and req[-1].get("output_config", {}).get("format", {}).get("type") == "json_schema", "Anfrage nutzt strukturierte Ausgabe (JSON-Schema)")
        pg.click("[data-n=back]"); pg.wait_for_timeout(100); pg.click("[data-n=close]"); pg.wait_for_timeout(100)
        print("Wochen- und Paar-Challenge")
        pg.click(".nav >> text=Start"); pg.wait_for_timeout(200)
        check(pg.locator(".wkc").count() == 2 and "Pauline" in pg.text_content(".wkc.cp"), "Wochen-Challenge und Paar-Challenge mit Pauline auf der Startseite")
        check(pg.evaluate("myWeekStats().s") >= 1, "Wochenwerte zählen das Training von heute")
        o0 = pg.evaluate("myWeekStats().o")
        pg.evaluate("void(window.__wk=weekly, weekly=()=>({k:'o',g:3,t:'3 Kurz-Workouts',u:'Workouts',s:'Test'}), render())"); pg.wait_for_timeout(150)
        check(pg.locator(".wopick [data-wo]").count() == 4 and "Mobility" in pg.text_content(".wopick") and "Beckenboden" in pg.text_content(".wopick"), "Wochen-Challenge Kurz-Workouts: Core, Zirkel, Mobility, Beckenboden direkt startbar")
        r = pg.evaluate("""(()=>{const c=CH.find(x=>x.id==='mob10'),ok=WO.mobil10.vars.every(v=>{const t=woGaps('mobil10',v.steps).reduce((a,x)=>a+x[1],0);return t>=540&&t<=660}),miss=WO.mobil10.vars.flatMap(v=>v.steps).filter(x=>!moveFor(x[0])).map(x=>x[0]);return [c&&c.w,ok,miss.join('/')||'ok'].join(',')})()""")
        check(r == "mobil10,true,ok", "Challenge '10 Minuten Mobility' startet ein geführtes 10-Minuten-Workout, jede Übung mit Strichmännchen (" + r + ")")
        wk_k = pg.evaluate("document.querySelector('.wopick [data-wo]:not(.ok)').dataset.wo")
        pg.click(".wopick [data-wo=%s]" % wk_k); pg.wait_for_timeout(200)
        check(pg.is_visible("#wo.on"), "Workout startet mit Timer")
        check(pg.locator("#wo .wofig line").count() >= 8 and pg.locator("#wo .wofig animate").count() > 20, "Strichmännchen zeigt die Übung animiert")
        check(pg.evaluate("Object.values(WO).every(w=>(w.vars?w.vars.flatMap(v=>v.steps):w.steps).every(s=>s[0]==='Pause'||!!moveFor(s[0])))"), "Jede Workout-Übung hat ein Strichmännchen")
        pg.evaluate("woFinish()"); pg.wait_for_timeout(150); pg.click("#wo [data-wo-a=close] >> nth=0"); pg.wait_for_timeout(150)
        check(pg.evaluate("myWeekStats().o") == o0 + 1 and "heute erledigt" in pg.text_content(".wopick [data-wo=%s]" % wk_k), "Fertiges Workout zählt für die Woche und ist als erledigt markiert")
        # Muskelaufbau zu Hause: Bereiche, Stufen, Länge, Alternative, Schwanger-Modus, Mobility-Varianten, links/rechts
        r = pg.evaluate("""(()=>{const P={...S.prof},out=[];const len=(a,lv,l)=>{S.prof.wlv=lv;S.prof.flen=l;const W=foBuild(a);return W.min};
          out.push(FO_ORDER.every(a=>['a','f'].every(lv=>{const m10=len(a,lv,'10'),m20=len(a,lv,'20');return m10>=9&&m10<=12&&m20>=19&&m20<=22})));
          S.prof.wlv='a';S.prof.flen='10';view='home';render();out.push(document.querySelectorAll('.fo .fol [data-fo]').length===5&&!!document.querySelector('.fo .fogo[data-fo]'));
          S.prof.preg='';foStart('bauch');let st=woSteps();const nm=st.map(x=>x[0]);out.push(nm.includes('Rückenlage-Strecken')&&nm.includes('Seitstütz auf Knien links')&&nm.includes('Seitstütz auf Knien rechts'));
          const i=nm.indexOf('Seitstütz auf Knien links');out.push(st[i+1][0]==='Pause'&&st[i+1][2]==='Seite wechseln'&&st[i][1]===st[i+2][1]);
          wo.i=nm.indexOf('Rückenlage-Strecken');woRender();const t0=st.length,lft=wo.left;document.querySelector('#wo [data-wo-a=alt]').click();st=woSteps();
          out.push(st[wo.i][0]==='Vierfüßler-Strecken'&&st.length===t0&&wo.left===lft&&/Alternative statt Rückenlage-Strecken/.test(woEl.textContent)&&!st.some(x=>x[0]==='Rückenlage-Strecken'));
          document.querySelector('#wo [data-wo-a=alt]').click();out.push(woSteps()[wo.i][0]==='Rückenlage-Strecken');woClose();
          S.prof.preg='1';S.prof.wlv='f';foBuild('bauch');foStart('bauch');const pn=woSteps().map(x=>x[0]);
          out.push(!pn.some(x=>/^(Crunches|Beinheben|Unterarmstütz|Rückenlage-Strecken|Mountain Climbers)$/.test(x)||/^Seitstütz (links|rechts)$/.test(x))&&pn.includes('Stütz am Sofa')&&/Schwanger-Modus an/.test(woEl.textContent));woClose();
          woStart('zirkel');out.push(!woSteps().some(x=>/^(Hampelmänner|Burpees|Liegestütze|Glute Bridges)$/.test(x[0])));woClose();S.prof.preg='';
          const d=today(),n0=S.sessions.length,w0=!!(ND(d).fo||[]).includes('po');S.prof.wlv='a';S.prof.flen='20';foStart('po');woFinish();const s=S.sessions[S.sessions.length-1];
          out.push(S.sessions.length===n0+1&&s.day==='legs'&&s.ex[0].home===true&&ND(d).fo.includes('po')&&/Krafteinheit/.test(woEl.textContent));woClose();
          S.sessions=S.sessions.filter(x=>x!==s);S.prof.flen='10';const n1=S.sessions.length;foStart('nacken');woFinish();out.push(S.sessions.length===n1&&ND(d).ch.includes('wo_fo'));woClose();
          render();out.push(!!document.querySelector('.fo [data-fo=po].ok'));
          S.prof.mv_mobil='';const a=WO.mobil.vars.map(v=>v.steps.map(x=>x[0]).join()),b=WO.mobil10.vars.map(v=>v.steps.map(x=>x[0]).join());
          out.push(new Set(a).size===3&&new Set(b).size===3&&a.every(x=>!b.includes(x))&&woVarIdx('mobil')!==woVarIdx('mobil10'));
          const all=[...a,...b].join();out.push(['Oberkörper aufdrehen','Po-Dehnung im Sitzen','Schmetterling','Innenschenkel-Wippen'].every(n=>all.includes(n))&&!/Brustdehnung,|Weltbeste Dehnung,/.test(all+','));
          S.prof.mv_mobil='1';woStart('mobil');out.push(wo.v===1&&woEl.textContent.includes('Rücken & Schultern'));woClose();
          homeBuild('legs');const hs=woSteps.call(null,(wo={k:'home_legs',i:0,sw:{}})),hn=hs.map(x=>x[0]);wo=null;out.push(hn.includes('Seitliches Beinheben links')&&hn.includes('Seitliches Beinheben rechts')&&!hn.includes('Seitliches Beinheben'));
          S.prof.knee='1';S.prof.wlv='f';foBuild('beine');foStart('beine');const kn=woSteps().map(x=>x[0]);woClose();out.push(!kn.some(x=>/^(Kniebeugen mit Rucksack|Wandsitzen|Breite Kniebeugen mit Rucksack)$/.test(x)));S.prof.knee='';
          S.prof.wlv='a';foBuild('arme');out.push(FO_ORDER.length===6&&WO.fo_arme.steps.some(x=>x[0]==='Wand-Liegestütze'));
          S.prof.flen='10';S.prof.fov={};foStart('po');woFinish();foRepOpen=true;woRender();const inp=woEl.querySelector('[data-frep="Po-Heben am Boden"]');if(inp)inp.value='14';foSaveReps();S.prof.fov={};foStart('po');wo.i=woSteps().findIndex(x=>x[0]==='Po-Heben am Boden');woRender();out.push(!!inp&&foReps('Po-Heben am Boden').last===14&&/Letztes Mal 14/.test(woEl.textContent));woClose();
          S.prof={...P};return out.join(',')})()""")
        check(r == ",".join(["true"]*18), "Muskelaufbau zu Hause: 5 Bereiche, 10/20 min, Alternative (gleiche Zeit, zurück), Schwanger-Modus, 20 min = Krafteinheit, Mobility-Varianten, links/rechts getrennt, knieschonend, Arme & Brust, Wiederholungen (" + r + ")")
        pg.evaluate("void(weekly=()=>({k:'s',g:999,t:'x',u:'',s:''}), couple=()=>({k:'s',g:999,m:'sum',t:'x',u:''}), weekDaysIso().forEach(d=>{const x=S.nut.days[d];if(x){delete x.wkc;delete x.cpc}}), render())"); pg.wait_for_timeout(150)
        pt0 = int(pg.text_content(".pts b"))
        pg.evaluate("weekly=()=>({k:'s',g:1,t:'1 Training',u:'Einheiten',s:'Test'});partners=[{name:'Pauline',d:today(),w:{s:9}}];couple=()=>({k:'s',g:5,m:'sum',t:'Zusammen 5 Trainings',u:'Einheiten'});render()"); pg.wait_for_timeout(200)
        check("Wochen-Challenge +50" in pg.text_content(".chips") and "Paar-Challenge +75" in pg.text_content(".chips") and int(pg.text_content(".pts b")) == pt0 + 125, "Geschafft: +50 und +75, einmal pro Woche")
        pg.evaluate("render()"); pg.wait_for_timeout(100)
        check(int(pg.text_content(".pts b")) == pt0 + 125, "Kein doppeltes Buchen beim Neuzeichnen")
        pg.evaluate("publish()"); pg.wait_for_timeout(800)
        check('\\"w\\":{' in open("/tmp/calls.log").read(), "Wochenwerte gehen an Home Assistant (für den Partner)")
        calls = open("/tmp/calls.log").read()
        check('\\"wz\\":' in calls and '\\"sz\\":' in calls, "Wasser und Schritte von heute gehen an Home Assistant (Zwischenstand 22 Uhr)")
        check(pg.evaluate("(()=>{const base={d:'2026-11-22',k:9999,kz:9999,p:999,pz:999,tr:'Push',c:999,pt:999,wp:99999,w:{s:99,c:99999,p:9,h:9,st:999999,a:9,o:99,ca:9},tp:999999};return JSON.stringify(base).length<=255})()"), "Grunddaten passen immer in 255 Zeichen")
        print("Heim-Training")
        r = pg.evaluate("""(()=>{const loc=S.prof.loc,n0=S.sessions.length,p0=dayScore(today()).pt;S.prof.loc='home';view='train';day='pull';render();
          const card=!!document.querySelector('.hwo [data-home=pull]')&&!document.querySelector('.gymgo');homeStart('pull');const st=woSteps(),mins=WO.home_pull.min,lbl=homeLabel('home_pull',st.find(x=>x[0]==='Rudern mit Wasserflaschen'));
          const okMoves=st.every(x=>x[0]==='Pause'||x[0]==='Gleich geht’s los'||moveFor(x[0]));woFinish();woClose();const s=S.sessions[S.sessions.length-1];
          const res=[card,mins>=20&&mins<=30,lbl,okMoves,s.day==='pull'&&s.ex[0].home===true,!trained().some(x=>x.id==='home_pull')].join('|');
          S.sessions=S.sessions.filter(x=>x!==s);S.prof.loc=loc;persist();render();return res})()""")
        check(r == "true|true|Runde 1 von 3 · Übung 2 von 6|true|true|true", "Zu Hause: Pull mit Timer (20–30 min, Runden), Strichmännchen für jede Übung, zählt als Krafteinheit (" + r + ")")
        r = pg.evaluate("""(()=>{const P={...S.prof},n0=S.sessions.length;S.prof.loc='home';const m=k=>{S.prof.hlen=k;return homeBuild('push').min};const len=[m('k'),m('n'),m('l')];S.prof.hlen='n';
          S.prof.heq={};const c=homeCirc('push').map(x=>x[0]);S.prof.heq={band:1,pole:1};const c2=homeCirc('push').map(x=>x[0]);S.prof.heq={};
          homeStart('legs');woFinish();const sum=/Punkte/.test(woEl.textContent)&&/Diese Woche/.test(woEl.textContent);homeRepOpen=true;woRender();const html=sum&&woEl.innerHTML.includes('data-hrep');document.querySelectorAll('[data-hrep]').forEach(i=>i.value='9');homeSaveReps();
          const last=homeReps('Po-Heben am Boden').last;homeStart('legs');const st=woSteps(),i=st.findIndex(x=>x[0]==='Po-Heben am Boden');wo.i=i;woRender();const t=woEl.textContent;woClose();
          S.sessions=S.sessions.slice(0,n0);S.prof=P;persist();render();
          return [len[0]<=12,len[1]>=20&&len[1]<=26,len[2]>=28,!c.some(x=>/Band|Stange/.test(x))&&c.includes('Arme heben in Bauchlage')&&c2.includes('Rudern an der Stange')&&c2.includes('Band zum Gesicht ziehen'),html,last===9,/Letztes Mal 9 Wiederholungen/.test(t)&&/Leichter:/.test(t)].join('|')})()""")
        check(r == "true|true|true|true|true|true|true", "Zu Hause: kurz/normal/lang, Ersatz ohne Band und Stange, Wiederholungen eintragen → 'Letztes Mal' + 'Leichter' im Training (" + r + ")")
        print("Rezept nach dem Training")
        pg.evaluate("""(()=>{window._rs=S.sessions.length;window._ri=ND(today()).items.length;if(!trainedToday())S.sessions.push({id:'s_rec',date:Date.now(),day:'legs',ex:[{id:'bank',name:'Bank',sets:[{kg:60,reps:8}]}]});REC=null;view='home';render()})()""")
        try: pg.wait_for_selector(".rcard h3", timeout=8000); ok = True
        except Exception: ok = False
        check(ok and pg.is_visible(".rdone") and not pg.is_visible(".tile.big") and "Hähnchen-Reis-Bowl" in pg.text_content(".rcard"), "Nach dem Training: 'erledigt' statt 'Als Nächstes' + eiweißreiches Chefkoch-Rezept (Torte aussortiert)")
        r = pg.evaluate("""(async()=>{const o=recCall,oR=REC;const S1={results:[{recipe:{id:'k1',title:'Skyr-Kuchen',preparationTime:20,rating:{rating:4.9,numVotes:50}}},{recipe:{id:'l1',title:'Lachs aus dem Backofen',previewImageUrlTemplate:'x/<format>.jpg',preparationTime:15,rating:{rating:4.7,numVotes:500}}},{recipe:{id:'n1',title:'Nudelauflauf',preparationTime:20,rating:{rating:4.5,numVotes:300}}}]};
          const D={l1:{id:'l1',title:'Lachs aus dem Backofen',servings:2,preparationTime:15,totalTime:35,nutrition:{kCalories:420,proteinContent:34},ingredientGroups:[{ingredients:[{name:'Lachs',amount:300,unit:'g'}]}],instructions:'Backen.'},
                   n1:{id:'n1',title:'Nudelauflauf',servings:2,preparationTime:20,totalTime:50,nutrition:{kCalories:700,proteinContent:14},ingredientGroups:[],instructions:'x'}};
          recCall=async(sv,d)=>sv==='sport_cockpit_rezepte'?S1:D[d.id];REC=null;await recLoad(true);const t=(REC.list||[]).map(x=>x.t).join('|')+((REC.list[0]||{}).img==='x/crop-480x320.jpg'?'':'NOIMG');
          recCall=async(sv,d)=>sv==='sport_cockpit_rezepte'?{results:[S1.results[2]]}:D[d.id];await recLoad(true);const t2=(REC.list||[]).map(x=>x.t).join('|');
          recCall=o;REC=oR;return t+'#'+t2})()""")
        check(r.startswith("Lachs aus dem Backofen") and "NOIMG" not in r and "Kuchen" not in r and r.endswith("#Nudelauflauf"), "Rezeptsuche: Backofen-Zeit zählt nicht als Arbeitszeit, Kuchen raus, ohne strenge Treffer trotzdem ein Vorschlag, Bild aus der Suche, wenn das Rezept keins hat (" + r + ")")
        r = pg.evaluate("""(()=>{const ins='Hähnchen ca. 2 Minuten anbraten.\\n\\nServieren.\\n\\nPro Portion:\\nkJ/kcal: 1755/421\\nEW: 32,4 g\\nF: 16,7 g\\nKH: 33,4 g\\nBE: 3';
          const a=recCompact({id:1,title:'X',servings:4,nutrition:{kCalories:345,proteinContent:37.5,status:'partial'},instructions:ins,ingredientGroups:[]}),
                b=recCompact({id:2,title:'Y',servings:4,nutrition:{kCalories:345,proteinContent:37.5,status:'partial'},instructions:'Kochen.',ingredientGroups:[]});
          return [a.kcal,a.p,a.f,a.c,a.steps.length,b.kcal].join(',')})()""")
        check(r == "421,32,17,33,2,0", "Chefkoch: unvollständige Nährwerte → Werte aus 'Pro Portion' im Text, sonst Rezept aussortiert (" + r + ")")
        pg.click(".rcard [data-rec=open]"); pg.wait_for_timeout(150)
        check(pg.locator(".recv.on .rsteps li").count() == 3 and pg.locator(".recv.on .ring li").count() == 3 and "chefkoch.de" in pg.get_attribute(".recv .rsrc a", "href"), "Zubereitung: Zutaten, Schritte und Link zum Original")
        pg.click(".recv [data-rec=add]"); pg.wait_for_timeout(200)
        check(pg.evaluate("ND(today()).items.some(i=>i.rid==='900'&&i.p===48)") and not pg.is_visible(".recv.on"), "1 Portion eingetragen (48 g Eiweiß)")
        pg.evaluate("""(()=>{ND(today()).items=ND(today()).items.filter(i=>!i.rid);recJust=null;render()})()""")
        pg.click(".rcard [data-rec=quick]"); pg.wait_for_timeout(200)
        q1 = pg.evaluate("ND(today()).items.filter(i=>i.rid==='900').length")
        okc = pg.is_visible(".rcard.rok") and "Jetzt noch frei" in pg.text_content(".rcard.rok")
        pg.click(".rcard [data-rec=undo]"); pg.wait_for_timeout(200)
        check(q1 == 1 and okc and pg.evaluate("ND(today()).items.filter(i=>i.rid).length") == 0 and pg.is_visible(".rcard [data-rec=quick]"), "Karte: '1 Teller eintragen' direkt, Bestätigung mit Restwerten, Rückgängig")
        pg.click(".rcard [data-rec=open]"); pg.wait_for_timeout(150)
        pg.click(".recv [data-rec=serv][data-v='2']"); pg.wait_for_timeout(100)
        check("Zutaten für 2 Personen" in pg.text_content(".recv") and "Teller =" in pg.text_content(".recv .rfoot") and (pg.locator("#recPa").count() == 0 or not pg.is_checked("#recPa")), "Zubereitung: 'Ich koche für' rechnet Zutaten um, Partner wird nicht automatisch angehakt")
        tim = pg.evaluate("[...document.querySelectorAll('.recv .rtim')].map(b=>b.dataset.m).join(',')")
        pg.click(".recv .rtim[data-m='12']"); pg.wait_for_timeout(1100)
        check(tim == "12,8" and "läuft: 11:5" in pg.text_content(".recv .rtim[data-m='12']"), "Zubereitung: Zeiten aus dem Text als Timer (" + tim + ")")
        pg.click(".recv [data-rec=close]")
        pg.evaluate("""(()=>{S.sessions=S.sessions.filter(s=>s.id!=='s_rec');ND(today()).items=ND(today()).items.filter(i=>!i.rid);recJust=null;persist();render()})()""")
        print("Rezepte jederzeit + Trend der Woche")
        pg.evaluate("view='home';render()"); pg.wait_for_timeout(150)
        tn = pg.evaluate("recTrend().n")
        check(pg.is_visible(".rhubc") and tn in pg.text_content(".rhubc") and pg.locator(".rhubc").count() == 1, "Startseite: eine Zeile 'Rezepte' ganz unten mit Trend der Woche (" + tn + ")")
        pg.evaluate("RT=null;localStorage.removeItem('sc.rect')"); pg.click(".rhubc"); pg.wait_for_timeout(200)
        try: pg.wait_for_selector("#rhub .rtr + .rhit", timeout=8000); ok = True
        except Exception: ok = False
        t = pg.text_content("#rhub") if ok else ""
        check(ok and "Für dein" in t and "Trend der Woche" in t and "g Eiweiß" in pg.text_content("#rhub .rtr + .rhit") and ("Passt heute" in t or "halber Teller" in t) and ("für Kinder" in t or "scharf" in t), "Rezepte-Seite: Vorschlag für die Mahlzeit, Trend mit Eiweiß/kcal und ob es heute passt")
        pg.fill("#rhQ", "Lachs"); pg.press("#rhQ", "Enter")
        try: pg.wait_for_function("document.querySelectorAll('#rhub .rhf ~ .rhit').length>=2", timeout=8000); n = pg.locator("#rhub .rhf ~ .rhit").count()
        except Exception: n = 0
        pg.click("#rhub [data-rh=flt][data-v=v]"); pg.wait_for_timeout(100)
        nv = pg.locator("#rhub .rhf ~ .rhit").count(); nf = "Filter lockern" in pg.text_content("#rhub")
        pg.click("#rhub [data-rh=flt][data-v=v]"); pg.wait_for_timeout(100)
        check(n == 2 and nv == 0 and nf and "calls" and "Sahnetorte" not in pg.text_content("#rhub"), "Rezept suchen: Treffer mit Nährwerten, Torte raus, Filter 'ohne Fleisch' (" + str(n) + "," + str(nv) + ")")
        r = pg.evaluate("""(()=>{const c=x=>recCompact({id:1,title:x.t,servings:2,nutrition:{kCalories:400,proteinContent:20},ingredientGroups:[{ingredients:x.i.map(([name,usageInfo])=>({name,usageInfo,amount:1,unit:''}))}],instructions:'x'});
          const a=c({t:'Rote Linsen-Curry',i:[['Linsen',''],['Zwiebel','gehackt'],['Gemüsebrühe','']]}),b=c({t:'Curry',i:[['Hähnchenbrustfilet',''],['Reis','']]}),d=c({t:'Pasta',i:[['Rinderhackfleisch','']]});
          const w=[...document.querySelectorAll('#rhub .rhit img')].every(i=>i.getBoundingClientRect().width<=100);return [recMeat(a),recMeat(b),recMeat(d),w].join(',')})()""")
        check(r == "false,true,true,true", "Rezepte: 'gehackt' ist kein Fleisch, Hähnchen/Rinderhack schon; Bilder sitzen neben dem Text (" + r + ")")
        pg.click("#rhub .rhf ~ .rhit [data-rh=open] >> nth=0"); pg.wait_for_timeout(150)
        okv = pg.is_visible(".recv.on:not(.rhub) .rsteps")
        pg.click("#recv [data-rec=close]"); pg.wait_for_timeout(100)
        i0 = pg.evaluate("ND(today()).items.length")
        pg.click("#rhub .rtr + .rhit [data-rh=quick]"); pg.wait_for_timeout(200)
        added = pg.evaluate("ND(today()).items.length") == i0 + 1
        pg.click("#rhub [data-rh=close]"); pg.wait_for_timeout(100)
        check(okv and added and not pg.is_visible("#rhub.on"), "Rezepte-Seite: Kochmodus öffnet darüber, '1 Teller eintragen', schließen")
        r = pg.evaluate("(()=>{const n=recCall.calls;RT.r.img='icons/icon-192.png';view='home';render();const i=document.querySelector('.rhubc img');return !!i&&i.getBoundingClientRect().width<=70&&RT.v===2})()")
        check(r, "Startseite: Rezepte-Zeile zeigt das Foto des Trend-Rezepts (klein, links)")
        pg.evaluate("(()=>{ND(today()).items=ND(today()).items.filter(i=>!i.rid);recJust=null;persist();render()})()")
        print("Beckenboden + Pole-Kraft")
        r = pg.evaluate("""(()=>{const P={...S.prof},out=[],d=today();S.prof.preg='';S.prof.wlv='a';const ma=WO.becken.min;S.prof.wlv='f';const mf=WO.becken.min;
          out.push(ma>=3&&ma<=5&&mf>=5&&mf<=7&&WO.becken.steps.every(s=>s[0]==='Pause'||!!moveFor(s[0]))&&WO.becken.steps.some(s=>s[0]==='Beckenboden in Seitenlage'&&s[1]===10));
          view='home';render();const L=[...document.querySelectorAll('.wopick [data-wo]')].map(b=>b.dataset.wo);out.push(L.length===4&&L[3]==='becken');
          S.prof.preg='1';render();out.push(document.querySelector('.wopick [data-wo]').dataset.wo==='becken');
          ND(d).ch=(ND(d).ch||[]).filter(x=>x!=='wo_becken');woStart('becken','wo_becken');out.push(/Hebamme/.test(woEl.textContent)&&!woSteps().some(s=>/Rückenlage/.test(s[0])));
          wo.i=2;woRender();out.push(/Sitzen · Anspannen 1 von 5/.test(woEl.textContent));wo.i=3;woRender();out.push(/Loslassen/.test(woEl.querySelector('.won').textContent));
          cheerEl.classList.remove('on');cheerBig=false;woFinish();out.push(ND(d).ch.includes('wo_becken')&&!cheerBig);woClose();
          S.prof.heq={};S.prof.preg='';render();out.push(!document.querySelector('.fopole')&&!!document.querySelector('[data-fo-set=pole]'));
          document.querySelector('[data-fo-set=pole]').click();out.push(!!document.querySelector('.fopole[data-fo=pole]')&&S.prof.heq.pole===1&&document.querySelectorAll('.fo .fol [data-fo]').length===5);
          out.push(['a','f'].every(lv=>['10','20'].every(l=>{S.prof.wlv=lv;S.prof.flen=l;const m=foBuild('pole').min;return l==='10'?m>=9&&m<=12:m>=19&&m<=22}))&&WO.fo_pole.steps.every(s=>s[0]==='Pause'||!!moveFor(s[0])));
          S.prof.wlv='f';S.prof.flen='20';S.prof.preg='1';foStart('pole');const pn=woSteps().map(x=>x[0]);out.push(!pn.some(x=>/einbeinig/.test(x))&&/Füße bleiben immer am Boden/.test(woEl.textContent)&&/Pole-Stange/.test(woEl.textContent));woClose();
          S.prof={...P};persist();render();return out.join(',')})()""")
        check(r == ",".join(["true"]*11), "Beckenboden (4–6 min, Tipp im Schwanger-Modus, ruhiger Abschluss, zählt als Kurz-Workout) und Pole-Kraft (nur mit Pole-Stange, 10/20 min, sicher im Schwanger-Modus) (" + r + ")")
        vp = pg.viewport_size; pg.set_viewport_size({"width": 390, "height": 664})
        r = pg.evaluate("""(()=>{const P={...S.prof};S.prof.heq={pole:1};S.prof.wlv='f';S.prof.flen='20';foStart('pole');let mn=999,top=true;const st=woSteps();
          for(let i=1;i<st.length;i++){if(st[i][0]==='Pause')continue;wo.i=i;woRender();const f=woEl.querySelector('.wofig'),B=woEl.querySelector('.wobody').getBoundingClientRect(),t=woEl.querySelector('.won').getBoundingClientRect();
            mn=Math.min(mn,f?f.getBoundingClientRect().height:0);if(t.top<B.top-1)top=false}woClose();S.prof=P;return Math.round(mn)+','+top})()""")
        pg.set_viewport_size(vp)
        check(int(r.split(",")[0]) >= 90 and r.endswith("true"), "Kleines iPhone (390×664): jede Pole-Übung zeigt ihr Strichmännchen, Titel nicht abgeschnitten (" + r + ")")
        print("Workout-Ablauf (Pausen-Vorschau, Orga-Zeit, Töne, Abwechslung, Teilen, Schwangerschaftswoche)")
        r = pg.evaluate("""(()=>{const P={...S.prof},out=[];S.prof.preg='';S.prof.pdue='';S.prof.flen='10';S.prof.wlv='a';S.prof.fov={};S.prof.heq={};
          foStart('po');let st=woSteps();
          // 1 Orga-Zeit: zwischen zwei verschiedenen Übungen steht immer eine Pause
          out.push(st.slice(1).every((x,i,a)=>!a[i+1]||x[0]==='Pause'||a[i+1][0]==='Pause'));
          // 2 Pause zeigt die nächste Übung mit Anleitung und Figur
          const pi=st.findIndex(x=>x[2]==='Kurz durchatmen');wo.i=pi;woRender();out.push(woEl.querySelector('.won').textContent===woSide(st[pi+1][0])&&woEl.querySelector('.wosub').textContent===st[pi+1][2]&&!!woEl.querySelector('.wofig')&&/Als Nächstes/.test(woEl.querySelector('.woside').textContent));
          // 3 Anhalten ist der Hauptknopf, Überspringen unauffällig
          wo.i=pi+1;woRender();out.push(woEl.querySelector('.gfoot .primary').dataset.woA==='pause'&&!woEl.querySelector('[data-wo-a=skip]').classList.contains('primary'));
          // 4 Po Anfänger: keine Kniebeugen mehr
          out.push(!st.some(x=>/Kniebeug/.test(x[0])));
          // 5 Töne: Start-Signal und Ticken laufen ohne Fehler, Schalter speichert
          woGo();woRest();woClick(1);out.push(woSnd());localStorage.setItem('sc.wotone','0');out.push(!woSnd());localStorage.removeItem('sc.wotone');
          // 6 Fertig: Teilen + neues Training, danach andere Übungen
          const first=st.filter(x=>x[0]!=='Pause').map(x=>x[0]).join();cheerEl.classList.remove('on');woFinish();
          out.push(!!woEl.querySelector('[data-wo-a=share]')&&!!woEl.querySelector('.womore [data-fo=po]')&&woEl.querySelectorAll('.womore [data-fo]').length===2);woClose();
          foStart('po');out.push(woSteps().filter(x=>x[0]!=='Pause').map(x=>x[0]).join()!==first);woClose();
          // 7 Hilfsmittel: Vorbereitung wartet und nennt sie groß
          S.prof.wlv='f';S.prof.fov={};foStart('po');out.push(wo.paused&&/Rucksack/.test(woEl.querySelector('.wobring').textContent)&&woEl.querySelectorAll('.gfoot button').length===1);woClose();
          // 8 Schwanger Bauch: eigene Bauch-Übungen
          S.prof.preg='1';S.prof.wlv='f';foBuild('bauch');const bn=WO.fo_bauch.steps.map(x=>x[0]);out.push(bn.includes('Stütz am Sofa')&&!bn.some(x=>/Crunch|Beinheben$/.test(x)));
          // 9 SSW: späte Woche = längere Pausen, Übungen nicht länger
          const pz=w=>{const d=new Date(today()+'T12:00');d.setDate(d.getDate()+280-w*7);S.prof.pdue=d.toISOString().slice(0,10);foStart('bauch');const s=woSteps(),g=s.find(x=>x[2]==='In Ruhe umlagern'||x[2]==='In Position gehen'),p=s.find(x=>x[2]==='Kurz durchatmen');const o=[pregWeek(),g[1],p[1],Math.max(...s.filter(x=>x[0]!=='Pause').map(x=>x[1]))];woClose();return o};
          const e=pz(10),l=pz(32);out.push(e[0]===10&&l[0]===32&&l[1]>e[1]&&l[2]>e[2]&&l[3]<=50);
          // 10 SSW-Eingabe auf der Fokus-Karte rechnet den Termin
          S.prof.pdue='';render();const i=document.querySelector('[data-preg=w]');if(i){i.value='24';i.dispatchEvent(new Event('change',{bubbles:true}))}out.push(pregWeek()===24&&/Schwangerschaftswoche 24\+0/.test(document.body.textContent));
          S.prof={...P};persist();render();return out.join(',')})()""")
        check(r == ",".join(["true"]*12), "Workout: Orga-Zeit, Pause zeigt nächste Übung, Anhalten als Hauptknopf, Po ohne Kniebeugen, Töne, Teilen + neues Training, Abwechslung, Hilfsmittel vorab, Schwanger-Bauch, SSW-Pausen (" + r + ")")
        print("Rückblick & Coach")
        pg.click(".nav >> text=Mehr"); pg.click("text=Rückblick"); pg.wait_for_timeout(200)
        check(pg.is_visible(".rvgrid"), "Rückblick zeigt Kennzahlen")
        pg.click(".nav >> text=Training"); pg.click(".tsw [data-v=rec]"); pg.wait_for_timeout(200)
        check(pg.is_visible(".mm"), "Kraft-Tab mit Muskel-Karte")
        check(pg.is_visible(".mm .mleg") and not pg.is_visible(".dayrow"), "Muskel-Karte mit Legende, ohne Trainingstag-Kopf")

        print("Zweites Gerät")
        c2 = b.new_page(viewport={"width": 400, "height": 860}); c2.on("pageerror", lambda e: errs.append(str(e)))
        c2.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); c2.goto("http://localhost:8765/"); c2.wait_for_timeout(300)
        c2.evaluate("localStorage.setItem('sc.ha',JSON.stringify({url:'http://localhost:8123',token:'tok'}))"); c2.reload(); c2.wait_for_timeout(3000)
        check(c2.is_visible(".hero2"), "Profil kommt per Sync mit (kein Onboarding)")
        check(c2.evaluate("DAYS[lastDay()].nx") == "pull" and (c2.is_visible(".rdone") if c2.evaluate("trainedToday()") else "PULL" in c2.text_content(".tile.big").upper()), "Nächster Tag ist Pull (heute schon trainiert: Karte 'erledigt')")
        c2.evaluate("localStorage.removeItem('sc.partners')"); c2.reload(); c2.wait_for_timeout(3000)
        check(c2.is_visible(".board .bp.pa"), "Neustart ohne neue Daten: Partnerin erscheint trotzdem auf der Tafel")
        c2.evaluate("void(delete S.nut.days[today()].h, render(), syncNow())"); c2.wait_for_timeout(2500)
        check("11.234" in c2.text_content(".dgoals"), "Apple-Health-Schritte kommen an, während die App offen ist, und erscheinen sofort")
        n_remote = c2.evaluate("(S.nut.days[today()]||{items:[]}).items.length")
        c2.evaluate("void(delete S.nut.days[today()], persist())"); c2.evaluate("syncNow()"); c2.wait_for_timeout(2500)
        check(n_remote > 0 and c2.evaluate("S.nut.days[today()].items.length") == n_remote, "Gerät mit leerem Tag + neue Health-Werte: Essen der anderen Geräte bleibt erhalten (kein Überschreiben)")

        print("Verbindung übertragen")
        pg.evaluate("void(window._clip='', navigator.clipboard.writeText=t=>{window._clip=t;return Promise.resolve()})")
        pg.click(".nav >> text=Mehr"); pg.click("[data-s=hacopy]"); code = pg.evaluate("window._clip")
        check(code.startswith("duo-ha:") and "tok" not in code, "Verbindungscode wird kopiert (Token nicht im Klartext)")
        check("Kopiert" in pg.text_content(".hxfer") and pg.input_value("#hxCode") == code, "Nach dem Tippen: Bestätigung und Code direkt sichtbar")
        pg.click(".nav >> text=Start")
        cx = b.new_page(viewport={"width": 400, "height": 860}); cx.on("pageerror", lambda e: errs.append(str(e)))
        cx.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); cx.goto("http://localhost:8765/"); cx.wait_for_timeout(300)
        check(cx.is_visible(".obxfer"), "Erster Start bietet 'Verbindungscode einfügen' an")
        cx.fill("#obCode", "quatsch"); cx.evaluate("void(navigator.clipboard.readText=()=>Promise.reject(new Error('x')))"); cx.click("[data-s=hapaste]")
        check("Kein Verbindungscode" in cx.text_content("#obmsg"), "Falscher Code: verständlicher Hinweis")
        cx.fill("#obCode", code); cx.click("[data-s=hapaste]"); cx.wait_for_timeout(3000)
        check(cx.is_visible(".hero2") and cx.evaluate("S.prof.name") == "Michell", "Mit Code verbunden: Profil und Daten sind zurück, kein Onboarding")
        check(cx.is_visible(".board .bp.pa") and "Pauline" in cx.text_content(".board"), "Nach Neuinstallation: Partnerin steht sofort auf der Anzeigetafel")
        check(cx.text_content(".brand").startswith("DUO"), "Kopfzeile heißt DUO")
        cx.close()

        print("Fremdes Konto")
        c3 = b.new_page(viewport={"width": 400, "height": 860}); c3.on("pageerror", lambda e: errs.append(str(e)))
        c3.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); c3.goto("http://localhost:8765/"); c3.evaluate("localStorage.clear()"); c3.reload(); c3.wait_for_timeout(300)
        for k, v in [("name", "Pauline"), ("year", "1992"), ("height", "168"), ("weight", "62")]: c3.fill("#p_" + k, v)
        c3.click("[data-ob=go]"); c3.wait_for_timeout(300)
        c3.click(".nav >> text=Mehr"); c3.fill("#haUrl", "http://localhost:8123"); c3.fill("#haTok", "tok"); c3.click("[data-s=ha]"); c3.wait_for_timeout(2500)
        meta = json.load(open("/tmp/store.json")).get("sc_meta", {})
        check("Konto gehört zu „Michell“" in c3.text_content("#sync") and meta.get("prof", {}).get("name") == "Michell" and c3.evaluate("S.prof.name") == "Pauline", "Konto einer anderen Person: nichts gemischt, nichts hochgeladen")
        check(c3.is_visible(".haconf"), "Hinweis mit Überschreiben-Option erscheint")
        c3.click("[data-s=haforce]"); c3.click("[data-s=haforce]"); c3.wait_for_timeout(2500)
        meta = json.load(open("/tmp/store.json")).get("sc_meta", {})
        check(meta.get("prof", {}).get("name") == "Pauline" and "Synchronisiert" in c3.text_content("#sync"), "Nach Bestätigung: Konto mit diesem Gerät überschrieben")

        print("Pauline übernimmt")
        c4 = b.new_page(viewport={"width": 400, "height": 860}); c4.on("pageerror", lambda e: errs.append(str(e)))
        c4.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); c4.goto("http://localhost:8765/"); c4.evaluate("localStorage.clear()"); c4.reload(); c4.wait_for_timeout(300)
        for k, v in [("name", "Pauline"), ("year", "1992"), ("height", "168"), ("weight", "62")]: c4.fill("#p_" + k, v)
        c4.click("[data-ob=go]"); c4.wait_for_timeout(300)
        c4.click(".nav >> text=Mehr"); c4.fill("#haUrl", "http://localhost:8123"); c4.fill("#haTok", "tok2"); c4.click("[data-s=ha]"); c4.wait_for_timeout(2500)
        c4.click("[data-ps=sex][data-v=w]"); c4.wait_for_timeout(200)
        cols = c4.evaluate("[getComputedStyle(document.documentElement).getPropertyValue('--me').trim(), getComputedStyle(document.documentElement).getPropertyValue('--pa').trim()]")
        mcol = pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--me').trim()")
        check(cols == ["#c4917f", "#6f8f7e"] and mcol == "#6f8f7e", "Feste Farben: Pauline überall Rosé, Michell überall Salbei")
        c4.click(".nav >> text=Start"); c4.wait_for_timeout(300)
        check(c4.is_visible(".rwin") and "Kino mit Popcorn" in c4.text_content(".rwin"), "Pauline sieht den Vorschlag auf der Startseite")
        check(c4.is_visible("#rwBadge"), "Punkt am Belohnungen-Tab: es wartet ein Vorschlag")
        c4.click(".rwin [data-rw=approve]"); c4.wait_for_timeout(1500)
        rw = [json.loads(t["description"]) for t in json.load(open("/tmp/todo.json")) if json.loads(t["description"] or "{}").get("kind") == "reward"]
        check(len(rw) == 1 and rw[0]["st"] == "active", "Pauline stimmt zu: Belohnung ist aktiv")
        pg.evaluate("myTotal=()=>5000;shareFetch().then(()=>{view='rew';render()})"); pg.wait_for_timeout(1500)
        check(pg.is_visible("[data-rw=redeem]"), "Michell kann einlösen (genug Punkte)")
        check(pg.is_visible(".rwtier") and "Kleine Freuden" in pg.text_content(".rwlist") and pg.is_visible(".rwtile .rwic svg"), "Belohnungen als Kacheln mit Symbol, nach Punkte-Kategorie gruppiert")
        pg.click("[data-rw=redeem]"); pg.wait_for_timeout(1500)
        c4.evaluate("shareFetch()"); c4.wait_for_timeout(1500)
        check(c4.is_visible(".rwin") and "möchte einlösen" in c4.text_content(".rwin"), "Pauline wird um Zustimmung zum Einlösen gebeten")
        c4.click(".rwin [data-rw=confirm]"); c4.wait_for_timeout(1500)
        pg.evaluate("shareFetch()"); pg.wait_for_timeout(1500)
        check(pg.evaluate("rwBalance().spent") == 100 and pg.evaluate("REW.some(r=>r.n===1&&r.st==='active')"), "Gemeinsam eingelöst: 100 Punkte abgebucht, in der Liste 'Eingelöst'")
        pg.evaluate("render()"); pg.wait_for_timeout(200)
        check("schon 1× eingelöst" in pg.text_content("#view") and pg.locator("[data-rw=redeem]").count() >= 1 and pg.evaluate("(()=>{const r=REW.find(x=>x.n===1);const o=rwBalance().spent;r.n=2;r.hist=[today(),today()];const t=rwBalance().spent;r.n=1;r.hist=[today()];return t-o})()") == 100, "Belohnung bleibt nach dem Einlösen stehen und kann wieder eingelöst werden (jedes Mal Punkte)")
        check(c4.is_visible(".board .ava.pa img") and "Michell" in c4.text_content(".board"), "Pauline sieht Michell mit Profilbild auf ihrer Tafel")
        check(c4.is_visible(".shin") and "Michell hat Abend" in c4.text_content(".shin") and "150 g" in c4.text_content(".shin"), "Pauline sieht: Michell hat Abend für dich eingetragen")
        c4.click(".shin [data-sh=pct][data-v='75']"); c4.wait_for_timeout(100)
        check("113 g" in c4.text_content(".shin"), "Portion anpassbar (75 % = 113 g)")
        c4.click(".shin [data-sh=ok]"); c4.wait_for_timeout(1000)
        check(c4.evaluate("S.nut.days[today()].items.some(i=>i.g===113&&i.meal==='a')") and not c4.is_visible(".shin") and food_todo() == [], "Übernommen: steht in Paulines Abendessen, Liste ist wieder leer")
        c4.evaluate("haCall([{type:'call_service',domain:'todo',service:'add_item',target:{entity_id:SHARE_E},service_data:{item:'Siri',description:JSON.stringify({v:1,kind:'say',to:'pauline',text:'200 g Reis',from:'Siri'})}}]).then(()=>shareFetch())"); c4.wait_for_timeout(1500)
        check(c4.is_visible(".shin.say") and "200 g Reis" in c4.text_content(".shin.say"), "Siri-Notiz erscheint als Karte")
        c4.click("[data-say=siri]"); c4.wait_for_timeout(800)
        check(c4.locator(".airow").count() == 1 and food_todo() == [], "Siri-Notiz wird erkannt und aus der Liste entfernt")
        c4.click("[data-ai=add]"); c4.wait_for_timeout(200)

        print("Ganze Mahlzeit teilen")
        pg.bring_to_front(); pg.click(".nav >> text=Essen"); pg.wait_for_timeout(300)
        pg.click("[data-sh=meal][data-m=a]"); pg.wait_for_timeout(200)
        check(pg.is_visible(".shlist") and pg.locator(".shrow").count() >= 1, "Mahlzeit-Teilen zeigt alle Zutaten mit Mengen für Pauline")
        pg.click("[data-sh=ratio][data-v='50']"); pg.wait_for_timeout(100); pg.click("[data-sh=send]"); pg.wait_for_timeout(1500)
        td = food_todo()
        check(len(td) == 1 and json.loads(td[0]["description"])["items"][0]["g"] == 100, "Ganze Mahlzeit mit 50 % an Pauline geschickt")

        print("Koch-Modus: Schale für mehrere")
        n0 = len(food_todo())
        pg.evaluate("sheet=null;view='nut';render()"); pg.click("[data-bw=start][data-m=s]:not([data-id])"); pg.wait_for_timeout(150)
        for q, g in [("skyr", "400"), ("reis", "60")]:
            pg.click("[data-bw=add]"); pg.fill("#fq", q); pg.wait_for_timeout(250); pg.click(".frow >> nth=0"); pg.wait_for_timeout(100)
            pg.fill("#gIn", g); pg.dispatch_event("#gIn", "input"); pg.click("[data-n=addit]"); pg.wait_for_timeout(150)
        okl = pg.locator(".bwlist li").count() == 2 and pg.is_disabled("[data-bw=save]")
        pg.fill("#bwN", "Joghurt-Schale"); pg.click("[data-bw=pct][data-v='50']"); pg.wait_for_timeout(100)
        okl = okl and not pg.is_checked("#bwPa"); pg.check("#bwPa"); pg.wait_for_timeout(150)
        pv = pg.text_content(".bwme")
        pg.click("[data-bw=save]"); pg.wait_for_timeout(1500)
        r = pg.evaluate("(()=>{const it=ND(today()).items.find(i=>i.name==='Joghurt-Schale (selbst gemacht)');return it?[it.g,!!it.bw,(S.nut.bowls||[]).length].join(','):'-'})()")
        td = food_todo()
        check(okl and "Pauline" in pv and r == "230,true,1" and len(td) == n0 + 1 and json.loads(td[-1]["description"])["items"][0]["g"] == 230, "Schale: Gesamtmengen, nichts vorgewählt, '½' + Haken Pauline → eine Zeile (230 g) für mich, Rest als Vorschlag an Pauline, Schale gemerkt (" + r + ")")
        pg.evaluate("sheet=null;view='nut';render()")
        nosh = pg.locator("[data-meal=s] [data-sh=meal]").count() == 0
        pg.click("[data-meal=s] [data-bw=start][data-id]"); pg.wait_for_timeout(150)
        check(nosh and pg.locator(".bwlist li").count() == 2 and pg.input_value("#bwN") == "Joghurt-Schale", "Gemerkte Schale steht als '↻ Name' an der Mahlzeit, 'Mit … teilen' fällt weg, wenn schon geschickt")
        r = pg.evaluate("""(()=>{sheet.bowl.items[1].g=2200;render();const ins=document.querySelectorAll('[data-bw-in=g]');const shown=ins[1].value;ins[0].value='1,1 kg';ins[0].dispatchEvent(new Event('change',{bubbles:true}));const a=sheet.bowl.items.map(x=>x.g).join('|');return shown+'#'+a+'#'+[num('2.200'),num('1,5'),num('1.5'),numIn(2200)].join('|')})()""")
        check(r == "2200#1100|2200#2200|1.5|1.5|2200", "Mengen: 2200 g bleiben 2200 (kein Tausenderpunkt im Feld), '1,1 kg' wird 1100 g (" + r + ")")
        pg.evaluate("sheet.bowl.items[0].g=400;sheet.bowl.items[1].g=60;render()")
        pg.fill("#bwW", "115"); pg.dispatch_event("#bwW", "change"); pg.wait_for_timeout(150)
        check("Übrig" in pg.text_content(".bwme") and pg.evaluate("sheet.bowl.pct") == 25, "Teller gewogen (115 g von 460 g) → 25 %, Rest wird nicht eingetragen")
        pg.click("[data-bw=close]"); pg.wait_for_timeout(100)

        print("Adventskalender")
        c5 = b.new_page(viewport={"width": 400, "height": 860}); c5.on("pageerror", lambda e: errs.append(str(e)))
        c5.clock.install(time=datetime.datetime(2026, 12, 3, 19, 0))
        c5.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); c5.goto("http://localhost:8765/"); c5.evaluate("localStorage.clear()"); c5.reload(); c5.wait_for_timeout(300)
        for k, v in [("name", "Michell"), ("year", "1990"), ("height", "182"), ("weight", "85")]: c5.fill("#p_" + k, v)
        c5.click("[data-ob=go]"); c5.wait_for_timeout(300)
        check(c5.locator(".adv .advd").count() == 1 and "Türchen 3 wartet" in c5.text_content(".adv"), "Startseite zeigt nur das heutige Geschenk (Türchen 3)")
        c5.click(".adv [data-adv-all] >> nth=-1"); c5.wait_for_timeout(200)
        check(c5.locator(".advm.grid .advd").count() == 24, "'Alle Türchen' öffnet den ganzen Kalender")
        c5.click(".advm.grid [data-adv='5']"); c5.wait_for_timeout(200)
        check(not c5.is_visible(".advc") and "5. Dezember" in c5.text_content("#sync"), "Türchen 5 ist noch zu")
        c5.click("[data-adv-gx]"); c5.wait_for_timeout(150)
        pt0 = int(c5.text_content(".pts b"))
        c5.click(".adv [data-adv='3']"); c5.wait_for_timeout(900)
        check(c5.is_visible(".advc") and "Punsch-Pause" in c5.text_content(".advc"), "Türchen 3 geht auf: Punsch-Pause")
        c5.click("[data-adv-ok]"); c5.wait_for_timeout(200)
        check(int(c5.text_content(".pts b")) == pt0 + 15 and "Heute erledigt" in c5.text_content(".adv"), "Erledigt am Tag: +15, Karte zeigt 'Heute erledigt'")
        c5.click(".adv [data-adv-all] >> nth=-1"); c5.wait_for_timeout(200); c5.click(".advm.grid [data-adv='1']"); c5.wait_for_timeout(900); c5.click("[data-adv-ok]"); c5.wait_for_timeout(200)
        check(int(c5.text_content(".pts b")) == pt0 + 15 + 8, "Nachgeholt (Türchen 1): halbe Punkte (+8)")
        c6 = b.new_page(viewport={"width": 400, "height": 860}); c6.clock.install(time=datetime.datetime(2026, 11, 21, 10, 0))
        c6.add_init_script("try{localStorage.getItem('sc.ui')||localStorage.setItem('sc.ui','classic')}catch(e){}"); c6.goto("http://localhost:8765/"); c6.evaluate("localStorage.clear()"); c6.reload(); c6.wait_for_timeout(300)
        for k, v in [("name", "Michell"), ("year", "1990"), ("height", "182"), ("weight", "85")]: c6.fill("#p_" + k, v)
        c6.click("[data-ob=go]"); c6.wait_for_timeout(300)
        check(c6.is_visible(".adv.tease") and c6.text_content(".advcount b") == "10" and "Tage bis zum ersten Türchen" in c6.text_content(".advcount"), "November: Vorschau mit Countdown (noch 10 Tage)")

        print("Sopotnia-Modus (22.12.–03.01.)")
        def sop_page(when, name="Pauline", sex="w", extra=""):
            c = b.new_page(viewport={"width": 400, "height": 860}); c.clock.install(time=when); c.on("pageerror", lambda e: errs.append("sop: " + str(e)))
            c.goto("http://localhost:8765/"); c.evaluate("localStorage.clear()"); c.reload(); c.wait_for_timeout(300)
            for k, v in [("name", name), ("year", "1992"), ("height", "170"), ("weight", "65")]: c.fill("#p_" + k, v)
            c.click("[data-ob=go]"); c.wait_for_timeout(300)
            if extra: c.evaluate(extra); c.wait_for_timeout(200)
            return c
        s0 = sop_page(datetime.datetime(2026, 12, 21, 20, 0))
        check(not s0.is_visible("#sop.on") and s0.locator(".sopmark").count() == 0 and s0.locator(".soptoday").count() == 0 and not s0.evaluate("sopOn()"), "21.12.: Modus noch aus, kein Willkommen, Startseite wie immer")
        check(all(not c["sop"] for c in s0.evaluate("dayCh(today()).map(c=>({sop:!!c.sop}))")) and s0.evaluate("HOME.push.n") == "Ganzkörper A", "21.12.: normale Challenges, normales Heim-Training")
        s0.click(".nav >> text=Mehr"); check("startet am 22.12." in s0.text_content(".sopset"), "Mehr: Sopotnia-Modus angekündigt, abwählbar")
        s0.close()
        s1 = sop_page(datetime.datetime(2026, 12, 22, 9, 30))
        check(s1.is_visible("#sop.on.welcome") and "Willkommen in Sopotnia, Pauline" in s1.text_content("#sop h2") and s1.get_attribute("#sop", "aria-modal") == "true", "22.12.: Willkommen-Dialog erscheint beim ersten Öffnen")
        check(s1.evaluate("document.activeElement&&document.activeElement.dataset.sop") == "go" and s1.locator("#sop .sopl li").count() == 4, "Willkommen: Fokus auf „Los geht's“, vier Punkte")
        s1.keyboard.press("Tab"); s1.keyboard.press("Tab"); check(s1.evaluate("document.querySelector('#sop').contains(document.activeElement)"), "Willkommen: Tab-Fokus bleibt im Dialog")
        s1.click("[data-sop=go]"); s1.wait_for_timeout(200)
        check(not s1.is_visible("#sop.on") and s1.evaluate("S.prof.sopw") == 1 and "Tag 1 von 13" in s1.text_content(".sopmark"), "Los geht's: Dialog zu, Marke „Sopotnia · Tag 1 von 13“")
        s1.reload(); s1.wait_for_timeout(400); check(not s1.is_visible("#sop.on"), "Willkommen kommt kein zweites Mal")
        names = s1.evaluate("['push','pull','legs'].flatMap(d=>homeCirc(d).map(x=>x[0]))")
        check(s1.evaluate("HOME.push.n") == "Hütten-Training A" and sum("Scheibe" in n for n in names) >= 6 and not any(w in " ".join(names) for w in ["Rucksack", "Flasche", "Sofa", "Band", "Stange"]), "Hütten-Training: Scheibe, Stuhl, Treppe – nichts, was nicht da ist")
        check(s1.evaluate("[...new Set(['push','pull','legs'].flatMap(d=>homeSteps(d).map(x=>woSide(x[0]))))].filter(n=>n!=='Pause'&&!moveFor(n))") == [], "Jede Übung hat ein Strichmännchen")
        mins = s1.evaluate("['k','n','l'].map(k=>{S.prof.hlen=k;return homeMin('push')})"); s1.evaluate("S.prof.hlen='n'")
        check(9 <= mins[0] <= 13 and 20 <= mins[1] <= 27 and 28 <= mins[2] <= 35, f"Längen stimmen mit dem Willkommen (11 bis 31 min): {mins}")
        check(all(c["sop"] for c in s1.evaluate("SOP_DAYS.flatMap(d=>dayCh(d)).map(c=>({sop:!!c.sop}))")) and s1.locator(".chi").count() == 3, "Challenges kommen aus dem Hütten-Topf (alle 13 Tage)")
        check(not s1.is_visible(".wt") and s1.locator(".sopmore").count() == 1 and not s1.is_visible(".sopmore .woq, .sopmore .fo"), "Startseite kleiner: Gewicht weg, weitere Workouts eingeklappt")
        pt0 = int(s1.text_content(".pts b")); s1.click("[data-sop=walk][data-v='30']"); s1.wait_for_timeout(300)
        check(int(s1.text_content(".pts b")) == pt0 + 15 and "Heute aktiv (draußen)" in s1.text_content(".sopstate") and s1.text_content(".soppic .soph b") == "1", "Waldrunde 30 min: +15, Tag aktiv, 1 Teil vom Waldbild")
        check("Waldrunde +15" in s1.text_content(".chips") and "eingetragen" in s1.text_content("#sopLive") or "gemalt" in s1.text_content("#sopLive"), "Waldrunde steht bei den Punkten und wird angesagt")
        s1.click("[data-sop=undo]"); s1.wait_for_timeout(300)
        check(int(s1.text_content(".pts b")) == pt0 and s1.text_content(".soppic .soph b") == "0" and s1.evaluate("S.sessions.length") == 0, "Zurücknehmen: Runde weg, Punkte und Bild wie vorher")
        for _ in range(3): s1.click("[data-sop=stair]"); s1.wait_for_timeout(150)
        check(int(s1.text_content(".pts b")) == pt0 + 10 and "Treppe" in s1.text_content(".sopstate") and s1.get_attribute(".sopdots", "aria-label") == "3 von 3 Treppen-Runden", "Treppe: 3 Runden = +10 und aktiver Tag")
        s1.click("[data-sop=food]"); s1.wait_for_timeout(200)
        check(s1.is_visible("#sop.on.food") and s1.locator(".sopfl li").count() == 14, "Festessen: Schnellwahl mit 14 Einträgen")
        s1.click("[data-sop=size][data-v=g]"); s1.click("[data-sop=eat][data-v=pierogi]"); s1.wait_for_timeout(200)
        it = s1.evaluate("S.nut.days[today()].items.slice(-1)[0]")
        check(it["name"] == "Pierogi (groß)" and it["kcal"] == 600 and it["p"] == 18 and abs(it["p"] * 4 + it["c"] * 4 + it["f"] * 9 - it["kcal"]) < 25, "Pierogi groß: 600 kcal, 18 g Eiweiß, Nährwerte stimmig")
        check(s1.evaluate("SOP_FOOD.every(f=>Math.abs(f[5]*4+f[6]*4+f[7]*9-f[4])<=12)"), "Alle Schätzwerte: Kalorien passen zu Eiweiß, KH und Fett")
        s1.click("[data-sop=foodundo]"); s1.wait_for_timeout(200); check(len(s1.evaluate("S.nut.days[today()].items")) == 0, "Festessen zurücknehmen")
        s1.keyboard.press("Escape"); s1.wait_for_timeout(200); check(not s1.is_visible("#sop.on"), "Escape schließt den Dialog")
        s1.evaluate("setGoal('fit')"); check(s1.evaluate("goalAt(today())") == "halten" and s1.evaluate("goalAt('2027-01-04')") == "fit" and s1.evaluate("S.nut.goal") == "fit", "Essen: im Urlaub Erhalt statt Defizit, Ziel bleibt gespeichert")
        b0 = s1.evaluate("(()=>{const g=goals(today());return kBands(today(),g.kcal)[0].slice(0,2).concat(g.kcal)})()")
        check(abs(b0[1] - b0[2] * .2) <= 1 and b0[0] == -b0[1], "Kalorien-Rahmen ±20 % um den Bedarf")
        s1.click(".sopmark"); s1.wait_for_timeout(200); check(s1.is_visible("#sop.on.info") and "Noch 12 Tage" in s1.text_content("#sop") and "15:45" in s1.text_content("#sop"), "Info-Blatt: Restdauer und Tageslicht (hell bis 15:45)")
        s1.click("#sop [data-sop=off]"); s1.wait_for_timeout(300)
        check(not s1.evaluate("sopOn()") and s1.locator(".soptoday").count() == 0 and s1.evaluate("HOME.push.n") == "Ganzkörper A" and s1.evaluate("goalAt(today())") == "fit", "Modus beenden: alles wie vorher")
        s1.click(".nav >> text=Mehr"); s1.click(".sopset [data-sop=on]"); s1.wait_for_timeout(300); s1.click(".nav >> text=Start"); s1.wait_for_timeout(200)
        check(s1.evaluate("sopOn()") and s1.locator(".soptoday").count() == 1 and s1.text_content(".soppic .soph b") == "1", "Wieder einschalten unter Mehr: Stand ist noch da")
        s1.close()
        s2 = sop_page(datetime.datetime(2026, 12, 24, 11, 0), extra="S.prof.preg='1';S.prof.sopw=1;persist();render()")
        pn = s2.evaluate("['push','pull','legs'].flatMap(d=>homeSteps(d).map(x=>woSide(x[0])))")
        bad = [n for n in pn if n in ("Liegestütze", "Po-Heben mit Scheibe", "Scheibe über Kopf drücken", "Stütz mit Schulter-Tippen", "Unterarmstütz", "Seitstütz", "Ausfallschritt, Fuß auf dem Stuhl", "Po-Heben einbeinig")]
        check(not bad and "Wandengel" in pn and "Stütz am Stuhl" in pn, "Schwanger-Modus: nichts über Kopf, nichts in Rückenlage, Stütz erhöht" + ("" if not bad else ": " + ", ".join(bad)))
        check("Gehtempo" in s2.text_content(".soptoday") and "Variante im Schwanger-Modus" in " ".join(s2.evaluate("SOP_CH.filter(c=>c.pg).map(c=>'Variante im Schwanger-Modus')")), "Schwanger-Modus: Treppe im Gehtempo, Challenges mit eigener Variante")
        check(s2.is_visible(".sopfest") and s2.locator(".gw svg").count() == 0 and "Festtag +10" in s2.text_content(".chips") and "geschenkt" in s2.text_content(".sopstate"), "24.12.: Festtag ohne Kalorien-Tacho, +10, Bildteil geschenkt")
        s2.evaluate("sopFoodAdd('fest');sopFoodAdd('sernik')"); s2.wait_for_timeout(200)
        check("Festtag +10" in s2.text_content(".chips") and not any(w in s2.text_content(".chips") for w in ["Rahmen", "Kalorien", "Ziel"]) and "drüber" not in s2.text_content(".todaybox"), "24.12.: 1.580 kcal eingetragen – keine Wertung, kein „drüber“")
        s2.evaluate("partners=[{name:'Michell',d:today(),sp:(1|2).toString(36)}];render()"); s2.wait_for_timeout(200)
        check(s2.text_content(".soppic .soph b") == "3" and "Michell aktiv" in s2.text_content(".sopdays"), "Waldbild gemeinsam: Tage des Partners malen mit (22., 23. von Michell, 24. geschenkt)")
        check(s2.evaluate("sopMask()") == 0 and len(s2.evaluate("JSON.stringify({d:today(),k:2400,kz:2400,p:128,pz:128,tr:'Hütten-Training A',c:120,pt:185,wp:820,w:myWeekStats(),tp:12345,af:1,sp:'1fff',wa:2000,wz:2000,s:12000,sz:10000})")) <= 255, "Partner-Feld sp passt in die 255 Zeichen")
        s2.close()
        s3 = sop_page(datetime.datetime(2027, 1, 3, 10, 0), "Michell", "m", "S.prof.sopw=1;ND('2026-12-28').tr=3;persist();render()")
        check(s3.is_visible(".soprecap") and "Letzter Tag in Sopotnia" in s3.text_content(".soprecap") and "Tag 13 von 13" in s3.text_content(".sopmark"), "03.01.: letzter Tag mit Rückblick")
        s3.close()
        s4 = sop_page(datetime.datetime(2027, 1, 4, 8, 0), "Michell", "m", "S.prof.sopw=1;ND('2026-12-28').tr=3;persist();render()")
        check(not s4.evaluate("sopOn()") and s4.locator(".soptoday").count() == 0 and s4.locator(".sopmark").count() == 0 and s4.evaluate("HOME.push.n") == "Ganzkörper A" and not s4.is_visible("#sop.on"), "04.01.: Modus endet von selbst, alles wie vorher")
        check(s4.is_visible(".soprecap") and "Das war Sopotnia" in s4.text_content(".soprecap") and s4.evaluate("dayScore('2026-12-28').pt") == 10, "04.01.: Rückblick „Das war Sopotnia“, Punkte der Reise bleiben")
        s4.click("[data-sop=recapok]"); s4.wait_for_timeout(200); check(s4.locator(".soprecap").count() == 0, "Rückblick lässt sich ausblenden")
        s4.close()

        import glob, re as _re
        _root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        _bad = [f for f in ['index.html', 'style.css', 'sw.js'] + glob.glob(os.path.join(_root, 'js', '*.js')) if _re.search(r'^(<{7}|={7}|>{7})( |$)', open(os.path.join(_root, f), encoding='utf-8').read(), _re.M)]
        check(not _bad, "Keine Merge-Konfliktmarker in ausgelieferten Dateien" + ("" if not _bad else ": " + ", ".join(_bad)))
        check(pg.locator("main h1").count() == 1 and pg.locator("nav.nav[aria-label] [role=tablist] [role=tab]").count() == 6 and pg.locator("section[role=button]").count() == 0, "Barrierefreiheit: Seitenüberschrift, Navigation als Landmarke, Tabs in Tabliste")
        r = pg.evaluate("""(()=>{const o=location.reload;let n=0;try{document.querySelector('#recv')&&document.querySelector('#recv').classList.add('on');const a=swAutoReload();document.querySelector('#recv').classList.remove('on');return [a,swPend].join(',')}catch(e){return 'err:'+e}})()""")
        check(r == "false,true", "Update: neue Version lädt nicht mitten im Rezept/Workout neu, sondern beim nächsten Öffnen (" + r + ")")
        check(not errs, "Keine JavaScript-Fehler" + ("" if not errs else ": " + "; ".join(errs)))
        b.close()
finally:
    for pr in procs: pr.terminate()
print(f"\n{ok} Prüfungen bestanden")
