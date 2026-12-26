"""Assemble reviewed acceptance evidence after the master has been inspected."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out"
WORK = HERE / "work"

def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def save(name,data):
    (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

delivery=load(WORK/"master-verification.json")
gate=load(WORK/"browser-check.json")
motion=load(WORK/"motion-measurements.json")
lesson=load(WORK/"lessons.json")
findings=load(WORK/"review-observations.json")
assert delivery["decodeAllStreams"] and gate["ok"]
evidence={str(frame):str(WORK/f"decoded-{frame:04}.png") for frame in delivery["frames"]}

def paths(frames):
    return {str(f):evidence[str(f)] for f in frames}

samples=[s for s in motion["samples"] if s["frame"] in [122,165,209,238,272,332,405,507,514,518,526,
          530,541,552,563,575,588,594,597,603,610,620,655,668,683,713,729,739,746,755,793]]
arrival=[{"frame":event["frame"],"side":event["id"].split("-")[1]} for event in motion["events"] if event["id"].startswith("arrival-")]
arrival_intervals=[b["frame"]-a["frame"] for a,b in zip(arrival,arrival[1:])]
save("make_four_character_motion_qc.json",{
    "creativeApproval":"Pending user review",
    "verifiedFrameEvidence":{
        "basis":"PNG frames extracted from the delivered MP4 using FFmpeg select by zero-based frame index.",
        "gaitSheet":str(WORK/"gait-sheet.png"),"contactSheet":str(WORK/"contact-sheet.png"),
        "carryGaitFrames":paths([214,223,236,248,260,272,284,296,308,321,335]),
        "arrivalGaitFrames":paths([508,514,518,525,530,535,541,548,552,557,563,568,575,581,588,594,597,603,610,620]),
        "turnAndReactionFrames":paths([405,514,594,603,610,683,696,713,747,755,780,793]),
        "contactFrames":paths([122,165,209,332,405,620,729,739,747,755])},
    "sourceLevelAssertions":{
        "baselineActorScale":.82,"episodeActorScale":.653,"scaleReductionPercent":round((1-.653/.82)*100,2),
        "canonicalArmRatio":.88,"arrivalLandings":arrival,"arrivalLandingIntervalsFrames":arrival_intervals,"plantedFootTargetErrorMaxLocal":motion["maxPlantGap"],
        "largestInterframeAnkleDisplacementAcrossAllTrackedRoutesLocal":motion["maxAnkleDelta"],
        "contactDistancesLocal":motion["contactErrors"],"samples":samples,
        "scope":"Distances are solver estimates in half-resolution SVG units. They measure target-to-endpoint error and do not measure painted edges. The painted frames are listed independently. The helper's doorway reorientation has an intentional short occlusion. Maximum ankle displacement is across both swing and plant phases."},
    "visualObservations":findings["motion"],
    "unresolvedIssues":findings["issues"],
})
files=["make_four_useful_expressions.mp4",*(f"make_four_qc_{i:02}.png" for i in range(1,5)),
       "make_four_fact_check.json","make_four_vo_cues.json","make_four_sfx_cues.json",
       "make_four_character_motion_qc.json","make_four_acceptance.json"]
sizes={n:(OUT/n).stat().st_size for n in files if n!="make_four_acceptance.json"}
report={
    "title":"MAKE — FOUR USEFUL EXPRESSIONS",
    "creativeApproval":"Pending user review",
    "content":{"status":"Verified text and contexts",
               "sentences":[dict(english=l["english"],speaker=l["role"],masterStill=STILL) for l,STILL in zip(lesson,files[1:5])],
               "factCheck":files[5]},
    "visual":{"observations":findings["visual"],"palette":{"background":"#F7F6F2","ink":"#141416","coral":"#E77964","gold":"#E4AE45"},
              "browserCheck":{"status":"Passed","lintErrors":gate["lint"]["errorCount"],"runtimeErrors":gate["runtime"]["errorCount"],
                              "layoutErrors":gate["layout"]["errorCount"],"contrast":gate["contrast"],
                              "advisories":[dict(code=i["code"],time=i["time"]) for i in gate["layout"]["findings"]]},
              "storySheet":str(WORK/"story-sheet.png")},
    "characterMotion":{"status":"Decoded-frame review with source-tracked contacts","details":files[-2]},
    "audio":{"codec":"AAC stereo at 48 kHz","voiceover":"Voiceover quality NOT ASSESSED",
             "music":False,"decodedPeakDbfs":delivery["decodedPeakDbfs"],"headroomDb":-delivery["decodedPeakDbfs"],
             "decodedSampleAlignment":delivery["sampleAlignment"],"cueFile":files[7]},
    "delivery":{"resolution":[1080,1920],"fps":30,"videoFrames":960,"seconds":32,"videoCodec":"H.264",
                "crf":delivery["crf"],"fullDecode":delivery["decodeAllStreams"],"loop":delivery["loop"],
                "loopSheet":str(WORK/"loop-sheet.png"),"masterVerification":str(WORK/"master-verification.json"),
                "fileSizesBytes":sizes},
    "issuesAndReviewLimits":findings["issues"],
}
save("make_four_acceptance.json",report)
# Include the review file's own size after the JSON shape has stabilized.
sizes[files[-1]]=(OUT/files[-1]).stat().st_size
for attempt in range(3):
    save("make_four_acceptance.json",report)
    size=(OUT/files[-1]).stat().st_size
    if size==sizes[files[-1]]:
        break
    sizes[files[-1]]=size
print(json.dumps(sizes,indent=2))
