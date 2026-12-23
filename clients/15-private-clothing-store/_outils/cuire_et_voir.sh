#!/bin/bash
# cuit les deux chaussures en parallèle, puis les photographie : bash cuire_et_voir.sh [taille]
cd "$(dirname "$0")"; T=../_sources/nmd-hue-man/3d; SP="C:/Users/USER/AppData/Local/Temp/claude/s/578957048468/scratchpad"
for p in hue man; do (timeout 100 python peau.py cuire $p ${1:-1024} > $T/_$p.log 2>&1; tail -1 $T/_$p.log; timeout 60 python tourner.py $T/$p-peau.glb $SP/$p-peau.jpg 12 $2) & done; wait
