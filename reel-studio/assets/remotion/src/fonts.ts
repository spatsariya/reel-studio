import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { FONT } from "./brand";

// Archivo ships with the template so it renders out of the box. For a brand font, drop
// the files in public/fonts/ and change the names here, plus FONT in brand.ts.
const WEIGHTS = ["600", "700", "800"].map((weight) => ({ weight, file: `fonts/archivo-${weight}.woff2` }));

let started = false;
export const loadBrandFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("load-brand-fonts");
  Promise.all(
    WEIGHTS.map(async (w) => {
      document.fonts.add(await new FontFace(FONT, `url(${staticFile(w.file)})`, { weight: w.weight }).load());
    })
  )
    .then(() => continueRender(handle))
    .catch(cancelRender);
};
