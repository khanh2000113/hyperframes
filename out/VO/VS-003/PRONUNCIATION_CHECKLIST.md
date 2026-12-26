# VS-003 Pronunciation checklist

The generation requests preserve the approved script exactly. Offline Whisper supplies a wording screen. Human listening is pending for stress, final consonants, speaker likeness and the naturalness of each switch. A recognition mismatch is a listening flag.

| Cue | Rendered cue window | Approved wording | Offline screen and listening check | Human check |
|---|---|---|---|---|
| VO_01 | 0.20–1.69 s | MAKE không chỉ có nghĩa là “làm”! | Recognized in auto pass. Listen for one clear MAKE with the /eɪ/ vowel and final /k/, then the switch back into Vietnamese. | ☐ |
| VO_02 | 3.57–4.73 s | Chọn quà mà phân vân? | Human wording check required. Neither available pass recovered the full line. Check all words, natural phrasing and the cue boundary. | ☐ |
| VO_03 | 4.73–6.07 s | I can't make up my mind! | Recognized in auto pass. Confirm “can’t” rather than “can.” Check the make‿up connection, the /p/ in “up,” stress on “mind” and its ending. | ☐ |
| VO_04 | 9.73–11.24 s | Nhắc bạn mang bánh? | Recognized in auto pass. Check all words, natural phrasing and the cue boundary. | ☐ |
| VO_05 | 11.24–12.68 s | Make sure you bring the cake! | Recognized in auto pass. Check the MAKE SURE instruction and stress on “cake.” Confirm “you,” “the,” and the /k/ on “cake.” | ☐ |
| VO_06 | 17.60–18.52 s | Đến vừa kịp lúc? | Recognized in auto pass. Check all words, natural phrasing and the cue boundary. | ☐ |
| VO_07 | 18.52–19.89 s | I made it just in time! | Recognized in auto pass. Confirm “made,” “it,” and “just,” with natural linking in “made it,” then stress on “time.” | ☐ |
| VO_08 | 23.13–24.50 s | Người nhận quà vui mừng: | Recognized in auto pass. Check all words, natural phrasing and the cue boundary. | ☐ |
| VO_09 | 24.50–25.47 s | You made my day! | Recognized in auto pass. Confirm “You made my day,” especially the distinction between “made” and “make” and stress on “day.” | ☐ |
| VO_10 | 27.87–29.49 s | Bốn cụm MAKE, một câu chuyện! | Human wording check required. Neither available pass recovered the full line. Listen for the second standalone MAKE, then a natural pause before the Vietnamese takeaway. | ☐ |
| VO_11 | 29.60–31.05 s | Lưu lại nhé! | Human wording check required. Neither available pass recovered the full line. Check all words, natural phrasing and the cue boundary. | ☐ |

[Auto-language transcription evidence](qc/asr_summary.json) · [Vietnamese follow-up](qc/asr_vi_retry.json) · [Human scorecard](HUMAN_LISTENING_SCORECARD.md)

The initial gift-choice take remains in the master. Whisper’s first Vietnamese pass heard “mở” where the script says “mà.” An alternate take with a line break recovered “mà” and heard “quá” where the script says “quà.” Compare both raw takes. Listen for the complete phrase “cụm MAKE” in the recap and for “nhé” in the CTA.

[Gift choice retake](raw/SEG_02_TAKE_02.wav) · [Retake transcription](qc/asr_retake.json) · [Focused Vietnamese screen](qc/targeted_vi_screen.json)
