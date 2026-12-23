import sys, urllib.parse, pathlib
from playwright.sync_api import sync_playwright
PAGE=pathlib.Path(sys.argv[1]).resolve().as_uri(); OUT=pathlib.Path(sys.argv[2])
ko=[]; n=0; dehors=[]; js=[]
def ok(c,m):
    global n; n+=1
    if not c: ko.append(m); print('  KO',m)
def garde(route):
    u=route.request.url
    if u.startswith('file:') or 'fonts.g' in u or u.startswith('data:') or u.startswith('blob:'): route.continue_()
    else: dehors.append(u); route.abort()
def ouvrir(b,W,H,lang):
    c=b.new_context(viewport={'width':W,'height':H},locale='en-US',timezone_id='America/Chicago',accept_downloads=True); c.route('**/*',garde)
    p=c.new_page(); p.on('pageerror',lambda e:js.append(str(e))); p.goto(PAGE+(f'?lang={lang}' if lang else ''),wait_until='domcontentloaded'); p.wait_for_timeout(250)
    return c,p
def remplir(p,vals={}):
    for f in p.locator('#app .step > .card > .f, #app .step > .card > .grid2 > .f').all():
        k=f.get_attribute('data-k')
        if not f.locator(':scope > label .req, :scope > .lab .req').count(): continue
        if f.locator(':scope > .cons').count(): f.locator('input').check(); continue
        if f.locator(':scope > .chips').count():
            if not f.locator('.chip[aria-pressed=true]').count(): f.locator('.chip').first.click()
            continue
        if f.locator('.rep').count(): f.locator('input').first.fill(vals.get(k,'www.aesop.com')); continue
        i=f.locator('input,textarea').first
        if not i.input_value(): i.fill(vals.get(k,'Réponse'))
def titre(p): return p.locator('h2').first.inner_text()
def parcours(b,services,lang,W,H,tag=None,vals={}):
    c,p=ouvrir(b,W,H,lang); vus=[]
    if tag: p.screenshot(path=str(OUT/f'{tag}-intro.png'),full_page=True)
    p.click('.hero .btn.pri')
    V={'email':'jo_ann_doe@my_shop.com','wa':'+1 713 555 0182','marque':'Maison Test 💎'}; V.update(vals)
    for _ in range(20):
        if p.locator('#envoi').count(): break
        k=titre(p); vus.append(k); av=k
        ok(p.evaluate('document.documentElement.scrollWidth')<=W,f'débordement {k} {W}')
        if p.locator('.chips.big').count():
            for s in services: p.locator('.chip.big').nth(s).click()
            total=p.locator('#stepsNav button').count()-1; ok(p.locator('.snum').inner_text().strip().endswith(' '+str(total)),'compteur d étapes à jour')
        remplir(p,V)
        ok(p.locator('.card').evaluate_all('e=>e.every(x=>x.childNodes.length>0)'),f'cadre vide {k}')
        if tag: p.evaluate("document.querySelector('.toast').classList.remove('on')"); p.screenshot(path=str(OUT/f'{tag}-{len(vus):02d}.png'),full_page=True)
        p.click('#next'); p.wait_for_timeout(120)
        if not p.locator('#envoi').count() and titre(p)==av: ok(False,f'bloqué sur {k} : '+str(p.locator('.f.bad').evaluate_all('e=>e.map(x=>x.dataset.k)'))); break
    return c,p,vus
def messages(p): return [urllib.parse.unquote(h.split('text=')[1]) for h in p.locator('.parts .wa').evaluate_all('e=>e.map(x=>x.href)')]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    # A. chaque service, seul puis ensemble
    for sv,oui,non in [([0],['Pages'],['Digital catalog','Immersive','AI avatar']),([1],['Digital catalog','Pages'],['Immersive','AI avatar']),([2],['Immersive','Pages'],['Digital catalog','AI avatar']),([3],['AI avatar'],['Digital catalog','Immersive','Pages','Features','Domain']),([4],['Pages'],['Digital catalog','Immersive','AI avatar']),([0,1,2,3],['Digital catalog','Immersive','AI avatar','Pages'],[])]:
        c,p,v=parcours(b,sv,None,390,844); t=' | '.join(v)
        ok(p.locator('#envoi').count()==1,f'{sv} récapitulatif atteint')
        for x in oui: ok(x in t,f'{sv} doit montrer {x}')
        for x in non: ok(x not in t,f'{sv} ne doit pas montrer {x}')
        m='\n'.join(messages(p)); ok('BRIEF PROJET PREMIUM' in m and 'VOTRE PROJET' in m,f'{sv} message en français')
        print('services',sv,'→',len(v),'étapes,',len(messages(p)),'message(s)'); c.close()
    # B. parcours complet français, téléphone et ordinateur
    for W,H,tag in [(390,844,'m'),(1440,900,'d')]:
        c,p,v=parcours(b,[0,1,2,3],'fr',W,H,tag); p.screenshot(path=str(OUT/f'{tag}-recap.png'),full_page=True)
        ok('jo_ann_doe@my_shop.com' in p.locator('#app').inner_text(),'e-mail avec _ intact au récapitulatif')
        ok('jo_ann_doe@my_shop.com' in '\n'.join(messages(p)),'e-mail avec _ intact dans WhatsApp')
        ok(all(h.startswith('https://wa.me/22996740732?text=') for h in p.locator('.parts .wa').evaluate_all('e=>e.map(x=>x.href)')),'bon numéro')
        # modifier → un appui → récapitulatif
        p.locator('.sum-h button').nth(2).click(); p.wait_for_timeout(100); p.fill('.f[data-k="marque"] input','Maison Deux'); p.click('#next'); p.wait_for_timeout(120)
        ok(p.locator('#envoi').count()==1 and 'Maison Deux' in messages(p)[0],'retour direct au récapitulatif')
        # texte énorme plein d emojis
        p.locator('.sum-h button').nth(1).click(); p.fill('.f[data-k="idee"] textarea','💎'*3000); p.click('#next'); p.wait_for_timeout(150)
        ms=messages(p); ok(''.join(ms).count('💎')==3000,f"emojis conservés ({''.join(ms).count('💎')})"); ok(max(len(x.encode('utf-16-le'))//2 for x in ms)<=2500,'taille des messages')
        # texte long normal
        p.locator('.sum-h button').nth(1).click(); mots=' '.join(f'mot{i}' for i in range(1500)); p.fill('.f[data-k="idee"] textarea',mots); p.click('#next'); p.wait_for_timeout(150)
        ms=messages(p); tout='\n'.join(ms); ok(all(f'mot{i}' in tout for i in range(1500)),'aucun mot perdu ou coupé'); ok(all(f'partie {i+1} sur {len(ms)}' in x.lower() for i,x in enumerate(ms)),'numérotation')
        with p.expect_download() as d: p.locator('.tools button').nth(1).click()
        txt=pathlib.Path(d.value.path()).read_text(encoding='utf-8'); ok('mot1499' in txt and d.value.suggested_filename=='brief-maison-deux.txt','fichier texte '+d.value.suggested_filename)
        p.locator('.sum-h button').nth(1).click(); p.fill('.f[data-k="idee"] textarea','Court.'); p.click('#next'); p.wait_for_timeout(150)
        # changer de service depuis le récapitulatif : les étapes retirées sortent du message
        p.locator('.sum-h button').nth(1).click(); p.locator('.chip.big').nth(3).click(); 
        for _ in range(20):
            if p.locator('#envoi').count(): break
            p.click('#next'); p.wait_for_timeout(80)
        ok('AVATAR IA*' not in '\n'.join(messages(p)),'avatar retiré du message')
        k=p.locator('.parts .wa').count()
        for i in range(k): p.locator('.parts .wa').nth(i).click(); p.wait_for_timeout(150); p.bring_to_front()
        p.wait_for_timeout(1100); ok(p.locator('.thanks').count()==1,'page finale'); p.screenshot(path=str(OUT/f'{tag}-merci.png'),full_page=True)
        p.click('.lang button[data-l=en]'); p.wait_for_timeout(100); ok(p.locator('.thanks').count()==1 and 'Thank you' in p.locator('.thanks').inner_text(),'page finale en anglais')
        p.reload(wait_until='domcontentloaded'); p.wait_for_timeout(200); ok(p.locator('#envoi').count()==1 or p.locator('.thanks').count()==1,'reprise après rechargement'); c.close()
    # C. erreurs d inspiration
    c,p,_=parcours(b,[0],'fr',390,844); p.locator('.sum-h button').filter(has_text='Modifier').nth(8).click(); p.wait_for_timeout(100)
    print('étape testée :',titre(p))
    p.fill('.f[data-k="sites.1.detail"] textarea','J aime le menu'); p.click('#next'); p.wait_for_timeout(100); ok("adresse" in p.locator('.f[data-k="sites"] > .emsg').inner_text(),'adresse oubliée signalée')
    p.fill('.f[data-k="sites.1.url"] input','aesop'); p.click('#next'); p.wait_for_timeout(100); ok('Adresse incomplète' in p.locator('.f[data-k="sites"] > .emsg').inner_text(),'adresse incomplète signalée'); c.close()
    # D. stockage interdit
    c=b.new_context(); c.route('**/*',garde); c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('bloqué')}})"); p=c.new_page(); p.on('pageerror',lambda e:js.append('stockage: '+str(e))); p.goto(PAGE,wait_until='domcontentloaded'); p.wait_for_timeout(200); p.click('.hero .btn.pri'); ok(p.locator('h2').count()==1,'marche sans stockage'); c.close()
    # E. aucun prix NEBULA
    src=pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'); ok('FCFA' not in src and '50 000' not in src,'aucun prix')
    b.close()
ok(not js,'erreurs JS '+str(js[:3])); hors=[u[:50] for u in dehors if 'wa.me' not in u]; ok(not hors,'appels extérieurs '+str(hors[:3]))
print(f'{n-len(ko)}/{n} contrôles verts'); print('ÉCHECS :',ko or 'aucun')
