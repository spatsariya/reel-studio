import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { at, clamp, useFonts, Voice } from "./shared";

/** Each sentence is a poster. Words arrive on the voice and every row stretches to share the frame. */
const BOX = { x: 56, y: 150, w: 968, h: 1500, gap: 26 };
const SCENES = [{ bg: "#FF3B1D", ink: "#0B0B0B" }, { bg: "#0B0B0B", ink: "#FFFFFF" }];

const Row: React.FC<{ text: string; y: number; h: number; color: string }> = ({ text, y, h, color }) => {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = "400 200px Anton";
  const m = ctx.measureText(text);
  const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const sx = BOX.w / w;
  const sy = h / m.actualBoundingBoxAscent;
  return (
    <text x={0} y={0} fill={color} fontFamily="Anton" fontSize={200}
      transform={`translate(${BOX.x + m.actualBoundingBoxLeft * sx} ${y + h}) scale(${sx} ${sy})`}>{text}</text>
  );
};

export const KineticType: React.FC<{ voice: Voice; audio: string }> = ({ voice, audio }) => {
  const f = useCurrentFrame();
  const ready = useFonts();
  if (!ready) return null;
  const sentences: Voice["words"][] = [[]];
  voice.words.forEach((w) => {
    sentences[sentences.length - 1].push(w);
    if (/[.?!]$/.test(w.text)) sentences.push([]);
  });
  const list = sentences.filter((s) => s.length);
  let cur = 0;
  list.forEach((s, i) => { if (f >= at(s[0]) - 1) cur = i; });
  const words = list[cur];
  const { bg, ink } = SCENES[cur % SCENES.length];
  // each word's share of the height eases open as it is spoken; the first is there from frame one
  const share = words.map((w, i) => i === 0 ? 1
    : interpolate(f, [at(w) - 2, at(w) + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const total = share.reduce((a, b) => a + b, 0);
  const usable = BOX.h - BOX.gap * (total - 1);
  let y = BOX.y;
  const last = cur === list.length - 1;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <Audio src={staticFile(audio)} />
      <svg width={1080} height={1920}>
        {words.map((w, i) => {
          if (share[i] < 0.02) return null;
          const h = (usable * share[i]) / total;
          const top = y;
          y += h + BOX.gap * share[i];
          const color = last && i === words.length - 1 ? "#FF3B1D" : ink;
          return <Row key={i} text={w.text.replace(/[.,]$/, "").toUpperCase()} y={top} h={h} color={color} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
