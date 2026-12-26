# FinancialHistoryTest07

The Week the System Broke is an isolated offline HyperFrames and Canvas 2D composition.

## Requirements

- Windows, Node 22+, Chrome, Python with NumPy, FFmpeg and FFprobe with libx264 and drawtext.
- Windows Bahnschrift and Consolas fonts. The capture harness defaults to the standard Chrome installation. Set `TEST07_CHROME` to an alternate executable.
- HyperFrames 0.9.15, Puppeteer Core 25.19.0, esbuild 0.28.2.

Extract the ZIP to `experiments/FinancialHistoryTest07` under a workspace root, then open PowerShell in that directory. In the original repository the capture harness uses the existing isolated runtime. The following commands also provide a standalone setup when that runtime is unavailable.

```powershell
$test07Runtime = [IO.Path]::GetFullPath((Join-Path (Get-Location) '../character-cross-engine-05-3/.runtime'))
if (!(Test-Path (Join-Path $test07Runtime 'node_modules/hyperframes/dist/hyperframe.runtime.iife.js'))) {
    $test07Runtime = Join-Path (Get-Location) 'work/runtime'
    New-Item -ItemType Directory -Force -Path $test07Runtime | Out-Null
    npm install --prefix $test07Runtime hyperframes@0.9.15 puppeteer-core@25.19.0 esbuild@0.28.2
}
$env:TEST07_RUNTIME_ROOT = $test07Runtime
node audit.mjs
python audio.py ../../out/motion-rnd/test07-lehman
node (Join-Path $test07Runtime 'node_modules/hyperframes/bin/hyperframes.mjs') lint .
node render.mjs draft
python review.py draft
node render.mjs transitions
python review.py transitions
node render.mjs full
python review.py final
```

The master and decoded stills are written to `out/motion-rnd/test07-lehman`. Bundled market data is local and needs no network access during capture. Frame seeks and sound synthesis are deterministic. Font rasterization and encoded bytes can vary with host and tool versions.

