# Weekly batch runbook

Run once a week (Monday). Goal: 7 new episodes for TikTok @casualscrolling25,
approved by Connor, then scheduled in Buffer for Thu..Wed of the coming week.

## Fixed IDs
- Buffer organization: `6b103314b5667c16d669b9b0` ("My organization", Europe/London)
- Buffer TikTok channel: `6b1035148541f09ecb1dd3cc` (casualscrolling25)
- Media repo (PUBLIC, Buffer downloads from it): `connordavies200409-tech/shorts-media`
  video URL form: `https://raw.githubusercontent.com/connordavies200409-tech/shorts-media/main/videos/<file>.mp4`
- Engine repo (private): `connordavies200409-tech/shorts-engine` (this repo)

## Setup in a fresh session
```
pip install --break-system-packages kokoro-onnx soundfile playwright pillow
mkdir -p models && cd models
curl -sLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -sLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd ../web && npm i && cd ..
```
Paths in tts.py / mix.py / render.py / build.sh assume the project lives at /home/claude/proj:
clone or symlink it there (`ln -s <clone> /home/claude/proj`). Chrome is at /usr/bin/google-chrome
(if missing: `python3 -m playwright install chromium` and change executable_path in render.py).

## Sound (since 3 Dec 2026)
Connor adds a TikTok sound in the TikTok app on every post: https://www.tiktok.com/t/ZP95jKNYXoH8r-T26sI/
So: videos are built WITHOUT the background music loop (mix.py MUSIC_GAIN defaults to 0; voice + SFX only),
and Buffer posts are REMINDERS (schedulingType "notification"), not automatic: at post time Buffer pings his
phone, TikTok opens with the video + caption, he adds the sound and posts. Remind him of the sound link in the
approval message.

## Steps
1. **Learn from last week.** Buffer `list_posts` (status sent, includeMetrics) for the channel. Note which
   episodes/times did best. Keep `schedule.json` slots unless one time clearly under-performs for 2+ weeks;
   then move that day's slot by an hour toward the better-performing times. Record changes in schedule.json.
2. **Write 7 new episodes** (epN numbering continues). Follow ENGINE.md: second-person drunk/geeked
   scenario, 3-4 absurd escalation beats, gag cards, deadpan punchline, callbacks to the fridge / Gary /
   flatmate. 1-2 swears per video (spoken; caption shows F*CKING). Do not repeat a premise already used
   (see eps/*/script.py). Each script.py needs LINES, HIGHLIGHT (plain uppercase words, no punctuation),
   SFX, POST{title, caption}. Captions: short lowercase joke + emoji + ~8 hashtags.
3. **Build each**: `python3 tts.py epN`, write `web/episodes/epN.js`, `./build.sh epN stills`,
   `python3 sheet.py epN`, LOOK at the sheet and fix framing, then `./build.sh epN`.
   Review a 1 fps contact sheet of final.mp4 before moving on.
4. **Push**: copy finals into shorts-media/videos/ as `<order>_<MM-DD>_<slug>.mp4`, commit, push.
   Commit the new episode sources to shorts-engine and push.
5. **Ask for approval**: send Connor all 7 files (SendUserFile) + the date/time/caption table, and ask
   "Approve all 7?". Do NOT schedule anything until he explicitly approves in this session.
   If he asks for changes, make them, re-push, and ask again.
6. **Schedule** (after approval only): Buffer `create_post` per video, channelId above,
   schedulingType notification (reminder, so Connor can add the sound), mode customScheduled, dueAt with +00:00 (GMT) or +01:00 (BST),
   assets [{video:{url, metadata:{thumbnailOffset}}}], metadata {tiktok:{isAiGenerated:true}}.
   Free plan holds max 10 scheduled posts: check `list_posts` status scheduled first.
7. Report back: what got scheduled and when, and last week's numbers in one or two lines.
