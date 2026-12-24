#!/bin/bash
# bash cuire.sh marche rue …  : modèle (deux mondes à la fois), compresse, assemble.   PAS=1.7 devant pour un brouillon
cd "$(dirname "$0")/mondes"; printf "%s\n" "$@" | xargs -P 2 -I{} python {}.py; cd ..; node compresser.mjs "$@"; python sols.py; node construire.mjs
