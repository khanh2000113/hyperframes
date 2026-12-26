import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { mkdir, mkdtemp } from "node:fs/promises";

const dir = fileURLToPath(new URL("./", import.meta.url));
const app = fileURLToPath(new URL("../../.agents/remotion-app/package.json", import.meta.url));
const require = createRequire(app);
const { bundle } = require("@remotion/bundler");
const { selectComposition, renderFrames } = require("@remotion/renderer");
const preview = process.argv.includes("--preview");
const staging = path.resolve(dir, "../../.reanimate/character-typography-03");
const outputDir = path.join(staging, preview ? "draft-frames" : "target-frames");
await mkdir(outputDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const serveUrl = await bundle({
  entryPoint: path.join(dir, "index.tsx"),
  outDir: await mkdtemp(path.join(staging, "bundle-")),
  enableCaching: false,
  webpackOverride: config => ({
    ...config,
    resolve: {
      ...config.resolve,
      modules: [path.join(path.dirname(app), "node_modules"), ...(config.resolve?.modules ?? ["node_modules"])],
    },
  }),
});
const inputProps = {};
const composition = await selectComposition({ serveUrl, id: "CharacterTypography03", browserExecutable, inputProps });
await renderFrames({
  serveUrl, composition, inputProps, outputDir, browserExecutable,
  imageFormat: "png", muted: true, scale: preview ? .5 : 1, concurrency: 4,
  onStart: ({ frameCount }) => console.log("Rendering", frameCount, "frames"),
  onFrameUpdate: count => { if (count % 60 === 0) console.log("Captured", count); },
});
console.log(outputDir);

