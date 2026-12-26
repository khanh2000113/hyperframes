"""Summarize the benchmark without substituting machine recognition for listening."""
import re
import unicodedata

from analyze import ROOT, load, save

PHONETICS = {
    "VO_01":"Listen for one clear MAKE with the /eɪ/ vowel and final /k/, then the switch back into Vietnamese.",
    "VO_03":"Confirm “can’t” rather than “can.” Check the make‿up connection, the /p/ in “up,” stress on “mind” and its ending.",
    "VO_05":"Check the MAKE SURE instruction and stress on “cake.” Confirm “you,” “the,” and the /k/ on “cake.”",
    "VO_07":"Confirm “made,” “it,” and “just,” with natural linking in “made it,” then stress on “time.”",
    "VO_09":"Confirm “You made my day,” especially the distinction between “made” and “make” and stress on “day.”",
    "VO_10":"Listen for the second standalone MAKE, then a natural pause before the Vietnamese takeaway.",
}

def normalize(text):
    text=unicodedata.normalize("NFC",text).lower().replace("’","'")
    return " ".join(re.findall(r"[^\W_]+(?:'[^\W_]+)?",text))

def transcripts(items):
    if not isinstance(items,list): return ""
    return " ".join(entry["text"].strip() for entry in items)

def main():
    media=load(ROOT/"qc"/"verification.json")
    timing=load(ROOT/"VO_TIMING_MAP.json")
    gen=load(ROOT/"VO_GENERATION_MANIFEST.json")
    plan=load(ROOT/"qc"/"scene_plan.json")
    asr=load(ROOT/"qc"/"asr_summary.json")["takes"]
    retry_path=ROOT/"qc"/"asr_vi_retry.json"
    retry=load(retry_path) if retry_path.exists() else {}
    focused_path=ROOT/"qc"/"targeted_vi_screen.json"
    focused=load(focused_path) if focused_path.exists() else []
    intervals={"SEG_02":(0,1700),"SEG_06":(3938,6480),"SEG_07":(6600,8550)}
    assert len(gen["takes"])==len(timing["scenes"])==len(plan)==7
    assert len(asr)==7
    for asset in gen["takes"]:
        scene=next(p for p in plan if p["id"]==asset["segment"])
        assert asset["request"]["text"]==scene["text"]
    cues=[cue for row in timing["scenes"] for cue in row["cues"]]
    assert [cue["id"] for cue in cues]==[f"VO_{i:02d}" for i in range(1,12)]
    statuses=[]
    checklist=[
        "# VS-003 Pronunciation checklist\n",
        "The generation requests preserve the approved script exactly. Offline Whisper supplies a wording screen. Human listening is pending for stress, final consonants, speaker likeness and the naturalness of each switch. A recognition mismatch is a listening flag.\n",
        "| Cue | Rendered cue window | Approved wording | Offline screen and listening check | Human check |",
        "|---|---|---|---|---|",
    ]
    for row in timing["scenes"]:
        state_main=transcripts(asr.get(row["id"]))
        state_retry=transcripts(retry.get(row["id"]))
        span=intervals.get(row["id"])
        isolated=transcripts([e for e in focused if span and span[0]<=e["start"] and e["end"]<=span[1]])
        for cue in row["cues"]:
            ident=cue["id"]
            normalized=normalize(cue["text"])
            if normalized in normalize(state_main):
                status="Recognized in auto pass."
                found=True
            elif normalized in normalize(state_retry):
                status="Recognized in forced Vietnamese pass."
                found=True
            else:
                status="Human wording check required. Neither available pass recovered the full line."
                found=False
            extra=PHONETICS.get(ident,"Check all words, natural phrasing and the cue boundary.")
            checklist.append(f"| {ident} | {cue['startSeconds']:.2f}–{cue['endSeconds']:.2f} s | {cue['text']} | {status} {extra} | ☐ |")
            statuses.append({"id":ident,"confirmedByMachine":found,"rawText":state_main,"retryText":state_retry,"focusedText":isolated})
    checklist.extend(["","[Auto-language transcription evidence](qc/asr_summary.json) · [Vietnamese follow-up](qc/asr_vi_retry.json) · [Human scorecard](HUMAN_LISTENING_SCORECARD.md)"])
    checklist.extend(["","The initial gift-choice take remains in the master. Whisper’s first Vietnamese pass heard “mở” where the script says “mà.” An alternate take with a line break recovered “mà” and heard “quá” where the script says “quà.” Compare both raw takes. Listen for the complete phrase “cụm MAKE” in the recap and for “nhé” in the CTA.",
        "", "[Gift choice retake](raw/SEG_02_TAKE_02.wav) · [Retake transcription](qc/asr_retake.json) · [Focused Vietnamese screen](qc/targeted_vi_screen.json)"])
    (ROOT/"PRONUNCIATION_CHECKLIST.md").write_text("\n".join(checklist)+"\n",encoding="utf-8")
    save(ROOT/"qc"/"wording_flags.json",statuses)
    table=[]
    for row in timing["scenes"]:
        table.append(f"| {row['id']} | {row['rawDurationSeconds']:.3f} s | {row['startFrame']}–{row['endFrameExclusive']} | {row['visibleAction']} |")
    format_table=[]
    for name, row in media["allPublishedOutputs"].items():
        format_table.append(f"| [{name}]({name}) | {row['bytes']:,} | {row['channels']} ch | {row['integratedLufs']:.1f} LUFS | {row['truePeakDbtp']:.1f} dBTP |")
    missing=[row["id"] for row in statuses if not row["confirmedByMachine"]]
    note=("Human wording flags are recorded on " + ", ".join(missing) + "." if missing else
          "All eleven lines were recovered across the offline recognition passes.")
    text=f"""# VS-003 · Series 2 B0 integration benchmark

**Rendered for human evaluation.** The two MP4s contain the original H.264 video stream. They retain all 960 frames at 1080×1920, 30 fps and 32.000 s. The bitstream hash matched the source in both renders, and each file decoded end to end. The source file SHA-256 remained `{media['sourceSHA256']}`. The visual loop is intact.

| Deliverable | Bytes | Audio | Integrated | True peak |
|---|---:|---|---:|---:|
{chr(10).join(format_table)}

## B0 provenance

VoiceStudio {gen['version']} used the existing original VS-002.1 B0 profile `{gen['profile']['id']}`. The saved-profile list contained no `B0_LOCKED_V1` at benchmark time. All seven first takes used seed 4187, 32 steps, Auto language from the profile, the raw preset, and the approved Q8_0 model on NVIDIA RTX 3050 Laptop GPU via Vulkan1. The installed model pair matched the approved file hashes. The VoiceStudio runtime log reported Vulkan1 in the speech and codec backends. The golden samples were used as comparison references for review. The profile is a design voice and the requests contain no cloning reference.

The tasks used supported B0 settings and whole-scene phrasing. Scene-specific performance and consistent perceived identity are listening criteria. An eighth raw WAV is the gift-choice retake. The render uses the first take because the two recognition passes returned different one-word substitutions, leaving the comparison for the reviewer. See the [manifest](VO_GENERATION_MANIFEST.json) for the request parameters, audio IDs, backend timings, model revision, golden sample hashes and raw files.

## Timing and mix

The source animation’s cue frames guided placement. The cue map records sample positions, frame bounds, estimated Vietnamese-to-English boundaries, trim points and the visual beat for each scene. The first and last short pads were tapered over 8 ms. The natural recap pause was shortened by 105 ms. Original speech tempo, pitch and formants are retained.

| Segment | Raw duration | Frames, end exclusive | Visual anchor |
|---|---:|---|---|
{chr(10).join(table)}

The original stereo track was SFX only. The full mix uses the matching Series 2 PCM stem, which correlated {media['sourceStemCorrelation']:.5f} with the decoded source audio. A maximum 1.5 dB of smoothed ducking keeps the voice forward while leaving the SFX timing and stereo field intact. The isolated WAV is mono, 48 kHz, 24-bit PCM. The VO-only MP4 has isolated AAC audio, while the full mix uses stereo AAC. Peak results and ordered, nonoverlapping cue windows were checked after assembly. The spoken CTA clears the box-fold return.

## Listening status

{note} Machine recognition does not establish pronunciation quality, stress and consonant release, or the naturalness of the Vietnamese–English transitions. The human scorecard is blank and the benchmark is pending human listening. Commercial production approval remains open.

[Frame and sample timing map](VO_TIMING_MAP.json) · [Pronunciation checklist](PRONUNCIATION_CHECKLIST.md) · [Human listening scorecard](HUMAN_LISTENING_SCORECARD.md) · [Technical verification](qc/verification.json) · [Raw WAV takes](raw/)
"""
    (ROOT/"VS-003_REPORT.md").write_text(text,encoding="utf-8")

if __name__=="__main__":
    main()

