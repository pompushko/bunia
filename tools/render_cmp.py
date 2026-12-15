#!/usr/bin/env python3
"""Сравнение отрисовки мира: Phaser (слои) против старого холста cv (#nophaser) в одной сборке, на одинаковых часах.

  python3 tools/render_cmp.py                 # все сцены
  python3 tools/render_cmp.py js_box js_vac   # выбранные

Снимки, пары и карты отличий (красным) — в ../shots/cmp (вне репозитория). Норма: отличаются только границы
в 1 экранный пиксель (дробный зум) и кадр анимации, то есть единицы процентов. Нужны playwright, pillow, numpy.
Сцены js_* ставят Буню рядом с объектом через __bunia.dbg(); у пылесоса путь случайный — сравнивай глазами.
"""
import sys,pathlib,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent;url=(root/'Bunia/Game/index.html').as_uri()
out=root.parent/'shots/cmp';out.mkdir(parents=True,exist_ok=True)
CF=[('c1001','seed=1001&mode=classic&season=none&ev=none',2000,'',(390,844)),
    ('own_night_ny','seed=1001&mode=owners&season=ny&ev=night',3000,'',(390,844)),
    ('vac_hw','seed=2024&mode=classic&season=hw&ev=vac',4000,'',(390,844)),
    ('nb_bell_val','seed=3003&mode=nb&season=val&ev=bell',7000,'',(390,844)),
    ('walk_mar','seed=1500&mode=classic&season=mar&ev=none',1500,'ArrowRight:1200,Space,ArrowUp:500,Space',(390,844)),
    ('land_own','seed=4321&mode=owners&season=none&ev=none',3000,'',(844,390)),
    ('small_ny','seed=777&mode=classic&season=ny&ev=none',2000,'ArrowLeft:900',(320,568)),
    ('js_vac','seed=2024&mode=classic&season=hw&ev=vac',4000,'js:var d=__bunia.dbg();if(d.VAC){d.B.x=d.VAC.x-1.6;d.B.z=d.VAC.z}',(390,844)),
    ('js_box','seed=3003&mode=classic&season=val&ev=bell',7000,'js:var d=__bunia.dbg();if(d.BOX){d.B.x=d.BOX.x-1.6;d.B.z=d.BOX.z}',(390,844)),
    ('js_owner','seed=4321&mode=owners&season=none&ev=none',3000,'js:var d=__bunia.dbg();d.B.x=d.O.x-1.5;d.B.z=d.O.z+.5',(390,844)),
    ('js_sleeper','seed=1001&mode=owners&season=ny&ev=night',3000,'js:var d=__bunia.dbg();d.B.x=d.O.x-1.2;d.B.z=d.O.z+.8',(390,844)),
    ('js_liz','seed=1001&mode=classic&season=ny&ev=none',2000,'js:var d=__bunia.dbg();d.B.x=d.L.x-1.2;d.B.z=d.L.z+.6',(390,844)),
    ('js_garland','seed=1001&mode=classic&season=ny&ev=none',2000,'js:var d=__bunia.dbg();d.B.z=-7.2',(390,844))]
if len(sys.argv)>1:CF=[c for c in CF if c[0] in sys.argv[1:]]
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    for name,h,wait,walk,(w,hh) in CF:
        imgs=[]
        for tag in ('','&nophaser'):
            pg=b.new_page(viewport={'width':w,'height':hh},device_scale_factor=2);pg.on('pageerror',lambda e:errs.append(f'{name}{tag}: {e}'))
            pg.clock.install(time=1765800000000)
            pg.goto(url+'#test&'+h+tag);pg.clock.run_for(wait)
            for st in (filter(None,walk.split(',')) if not walk.startswith('js:') else [walk]):
                k,_,ms=st.partition(':')
                if k=='js':pg.evaluate(ms);pg.clock.run_for(1500);continue
                if ms:pg.keyboard.down(k);pg.clock.run_for(int(ms));pg.keyboard.up(k)
                else:pg.keyboard.press(k);pg.clock.run_for(300)
            pg.clock.run_for(200)
            f=out/f'{name}{"_np" if tag else ""}.png';pg.screenshot(path=str(f));pg.close()
            imgs.append(np.asarray(Image.open(f).convert('RGB')).astype(int))
        d=np.abs(imgs[0]-imgs[1]).sum(2)>30
        Image.fromarray(np.where(d[...,None],[255,0,0],imgs[0]//3).astype('uint8')).save(out/f'{name}_diff.png')
        print(f'{name:14s} отличается {d.mean()*100:.2f}% пикселей')
    b.close()
print('Ошибки JS:',errs or 'нет')
