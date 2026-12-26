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
const sample = process.argv.includes("--sample");
const staging = path.resolve(dir, "../../.reanimate/typography-transfer-02");
const outputDir = path.join(staging, sample ? "sample-frames" : preview ? "draft-frames" : "target-frames");
await mkdir(outputDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const inputProps = process.env.TRANSFER_PROPS ? JSON.parse(process.env.TRANSFER_PROPS) : {};
const serveUrl = await bundle({
  entryPoint: path.join(dir, "index.tsx"),
  outDir: await mkdtemp(path.join(staging, "bundle-")),
  enableCaching: false,
  publicDir: path.join(dir, "public"),
  webpackOverride: config => ({
    ...config,
    resolve: {
      ...config.resolve,
      modules: [path.join(path.dirname(app), "node_modules"), ...(config.resolve?.modules ?? ["node_modules"])],
    },
  }),
});
const composition = await selectComposition({ serveUrl, id: "TypographyTransfer02", browserExecutable, inputProps });
await renderFrames({
  serveUrl, composition, inputProps, outputDir, browserExecutable,
  imageFormat: "png", muted: true, scale: preview || sample ? 0.5 : 1, concurrency: 4,
  ...(sample ? { frames: [30, 75, 117, 151, 196, 225] } : {}),
  onStart: ({ frameCount }) => console.log("Rendering", frameCount, "frames"),
  onFrameUpdate: count => { if (count % 60 === 0) console.log("Captured", count); },
});
console.log(outputDir);

