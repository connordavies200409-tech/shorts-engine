#!/bin/bash
# usage: build.sh EP [stills]
set -e
EP=$1; D=/home/claude/proj/eps/$EP
cd /home/claude/proj
pgrep -f "http.server 8765" >/dev/null || (cd web && nohup python3 -m http.server 8765 --bind 127.0.0.1 >/tmp/http.log 2>&1 &)
sleep 0.5
if [ "$2" == "stills" ]; then python3 render.py $EP stills 2>&1 | grep -v "GL Driver\|404"; exit 0; fi
rm -f $D/shots/*.mp4
python3 render.py $EP shots 2>&1 | grep -v "GL Driver\|404" | tail -1
python3 mix.py $EP
ls $D/shots/*.mp4 | sort | sed "s/^/file '/; s/$/'/" > $D/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $D/list.txt -c copy $D/video_only.mp4
ffmpeg -y -v error -i $D/video_only.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $D/final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/final.mp4
