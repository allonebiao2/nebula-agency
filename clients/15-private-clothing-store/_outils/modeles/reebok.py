# -*- coding: utf-8 -*-
"""Le socle des Reebok : le mot, l'étoile de la languette, le drapeau, l'étiquette du flanc (redessinés en vecteurs)."""
from nike import *
_E = "M218 85H100Q0 95 0 185Q0 270 100 288H205V232H100Q62 225 62 185Q62 142 105 135H140L110 215H168Z"
MOT = '<g fill-rule="evenodd"><path d="M0 0H175Q248 10 248 80V135Q245 165 222 185L242 220V332H172V225L100 205V155H165Q182 145 182 120V82Q180 65 160 65H64V262H0Z"/><path transform="translate(262 0)" d="' + _E + '"/><path transform="translate(484 0)" d="' + _E + '"/><path d="M708 35H765V90H810Q868 105 868 185Q868 275 800 292H692ZM772 140H795Q808 150 808 185Q808 232 785 236H766Z"/><path d="M945 78H1000Q1055 100 1055 180Q1055 265 995 278H945Q885 260 885 180Q885 95 945 78ZM960 135Q945 145 945 180Q945 215 962 225H978Q995 215 995 180Q995 145 978 135Z"/><path d="M1080 10H1140V130L1192 60H1258L1200 158L1262 270H1196L1140 190V270H1080Z"/></g>'
def mot(coul, fond="none", l=900, marge=20): return svg(1262 + 2 * marge, 332 + 2 * marge, f'<rect width="100%" height="100%" fill="{fond}"/><g fill="{coul}" transform="translate({marge} {marge})">{MOT}</g>', l)
def uk(x, y, w, h, i="a"): return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="0 0 60 36" preserveAspectRatio="none"><rect width="60" height="36" fill="#2b3a7c"/><path d="M0 0L60 36M60 0L0 36" stroke="#f3f3f5" stroke-width="7.5"/><path d="M0 0L60 36M60 0L0 36" stroke="#d2323c" stroke-width="2.6"/><path d="M30 0V36M0 18H60" stroke="#f3f3f5" stroke-width="12"/><path d="M30 0V36M0 18H60" stroke="#d2323c" stroke-width="6.5"/></svg>'
def etoile(trait, plein, cx, cy, r):
    k = r / 98; f = lambda a, p: "".join(("M" if i == 0 else "L") + f"{cx + k * q * np.cos(np.radians(a + b)):.1f} {cy + k * q * np.sin(np.radians(a + b)):.1f}" for i, (q, b) in enumerate(p)) + "Z"; P = [(9, 0), (68, -12.6), (79, -10), (80, -4.5), (98, 0), (80, 4.5), (79, 10), (68, 12.6)]
    return "".join(f'<path d="{f(15 + 30 * i, P)}" fill="{plein if i in (5, 6) else "none"}" stroke="{plein if i in (5, 6) else trait}" stroke-width="{r * .032:.2f}"/>' for i in range(12))
def languette(fond, clair, rouge, or_): return svg(300, 330, f'<rect width="300" height="330" fill="{fond}"/><g fill="{clair}" transform="translate(28 14) scale(.193)">{MOT}</g><text x="272" y="104" font-family="Century Gothic,Futura,Arial" font-size="27" letter-spacing="3" text-anchor="end" fill="{or_}">CLASSIC</text>' + etoile(clair, rouge, 150, 216, 102), 800)
def tourne(c, Q, x, y, a): q = c.poser(Q([(x, y)]))[0]; k = np.radians(a); u, v = c.P[..., 0] - q[0], c.P[..., 1] - q[1]; return u * np.cos(k) + v * np.sin(k), -u * np.sin(k) + v * np.cos(k)
def cadre(u, v, w, h, r=10): x, y = np.abs(u) - w / 2 + r, np.abs(v) - h / 2 + r; return (r - np.hypot(np.maximum(x, 0), np.maximum(y, 0)) - np.minimum(np.maximum(x, y), 0)).astype(F32)
def crampons(c, Q, lim, coul, trous_, prof=6., noir="#101012"):
    """la semelle d'usure sous la ligne `lim`, ses crampons séparés par des vides"""
    X, Y = c.P[..., 0], c.P[..., 1]; L = np.array(Q(lim), float); b = (Y - Pch(*L.T)(np.clip(X, L[0][0], L[-1][0]))).astype(F32); m = np.clip(b + .5, 0, 1); c.teinte(m, coul, "gomme"); c.H -= (2.2 * np.exp(-(b / 2.2) ** 2)).astype(F32); c.C *= (1 - .25 * np.exp(-(b / 2) ** 2))[..., None]
    for x0, x1 in trous_: a, z = Q([(x0, 0), (x1, 0)])[:, 0] if hasattr(Q([(0, 0)]), "shape") else (Q([(x0, 0)])[0][0], Q([(x1, 0)])[0][0]); g = (pas(0, 2, X - a) * pas(0, 2, z - X) * pas(3, 6, b)).astype(F32); c.H -= prof * g; c.teinte(g * .8, noir)
    return b
