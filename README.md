![Reel Studio: describe a video, and Claude writes it, voices it, animates it and renders it](samples/banner.png)

# Reel Studio

A skill for Claude Code that turns a sentence into a finished vertical video for Reels, TikTok and Shorts.

- **Animated with code.** [Remotion](https://www.remotion.dev) for text, data and footage. [HyperFrames](https://github.com/heygen-com/hyperframes) for app, product and scene videos.
- **Narrated on your computer.** [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) voices in seven languages, with no API key and no cost per use.
- **Scored from scratch.** Music and sound effects are synthesized by the skill, so there are no tracks to license.

[Install](#install) · [Make a video](#make-a-video) · [Voices](#voices) · [Your own footage](#use-your-own-footage) · [Troubleshooting](#troubleshooting)

## What it makes

Eight starting points, each shown as a 3 second sample. Click one to open the video with sound.

| Kinetic type | Data story | Podcast clip | Listicle |
|:---:|:---:|:---:|:---:|
| [<img src="samples/gif/01-kinetic-type.gif" width="190" alt="The words Stop scrolling, this took one prompt, filling the screen as they are spoken">](samples/01-kinetic-type.mp4) | [<img src="samples/gif/02-data-story.gif" width="190" alt="A curve and a number climbing together to 37.8 times">](samples/02-data-story.mp4) | [<img src="samples/gif/03-podcast-clip.gif" width="190" alt="Two illustrated podcast hosts with a caption between them">](samples/03-podcast-clip.mp4) | [<img src="samples/gif/04-listicle.gif" width="190" alt="Three editing tips, each acted out by its graphic">](samples/04-listicle.mp4) |
| Hooks and statements | Numbers and growth | Audiograms and interviews | Tips and steps |
| Remotion | Remotion | Remotion | Remotion |

| App demo | Explainer | Cinematic | Product ad |
|:---:|:---:|:---:|:---:|
| [<img src="samples/gif/05-app-demo.gif" width="190" alt="A tap in a running app fills the daily goal ring">](samples/05-app-demo.mp4) | [<img src="samples/gif/06-explainer.gif" width="190" alt="A sound wave and its opposite meet and become a flat line">](samples/06-explainer.mp4) | [<img src="samples/gif/07-cinematic.gif" width="190" alt="The sun rises behind layered mountains and lights a road">](samples/07-cinematic.mp4) | [<img src="samples/gif/08-product-ad.gif" width="190" alt="A spinning drink can surrounded by pomelo slices">](samples/08-product-ad.mp4) |
| Features and launches | How things work | Mood, story, titles | Products and offers |
| HyperFrames | HyperFrames | HyperFrames | HyperFrames |

Claude restyles these for your subject and brand. The apps, shows and products in the samples are invented.

## Install

You need [Claude Code](https://claude.com/claude-code), Node 22.19 or newer, Python 3.10 or newer, and ffmpeg.

```bash
git clone https://github.com/spatsariya/reel-studio.git
cd reel-studio
./install.sh
bash ~/.claude/skills/reel-studio/scripts/setup.sh
```

`install.sh` copies the skill into `~/.claude/skills`. `setup.sh` checks your tools and installs the Python packages. Restart Claude Code afterwards.

The voice model, about 120 MB, downloads the first time you record a voice.

## Make a video

Type `/reel-studio`, or just ask for what you want:

> Make a 10 second reel announcing our new booking page. Upbeat British voice, brand colour #0A5CFF.

> Turn these three tips into a listicle for TikTok.

> Explain how noise cancelling works in 15 seconds, in Hindi.

> Here is a clip of me talking. Add captions and cover the slow parts with B-roll.

Claude then works through these steps:

```mermaid
flowchart LR
  A[Brief] --> B[Script] --> C[Voice] --> D[Music and effects] --> E[Animation] --> F[Check stills] --> G[MP4]
```

You can step in at any point: change a line, try another voice, or ask for a different look.

## Voices

| Language | Voices | Language | Voices |
|---|---:|---|---:|
| American English | 20 | Hindi | 4 |
| British English | 8 | Italian | 2 |
| Spanish | 3 | Brazilian Portuguese | 3 |
| French | 1 | | |

You can ask Claude to audition voices, or run the script yourself:

```bash
cd ~/.claude/skills/reel-studio/scripts

# List every voice
python3 voice.py --list

# Hear one line in six voices
python3 voice.py --audition "Your opening line" -o voices

# Record a line, a little faster
python3 voice.py "Your line" -o line.wav --voice am_puck --speed 1.1

# Blend two voices into your own
python3 voice.py "Your line" -o line.wav --voice af_heart:60,af_bella:40
```

Each recording comes with a `.json` file of word times, which the animations follow. The [voice guide](reel-studio/references/voices.md) covers casting, languages and exact word sync.

## Use your own footage

Give Claude a talking clip and it can add word-by-word captions, split screen and B-roll. HyperFrames scenes render straight into the Remotion edit as B-roll, alongside your own clips and screen recordings.

Footage captions use `faster-whisper`, which Claude installs when it is needed. For raw interviews with several takes, see the [podcast editing guide](reel-studio/references/podcast-edit.md).

## Work without Claude

The templates are ordinary projects.

```bash
# Remotion: preview, then render
cp -r reel-studio/assets/remotion my-reel
cd my-reel && npm install
npm run studio
npx remotion render src/index.ts KineticType out/hook.mp4
```

```bash
# HyperFrames: preview, then render
cp -r reel-studio/assets/hyperframes/app-demo my-demo
npx hyperframes@0.10.81 preview my-demo
npx hyperframes@0.10.81 render my-demo -o demo.mp4
```

## What's inside

```
reel-studio/
  SKILL.md              the workflow Claude follows
  references/           guides to voices, captions, B-roll and both engines
  scripts/
    voice.py            Kokoro voiceover, auditions and blends
    sound.py            music bed, effects and final mix
    hf_clip.sh          HyperFrames scene to Remotion B-roll
    record_screen.mjs   scrolling recording of a web page
    review_server.mjs   local page for timestamped notes on a cut
  assets/
    remotion/           four video types and the footage editor
    hyperframes/        four video types
samples/                the videos on this page
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Claude does not know `/reel-studio` | Restart Claude Code and check that `~/.claude/skills/reel-studio/SKILL.md` exists. |
| pip says "externally managed environment" | Run `python3 -m venv .venv && . .venv/bin/activate`, then `setup.sh` again. |
| `sound.py` says the voice runs past the end | Shorten the line, raise `--speed`, or make the video longer. |
| A word is mispronounced | Spell it the way it sounds, such as "A P I" or "thirty-seven x". |
| A HyperFrames render shows no motion | GSAP loads from a CDN, so check your connection. The [HyperFrames guide](reel-studio/references/hyperframes.md) explains offline use. |
| You are on Windows | The install scripts need bash, so use WSL. |

HyperFrames reports usage by default. Turn that off with `npx hyperframes telemetry disable`.

## Licence

The skill is [MIT licensed](LICENSE). Remotion, GSAP, the voice model and the bundled fonts have their own terms, listed in [THIRD_PARTY.md](THIRD_PARTY.md). Remotion is free for individuals and small teams; larger companies need a paid licence.

Made by [Shivam Patsariya](https://github.com/spatsariya).
