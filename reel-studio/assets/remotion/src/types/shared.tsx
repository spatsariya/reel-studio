import React, { useState } from "react";
import { cancelRender, continueRender, delayRender, spring, staticFile } from "remotion";

export type Word = { text: string; start: number; end: number };
export type Voice = { duration: number; words: Word[] };
/** Seconds the voice starts after the video does. Match sound.py --voice-at. */
export const LEAD = 0.1;
export const FPS = 30;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Frame on which a spoken word lands. */
export const at = (w: Word) => Math.round((w.start + LEAD) * FPS);
export const pop = (frame: number, from: number, damping = 14) =>
  spring({ frame: frame - from, fps: FPS, config: { damping, stiffness: 190, mass: 0.7 } });

const FACES: [string, string, string][] = [
  ["Anton", "anton", "400"],
  ["Archivo", "archivo-600", "600"],
  ["Archivo", "archivo-700", "700"],
  ["Archivo", "archivo-800", "800"],
  ["Archivo", "archivo-900", "900"],
  ["Bricolage", "bricolage-800", "800"],
];
/** Holds the render until the bundled fonts are in. Returns false until then. */
export const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(FACES.map(([family, file, weight]) =>
      new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)})`, { weight }).load()
        .then((f) => document.fonts.add(f))))
      .then(() => { setReady(true); continueRender(handle); })
      .catch(cancelRender);
  }, [handle]);
  return ready;
};

/** Simple illustrated host. Swap for real footage with <OffthreadVideo>. */
export const Host: React.FC<{
  skin: string; shade: string; hair: string; shirt: string; mouth: number; bob: number; long?: boolean;
}> = ({ skin, shade, hair, shirt, mouth, bob, long }) => (
  <g transform={`translate(0 ${bob})`}>
    {long && <path d="M-250 -20 C-290 -420 290 -420 250 -20 L275 330 L-275 330 Z" fill={hair} />}
    <path d="M-430 900 C-430 480 -200 400 0 400 C200 400 430 480 430 900 Z" fill={shirt} />
    <path d="M-85 180 H85 V400 C85 470 -85 470 -85 400 Z" fill={shade} />
    <ellipse cx={0} cy={0} rx={212} ry={258} fill={skin} />
    <path d={long
      ? "M-222 30 C-262 -400 262 -400 222 30 C170 -60 120 -130 40 -170 C-40 -90 -150 -60 -222 30 Z"
      : "M-224 -10 C-262 -320 -90 -350 30 -340 C200 -330 260 -210 224 -10 C205 -90 180 -140 110 -165 C0 -125 -150 -130 -224 -10 Z"} fill={hair} />
    <circle cx={-82} cy={5} r={17} fill="#1B1410" />
    <circle cx={82} cy={5} r={17} fill="#1B1410" />
    <rect x={-48} y={128 - mouth / 2} width={96} height={Math.max(12, mouth)} rx={Math.min(40, Math.max(6, mouth / 2))} fill="#6E1F1A" />
  </g>
);
