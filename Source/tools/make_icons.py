#!/usr/bin/env python3
"""Renders the Life Organizer logo (original artwork) to all icon sizes.
Outputs: android res mipmaps/drawables + store/icon-512.png + store/icon-1024.png"""
import os, io
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RES = os.path.join(ROOT, 'android/app/src/main/res')
STORE = os.path.join(ROOT, 'store')

HOUSE = '''<g>
  <rect x="650" y="262" width="62" height="130" rx="14" fill="#fff"/>
  <path d="M196 528 L512 252 L828 528" fill="none" stroke="#fff" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M288 506 L512 312 L736 506 V778 a50 50 0 0 1 -50 50 H338 a50 50 0 0 1 -50 -50 Z" fill="#fff"/>
  <path d="M404 650 L486 732 L636 568" fill="none" stroke="#2563EB" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/>
</g>'''
DEFS = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F8DFF"/><stop offset="1" stop-color="#1B3FBF"/></linearGradient></defs>'
FULL = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">{DEFS}<rect width="1024" height="1024" rx="232" fill="url(#g)"/><ellipse cx="300" cy="150" rx="420" ry="190" fill="#fff" opacity=".07"/>{HOUSE}</svg>'
SQUARE = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">{DEFS}<rect width="1024" height="1024" fill="url(#g)"/>{HOUSE}</svg>'
FG = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><g transform="translate(512 512) scale(.6) translate(-512 -540)">{HOUSE}</g></svg>'

def render(page, svg):
    page.set_content('<html><body style="margin:0;background:transparent">' + svg + '</body></html>')
    return Image.open(io.BytesIO(page.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': 1024, 'height': 1024}))).convert('RGBA')

def mask(img, kind, size):
    img = img.resize((size, size), Image.LANCZOS)
    m = Image.new('L', (size * 4, size * 4), 0); d = ImageDraw.Draw(m)
    if kind == 'round': d.ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    else: d.rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * .227), fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0)); out.paste(img, (0, 0), m); return out

with sync_playwright() as p:
    br = p.chromium.launch(); page = br.new_page(viewport={'width': 1024, 'height': 1024})
    full = render(page, FULL); square = render(page, SQUARE); fg = render(page, FG); br.close()

os.makedirs(STORE, exist_ok=True)
full.save(os.path.join(STORE, 'icon-1024.png')); full.resize((512, 512), Image.LANCZOS).save(os.path.join(STORE, 'icon-512.png'))
for dens, sz, fsz in (('mdpi', 48, 108), ('hdpi', 72, 162), ('xhdpi', 96, 216), ('xxhdpi', 144, 324), ('xxxhdpi', 192, 432)):
    d = os.path.join(RES, 'mipmap-' + dens); os.makedirs(d, exist_ok=True)
    mask(square, 'rounded', sz).save(os.path.join(d, 'ic_launcher.png'))
    mask(square, 'round', sz).save(os.path.join(d, 'ic_launcher_round.png'))
    d = os.path.join(RES, 'drawable-' + dens); os.makedirs(d, exist_ok=True)
    fg.resize((fsz, fsz), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))
print('icons done')
