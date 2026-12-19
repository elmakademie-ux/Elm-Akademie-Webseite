#!/bin/bash
# Erzeugt public/clips/figur_lang.mp4 (152 s) aus der nahtlosen 7-s-Schleife loop7.mp4
cd "$(dirname "$0")/public/clips"
ffmpeg -y -stream_loop 22 -i loop7.mp4 -t 152 -c:v libx264 -crf 16 -preset fast -an figur_lang.mp4
