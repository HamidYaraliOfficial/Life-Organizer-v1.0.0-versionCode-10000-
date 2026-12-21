#!/usr/bin/env python3
"""End-to-end tests for Life Organizer.
Serves build/www from the same virtual origin the Android shell uses
(https://appassets.androidplatform.net/) inside Chromium with phone emulation.
Run:  npm run build:web && python3 tests/e2e_test.py
"""
import json, mimetypes, os, sys, datetime
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
WWW = os.environ.get('LO_WWW') or os.path.join(ROOT, 'build', 'www')
HOST = 'https://appassets.androidplatform.net'
UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
results = []

def check(name, cond, extra=''):
    results.append((name, bool(cond), extra))
    print(('PASS ' if cond else 'FAIL ') + name + ((' — ' + str(extra)) if (extra and not cond) else ''))

def make_ctx(browser, w=393, h=851, locale='en-US', init=None, override=None):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA, locale=locale)
    external = []
    def handler(route):
        url = route.request.url
        if not url.startswith(HOST + '/'):
            external.append(url); route.abort(); return
        path = url[len(HOST):].split('?')[0]
        if path in ('', '/'): path = '/index.html'
        if override and path in override:
            route.fulfill(status=200, body=override[path], content_type=mimetypes.guess_type(path)[0] or 'text/plain'); return
        fp = os.path.normpath(os.path.join(WWW, path.lstrip('/')))
        if not fp.startswith(os.path.normpath(WWW)) or not os.path.isfile(fp):
            route.fulfill(status=404, body='nf'); return
        ctype = {'.ttf': 'font/ttf', '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html'}.get(os.path.splitext(fp)[1], mimetypes.guess_type(fp)[0] or 'application/octet-stream')
        with open(fp, 'rb') as f: route.fulfill(status=200, body=f.read(), content_type=ctype)
    ctx.route('**/*', handler)
    if init: ctx.add_init_script(init)
    ctx.external = external
    return ctx

def open_page(ctx, errs):
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
    page.goto(HOST + '/index.html')
    return page

def store(page): return page.evaluate("JSON.parse(localStorage.getItem('lo.v1')||'null')")
def go(page, v): page.click('[data-a=go][data-v="%s"]' % v)
def save_form(page): page.click('[data-a=m-save]')

def no_hscroll(page):
    return page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1 && document.getElementById('scr').scrollWidth <= window.innerWidth + 1")

def main():
    if not os.path.isdir(WWW): sys.exit('build/www missing — run npm run build:web')
    with sync_playwright() as p:
        br = p.chromium.launch()

        # ---------- boot + English LTR ----------
        errs = []
        ctx = make_ctx(br); page = open_page(ctx, errs)
        page.wait_for_selector('.shell'); 
        check('boot overlay removed', page.locator('#boot').count() == 0)
        check('English default: LTR', page.evaluate("document.documentElement.dir") == 'ltr' and page.evaluate("document.documentElement.lang") == 'en')
        check('4 starter habits seeded', len(store(page)['habits']) == 4)

        # calendar: add event
        go(page, 'tab:calendar'); page.click('[data-a=ev-add]')
        page.fill('#f_title', 'Dentist'); page.fill('#f_time', '10:30'); save_form(page)
        check('event added + shown', 'Dentist' in page.inner_text('#scr') and len(store(page)['events']) == 1)
        page.click('.item .chk'); check('event toggle done', store(page)['events'][0]['done'] is True)
        page.click('[data-a=ev-edit]'); page.click('[data-a=m-del]'); page.click('[data-a=m-yes]')
        check('event delete (with confirm)', len(store(page)['events']) == 0)
        page.click('[data-a=cal-next]'); page.click('[data-a=cal-prev]'); page.click('[data-a=cal-today]')
        check('calendar nav ok', page.locator('.dy.sel').count() == 1)

        # habits
        go(page, 'tab:more'); go(page, 'sub:habits')
        page.locator('.hb .chk').first.click()
        check('habit toggled today', any(len(h['days']) == 1 for h in store(page)['habits']))
        check('habit streak shows 1', '1' in page.locator('.fire').first.inner_text())
        page.click('[data-a=hb-add]'); page.fill('#f_title', 'Stretch'); save_form(page)
        check('habit added', len(store(page)['habits']) == 5)

        # shopping
        page.click('[data-a=back]'); go(page, 'sub:shop')
        page.fill('#shopIn', 'Eggs'); page.press('#shopIn', 'Enter')
        page.fill('#shopIn', 'Soap'); page.click('[data-a=shop-add]')
        check('shopping: 2 items added', len(store(page)['shop']) == 2)
        page.locator('.item .chk').first.click()
        check('shopping toggle', store(page)['shop'][0]['done'] is True)
        page.click('[data-a=shop-clear]'); check('shopping clear purchased', len(store(page)['shop']) == 1)
        page.click('[data-a=shop-cat][data-v=household]'); check('shopping category filter', page.locator('.item').count() == 0)

        # home manager
        page.click('[data-a=back]'); go(page, 'sub:homem')
        page.click('[data-a=preset][data-v=laundry]'); page.click('[data-a=preset][data-v=laundry]')
        check('preset chore added once', len(store(page)['chores']) == 1)
        page.locator('.item .chk').first.click(); check('chore done', store(page)['chores'][0]['last'] is not None)
        page.click('[data-a=ch-add]'); page.fill('#f_title', 'Water plants'); page.select_option('#f_freq', 'daily'); save_form(page)
        check('custom chore added', len(store(page)['chores']) == 2)

        # goals
        go(page, 'tab:goals'); page.click('[data-a=gl-add]')
        page.fill('#f_title', 'Learn guitar'); page.fill('#f_progress', '40'); save_form(page)
        check('goal added with progress', store(page)['goals'][0]['progress'] == 40)
        page.click('[data-a=gp][data-d="10"]'); check('goal +10', store(page)['goals'][0]['progress'] == 50)
        page.click('[data-a=gl-edit]'); page.click('[data-a=m-close]')

        # diary
        go(page, 'tab:diary'); page.click('[data-a=de-add]'); page.click('#f_mood .chip >> nth=0'); page.fill('#f_text', 'Walked by the river'); save_form(page)
        check('diary entry saved', len(store(page)['diary']) == 1 and store(page)['diary'][0]['mood'] == 0)
        page.fill('#dq', 'zzz'); check('diary search no match', 'Nothing found' in page.inner_text('#dlist'))
        page.fill('#dq', 'river'); check('diary search match', 'river' in page.inner_text('#dlist'))

        # family
        go(page, 'tab:more'); go(page, 'sub:family'); page.click('[data-a=mem-add]'); page.fill('#f_name', 'Sara'); page.fill('#f_role', 'Wife'); save_form(page)
        check('member added', len(store(page)['family']) == 1)
        page.click('[data-a=fev-add]'); page.fill('#f_title', 'Picnic'); save_form(page)
        check('family event listed', 'Picnic' in page.inner_text('#scr'))

        # settings: theme / sample / backup / reset
        page.click('[data-a=back]'); go(page, 'sub:settings')
        page.click('[data-a=theme][data-v=dark]'); check('dark theme attr', page.evaluate("document.documentElement.getAttribute('data-theme')") == 'dark')
        page.fill('#nm', 'Hamid'); page.press('#nm', 'Tab'); check('name saved', store(page)['name'] == 'Hamid')
        page.click('[data-a=sample]'); sn = store(page); check('sample data loaded', len(sn['events']) >= 4 and len(sn['goals']) >= 4)
        backup = page.input_value('#bk'); check('backup text is valid JSON', json.loads(backup)['name'] == 'Hamid')
        page.click('[data-a=reset]'); page.click('[data-a=m-yes]'); check('reset erases data', store(page)['events'] == [] and store(page)['name'] == '')
        page.fill('#bk', backup); page.click('[data-a=bk-restore]'); check('restore from backup', store(page)['name'] == 'Hamid' and len(store(page)['goals']) >= 4)
        page.fill('#bk', 'not json'); page.click('[data-a=bk-restore]'); check('bad backup rejected, data kept', store(page)['name'] == 'Hamid')

        # back-button contract
        go(page, 'tab:home')
        check('back on home → exit', page.evaluate("__ic.back()") == 'exit')
        go(page, 'tab:more'); go(page, 'sub:about')
        check('about shows both developer spellings', 'Hamid & Hamed Yarali' in page.inner_text('#scr') and 'حمید و حامد یارعلی' in page.inner_text('#scr'))
        check('back from sub → menu', page.evaluate("__ic.back()") == 'menu' and page.evaluate("document.querySelector('.nv.on').dataset.v") == 'tab:more')
        check('back from tab → menu then exit', page.evaluate("__ic.back()") == 'menu' and page.evaluate("__ic.back()") == 'exit')
        go(page, 'tab:goals'); page.click('[data-a=gl-add]')
        check('back closes modal', page.evaluate("__ic.back()") == 'menu' and page.locator('.sheet').count() == 0)

        # background save
        page.evaluate("localStorage.removeItem('lo.v1')"); page.evaluate("window.dispatchEvent(new Event('pagehide'))")
        check('pagehide persists state', store(page) is not None)
        check('no JS errors (English run)', not errs, errs)
        check('no external requests', not ctx.external, ctx.external)
        ctx.close()

        # ---------- Persian RTL + Jalali ----------
        errs = []
        ctx = make_ctx(br, locale='fa-IR'); page = open_page(ctx, errs)
        page.wait_for_selector('.shell')
        check('Persian default: RTL', page.evaluate("document.documentElement.dir") == 'rtl')
        check('Persian greeting + title', 'سازمان‌دهنده زندگی' in page.inner_text('.top'))
        go(page, 'tab:calendar')
        hdr = page.inner_text('.mh b')
        today = datetime.date.today()
        check('Jalali month header shown (Persian digits)', any(m in hdr for m in ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']) and any(c in hdr for c in '۱۴۰۵۶۷۸۹'), hdr)
        page.click('[data-a=ev-add]'); page.fill('#f_title', 'قرار دکتر'); save_form(page)
        check('Persian event saved (ISO date)', store(page)['events'][0]['date'] == today.isoformat())
        page.click('[data-a=ev-edit]'); check('date picker has Jalali year', int(page.input_value('.dy2')) > 1400); page.click('[data-a=m-close]')

        # ---------- layout: no overlap / no horizontal scroll in both directions ----------
        for lang, loc in (('fa', 'fa-IR'), ('en', 'en-US')):
            for (w, h) in ((393, 851), (360, 640)):
                e2 = []; c2 = make_ctx(br, w, h, loc); pg = open_page(c2, e2); pg.wait_for_selector('.shell')
                go(pg, 'tab:more')
                go(pg, 'sub:settings'); pg.click('[data-a=sample]'); go(pg, 'tab:home')
                bad = []
                for v in ('tab:home', 'tab:calendar', 'tab:goals', 'tab:diary', 'tab:more', 'sub:habits', 'sub:shop', 'sub:homem', 'sub:family', 'sub:settings', 'sub:about'):
                    if v.startswith('sub'): go(pg, 'tab:more')
                    go(pg, v)
                    if not no_hscroll(pg): bad.append('hscroll:' + v)
                    ov = pg.evaluate("""() => { const r = [...document.querySelectorAll('.top > *, .nav > *')].map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
                        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) return true; } return false; }""")
                    if ov: bad.append('overlap:' + v)
                check('layout %s %dx%d: no overlap / no h-scroll' % (lang, w, h), not bad, bad)
                check('layout %s %dx%d: no JS errors' % (lang, w, h), not e2, e2)
                c2.close()
        check('no JS errors (Persian run)', not errs, errs)
        ctx.close()

        # ---------- old WebView simulation ----------
        old = """
          delete window.WeakRef; delete window.FinalizationRegistry; delete Element.prototype.replaceChildren; delete DocumentFragment.prototype.replaceChildren;
          delete Array.prototype.flat; delete Array.prototype.flatMap; delete Array.prototype.at; delete String.prototype.at;
          delete Object.fromEntries; delete String.prototype.replaceAll; delete Promise.allSettled; delete window.globalThis;
        """
        errs = []; ctx = make_ctx(br, init=old); page = open_page(ctx, errs)
        page.wait_for_selector('.shell', timeout=8000)
        check('old engine (APIs removed): app boots', page.locator('#boot').count() == 0 and page.locator('.shell').count() == 1)
        check('old engine: polyfills active', page.evaluate("typeof WeakRef==='function' && [1,[2]].flat().length===2 && Object.fromEntries([['a',1]]).a===1 && 'a-a'.replaceAll('-','+')==='a+a'"))
        check('old engine: no JS errors', not errs, errs); ctx.close()

        # ---------- broken bundle → diagnostics page ----------
        errs = []; ctx = make_ctx(br, override={'/js/app.js': 'throw new Error("deliberate test failure");'}); page = open_page(ctx, errs)
        page.wait_for_selector('#boot-diag', state='visible', timeout=5000)
        d = page.inner_text('#boot-diag')
        check('error page shows stage/error/WebView/screen', all(k in d for k in ('stage:', 'error:', 'Chrome/WebView:', 'screen:', 'deliberate test failure')), d)
        ctx.close()
        br.close()

    bad = [r for r in results if not r[1]]
    print('\n%d/%d checks passed' % (len(results) - len(bad), len(results)))
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
