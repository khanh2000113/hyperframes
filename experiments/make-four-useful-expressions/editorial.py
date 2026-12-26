"""Write the source-checked lesson report and editable external narration windows."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "out"
CAMBRIDGE = "https://dictionary.cambridge.org/dictionary/english/"
REFERENCES = [
    ("make-up-mind", "make-up-mind", "Deciding or choosing."),
    ("make-sure", "make-sure-that", "Checking or acting to ensure something happens."),
    ("make-it-to", "make", "Successfully reaching a place in this scene. Cambridge also records a broader success sense."),
    ("make-day", "make-day", "Making someone feel very happy."),
]
EXPECTED = [
    "I can't make up my mind!",
    "Make sure you bring the cake!",
    "I made it just in time!",
    "You made my day!",
]
WINDOWS = [
    (4,86,"vi",'MAKE không chỉ có nghĩa là "làm" đâu!'),
    (94,130,"vi","Phân vân chưa chọn được?"),
    (137,233,"en",EXPECTED[0]),
    (275,342,"vi","Nhớ kiểm tra cho chắc?"),
    (352,433,"en",EXPECTED[1]),
    (464,531,"vi","Đến vừa kịp giờ?"),
    (601,652,"en",EXPECTED[2]),
    (665,742,"vi","Khiến ai đó vui cả ngày?"),
    (766,828,"en",EXPECTED[3]),
    (845,904,"vi","Bốn cụm MAKE, bốn tình huống thực tế!"),
    (906,952,"vi","Lưu lại để dùng nhé!"),
]

def save(file, value):
    (OUT / file).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

def main():
    lessons = json.loads((HERE/"work/lessons.json").read_text(encoding="utf-8"))
    records = []
    for i, lesson in enumerate(lessons):
        if lesson["english"] != EXPECTED[i]:
            raise ValueError(lesson)
        intended, verified, sense = REFERENCES[i]
        report = dict(**lesson, providedUrl=CAMBRIDGE+intended, verifiedUrl=CAMBRIDGE+verified,
                      senseCheck=sense, approvedSentenceMatches=True)
        if i == 2:
            report["additionalSenseUrl"] = CAMBRIDGE+"make-it"
        if i == 3:
            report["speakerContext"] = "Birthday recipient, facing and thanking the coral-shirt organizer."
        records.append(report)
    save("make_four_fact_check.json",dict(title="MAKE — FOUR USEFUL EXPRESSIONS",examples=records,
         scope="The four glosses are situated examples. The hook says MAKE has uses beyond the Vietnamese gloss làm."))
    frames = [dict(id=f"vo_{i+1:02}",startFrame=start,endFrameExclusive=end,startSeconds=start/30,
                   endSeconds=end/30,availableSeconds=round((end-start)/30,3),lang=lang,line=line)
              for i,(start,end,lang,line) in enumerate(WINDOWS)]
    save("make_four_vo_cues.json",dict(fps=30,totalFrames=960,windows=frames,
         firstLineFrame=frames[0]["startFrame"],lastLineEndFrameExclusive=frames[-1]["endFrameExclusive"],
         syncStatus="Provisional edit windows. External recording duration, sync and quality have not been assessed.",
         pacingNote="The 1.70 s arrival line and 1.97 s recap line are the tightest reading holds. Actual performance may need a timing edit. No recording is available to measure a natural read."))

if __name__ == "__main__":
    main()
