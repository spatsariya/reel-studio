import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, pop, useFonts } from "./shared";

/** One number, one line. The figure and the line are the same data, so they can never disagree. */
export const DataStory: React.FC<{
  audio: string; title: string; values: number[]; labels: string[]; from: number; to: number; note: string;
}> = ({ audio, title, values, labels, from, to, note }) => {
  const f = useCurrentFrame();
  if (!useFonts()) return null;
  const G = { x: 80, y: 700, w: 850, h: 760 };
  const max = Math.max(...values);
  const p = interpolate(f, [from, to], [0.02, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const idx = p * (values.length - 1);
  const lo = Math.floor(idx);
  const now = values[lo] + (values[Math.min(lo + 1, values.length - 1)] - values[lo]) * (idx - lo);
  const X = (i: number) => G.x + (i / (values.length - 1)) * G.w;
  const Y = (v: number) => G.y + G.h - (v / max) * G.h;
  const pts = values.slice(0, lo + 1).map((v, i) => `${X(i)},${Y(v)}`).concat(`${X(idx)},${Y(now)}`);
  const land = pop(f, to, 9);
  return (
    <AbsoluteFill style={{ background: "#CDBBFF", fontFamily: "Archivo", color: "#1A1033" }}>
      <Audio src={staticFile(audio)} />
      <div style={{ position: "absolute", left: 80, top: 250, fontWeight: 700, fontSize: 62, letterSpacing: "-0.02em" }}>{title}</div>
      <div style={{
        position: "absolute", left: 66, top: 310, fontWeight: 900, fontSize: 330, letterSpacing: "-0.06em", lineHeight: 1,
        fontVariantNumeric: "tabular-nums", transformOrigin: "0 60%", transform: `scale(${1 + 0.09 * Math.sin(Math.min(1, land) * Math.PI)})`,
      }}>{now.toFixed(1)}x</div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polygon points={`${G.x},${G.y + G.h} ${pts.join(" ")} ${X(idx)},${G.y + G.h}`} fill="#FF5C1A" />
        <polyline points={pts.join(" ")} fill="none" stroke="#1A1033" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={G.x} x2={G.x + G.w} y1={G.y + G.h} y2={G.y + G.h} stroke="#1A1033" strokeWidth={6} />
        <circle cx={X(idx)} cy={Y(now)} r={30 + 10 * land} fill="#FFFFFF" stroke="#1A1033" strokeWidth={14} />
      </svg>
      {labels.map((l, i) => (
        <div key={l} style={{
          position: "absolute", top: G.y + G.h + 24, fontSize: 42, fontWeight: 600,
          left: i === 0 ? G.x : undefined, right: i === 0 ? undefined : 1080 - G.x - G.w,
        }}>{l}</div>
      ))}
      <div style={{ position: "absolute", left: 80, top: G.y + 40, width: 460, fontSize: 46, lineHeight: 1.15, fontWeight: 600, opacity: interpolate(f, [to, to + 5], [0, 1], clamp) }}>{note}</div>
    </AbsoluteFill>
  );
};
