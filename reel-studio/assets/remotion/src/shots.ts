// THE SHOT LIST — the skill replaces SHOTS[] with the chosen style's shot list.
//
// Each shot:
//  - start/end : DISPLAY seconds on the final timeline. Keep them CONTIGUOUS
//    (each shot's end === the next shot's start) so there are no gaps; the last
//    end === the audio duration.
//  - mode      : "full" = B-roll fills the frame. "split" = speaker (source video)
//    on the top half, this shot's B-roll on the bottom half — both centered crops.
//  - push      : slow Ken Burns move ("in" | "out" | "up") for full-frame shots.
//  - file      : the clip under public/. Use "source/speaker.mp4" for a full-frame
//    talking-head beat (e.g. the opener); otherwise "broll/clipN.mp4".
//  - note      : what the clip shows and where it came from (HyperFrames scene, screen
//    recording, or your own footage), so it can be remade.
//
// LENGTH RULE: make each clip at least as long as its window plus 0.5s of crossfade
// lead, so the editor trims instead of freezing. (6s window: render 7s.)
export type ShotMode = "full" | "split";
export interface Shot {
  id: number;
  file: string;
  start: number;
  end: number;
  mode: ShotMode;
  push: "in" | "out" | "up";
  note: string;
}


// Example structure (replaced by the real shot list). Windows must be contiguous.
export const SHOTS: Shot[] = [
  {
    id: 1,
    file: "source/speaker.mp4", // full-frame speaker opener
    start: 0,
    end: 6,
    mode: "full",
    push: "in",
    note: "speaker footage",
  },
  {
    id: 2,
    file: "broll/clip2.mp4",
    start: 6,
    end: 12,
    mode: "split", // speaker top + this B-roll bottom
    push: "out",
    note: "<what this clip shows, and its source>",
  },
  {
    id: 3,
    file: "broll/clip3.mp4",
    start: 12,
    end: 18,
    mode: "full",
    push: "in",
    note: "<what this clip shows, and its source>",
  },
];

// Composition constants. The skill sets TOTAL_SECONDS to the audio duration and
// picks WIDTH/HEIGHT from the chosen aspect ratio (9:16 vertical by default).
export const FPS = 30;
export const TOTAL_SECONDS = 18; // = audio length; drives duration
export const WIDTH = 1080;
export const HEIGHT = 1920;
