# -*- coding: utf-8 -*-
"""PCS. · une seule chaussure par vue, à partir des photos de la PAIRE d'Eliézer.

    python clients/15-private-clothing-store/_outils/isoler.py

La paire se chevauche sur quatre photos : le contour de la chaussure de devant est tracé à la main (relevé sur une
grille, agrandie 1,9 fois), puis croisé avec le masque BiRefNet. Le ressort d'embauchoir est effacé : il n'est pas vendu.
MAN = pied gauche, HUE = pied droit. Sorties : _sources/nmd-hue-man/vues/<man|hue>-<profil|34|face|dos>.png"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.stdout.reconfigure(encoding="utf-8")
S = Path(__file__).resolve().parents[1] / "_sources" / "nmd-hue-man"
V = S / "vues"; V.mkdir(exist_ok=True)
K = 1.9


def pts(liste, dx, dy, y0=0):
    return [(x / K + dx, (y - y0) / K + dy) for x, y in liste]


VUES = {
    "man-profil": ("3-profil-gauche", pts([(32,612),(38,585),(52,555),(70,530),(107,497),(160,470),(215,447),(270,430),(330,425),(380,418),(430,392),(480,358),(535,325),(580,308),(584,290),(592,272),(640,238),(690,222),(722,190),(745,162),(770,149),(797,152),(812,175),(828,215),(839,255),(841,300),(870,315),(950,332),(1000,334),(1050,318),(1078,290),(1092,238),(1108,220),(1145,217),(1172,232),(1186,262),(1187,330),(1195,420),(1230,470),(1255,530),(1275,560),(1295,620),(1301,690),(1285,740),(1240,777),(1180,797),(1050,811),(850,810),(700,822),(560,840),(420,853),(300,847),(235,824),(150,782),(90,732),(50,682),(35,642)], 20, 380),
                   [pts([(832,292),(880,296),(960,306),(1040,352),(1098,432),(1068,442),(1010,386),(940,346),(832,340)], 20, 380)]),
    "hue-profil": ("4-profil-droit", pts([(1141,1500),(1127,1455),(1100,1415),(1060,1398),(1000,1368),(940,1346),(860,1308),(780,1282),(725,1243),(660,1228),(605,1213),(602,1190),(560,1170),(510,1158),(485,1128),(450,1104),(425,1106),(410,1140),(394,1185),(384,1230),(383,1246),(330,1243),(290,1230),(240,1204),(212,1172),(190,1146),(158,1143),(132,1162),(121,1190),(120,1220),(126,1262),(120,1300),(85,1335),(68,1390),(64,1412),(40,1460),(32,1520),(45,1562),(85,1602),(170,1627),(300,1637),(430,1642),(540,1662),(650,1682),(760,1690),(880,1690),(950,1672),(1050,1622),(1110,1572),(1137,1532)], 100, 380, 893),
                   [pts([(400,1264),(340,1268),(270,1290),(205,1338),(232,1346),(290,1312),(345,1303),(405,1303)], 100, 380, 893)]),
    "man-34": ("1-trois-quarts-gauche", pts([(37,570),(45,530),(70,492),(105,470),(150,463),(200,443),(262,424),(330,412),(385,392),(430,372),(480,343),(530,325),(570,318),(570,297),(585,283),(620,272),(650,254),(688,248),(712,232),(740,213),(772,201),(795,197),(808,215),(826,270),(834,330),(832,356),(870,372),(930,377),(985,368),(1025,342),(1050,305),(1068,280),(1100,272),(1140,278),(1165,300),(1173,340),(1160,400),(1145,440),(1147,470),(1170,505),(1183,570),(1190,600),(1196,660),(1190,722),(1160,768),(1100,792),(980,802),(850,793),(700,797),(560,807),(450,817),(340,810),(240,777),(150,727),(80,677),(45,622)], 70, 360),
               [pts([(822,350),(870,356),(930,382),(990,430),(1045,484),(1012,492),(960,446),(900,402),(822,392)], 70, 360)]),
    "hue-34": ("2-trois-quarts-droit", pts([(1088,1555),(1082,1520),(1060,1488),(1020,1453),(975,1423),(900,1405),(866,1397),(830,1380),(796,1358),(745,1322),(706,1296),(640,1276),(588,1262),(574,1236),(548,1212),(518,1194),(498,1168),(472,1120),(442,1108),(415,1120),(385,1163),(355,1208),(346,1222),(310,1198),(270,1172),(248,1130),(232,1098),(190,1093),(150,1118),(133,1160),(137,1215),(110,1260),(85,1310),(78,1340),(50,1390),(41,1440),(60,1492),(110,1532),(190,1562),(330,1587),(450,1632),(560,1682),(680,1717),(800,1732),(900,1717),(1000,1682),(1060,1632),(1086,1590)], 20, 330, 855),
               [pts([(360,1288),(300,1288),(190,1292),(190,1322),(300,1328),(360,1326)], 20, 330, 855)]),
}
MOITIES = {   # vues où les deux chaussures sont séparées : une moitié d'image (x), masque BiRefNet, ressort à effacer
    "man-dos": ("6-talons", (0, 395), [[(196, 545), (206, 480), (222, 470), (242, 478), (236, 500), (232, 552)]]),
    "hue-dos": ("6-talons", (395, 750), [[(512, 446), (530, 440), (560, 458), (584, 490), (590, 540), (556, 542), (548, 500), (520, 470)]]),
    "hue-face": ("7-dessus-face", (0, 345), []),
    "man-face": ("7-dessus-face", (345, 750), []),
}


def remplir(im, polys):
    if not polys:
        return im
    m = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon(p, fill=255)
    a = cv2.inpaint(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR), np.array(m.filter(ImageFilter.MaxFilter(3))), 7, cv2.INPAINT_TELEA)
    return Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))


def composante(a):
    """La plus grande tache seulement : le fond oublié par BiRefNet part."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 110).astype(np.uint8))
    g = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    ok = cv2.dilate((lab == g).astype(np.uint8), np.ones((3, 3)))
    return np.where(ok > 0, a, 0).astype(np.uint8)


def poser(nom, im, a):
    x0, y0, x1, y1 = Image.fromarray(a).getbbox()
    r = im.convert("RGBA"); r.putalpha(Image.fromarray(a))
    r = r.crop((x0, y0, x1, y1)); r.save(V / f"{nom}.png")
    (V / f"{nom}.txt").write_text(f"{x0} {y0} {x1} {y1}", encoding="utf-8")   # la place dans la photo d'origine
    print(nom, r.size)


for nom, (photo, poly, ressorts) in VUES.items():
    im = Image.open(S / f"{photo}.jpg").convert("RGB")
    b = np.array(Image.open(S / "masques" / f"{photo}.png")).astype(np.float32) / 255
    g = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(g).polygon([(x * 4, y * 4) for x, y in poly], fill=255)
    g = np.array(g.resize(im.size, Image.LANCZOS)).astype(np.float32) / 255
    b = np.clip((b - .45) / .4, 0, 1)
    poser(nom, remplir(im, ressorts), composante((g * b * 255).astype(np.uint8)))
for nom, (photo, (x0, x1), ressorts) in MOITIES.items():
    im = Image.open(S / f"{photo}.jpg").convert("RGB")
    b = np.array(Image.open(S / "masques" / f"{photo}.png")).astype(np.float32) / 255
    b = np.clip((b - .45) / .4, 0, 1); b[:, :x0] = 0; b[:, x1:] = 0
    poser(nom, remplir(im, ressorts), composante((b * 255).astype(np.uint8)))
P = Image.new("RGB", (1840, 1000), (205, 205, 205))
for i, n in enumerate(["man-profil", "man-34", "man-face", "man-dos", "hue-profil", "hue-34", "hue-face", "hue-dos"]):
    r = Image.open(V / f"{n}.png"); r.thumbnail((440, 480)); P.paste(r, ((i % 4) * 460 + 10, (i // 4) * 500 + 10), r)
P.save(V / "_planche.jpg", quality=90)
