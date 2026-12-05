"""Pomoćne funkcije za plan kadrova (episodes/<ep>/plan.py: `from planlib import *`).
Svaki kadar ima "at" = fraza iz teksta scene gde počinje. Dodatne opcije za sve: tr ('slide'|'zoom'|'up'|'fade'|'glitch'),
ann=[{kind:'circle'|'underline'|'arrow', x,y,w,h, cue}], pullCue (kamera unazad), typing=True (kinetic kuca tekst),
linije: {"t": "...", "c": "red", "ul": "fraza"} = podvlačenje na reč. Pravila: docs/PLAYBOOK.md
"""
import os
EP_IMG = os.environ.get("EP_IMG", "e02")
I = lambda n: f"img/{EP_IMG}/{n}"
WC = "Photo: Wikimedia Commons"
W = ("en.wikipedia.org", "")


def P(at, src, layout="full", label=None, credit=WC, lines=None, **k):
    return dict(type="photo", at=at, src=I(src), layout=layout, label=label, credit=credit if label else None,
                lines=[{"t": l} if isinstance(l, str) else l for l in (lines or [])] or None, **k)


def R(t):  # crvena linija
    return {"t": t, "c": "red"}


def G(t):
    return {"t": t, "c": "green"}


def SN(at, sid, m0, m1, bg=None, site="en.wikipedia.org", page="Jensen Huang scandal", tag=None, **k):
    return dict(type="snap", at=at, id=sid, mark=[m0, m1], bg=I(bg) if bg else None, site=site, page=page, tag=tag, **k)


def K(at, *lines, bg=None, sub=None, size=None, align=None, tag=None, **x):
    return dict(**x, type="kinetic", at=at, lines=[{"t": l} if isinstance(l, str) else l for l in lines], bg=I(bg) if bg else None,
                sub=sub, size=size, align=align, tag=tag)


def ST(at, value, label, sub=None, prefix="", suffix="", decimals=0, color="green", bg=None, over=None, tag=None, size=None, **x):
    return dict(**x, type="stat", at=at, value=value, label=label, sub=sub, prefix=prefix, suffix=suffix, decimals=decimals,
                color=color, bg=I(bg) if bg else None, over=over, tag=tag, size=size)


def Q(at, text, who, role, img, credit=None, hl=None, tag=None, size=None, **x):
    return dict(**x, type="quote", at=at, text=text, who=who, role=role, img=I(img) if img else None, credit=credit, hl=hl, tag=tag, size=size)


def CH(num, title, bg, pos=None, **x):
    return dict(**x, type="chapter", at=None, num=num, title=title, bg=I(bg), pos=pos)


def GR(at, items, title=None, bg=None, tag=None, **x):
    return dict(**x, type="grid", at=at, title=title, bg=I(bg) if bg else None, tag=tag,
                items=[dict(img=I(i[0]), label=i[1], sub=(i[2] if len(i) > 2 else None), atCue=(i[3] if len(i) > 3 else None)) for i in items])


def TL(at, items, title=None, tag=None, **x):
    return dict(**x, type="timeline", at=at, title=title, tag=tag, items=[dict(d=i[0], t=i[1], c=(i[2] if len(i) > 2 else None), atCue=(i[3] if len(i) > 3 else None)) for i in items])


def FL(at, nodes, title=None, note=None, dashed=None, bg=None, tag=None, **x):
    return dict(**x, type="flow", at=at, title=title, note=note, dashed=dashed or [], bg=I(bg) if bg else None, tag=tag,
                nodes=[dict(t=n[0], sub=n[1], img=I(n[2]) if n[2] else None, c=(n[3] if len(n) > 3 else None)) for n in nodes])


def VS(at, a, b, second=None, tag=None, **x):
    fix = lambda d: {**d, "img": I(d["img"]) if d.get("img") else None}
    return dict(**x, type="versus", at=at, a=fix(a), b=fix(b), secondCue=second, tag=tag)


def DV(at, stamp, stampCue=None, note="ILLUSTRATION · GENERIC DEVICES", **x):
    return dict(**x, type="devices", at=at, imgs=[I("smartphone.jpg"), I("laptop.jpg")], stamp=stamp, stampCue=stampCue, note=note)


def DS(at, name, rows, stamp=None, kicker="PROOF MODE FILE", photoNote="", bg=None, img="alice.jpg", **x):
    return dict(**x, type="dossier", at=at, name=name, rows=rows, stamp=stamp, kicker=kicker, photoNote=photoNote, bg=I(bg) if bg else None, img=I(img) if img else None)


def CHART(at, data, xt=None, events=None, title=None, sub=None, drawCue=None, tag=None, **x):
    """events: [(index, tekst, cue)] -> vertikalna linija + natpis na reč"""
    return dict(**x, type="chart", at=at, data=data, xt=xt, title=title, sub=sub, drawCue=drawCue, tag=tag,
                items=[dict(i=e[0], t=e[1], atCue=(e[2] if len(e) > 2 else None)) for e in (events or [])])


TEC = dict(site="techpolicy.press", page="Transcript: Senate Banking hearing, Dec 3")



# ---------- novi kadrovi (2026-12-05): sve "...At" vrednosti su reči iz teksta scene ("reč" ili "reč#2" = drugo pojavljivanje) ----------
import json as _json
_SN = None


def _snaps():
    global _SN
    if _SN is None:
        _SN = _json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "img", EP_IMG + "s", "snaps.json")))
    return _SN


def L(t, at=None, c=None):
    """linija teksta koja se pojavi na izgovorenu reč"""
    return {k: v for k, v in dict(t=t, inAt=at, c=c).items() if v is not None}


def CARD(name, img, at, say=None, quote=None, role=None, kicker=None, c="green", hl=None, stamp=None, stampAt=None, side=None, pos=None, plain=None):
    """plain=True: prepričano (bez navodnika, samo crta) - za izjave koje nisu doslovni citat"""
    return {k: v for k, v in dict(name=name, img=I(img) if img else None, inAt=at, sayAt=say, quote=quote, role=role, kicker=kicker, c=c, hl=hl,
                                   stamp=stamp, stampAt=stampAt, side=side, pos=pos, plain=plain).items() if v is not None}


def TALK(at, *cards, title=None, bg=None, **x):
    return dict(**x, type="talk", at=at, cards=list(cards), title=title, bg=I(bg) if bg else None)


def PIN(n, ll, at=None, c=None, sub=None, img=None, lx=None, ly=None):
    return {k: v for k, v in dict(n=n, ll=ll, inAt=at, c=c, sub=sub, img=I(img) if img else None, lx=lx, ly=ly).items() if v is not None}


def ROUTE(a, b, at=None, c=None, t=None, dash=None, bend=None):
    return {k: v for k, v in dict(a=a, b=b, inAt=at, c=c, t=t, dash=dash, bend=bend).items() if v is not None}


def MAPV(at, views, pins=(), routes=(), hl=(), title=None, sub=None, **x):
    """views: [(lon, lat, zoom, cue|None)]  zoom 1 = ceo svet"""
    return dict(**x, type="map", at=at, title=title, sub=sub, pins=list(pins), routes=list(routes),
                hl=[{"n": h[0], "inAt": h[1], **({"c": h[2]} if len(h) > 2 else {})} for h in hl],
                views=[{k: v for k, v in dict(c=[v[0], v[1]], z=v[2], at=(v[3] if len(v) > 3 else None)).items() if v is not None} for v in views])


def CI(src, at=None, label=None, **k):
    """stavka kolaža: 'ime.jpg' (fotografija epizode) ili 's_xxx' (isečak)"""
    if src.endswith((".jpg", ".png")):
        d = dict(src=I(src))
    else:
        sn = _snaps()[src]; d = dict(src=f"img/{EP_IMG}s/{src}.png", ar=round(min(0.75, max(0.22, sn["h"] / sn["w"])), 3))
    return {**d, **{kk: v for kk, v in dict(inAt=at, label=label, **k).items() if v is not None}}


def COL(at, *items, title=None, bg=None, tag=None, **x):
    return dict(**x, type="collage", at=at, items=list(items), title=title, bg=I(bg) if bg else None, tag=tag)


def FOC(at, src, steps, site=None, bg=None, tag=None, **x):
    """zum na detalj: src = 's_xxx' (isečak) ili slika; steps: [(x, y, w, h, cue, natpis)] u delovima slike 0..1"""
    if src.endswith((".jpg", ".png")):
        d = dict(src=I(src)); sn = None
    else:
        sn = _snaps()[src]; d = dict(src=f"img/{EP_IMG}s/{src}.png", iw=sn["w"], ih=sn["h"])
    st2 = []
    for s in steps:   # ("mark", cue, natpis) = okvir oko obeleženog dela isečka
        if s[0] == "mark" and sn:
            ms = sn["marks"]; x0 = min(m["x"] for m in ms); y0 = min(m["y"] for m in ms)
            x1 = max(m["x"] + m["w"] for m in ms); y1 = max(m["y"] + m["h"] for m in ms)
            s = (max(0, x0 / sn["w"] - 0.01), max(0, y0 / sn["h"] - 0.02), min(1, (x1 - x0) / sn["w"] + 0.02), min(1, (y1 - y0) / sn["h"] + 0.04)) + tuple(s[1:])
        st2.append(s)
    steps = st2
    return dict(**x, **d, type="focus", at=at, site=site, bg=I(bg) if bg else None, tag=tag,
                steps=[{k: v for k, v in dict(x=s[0], y=s[1], w=s[2], h=s[3], inAt=s[4], label=(s[5] if len(s) > 5 else None)).items() if v is not None} for s in steps])


def LST(at, items, title=None, img=None, icon=None, bg=None, tag=None, **x):
    """items: [(tekst, cue[, ikona 'x'|'check'|'dot'|'num'[, sub]])]"""
    return dict(**x, type="list", at=at, title=title, img=I(img) if img else None, icon=icon, bg=I(bg) if bg else None, tag=tag,
                items=[{k: v for k, v in dict(t=i[0], inAt=i[1], icon=(i[2] if len(i) > 2 else None), sub=(i[3] if len(i) > 3 else None)).items() if v is not None} for i in items])


def PAN(at, items, title=None, **x):
    """items: [(slika, natpis, cue[, sub[, boja]])]"""
    return dict(**x, type="panels", at=at, title=title,
                items=[{k: v for k, v in dict(img=I(i[0]), label=i[1], inAt=i[2], sub=(i[3] if len(i) > 3 else None), c=(i[4] if len(i) > 4 else None)).items() if v is not None} for i in items])


def LT(name, role=None, at=None):
    """natpis sa imenom (lower third) za bilo koji kadar: P(..., lt=LT('Marco Rubio', 'Secretary of State', 'Rubio'))"""
    return {k: v for k, v in dict(name=name, role=role, inAt=at).items() if v is not None}


def ROW(k, v, at=None):
    return {kk: vv for kk, vv in dict(k=k, v=v, inAt=at).items() if vv is not None}


# ---- nove animacije 2026-12-05 (PLAYBOOK §13) ----
def PLACE(t, d=None, at=None):
    """mesto i datum gore levo, otkucava se: P(..., place=PLACE('Santa Clara, California', 'June 2, 2025', 'Santa'))"""
    return {k: v for k, v in dict(t=t, d=d, inAt=at).items() if v is not None}


def DEPTH(at, src, cut, lines=None, side="left", cutX=None, cutH=None, **x):
    """2.5D: pozadinska fotografija + isečena osoba (PNG preko rembg) ispred; tekst sa strane 'side'.
    Isečak: py -3.12 -c "from rembg import remove;from PIL import Image;remove(Image.open('a.jpg')).save('a_cut.png')" """
    return dict(**x, type="depth", at=at, src=I(src), cut=I(cut), side=side, cutX=cutX, cutH=cutH,
                lines=[{"t": l} if isinstance(l, str) else l for l in lines] if lines else None)


def ART(at, sid, quote, quoteAt, site=None, cut=None, **x):
    """članak u 3D + traka sa citatom (tačna rečenica iz članka!) na izgovorenu reč; sid = 's_xxx' isečak"""
    sn = _snaps()[sid]
    return dict(**x, type="article", at=at, src=f"img/{EP_IMG}s/{sid}.png", ar=round(min(0.75, max(0.3, sn["h"] / sn["w"])), 3),
                quote=quote, quoteAt=quoteAt, site=site, cut=I(cut) if cut else None)


def BI(src, label=None, at=None, **k):
    """polaroid na tabli"""
    return {kk: v for kk, v in dict(src=I(src), label=label, inAt=at, **k).items() if v is not None}


def LINK(a, b, at=None, label=None):
    """crveni konac od polaroida a do b (indeksi), iscrta se na reč"""
    return {k: v for k, v in dict(a=a, b=b, inAt=at, label=label).items() if v is not None}


def BOARD(at, items, links=(), title=None, bg=None, **x):
    return dict(**x, type="board", at=at, items=list(items), links=list(links), title=title, bg=I(bg) if bg else None)


def YEAR(at, year, fromYear=None, sub=None, subAt=None, bg=None, **x):
    """velika godina (narandžasti sjaj), broji od fromYear; podnaslov na reč"""
    return dict(**x, type="year", at=at, year=year, fromYear=fromYear, sub=sub, subAt=subAt, bg=I(bg) if bg else None)
