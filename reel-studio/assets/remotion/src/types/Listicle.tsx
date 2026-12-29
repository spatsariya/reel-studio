import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { at, clamp, pop, useFonts, Voice } from "./shared";

const INK = "#111111", RED = "#F0142F", WHITE = "#FFFFFF";
const THEMES = [{ bg: WHITE, ink: INK, hit: RED }, { bg: RED, ink: WHITE, hit: INK }, { bg: INK, ink: WHITE, hit: RED }];

/** Every tip performs itself: the pauses close up, the frame punches in, the end joins the start. */
const Demo: React.FC<{ kind: string; f: number; ink: string; hit: string }> = ({ kind, f, ink, hit }) => {
  if (kind === "cut") {
    const g = interpolate(f, [10, 17], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const clips = [150, 210, 130, 180];
    let x = 540 - (clips.reduce((a, b) => a + b) + 3 * (12 + 78 * g)) / 2;
    return <>{clips.map((w, i) => {
      const left = x;
      x += w + 12 + 78 * g;
      return <g key={i}>
        <rect x={left} y={0} width={w} height={400} rx={22} fill={ink} />
        {Array.from({ length: Math.floor(w / 26) - 1 }, (_, k) => {
          const h = 70 + 210 * Math.abs(Math.sin(k * 2.1 + i * 1.7));
          return <rect key={k} x={left + 24 + k * 26} y={200 - h / 2} width={12} height={h} rx={6} fill={hit} />;
        })}
      </g>;
    })}</>;
  }
  if (kind === "zoom") {
    const z = 1 + 0.85 * pop(f, 8, 11);
    return <g transform={`translate(540 200) scale(${z})`}>
      <circle r={118} fill={ink} />
      <circle cx={-40} cy={-20} r={12} fill={hit} /><circle cx={40} cy={-20} r={12} fill={hit} />
      <path d="M-46 34 Q0 78 46 34" stroke={hit} strokeWidth={14} fill="none" strokeLinecap="round" />
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) =>
        <path key={i} d={`M${a * 165} ${b * 110} V${b * 165} H${a * 110}`} stroke={ink} strokeWidth={14 / z} fill="none" />)}
    </g>;
  }
  const c = 2 * Math.PI * 190;
  const p = interpolate(f, [2, 20], [0.05, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const a = -Math.PI / 2 + p * 2 * Math.PI;
  return <g transform="translate(540 200)">
    <circle r={190} fill="none" stroke={hit} strokeWidth={54} strokeDasharray={`${c * p} ${c}`} transform="rotate(-90)" />
    <circle cx={0} cy={-190} r={50} fill={ink} />
    <circle cx={Math.cos(a) * 190} cy={Math.sin(a) * 190} r={50} fill={ink} />
  </g>;
};

export const Listicle: React.FC<{
  voice: Voice; audio: string; items: { text: string; word: number; demo: string }[];
}> = ({ voice, audio, items }) => {
  const f = useCurrentFrame();
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Audio src={staticFile(audio)} />
      {items.map((it, i) => {
        const start = i === 0 ? 0 : at(voice.words[it.word]) - 4;
        if (f < start) return null;
        const t = THEMES[i % THEMES.length];
        const y = i === 0 ? 0 : interpolate(f, [start, start + 7], [1920, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <AbsoluteFill key={i} style={{ background: t.bg, color: t.ink, transform: `translateY(${y}px)`, fontFamily: "Archivo" }}>
            <div style={{ position: "absolute", left: 62, top: 210, fontWeight: 900, fontSize: 500, lineHeight: 0.8, letterSpacing: "-0.07em", color: t.hit }}>{i + 1}</div>
            <svg width={1080} height={600} style={{ position: "absolute", top: 740, overflow: "visible" }}><Demo kind={it.demo} f={f - start} ink={t.ink} hit={t.hit} /></svg>
            <div style={{ position: "absolute", left: 72, right: 72, top: 1300, fontWeight: 800, fontSize: 158, lineHeight: 0.92, letterSpacing: "-0.055em" }}>{it.text}</div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
