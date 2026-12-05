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


def DS(at, name, rows, stamp=None, kicker="PROOF MODE FILE", photoNote="", bg=None, img="alice.jpg"):
    return dict(type="dossier", at=at, name=name, rows=rows, stamp=stamp, kicker=kicker, photoNote=photoNote, bg=I(bg) if bg else None, img=I(img) if img else None)


def CHART(at, data, xt=None, events=None, title=None, sub=None, drawCue=None, tag=None, **x):
    """events: [(index, tekst, cue)] -> vertikalna linija + natpis na reč"""
    return dict(**x, type="chart", at=at, data=data, xt=xt, title=title, sub=sub, drawCue=drawCue, tag=tag,
                items=[dict(i=e[0], t=e[1], atCue=(e[2] if len(e) > 2 else None)) for e in (events or [])])


TEC = dict(site="techpolicy.press", page="Transcript: Senate Banking hearing, Dec 3")

