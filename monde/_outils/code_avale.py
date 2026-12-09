"""Trouve du CODE avalé par un commentaire // (né le 2026-12-08 : deux fois dans la même journée, un commentaire
inséré au milieu d'une ligne a fait disparaître le plafond, puis la sonde de reflets). `node --check` ne le voit pas :
du code commenté reste valide.

    python monde/_outils/code_avale.py page.html [autre.js ...]     → sortie 1 s'il trouve un cas suspect
"""
import re
import sys
from pathlib import Path

# après un //, ces motifs ressemblent à du code et non à du français
MOTIFS = [
    r"\b(scene|g|r|cam|comptoir|fondArche|e|a|l)\.(add|position|rotation|set|render)\b",
    r";\s*(const|let|var|function|if|for)\b",
    r"\bnew THREE\.",
    r"\)\s*;\s*[a-zA-Z_$][\w$.]*\s*(=|\()",
    r"\b(if|for|while)\s*\(",                       # 09/12 : « ... seul if (mat.map) ... }); » avalé
    r"\}\s*\)\s*;\s*$",                               # une fin de bloc JS au bout du commentaire
]


def commentaire(ligne):
    """Le texte après le premier // qui n'est pas dans une adresse (https://) ni une expression rationnelle."""
    i = 0
    while True:
        i = ligne.find("//", i)
        if i < 0:
            return None
        avant = ligne[i - 1] if i else " "
        if avant not in ":'\"`\\/":
            return ligne[i + 2:]
        i += 2


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    trouve = 0
    for chemin in sys.argv[1:]:
        for n, ligne in enumerate(Path(chemin).read_text(encoding="utf-8").splitlines(), 1):
            c = commentaire(ligne)
            if c is None:
                continue
            if any(re.search(x, c) for x in MOTIFS):
                trouve += 1
                print(f"⚠️  {chemin}:{n} : du code semble commenté → {c.strip()[:110]}")
    print("✅ aucun code avalé" if not trouve else f"→ {trouve} ligne(s) à regarder")
    sys.exit(1 if trouve else 0)


if __name__ == "__main__":
    main()
