import React from "react";
import { Composition } from "remotion";
import captions from "./captions.json";
import { Reel } from "./Reel";
import { FPS, HEIGHT, WIDTH } from "./shots";
import { DataStory } from "./types/DataStory";
import { KineticType } from "./types/KineticType";
import { Listicle } from "./types/Listicle";
import { PodcastClip } from "./types/PodcastClip";
import data from "./voice/data.json";
import list from "./voice/list.json";
import podcast from "./voice/podcast.json";
import type_ from "./voice/type.json";

const size = { fps: FPS, width: WIDTH, height: HEIGHT };
const second = (json: { words: { start: number }[] }, word: number) => Math.round((json.words[word].start + 0.1) * FPS);

export const RemotionRoot: React.FC = () => (
  <>
    {/* Your own footage: speaker, b-roll, split screen, captions. Needs src/shots.ts filled in. */}
    <Composition id="Reel" component={Reel} durationInFrames={captions.durationInFrames} {...size} />

    <Composition id="KineticType" component={KineticType} durationInFrames={90} {...size}
      defaultProps={{ voice: type_, audio: "audio/type.wav" }} />
    <Composition id="DataStory" component={DataStory} durationInFrames={90} {...size}
      defaultProps={{
        audio: "audio/data.wav", title: "1% better every day",
        values: Array.from({ length: 366 }, (_, d) => Math.pow(1.01, d)),
        labels: ["Today", "In a year"], from: 0, to: second(data, 5) + 14, note: "Most of it shows up at the end.",
      }} />
    <Composition id="PodcastClip" component={PodcastClip} durationInFrames={90} {...size}
      defaultProps={{ voice: podcast, audio: "audio/podcast.wav", show: "Second Draft" }} />
    <Composition id="Listicle" component={Listicle} durationInFrames={90} {...size}
      defaultProps={{
        voice: list, audio: "audio/list.wav", items: [
          { text: "Cut the pauses", word: 0, demo: "cut" },
          { text: "Punch in", word: 3, demo: "zoom" },
          { text: "Loop the end", word: 5, demo: "loop" },
        ],
      }} />
  </>
);
