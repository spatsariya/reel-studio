---
name: reel-studio
description: >-
  Make short vertical videos (Reels, TikTok, Shorts) with Remotion and HyperFrames, narrated by
  free local Kokoro voices. Use whenever the user wants a reel, short, promo, product ad, app demo,
  explainer, listicle, data or stat video, kinetic text, cinematic title, audiogram or podcast clip;
  wants a voiceover or a choice of voices; or has talking-head footage to caption, cut and cover
  with B-roll, even if they name no tools. Covers picking a video type, script, voice audition,
  music and effects, animation, render and checks.
---

# Reel Studio

Turn an idea or a clip into a finished vertical video: **script, voice, sound, picture, render**.
Everything runs locally. No generation credits and no API keys.

- **Remotion** (`assets/remotion/`): React. Data, captions, footage, long edits.
- **HyperFrames** (`assets/hyperframes/`): HTML, CSS and GSAP. UI, product and scene work, and B-roll for a Remotion edit.
- **Kokoro** (`scripts/voice.py`): voices in seven languages, offline after the first download.

In the commands below, `$SKILL` is this skill's folder.

## Pick a type

| The user wants | Start from | Engine |
|---|---|---|
| A hook, a statement, a quote | `KineticType` | Remotion |
| A number, growth, a comparison | `DataStory` | Remotion |
| A podcast clip or audiogram | `PodcastClip` | Remotion |
| Tips, steps, a countdown | `Listicle` | Remotion |
| An app or feature shown working | `app-demo` | HyperFrames |
| How something works | `explainer` | HyperFrames |
| Mood, story, a trailer line | `cinematic` | HyperFrames |
| A product, launch or offer | `product-ad` | HyperFrames |
| Their own talking footage | `Reel` composition | Remotion, with HyperFrames B-roll |
| Raw multi-take interview | `references/podcast-edit.md` | Remotion |

These are working starting points, not skins. Keep the timing and structure that make a type work,
and give each new video its own palette, typeface and idea drawn from its subject. Two videos for
two brands should not look related.

## Workflow

### 1. Settle the brief
Use what the user already said. Ask, in one go, only for what is missing and matters: the message,
the length, brand colours and fonts, and whether they have footage. If they said "just make it",
choose and say what you chose.

### 2. Write the script
Speech runs at about 2.5 words a second: 7 words for 3 seconds, 25 for 10, 70 for 30. The first
line must make sense with no context. One idea per video. Never invent facts, figures, reviews or
customer quotes. For a loop, let the last line lead back into the first.

### 3. Choose the voice
```bash
python3 $SKILL/scripts/voice.py --list
python3 $SKILL/scripts/voice.py --audition "The opening line" -o out/voices
```
Offer two or three that suit the tone and let the user listen. If they are not choosing, pick one and
name it. Then record:
```bash
python3 $SKILL/scripts/voice.py script.txt -o voice.wav --voice af_heart --speed 1.05
```
This also writes `voice.json` with word times. See `references/voices.md` for casting, blends,
languages and exact word sync.

### 4. Add sound
```bash
python3 $SKILL/scripts/sound.py -o mix.wav --seconds 10 --mood punchy --voice voice.wav --voice-at 0.1 \
  --fx whoosh@0 pop@1.4 chime@8.9
```
The bed is original, ducks under the voice and lands near -14 LUFS. Put each effect on something the
viewer sees happen. The command stops if the voice is longer than the video.

### 5. Build the picture
Copy the engine folder into the user's project and never edit it inside the skill.
- Remotion: `references/remotion.md`
- HyperFrames: `references/hyperframes.md`
- Footage and B-roll choices: `references/broll.md`
- Captions: `references/captions.md`

### 6. Check, then render
Pull stills before the full render, at the first frame, each spoken beat and the last frame. Look at
them. Then render, and check the finished file's length, size and sound.

## What makes these work

- **Frame one is the cover.** Something readable is already there; never fade in from empty.
- **Motion lands on words.** Take times from `voice.json`, not from guesses.
- **Show it, don't label it.** "Cut the pauses" should visibly close the gaps.
- **One idea on screen at a time,** in type large enough for a phone: 90 px or more for anything that matters.
- **Safe area on 1080x1920:** keep key content inside x 60 to 960, y 220 to 1600. App buttons cover the rest.
- **Hold the ending** for half a second, or make it join the start.
- **Real work only.** No fake reviews, invented statistics or imitation of a real brand.
- **Rights.** Use footage, logos and fonts the user may use. Say when a voice is synthetic if the user asks, and never present it as a real named person.

## Setup

`bash $SKILL/scripts/setup.sh` checks for Node 22.19+, Python 3.10+ and ffmpeg, and installs the Python packages.
