#!/usr/bin/env python3
"""Builds store screenshots (1600x900) from the real app UI, in Persian and English.
They are browser renderings of the app (phone-size viewport), not photos of a physical phone.
Run after: npm run build:web"""
import os, sys, base64, io
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from e2e_test import make_ctx, HOST  # reuse the virtual-origin server

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'store', 'screenshots'); RAW = os.path.join(ROOT, 'store', 'raw')
LIGHT = ['home', 'calendar', 'habits', 'shop', 'homem', 'goals', 'diary', 'family']
SCREEN = {'home': 'tab:home', 'calendar': 'tab:calendar', 'goals': 'tab:goals', 'diary': 'tab:diary',
          'habits': 'sub:habits', 'shop': 'sub:shop', 'homem': 'sub:homem', 'family': 'sub:family'}
CAP = {
 'fa': {'overview': ('سازمان‌دهنده زندگی', 'برنامه‌ریزی • سازمان‌دهی • موفقیت'),
        'home': ('همهٔ روزتان در یک نگاه', 'حلقهٔ پیشرفت، دسترسی سریع و فهرست کارهای امروز'),
        'calendar': ('تقویم هوشمند شمسی', 'رویدادها را ثبت کنید؛ تاریخ شمسی و میلادی'),
        'habits': ('عادت‌های ماندگار بسازید', 'پیگیری روزانه، پیاپی‌ها و پیشرفت هفتگی'),
        'shop': ('خرید بدون فراموشی', 'فهرست خرید با دسته‌بندی خواروبار و لوازم خانه'),
        'homem': ('خانه را منظم نگه دارید', 'کارهای روزانه، هفتگی و ماهانه خانه'),
        'goals': ('هدف‌ها و پیشرفت واقعی', 'هدف بنویسید و درصد پیشرفت را دنبال کنید'),
        'diary': ('دفتر خاطرات خصوصی', 'یادداشت روزانه با حال و هوا و جست‌وجو'),
        'family': ('خانواده را سازمان بدهید', 'اعضا و تقویم مشترک خانواده'),
        'dark': ('تم روشن و تیره', 'آفلاین، بدون تبلیغ و بدون مجوز')},
 'en': {'overview': ('Life Organizer', 'Plan • Organize • Achieve'),
        'home': ('Your whole day at a glance', 'Progress ring, quick access and today’s list'),
        'calendar': ('A smart calendar', 'Plan events with Jalali and Gregorian dates'),
        'habits': ('Build habits that stick', 'Daily check-ins, streaks and weekly progress'),
        'shop': ('Shopping lists, simplified', 'Groceries and household items, sorted'),
        'homem': ('Keep your home on track', 'Daily, weekly and monthly home tasks'),
        'goals': ('Goals with real progress', 'Write a goal and track it step by step'),
        'diary': ('A private digital diary', 'Daily notes with mood and search'),
        'family': ('Organize the whole family', 'Members and a shared family calendar'),
        'dark': ('Light & dark themes', 'Offline, ad-free and permission-free')}}
PAIRS = [('home', 'calendar'), ('calendar', 'family'), ('habits', 'goals'), ('shop', 'homem'), ('homem', 'shop'), ('goals', 'habits'), ('diary', 'home'), ('family', 'calendar'), ('dark_home', 'dark_goals')]

def b64(p): return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def capture(br, lang):
    ctx = make_ctx(br, 390, 800, 'fa-IR' if lang == 'fa' else 'en-US'); pg = ctx.new_page(); pg.goto(HOST + '/index.html'); pg.wait_for_selector('.shell')
    pg.click('[data-a=go][data-v="tab:more"]'); pg.click('[data-a=go][data-v="sub:settings"]')
    pg.fill('#nm', 'حمید' if lang == 'fa' else 'Hamid'); pg.press('#nm', 'Tab'); pg.click('[data-a=sample]')
    d = os.path.join(RAW, lang); os.makedirs(d, exist_ok=True); shots = {}
    def snap(name):
        pg.evaluate("document.getElementById('toast').className=''"); pg.wait_for_timeout(350); p = os.path.join(d, name + '.png'); pg.screenshot(path=p); shots[name] = p
    def show(name):
        v = SCREEN[name]
        if v.startswith('sub'): pg.click('[data-a=go][data-v="tab:more"]')
        pg.click('[data-a=go][data-v="%s"]' % v)
    for n in LIGHT: show(n); snap(n)
    pg.click('[data-a=go][data-v="tab:more"]'); pg.click('[data-a=go][data-v="sub:settings"]'); pg.click('[data-a=theme][data-v=dark]')
    show('home'); snap('dark_home'); show('goals'); snap('dark_goals')
    ctx.close(); return shots

CSS = """*{box-sizing:border-box}body{margin:0;width:1600px;height:900px;overflow:hidden;font-family:Vazirmatn,sans-serif;color:#fff;
background:radial-gradient(900px 700px at 85% 10%,#3B82F6 0,transparent 60%),radial-gradient(800px 600px at 5% 100%,#1E40AF 0,transparent 65%),linear-gradient(135deg,#0B1F6B,#1D4ED8 70%,#2F6BFF)}
.wrap{display:flex;align-items:center;height:900px;padding:0 90px}
.txt{width:640px;flex:none}.txt h1{font-size:74px;line-height:1.18;margin:0 0 22px;font-weight:700}.txt p{font-size:34px;margin:0;opacity:.9;line-height:1.6}
.logo{width:96px;height:96px;border-radius:28px;margin-bottom:34px;box-shadow:0 14px 34px rgba(0,0,0,.35)}
.phones{display:flex;flex:1;justify-content:center;align-items:center}
.ph{width:400px;height:820px;border-radius:58px;background:#0A0F24;padding:12px;box-shadow:0 30px 60px rgba(0,0,0,.45),inset 0 0 0 3px #26325C;flex:none;margin:0 -10px}
.ph img{width:100%;height:100%;display:block;border-radius:46px;object-fit:cover;object-position:top}
.ph.b{transform:translateY(46px)}
.ov{padding:46px 80px 0}.ov .head{display:flex;align-items:center;height:120px}.ov .head img{width:92px;height:92px;border-radius:26px;margin:0 28px}
.ov h1{font-size:62px;margin:0;line-height:1.2}.ov p{font-size:30px;margin:0;opacity:.9}
.grid{display:grid;grid-template-columns:repeat(4,1fr);grid-gap:30px;margin-top:26px}
.g{height:352px;border-radius:40px 40px 0 0;background:#0A0F24;padding:10px 10px 0;box-shadow:0 20px 40px rgba(0,0,0,.4),inset 0 0 0 3px #26325C;overflow:hidden}
.g img{width:100%;display:block;border-radius:32px 32px 0 0}"""

def scene(lang, key, shots, icon, main=None, sec=None):
    rtl = lang == 'fa'; cap = CAP[lang]
    if key == 'overview':
        t, s = cap['overview']; cells = ''.join('<div class="g"><img src="%s"></div>' % b64(shots[n]) for n in LIGHT)
        body = '<div class="ov"><div class="head"><img src="%s"><div><h1>%s</h1><p>%s</p></div></div><div class="grid">%s</div></div>' % (b64(icon), t, s, cells)
    else:
        t, s = cap['dark' if key.startswith('dark') else key]
        body = '<div class="wrap"><div class="txt"><img class="logo" src="%s"><h1>%s</h1><p>%s</p></div><div class="phones"><div class="ph"><img src="%s"></div><div class="ph b"><img src="%s"></div></div></div>' % (b64(icon), t, s, b64(shots[main]), b64(shots[sec]))
    return '<!doctype html><html lang="%s" dir="%s"><meta charset="utf-8"><style>%s</style><body>%s</body></html>' % (lang, 'rtl' if rtl else 'ltr', CSS, body)

def main():
    icon = os.path.join(ROOT, 'store', 'icon-512.png')
    with sync_playwright() as p:
        br = p.chromium.launch(); comp = br.new_page(viewport={'width': 1600, 'height': 900})
        for lang in ('fa', 'en'):
            shots = capture(br, lang); d = os.path.join(OUT, lang); os.makedirs(d, exist_ok=True)
            comp.set_content(scene(lang, 'overview', shots, icon)); comp.wait_for_timeout(200); comp.screenshot(path=os.path.join(d, '00-overview.png'))
            for i, (a, b) in enumerate(PAIRS, 1):
                comp.set_content(scene(lang, a if not a.startswith('dark') else 'dark', shots, icon, a, b)); comp.wait_for_timeout(200)
                comp.screenshot(path=os.path.join(d, '%02d-%s.png' % (i, a.replace('_home', ''))))
        br.close()
    print('screenshots done')
main()
