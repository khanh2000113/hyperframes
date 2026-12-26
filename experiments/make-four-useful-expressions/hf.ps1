$env:HYPERFRAMES_NO_TELEMETRY='1'
$env:DO_NOT_TRACK='1'
$env:HYPERFRAMES_CACHE_DIR=(Join-Path $PSScriptRoot 'work/hf-cache')
$env:HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:NODE_COMPILE_CACHE=(Join-Path $PSScriptRoot 'work/node-cache')
$episodeCli=Join-Path $PSScriptRoot '../character-cross-engine-05-3/.runtime/node_modules/.bin/hyperframes.cmd'
& $episodeCli @args
exit $LASTEXITCODE
