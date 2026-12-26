// ../REANIMATE/effect_library/core/v1/drawing.mjs
var clamp = (value) => Math.min(1, Math.max(0, value));
var mix = (a, b, p) => a + (b - a) * p;
var smooth = (p) => p * p * (3 - 2 * p);
var progress = (f, from, to, curve = smooth) => curve(clamp((f - from) / (to - from)));
function key(f, points) {
  for (let i = 1;i < points.length; i++) {
    const [a, v] = points[i - 1];
    const [b, next] = points[i];
    if (f <= b)
      return mix(v, next, progress(f, a, b, (p) => p));
  }
  return points.at(-1)[1];
}

// ../REANIMATE/effect_library/core/v1/effect.mjs
var commonDefaults = Object.freeze({
  background: "#050505",
  opacity: 1,
  scale: 1,
  speed: 1
});

// ../REANIMATE/effect_library/families/typography/v1/runtime.mjs
var mix2 = (a, b, p) => a + (b - a) * p;
var radians = (degrees) => degrees * Math.PI / 180;
var segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
var glyphs = (text) => Array.from(segmenter.segment(text), ({ segment }) => segment);
function rows(text, slots = Infinity) {
  const lines = text.replaceAll("\r", "").split(`
`);
  return lines.length > slots ? [...lines.slice(0, slots - 1), lines.slice(slots - 1).join(" ")] : lines;
}
function track(frame, poses) {
  return poses[0][1].map((_, index) => key(frame, poses.map(([time, value]) => [time, value[index]])));
}
function pivot(cx, x, y, rotation, sx = 1, sy = sx) {
  cx.translate(x, y);
  cx.rotate(radians(rotation));
  cx.scale(sx, sy);
  cx.translate(-x, -y);
}
function maskRect(cx, x, y, w, h) {
  cx.beginPath();
  cx.rect(x, y, w, h);
  cx.clip();
}
function setFont(cx, p, size, face = p.fontFamily, weight = p.fontWeight) {
  cx.font = `${weight} ${size}px ${face}`;
  cx.textAlign = "left";
  cx.textBaseline = "alphabetic";
  cx.letterSpacing = p.letterSpacing + "px";
}
function wordWidth(cx, text, p) {
  cx.save();
  setFont(cx, p, 100);
  const width = cx.measureText(text).width;
  cx.restore();
  return width;
}
function fitText(cx, text, box, p, overrides = {}) {
  const [x, y, width, height] = box;
  if (!text || width <= 0 || height <= 0)
    return;
  const { color = p.ink, face = p.fontFamily, weight = p.fontWeight, spread = 1, fillWidth = false } = overrides;
  const lines = rows(text);
  const lineHeight = Math.min(p.fontSize, height / (1 + (lines.length - 1) * p.lineSpacing));
  const alignment = { left: 0, center: 0.5, right: 1 }[p.alignment];
  cx.save();
  cx.fillStyle = color;
  setFont(cx, p, 100, face, weight);
  lines.forEach((line, index) => {
    if (!line.trim())
      return;
    const metrics = cx.measureText(line);
    const inkWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
    const inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    if (inkWidth <= 0 || inkHeight <= 0)
      return;
    const sy = lineHeight / inkHeight;
    const sx = fillWidth ? width / inkWidth : Math.min(width / inkWidth, sy);
    cx.save();
    cx.translate(x + (width - inkWidth * sx) * alignment, y + lineHeight * index * p.lineSpacing);
    cx.scale(sx, sy);
    if (spread === 1)
      cx.fillText(line, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent);
    else {
      const characters = glyphs(line);
      const advances = characters.map((char) => cx.measureText(char).width);
      let advance = metrics.actualBoundingBoxLeft;
      const spacing = cx.letterSpacing;
      cx.letterSpacing = "0px";
      characters.forEach((char, i) => {
        cx.fillText(char, advance * spread, metrics.actualBoundingBoxAscent);
        advance += advances[i];
      });
      cx.letterSpacing = spacing;
    }
    cx.restore();
  });
  cx.restore();
}
var source = Object.freeze({
  experiment: "TEST 02",
  originalVideo: "references/test_02_reference.mp4",
  approvedSource: "experiments/test_02/typography.js",
  approvedSourceSha256: "40092c01915a7a81a863fc8222655bd3cf83ba6f208871974b56e5c1d0add146",
  originalAssessment: ".reanimate/test-02/quality.md"
});

// ../REANIMATE/effect_library/families/typography/v1/layout.mjs
var openingX = [
  516,
  357,
  290,
  238,
  194,
  155,
  119,
  85,
  52,
  21,
  -11,
  -42,
  -73,
  -105,
  -138,
  -171,
  -207,
  -244,
  -283,
  -325,
  -373,
  -427,
  -493,
  -581,
  -795,
  -803,
  -1078,
  -1492,
  -1556,
  -1945,
  -2221,
  -2423,
  -2574
];
var openingShift = openingX.map((x, f) => [f, x - 516]);
function conveyor(cx, f, p) {
  const lines = rows(p.text);
  const lineHeight = 627 / (1 + (lines.length - 1) * p.lineSpacing);
  const offset = key(f, openingShift) * p.intensity;
  lines.forEach((line, index) => {
    const letters = glyphs(line);
    const advances = letters.map((letter) => letter.trim() ? 1 : 0.48);
    const travel = advances.slice(0, -1).reduce((sum, step) => sum + step, 0);
    const pitch = travel === 0 ? 509 : Math.min(820, 3065 / travel);
    const y = 46 + index * lineHeight * p.lineSpacing;
    const width = Math.max(1, pitch - 29 + p.letterSpacing * -0.8);
    const align = { left: 0, center: 0.5, right: 1 }[p.alignment];
    let x = 3 + offset + Math.max(0, 714 - (travel * pitch + width)) * align;
    for (const [i, letter] of letters.entries()) {
      if (letter.trim())
        fitText(cx, letter, [x, y, width, lineHeight], p, { fillWidth: p.stretch });
      x += pitch * advances[i];
    }
  });
}
var panelTrack = [
  [33, [364, 461, 473]],
  [34, [122, 504, 516]],
  [35, [1, 532, 545]],
  [36, [1, 552, 566]],
  [37, [1, 566, 580]],
  [38, [1, 576, 591]],
  [39, [1, 584, 599]],
  [40, [1, 588, 603]],
  [41, [1, 591, 606]],
  [42, [1, 592, 607]],
  [49, [1, 592, 607]],
  [50, [1, 491, 504]],
  [51, [1, 450, 462]],
  [52, [1, 423, 437]],
  [53, [1, 403, 432]],
  [54, [1, 388, 442]],
  [55, [1, 377, 475]],
  [56, [1, 369, 539]],
  [57, [1, 363, 609]],
  [58, [1, 359, 655]],
  [59, [1, 357, 682]],
  [60, [1, 356, 701]],
  [61, [1, 356, 714]],
  [62, [1, 356, 719]]
];
var inkShove = [[70, 0], [71, 3], [72, 9], [73, 17], [74, 25], [75, 35], [76, 43], [77, 44], [78, 12]];
var inkDrop = [
  [[57, 368], [58, 400], [59, 403], [60, 399], [61, 393], [62, 387], [64, 381], [67, 377], [78, 377]],
  [[62, 374], [63, 383], [64, 388], [65, 386], [68, 380], [70, 377], [78, 377]],
  [[71, 365], [72, 380], [73, 390], [74, 389], [76, 383], [78, 377]]
];
var panelCues = [57, 62, 71];
function panelReveal(cx, f, p) {
  const [left, top, bottom] = track(f, panelTrack);
  cx.fillStyle = p.panelColor;
  cx.fillRect(left, top, 719 - left, bottom - top);
  if (f < 57 || f >= 79)
    return;
  const lines = rows(p.text);
  const h = Math.min(100, 305 / (1 + (lines.length - 1) * p.lineSpacing));
  const shove = key(f, inkShove) * p.intensity;
  cx.save();
  if (p.mask)
    maskRect(cx, left, top, 719 - left, bottom - top);
  try {
    lines.forEach((line, row) => {
      const words = line.trim().split(/\s+/).filter(Boolean);
      const widths = words.map((word) => Math.max(1, wordWidth(cx, word, p)));
      const gap = Math.min(33, 145 / Math.max(1, words.length - 1));
      const room = 573 - gap * Math.max(0, words.length - 1);
      const sum = widths.reduce((a, b) => a + b, 0);
      const ratio = Math.min(room / Math.max(sum, 1), h / 72);
      const occupied = sum * ratio + gap * Math.max(0, words.length - 1);
      let x = 81 + shove + (573 - occupied) * { left: 0, center: 0.5, right: 1 }[p.alignment];
      words.forEach((word, i) => {
        const beat = words.length > 3 ? Math.floor(i * 3 / words.length) : i;
        const drop = mix2(377, key(f, inkDrop[beat]), p.intensity);
        const w = widths[i] * ratio;
        if (f >= panelCues[beat])
          fitText(cx, word, [x, drop + row * h * p.lineSpacing, w, h], p, { fillWidth: p.stretch });
        x += w + gap;
      });
    });
  } finally {
    cx.restore();
  }
}
var cardTrack = [
  [143, [719, 0]],
  [144, [434, 0]],
  [145, [377, 0]],
  [146, [360, 0]],
  [147, [354, 0]],
  [149, [354, 0]],
  [153, [360, 0]],
  [158, [360, 0]],
  [159, [481, 35]],
  [160, [502, 42]],
  [161, [514, 44]],
  [162, [516, 45]],
  [163, [512, 45.2]],
  [165, [505, 45.1]],
  [168, [502, 45]],
  [170, [502, 44.7]],
  [171, [502, 43.5]],
  [172, [500, 40]],
  [173, [507, 25.5]]
];
function knockoutCard(cx, f, p) {
  const [size, angle] = track(f, cardTrack);
  const lines = rows(p.text, 2);
  const side = mix2(360, size, p.intensity);
  cx.translate(f < 144 ? 360 : 362, f < 144 ? 360 : 361);
  pivot(cx, 0, 0, angle * p.intensity, Math.max(0.1, side / 502));
  cx.fillStyle = p.panelColor;
  cx.fillRect(-251, -251, 502, 502);
  if (p.mask)
    maskRect(cx, -251, -251, 502, 502);
  if (f >= 159)
    fitText(cx, lines[0], [-164, -241, 325, 299], p, { fillWidth: p.stretch });
  if (f >= 164 && lines[1]) {
    const y = 63 + (p.lineSpacing - 1.12) * 135;
    fitText(cx, lines[1], [-175, y, 344, Math.min(168, 251 - y)], p, { fillWidth: p.stretch });
  }
}
var tilt = [[221, 8], [222, 10.5], [224, 13], [228, 15], [254, 15]];
var topMotion = [
  [221, [89, 229, 81]],
  [224, [40, 205, 98]],
  [228, [14, 193, 105]],
  [232, [3, 188, 108]],
  [240, [-13, 179, 113]],
  [252, [-31, 170, 119]],
  [253, [-411, 169, 119]],
  [254, [-516, 169, 119]]
];
var lowX = [
  [221, 633],
  [223, 520],
  [226, 463],
  [230, 370],
  [234, 328],
  [238, 287],
  [242, 249],
  [246, 223],
  [250, 169],
  [252, 136],
  [253, -364],
  [254, -440]
];
var lowY = [[221, 405], [225, 413], [231, 418], [241, 423], [252, 425]];
var middleX = [[221, 340], [235, 340], [252, 337], [253, 674], [254, 800]];
var middleY = [[221, 318], [230, 304], [242, 302], [252, 299], [253, 309]];
function diagonalStack(cx, f, p) {
  const [x, y, h] = track(f, topMotion);
  const positions = [
    [x, y, 4.42],
    [key(f, middleX), key(f, middleY), 3.47],
    [key(f, lowX), key(f, lowY), 3.14]
  ];
  pivot(cx, 360, 360, key(f, tilt) * p.intensity);
  rows(p.text, 3).forEach((line, index) => {
    const [left, top, width] = positions[index];
    const targetLeft = mix2(positions[0][0], left, p.intensity);
    const targetTop = top + (p.lineSpacing - 1.12) * h * index;
    fitText(cx, line, [targetLeft, targetTop, h * width, h], p, { fillWidth: p.stretch });
  });
}
export {
  conveyor,
  diagonalStack,
  fitText,
  knockoutCard,
  panelReveal
};
