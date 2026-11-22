#!/usr/bin/env python3
"""Slice multi-variation SFX WAV files (e.g., Boom Library Casual UI) into single clean hits."""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path
import numpy as np


def load_wav_stereo(path: Path, sr: int = 48000) -> np.ndarray:
    cmd = [
        "ffmpeg", "-v", "error", "-i", str(path),
        "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "2", "-ar", str(sr), "-"
    ]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


def detect_hits(arr: np.ndarray, sr: int = 48000, min_silence_sec: float = 0.16, thresh_ratio: float = 0.025):
    win = int(0.01 * sr)
    n_win = len(arr) // win
    if n_win == 0:
        return [(0, len(arr))]
    trimmed = arr[: n_win * win]
    env = np.sqrt(np.mean(trimmed.reshape(n_win, win, 2) ** 2, axis=(1, 2)))
    peak = float(np.max(env)) if len(env) else 0.0
    if peak < 1e-6:
        return [(0, len(arr))]
    active = env > max(peak * thresh_ratio, 1e-4)

    segs = []
    in_seg = False
    start = 0
    silence_run = 0
    min_sil = int(min_silence_sec / 0.01)

    for i, a in enumerate(active):
        if a:
            if not in_seg:
                start = max(0, i - 2)
                in_seg = True
            silence_run = 0
        else:
            if in_seg:
                silence_run += 1
                if silence_run >= min_sil:
                    end = min(n_win, i - silence_run + 4)
                    segs.append((start * win, end * win))
                    in_seg = False
                    silence_run = 0
    if in_seg:
        segs.append((start * win, len(arr)))
    return segs or [(0, len(arr))]


def main() -> int:
    parser = argparse.ArgumentParser(description="Inspect or extract single variations from multi-hit SFX WAVs.")
    parser.add_argument("wav", type=Path, help="Path to source WAV file")
    parser.add_argument("--index", type=int, default=0, help="Variation index to extract (0-based)")
    parser.add_argument("--out", type=Path, default=None, help="Optional output WAV path for extracted variation")
    parser.add_argument("--sr", type=int, default=48000, help="Sample rate (default: 48000)")
    args = parser.parse_args()

    arr = load_wav_stereo(args.wav, sr=args.sr)
    segs = detect_hits(arr, sr=args.sr)
    info = []
    for idx, (s, e) in enumerate(segs):
        seg = arr[s:e]
        pk = float(np.max(np.abs(seg))) if len(seg) else 0.0
        info.append({
            "index": idx,
            "start_sec": round(s / args.sr, 4),
            "end_sec": round(e / args.sr, 4),
            "duration_sec": round((e - s) / args.sr, 4),
            "peak_linear": round(pk, 4),
        })

    if args.out is not None and segs:
        idx = min(max(0, args.index), len(segs) - 1)
        s, e = segs[idx]
        seg = arr[s:e].copy()
        fade = min(int(0.015 * args.sr), len(seg) // 4)
        if fade > 1:
            seg[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)[:, None]
            seg[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)[:, None]
        args.out.parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-f", "f32le", "-ar", str(args.sr), "-ac", "2", "-i", "-",
            "-c:a", "pcm_s24le", str(args.out)
        ]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        p.communicate(input=seg.astype(np.float32).tobytes())

    print(json.dumps({"file": args.wav.name, "variations": info}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
