import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const scriptNames = ["capture", "compare", "easing", "frames", "gl", "sheet"];
const [script, ...args] = process.argv.slice(2);
if (!scriptNames.includes(script)) {
  console.error(`Usage: reanimate.ps1 <${scriptNames.join("|")}> [arguments]`);
  process.exit(2);
}

const installed = process.env.REANIMATE_SKILL_DIR ?? join(process.env.USERPROFILE!, ".agents", "skills", "reanimate");
const source = join(installed, "scripts");
const ffmpeg = process.env.REANIMATE_FFMPEG ?? Bun.which("ffmpeg.exe");
if (!ffmpeg || !existsSync(ffmpeg)) throw new Error("Set REANIMATE_FFMPEG to the existing ffmpeg.exe.");
const chrome = process.env.REANIMATE_CHROME ?? join(process.env.ProgramFiles!, "Google", "Chrome", "Application", "chrome.exe");
if (["capture", "sheet"].includes(script) && !existsSync(chrome)) {
  throw new Error("Set REANIMATE_CHROME to the existing Chrome executable.");
}

const browserOptions = `executablePath: ${JSON.stringify(chrome)}, chromiumSandbox: true`;
const patches: Record<string, [string, string][]> = {
  "lib.ts": [[
    'join(SCRIPTS_DIR, "node_modules", "ffmpeg-static", "ffmpeg")',
    JSON.stringify(resolve(ffmpeg)),
  ]],
  "capture.ts": [
    [
      'import { join, basename } from "node:path";',
      'import { join, basename, isAbsolute } from "node:path";\nimport { pathToFileURL } from "node:url";',
    ],
    [
      'if (!/^[a-z]+:/i.test(url)) url = "file://" + abs(url);',
      'if (isAbsolute(url) || !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = pathToFileURL(abs(url)).href;',
    ],
    ["headless: !a.headed, args: launchArgs", `${browserOptions}, headless: !a.headed, args: launchArgs`],
    [
      'if (virtual) launchArgs.push("--disable-smooth-scrolling");',
      'if (virtual) launchArgs.push("--disable-smooth-scrolling", "--run-all-compositor-stages-before-draw");',
    ],
  ],
  "frames.ts": [['"-vsync", "0"', '"-fps_mode", "passthrough"']],
  "sheet.ts": [["chromium.launch()", `chromium.launch({ ${browserOptions} })`]],
};

// Stage each run under the workspace so concurrent runs are independent and
// dependency imports resolve from the local node_modules.
const stage = await mkdtemp(join(import.meta.dir, ".run-"));
try {
  await mkdir(join(stage, "inpage"));
  for (const file of ["clock.js", "gl-hooks.js"]) {
    await copyFile(join(source, "inpage", file), join(stage, "inpage", file));
  }
  for (const file of [...scriptNames.map((name) => `${name}.ts`), "lib.ts"]) {
    let text = await readFile(join(source, file), "utf8");
    for (const [original, replacement] of patches[file] ?? []) {
      if (text.split(original).length !== 2) {
        throw new Error(`Reanimate's ${file} changed. Review the Windows wrapper before running it.`);
      }
      text = text.replace(original, () => replacement);
    }
    text = text.replaceAll('from "playwright"', 'from "C:/Github/REANIMATE/windows/node_modules/playwright/index.mjs"').replaceAll('from "pixelmatch"', 'from "C:/Github/REANIMATE/windows/node_modules/pixelmatch/index.js"').replaceAll('from "pngjs"', 'from "C:/Github/REANIMATE/windows/node_modules/pngjs/lib/png.js"'); await writeFile(join(stage, file), text);
  }
  const child = Bun.spawn([process.execPath, join(stage, `${script}.ts`), ...args], {
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  });
  process.exitCode = await child.exited;
} finally {
  await rm(stage, { recursive: true, force: true });
}

