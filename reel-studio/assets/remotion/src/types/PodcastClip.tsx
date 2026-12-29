import React from "react";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { at, clamp, FPS, Host, pop, useFonts, Voice } from "./shared";

/** Two-shot with captions on the seam. The mouth and the meter both read the real audio. */
export const PodcastClip: React.FC<{ voice: Voice; audio: string; show: string }> = ({ voice, audio, show }) => {
  const f = useCurrentFrame();
  const ready = useFonts();
  const data = useAudioData(staticFile(audio));
  if (!ready || !data) return null;
  const bins = visualizeAudio({ fps: FPS, frame: f, audioData: data, numberOfSamples: 32 });
  const word = [...voice.words].reverse().find((w) => f >= at(w)) ?? voice.words[0];
  const speaking = f >= at(voice.words[0]) && f < (voice.duration + 0.1) * FPS;
  const level = speaking ? Math.min(1, bins.slice(2, 10).reduce((a, b) => a + b, 0) * 1.6) : 0;
  const seam = interpolate(pop(f, 0, 20), [0, 1], [960, 1180]);
  const push = interpolate(f, [0, 90], [1, 1.1], clamp);
  const s = pop(f, at(word), 12);
  return (
    <AbsoluteFill style={{ background: "#3A1712" }}>
      <Audio src={staticFile(audio)} />
      <svg width={1080} height={1920}>
        <defs>
          <clipPath id="top"><rect width={1080} height={seam} /></clipPath>
          <clipPath id="low"><rect y={seam} width={1080} height={1920 - seam} /></clipPath>
        </defs>
        <g clipPath="url(#top)">
          <rect width={1080} height={1920} fill="#E8A33D" />
          <circle cx={820} cy={330} r={190} fill="#F6C667" />
          <g transform={`translate(540 690) scale(${0.94 * push})`}>
            <Host skin="#C98658" shade="#A9683F" hair="#23130F" shirt="#7C2A1E" mouth={12 + level * 92} bob={Math.sin(f / 5) * 8} />
          </g>
        </g>
        <g clipPath="url(#low)">
          <rect width={1080} height={1920} fill="#2E6B62" />
          <g transform={`translate(540 ${seam + 470}) scale(0.98)`}>
            <Host long skin="#F0BE94" shade="#D79C70" hair="#5B2417" shirt="#F1E3C8" mouth={10} bob={Math.abs(Math.sin(f / 9)) * 16} />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, top: 190, display: "flex", alignItems: "center", gap: 22, fontFamily: "Archivo", fontWeight: 700, fontSize: 40, color: "#3A1712" }}>
        <div style={{ display: "flex", gap: 7, alignItems: "center", height: 64 }}>
          {[3, 5, 7, 9, 12].map((b, i) => <div key={i} style={{ width: 10, borderRadius: 5, background: "#3A1712", height: 12 + Math.min(52, bins[b] * 260) }} />)}
        </div>
        {show}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: seam - 92, display: "flex", justifyContent: "center" }}>
        <div style={{
          background: "#FFFFFF", color: "#3A1712", fontFamily: "Bricolage", fontWeight: 800, fontSize: 128, lineHeight: 1, letterSpacing: "-0.04em",
          padding: "20px 46px 34px", borderRadius: 34, transform: `scale(${0.86 + 0.14 * s})`,
        }}>{word.text}</div>
      </div>
    </AbsoluteFill>
  );
};
