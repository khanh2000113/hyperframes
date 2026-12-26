"use strict";
(() => {
  // ../character-typography-04/rig.ts
  var design = {
    head: [0, 13],
    radius: 62,
    stroke: 8,
    headFill: "#FFFFFF",
    ink: "#141416",
    torso: "M-38 87 Q0 71 39 87 Q63 98 57 131 L48 193 Q43 212 23 214 H-25 Q-46 212 -50 190 L-57 130 Q-61 101 -38 87Z",
    collar: "M-20 86 Q0 101 20 86",
    torsoFill: "#E8DDF9",
    originalShirt: "#FFE4DE",
    shoulders: [[-48, 115], [43, 115]],
    hips: [[-11, 210], [14, 210]],
    armControls: [[-80, 145], [82, 150]],
    neutralHands: [[-91, 197], [100, 196]],
    knees: [[-38, 269], [40, 274]],
    ankles: [[-70, 318], [67, 318]],
    toeLengths: [27, 20],
    pelvisY: 210
  };
  var distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  var point = (x, y) => [x, y];
  var deg = (x) => x * Math.PI / 180;
  var midQ = (a, c, b) => point(a[0] / 4 + c[0] / 2 + b[0] / 4, a[1] / 4 + c[1] / 2 + b[1] / 4);
  var elbows = design.shoulders.map((p, i) => midQ(p, design.armControls[i], design.neutralHands[i]));
  var lengths = {
    arms: design.shoulders.map((p, i) => [distance(p, elbows[i]), distance(elbows[i], design.neutralHands[i])]),
    legs: design.hips.map((p, i) => [distance(p, design.knees[i]), distance(design.knees[i], design.ankles[i])])
  };
  function bendSign(from, to, joint) {
    return Math.sign((to[0] - from[0]) * (joint[1] - from[1]) - (to[1] - from[1]) * (joint[0] - from[0]));
  }
  var elbowSigns = design.shoulders.map((p, i) => bendSign(p, design.neutralHands[i], elbows[i]));
  var kneeSigns = design.hips.map((p, i) => bendSign(p, design.ankles[i], design.knees[i]));
  var rotate = ([x, y], r) => point(x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r));
  function limb(origin, target, bones, sign, scale) {
    const near = bones[0] * scale, far = bones[1] * scale;
    const dx = target[0] - origin[0], dy = target[1] - origin[1];
    const actual = Math.hypot(dx, dy) || 1e-5;
    const reach = Math.max(Math.abs(near - far) + 1e-5, Math.min(near + far - 1e-5, actual));
    const axis = point(dx / actual, dy / actual);
    const along = (near * near - far * far + reach * reach) / (2 * reach);
    const bend = Math.sqrt(Math.max(0, near * near - along * along)) * sign;
    const joint = point(origin[0] + along * axis[0] - bend * axis[1], origin[1] + along * axis[1] + bend * axis[0]);
    return { origin, joint, end: point(origin[0] + axis[0] * reach, origin[1] + axis[1] * reach) };
  }
  function solve(p) {
    const { root, scale, lean: lean2, crouch } = p;
    const pelvis = point(root[0], root[1] - (108 - crouch) * scale);
    const toWorld = ([x, y]) => {
      const r = rotate([x * scale, (y - design.pelvisY) * scale], deg(lean2));
      return point(pelvis[0] + r[0], pelvis[1] + r[1]);
    };
    const headPivot = [0, 72];
    const offset = rotate([design.head[0] - headPivot[0], design.head[1] - headPivot[1]], deg(p.head ?? 0));
    const head = toWorld([headPivot[0] + offset[0], headPivot[1] + offset[1]]);
    const hands = p.hands ?? design.neutralHands.map(toWorld);
    const feet = p.feet ?? design.ankles.map(toWorld);
    const arms = design.shoulders.map((v, i) => limb(toWorld(v), hands[i], lengths.arms[i], elbowSigns[i], scale));
    const legs = design.hips.map((v, i) => limb(toWorld(v), feet[i], lengths.legs[i], p.profile ? kneeSigns[0] : kneeSigns[i], scale));
    return { pelvis, head, arms, legs, scale };
  }
  var fmt = ([x, y]) => x.toFixed(3) + " " + y.toFixed(3);
  function graphic(p) {
    const s = solve(p);
    const arm = s.arms.map(({ origin, joint, end }) => {
      const control = point(2 * joint[0] - (origin[0] + end[0]) / 2, 2 * joint[1] - (origin[1] + end[1]) / 2);
      return `<path d="M${fmt(origin)} Q${fmt(control)} ${fmt(end)}"/>`;
    }).join("");
    const leg = s.legs.map(({ origin, joint, end }, i) => {
      const a = deg(p.footTilt?.[i] ?? 0), length = design.toeLengths[i] * s.scale;
      const toe = point(end[0] + length * Math.cos(a), end[1] + length * Math.sin(a));
      return `<path d="M${fmt(origin)} L${fmt(joint)} ${fmt(end)} ${fmt(toe)}"/>`;
    }).join("");
    const torso = `<g transform="translate(${fmt(s.pelvis)}) rotate(${p.lean}) scale(${p.scale}) translate(0 -210)" stroke-width="${design.stroke}"><path d="${design.torso}" fill="${design.torsoFill}"/><path d="${design.collar}" stroke-width="5"/></g>`;
    return `<g fill="none" stroke="${design.ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${design.stroke * p.scale}">${leg}${arm}${torso}<circle cx="${s.head[0]}" cy="${s.head[1]}" r="${design.radius * s.scale}" fill="${design.headFill}"/></g>`;
  }

  // ../character-system/v1/geometry.ts
  function immutable(value) {
    if (typeof value === "object" && value !== null) {
      for (const child of Object.values(value)) immutable(child);
      Object.freeze(value);
    }
    return value;
  }
  var geometry = immutable(structuredClone(design));
  var boneLengths = immutable(structuredClone(lengths));
  var identity = Object.freeze({
    version: "1.0.0",
    visualBaseline: "TEST 05.1",
    rigSha256: "f75585a75e56a30cc5dde68a5359f15198190fc181f4e23226e3c8897721d2b3",
    facePresetSha256: "edcb1514a7a5f76aa1aab6f0ca8680a5bba27aad20b5a84ddbd81cc15a9fb074",
    neutralHeightLocal: 367,
    background: "#F7F6F2",
    accent: "#6D28D9"
  });

  // ../typography-object-morphing-05-1/character_scale.json
  var character_scale_default = {
    baselineScale: 0.59,
    uniformFactor: 0.85,
    scale: 0.5015,
    neutralHeightRigUnits: 367,
    faceVariant: "Series 2 facial expression V1",
    state: "Experimental, pending user review",
    rig: "../character-typography-04/rig.ts"
  };

  // ../character-system/v1/scale.ts
  function createScale(factor = character_scale_default.scale) {
    if (!Number.isFinite(factor) || factor <= 0) throw new RangeError("Scale must be finite and positive");
    return Object.freeze({ factor, soleRadius: geometry.stroke * factor / 2 });
  }
  var defaultScale = createScale();
  var scaleProvenance = Object.freeze({
    test05: character_scale_default.baselineScale,
    ratio: character_scale_default.uniformFactor,
    test051: character_scale_default.scale
  });

  // ../character-typography-03/glyph-outlines.json
  var glyph_outlines_default = { B: { width: 633, height: 740, contours: [[[0, 1], [0, 0], [0.60032, 0], [0.65561, 203e-5], [0.70616, 811e-5], [0.75197, 0.01824], [0.79305, 0.03243], [0.82938, 0.05008], [0.86098, 0.07061], [0.88784, 0.094], [0.90995, 0.12027], [0.92723, 0.14882], [0.93957, 0.17905], [0.94698, 0.21098], [0.94945, 0.24459], [0.94858, 0.26663], [0.94599, 0.28746], [0.94167, 0.30708], [0.93562, 0.32551], [0.92785, 0.34273], [0.91835, 0.35874], [0.90711, 0.37355], [0.89415, 0.38716], [0.86552, 0.41102], [0.83491, 0.43057], [0.80233, 0.44582], [0.76777, 0.45676], [0.76777, 0.46892], [0.79122, 0.47416], [0.81576, 0.48176], [0.84138, 0.49172], [0.86809, 0.50405], [0.89435, 0.51905], [0.91864, 0.53699], [0.94096, 0.5579], [0.9613, 0.58176], [0.97823, 0.60899], [0.99032, 0.64003], [0.99758, 0.67487], [1, 0.71351], [0.99753, 0.74894], [0.99013, 0.78361], [0.97778, 0.81753], [0.96051, 0.85068], [0.93794, 0.88197], [0.90976, 0.9103], [0.87594, 0.93568], [0.83649, 0.95811], [0.81451, 0.96793], [0.79083, 0.97644], [0.76544, 0.98364], [0.73835, 0.98953], [0.70956, 0.99411], [0.67906, 0.99738], [0.64686, 0.99935], [0.61295, 1], [0, 1]], [[0.53712, 0.21486], [0.30332, 0.21486], [0.30332, 0.38919], [0.53712, 0.38919], [0.56526, 0.38771], [0.58965, 0.38328], [0.61029, 0.37589], [0.62717, 0.36554], [0.6403, 0.35266], [0.64968, 0.33767], [0.65531, 0.32057], [0.65719, 0.30135], [0.65531, 0.28273], [0.64968, 0.26605], [0.6403, 0.25131], [0.62717, 0.23851], [0.61029, 0.22817], [0.58965, 0.22078], [0.56526, 0.21634], [0.53712, 0.21486]], [[0.55924, 0.58243], [0.30332, 0.58243], [0.30332, 0.78514], [0.55924, 0.78514], [0.59173, 0.78336], [0.61967, 0.77804], [0.64307, 0.76917], [0.66193, 0.75676], [0.67644, 0.74147], [0.68681, 0.72399], [0.69303, 0.70431], [0.6951, 0.68243], [0.69303, 0.66064], [0.68681, 0.64122], [0.67644, 0.62416], [0.66193, 0.60946], [0.64307, 0.59764], [0.61967, 0.58919], [0.59173, 0.58412], [0.55924, 0.58243]]] }, C: { width: 723, height: 760, contours: [[[0.52282, 1], [0.49082, 0.99933], [0.4598, 0.99733], [0.42978, 0.99399], [0.40076, 0.98931], [0.37273, 0.9833], [0.3457, 0.97595], [0.31965, 0.96726], [0.29461, 0.95724], [0.24758, 0.93405], [0.2047, 0.90724], [0.16598, 0.87681], [0.1314, 0.84276], [0.10088, 0.8058], [0.07434, 0.76661], [0.05178, 0.72521], [0.0332, 0.68158], [0.01867, 0.6366], [83e-4, 0.59112], [207e-5, 0.54515], [0, 0.49868], [207e-5, 0.45226], [83e-4, 0.40641], [0.01867, 0.36114], [0.0332, 0.31645], [0.05178, 0.27315], [0.07434, 0.23207], [0.10088, 0.19322], [0.1314, 0.15658], [0.16598, 0.12282], [0.2047, 0.0926], [0.24758, 0.06591], [0.29461, 0.04276], [0.31965, 0.03274], [0.3457, 0.02405], [0.37273, 0.0167], [0.40076, 0.01069], [0.42978, 601e-5], [0.4598, 267e-5], [0.49082, 67e-5], [0.52282, 0], [0.57616, 164e-5], [0.62552, 658e-5], [0.6709, 0.0148], [0.71231, 0.02632], [0.75009, 0.04042], [0.78458, 0.05641], [0.81578, 0.0743], [0.84371, 0.09408], [0.86865, 0.11513], [0.89091, 0.13684], [0.91049, 0.15921], [0.92739, 0.18224], [0.942, 0.20526], [0.9547, 0.22763], [0.96551, 0.24934], [0.97441, 0.27039], [0.98167, 0.29017], [0.98755, 0.30806], [0.99205, 0.32405], [0.99516, 0.33816], [0.99728, 0.34967], [0.99879, 0.35789], [0.9997, 0.36283], [1, 0.36447], [0.73721, 0.36447], [0.73677, 0.36316], [0.73548, 0.35921], [0.73332, 0.35263], [0.73029, 0.34342], [0.72597, 0.33244], [0.71992, 0.32056], [0.71214, 0.30777], [0.70263, 0.29408], [0.69087, 0.28039], [0.67635, 0.2676], [0.65906, 0.25572], [0.639, 0.24474], [0.61584, 0.23553], [0.58921, 0.22895], [0.55913, 0.225], [0.52559, 0.22368], [0.48578, 0.22619], [0.44934, 0.23372], [0.41628, 0.24626], [0.38658, 0.26382], [0.36035, 0.28532], [0.33766, 0.3097], [0.31851, 0.33697], [0.3029, 0.36711], [0.2908, 0.39901], [0.28216, 0.43158], [0.27697, 0.4648], [0.27524, 0.49868], [0.27697, 0.53257], [0.28216, 0.56579], [0.2908, 0.59836], [0.3029, 0.63026], [0.31851, 0.66044], [0.33766, 0.68783], [0.36035, 0.71242], [0.38658, 0.73421], [0.41628, 0.75206], [0.44934, 0.7648], [0.48578, 0.77245], [0.52559, 0.775], [0.55913, 0.77368], [0.58921, 0.76974], [0.61584, 0.76316], [0.639, 0.75395], [0.65906, 0.74301], [0.67635, 0.73125], [0.69087, 0.71867], [0.70263, 0.70526], [0.71214, 0.69186], [0.71992, 0.67928], [0.72597, 0.66752], [0.73029, 0.65658], [0.73332, 0.64737], [0.73548, 0.64079], [0.73677, 0.63684], [0.73721, 0.63553], [1, 0.63553], [0.9997, 0.63717], [0.99879, 0.64211], [0.99728, 0.65033], [0.99516, 0.66184], [0.99205, 0.67595], [0.98755, 0.69194], [0.98167, 0.70983], [0.97441, 0.72961], [0.96551, 0.75066], [0.9547, 0.77237], [0.942, 0.79474], [0.92739, 0.81776], [0.91049, 0.84079], [0.89091, 0.86316], [0.86865, 0.88487], [0.84371, 0.90592], [0.81578, 0.9257], [0.78458, 0.94359], [0.75009, 0.95958], [0.71231, 0.97368], [0.6709, 0.9852], [0.62552, 0.99342], [0.57616, 0.99836], [0.52282, 1]]] }, H: { width: 628, height: 740, contours: [[[0, 1], [0, 0], [0.30573, 0], [0.30573, 0.37568], [0.69427, 0.37568], [0.69427, 0], [1, 0], [1, 1], [0.69427, 1], [0.69427, 0.5973], [0.30573, 0.5973], [0.30573, 1], [0, 1]]] }, I: { width: 192, height: 740, contours: [[[0, 1], [0, 0], [1, 0], [1, 1], [0, 1]]] }, K: { width: 660, height: 740, contours: [[[0, 1], [0, 0], [0.29091, 0], [0.29091, 0.4], [0.63485, 0], [0.98636, 0], [0.55455, 0.47703], [1, 1], [0.63485, 1], [0.29091, 0.58243], [0.29091, 1], [0, 1]]] }, N: { width: 640, height: 740, contours: [[[0, 1], [0, 0], [0.27656, 0], [0.70312, 0.55541], [0.70312, 0], [1, 0], [1, 1], [0.72031, 1], [0.29688, 0.47297], [0.29688, 1], [0, 1]]] }, O: { width: 770, height: 760, contours: [[[0.5, 1], [0.46932, 0.99933], [0.43961, 0.99733], [0.41088, 0.99399], [0.38312, 0.98931], [0.35633, 0.9833], [0.33052, 0.97595], [0.30568, 0.96726], [0.28182, 0.95724], [0.23701, 0.93405], [0.1961, 0.90724], [0.15909, 0.87681], [0.12597, 0.84276], [0.09671, 0.8058], [0.07127, 0.76661], [0.04963, 0.72521], [0.03182, 0.68158], [0.0179, 0.6366], [795e-5, 0.59112], [199e-5, 0.54515], [0, 0.49868], [199e-5, 0.45226], [795e-5, 0.40641], [0.0179, 0.36114], [0.03182, 0.31645], [0.04963, 0.27315], [0.07127, 0.23207], [0.09671, 0.19322], [0.12597, 0.15658], [0.15909, 0.12282], [0.1961, 0.0926], [0.23701, 0.06591], [0.28182, 0.04276], [0.30568, 0.03274], [0.33052, 0.02405], [0.35633, 0.0167], [0.38312, 0.01069], [0.41088, 601e-5], [0.43961, 267e-5], [0.46932, 67e-5], [0.5, 0], [0.53068, 67e-5], [0.56039, 267e-5], [0.58912, 601e-5], [0.61688, 0.01069], [0.64367, 0.0167], [0.66948, 0.02405], [0.69432, 0.03274], [0.71818, 0.04276], [0.76303, 0.06591], [0.80406, 0.0926], [0.84127, 0.12282], [0.87468, 0.15658], [0.90418, 0.19322], [0.92971, 0.23207], [0.95126, 0.27315], [0.96883, 0.31645], [0.98247, 0.36114], [0.99221, 0.40641], [0.99805, 0.45226], [1, 0.49868], [0.99805, 0.54515], [0.99221, 0.59112], [0.98247, 0.6366], [0.96883, 0.68158], [0.95126, 0.72521], [0.92971, 0.76661], [0.90418, 0.8058], [0.87468, 0.84276], [0.84127, 0.87681], [0.80406, 0.90724], [0.76303, 0.93405], [0.71818, 0.95724], [0.69432, 0.96726], [0.66948, 0.97595], [0.64367, 0.9833], [0.61688, 0.98931], [0.58912, 0.99399], [0.56039, 0.99733], [0.53068, 0.99933], [0.5, 1]], [[0.5, 0.775], [0.53856, 0.77249], [0.5737, 0.76497], [0.60544, 0.75243], [0.63377, 0.73487], [0.65873, 0.71332], [0.68036, 0.68882], [0.69866, 0.66135], [0.71364, 0.63092], [0.72528, 0.59873], [0.7336, 0.56595], [0.7386, 0.53261], [0.74026, 0.49868], [0.7386, 0.4648], [0.7336, 0.43158], [0.72528, 0.39901], [0.71364, 0.36711], [0.69866, 0.33697], [0.68036, 0.3097], [0.65873, 0.28532], [0.63377, 0.26382], [0.60544, 0.24626], [0.5737, 0.23372], [0.53856, 0.22619], [0.5, 0.22368], [0.46201, 0.22619], [0.42727, 0.23372], [0.39578, 0.24626], [0.36753, 0.26382], [0.34257, 0.28532], [0.32094, 0.3097], [0.30264, 0.33697], [0.28766, 0.36711], [0.27601, 0.39901], [0.26769, 0.43158], [0.2627, 0.4648], [0.26104, 0.49868], [0.2627, 0.53261], [0.26769, 0.56595], [0.27601, 0.59873], [0.28766, 0.63092], [0.30264, 0.66135], [0.32094, 0.68882], [0.34257, 0.71332], [0.36753, 0.73487], [0.39578, 0.75243], [0.42727, 0.76497], [0.46201, 0.77249], [0.5, 0.775]]] }, P: { width: 617, height: 740, contours: [[[0, 1], [0, 0], [0.53971, 0], [0.57739, 77e-5], [0.61345, 308e-5], [0.64789, 694e-5], [0.68071, 0.01233], [0.71191, 0.01927], [0.74149, 0.02774], [0.76945, 0.03776], [0.79579, 0.04932], [0.82052, 0.06209], [0.84365, 0.07572], [0.86519, 0.09021], [0.88513, 0.10557], [0.90348, 0.1218], [0.92023, 0.13889], [0.93539, 0.15685], [0.94895, 0.17568], [0.96091, 0.19506], [0.97128, 0.2147], [0.98006, 0.23459], [0.98724, 0.25473], [0.99282, 0.27513], [0.99681, 0.29578], [0.9992, 0.31668], [1, 0.33784], [0.9992, 0.35901], [0.99681, 0.37994], [0.99282, 0.40064], [0.98724, 0.42111], [0.98006, 0.44135], [0.97128, 0.46136], [0.96091, 0.48113], [0.94895, 0.50068], [0.93539, 0.51966], [0.92023, 0.53775], [0.90348, 0.55496], [0.88513, 0.57128], [0.86519, 0.58672], [0.84365, 0.60127], [0.82052, 0.61493], [0.79579, 0.6277], [0.76945, 0.63926], [0.74149, 0.64928], [0.71191, 0.65776], [0.68071, 0.6647], [0.64789, 0.67009], [0.61345, 0.67394], [0.57739, 0.67626], [0.53971, 0.67703], [0.31118, 0.67703], [0.31118, 1], [0, 1]], [[0.53809, 0.22568], [0.31118, 0.22568], [0.31118, 0.4527], [0.53809, 0.4527], [0.57298, 0.45046], [0.60312, 0.44375], [0.62849, 0.43256], [0.64911, 0.41689], [0.66506, 0.39861], [0.67646, 0.37956], [0.6833, 0.35976], [0.68558, 0.33919], [0.6833, 0.31807], [0.67646, 0.29797], [0.66506, 0.27889], [0.64911, 0.26081], [0.62849, 0.24544], [0.60312, 0.23446], [0.57298, 0.22787], [0.53809, 0.22568]]] }, R: { width: 620, height: 740, contours: [[[0, 1], [0, 0], [0.52581, 0], [0.59073, 228e-5], [0.65161, 912e-5], [0.70847, 0.02052], [0.76129, 0.03649], [0.80927, 0.05688], [0.85161, 0.08159], [0.88831, 0.1106], [0.91935, 0.14392], [0.93259, 0.16217], [0.94405, 0.18146], [0.95376, 0.20178], [0.96169, 0.22314], [0.96787, 0.24553], [0.97228, 0.26896], [0.97492, 0.29342], [0.97581, 0.31892], [0.97494, 0.34378], [0.97233, 0.36769], [0.96798, 0.39066], [0.9619, 0.41267], [0.95407, 0.43373], [0.94451, 0.45384], [0.9332, 0.473], [0.92016, 0.49122], [0.88977, 0.52454], [0.85423, 0.55355], [0.81356, 0.57825], [0.76774, 0.59865], [1, 1], [0.65968, 1], [0.45806, 0.63784], [0.30968, 0.63784], [0.30968, 1], [0, 1]], [[0.52097, 0.22297], [0.30968, 0.22297], [0.30968, 0.43108], [0.52097, 0.43108], [0.55171, 0.42939], [0.57944, 0.42432], [0.60413, 0.41588], [0.62581, 0.40405], [0.64345, 0.3891], [0.65605, 0.37128], [0.66361, 0.35059], [0.66613, 0.32703], [0.66361, 0.30291], [0.65605, 0.28193], [0.64345, 0.26406], [0.62581, 0.24932], [0.60413, 0.2378], [0.57944, 0.22956], [0.55171, 0.22462], [0.52097, 0.22297]]] }, S: { width: 631, height: 760, contours: [[[0.51506, 1], [0.45627, 0.99852], [0.40194, 0.99408], [0.35207, 0.98668], [0.30666, 0.97632], [0.26535, 0.96365], [0.22781, 0.94934], [0.19404, 0.93339], [0.16403, 0.91579], [0.13733, 0.89704], [0.11351, 0.87763], [0.09256, 0.85757], [0.07448, 0.83684], [0.05893, 0.81612], [0.04556, 0.79605], [0.03437, 0.77664], [0.02536, 0.75789], [0.01813, 0.7403], [0.01228, 0.72434], [782e-5, 0.71003], [475e-5, 0.69737], [267e-5, 0.68701], [119e-5, 0.67961], [3e-4, 0.67516], [0, 0.67368], [0.30745, 0.67368], [0.30784, 0.67484], [0.30903, 0.67829], [0.31101, 0.68405], [0.31379, 0.69211], [0.3179, 0.70169], [0.32389, 0.71201], [0.33177, 0.72307], [0.34152, 0.73487], [0.35365, 0.74667], [0.36866, 0.75773], [0.38654, 0.76805], [0.40729, 0.77763], [0.43146, 0.78569], [0.45959, 0.79145], [0.49168, 0.7949], [0.52773, 0.79605], [0.55023, 0.79559], [0.57097, 0.7942], [0.58995, 0.79189], [0.60717, 0.78865], [0.62264, 0.78449], [0.63634, 0.7794], [0.64829, 0.77339], [0.65848, 0.76645], [0.67477, 0.75136], [0.68641, 0.73569], [0.69339, 0.71945], [0.69572, 0.70263], [0.69399, 0.68762], [0.68879, 0.67418], [0.68012, 0.66229], [0.66799, 0.65197], [0.65159, 0.64305], [0.63015, 0.63536], [0.60365, 0.62891], [0.57211, 0.62368], [0.41521, 0.60263], [0.36519, 0.59433], [0.31656, 0.58388], [0.26931, 0.5713], [0.22345, 0.55658], [0.18042, 0.53906], [0.14164, 0.51809], [0.10712, 0.49367], [0.07686, 0.46579], [0.06368, 0.45041], [0.05225, 0.43388], [0.04258, 0.4162], [0.03467, 0.39737], [0.02851, 0.37738], [0.02412, 0.35625], [0.02148, 0.33396], [0.0206, 0.31053], [0.02148, 0.28785], [0.02412, 0.26587], [0.02851, 0.24459], [0.03467, 0.22401], [0.04258, 0.20413], [0.05225, 0.18495], [0.06368, 0.16647], [0.07686, 0.14868], [0.10801, 0.11571], [0.14521, 0.08651], [0.18844, 0.0611], [0.23772, 0.03947], [0.29249, 0.0222], [0.35222, 987e-5], [0.4169, 247e-5], [0.48653, 0], [0.54071, 136e-5], [0.59073, 543e-5], [0.63659, 0.01221], [0.67829, 0.02171], [0.71622, 0.03339], [0.75079, 0.04671], [0.78199, 0.06168], [0.80983, 0.07829], [0.83469, 0.09593], [0.85697, 0.11398], [0.87668, 0.13244], [0.89382, 0.15132], [0.90868, 0.17019], [0.92155, 0.18865], [0.93245, 0.2067], [0.94136, 0.22434], [0.94859, 0.24095], [0.95444, 0.25592], [0.95889, 0.26924], [0.96197, 0.28092], [0.96405, 0.29042], [0.96553, 0.2972], [0.96642, 0.30127], [0.96672, 0.30263], [0.66719, 0.30263], [0.66685, 0.30169], [0.66581, 0.29885], [0.66407, 0.29412], [0.66165, 0.2875], [0.65803, 0.27969], [0.65273, 0.27138], [0.64575, 0.26258], [0.63708, 0.25329], [0.62644, 0.244], [0.61351, 0.2352], [0.59831, 0.22689], [0.58082, 0.21908], [0.56057, 0.21246], [0.53704, 0.20773], [0.51025, 0.20489], [0.48019, 0.20395], [0.45161, 0.20485], [0.42611, 0.20757], [0.40367, 0.21209], [0.38431, 0.21842], [0.36777, 0.22607], [0.3538, 0.23454], [0.34241, 0.24383], [0.3336, 0.25395], [0.32701, 0.26447], [0.32231, 0.275], [0.31948, 0.28553], [0.31854, 0.29605], [0.32127, 0.31386], [0.32944, 0.32911], [0.34306, 0.34182], [0.36212, 0.35197], [0.38515, 0.36032], [0.41066, 0.3676], [0.43864, 0.37381], [0.4691, 0.37895], [0.63391, 0.40132], [0.6821, 0.40917], [0.72841, 0.41957], [0.77283, 0.43252], [0.81537, 0.44803], [0.85494, 0.46637], [0.89045, 0.48783], [0.9219, 0.51242], [0.94929, 0.54013], [0.96117, 0.55523], [0.97147, 0.57126], [0.98019, 0.58821], [0.98732, 0.60609], [0.99287, 0.62489], [0.99683, 0.64461], [0.99921, 0.66527], [1, 0.68684], [0.99911, 0.70923], [0.99643, 0.731], [0.99198, 0.75216], [0.98574, 0.7727], [0.97771, 0.79262], [0.96791, 0.81192], [0.95632, 0.83061], [0.94295, 0.84868], [0.92789, 0.86596], [0.91125, 0.88228], [0.89303, 0.89763], [0.87322, 0.91201], [0.85182, 0.92542], [0.82884, 0.93787], [0.80428, 0.94935], [0.77813, 0.95987], [0.72128, 0.97743], [0.65848, 0.98997], [0.58974, 0.99749], [0.51506, 1]]] }, T: { width: 640, height: 740, contours: [[[0.35, 1], [0.35, 0.22432], [0, 0.22432], [0, 0], [1, 0], [1, 0.22432], [0.65, 0.22432], [0.65, 1], [0.35, 1]]] }, U: { width: 626, height: 750, contours: [[[0.5, 1], [0.45457, 0.99867], [0.40935, 0.99467], [0.36432, 0.988], [0.31949, 0.97867], [0.27586, 0.96633], [0.23442, 0.95067], [0.19519, 0.93167], [0.15815, 0.90933], [0.124, 0.88338], [0.09345, 0.8535], [0.06649, 0.81971], [0.04313, 0.782], [0.02426, 0.74004], [0.01078, 0.6935], [27e-4, 0.64238], [0, 0.58667], [0, 0], [0.30671, 0], [0.30671, 0.58667], [0.3096, 0.62133], [0.31829, 0.65333], [0.33277, 0.68267], [0.35304, 0.70933], [0.36547, 0.72121], [0.37959, 0.7315], [0.39542, 0.74021], [0.41294, 0.74733], [0.43216, 0.75288], [0.45308, 0.75683], [0.47569, 0.75921], [0.5, 0.76], [0.52431, 0.75921], [0.54692, 0.75683], [0.56784, 0.75288], [0.58706, 0.74733], [0.60458, 0.74021], [0.62041, 0.7315], [0.63453, 0.72121], [0.64696, 0.70933], [0.66723, 0.68267], [0.68171, 0.65333], [0.6904, 0.62133], [0.69329, 0.58667], [0.69329, 0], [1, 0], [1, 0.58667], [0.9973, 0.64238], [0.98922, 0.6935], [0.97574, 0.74004], [0.95687, 0.782], [0.93351, 0.81971], [0.90655, 0.8535], [0.876, 0.88338], [0.84185, 0.90933], [0.80481, 0.93167], [0.76558, 0.95067], [0.72414, 0.96633], [0.68051, 0.97867], [0.63568, 0.988], [0.59065, 0.99467], [0.54543, 0.99867], [0.5, 1]]] }, W: { width: 1051, height: 740, contours: [[[0.16746, 1], [0, 0], [0.18078, 0], [0.29115, 0.67162], [0.40533, 0], [0.59467, 0], [0.70885, 0.67162], [0.81922, 0], [1, 0], [0.83254, 1], [0.59182, 1], [0.50048, 0.45135], [0.40818, 1], [0.16746, 1]]] }, Y: { width: 714, height: 740, contours: [[[0.36555, 1], [0.36555, 0.66622], [0, 0], [0.29412, 0], [0.5, 0.4], [0.70448, 0], [1, 0], [0.63445, 0.66622], [0.63445, 1], [0.36555, 1]]] }, D: { width: 676, height: 740, contours: [[[0, 1], [0, 0], [0.45266, 0], [0.48617, 67e-5], [0.51863, 266e-5], [0.55005, 599e-5], [0.58044, 0.01064], [0.60978, 0.01663], [0.63808, 0.02394], [0.66535, 0.03259], [0.69157, 0.04257], [0.74085, 0.06567], [0.78587, 0.0924], [0.82665, 0.12276], [0.86317, 0.15676], [0.89539, 0.19367], [0.92326, 0.23277], [0.94679, 0.27407], [0.96598, 0.31757], [0.98086, 0.36242], [0.99149, 0.40777], [0.99787, 0.45363], [1, 0.5], [0.99787, 0.54637], [0.99149, 0.59223], [0.98086, 0.63758], [0.96598, 0.68243], [0.94679, 0.72593], [0.92326, 0.76723], [0.89539, 0.80633], [0.86317, 0.84324], [0.82665, 0.87724], [0.78587, 0.9076], [0.74085, 0.93433], [0.69157, 0.95743], [0.66535, 0.96741], [0.63808, 0.97606], [0.60978, 0.98337], [0.58044, 0.98936], [0.55005, 0.99401], [0.51863, 0.99734], [0.48617, 0.99933], [0.45266, 1], [0, 1]], [[0.43935, 0.22703], [0.28402, 0.22703], [0.28402, 0.76892], [0.43935, 0.76892], [0.48521, 0.76643], [0.52663, 0.75895], [0.56361, 0.74649], [0.59615, 0.72905], [0.62449, 0.70773], [0.64885, 0.68361], [0.66924, 0.65671], [0.68565, 0.62703], [0.69827, 0.59561], [0.70729, 0.56351], [0.71269, 0.53074], [0.7145, 0.4973], [0.71269, 0.46389], [0.70729, 0.43125], [0.69827, 0.39937], [0.68565, 0.36824], [0.66924, 0.33885], [0.64885, 0.31216], [0.62449, 0.28818], [0.59615, 0.26689], [0.56361, 0.24945], [0.52663, 0.23699], [0.48521, 0.22952], [0.43935, 0.22703]]] } };

  // ../character-typography-03/geometry.ts
  function isOutlineTable(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
    return Object.values(value).every((entry) => {
      if (entry === null || typeof entry !== "object") return false;
      if (!("width" in entry) || !("height" in entry) || !("contours" in entry)) return false;
      return typeof entry.width === "number" && Number.isFinite(entry.width) && entry.width > 0 && typeof entry.height === "number" && Number.isFinite(entry.height) && entry.height > 0 && Array.isArray(entry.contours) && entry.contours.every((contour) => Array.isArray(contour) && contour.every((point2) => Array.isArray(point2) && point2.length === 2 && point2.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate))));
    });
  }
  var outlineData = glyph_outlines_default;
  if (!isOutlineTable(outlineData)) throw new TypeError("Invalid glyph outline table");
  var outlines = outlineData;
  var clamp = (v) => Math.max(0, Math.min(1, v));
  var mix = (a, b, t) => a + (b - a) * t;
  var smooth = (t) => t * t * (3 - 2 * t);
  var soft = (t) => t * t * t * (t * (6 * t - 15) + 10);
  var step = (f, a, b, ease = smooth) => ease(clamp((f - a) / (b - a)));
  var pointMix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  function flow(frame, knots) {
    const next = knots.findIndex(([f]) => f >= frame);
    if (next < 0) return knots.at(-1)[1];
    if (!next) return knots[0][1];
    const slope = (i) => (knots[i + 1][1] - knots[i][1]) / (knots[i + 1][0] - knots[i][0]);
    const velocity = (i) => {
      if (i === 0 || i === knots.length - 1) return 0;
      const a2 = slope(i - 1), b2 = slope(i);
      return a2 * b2 > 0 ? 2 * a2 * b2 / (a2 + b2) : 0;
    };
    const [a, u] = knots[next - 1], [b, v] = knots[next];
    const t = (frame - a) / (b - a), t2 = t * t, t3 = t * t2;
    return (2 * t3 - 3 * t2 + 1) * u + (t3 - 2 * t2 + t) * (b - a) * velocity(next - 1) + (-2 * t3 + 3 * t2) * v + (t3 - t2) * (b - a) * velocity(next);
  }
  var center = [0.5, 0.5];
  var cross = (x, y, u, v) => x * v - y * u;
  function sampleContour(contour, theta) {
    const dx = Math.cos(theta), dy = Math.sin(theta);
    const intersections = [];
    for (let i = 0; i < contour.length; i++) {
      const a = contour[i], b = contour[(i + 1) % contour.length];
      const vx = b[0] - a[0], vy = b[1] - a[1], ax = a[0] - center[0], ay = a[1] - center[1];
      const denominator = cross(dx, dy, vx, vy);
      if (Math.abs(denominator) < 1e-9) continue;
      const t = cross(ax, ay, vx, vy) / denominator;
      const u = cross(ax, ay, dx, dy) / denominator;
      if (t > 0 && u >= -1e-8 && u < 1 - 1e-8) intersections.push(t);
    }
    if (intersections.length !== 1) throw new Error("O contour is not compatible with unique radial sampling");
    return intersections[0];
  }
  var angles = Array.from({ length: 128 }, (_, i) => 2 * Math.PI * i / 128);
  var [outerSource, counterSource] = outlines.O.contours.map((c) => angles.map((a) => sampleContour(c, a)));
  if (!outerSource.every((value, i) => value > counterSource[i])) throw new Error("O contour order is invalid");

  // ../typography-object-morphing-05-1/expressions.ts
  var expressions = {
    NEUTRAL: { eyeWidth: 3.7, eyeHeight: 5.2, spread: 16, gaze: 4, mouthWidth: 10, curve: 0, opening: 0 },
    HAPPY: { eyeWidth: 3.8, eyeHeight: 4.9, spread: 16, gaze: 5, mouthWidth: 14, curve: 9, opening: 0 },
    SURPRISED: { eyeWidth: 4.4, eyeHeight: 7.2, spread: 16.5, gaze: 6, mouthWidth: 8, curve: 0, opening: 8.5 },
    FOCUS: { eyeWidth: 4.1, eyeHeight: 4, spread: 16, gaze: 7, mouthWidth: 10, curve: -1.8, opening: 0 },
    EFFORT: { eyeWidth: 4.2, eyeHeight: 3.5, spread: 15.5, gaze: 6, mouthWidth: 11, curve: -3.5, opening: 1.2 },
    EXCITED: { eyeWidth: 4.2, eyeHeight: 6, spread: 16, gaze: 5, mouthWidth: 16, curve: 10, opening: 4.5 },
    SATISFIED: { eyeWidth: 3.9, eyeHeight: 4.7, spread: 16, gaze: 1.5, mouthWidth: 13, curve: 7.5, opening: 0 }
  };
  function blendExpressions(a, b, u) {
    return Object.fromEntries(Object.keys(b).map((k) => {
      const name = k;
      return [name, mix(a[name], b[name], u)];
    }));
  }

  // ../character-system/v1/expressions.ts
  var presets = Object.freeze(Object.fromEntries(Object.entries(expressions).map(([key2, value]) => [key2, Object.freeze({ ...value })])));
  function createExpressionTrack(clock2, initial, cues, blinkCues = []) {
    const blends = [];
    const at2 = (frame, blend) => {
      if (!blend) return { ...presets[initial] };
      const u = blend.duration ? step(frame, blend.start, blend.start + blend.duration, soft) : 1;
      return blendExpressions(blend.from, blend.to, u);
    };
    const ordered = cues.map((c) => ({ ...c, start: clock2.frame(c.event) })).sort((a, b) => a.start - b.start);
    for (const cue of ordered) {
      if (!Number.isInteger(cue.transitionFrames) || cue.transitionFrames < 0 || blends.at(-1)?.start === cue.start) {
        throw new Error("Invalid expression transition " + cue.event);
      }
      blends.push({ start: cue.start, duration: cue.transitionFrames, from: at2(cue.start, blends.at(-1)), to: presets[cue.expression] });
    }
    const blinks = blinkCues.map((c) => {
      const width = c.halfWidth ?? 2;
      if (!Number.isFinite(width) || width <= 0) throw new RangeError("Invalid blink width");
      return { frame: clock2.frame(c.event), width };
    });
    return (frame) => {
      const active = blends.findLast((c) => c.start <= frame);
      const values = at2(frame, active);
      const closed = blinks.reduce((a, b) => Math.max(a, 1 - Math.abs(frame - b.frame) / b.width), 0);
      return { ...values, eyeHeight: mix(values.eyeHeight, 0.9, closed) };
    };
  }
  function headAttachment(pose) {
    const [x, y] = solve(pose).head;
    return { x, y, rotation: pose.lean + (pose.head ?? 0), scale: pose.scale };
  }
  function renderFaceSvg(pose, v) {
    const { x, y, rotation, scale } = headAttachment(pose);
    const cx = v.gaze * 0.78, cy = 20, w = v.mouthWidth, open = v.opening > 0.1;
    const mouth = "M" + (cx - w) + " " + cy + " Q" + cx + " " + (cy + v.curve - v.opening) + " " + (cx + w) + " " + cy + (open ? " Q" + cx + " " + (cy + v.curve + v.opening * 1.5) + " " + (cx - w) + " " + cy + "Z" : "");
    const eyes = [v.gaze - v.spread, v.gaze + v.spread].map((g) => '<ellipse cx="' + g + '" cy="-8" rx="' + v.eyeWidth + '" ry="' + v.eyeHeight + '" fill="' + geometry.ink + '"/>').join("");
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rotation + ") scale(" + scale + ')">' + eyes + '<path d="' + mouth + '" fill="' + (open ? geometry.ink : "none") + '" stroke="' + geometry.ink + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }

  // ../character-system/v1/events.ts
  function createMotionClock(fps, definitions) {
    if (!Number.isFinite(fps) || fps <= 0) throw new RangeError("FPS must be finite and positive");
    const records = /* @__PURE__ */ new Map();
    for (const event2 of definitions) {
      if (!event2.id || !event2.kind || records.has(event2.id) || !Number.isInteger(event2.frame) || event2.frame < 0) {
        throw new Error("Invalid motion event " + event2.id);
      }
      if (event2.sfx) {
        const [material, duration, gain, pan] = event2.sfx;
        if (!material || !Number.isFinite(duration) || duration <= 0 || !Number.isFinite(gain) || gain < 0 || !Number.isFinite(pan) || Math.abs(pan) > 1) {
          throw new Error("Invalid sound cue for " + event2.id);
        }
      }
      const after = event2.after && Object.freeze([...event2.after]);
      const sfx = event2.sfx && Object.freeze([...event2.sfx]);
      records.set(event2.id, Object.freeze({ ...event2, after, sfx }));
    }
    function event(id) {
      const record = records.get(id);
      if (!record) throw new Error("Unknown motion event " + id);
      return record;
    }
    const ordered = Object.freeze([...records.values()].sort((a, b) => a.frame - b.frame));
    for (const item of ordered) {
      for (const predecessor of item.after ?? []) {
        if (event(predecessor).frame >= item.frame) throw new Error("Event must follow " + predecessor + ": " + item.id);
      }
    }
    const frame = (id) => event(id).frame;
    return Object.freeze({ fps, ordered, event, frame, occurred: (id, f) => f >= frame(id) });
  }

  // ../character-system/v1/contacts.ts
  function localPoint(surface, [x, y]) {
    const theta = surface.rotation * Math.PI / 180, sin = Math.sin(theta), cos = Math.cos(theta);
    return [surface.origin[0] + x * cos - y * sin, surface.origin[1] + x * sin + y * cos];
  }
  function surfaceFoot(surface, local, soleRadius) {
    return (frame) => {
      const state = surface(frame);
      return { point: localPoint(state, [local[0], local[1] - soleRadius]), tilt: state.rotation };
    };
  }
  var floorFoot = (x, y, soleRadius) => surfaceFoot(() => ({ origin: [x, y], rotation: 0 }), [0, 0], soleRadius);
  function phase(frame, start, end) {
    return end === start ? Number(frame >= start) : step(frame, start, end, soft);
  }
  function applyHandContact(sample, frame, window2) {
    const { approachStart, lockStart, releaseStart, releaseEnd, anchor, hand, id, easeInPower = 1 } = window2;
    const valid = [approachStart, lockStart, releaseStart, releaseEnd, easeInPower].every(Number.isFinite);
    if (!valid || approachStart > lockStart || lockStart > releaseStart || releaseStart > releaseEnd || easeInPower <= 0) {
      throw new Error("Invalid contact window " + id);
    }
    if (frame < approachStart || frame > releaseEnd) return sample;
    const locked = frame >= lockStart && frame <= releaseStart;
    const weight = locked ? 1 : phase(frame, approachStart, lockStart) ** easeInPower * (1 - phase(frame, releaseStart, releaseEnd));
    const target = anchor(frame);
    const endpoint = hand === 0 ? "leftHand" : "rightHand";
    if (sample.contacts.some((contact) => contact.endpoint === endpoint)) throw new Error("Overlapping hand contact " + id);
    const pose = sample.pose;
    const free = pose.hands ?? solve(pose).arms.map((limb2) => limb2.end);
    const hands = [free[0], free[1]];
    hands[hand] = pointMix(hands[hand], target, weight);
    return { pose: { ...pose, hands }, contacts: locked ? [...sample.contacts, { id, endpoint, target }] : sample.contacts };
  }
  function endpoints(pose) {
    const { arms, legs, pelvis } = solve(pose);
    return { leftHand: arms[0].end, rightHand: arms[1].end, leftFoot: legs[0].end, rightFoot: legs[1].end, pelvis };
  }
  function contactErrors(sample) {
    const positions = endpoints(sample.pose);
    return sample.contacts.map((c) => ({ ...c, error: distance(positions[c.endpoint], c.target) }));
  }

  // ../character-system/v1/locomotion.ts
  function createFootTrack(placements) {
    const keys = placements.map((p) => ({ ...p })).sort((a, b) => a.land - b.land);
    if (!keys.length) throw new Error("A foot track needs an initial placement");
    for (let i = 0; i < keys.length; i++) {
      const key2 = keys[i], rise = key2.riseFraction ?? 0.88, clearance = key2.clearance ?? 0;
      if (!key2.id || !Number.isFinite(key2.land) || !Number.isFinite(clearance) || clearance < 0 || !(rise > 0 && rise <= 1) || i > 0 && (key2.liftOff === void 0 || !Number.isFinite(key2.liftOff) || key2.liftOff < keys[i - 1].land || key2.liftOff >= key2.land)) {
        throw new Error("Invalid footfall " + key2.id);
      }
    }
    return (f) => {
      const next = keys.findIndex((k) => k.land > f);
      const active = keys[next < 0 ? keys.length - 1 : Math.max(0, next - 1)];
      if (next < 1 || f <= keys[next].liftOff) return { ...active.anchor(f), plant: active.id };
      const target = keys[next], lift = target.liftOff, clock2 = (f - lift) / (target.land - lift);
      const from = active.anchor(lift), to = target.anchor(target.land), u = phase(f, lift, target.land);
      const raise = Math.sin(Math.PI * clock2) ** 2, rising = to.point[1] < from.point[1];
      const yMix = rising ? phase(clock2, 0, target.riseFraction ?? 0.88) : u;
      return {
        point: [mix(from.point[0], to.point[0], u), mix(from.point[1], to.point[1], yMix) - (target.clearance ?? 0) * raise],
        tilt: mix(from.tilt, to.tilt, u) + 18 * raise * (1 - 2 * clock2)
      };
    };
  }
  function reachablePelvisY(x, preferred, lean2, feet, scale) {
    const theta = lean2 * Math.PI / 180;
    return Math.max(preferred, ...feet.map(([fx, fy], side) => {
      const anchor = geometry.hips[side][0] * scale.factor;
      const reach = (boneLengths.legs[side][0] + boneLengths.legs[side][1]) * scale.factor * 0.993;
      return fy - anchor * Math.sin(theta) - Math.sqrt(Math.max(0, reach ** 2 - (fx - x - anchor * Math.cos(theta)) ** 2));
    }));
  }
  function poseAtPelvis(x, y, lean2, feet, hands, scale = defaultScale, head = -lean2 * 0.3, footTilt = [0, 0]) {
    return { root: [x, y + 108 * scale.factor], scale: scale.factor, crouch: 0, lean: lean2, head, feet, hands, footTilt, profile: true };
  }
  function armSwing(x, y, cycle, amount = 1, scale = defaultScale) {
    const k = scale.factor / defaultScale.factor;
    return [[x + (-14 - 16 * cycle * amount) * k, y + (-20 + 7 * cycle) * k], [x + (18 + 20 * cycle * amount) * k, y + (-21 - 8 * cycle) * k]];
  }
  function createGroundedController(config) {
    const { feet, rootX: rootX2, preferredPelvis, lean: lean2, head, scale = defaultScale, reachEnvelope } = config;
    if (reachEnvelope && (!Number.isInteger(reachEnvelope.lookFrames) || reachEnvelope.lookFrames < 1 || !Number.isFinite(reachEnvelope.maxChangePerFrame) || reachEnvelope.maxChangePerFrame <= 0)) {
      throw new RangeError("Invalid reach envelope");
    }
    const bound = (f) => {
      const pair = [feet[0](f).point, feet[1](f).point];
      return reachablePelvisY(rootX2(f), preferredPelvis(f), lean2(f), pair, scale);
    };
    return (f) => {
      const x = rootX2(f), angle = lean2(f), left = feet[0](f), right = feet[1](f);
      let y = reachablePelvisY(x, preferredPelvis(f), angle, [left.point, right.point], scale);
      if (reachEnvelope) {
        const { lookFrames, maxChangePerFrame, weight } = reachEnvelope;
        const own = y, amount = Math.max(0, Math.min(1, weight?.(f) ?? 1));
        for (let i = 1; amount > 0 && i <= lookFrames; i++) {
          const neighbor = Math.max(bound(f - i), bound(f + i)) - i * maxChangePerFrame;
          y = Math.max(y, mix(own, neighbor, amount));
        }
      }
      const hands = config.hands?.(f, x, y) ?? armSwing(x, y, 0, 1, scale);
      const pose = poseAtPelvis(x, y, angle, [left.point, right.point], hands, scale, head?.(f), [left.tilt, right.tilt]);
      return { pose, contacts: [
        ...left.plant ? [{ id: left.plant, endpoint: "leftFoot", target: left.point }] : [],
        ...right.plant ? [{ id: right.plant, endpoint: "rightFoot", target: right.point }] : []
      ] };
    };
  }

  // ../character-system/v1/transitions.ts
  var delta = ([x, y], [u, v]) => [x - u, y - v];
  function inspectHandoff(before, after, options) {
    const { frame, release = [], acquire = [], positionTolerance = 0.01, velocityTolerance = 4 } = options;
    const a = before(frame), b = after(frame), left = endpoints(a.pose), right = endpoints(b.pose);
    const aRig = solve(a.pose), bRig = solve(b.pose);
    const lean2 = Math.abs(a.pose.lean - b.pose.lean);
    const headRotation = Math.abs((a.pose.head ?? 0) - (b.pose.head ?? 0));
    const tilt = Math.max(...[0, 1].map((i) => Math.abs((a.pose.footTilt?.[i] ?? 0) - (b.pose.footTilt?.[i] ?? 0))));
    const positionDelta = Math.max(
      distance(a.pose.root, b.pose.root),
      distance(aRig.head, bRig.head),
      ...Object.values(left).map((p, i) => distance(p, Object.values(right)[i])),
      ...aRig.arms.map((arm, i) => distance(arm.joint, bRig.arms[i].joint)),
      ...aRig.legs.map((leg, i) => distance(leg.joint, bRig.legs[i].joint))
    );
    const velocityDelta = distance(
      delta(left.pelvis, solve(before(frame - 1).pose).pelvis),
      delta(solve(after(frame + 1).pose).pelvis, right.pelvis)
    );
    const changed = [];
    for (const contact of a.contacts) {
      const match = b.contacts.find((c) => c.id === contact.id && c.endpoint === contact.endpoint);
      if (match ? distance(contact.target, match.target) > positionTolerance : !release.includes(contact.id)) changed.push(contact.id);
    }
    for (const contact of b.contacts) {
      if (!a.contacts.some((c) => c.id === contact.id && c.endpoint === contact.endpoint) && !acquire.includes(contact.id)) changed.push(contact.id);
    }
    const lockError = Math.max(0, ...[...contactErrors(a), ...contactErrors(b)].map((c) => c.error));
    const scaleMatches = a.pose.scale === b.pose.scale;
    return {
      frame,
      positionDelta,
      velocityDelta,
      lean: lean2,
      headRotation,
      tilt,
      changed,
      lockError,
      scaleMatches,
      ok: scaleMatches && changed.length === 0 && positionDelta <= positionTolerance && lockError <= positionTolerance && velocityDelta <= velocityTolerance && Math.max(lean2, headRotation, tilt) <= 0.1
    };
  }
  function composeActions(first, next) {
    const list = [...next];
    let previous = first, last = -Infinity;
    for (const { controller, handoff: handoff2 } of list) {
      if (!Number.isInteger(handoff2.frame) || handoff2.frame <= last) throw new Error("Action boundaries must be ordered integer frames");
      const result = inspectHandoff(previous, controller, handoff2);
      if (!result.ok) throw new Error("Discontinuous handoff " + JSON.stringify(result));
      previous = controller;
      last = handoff2.frame;
    }
    return (f) => (list.findLast((part) => f >= part.handoff.frame)?.controller ?? first)(f);
  }

  // ../character-system/v1/svg.ts
  function renderCharacterSvg(pose, face = presets.NEUTRAL) {
    return graphic(pose) + (face === "faceless" ? "" : renderFaceSvg(pose, face));
  }

  // ../../../REANIMATE/effect_library/core/v1/effect.mjs
  var FPS = 60;
  var WIDTH = 480;
  var HEIGHT = 270;
  var commonDefaults = Object.freeze({
    background: "#050505",
    opacity: 1,
    scale: 1,
    speed: 1
  });
  function defineEffect(meta, draw, initialize = () => ({})) {
    const [first, last] = meta.sourceFrames;
    const defaults = { ...commonDefaults, ...meta.defaults };
    const sourceLength = last - first + 1;
    function create(canvas2, options = {}) {
      const params = { ...structuredClone(defaults), ...options };
      for (const key2 of ["speed", "scale"]) {
        if (!Number.isFinite(params[key2]) || params[key2] <= 0) throw new RangeError(key2 + " must be positive");
      }
      if (!Number.isFinite(params.opacity) || params.opacity < 0 || params.opacity > 1) {
        throw new RangeError("opacity must be between zero and one");
      }
      const cx = canvas2.getContext("2d");
      if (!cx) throw new Error("Canvas 2D is required");
      const state = initialize(canvas2);
      const frameCount = Math.ceil(sourceLength / params.speed);
      function drawFrame(frame) {
        if (!Number.isFinite(frame)) throw new TypeError("Frame must be finite");
        if (frame < 0 || frame >= frameCount) return;
        const globalFrame = first + Math.min(sourceLength - 1, Math.floor(frame * params.speed + 1e-7));
        cx.save();
        try {
          cx.setTransform(canvas2.width / WIDTH, 0, 0, canvas2.height / HEIGHT, 0, 0);
          cx.translate(WIDTH / 2, HEIGHT / 2);
          cx.scale(params.scale, params.scale);
          cx.translate(-WIDTH / 2, -HEIGHT / 2);
          cx.globalAlpha *= params.opacity;
          draw(cx, globalFrame, params, state);
        } finally {
          cx.restore();
        }
      }
      function renderFrame(frame) {
        cx.save();
        try {
          cx.resetTransform();
          cx.globalAlpha = 1;
          cx.globalCompositeOperation = "source-over";
          cx.filter = "none";
          cx.clearRect(0, 0, canvas2.width, canvas2.height);
          if (params.background !== null) {
            cx.fillStyle = params.background;
            cx.fillRect(0, 0, canvas2.width, canvas2.height);
          }
          drawFrame(frame);
        } finally {
          cx.restore();
        }
      }
      return {
        fps: FPS,
        frameCount,
        renderFrame,
        drawFrame,
        renderTime: (seconds) => renderFrame(seconds * FPS)
      };
    }
    return { meta: { ...meta, defaults }, create };
  }

  // ../../../REANIMATE/effect_library/core/v1/drawing.mjs
  var clamp2 = (value) => Math.min(1, Math.max(0, value));
  var mix2 = (a, b, p) => a + (b - a) * p;
  var smooth2 = (p) => p * p * (3 - 2 * p);
  var out = (p) => 1 - (1 - p) ** 3;
  var progress = (f, from, to, curve = smooth2) => curve(clamp2((f - from) / (to - from)));
  function key(f, points) {
    for (let i = 1; i < points.length; i++) {
      const [a, v] = points[i - 1];
      const [b, next] = points[i];
      if (f <= b) return mix2(v, next, progress(f, a, b, (p) => p));
    }
    return points.at(-1)[1];
  }
  var opticalSize = (cx, value) => value * cx.canvas.width / 960;
  function rounded(cx, x, y, w, h, r, fill, stroke, lineWidth = 1) {
    cx.beginPath();
    cx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    if (fill) {
      cx.fillStyle = fill;
      cx.fill();
    }
    if (stroke) {
      cx.strokeStyle = stroke;
      cx.lineWidth = lineWidth;
      cx.stroke();
    }
  }
  function glow(cx, x, y, rx, ry, rgb, opacity) {
    if (opacity <= 0) return;
    cx.save();
    cx.translate(x, y);
    cx.scale(rx, ry);
    const gradient = cx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(${rgb},${opacity})`);
    gradient.addColorStop(0.45, `rgba(${rgb},${opacity * 0.48})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    cx.fillStyle = gradient;
    cx.fillRect(-1, -1, 2, 2);
    cx.restore();
  }
  function traceRounded(cx, x, y, w, h, r, first, length, color, width, blur) {
    const horizontal = w - 2 * r;
    const vertical = h - 2 * r;
    const arc = Math.PI * r / 2;
    const perimeter = 2 * (horizontal + vertical) + 4 * arc;
    const sections = [
      [horizontal / 2, (p) => [x + w / 2 + p, y]],
      [arc, (p) => [x + w - r + r * Math.sin(p / r), y + r - r * Math.cos(p / r)]],
      [vertical, (p) => [x + w, y + r + p]],
      [arc, (p) => [x + w - r + r * Math.cos(p / r), y + h - r + r * Math.sin(p / r)]],
      [horizontal, (p) => [x + w - r - p, y + h]],
      [arc, (p) => [x + r - r * Math.sin(p / r), y + h - r + r * Math.cos(p / r)]],
      [vertical, (p) => [x, y + h - r - p]],
      [arc, (p) => [x + r - r * Math.cos(p / r), y + r - r * Math.sin(p / r)]],
      [horizontal / 2, (p) => [x + r + p, y]]
    ];
    function point2(u) {
      let distance2 = (u % 1 + 1) % 1 * perimeter;
      for (const [size, at2] of sections) {
        if (distance2 <= size) return at2(distance2);
        distance2 -= size;
      }
      return [x + w / 2, y];
    }
    if (length <= 0) return;
    const steps = Math.max(2, Math.ceil(108 * length));
    cx.save();
    cx.beginPath();
    cx.moveTo(...point2(first));
    for (let i = 1; i <= steps; i++) cx.lineTo(...point2(first + length * i / steps));
    cx.strokeStyle = color;
    cx.lineWidth = width;
    cx.lineCap = "round";
    cx.shadowColor = color;
    cx.shadowBlur = opticalSize(cx, blur);
    cx.stroke();
    cx.restore();
  }

  // ../../../REANIMATE/effect_library/families/typography/v1/runtime.mjs
  var SIZE = 720;
  var mix3 = (a, b, p) => a + (b - a) * p;
  var radians = (degrees) => degrees * Math.PI / 180;
  var segmenter = new Intl.Segmenter(void 0, { granularity: "grapheme" });
  var glyphs = (text) => Array.from(segmenter.segment(text), ({ segment }) => segment);
  function rows(text, slots = Infinity) {
    const lines = text.replaceAll("\r", "").split("\n");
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
  function fitText(cx, text, box, p, overrides = {}) {
    const [x, y, width, height] = box;
    if (!text || width <= 0 || height <= 0) return;
    const { color = p.ink, face = p.fontFamily, weight = p.fontWeight, spread = 1, fillWidth = false } = overrides;
    const lines = rows(text);
    const lineHeight = Math.min(p.fontSize, height / (1 + (lines.length - 1) * p.lineSpacing));
    const alignment = { left: 0, center: 0.5, right: 1 }[p.alignment];
    cx.save();
    cx.fillStyle = color;
    setFont(cx, p, 100, face, weight);
    lines.forEach((line2, index) => {
      if (!line2.trim()) return;
      const metrics = cx.measureText(line2);
      const inkWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
      const inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      if (inkWidth <= 0 || inkHeight <= 0) return;
      const sy = lineHeight / inkHeight;
      const sx = fillWidth ? width / inkWidth : Math.min(width / inkWidth, sy);
      cx.save();
      cx.translate(x + (width - inkWidth * sx) * alignment, y + lineHeight * index * p.lineSpacing);
      cx.scale(sx, sy);
      if (spread === 1) cx.fillText(line2, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent);
      else {
        const characters = glyphs(line2);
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
  var eases = {
    source: (p) => p,
    linear: (p) => p,
    "ease-in": (p) => p * p,
    "ease-out": (p) => 1 - (1 - p) ** 3,
    "ease-in-out": (p) => p * p * (3 - 2 * p)
  };
  var parameters = {
    text: "Editable string with explicit line breaks. Each effect assigns line roles.",
    fontFamily: "Installed CSS font family or fallback list",
    fontWeight: "Canvas CSS font weight",
    fontSize: "Maximum target ink height per line in 720-unit design space",
    letterSpacing: "Additional spacing at the 100 px measurement size, before fitting",
    lineSpacing: "Baseline step in multiples of line height in multiline boxes",
    ink: "Text CSS color",
    background: "Stage and letterbox CSS color, or null for alpha",
    duration: "Active duration in integer 60 fps frames before applying speed",
    startFrame: "Number of local 60 fps frames to wait before drawing the effect",
    easing: "Source cadence, or global ease-in, ease-out or ease-in-out retiming",
    rotation: "Added clockwise group rotation in degrees",
    scale: "Positive uniform group scale",
    alignment: "Align fitted ink left, center or right inside its assigned box",
    transformOrigin: "Group pivot [x,y] in normalized square coordinates. Built-in pivots retain local motion geometry.",
    clipping: "Stage clips to the square. None permits motion into the letterbox. Effect-specific masks have separate controls.",
    stretch: "Stretch to the assigned box width. False keeps natural proportions where space allows.",
    intensity: "Strength of the authored offsets, angles or optical displacement, in 0\u20132"
  };
  function defineTypography(meta, draw, initialize = () => void 0) {
    const [first, last] = meta.sourceFrames;
    const defaults = {
      ...commonDefaults,
      background: "#272621",
      ink: "#f0ebe0",
      text: "",
      fontFamily: "Impact, sans-serif",
      fontWeight: "400",
      fontSize: 720,
      letterSpacing: 2,
      lineSpacing: 1.12,
      duration: last - first + 1,
      startFrame: 0,
      easing: "source",
      rotation: 0,
      alignment: "left",
      transformOrigin: [0.5, 0.5],
      clipping: "stage",
      intensity: 1,
      stretch: true,
      ...meta.defaults
    };
    function create(canvas2, options = {}) {
      const p = { ...structuredClone(defaults), ...options };
      if (typeof p.text !== "string" || !["left", "center", "right"].includes(p.alignment) || !["stage", "none"].includes(p.clipping) || !Object.hasOwn(eases, p.easing) || !Array.isArray(p.transformOrigin) || p.transformOrigin.length !== 2 || !p.transformOrigin.every(Number.isFinite)) throw new RangeError("Invalid typography layout");
      if (![p.scale, p.speed, p.fontSize, p.lineSpacing].every((n) => Number.isFinite(n) && n > 0) || ![p.rotation, p.letterSpacing].every(Number.isFinite) || !Number.isSafeInteger(p.duration) || p.duration < 1 || !Number.isSafeInteger(p.startFrame) || p.startFrame < 0 || !Number.isFinite(p.intensity) || p.intensity < 0 || p.intensity > 2 || !Number.isFinite(p.opacity) || p.opacity < 0 || p.opacity > 1) throw new RangeError("Invalid typography timing or strength");
      const cx = canvas2.getContext("2d");
      if (!cx) throw new Error("Canvas 2D is required");
      const state = initialize(canvas2, p);
      const activeFrames = Math.ceil(p.duration / p.speed);
      const frameCount = p.startFrame + activeFrames;
      function drawFrame(frame) {
        if (!Number.isFinite(frame)) throw new TypeError("Frame must be finite");
        const active = Math.floor(frame + 1e-7) - p.startFrame;
        if (active < 0 || active >= activeFrames) return;
        const progress2 = activeFrames === 1 ? 0 : active / (activeFrames - 1);
        const global = mix3(first, last, eases[p.easing](progress2)) / 2;
        const factor = Math.min(canvas2.width, canvas2.height) / SIZE;
        cx.save();
        try {
          cx.setTransform(factor, 0, 0, factor, (canvas2.width - SIZE * factor) / 2, (canvas2.height - SIZE * factor) / 2);
          if (p.clipping === "stage") maskRect(cx, 0, 0, SIZE, SIZE);
          pivot(cx, ...p.transformOrigin.map((value) => value * SIZE), p.rotation, p.scale);
          cx.globalAlpha *= p.opacity;
          draw(cx, global, p, state, factor);
        } finally {
          cx.restore();
        }
      }
      function renderFrame(frame) {
        cx.save();
        try {
          cx.resetTransform();
          cx.globalAlpha = 1;
          cx.globalCompositeOperation = "source-over";
          cx.filter = "none";
          cx.clearRect(0, 0, canvas2.width, canvas2.height);
          if (p.background !== null) {
            cx.fillStyle = p.background;
            cx.fillRect(0, 0, canvas2.width, canvas2.height);
          }
          drawFrame(frame);
        } finally {
          cx.restore();
        }
      }
      return { fps: FPS, frameCount, renderFrame, drawFrame, renderTime: (seconds) => renderFrame(seconds * FPS) };
    }
    return { meta: { ...meta, source, defaults, parameters: { ...parameters, ...meta.parameters } }, create };
  }

  // ../../../REANIMATE/effect_library/families/typography/v1/layout.mjs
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
    const side = mix3(360, size, p.intensity);
    cx.translate(f < 144 ? 360 : 362, f < 144 ? 360 : 361);
    pivot(cx, 0, 0, angle * p.intensity, Math.max(0.1, side / 502));
    cx.fillStyle = p.panelColor;
    cx.fillRect(-251, -251, 502, 502);
    if (p.mask) maskRect(cx, -251, -251, 502, 502);
    if (f >= 159) fitText(cx, lines[0], [-164, -241, 325, 299], p, { fillWidth: p.stretch });
    if (f >= 164 && lines[1]) {
      const y = 63 + (p.lineSpacing - 1.12) * 135;
      fitText(cx, lines[1], [-175, y, 344, Math.min(168, 251 - y)], p, { fillWidth: p.stretch });
    }
  }

  // ../../../REANIMATE/effect_library/catalog/rotating-knockout-card/1.0.0/index.mjs
  var __default = defineTypography({
    "id": "reanimate.canvas.rotating-knockout-card",
    "version": "1.0.0",
    "category": "Typography",
    "name": "Rotating Knockout Text Card",
    "technique": "rotating-square-sequential-inverted-type",
    "sourceFrames": [
      286,
      347
    ],
    "padding": {
      "before": 10,
      "after": 12
    },
    "description": "A bright square contracts, expands into a tilted card, and introduces two rows of inverted type in succession.",
    "timing": "Local frame 0 opens with a square flash. The first row arrives at 32 and the second at 42. A late turn prepares the exit.",
    "easing": "The measured size and angle tracks replay independently, including contraction undershoot and a turn through about 45 degrees.",
    "look": "The card and both text rows share a center transform and a co-rotating panel mask.",
    "defaults": {
      "text": "TYPE\nSTUDY",
      "ink": "#272621",
      "panelColor": "#f0ebe0",
      "mask": true
    },
    "parameters": {
      "panelColor": "Card CSS color",
      "mask": "Clip type to the rotating square"
    },
    "difference": "This is painted contrast with a configurable ink color. A genuinely transparent stencil is a separate compositing operation. Source print texture stays in TEST 02."
  }, knockoutCard);

  // ../../../REANIMATE/effect_library/families/luminous/v1/tile.mjs
  function waveform(cx, x, y, size, opacity, blur, p) {
    cx.save();
    cx.translate(x, y);
    cx.scale(size / 42, size / 42);
    cx.globalAlpha *= opacity;
    if (blur) cx.filter = `blur(${opticalSize(cx, blur)}px)`;
    for (const [dx, dy, color] of [[-2.8, -0.6, p.cyan], [2.5, 1.8, p.pink], [0, 0, "#fff"]]) {
      cx.save();
      cx.translate(dx, dy);
      cx.strokeStyle = color;
      cx.lineWidth = 6.5;
      cx.lineCap = cx.lineJoin = "round";
      cx.beginPath();
      cx.moveTo(-20, 3);
      cx.lineTo(-14, 3);
      cx.lineTo(-9, -6);
      cx.lineTo(-1, 13);
      cx.lineTo(7, -16);
      cx.lineTo(13, -3);
      cx.lineTo(20, -3);
      cx.stroke();
      cx.restore();
    }
    cx.restore();
  }
  function lock(cx, x, y, size, open, shackle, p) {
    cx.save();
    cx.translate(x, y);
    cx.scale(size / 42, size / 42);
    glow(cx, 0, 6, 35, 32, "244,240,249", 0.34);
    cx.save();
    cx.globalAlpha *= shackle;
    cx.translate(11, -3);
    cx.rotate(open * p.shackleRadians);
    cx.translate(-11, 3);
    cx.strokeStyle = "#fcfcfc";
    cx.lineWidth = 4.5;
    cx.lineCap = "round";
    cx.beginPath();
    cx.moveTo(-11, -3);
    cx.lineTo(-11, -10);
    cx.bezierCurveTo(-11, -25, 11, -25, 11, -10);
    cx.lineTo(11, -3);
    cx.stroke();
    cx.restore();
    const enamel = cx.createLinearGradient(0, -4, 0, 22);
    enamel.addColorStop(0, "#fff");
    enamel.addColorStop(1, "#c4c4c9");
    rounded(cx, -17, -4, 34, 28, 4.5, enamel);
    cx.restore();
  }
  function drawMosaic(cx, f, p) {
    if (f < 369 || f > 380) return;
    const phase2 = progress(f, 368, 381, (x) => x);
    const radius = mix2(40, 390, out(phase2));
    const colors = p.colors;
    let n = p.seed | 0;
    const rand = () => {
      n = Math.imul(n, 1664525) + 1013904223 | 0;
      return (n >>> 0) / 4294967296;
    };
    for (let i = 0; i < p.particleCount; i++) {
      const angle = rand() * Math.PI * 2;
      const distance2 = radius * (0.18 + rand() * 0.82);
      const x = 240 + Math.cos(angle) * distance2;
      const y = 133 + Math.sin(angle) * distance2 * 0.83;
      const width = 2 + rand() * 8;
      const a = (0.06 + rand() * 0.41) * Math.sin(Math.PI * phase2) * progress(f, 368, 372) * p.particleIntensity;
      const color = colors[Math.floor(rand() * colors.length)];
      cx.fillStyle = `rgba(${color},${a})`;
      cx.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, width, width * (0.65 + rand() * 0.43));
    }
  }
  function drawTile(cx, f, p, mode = "all") {
    const y = key(f, [
      [310, 5],
      [314, 44],
      [318, 83],
      [322, 96],
      [326, 103],
      [330, 108],
      [334, 116],
      [338, 123],
      [343, 129],
      [365, 131],
      [379, 136],
      [416, 140],
      [425, 139],
      [432, 132],
      [440, 93],
      [454, 70],
      [475, 65]
    ]);
    const size = key(f, [
      [310, 68],
      [340, 68],
      [355, 72],
      [370, 92],
      [380, 99],
      [397, 117],
      [404, 137],
      [425, 136],
      [432, 118],
      [440, 76],
      [455, 45],
      [475, 34]
    ]);
    const x = key(f, [[310, 240], [427, 240], [432, 234], [440, 220], [455, 208], [475, 208]]);
    const r = size * 0.25;
    const red = key(f, [[310, 0], [395, 0], [401, 0.29], [408, 0.56], [428, 0.48], [444, 0]]);
    cx.save();
    cx.globalAlpha *= progress(f, 309, 316, out) * (1 - progress(f, 491, 501));
    glow(cx, x, y + 8, size * 1.43, size * 1.26, p.haloRgb, red * p.haloIntensity);
    if (mode === "all") drawMosaic(cx, f, p);
    rounded(cx, x - size / 2, y - size / 2, size, size, r, "#030303", "#242327", f < 369 ? 0.38 : 0.9);
    const blur = key(f, [[310, 2.4], [325, 0], [362, 0], [369, 5.5], [383, 10], [435, 9.2], [475, 4.2]]);
    const ghost = key(f, [
      [310, 0.18],
      [314, 0.59],
      [326, 1],
      [362, 1],
      [368, 0.36],
      [374, 0.62],
      [407, 0.53],
      [438, 0.27]
    ]);
    waveform(cx, x - 2, y - 1, size * 0.69, ghost, blur, p);
    if (f >= 372) {
      cx.save();
      cx.globalAlpha *= progress(f, 371, 376, out);
      lock(cx, x, y + 2, size * 0.34, key(f, [[372, 1], [397, 1], [402, 0]]), progress(f, 374, 382), p);
      cx.restore();
    }
    if (f >= 315 && f < 341) {
      const head = key(f, [[315, 0.27], [323, 0.59], [331, 0.86], [340, 0.99]]);
      const fade = 1 - progress(f, 334, 341) * 0.65;
      for (const [offset, color] of [[-0.28, "#ff2a72"], [-0.16, "#41f2f3"], [-0.055, "#f7fbff"]]) {
        cx.save();
        cx.globalAlpha *= fade * progress(f, 315, 320) * p.edgeIntensity;
        traceRounded(
          cx,
          x - size / 2 - 3,
          y - size / 2 - 3,
          size + 6,
          size + 6,
          r + 3,
          head + offset,
          0.095,
          color,
          1.6,
          22
        );
        cx.restore();
      }
    }
    if (f >= 340 && f <= 364) {
      const sy = y - size / 2 - key(f, [[340, 4], [346, 14], [353, 32], [360, 46], [364, 54]]);
      const strength = 1 - progress(f, 359, 365);
      glow(cx, x, sy, 30, 36, "255,255,251", 0.37 * strength);
      rounded(cx, x - 1.4, sy - (f > 355 ? 4 : 2), 2.8, f > 355 ? 8 : 4, 1.4, "#fff");
    }
    if (f >= 428) {
      const extent = key(f, [[428, 0.014], [434, 0.1], [440, 0.38], [449, 0.99], [455, 1]]);
      traceRounded(
        cx,
        x - size / 2 - 2.5,
        y - size / 2 - 2.5,
        size + 5,
        size + 5,
        r + 2.5,
        0,
        extent,
        "#e0d4ff",
        1.65,
        15
      );
    }
    cx.restore();
  }

  // ../../../REANIMATE/effect_library/families/luminous/v1/presets.mjs
  var tileDefaults = Object.freeze({
    cyan: "#1affee",
    pink: "#ff2062",
    edgeIntensity: 1,
    haloRgb: "161,17,10",
    haloIntensity: 1,
    shackleRadians: 0.75
  });
  var cardDefaults = Object.freeze({
    heading: "Paused apps",
    unlock: "Allow",
    rules: "Schedule",
    ruleName: "Work window",
    cta: "Begin",
    flashIntensity: 1,
    glassPurpleRgb: "141,119,218",
    glassBlueRgb: "136,172,213"
  });

  // ../../../REANIMATE/effect_library/catalog/lock-halo-morph/1.0.0/index.mjs
  var __default2 = defineEffect({
    "id": "reanimate.canvas.lock-halo-morph",
    "version": "1.0.0",
    "name": "Lock Shackle Close and Red Halo",
    "category": "Motion graphics",
    "technique": "rotating-shackle-outlined-halo",
    "sourceFrames": [
      372,
      427
    ],
    "description": "A white lock resolves over a blurred waveform, rotates shut and pulses a red halo behind the scaling tile.",
    "timing": "Lock appears 372, shackle reveals 374\u2013382 and closes 397\u2013402. Halo rises 395\u2013408, with a hold into 427.",
    "easing": "Cubic fade-in, smoothstep shackle visibility, piecewise-linear shackle rotation, halo and overshoot/settle.",
    "look": "Tile grows 94\u2013137 px. Body white to #c4c4c9. Red halo radii 1.43\xD7 and 1.26\xD7 tile size.",
    "defaults": {
      "haloRgb": "161,17,10",
      "haloIntensity": 1,
      "shackleRadians": 0.75
    },
    "parameters": {
      "haloRgb": "Outer light RGB triplet",
      "haloIntensity": "Red glow multiplier",
      "shackleRadians": "Open rotation angle in radians"
    },
    "difference": "Original warmth and softness differ. In the full comparison, the outer red threshold switches off about 67 ms earlier.",
    "source": {
      "experiment": "TEST 01",
      "originalVideo": "references/Spec Ad Concept for @Opal .mp4",
      "approvedSource": "effect_library/luminous-metrics.js",
      "approvedSourceSha256": "d287c8a19fe6b3354ae3d5b1416ab0956d99956430e23267862d585aaa7fc02a",
      "originalAssessment": "reports/test_01_quality.md"
    }
  }, (cx, f, p) => drawTile(cx, f, { ...tileDefaults, ...p }, "tile"));

  // motion.ts
  var FPS2 = 30;
  var FRAMES = 180;
  var FLOOR = 691;
  var clock = createMotionClock(FPS2, [
    { id: "step1", kind: "foot-plant", frame: 10, sfx: ["shoe", 0.1, 0.13, -0.42] },
    { id: "step2", kind: "foot-plant", frame: 19, after: ["step1"], sfx: ["shoe", 0.11, 0.14, -0.32] },
    { id: "step3", kind: "foot-plant", frame: 28, after: ["step2"], sfx: ["shoe", 0.11, 0.14, -0.23] },
    { id: "brake", kind: "brake", frame: 34, after: ["step3"], sfx: ["scrape", 0.2, 0.19, -0.18] },
    { id: "braceFoot", kind: "foot-plant", frame: 41, after: ["brake"], sfx: ["shoe", 0.09, 0.1, -0.16] },
    { id: "contact", kind: "contact", frame: 48, after: ["braceFoot"], sfx: ["thud", 0.15, 0.2, -0.08] },
    { id: "transform", kind: "transform", frame: 51, after: ["contact"], sfx: ["rubber", 0.28, 0.18, 0.05] },
    { id: "release", kind: "release", frame: 69, after: ["transform"], sfx: ["click.wav", 0.09, 0.11, 0.08] },
    { id: "turn", kind: "turn", frame: 72, after: ["release"] },
    { id: "cardReady", kind: "transform-complete", frame: 102, after: ["turn"], sfx: ["snap", 0.15, 0.17, 0.17] },
    { id: "activate", kind: "ui-activation", frame: 106, after: ["cardReady"], sfx: ["chit", 0.11, 0.17, 0.3] },
    { id: "closed", kind: "lock-close", frame: 121, after: ["activate"], sfx: ["snap.wav", 0.13, 0.19, 0.32] },
    { id: "glow", kind: "ui-glow", frame: 124, after: ["closed"], sfx: ["resolve", 0.33, 0.18, 0.25] },
    { id: "recover1", kind: "foot-plant", frame: 103, after: ["cardReady"], sfx: ["shoe", 0.1, 0.12, -0.16] },
    { id: "recover2", kind: "foot-plant", frame: 119, after: ["recover1"], sfx: ["shoe", 0.1, 0.11, -0.21] },
    { id: "rest", kind: "settled", frame: 162, after: ["recover2"] },
    { id: "blink", kind: "blink", frame: 135, after: ["glow"] }
  ]);
  var at = clock.frame;
  var expressions2 = createExpressionTrack(clock, "NEUTRAL", [
    { event: "brake", expression: "SURPRISED", transitionFrames: 6 },
    { event: "contact", expression: "FOCUS", transitionFrames: 4 },
    { event: "transform", expression: "EFFORT", transitionFrames: 7 },
    { event: "release", expression: "NEUTRAL", transitionFrames: 7 },
    { event: "cardReady", expression: "EXCITED", transitionFrames: 8 },
    { event: "glow", expression: "HAPPY", transitionFrames: 8 },
    { event: "rest", expression: "SATISFIED", transitionFrames: 9 }
  ], [{ event: "blink" }]);
  var floor = (x) => floorFoot(x, FLOOR, defaultScale.soleRadius);
  var tracks = [
    createFootTrack([
      { id: "rear-start", land: 0, anchor: floor(36) },
      { id: "step1", land: at("step1"), liftOff: 1, anchor: floor(100), clearance: 21 },
      { id: "step3", land: at("step3"), liftOff: 18, anchor: floor(176), clearance: 20 },
      { id: "braceFoot", land: at("braceFoot"), liftOff: 35, anchor: floor(168), clearance: 9 },
      { id: "recover1", land: at("recover1"), liftOff: 92, anchor: floor(140), clearance: 11 }
    ]),
    createFootTrack([
      { id: "front-start", land: 0, anchor: floor(65) },
      { id: "step2", land: at("step2"), liftOff: 10, anchor: floor(143), clearance: 19 },
      { id: "brake", land: at("brake"), liftOff: 27, anchor: floor(204), clearance: 14 },
      { id: "recover2", land: at("recover2"), liftOff: 108, anchor: floor(175), clearance: 13 }
    ])
  ];
  var rootX = (f) => flow(f, [
    [0, 57],
    [10, 83],
    [19, 119],
    [28, 158],
    [34, 172],
    [41, 176],
    [48, 178],
    [62, 184],
    [69, 182],
    [85, 182],
    [103, 163],
    [119, 156],
    [144, 154],
    [172, 154]
  ]);
  var lean = (f) => flow(f, [
    [0, 13],
    [26, 14],
    [34, 10],
    [41, 5],
    [48, 8],
    [59, 11],
    [69, 11],
    [82, -6],
    [102, 1],
    [125, 3],
    [147, -5],
    [172, -1]
  ]);
  var swing = (f) => flow(f, [[0, 0], [10, 1], [19, -1], [28, 1], [34, -0.45], [46, 0], [91, 0], [103, 0.4], [119, -0.12], [172, 0]]);
  var base = {
    feet: tracks,
    rootX,
    lean,
    preferredPelvis: (f) => FLOOR - defaultScale.soleRadius - 52 + 3 * phase(f, at("brake"), 40) * (1 - phase(f, 41, 49)),
    hands: (f, x, y) => armSwing(x, y, swing(f))
  };
  var running = createGroundedController({ ...base, preferredPelvis: () => FLOOR - defaultScale.soleRadius - 52 });
  var braking = createGroundedController(base);
  var handoff = inspectHandoff(running, braking, { frame: at("brake") });
  var action = composeActions(running, [{ controller: braking, handoff: { frame: at("brake") } }]);
  function sampleActor(f, surface) {
    return applyHandContact(action(f), f, {
      id: "rotating-card-edge",
      hand: 1,
      anchor: () => [surface[0] - defaultScale.soleRadius, surface[1]],
      approachStart: 39,
      lockStart: at("contact"),
      releaseStart: at("release"),
      releaseEnd: 78
    });
  }
  function effectFrames(f) {
    const card2 = 10 + 14 * phase(f, at("transform"), at("release")) + 36 * phase(f, at("turn"), at("cardReady"));
    const lock2 = f < at("activate") ? -1 : Math.min(55, 2 * (f - at("activate")));
    return { card: card2, lock: lock2 };
  }

  // effects.ts
  var CARD = { x: 127, y: 348, size: 410 };
  var SHAPE = { x: -251, y: -251, width: 502, height: 502 };
  var typeStyle = {
    fontFamily: "Series2",
    fontWeight: "900",
    fontSize: 142,
    letterSpacing: 0,
    lineSpacing: 1.12,
    alignment: "center",
    ink: identity.background
  };
  var effectIds = [__default.meta.id, __default2.meta.id];
  function createEffects(card2, lock2) {
    const ctx = card2.getContext("2d");
    if (!ctx) throw new Error("Card needs Canvas2D");
    let matrix;
    const fillRect = ctx.fillRect.bind(ctx);
    ctx.fillRect = (x, y, w, h) => {
      if (x === SHAPE.x && y === SHAPE.y && w === SHAPE.width && h === SHAPE.height) matrix = ctx.getTransform();
      fillRect(x, y, w, h);
    };
    const typ = __default.create(card2, { ...typeStyle, text: "PUSH\nON", background: null, panelColor: identity.accent, mask: true });
    const ui2 = __default2.create(lock2, { background: null, haloRgb: "109,40,217", haloIntensity: 1.18, cyan: "#D8C4FC", pink: identity.accent });
    return (f) => {
      const selected = effectFrames(f);
      const turn = phase(f, clock.frame("turn"), clock.frame("cardReady"));
      const loading = phase(f, clock.frame("transform"), clock.frame("release")) * (1 - turn);
      const size = CARD.size - 43 * turn, x = CARD.x + 23 * turn + 9 * loading, y = CARD.y - 19 * turn;
      Object.assign(card2.style, { left: x * 2 + "px", top: y * 2 + "px", width: size * 2 + "px", height: size * 2 + "px" });
      const projected = (m, a, b) => {
        const p = m.transformPoint({ x: a, y: b });
        return [x + p.x / card2.width * size, y + p.y / card2.height * size];
      };
      matrix = void 0;
      typ.renderFrame(selected.card);
      const actual = matrix;
      if (!actual) throw new Error("Native panel paint transform was not observed");
      if (Math.floor(selected.card + 1e-7) < 32) {
        ctx.save();
        ctx.setTransform(actual);
        ctx.beginPath();
        ctx.rect(SHAPE.x, SHAPE.y, SHAPE.width, SHAPE.height);
        ctx.clip();
        fitText(ctx, "PUSH", [-164, -241, 325, 299], typeStyle, { fillWidth: true });
        ctx.restore();
      }
      ui2.renderFrame(selected.lock);
      const hand = projected(actual, -251, 75), port = projected(actual, 120, -188);
      return {
        hand,
        port,
        selected,
        cardPlacement: { x, y, size },
        transform: [actual.a, actual.b, actual.c, actual.d, actual.e, actual.f],
        // UI composite is placed by this exact card-local output port.
        uiCenter: [port[0] + 13, port[1] - 108],
        uiVisible: selected.lock >= 0
      };
    };
  }

  // hyperframes.ts
  var hf = window;
  var canvas = (id) => document.getElementById(id);
  var stage = document.getElementById("shot");
  var rig = document.getElementById("character");
  var line = document.getElementById("signal");
  var reaction = document.getElementById("contact-mark");
  var floor2 = document.getElementById("floor");
  var card = canvas("card");
  var ui = canvas("lock");
  floor2.setAttribute("d", "M48 " + FLOOR + "H488");
  var effects = createEffects(card, ui);
  var ready = document.fonts.load("900 142px Series2").then((font) => {
    if (!font.length) throw new Error("Series 2 font did not load");
  });
  function paint(frame) {
    const p = effects(frame), actor = sampleActor(frame, p.hand);
    rig.innerHTML = renderCharacterSvg(actor.pose, expressions2(frame));
    ui.style.visibility = p.uiVisible ? "visible" : "hidden";
    const [cx, cy] = p.uiCenter;
    Object.assign(ui.style, { left: (cx - 162) * 2 + "px", top: (cy - 94) * 2 + "px" });
    const route = "M" + p.port.join(" ") + " V" + (cy + 40) + " H" + cx + " V" + cy;
    line.setAttribute("d", p.uiVisible ? route : "");
    line.setAttribute("opacity", p.uiVisible ? ".64" : "0");
    const u = (frame - clock.frame("contact")) / 9, [x, y] = p.hand;
    reaction.setAttribute("d", u >= 0 && u < 1 ? "M" + (x - 3 - 6 * u) + " " + (y - 7 - 6 * u) + " l-7 -5 M" + (x - 4 - 4 * u) + " " + (y + 9 + 7 * u) + " l-6 4" : "");
    reaction.setAttribute("opacity", String(Math.max(0, 1 - u)));
    stage.dataset.sampledFrame = String(frame);
    const solved = solve(actor.pose), attached = rig.lastElementChild?.getAttribute("transform");
    return {
      frame,
      root: actor.pose.root,
      scale: actor.pose.scale,
      head: solved.head,
      attached,
      contact: p.hand,
      port: p.port,
      selected: p.selected,
      placement: p.cardPlacement,
      transform: p.transform,
      uiVisible: p.uiVisible,
      pose: actor.pose,
      contacts: contactErrors(actor)
    };
  }
  var evidence;
  var frameIndex = (t) => Math.max(0, Math.min(FRAMES - 1, Math.round(t * FPS2)));
  if (!hf.__hyperframes?.registerFrameSource) throw new Error("HyperFrames frame-source runtime unavailable");
  hf.__hyperframes.registerFrameSource({
    element: document.getElementById("test053"),
    ready,
    sourceRange: { start: 0, duration: FRAMES / FPS2, fps: FPS2 },
    render(time, signal) {
      if (!signal.aborted) evidence = paint(frameIndex(time));
    }
  });
  hf.test053 = { evidence: () => evidence, events: clock.ordered, ids: effectIds, scale: identity.version, handoff };
})();
