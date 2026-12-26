"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // ../series3-pilot-08/config.ts
  var config = {
    id: "series3pilot08",
    frames: 840,
    fps: 30,
    floor: 659,
    palette: { paper: "#F7F6F2", ink: "#141416", violet: "#6D28D9", lavender: "#E8DDF9", stone: "#DAD7D1" }
  };

  // ../character-system/v1/index.ts
  var v1_exports = {};
  __export(v1_exports, {
    applyHandContact: () => applyHandContact,
    armSwing: () => armSwing,
    boneLengths: () => boneLengths,
    composeActions: () => composeActions,
    contactErrors: () => contactErrors,
    createCycle: () => createCycle,
    createDoor: () => createDoor,
    createExpressionTrack: () => createExpressionTrack,
    createFootTrack: () => createFootTrack,
    createGroundedController: () => createGroundedController,
    createMotionClock: () => createMotionClock,
    createMount: () => createMount,
    createRide: () => createRide,
    createScale: () => createScale,
    defaultScale: () => defaultScale,
    distance: () => distance,
    endpoints: () => endpoints,
    flightArc: () => flightArc,
    floorFoot: () => floorFoot,
    geometry: () => geometry,
    headAttachment: () => headAttachment,
    identity: () => identity,
    inspectHandoff: () => inspectHandoff,
    localPoint: () => localPoint,
    phase: () => phase,
    poseAtPelvis: () => poseAtPelvis,
    presets: () => presets,
    reachablePelvisY: () => reachablePelvisY,
    renderCharacterSvg: () => renderCharacterSvg,
    renderFaceSvg: () => renderFaceSvg,
    renderRigSvg: () => graphic,
    sampleRootTrack: () => flow,
    scaleProvenance: () => scaleProvenance,
    series2CueMap: () => series2CueMap,
    solve: () => solve,
    soundCues: () => soundCues,
    surfaceFoot: () => surfaceFoot
  });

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
  var elbows = design.shoulders.map((p2, i) => midQ(p2, design.armControls[i], design.neutralHands[i]));
  var lengths = {
    arms: design.shoulders.map((p2, i) => [distance(p2, elbows[i]), distance(elbows[i], design.neutralHands[i])]),
    legs: design.hips.map((p2, i) => [distance(p2, design.knees[i]), distance(design.knees[i], design.ankles[i])])
  };
  function bendSign(from, to, joint) {
    return Math.sign((to[0] - from[0]) * (joint[1] - from[1]) - (to[1] - from[1]) * (joint[0] - from[0]));
  }
  var elbowSigns = design.shoulders.map((p2, i) => bendSign(p2, design.neutralHands[i], elbows[i]));
  var kneeSigns = design.hips.map((p2, i) => bendSign(p2, design.ankles[i], design.knees[i]));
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
  function solve(p2) {
    const { root: root2, scale, lean, crouch } = p2;
    const pelvis = point(root2[0], root2[1] - (108 - crouch) * scale);
    const toWorld = ([x, y]) => {
      const r = rotate([x * scale, (y - design.pelvisY) * scale], deg(lean));
      return point(pelvis[0] + r[0], pelvis[1] + r[1]);
    };
    const headPivot = [0, 72];
    const offset = rotate([design.head[0] - headPivot[0], design.head[1] - headPivot[1]], deg(p2.head ?? 0));
    const head2 = toWorld([headPivot[0] + offset[0], headPivot[1] + offset[1]]);
    const hands2 = p2.hands ?? design.neutralHands.map(toWorld);
    const feet = p2.feet ?? design.ankles.map(toWorld);
    const arms2 = design.shoulders.map((v, i) => limb(toWorld(v), hands2[i], lengths.arms[i], elbowSigns[i], scale));
    const legs = design.hips.map((v, i) => limb(toWorld(v), feet[i], lengths.legs[i], p2.profile ? kneeSigns[0] : kneeSigns[i], scale));
    return { pelvis, head: head2, arms: arms2, legs, scale };
  }
  var fmt = ([x, y]) => x.toFixed(3) + " " + y.toFixed(3);
  function graphic(p2) {
    const s = solve(p2);
    const arm = s.arms.map(({ origin, joint, end }) => {
      const control = point(2 * joint[0] - (origin[0] + end[0]) / 2, 2 * joint[1] - (origin[1] + end[1]) / 2);
      return `<path d="M${fmt(origin)} Q${fmt(control)} ${fmt(end)}"/>`;
    }).join("");
    const leg = s.legs.map(({ origin, joint, end }, i) => {
      const a = deg(p2.footTilt?.[i] ?? 0), length = design.toeLengths[i] * s.scale;
      const toe = point(end[0] + length * Math.cos(a), end[1] + length * Math.sin(a));
      return `<path d="M${fmt(origin)} L${fmt(joint)} ${fmt(end)} ${fmt(toe)}"/>`;
    }).join("");
    const torso = `<g transform="translate(${fmt(s.pelvis)}) rotate(${p2.lean}) scale(${p2.scale}) translate(0 -210)" stroke-width="${design.stroke}"><path d="${design.torso}" fill="${design.torsoFill}"/><path d="${design.collar}" stroke-width="5"/></g>`;
    return `<g fill="none" stroke="${design.ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${design.stroke * p2.scale}">${leg}${arm}${torso}<circle cx="${s.head[0]}" cy="${s.head[1]}" r="${design.radius * s.scale}" fill="${design.headFill}"/></g>`;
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
      return typeof entry.width === "number" && Number.isFinite(entry.width) && entry.width > 0 && typeof entry.height === "number" && Number.isFinite(entry.height) && entry.height > 0 && Array.isArray(entry.contours) && entry.contours.every((contour) => Array.isArray(contour) && contour.every((point3) => Array.isArray(point3) && point3.length === 2 && point3.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate))));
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
  function glyphPoint(g, x, y) {
    const bx = x * g.w + (g.flex || 0) * Math.sin(Math.PI * y) * (1 - 0.42 * x);
    const by = y * g.h;
    const theta = (g.angle || 0) * Math.PI / 180;
    return [
      g.x + bx * Math.cos(theta) - by * Math.sin(theta),
      g.y + bx * Math.sin(theta) + by * Math.cos(theta)
    ];
  }
  function path(contours) {
    return contours.map((contour) => "M" + contour.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join("L") + "Z").join("");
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
  function portalContours(origin, focus, growth) {
    const { x, y, w, h } = origin;
    const [cx, cy] = pointMix(glyphPoint(origin, 0.5, 0.5), focus, growth);
    const roll = (origin.angle ?? 0) * Math.PI / 180 * (1 - growth);
    return [outerSource, counterSource].map((radii, order) => angles.map((theta, i) => {
      const cosine = Math.cos(theta), sine = Math.sin(theta), r = radii[i];
      const a = r * w * cosine * Math.cos(roll) - r * h * sine * Math.sin(roll);
      const b = r * w * cosine * Math.sin(roll) + r * h * sine * Math.cos(roll);
      const warp = 1 + 0.08 * Math.sin(3 * theta + growth * 4) * Math.sin(Math.PI * growth);
      const rx = order ? 268 : 399;
      const ry = order ? 274 : 374;
      return [cx + mix(a, rx * cosine * warp, growth), cy + mix(b, ry * sine * warp, growth)];
    }));
  }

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
  var presets = Object.freeze(Object.fromEntries(Object.entries(expressions).map(([key, value]) => [key, Object.freeze({ ...value })])));
  function createExpressionTrack(clock4, initial, cues, blinkCues = []) {
    const blends = [];
    const at3 = (frame, blend) => {
      if (!blend) return { ...presets[initial] };
      const u = blend.duration ? step(frame, blend.start, blend.start + blend.duration, soft) : 1;
      return blendExpressions(blend.from, blend.to, u);
    };
    const ordered = cues.map((c) => ({ ...c, start: clock4.frame(c.event) })).sort((a, b) => a.start - b.start);
    for (const cue of ordered) {
      if (!Number.isInteger(cue.transitionFrames) || cue.transitionFrames < 0 || blends.at(-1)?.start === cue.start) {
        throw new Error("Invalid expression transition " + cue.event);
      }
      blends.push({ start: cue.start, duration: cue.transitionFrames, from: at3(cue.start, blends.at(-1)), to: presets[cue.expression] });
    }
    const blinks = blinkCues.map((c) => {
      const width = c.halfWidth ?? 2;
      if (!Number.isFinite(width) || width <= 0) throw new RangeError("Invalid blink width");
      return { frame: clock4.frame(c.event), width };
    });
    return (frame) => {
      const active = blends.findLast((c) => c.start <= frame);
      const values = at3(frame, active);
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
  function series2CueMap(clock4) {
    return Object.fromEntries(clock4.ordered.flatMap((event) => event.sfx ? [[event.id, { frame: event.frame, sfx: [...event.sfx] }]] : []));
  }
  function soundCues(clock4, sampleRate = 48e3) {
    if (!Number.isInteger(sampleRate) || sampleRate <= 0) throw new RangeError("Invalid sample rate");
    return clock4.ordered.flatMap((event) => event.sfx ? [{
      event: event.id,
      frame: event.frame,
      seconds: event.frame / clock4.fps,
      startSample: Math.round(event.frame * sampleRate / clock4.fps),
      sfx: event.sfx
    }] : []);
  }

  // ../character-system/v1/contacts.ts
  function localPoint(surface, [x, y]) {
    const theta = surface.rotation * Math.PI / 180, sin = Math.sin(theta), cos = Math.cos(theta);
    return [surface.origin[0] + x * cos - y * sin, surface.origin[1] + x * sin + y * cos];
  }
  function surfaceFoot(surface, local2, soleRadius2) {
    return (frame) => {
      const state = surface(frame);
      return { point: localPoint(state, [local2[0], local2[1] - soleRadius2]), tilt: state.rotation };
    };
  }
  var floorFoot = (x, y, soleRadius2) => surfaceFoot(() => ({ origin: [x, y], rotation: 0 }), [0, 0], soleRadius2);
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
    const hands2 = [free[0], free[1]];
    hands2[hand] = pointMix(hands2[hand], target, weight);
    return { pose: { ...pose, hands: hands2 }, contacts: locked ? [...sample.contacts, { id, endpoint, target }] : sample.contacts };
  }
  function endpoints(pose) {
    const { arms: arms2, legs, pelvis } = solve(pose);
    return { leftHand: arms2[0].end, rightHand: arms2[1].end, leftFoot: legs[0].end, rightFoot: legs[1].end, pelvis };
  }
  function contactErrors(sample) {
    const positions = endpoints(sample.pose);
    return sample.contacts.map((c) => ({ ...c, error: distance(positions[c.endpoint], c.target) }));
  }

  // ../character-system/v1/locomotion.ts
  function createFootTrack(placements) {
    const keys = placements.map((p2) => ({ ...p2 })).sort((a, b) => a.land - b.land);
    if (!keys.length) throw new Error("A foot track needs an initial placement");
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i], rise = key.riseFraction ?? 0.88, clearance = key.clearance ?? 0;
      if (!key.id || !Number.isFinite(key.land) || !Number.isFinite(clearance) || clearance < 0 || !(rise > 0 && rise <= 1) || i > 0 && (key.liftOff === void 0 || !Number.isFinite(key.liftOff) || key.liftOff < keys[i - 1].land || key.liftOff >= key.land)) {
        throw new Error("Invalid footfall " + key.id);
      }
    }
    return (f) => {
      const next = keys.findIndex((k) => k.land > f);
      const active = keys[next < 0 ? keys.length - 1 : Math.max(0, next - 1)];
      if (next < 1 || f <= keys[next].liftOff) return { ...active.anchor(f), plant: active.id };
      const target = keys[next], lift = target.liftOff, clock4 = (f - lift) / (target.land - lift);
      const from = active.anchor(lift), to = target.anchor(target.land), u = phase(f, lift, target.land);
      const raise = Math.sin(Math.PI * clock4) ** 2, rising = to.point[1] < from.point[1];
      const yMix = rising ? phase(clock4, 0, target.riseFraction ?? 0.88) : u;
      return {
        point: [mix(from.point[0], to.point[0], u), mix(from.point[1], to.point[1], yMix) - (target.clearance ?? 0) * raise],
        tilt: mix(from.tilt, to.tilt, u) + 18 * raise * (1 - 2 * clock4)
      };
    };
  }
  function reachablePelvisY(x, preferred, lean, feet, scale) {
    const theta = lean * Math.PI / 180;
    return Math.max(preferred, ...feet.map(([fx, fy], side) => {
      const anchor = geometry.hips[side][0] * scale.factor;
      const reach = (boneLengths.legs[side][0] + boneLengths.legs[side][1]) * scale.factor * 0.993;
      return fy - anchor * Math.sin(theta) - Math.sqrt(Math.max(0, reach ** 2 - (fx - x - anchor * Math.cos(theta)) ** 2));
    }));
  }
  function poseAtPelvis(x, y, lean, feet, hands2, scale = defaultScale, head2 = -lean * 0.3, footTilt = [0, 0]) {
    return { root: [x, y + 108 * scale.factor], scale: scale.factor, crouch: 0, lean, head: head2, feet, hands: hands2, footTilt, profile: true };
  }
  function armSwing(x, y, cycle, amount = 1, scale = defaultScale) {
    const k = scale.factor / defaultScale.factor;
    return [[x + (-14 - 16 * cycle * amount) * k, y + (-20 + 7 * cycle) * k], [x + (18 + 20 * cycle * amount) * k, y + (-21 - 8 * cycle) * k]];
  }
  function createGroundedController(config2) {
    const { feet, rootX: rootX2, preferredPelvis, lean, head: head2, scale = defaultScale, reachEnvelope } = config2;
    if (reachEnvelope && (!Number.isInteger(reachEnvelope.lookFrames) || reachEnvelope.lookFrames < 1 || !Number.isFinite(reachEnvelope.maxChangePerFrame) || reachEnvelope.maxChangePerFrame <= 0)) {
      throw new RangeError("Invalid reach envelope");
    }
    const bound = (f) => {
      const pair2 = [feet[0](f).point, feet[1](f).point];
      return reachablePelvisY(rootX2(f), preferredPelvis(f), lean(f), pair2, scale);
    };
    return (f) => {
      const x = rootX2(f), angle = lean(f), left = feet[0](f), right = feet[1](f);
      let y = reachablePelvisY(x, preferredPelvis(f), angle, [left.point, right.point], scale);
      if (reachEnvelope) {
        const { lookFrames, maxChangePerFrame, weight } = reachEnvelope;
        const own = y, amount = Math.max(0, Math.min(1, weight?.(f) ?? 1));
        for (let i = 1; amount > 0 && i <= lookFrames; i++) {
          const neighbor = Math.max(bound(f - i), bound(f + i)) - i * maxChangePerFrame;
          y = Math.max(y, mix(own, neighbor, amount));
        }
      }
      const hands2 = config2.hands?.(f, x, y) ?? armSwing(x, y, 0, 1, scale);
      const pose = poseAtPelvis(x, y, angle, [left.point, right.point], hands2, scale, head2?.(f), [left.tilt, right.tilt]);
      return { pose, contacts: [
        ...left.plant ? [{ id: left.plant, endpoint: "leftFoot", target: left.point }] : [],
        ...right.plant ? [{ id: right.plant, endpoint: "rightFoot", target: right.point }] : []
      ] };
    };
  }
  function flightArc(from, to, height, u) {
    const p2 = pointMix(from, to, u);
    return [p2[0], p2[1] - 4 * height * u * (1 - u)];
  }

  // ../character-system/v1/interactions.ts
  function createDoor(config2) {
    const { hingeX, top, angle, handle, perspective = 19e-4, depthLift = 0.2 } = config2;
    function project([x, y], frame) {
      const a = angle(frame), depth = (hingeX - x) * Math.sin(a), lens = 1 + depth * perspective;
      return [hingeX + (x - hingeX) * Math.cos(a) * lens, top + (y - top) * lens - depth * depthLift];
    }
    return { project, handle: (f) => project(handle, f) };
  }
  function createCycle(config2) {
    const { travel, angle, wheelRadius, pedalRadius, crank, saddle, grips } = config2;
    if (![wheelRadius, pedalRadius].every((v) => Number.isFinite(v) && v > 0)) throw new RangeError("Invalid cycle radii");
    const moving2 = ([x, y], f) => [x + travel(f), y];
    return {
      saddle: (f) => moving2(saddle, f),
      bar: (f, i) => moving2(grips[i], f),
      pedal: (f, i) => {
        const theta = angle(f) + i * Math.PI;
        return moving2([crank[0] + Math.cos(theta) * pedalRadius, crank[1] + Math.sin(theta) * pedalRadius], f);
      },
      wheelRotation: (f) => travel(f) / wheelRadius
    };
  }
  function createRide(cycle, config2 = {}) {
    const { lean = 24, head: head2 = -9, saddleClearance = 3, scale = defaultScale, tilt } = config2;
    return (frame) => {
      const [x, y] = cycle.saddle(frame), feet = [cycle.pedal(frame, 0), cycle.pedal(frame, 1)];
      const hands2 = [cycle.bar(frame, 0), cycle.bar(frame, 1)];
      const pelvis = [x, y - saddleClearance];
      const pose = poseAtPelvis(x, pelvis[1], lean, feet, hands2, scale, head2, tilt?.(frame));
      return { pose, contacts: [
        { id: "saddle", endpoint: "pelvis", target: pelvis },
        { id: "bar-0", endpoint: "leftHand", target: hands2[0] },
        { id: "bar-1", endpoint: "rightHand", target: hands2[1] },
        { id: "pedal-0", endpoint: "leftFoot", target: feet[0] },
        { id: "pedal-1", endpoint: "rightFoot", target: feet[1] }
      ] };
    };
  }
  function createMount(cycle, ride, config2) {
    const { start, approach, pedalLift, pedalLiftHeight, handReachStart, barGrab, mount, pelvisLift, scale = defaultScale } = config2;
    if (!(start < mount && start <= handReachStart && handReachStart <= barGrab && barGrab <= mount && pedalLift.every((f) => f >= start && f < mount))) {
      throw new Error("Mount timing must place both feet and hands before or on seating");
    }
    const target = ride(mount).pose, initial = approach.pose;
    if (initial.scale !== scale.factor || target.scale !== scale.factor) throw new Error("Mount scale must match both endpoint poses");
    const startSolved = solve(initial), endSolved = solve(target);
    return (frame) => {
      if (frame <= start) return approach;
      if (frame >= mount) return ride(frame);
      const u = phase(frame, start, mount);
      const [x, preferred] = pointMix(startSolved.pelvis, endSolved.pelvis, u);
      const feet = [0, 1].map((i) => {
        const t = phase(frame, pedalLift[i], mount), p2 = pointMix(startSolved.legs[i].end, endSolved.legs[i].end, t);
        return [p2[0], p2[1] - Math.sin(Math.PI * t) * pedalLiftHeight[i]];
      });
      const lean = initial.lean + (target.lean - initial.lean) * u;
      const y = reachablePelvisY(x, preferred - pelvisLift * Math.sin(Math.PI * u), lean, feet, scale);
      const head2 = (initial.head ?? 0) + ((target.head ?? 0) - (initial.head ?? 0)) * u;
      const hands2 = [startSolved.arms[0].end, startSolved.arms[1].end];
      const contacts = approach.contacts.filter((c) => c.endpoint === "leftFoot" && frame <= pedalLift[0] || c.endpoint === "rightFoot" && frame <= pedalLift[1]);
      const sample = { pose: poseAtPelvis(x, y, lean, feet, hands2, scale, head2), contacts };
      return [0, 1].reduce((state, i) => applyHandContact(state, frame, {
        id: "bar-" + i,
        hand: i,
        anchor: (f) => cycle.bar(f, i),
        approachStart: handReachStart,
        lockStart: barGrab,
        releaseStart: mount,
        releaseEnd: mount,
        easeInPower: 2
      }), sample);
    };
  }

  // ../character-system/v1/transitions.ts
  var delta = ([x, y], [u, v]) => [x - u, y - v];
  function inspectHandoff(before, after, options) {
    const { frame, release = [], acquire = [], positionTolerance = 0.01, velocityTolerance = 4 } = options;
    const a = before(frame), b = after(frame), left = endpoints(a.pose), right = endpoints(b.pose);
    const aRig = solve(a.pose), bRig = solve(b.pose);
    const lean = Math.abs(a.pose.lean - b.pose.lean);
    const headRotation = Math.abs((a.pose.head ?? 0) - (b.pose.head ?? 0));
    const tilt = Math.max(...[0, 1].map((i) => Math.abs((a.pose.footTilt?.[i] ?? 0) - (b.pose.footTilt?.[i] ?? 0))));
    const positionDelta = Math.max(
      distance(a.pose.root, b.pose.root),
      distance(aRig.head, bRig.head),
      ...Object.values(left).map((p2, i) => distance(p2, Object.values(right)[i])),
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
      lean,
      headRotation,
      tilt,
      changed,
      lockError,
      scaleMatches,
      ok: scaleMatches && changed.length === 0 && positionDelta <= positionTolerance && lockError <= positionTolerance && velocityDelta <= velocityTolerance && Math.max(lean, headRotation, tilt) <= 0.1
    };
  }
  function composeActions(first, next) {
    const list = [...next];
    let previous = first, last = -Infinity;
    for (const { controller: controller4, handoff } of list) {
      if (!Number.isInteger(handoff.frame) || handoff.frame <= last) throw new Error("Action boundaries must be ordered integer frames");
      const result = inspectHandoff(previous, controller4, handoff);
      if (!result.ok) throw new Error("Discontinuous handoff " + JSON.stringify(result));
      previous = controller4;
      last = handoff.frame;
    }
    return (f) => (list.findLast((part) => f >= part.handoff.frame)?.controller ?? first)(f);
  }

  // ../character-system/v1/svg.ts
  function renderCharacterSvg(pose, face3 = presets.NEUTRAL) {
    return graphic(pose) + (face3 === "faceless" ? "" : renderFaceSvg(pose, face3));
  }

  // ../typography-object-morphing-05/glyph-outlines.json
  var glyph_outlines_default2 = { A: { minX: 20, advance: 791, width: 751, contours: [[[20, 0], [266, -740], [525, -740], [771, 0], [571, 0], [532, -124], [259, -124], [220, 0], [20, 0]], [[310, -288], [481, -288], [396, -561], [310, -288]]] }, B: { minX: 60, advance: 733, width: 633, contours: [[[60, 0], [60, -740], [440, -740], [475, -738.5], [507, -734], [536, -726.5], [562, -716], [585, -702.938], [605, -687.75], [622, -670.438], [636, -651], [646.938, -629.875], [654.75, -607.5], [659.438, -583.875], [661, -559], [660.453, -542.695], [658.812, -527.281], [656.078, -512.758], [652.25, -499.125], [647.328, -486.383], [641.312, -474.531], [634.203, -463.57], [626, -453.5], [607.875, -435.844], [588.5, -421.375], [567.875, -410.094], [546, -402], [546, -393], [560.844, -389.125], [576.375, -383.5], [592.594, -376.125], [609.5, -367], [626.125, -355.906], [641.5, -342.625], [655.625, -327.156], [668.5, -309.5], [679.219, -289.344], [686.875, -266.375], [691.469, -240.594], [693, -212], [691.438, -185.781], [686.75, -160.125], [678.938, -135.031], [668, -110.5], [661.305, -98.648], [653.719, -87.344], [645.242, -76.586], [635.875, -66.375], [625.617, -56.711], [614.469, -47.594], [602.43, -39.023], [589.5, -31], [575.586, -23.734], [560.594, -17.438], [544.523, -12.109], [527.375, -7.75], [509.148, -4.359], [489.844, -1.938], [469.461, -0.484], [448, 0], [60, 0]], [[400, -581], [252, -581], [252, -452], [400, -452], [417.812, -453.094], [433.25, -456.375], [446.312, -461.844], [457, -469.5], [465.312, -479.031], [471.25, -490.125], [474.812, -502.781], [476, -517], [474.812, -530.781], [471.25, -543.125], [465.312, -554.031], [457, -563.5], [446.312, -571.156], [433.25, -576.625], [417.812, -579.906], [400, -581]], [[414, -309], [252, -309], [252, -159], [414, -159], [434.562, -160.312], [452.25, -164.25], [467.062, -170.812], [479, -180], [488.188, -191.312], [494.75, -204.25], [498.688, -218.812], [500, -235], [498.688, -251.125], [494.75, -265.5], [488.188, -278.125], [479, -289], [467.062, -297.75], [452.25, -304], [434.562, -307.75], [414, -309]]] }, C: { minX: 30, advance: 783, width: 723, contours: [[[408, 10], [384.859, 9.492], [362.438, 7.969], [340.734, 5.43], [319.75, 1.875], [299.484, -2.695], [279.938, -8.281], [261.109, -14.883], [243, -22.5], [209, -40.125], [178, -60.5], [150, -83.625], [125, -109.5], [102.938, -137.594], [83.75, -167.375], [67.438, -198.844], [54, -232], [43.5, -266.188], [36, -300.75], [31.5, -335.688], [30, -371], [31.5, -406.281], [36, -441.125], [43.5, -475.531], [54, -509.5], [67.438, -542.406], [83.75, -573.625], [102.938, -603.156], [125, -631], [150, -656.656], [178, -679.625], [209, -699.906], [243, -717.5], [261.109, -725.117], [279.938, -731.719], [299.484, -737.305], [319.75, -741.875], [340.734, -745.43], [362.438, -747.969], [384.859, -749.492], [408, -750], [446.562, -748.75], [482.25, -745], [515.062, -738.75], [545, -730], [572.312, -719.281], [597.25, -707.125], [619.812, -693.531], [640, -678.5], [658.031, -662.5], [674.125, -646], [688.281, -629], [700.5, -611.5], [711.062, -594], [720.25, -577], [728.062, -560.5], [734.5, -544.5], [739.75, -529.469], [744, -515.875], [747.25, -503.719], [749.5, -493], [751.031, -484.25], [752.125, -478], [752.781, -474.25], [753, -473], [563, -473], [562.688, -474], [561.75, -477], [560.188, -482], [558, -489], [554.875, -497.344], [550.5, -506.375], [544.875, -516.094], [538, -526.5], [529.5, -536.906], [519, -546.625], [506.5, -555.656], [492, -564], [475.25, -571], [456, -576], [434.25, -579], [410, -580], [395.305, -579.523], [381.219, -578.094], [367.742, -575.711], [354.875, -572.375], [342.617, -568.086], [330.969, -562.844], [319.93, -556.648], [309.5, -549.5], [290.531, -533.156], [274.125, -514.625], [260.281, -493.906], [249, -471], [240.25, -446.75], [234, -422], [230.25, -396.75], [229, -371], [230.25, -345.25], [234, -320], [240.25, -295.25], [249, -271], [260.281, -248.062], [274.125, -227.25], [290.531, -208.562], [309.5, -192], [319.93, -184.734], [330.969, -178.438], [342.617, -173.109], [354.875, -168.75], [367.742, -165.359], [381.219, -162.938], [395.305, -161.484], [410, -161], [434.25, -162], [456, -165], [475.25, -170], [492, -177], [506.5, -185.312], [519, -194.25], [529.5, -203.812], [538, -214], [544.875, -224.188], [550.5, -233.75], [554.875, -242.688], [558, -251], [560.188, -258], [561.75, -263], [562.688, -266], [563, -267], [753, -267], [752.781, -265.75], [752.125, -262], [751.031, -255.75], [749.5, -247], [747.25, -236.281], [744, -224.125], [739.75, -210.531], [734.5, -195.5], [728.062, -179.5], [720.25, -163], [711.062, -146], [700.5, -128.5], [688.281, -111], [674.125, -94], [658.031, -77.5], [640, -61.5], [619.812, -46.469], [597.25, -32.875], [572.312, -20.719], [545, -10], [515.062, -1.25], [482.25, 5], [446.562, 8.75], [408, 10]]] }, D: { minX: 60, advance: 766, width: 676, contours: [[[60, 0], [60, -740], [366, -740], [388.648, -739.508], [410.594, -738.031], [431.836, -735.57], [452.375, -732.125], [472.211, -727.695], [491.344, -722.281], [509.773, -715.883], [527.5, -708.5], [560.812, -691.406], [591.25, -671.625], [618.812, -649.156], [643.5, -624], [665.281, -596.688], [684.125, -567.75], [700.031, -537.188], [713, -505], [723.062, -471.812], [730.25, -438.25], [734.562, -404.312], [736, -370], [734.562, -335.688], [730.25, -301.75], [723.062, -268.188], [713, -235], [700.031, -202.812], [684.125, -172.25], [665.281, -143.312], [643.5, -116], [618.812, -90.844], [591.25, -68.375], [560.812, -48.594], [527.5, -31.5], [509.773, -24.117], [491.344, -17.719], [472.211, -12.305], [452.375, -7.875], [431.836, -4.43], [410.594, -1.969], [388.648, -0.492], [366, 0], [60, 0]], [[357, -572], [252, -572], [252, -171], [357, -171], [372.875, -171.461], [388, -172.844], [402.375, -175.148], [416, -178.375], [428.875, -182.523], [441, -187.594], [452.375, -193.586], [463, -200.5], [482.156, -216.281], [498.625, -234.125], [512.406, -254.031], [523.5, -276], [532.031, -299.25], [538.125, -323], [541.781, -347.25], [543, -372], [541.781, -396.719], [538.125, -420.875], [532.031, -444.469], [523.5, -467.5], [512.406, -489.25], [498.625, -509], [482.156, -526.75], [463, -542.5], [452.375, -549.414], [441, -555.406], [428.875, -560.477], [416, -564.625], [402.375, -567.852], [388, -570.156], [372.875, -571.539], [357, -572]]] }, E: { minX: 60, advance: 656, width: 541, contours: [[[60, 0], [60, -740], [596, -740], [596, -574], [252, -574], [252, -454], [551, -454], [551, -296], [252, -296], [252, -166], [601, -166], [601, 0], [60, 0]]] }, F: { minX: 60, advance: 651, width: 536, contours: [[[60, 0], [60, -740], [596, -740], [596, -574], [252, -574], [252, -414], [551, -414], [551, -255], [252, -255], [252, 0], [60, 0]]] }, G: { minX: 30, advance: 795, width: 734, contours: [[[414, 10], [390.375, 9.5], [367.5, 8], [345.375, 5.5], [324, 2], [303.375, -2.5], [283.5, -8], [264.375, -14.5], [246, -22], [211.5, -39.375], [180, -59.5], [151.5, -82.375], [126, -108], [103.5, -135.875], [84, -165.5], [67.5, -196.875], [54, -230], [43.5, -264.188], [36, -298.75], [31.5, -333.688], [30, -369], [31.531, -404.312], [36.125, -439.25], [43.781, -473.812], [54.5, -508], [68.25, -541.156], [85, -572.625], [104.75, -602.406], [127.5, -630.5], [153.281, -656.375], [182.125, -679.5], [214.031, -699.875], [249, -717.5], [267.625, -725.117], [287, -731.719], [307.125, -737.305], [328, -741.875], [349.625, -745.43], [372, -747.969], [395.125, -749.492], [419, -750], [456.156, -748.812], [490.625, -745.25], [522.406, -739.312], [551.5, -731], [578.094, -720.781], [602.375, -709.125], [624.344, -696.031], [644, -681.5], [661.594, -666.031], [677.375, -650.125], [691.344, -633.781], [703.5, -617], [714.062, -600.219], [723.25, -583.875], [731.062, -567.969], [737.5, -552.5], [742.781, -537.969], [747.125, -524.875], [750.531, -513.219], [753, -503], [754.75, -494.688], [756, -488.75], [756.75, -485.188], [757, -484], [567, -484], [566.656, -484.938], [565.625, -487.75], [563.906, -492.438], [561.5, -499], [558.125, -506.75], [553.5, -515], [547.625, -523.75], [540.5, -533], [531.906, -542.25], [521.625, -551], [509.656, -559.25], [496, -567], [480.312, -573.562], [462.25, -578.25], [441.812, -581.062], [419, -582], [403.57, -581.523], [388.781, -580.094], [374.633, -577.711], [361.125, -574.375], [348.258, -570.086], [336.031, -564.844], [324.445, -558.648], [313.5, -551.5], [293.562, -535.156], [276.25, -516.625], [261.562, -495.906], [249.5, -473], [240.094, -448.688], [233.375, -423.75], [229.344, -398.188], [228, -372], [229.375, -345.719], [233.5, -319.875], [240.375, -294.469], [250, -269.5], [262.344, -245.875], [277.375, -224.5], [295.094, -205.375], [315.5, -188.5], [326.695, -181.117], [338.531, -174.719], [351.008, -169.305], [364.125, -164.875], [377.883, -161.43], [392.281, -158.969], [407.32, -157.492], [423, -157], [438.352, -157.445], [452.906, -158.781], [466.664, -161.008], [479.625, -164.125], [491.789, -168.133], [503.156, -173.031], [513.727, -178.82], [523.5, -185.5], [540.656, -200.906], [554.625, -218.625], [565.406, -238.656], [573, -261], [400, -261], [400, -409], [764, -409], [764, -348], [763.297, -319.328], [761.188, -291.812], [757.672, -265.453], [752.75, -240.25], [746.422, -216.203], [738.688, -193.312], [729.547, -171.578], [719, -151], [707.227, -131.617], [694.406, -113.469], [680.539, -96.555], [665.625, -80.875], [649.664, -66.43], [632.656, -53.219], [614.602, -41.242], [595.5, -30.5], [575.492, -21.008], [554.719, -12.781], [533.18, -5.82], [510.875, -0.125], [487.805, 4.305], [463.969, 7.469], [439.367, 9.367], [414, 10]]] }, H: { minX: 60, advance: 748, width: 628, contours: [[[60, 0], [60, -740], [252, -740], [252, -462], [496, -462], [496, -740], [688, -740], [688, 0], [496, 0], [496, -298], [252, -298], [252, 0], [60, 0]]] }, I: { minX: 60, advance: 312, width: 192, contours: [[[60, 0], [60, -740], [252, -740], [252, 0], [60, 0]]] }, J: { minX: 40, advance: 508, width: 408, contours: [[[158, 10], [134, 9.688], [112, 8.75], [92, 7.188], [74, 5], [66.031, 3.828], [59.125, 2.812], [53.281, 1.953], [48.5, 1.25], [44.781, 0.703], [42.125, 0.312], [40.531, 0.078], [40, 0], [40, -157], [41.5, -156.844], [46, -156.375], [53.5, -155.594], [64, -154.5], [76.438, -153.406], [89.75, -152.625], [103.938, -152.156], [119, -152], [134.586, -152.469], [149.344, -153.875], [163.273, -156.219], [176.375, -159.5], [188.648, -163.719], [200.094, -168.875], [210.711, -174.969], [220.5, -182], [229.289, -190.266], [236.906, -200.062], [243.352, -211.391], [248.625, -224.25], [252.727, -238.641], [255.656, -254.562], [257.414, -272.016], [258, -291], [258, -740], [448, -740], [448, -286], [447.062, -257.281], [444.25, -229.125], [439.562, -201.531], [433, -174.5], [424.344, -148.5], [413.375, -124], [400.094, -101], [384.5, -79.5], [366.344, -59.844], [345.375, -42.375], [321.594, -27.094], [295, -14], [265.438, -3.5], [232.75, 4], [196.938, 8.5], [158, 10]]] }, K: { minX: 60, advance: 740, width: 660, contours: [[[60, 0], [60, -740], [252, -740], [252, -444], [479, -740], [711, -740], [426, -387], [720, 0], [479, 0], [252, -309], [252, 0], [60, 0]]] }, L: { minX: 60, advance: 656, width: 541, contours: [[[60, 0], [60, -740], [252, -740], [252, -166], [601, -166], [601, 0], [60, 0]]] }, M: { minX: 60, advance: 912, width: 792, contours: [[[60, 0], [60, -740], [320, -740], [457, -402], [602, -740], [852, -740], [852, 0], [662, 0], [662, -441], [544, -162], [368, -162], [250, -443], [250, 0], [60, 0]]] }, N: { minX: 60, advance: 760, width: 640, contours: [[[60, 0], [60, -740], [237, -740], [510, -329], [510, -740], [700, -740], [700, 0], [521, 0], [250, -390], [250, 0], [60, 0]]] }, O: { minX: 30, advance: 830, width: 770, contours: [[[415, 10], [391.375, 9.492], [368.5, 7.969], [346.375, 5.43], [325, 1.875], [304.375, -2.695], [284.5, -8.281], [265.375, -14.883], [247, -22.5], [212.5, -40.125], [181, -60.5], [152.5, -83.625], [127, -109.5], [104.469, -137.594], [84.875, -167.375], [68.219, -198.844], [54.5, -232], [43.781, -266.188], [36.125, -300.75], [31.531, -335.688], [30, -371], [31.531, -406.281], [36.125, -441.125], [43.781, -475.531], [54.5, -509.5], [68.219, -542.406], [84.875, -573.625], [104.469, -603.156], [127, -631], [152.5, -656.656], [181, -679.625], [212.5, -699.906], [247, -717.5], [265.375, -725.117], [284.5, -731.719], [304.375, -737.305], [325, -741.875], [346.375, -745.43], [368.5, -747.969], [391.375, -749.492], [415, -750], [438.625, -749.492], [461.5, -747.969], [483.625, -745.43], [505, -741.875], [525.625, -737.305], [545.5, -731.719], [564.625, -725.117], [583, -717.5], [617.531, -699.906], [649.125, -679.625], [677.781, -656.656], [703.5, -631], [726.219, -603.156], [745.875, -573.625], [762.469, -542.406], [776, -509.5], [786.5, -475.531], [794, -441.125], [798.5, -406.281], [800, -371], [798.5, -335.688], [794, -300.75], [786.5, -266.188], [776, -232], [762.469, -198.844], [745.875, -167.375], [726.219, -137.594], [703.5, -109.5], [677.781, -83.625], [649.125, -60.5], [617.531, -40.125], [583, -22.5], [564.625, -14.883], [545.5, -8.281], [525.625, -2.695], [505, 1.875], [483.625, 5.43], [461.5, 7.969], [438.625, 9.492], [415, 10]], [[415, -161], [430.172, -161.477], [444.688, -162.906], [458.547, -165.289], [471.75, -168.625], [484.297, -172.914], [496.187, -178.156], [507.422, -184.352], [518, -191.5], [537.219, -207.875], [553.875, -226.5], [567.969, -247.375], [579.5, -270.5], [588.469, -294.969], [594.875, -319.875], [598.719, -345.219], [600, -371], [598.719, -396.75], [594.875, -422], [588.469, -446.75], [579.5, -471], [567.969, -493.906], [553.875, -514.625], [537.219, -533.156], [518, -549.5], [507.422, -556.648], [496.187, -562.844], [484.297, -568.086], [471.75, -572.375], [458.547, -575.711], [444.688, -578.094], [430.172, -579.523], [415, -580], [400.062, -579.523], [385.75, -578.094], [372.062, -575.711], [359, -572.375], [346.562, -568.086], [334.75, -562.844], [323.562, -556.648], [313, -549.5], [293.781, -533.156], [277.125, -514.625], [263.031, -493.906], [251.5, -471], [242.531, -446.75], [236.125, -422], [232.281, -396.75], [231, -371], [232.281, -345.219], [236.125, -319.875], [242.531, -294.969], [251.5, -270.5], [263.031, -247.375], [277.125, -226.5], [293.781, -207.875], [313, -191.5], [323.562, -184.352], [334.75, -178.156], [346.562, -172.914], [359, -168.625], [372.062, -165.289], [385.75, -162.906], [400.062, -161.477], [415, -161]]] }, P: { minX: 60, advance: 702, width: 617, contours: [[[60, 0], [60, -740], [393, -740], [416.25, -739.43], [438.5, -737.719], [459.75, -734.867], [480, -730.875], [499.25, -725.742], [517.5, -719.469], [534.75, -712.055], [551, -703.5], [566.258, -694.055], [580.531, -683.969], [593.82, -673.242], [606.125, -661.875], [617.445, -649.867], [627.781, -637.219], [637.133, -623.93], [645.5, -610], [652.883, -595.656], [659.281, -581.125], [664.695, -566.406], [669.125, -551.5], [672.57, -536.406], [675.031, -521.125], [676.508, -505.656], [677, -490], [676.508, -474.336], [675.031, -458.844], [672.57, -443.523], [669.125, -428.375], [664.695, -413.398], [659.281, -398.594], [652.883, -383.961], [645.5, -369.5], [637.133, -355.453], [627.781, -342.062], [617.445, -329.328], [606.125, -317.25], [593.82, -305.828], [580.531, -295.062], [566.258, -284.953], [551, -275.5], [534.75, -266.945], [517.5, -259.531], [499.25, -253.258], [480, -248.125], [459.75, -244.133], [438.5, -241.281], [416.25, -239.57], [393, -239], [252, -239], [252, 0], [60, 0]], [[392, -573], [252, -573], [252, -405], [392, -405], [403.133, -405.414], [413.531, -406.656], [423.195, -408.727], [432.125, -411.625], [440.32, -415.352], [447.781, -419.906], [454.508, -425.289], [460.5, -431.5], [470.344, -445.031], [477.375, -459.125], [481.594, -473.781], [483, -489], [481.594, -504.625], [477.375, -519.5], [470.344, -533.625], [460.5, -547], [447.781, -558.375], [432.125, -566.5], [413.531, -571.375], [392, -573]]] }, Q: { minX: 30, advance: 829, width: 779, contours: [[[415, 10], [391.375, 9.492], [368.5, 7.969], [346.375, 5.43], [325, 1.875], [304.375, -2.695], [284.5, -8.281], [265.375, -14.883], [247, -22.5], [212.5, -40.125], [181, -60.5], [152.5, -83.625], [127, -109.5], [104.469, -137.594], [84.875, -167.375], [68.219, -198.844], [54.5, -232], [43.781, -266.188], [36.125, -300.75], [31.531, -335.688], [30, -371], [31.531, -406.281], [36.125, -441.125], [43.781, -475.531], [54.5, -509.5], [68.219, -542.406], [84.875, -573.625], [104.469, -603.156], [127, -631], [152.5, -656.656], [181, -679.625], [212.5, -699.906], [247, -717.5], [265.375, -725.117], [284.5, -731.719], [304.375, -737.305], [325, -741.875], [346.375, -745.43], [368.5, -747.969], [391.375, -749.492], [415, -750], [438.625, -749.492], [461.5, -747.969], [483.625, -745.43], [505, -741.875], [525.625, -737.305], [545.5, -731.719], [564.625, -725.117], [583, -717.5], [617.531, -699.906], [649.125, -679.625], [677.781, -656.656], [703.5, -631], [726.219, -603.156], [745.875, -573.625], [762.469, -542.406], [776, -509.5], [786.5, -475.531], [794, -441.125], [798.5, -406.281], [800, -371], [798.594, -336.688], [794.375, -302.75], [787.344, -269.188], [777.5, -236], [764.844, -203.812], [749.375, -173.25], [731.094, -144.312], [710, -117], [809, 0], [618, 0], [594, -28], [574.594, -19.5], [554.375, -12], [533.344, -5.5], [511.5, 0], [488.781, 4.375], [465.125, 7.5], [440.531, 9.375], [415, 10]], [[415, -161], [429.812, -161.5], [444.25, -163], [458.312, -165.5], [472, -169], [363, -296], [481, -390], [580, -272], [588.75, -295.438], [595, -319.75], [598.75, -344.938], [600, -371], [598.719, -396.75], [594.875, -422], [588.469, -446.75], [579.5, -471], [567.969, -493.906], [553.875, -514.625], [537.219, -533.156], [518, -549.5], [507.422, -556.648], [496.187, -562.844], [484.297, -568.086], [471.75, -572.375], [458.547, -575.711], [444.688, -578.094], [430.172, -579.523], [415, -580], [400.062, -579.523], [385.75, -578.094], [372.062, -575.711], [359, -572.375], [346.562, -568.086], [334.75, -562.844], [323.562, -556.648], [313, -549.5], [293.781, -533.156], [277.125, -514.625], [263.031, -493.906], [251.5, -471], [242.531, -446.75], [236.125, -422], [232.281, -396.75], [231, -371], [232.281, -345.219], [236.125, -319.875], [242.531, -294.969], [251.5, -270.5], [263.031, -247.375], [277.125, -226.5], [293.781, -207.875], [313, -191.5], [323.562, -184.352], [334.75, -178.156], [346.562, -172.914], [359, -168.625], [372.062, -165.289], [385.75, -162.906], [400.062, -161.477], [415, -161]]] }, R: { minX: 60, advance: 741, width: 620, contours: [[[60, 0], [60, -740], [386, -740], [406.438, -739.578], [426.25, -738.312], [445.438, -736.203], [464, -733.25], [481.938, -729.453], [499.25, -724.812], [515.938, -719.328], [532, -713], [547.312, -705.852], [561.75, -697.906], [575.312, -689.164], [588, -679.625], [599.812, -669.289], [610.75, -658.156], [620.812, -646.227], [630, -633.5], [638.203, -619.992], [645.312, -605.719], [651.328, -590.68], [656.25, -574.875], [660.078, -558.305], [662.812, -540.969], [664.453, -522.867], [665, -504], [664.461, -485.602], [662.844, -467.906], [660.148, -450.914], [656.375, -434.625], [651.523, -419.039], [645.594, -404.156], [638.586, -389.977], [630.5, -376.5], [611.656, -351.844], [589.625, -330.375], [564.406, -312.094], [536, -297], [680, 0], [469, 0], [344, -268], [252, -268], [252, 0], [60, 0]], [[383, -575], [252, -575], [252, -421], [383, -421], [402.062, -422.25], [419.25, -426], [434.562, -432.25], [448, -441], [458.938, -452.062], [466.75, -465.25], [471.438, -480.562], [473, -498], [471.438, -515.844], [466.75, -531.375], [458.938, -544.594], [448, -555.5], [434.562, -564.031], [419.25, -570.125], [402.062, -573.781], [383, -575]]] }, S: { minX: 30, advance: 687, width: 631, contours: [[[355, 10], [317.906, 8.875], [283.625, 5.5], [252.156, -0.125], [223.5, -8], [197.438, -17.625], [173.75, -28.5], [152.438, -40.625], [133.5, -54], [116.656, -68.25], [101.625, -83], [88.406, -98.25], [77, -114], [67.188, -129.75], [58.75, -145], [51.688, -159.75], [46, -174], [41.438, -187.375], [37.75, -199.5], [34.938, -210.375], [33, -220], [31.687, -227.875], [30.75, -233.5], [30.187, -236.875], [30, -238], [224, -238], [224.25, -237.125], [225, -234.5], [226.25, -230.125], [228, -224], [230.594, -216.719], [234.375, -208.875], [239.344, -200.469], [245.5, -191.5], [253.156, -182.531], [262.625, -174.125], [273.906, -166.281], [287, -159], [302.25, -152.875], [320, -148.5], [340.25, -145.875], [363, -145], [377.195, -145.352], [390.281, -146.406], [402.258, -148.164], [413.125, -150.625], [422.883, -153.789], [431.531, -157.656], [439.07, -162.227], [445.5, -167.5], [455.781, -178.969], [463.125, -190.875], [467.531, -203.219], [469, -216], [467.906, -227.406], [464.625, -237.625], [459.156, -246.656], [451.5, -254.5], [441.156, -261.281], [427.625, -267.125], [410.906, -272.031], [391, -276], [292, -292], [260.438, -298.312], [229.75, -306.25], [199.937, -315.812], [171, -327], [143.844, -340.312], [119.375, -356.25], [97.594, -374.812], [78.5, -396], [70.18, -407.688], [62.969, -420.25], [56.867, -433.687], [51.875, -448], [47.992, -463.187], [45.219, -479.25], [43.555, -496.188], [43, -514], [43.555, -531.234], [45.219, -547.938], [47.992, -564.109], [51.875, -579.75], [56.867, -594.859], [62.969, -609.438], [70.18, -623.484], [78.5, -637], [87.852, -649.891], [98.156, -662.062], [109.414, -673.516], [121.625, -684.25], [134.789, -694.266], [148.906, -703.562], [163.977, -712.141], [180, -720], [196.891, -727.031], [214.562, -733.125], [233.016, -738.281], [252.25, -742.5], [272.266, -745.781], [293.062, -748.125], [314.641, -749.531], [337, -750], [371.188, -748.969], [402.75, -745.875], [431.687, -740.719], [458, -733.5], [481.938, -724.625], [503.75, -714.5], [523.438, -703.125], [541, -690.5], [556.688, -677.094], [570.75, -663.375], [583.188, -649.344], [594, -635], [603.375, -620.656], [611.5, -606.625], [618.375, -592.906], [624, -579.5], [628.562, -566.875], [632.25, -555.5], [635.062, -545.375], [637, -536.5], [638.312, -529.281], [639.25, -524.125], [639.812, -521.031], [640, -520], [451, -520], [450.781, -520.719], [450.125, -522.875], [449.031, -526.469], [447.5, -531.5], [445.219, -537.438], [441.875, -543.75], [437.469, -550.438], [432, -557.5], [425.281, -564.562], [417.125, -571.25], [407.531, -577.562], [396.5, -583.5], [383.719, -588.531], [368.875, -592.125], [351.969, -594.281], [333, -595], [314.969, -594.312], [298.875, -592.25], [284.719, -588.812], [272.5, -584], [262.062, -578.188], [253.25, -571.75], [246.062, -564.688], [240.5, -557], [236.344, -549], [233.375, -541], [231.594, -533], [231, -525], [231.43, -517.992], [232.719, -511.469], [234.867, -505.43], [237.875, -499.875], [241.742, -494.805], [246.469, -490.219], [252.055, -486.117], [258.5, -482.5], [273.031, -476.156], [289.125, -470.625], [306.781, -465.906], [326, -462], [430, -445], [460.406, -439.031], [489.625, -431.125], [517.656, -421.281], [544.5, -409.5], [569.469, -395.562], [591.875, -379.25], [611.719, -360.562], [629, -339.5], [636.5, -328.023], [643, -315.844], [648.5, -302.961], [653, -289.375], [656.5, -275.086], [659, -260.094], [660.5, -244.398], [661, -228], [660.438, -210.984], [658.75, -194.438], [655.938, -178.359], [652, -162.75], [646.938, -147.609], [640.75, -132.938], [633.438, -118.734], [625, -105], [615.5, -91.867], [605, -79.469], [593.5, -67.805], [581, -56.875], [567.5, -46.68], [553, -37.219], [537.5, -28.492], [521, -20.5], [503.531, -13.352], [485.125, -7.156], [465.781, -1.914], [445.5, 2.375], [424.281, 5.711], [402.125, 8.094], [379.031, 9.523], [355, 10]]] }, T: { minX: 35, advance: 710, width: 640, contours: [[[259, 0], [259, -574], [35, -574], [35, -740], [675, -740], [675, -574], [451, -574], [451, 0], [259, 0]]] }, U: { minX: 60, advance: 746, width: 626, contours: [[[373, 10], [344.562, 9], [316.25, 6], [288.062, 1], [260, -6], [232.688, -15.25], [206.75, -27], [182.187, -41.25], [159, -58], [137.625, -77.469], [118.5, -99.875], [101.625, -125.219], [87, -153.5], [80.672, -168.805], [75.188, -184.969], [70.547, -201.992], [66.75, -219.875], [63.797, -238.617], [61.688, -258.219], [60.422, -278.68], [60, -300], [60, -740], [252, -740], [252, -300], [252.453, -286.75], [253.812, -274], [256.078, -261.75], [259.25, -250], [263.328, -238.75], [268.312, -228], [274.203, -217.75], [281, -208], [288.781, -199.094], [297.625, -191.375], [307.531, -184.844], [318.5, -179.5], [330.531, -175.344], [343.625, -172.375], [357.781, -170.594], [373, -170], [388.219, -170.594], [402.375, -172.375], [415.469, -175.344], [427.5, -179.5], [438.469, -184.844], [448.375, -191.375], [457.219, -199.094], [465, -208], [471.797, -217.75], [477.688, -228], [482.672, -238.75], [486.75, -250], [489.922, -261.75], [492.188, -274], [493.547, -286.75], [494, -300], [494, -740], [686, -740], [686, -300], [685.578, -278.68], [684.312, -258.219], [682.203, -238.617], [679.25, -219.875], [675.453, -201.992], [670.812, -184.969], [665.328, -168.805], [659, -153.5], [644.375, -125.219], [627.5, -99.875], [608.375, -77.469], [587, -58], [563.812, -41.25], [539.25, -27], [513.312, -15.25], [486, -6], [457.938, 1], [429.75, 6], [401.438, 9], [373, 10]]] }, V: { minX: 10, advance: 771, width: 751, contours: [[[256, 0], [10, -740], [210, -740], [386, -178], [561, -740], [761, -740], [515, 0], [256, 0]]] }, W: { minX: 20, advance: 1091, width: 1051, contours: [[[196, 0], [20, -740], [210, -740], [326, -243], [446, -740], [645, -740], [765, -243], [881, -740], [1071, -740], [895, 0], [642, 0], [546, -406], [449, 0], [196, 0]]] }, X: { minX: 45, advance: 802, width: 712, contours: [[[45, 0], [267, -370], [46, -740], [274, -740], [400, -511], [528, -740], [756, -740], [531, -370], [757, 0], [528, 0], [400, -230], [274, 0], [45, 0]]] }, Y: { minX: 20, advance: 754, width: 714, contours: [[[281, 0], [281, -247], [20, -740], [230, -740], [377, -444], [523, -740], [734, -740], [473, -247], [473, 0], [281, 0]]] }, Z: { minX: 39, advance: 671, width: 592, contours: [[[39, 0], [39, -133], [378, -573], [39, -573], [39, -740], [631, -740], [631, -608], [290, -168], [631, -168], [631, 0], [39, 0]]] }, ".": { minX: 85, advance: 368, width: 198, contours: [[[184, 10], [173.484, 9.539], [163.438, 8.156], [153.859, 5.852], [144.75, 2.625], [136.109, -1.523], [127.937, -6.594], [120.234, -12.586], [113, -19.5], [106.438, -27.039], [100.75, -34.906], [95.938, -43.102], [92, -51.625], [88.938, -60.477], [86.75, -69.656], [85.438, -79.164], [85, -89], [85.438, -99.062], [86.75, -108.75], [88.938, -118.062], [92, -127], [95.938, -135.562], [100.75, -143.75], [106.438, -151.562], [113, -159], [120.234, -165.797], [127.937, -171.688], [136.109, -176.672], [144.75, -180.75], [153.859, -183.922], [163.438, -186.188], [173.484, -187.547], [184, -188], [194.516, -187.547], [204.562, -186.188], [214.141, -183.922], [223.25, -180.75], [231.891, -176.672], [240.062, -171.688], [247.766, -165.797], [255, -159], [261.562, -151.562], [267.25, -143.75], [272.062, -135.562], [276, -127], [279.062, -118.062], [281.25, -108.75], [282.562, -99.062], [283, -89], [282.562, -79.164], [281.25, -69.656], [279.062, -60.477], [276, -51.625], [272.062, -43.102], [267.25, -34.906], [261.562, -27.039], [255, -19.5], [247.766, -12.586], [240.062, -6.594], [231.891, -1.523], [223.25, 2.625], [214.141, 5.852], [204.562, 8.156], [194.516, 9.539], [184, 10]]] }, "'": { minX: 60, advance: 251, width: 161, contours: [[[60, -502], [70, -740], [221, -740], [160, -502], [60, -502]]] } };

  // ../semantic-motion-system/v1/geometry.ts
  function isPoint(value) {
    return Array.isArray(value) && value.length === 2 && value.every((x) => typeof x === "number" && Number.isFinite(x));
  }
  function isContours(value) {
    return Array.isArray(value) && value.length > 0 && value.every((c) => Array.isArray(c) && c.length >= 3 && c.every(isPoint));
  }
  function readGlyphAtlas(input) {
    if (typeof input !== "object" || input === null || Array.isArray(input)) throw new TypeError("Invalid glyph atlas");
    return Object.fromEntries(Object.entries(input).map(([ch, value]) => {
      if (typeof value !== "object" || value === null || !("advance" in value) || !("contours" in value) || typeof value.advance !== "number" || !Number.isFinite(value.advance) || value.advance <= 0 || !isContours(value.contours)) {
        throw new TypeError("Invalid outline for " + ch);
      }
      return [ch, { advance: value.advance, contours: value.contours }];
    }));
  }
  var series2Glyphs = readGlyphAtlas(glyph_outlines_default2);
  function typeset(text, x, y, width, height, options = {}) {
    const { atlas = series2Glyphs, cap = 735, spaceAdvance = 260 } = options;
    if (!text.trim() || ![width, height, cap, spaceAdvance].every((v) => Number.isFinite(v) && v > 0) || !Number.isFinite(x) || !Number.isFinite(y)) {
      throw new RangeError("Invalid glyph layout");
    }
    const chars = [...text];
    const advances = chars.map((ch) => {
      if (ch === " ") return spaceAdvance;
      const glyph = Object.hasOwn(atlas, ch) ? atlas[ch] : void 0;
      if (!glyph) throw new RangeError("Glyph is missing from the atlas: " + ch);
      return glyph.advance;
    });
    const scaleX = width / advances.reduce((sum, value) => sum + value, 0);
    let pen = x;
    return chars.map((ch, i) => {
      const left = pen;
      pen += advances[i] * scaleX;
      const contours = ch === " " ? [] : atlas[ch].contours.map((c) => c.map(([a, b]) => [left + a * scaleX, y + (b + cap) * height / cap]));
      return { ch, contours };
    });
  }
  function transformPoint([x, y], options) {
    const { origin: [ox, oy] = [0, 0], translate: [tx, ty] = [0, 0], rotation = 0, scale = 1 } = options;
    const a = rotation * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [ox + tx + scale * ((x - ox) * c - (y - oy) * s), oy + ty + scale * ((x - ox) * s + (y - oy) * c)];
  }
  function mapContours(contours, fn) {
    return contours.map((c) => c.map(fn));
  }
  function splitContours(contours, axis, at3, side) {
    return contours.map((c) => clip(c, axis, at3, side === "below")).filter((c) => c.length >= 3 && Math.abs(area(c)) > 1e-8);
  }
  var box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function area(c) {
    return c.reduce((sum, [x, y], i) => {
      const [u, v] = c[(i + 1) % c.length];
      return sum + x * v - u * y;
    }, 0) / 2;
  }
  var sortByArea = (contours) => [...contours].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  function clip(c, axis, value, keepLower) {
    const result = [];
    const inside = (p2) => (p2[axis] - value) * (keepLower ? 1 : -1) <= 0;
    c.forEach((current, i) => {
      const previous = c[(i + c.length - 1) % c.length];
      if (inside(previous) !== inside(current)) {
        result.push(pointMix(previous, current, (value - previous[axis]) / (current[axis] - previous[axis])));
      }
      if (inside(current)) result.push(current);
    });
    return result;
  }
  function tube(points, width) {
    const normal = ([x, y], [u, v]) => {
      const length = Math.hypot(u - x, v - y);
      return [(y - v) / length, (u - x) / length];
    };
    const sides = [1, -1].map((side) => points.map((p2, i) => {
      const before = normal(points[Math.max(0, i - 1)], points[Math.max(1, i)]);
      const after = normal(points[Math.min(i, points.length - 2)], points[Math.min(i + 1, points.length - 1)]);
      const scale = side * width / Math.max(0.8, 2 * (1 + before[0] * after[0] + before[1] * after[1]));
      return [p2[0] + (before[0] + after[0]) * scale, p2[1] + (before[1] + after[1]) * scale];
    }));
    return [...sides[0], ...sides[1].reverse()];
  }

  // ../semantic-motion-system/v1/morphing.ts
  function measure(input) {
    const points = input.filter((p2, i) => Math.hypot(p2[0] - input[(i + input.length - 1) % input.length][0], p2[1] - input[(i + input.length - 1) % input.length][1]) > 1e-7);
    if (points.length < 2) return { knots: [0], at: () => input[0] };
    let length = 0;
    const distances = points.map((p2, i) => {
      const start = length, next = points[(i + 1) % points.length];
      length += Math.hypot(p2[0] - next[0], p2[1] - next[1]);
      return start;
    });
    const knots = distances.map((d) => d / length);
    const at3 = (param) => {
      const t = (param % 1 + 1) % 1;
      let i = knots.findIndex((k) => k > t) - 1;
      if (i < 0) i = points.length - 1;
      return pointMix(points[i], points[(i + 1) % points.length], (t - knots[i]) / ((knots[i + 1] ?? 1) - knots[i]));
    };
    return { knots, at: at3 };
  }
  function center2(c) {
    const xs = c.map((p2) => p2[0]), ys = c.map((p2) => p2[1]);
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  }
  function prepare(a, b) {
    const start = measure(a), end = measure(area(a) * area(b) < 0 ? [...b].reverse() : b);
    const ac = center2(a), bc = center2(b);
    let best = Infinity, phase3 = 0;
    for (let shift = 0; shift < 48; shift++) {
      let error = 0;
      for (let i = 0; i < 32; i++) {
        const q = start.at(i / 32), r = end.at(i / 32 + shift / 48);
        error += (q[0] - ac[0] - r[0] + bc[0]) ** 2 + (q[1] - ac[1] - r[1] + bc[1]) ** 2;
      }
      if (error < best) {
        best = error;
        phase3 = shift / 48;
      }
    }
    const knots = [.../* @__PURE__ */ new Set([...start.knots, ...end.knots.map((k) => (k - phase3 + 1) % 1)])].sort((q, r) => q - r);
    return knots.map((t) => [start.at(t), end.at(t + phase3)]);
  }
  function morph(source, destination, collapse) {
    const a = sortByArea(source), b = sortByArea(destination);
    if (!a.length || !b.length || [...a, ...b].some((c) => c.length === 0 || c.some((p2) => p2.length !== 2 || !p2.every(Number.isFinite)))) {
      throw new Error("Morph requires nonempty contours with finite two-dimensional points");
    }
    const pairs = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => prepare(a[i] ?? [collapse ?? center2(b[i])], b[i] ?? [collapse ?? center2(a[i])]));
    return (u, carry = [0, 0], lift = 0) => {
      if (!Number.isFinite(u) || u < 0 || u > 1) throw new RangeError("Morph progress must be between 0 and 1");
      const rise = Math.sin(Math.PI * u) * lift;
      return pairs.map((c) => c.map(([from, to]) => {
        const [x, y] = pointMix(from, to, u);
        return [x + carry[0], y + carry[1] - rise];
      }));
    };
  }

  // ../semantic-motion-system/v1/events.ts
  function requires(clock4, later, earlier) {
    if (later === earlier) return;
    const visit = (id) => clock4.event(id).after?.some((parent) => parent === earlier || visit(parent)) ?? false;
    if (!visit(later)) throw new Error(later + " needs an explicit dependency on " + earlier);
  }
  function assemblyFrames(clock4, parts, activation) {
    if (!parts.length) throw new RangeError("Assembly requires at least one part");
    const intervals = parts.map(({ start, lock }) => {
      requires(clock4, lock, start);
      const first = clock4.frame(start), last = clock4.frame(lock);
      if (first >= last) throw new Error("Morph needs time between " + start + " and " + lock);
      if (activation) requires(clock4, activation, lock);
      return [first, last];
    });
    return { start: Math.min(...intervals.map(([start]) => start)), ready: Math.max(...intervals.map(([, end]) => end)) };
  }

  // ../semantic-motion-system/v1/assembly.ts
  function prepareAssembly(mapping, clock4, options) {
    const ids = new Set(mapping.parts.map((p2) => p2.id));
    if (ids.size !== mapping.parts.length) throw new Error("Duplicate component IDs in " + mapping.id);
    if (Object.keys(options.timing).some((id) => !ids.has(id)) || Object.keys(options.motion ?? {}).some((id) => !ids.has(id))) {
      throw new Error("Timing or motion references a component outside " + mapping.id);
    }
    const compiled = mapping.parts.map((part) => {
      const interval = options.timing[part.id];
      if (!interval) throw new Error("Missing timing for " + part.id);
      const { start, lock } = interval;
      return {
        part,
        interval,
        first: clock4.frame(start),
        last: clock4.frame(lock),
        geometry: morph(part.source, part.destination, part.collapse),
        motion: options.motion?.[part.id]
      };
    });
    const timing2 = assemblyFrames(clock4, compiled.map((x) => x.interval), options.activation);
    const activate = options.activation === void 0 ? void 0 : clock4.frame(options.activation);
    return {
      mapping,
      timing: timing2,
      sample(frame) {
        if (!Number.isFinite(frame)) throw new TypeError("Invalid assembly frame");
        const parts = compiled.map(({ part, first, last, geometry: geometry2, motion }) => {
          const progress = phase(frame, first, last);
          let contours = geometry2(progress, motion?.carry?.(frame, progress), part.lift);
          const transform = motion?.transform?.(frame, progress);
          if (transform) contours = mapContours(contours, (p2) => transformPoint(p2, transform));
          if (motion?.project) contours = mapContours(contours, (p2) => motion.project(p2, frame, progress));
          return { id: part.id, progress, contours, locked: frame >= last };
        });
        return { frame, parts, ready: frame >= timing2.ready, activated: activate !== void 0 && frame >= activate };
      }
    };
  }

  // ../semantic-motion-system/v1/mappings.ts
  function mappedPart(glyphs, index, id, destination, options = {}) {
    const glyph = glyphs[index];
    if (!glyph) throw new RangeError("Missing source glyph index " + index);
    return {
      id,
      glyph: { index, letter: glyph.ch, region: options.region ?? "full glyph" },
      source: options.source ?? glyph.contours,
      destination,
      collapse: options.collapse,
      lift: options.lift
    };
  }

  // ../semantic-motion-system/v1/interactions.ts
  function bindHand(clock4, events, hand) {
    requires(clock4, events.contact, events.approach);
    requires(clock4, events.release, events.contact);
    requires(clock4, events.free, events.release);
    const window2 = {
      ...hand,
      approachStart: clock4.frame(events.approach),
      lockStart: clock4.frame(events.contact),
      releaseStart: clock4.frame(events.release),
      releaseEnd: clock4.frame(events.free)
    };
    return (state, frame) => applyHandContact(state, frame, window2);
  }

  // ../semantic-motion-system/v1/reverse.ts
  function prepareReverseMorph(clock4, config2) {
    const start = clock4.frame(config2.timing.start), end = clock4.frame(config2.timing.lock);
    requires(clock4, config2.timing.lock, config2.timing.start);
    if (start >= end) throw new RangeError("Reverse morph requires a positive interval");
    const sampler = morph(config2.source, config2.glyph, config2.collapse);
    return (frame) => {
      const progress = phase(frame, start, end);
      const [x, y] = config2.displacement?.(frame) ?? [0, 0];
      const contours = sampler(progress, [x * (1 - progress), y * (1 - progress)], config2.lift);
      return { frame, progress, contours, locked: frame >= end };
    };
  }

  // ../series3-pilot-08/route.ts
  var turn = 581;
  var rootX = (f) => flow(f, [
    [0, 210],
    [164, 210],
    [175, 216],
    [195, 264],
    [214, 318],
    [230, 357],
    [242, 362],
    [330, 362],
    [350, 377],
    [390, 466],
    [430, 569],
    [475, 693],
    [520, 816],
    [553, 897],
    [572, 936],
    [581, 942],
    [590, 936],
    [608, 904],
    [650, 780],
    [690, 652],
    [728, 515],
    [754, 416],
    [780, 306],
    [798, 241],
    [815, 210],
    [839, 210]
  ]);
  var direction = (f) => f < turn || f >= 811 ? 1 : -1;
  var stand = (f) => phase(f, 128, 170);
  var sleep = (f) => phase(f, 811, 839);
  var footfalls = [
    ...[179, 191, 203, 215, 229, 241].map((f, i) => ({ f, side: i % 2, x: i === 5 ? 375 : i === 4 ? 348 : rootX(f + 8) })),
    ...[351, 364, 377, 390, 403, 416, 429, 442, 455, 468, 481, 494, 507, 520, 533, 546, 559, 572, 581].map((f, i) => ({ f, side: i % 2, x: f === 572 ? 919 : f === 581 ? 953 : rootX(f + 8) })),
    ...[592, 605, 618, 631, 644, 657, 670, 683, 696, 709, 722, 735, 748, 761, 774, 787, 799, 811].map((f, i) => ({ f, side: (1 + i) % 2, x: f === 811 ? 200 : f === 799 ? 232 : rootX(f + 8) }))
  ];

  // ../series3-pilot-08/events.ts
  var e = (id, frame, kind, after = [], sfx) => ({ id, frame, kind, after, sfx });
  var clock = createMotionClock(30, [
    e("hook", 0, "action"),
    e("touch-4", 18, "contact", ["hook"], ["click.wav", 0.1, 0.12, 0.1]),
    e("bed-fold", 25, "morph", ["touch-4"], ["rubber", 0.27, 0.115, 0.1]),
    e("bed-lock", 63, "assembly", ["bed-fold"], ["thud", 0.26, 0.16, -0.12]),
    e("alarm", 81, "alarm", ["bed-lock"], ["ding.wav", 0.62, 0.17, 0.2]),
    e("alarm-repeat", 99, "alarm", ["alarm"], ["ding.wav", 0.38, 0.1, 0.2]),
    e("stretch", 110, "stretch", ["alarm"], ["tension", 0.36, 0.09, -0.08]),
    e("rise", 128, "action", ["stretch"]),
    e("soles", 156, "plant", ["rise"], ["shoe", 0.15, 0.145, -0.05]),
    e("up-pull", 161, "deformation", ["soles"], ["rubber", 0.24, 0.09, -0.09]),
    e("jacket-word", 204, "reveal", ["rise"]),
    e("jacket-fold", 235, "morph", ["jacket-word"], ["reverse_whoosh.wav", 0.34, 0.115, 0.15]),
    e("jacket-sleeves", 247, "morph", ["jacket-fold"]),
    e("jacket-ready", 272, "assembly", ["jacket-sleeves"], ["snap", 0.15, 0.12, 0.12]),
    e("reach", 273, "action", ["jacket-ready"]),
    e("grip", 290, "contact", ["reach"], ["click.wav", 0.125, 0.11, 0.13]),
    e("dress", 293, "action", ["grip"], ["scrape", 0.28, 0.1, 0.07]),
    e("jacket-on", 326, "attachment", ["dress"], ["snap.wav", 0.17, 0.145, -0.03]),
    e("release", 331, "release", ["jacket-on"]),
    e("hands-free", 346, "action", ["release"]),
    e("blink1", 326, "blink", ["grip"]),
    e("head-out", 390, "action", ["hands-free"]),
    e("portal-growth", 425, "deformation", ["head-out"], ["rubber", 0.32, 0.115, 0.17]),
    e("portal-open", 465, "open", ["portal-growth"], ["chime.wav", 0.4, 0.11, 0.12]),
    e("traverse", 475, "portal-crossing", ["portal-open"], ["whoosh_soft.wav", 0.32, 0.11, 0.14]),
    e("street", 496, "reveal", ["traverse"]),
    e("blink2", 521, "blink", ["street"]),
    e("brake", 567, "brake", ["street"], ["scrape", 0.18, 0.105, -0.1]),
    e("turn", 581, "change-direction", ["brake"], ["shoe", 0.15, 0.12, -0.1]),
    e("come-back", 594, "action", ["turn"]),
    e("home-word", 638, "reveal", ["come-back"]),
    e("home-fold", 662, "morph", ["home-word"], ["rubber", 0.27, 0.12, 0.14]),
    e("home-details", 673, "morph", ["home-fold"]),
    e("home-lock", 709, "assembly", ["home-details"], ["snap", 0.19, 0.16, 0.02]),
    e("blink3", 731, "blink", ["home-lock"]),
    e("enter-home", 768, "traverse", ["home-lock"], ["click.wav", 0.12, 0.12, -0.12]),
    e("recap", 750, "recap", ["home-lock"]),
    e("return-four", 785, "reverse", ["recap", "enter-home"], ["reverse_whoosh.wav", 0.43, 0.09, -0.08]),
    e("rest", 811, "action", ["return-four"], ["thud", 0.18, 0.1, -0.07]),
    e("loop", 832, "lock", ["rest"], ["resolve", 0.2, 0.09, -0.11]),
    ...footfalls.map(({ f }, i) => e("step-" + i, f, "plant", ["soles"], f === 581 || i % 3 === 1 ? void 0 : ["shoe", 0.095, 0.085 + i % 3 * 0.01, (i % 5 - 2) * 0.06]))
  ]);
  var at = clock.frame;

  // ../series3-pilot-08/direction.ts
  var { ink, violet, paper } = config.palette;
  var draw = (contours, fill, stroke = "none", width = 0) => `<path fill="${fill}" d="${path(contours)}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  var smooth2 = (f, a, b) => phase(f, a, b);
  var alpha = (f, a, b, c, d) => smooth2(f, a, b) * (1 - smooth2(f, c, d));
  var xml = (v) => v.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  var small = (text, x, y, size, color = ink) => `<text x="${x}" y="${y}" fill="${color}" font-family="Series Lesson" font-size="${size}">${xml(text)}</text>`;
  var plate = (value, x, y, w, h, color = ink) => typeset(value, x, y, w, h).map((g) => draw(g.contours, color)).join("");
  var verses = [
    { a: 64, b: 88, c: 201, d: 224, verb: "WAKE", particle: "UP", example: "I wake up at seven.", meaning: "Th\u1EE9c d\u1EADy", read: 106, x: 75, y: 132, verbW: 311, partW: 248, pX: 213, pY: 336 },
    { a: 221, b: 250, c: 383, d: 401, verb: "PUT", particle: "ON", example: "I put on my jacket.", meaning: "M\u1EB7c v\xE0o", read: 277, x: 74, y: 113, verbW: 208, partW: 220, pX: 264, pY: 232 },
    { a: 391, b: 416, c: 562, d: 583, verb: "HEAD", particle: "OUT", example: "I head out for work.", meaning: "\u0110i ra ngo\xE0i", read: 445, x: 57, y: 156, verbW: 254, partW: 293, pX: 192, pY: 242 },
    { a: 589, b: 620, c: 746, d: 759, verb: "COME", particle: "BACK", example: "I come back home.", meaning: "Quay tr\u1EDF l\u1EA1i", read: 626, x: 93, y: 116, verbW: 302, partW: 324, pX: 55, pY: 197 }
  ];
  function kinetic(word, x, y, w, h, f, start, end, kind, color) {
    const motionScale = h < 40 ? 0.17 : 1;
    const base2 = typeset(word, x, y, w, h);
    return base2.map(({ contours }, i) => {
      const index = i - (word.length - 1) * 0.5, stagger = 1 - smooth2(f, start + i * 2, end + i * 2);
      const up = kind === "UP" ? smooth2(f, at("up-pull"), 177) * (1 - smooth2(f, 184, 201)) : 0;
      const on = kind === "ON" ? smooth2(f, at("dress"), 326) * (1 - smooth2(f, 326, 340)) : 0;
      const back = kind === "BACK" ? Math.sin(Math.PI * smooth2(f, 594, 631)) : 0;
      const out = kind === "OUT" ? Math.sin(Math.PI * smooth2(f, at("portal-growth"), at("portal-open"))) : 0;
      const warped = mapContours(contours, ([u, v]) => {
        const hPhase = Math.max(0, Math.min(1, (v - y) / h));
        const p2 = [
          u + index * (11 * stagger + 8 * out) * motionScale - 13 * back * (1 - hPhase),
          v + (14 * index + 22) * stagger * motionScale - 58 * up * (1 - hPhase) - 18 * up + 45 * on * (1 - hPhase) + 31 * on + 8 * out * index * (1 - hPhase)
        ];
        return transformPoint(p2, { origin: [x + w / 2, y + h], rotation: (index * 6 - 4) * stagger * motionScale + up * 3 * index });
      });
      return draw(warped, color);
    }).join("");
  }
  function typeField(f) {
    const opener = 1 - smooth2(f, 29, 64) + smooth2(f, 817, 839);
    let svg = opener > 0 ? `<g opacity="${opener}">${plate("EVERYDAY", 282, 333, 210, 35)}
   ${plate("PHRASAL", 293, 381, 198, 35)}${plate("VERBS.", 308, 429, 170, 40)}
   <path d="M289 482h177" stroke="${ink}" stroke-width="2"/></g>` : "";
    for (const v of verses) {
      const opacity = alpha(f, v.a, v.b, v.c, v.d);
      if (opacity <= 0) continue;
      const returnSweep = v.particle === "BACK" ? flow(f, [[589, 36], [624, 0], [727, 0], [759, -41]]) : 0;
      const h = v.particle === "UP" ? 83 : 72;
      svg += `<g opacity="${opacity}">${kinetic(v.verb, v.x + returnSweep, v.y, v.verbW, 67, f, v.a, v.b, "", ink)}
     ${kinetic(v.particle, v.pX + returnSweep, v.pY, v.partW, h, f, v.a + 2, v.b + 5, v.particle, violet)}</g>`;
      const suffix = smooth2(f, v.read, v.read + 8);
      if (suffix > 0) {
        const blurbX = v.particle === "OUT" ? 101 : v.particle === "BACK" ? 77 : 74;
        svg += `<g opacity="${opacity * suffix}"><path d="M${blurbX} 708h37" stroke="${violet}" stroke-width="2.5"/>
        ${small(v.example, blurbX, 736, 27)}${small(v.meaning, blurbX, 766, 20, violet)}</g>`;
      } else if (opacity > 0.04) {
        svg += `<g opacity="${opacity * (1 - suffix)}">${small(v.meaning, 75, 762, 21, violet)}</g>`;
      }
    }
    const recap = alpha(f, 748, 760, 811, 827);
    if (recap > 0) {
      const items = [["WAKE UP", 62, 137, 186], ["PUT ON", 293, 137, 153], ["HEAD OUT", 62, 193, 201], ["COME BACK", 293, 193, 192]];
      svg += `<g opacity="${recap}">
      ${items.map(([t, x, y, w], i) => kinetic(t, x, y, w, 28, f, 749 + i * 2, 762 + i * 2, "", ink)).join("")}
      <path d="M62 250h423" stroke="${violet}" stroke-width="2"/>
      ${plate("YOUR TURN.", 62, 271, 316, 44, violet)}
      ${small("I wake up at", 62, 369, 33)}
      <path d="M280 371h107m18 0h3" stroke="${ink}" stroke-width="3"/></g>`;
    }
    return svg;
  }

  // ../continuous-motion-composer/v1/composer.ts
  function createComposer(config2) {
    const { clock: clock4, frames, actions: actions2, objects } = config2;
    if (!Number.isInteger(frames) || frames < 2 || !actions2.length || clock4.frame(actions2[0].event) !== 0) throw new Error("Invalid composition range");
    if (clock4.ordered.some((event) => event.frame >= frames)) throw new Error("An event falls outside the composition");
    if (new Set(actions2.map((action) => action.id)).size !== actions2.length) throw new Error("Duplicate action IDs");
    const switches = actions2.slice(1).map((a) => ({ controller: a.controller, handoff: { ...a.handoff, frame: clock4.frame(a.event) } }));
    const character = composeActions(actions2[0].controller, switches);
    const handoffs = switches.map((s, i) => {
      const { frame } = s.handoff;
      const before = actions2[i].controller, after = actions2[i + 1].controller;
      return {
        from: actions2[i].id,
        to: actions2[i + 1].id,
        check: inspectHandoff(before, after, s.handoff),
        input: before(frame),
        output: after(frame)
      };
    });
    const eventsByFrame = /* @__PURE__ */ new Map();
    for (const event of clock4.ordered) eventsByFrame.set(event.frame, [...eventsByFrame.get(event.frame) ?? [], event]);
    function sample(frame) {
      if (!Number.isInteger(frame) || frame < 0 || frame >= frames) throw new RangeError("Frame outside composition");
      const state = character(frame), prev = character(Math.max(0, frame - 1)).pose.root;
      const root2 = state.pose.root;
      const objectStates = objects.map((object) => object(frame));
      if (new Set(objectStates.map((object) => object.id)).size !== objectStates.length) throw new Error("Duplicate object identity");
      const index = actions2.findLastIndex((a) => frame >= clock4.frame(a.event));
      const action = actions2[index];
      const next = actions2[index + 1];
      return { frame, events: eventsByFrame.get(frame) ?? [], character: {
        ...state,
        root: root2,
        velocity: [root2[0] - prev[0], root2[1] - prev[1]],
        facing: config2.facing?.(frame) ?? "right",
        expression: config2.face(frame),
        action: action.id,
        entered: frame === clock4.frame(action.event),
        completes: next ? clock4.frame(next.event) - 1 : frames - 1
      }, objects: objectStates, camera: config2.camera(frame, { root: root2, objects: objectStates }) };
    }
    return { frames, clock: clock4, sample, handoffs, cues: soundCues(clock4) };
  }
  function cameraTrack(keys) {
    if (keys.scale.some(([, value]) => value <= 0)) throw new RangeError("Camera scale must be positive");
    const log = keys.scale.map(([frame, value]) => [frame, Math.log(value)]);
    return (frame) => ({
      center: [flow(frame, keys.x), flow(frame, keys.y)],
      scale: Math.exp(flow(frame, log))
    });
  }

  // ../series3-pilot-08/character.ts
  var { soleRadius } = defaultScale;
  var mix2 = (a, b, p2) => a + (b - a) * p2;
  var pair = ([x, y], [u, v], p2) => [mix2(x, u, p2), mix2(y, v, p2)];
  function foot(side) {
    let previous = 156;
    return createFootTrack([
      { id: "rise-plant-" + side, land: 156, anchor: floorFoot(side ? 228 : 200, config.floor, soleRadius) },
      ...footfalls.flatMap(({ f, side: s, x }, i) => {
        if (s !== side) return [];
        const liftOff = Math.max(previous + 2, f - 17);
        previous = f;
        return [{ id: "step-" + i, land: f, liftOff, clearance: f > 560 && f < 596 ? 12 : 16, anchor: floorFoot(x, config.floor, soleRadius) }];
      })
    ]);
  }
  var soles = [foot(0), foot(1)];
  var mirrorX = (x, f) => rootX(f) + (x - rootX(f)) * direction(f);
  var facingFoot = (i) => (f) => {
    const a = soles[i](f);
    return { ...a, point: [mirrorX(a.point[0], f), a.point[1]], tilt: a.tilt * direction(f) };
  };
  var swing = (f) => {
    const velocity = Math.min(1, Math.abs(rootX(f + 1) - rootX(f - 1)) / 5);
    const previous = footfalls.findLast((s) => s.f <= f), next = footfalls.find((s) => s.f > f);
    if (!previous || !next) return 0;
    return Math.cos(Math.PI * (f - previous.f) / (next.f - previous.f)) * (previous.side ? 1 : -1) * velocity;
  };
  var moving = createGroundedController({
    feet: [facingFoot(0), facingFoot(1)],
    rootX,
    lean: (f) => {
      const motion = Math.min(8, Math.abs(rootX(f + 1) - rootX(f - 1)) * 1.35);
      const brake = phase(f, 556, 572) * (1 - phase(f, 572, 582));
      return (motion - 7 * brake) * (1 - phase(f, 800, 809));
    },
    preferredPelvis: (f) => 595 - 1.4 * Math.cos((f - 163) * Math.PI / 6.5),
    hands: (f, x, y) => armSwing(x, y, swing(f), 0.98),
    reachEnvelope: { lookFrames: 3, maxChangePerFrame: 1.6 }
  });
  function rest(f) {
    const rising = stand(f), resting = sleep(f);
    const standEnd = moving(170).pose, end = moving(811).pose;
    const u = f < 170 ? rising : 1 - resting;
    const awake = phase(f, at("stretch"), 128) * (1 - phase(f, 128, 160));
    const x = rootX(f), target = f <= 170 ? standEnd : end;
    const startY = solve(target).pelvis[1];
    const preferred = mix2(579, startY, u) - 14 * Math.sin(u * Math.PI);
    const lean = mix2(-83, target.lean, u);
    const arm = phase(f, 112, 125) * (1 - phase(f, 125, 149));
    const feet = [
      pair([x + 52, 601], target.feet[0], phase(u, 0, 0.54)),
      pair([x + 57, 603], target.feet[1], phase(u, 0.02, 0.68))
    ];
    const y = reachablePelvisY(x, preferred, lean, feet, defaultScale);
    const hands2 = [
      pair([x - 40 - 20 * arm, 574 - 30 * arm], target.hands[0], u),
      pair([x - 12 - 26 * arm, 577 - 37 * awake], target.hands[1], u)
    ];
    const contacts = f >= 156 && f < 170 ? [{ id: "rise-plant-0", endpoint: "leftFoot", target: feet[0] }, { id: "rise-plant-1", endpoint: "rightFoot", target: feet[1] }] : [];
    return { pose: poseAtPelvis(x, y, lean, feet, hands2, defaultScale, mix2(6, -target.lean * 0.3, u), [0, 0]), contacts };
  }
  var jacketEase = (f) => phase(f, at("dress"), at("jacket-on"));
  function jacketOrigin(f) {
    const u = jacketEase(f), p2 = solve(moving(f).pose).pelvis;
    return [mix2(421, p2[0] + 2, u) - 12 * Math.sin(Math.PI * u), mix2(500, p2[1] - 55, u) - 23 * Math.sin(Math.PI * u)];
  }
  var jacketGrip = (f, i) => {
    const [x, y] = jacketOrigin(f);
    return [x + (i === 0 ? -46 : -2), y + (i === 0 ? 29 : 29)];
  };
  var hands = [0, 1].map((i) => bindHand(
    clock,
    { approach: "reach", contact: "grip", release: "release", free: "hands-free" },
    { hand: i, id: "jacket-grip-" + i, anchor: (f) => jacketGrip(f, i) }
  ));
  var dialTap = (sample, f) => applyHandContact(sample, f, {
    id: "four-stroke",
    hand: 1,
    anchor: () => [195, 545],
    approachStart: 6,
    lockStart: at("touch-4"),
    releaseStart: 21,
    releaseEnd: 28
  });
  var controller = (f) => {
    const sample = f <= 170 || f >= 811 ? rest(f) : moving(f);
    return hands.reduce((pose, bind) => bind(pose, f), dialTap(sample, f));
  };
  var actions = [
    ["recline", "hook"],
    ["stretch", "stretch"],
    ["rise", "rise"],
    ["walk-to-jacket", "soles"],
    ["reach", "reach"],
    ["hold-garment", "grip"],
    ["dress", "dress"],
    ["release", "release"],
    ["head-out", "head-out"],
    ["portal-cross", "traverse"],
    ["turn", "turn"],
    ["come-back", "come-back"],
    ["enter", "enter-home"],
    ["settle", "rest"]
  ].map(([id, event]) => ({ id, event, controller }));
  var expressions2 = createExpressionTrack(clock, "NEUTRAL", [
    { event: "touch-4", expression: "FOCUS", transitionFrames: 6 },
    { event: "bed-lock", expression: "NEUTRAL", transitionFrames: 5 },
    { event: "alarm", expression: "SURPRISED", transitionFrames: 10 },
    { event: "stretch", expression: "HAPPY", transitionFrames: 12 },
    { event: "rise", expression: "EFFORT", transitionFrames: 8 },
    { event: "jacket-word", expression: "FOCUS", transitionFrames: 10 },
    { event: "dress", expression: "EFFORT", transitionFrames: 8 },
    { event: "jacket-on", expression: "SATISFIED", transitionFrames: 11 },
    { event: "portal-open", expression: "SURPRISED", transitionFrames: 9 },
    { event: "street", expression: "HAPPY", transitionFrames: 10 },
    { event: "turn", expression: "FOCUS", transitionFrames: 10 },
    { event: "home-lock", expression: "HAPPY", transitionFrames: 14 },
    { event: "enter-home", expression: "SATISFIED", transitionFrames: 9 }
  ], [{ event: "blink1" }, { event: "blink2" }, { event: "blink3" }]);
  function face(f) {
    const values = expressions2(f);
    const neutral = presets.NEUTRAL;
    const keys = Object.keys(neutral);
    const u = sleep(f);
    return Object.fromEntries(keys.map((key) => [key, mix2(values[key], neutral[key], u)]));
  }
  var facing = (f) => direction(f) > 0 ? "right" : "left";

  // ../series3-pilot-08/digit-outline.json
  var digit_outline_default = { "4": { minX: 34, advance: 726, width: 652, contours: [[[389, 0], [389, -137], [34, -138], [34, -302], [343, -740], [581, -740], [581, -297], [686, -297], [686, -137], [581, -137], [581, 0], [389, 0]], [[219, -297], [389, -297], [389, -540], [219, -297]]] } };

  // ../series3-pilot-08/objects.ts
  var { floor } = config;
  var digit = typeset("4", 42, 271, 282, 280, { atlas: readGlyphAtlas(digit_outline_default), cap: 740 });
  var four = digit[0].contours;
  var digitTop = splitContours(four, 1, 505, "below");
  var digitStem = splitContours(four, 1, 505, "above");
  var bed = { id: "bed", word: "4", parts: [
    mappedPart(digit, 0, "head-and-base", [[[89, 558], [100, 558], [100, 622], [296, 622], [296, 659], [285, 659], [285, 634], [100, 634], [100, 659], [89, 659]]], { source: digitTop, region: "above the horizontal split", lift: 26 }),
    mappedPart(digit, 0, "mattress", [[[95, 605], [115, 604], [288, 604], [301, 613], [296, 627], [94, 627]]], { source: digitStem, region: "lower stem", lift: 14 })
  ], supplements: [{ id: "pillow", purpose: "Bedside head support and opening support plane." }, { id: "alarm", purpose: "Readable 7:00 alarm face, feet and bells." }] };
  var jacketGlyphs = typeset("JACKET", 213, 332, 374, 100);
  var jacketShape = [
    [[-27, 8], [-12, 0], [0, 10], [13, 0], [31, 8], [29, 61], [20, 71], [-25, 71], [-30, 61]],
    [[-12, 0], [-27, 8], [-51, 22], [-48, 54], [-29, 51], [-28, 27], [0, 10]],
    [[13, 0], [31, 8], [51, 25], [48, 56], [30, 52], [28, 28], [0, 10]],
    tube([[-12, 0], [-2, 13], [12, 0]], 5),
    tube([[0, 14], [1, 66]], 3.5),
    tube([[10, 38], [22, 36], [23, 45], [11, 48]], 2.7)
  ];
  var jacket = { id: "jacket", word: "JACKET", parts: jacketShape.map((c, i) => mappedPart(
    jacketGlyphs,
    i,
    ["body", "left-sleeve", "right-sleeve", "collar", "zipper", "pocket"][i],
    [mapContours([c], ([x, y]) => [x + 421, y + 500])[0]],
    { lift: [18, 34, 24, 15, 28, 19][i] }
  )), supplements: [
    { id: "worn-sleeves", purpose: "Short coat strokes follow the canonical solved upper arms." },
    { id: "worn-front", purpose: "Open jacket panels conform to the canonical shirt at the attachment event." }
  ] };
  var homeGlyphs = typeset("HOME", 533, 348, 340, 109);
  var house = { id: "home", word: "HOME", parts: [
    mappedPart(homeGlyphs, 0, "walls", [box(218, 517, 231, 142), box(254, 515, 77, 144)], { lift: 27 }),
    mappedPart(homeGlyphs, 1, "window", [box(355, 556, 60, 47), box(362, 559, 46, 37)], { lift: 14 }),
    mappedPart(homeGlyphs, 2, "roof", [[[197, 529], [329, 411], [343, 411], [472, 530], [450, 536], [337, 433], [221, 536]]], { lift: 32 }),
    mappedPart(homeGlyphs, 3, "step", [[[251, 647], [330, 647], [340, 659], [239, 659]]], { lift: 10 })
  ], supplements: [{ id: "front-door", purpose: "An open passage cut into the H-derived wall, with a threshold line." }] };
  var build = (mapping, start, lock, laterIds = [], later = start, carry) => prepareAssembly(mapping, clock, {
    timing: Object.fromEntries(mapping.parts.map(({ id }) => [id, { start: laterIds.includes(id) ? later : start, lock }])),
    motion: Object.fromEntries(mapping.parts.map(({ id }, i) => [id, { carry, transform: (_f, u) => ({
      origin: mapping.parts[i].destination[0][0],
      rotation: (i % 2 ? 17 : -15) * Math.sin(Math.PI * u)
    }) }]))
  });
  var bedBuild = build(bed, "bed-fold", "bed-lock");
  var jacketBuild = build(jacket, "jacket-fold", "jacket-ready", ["left-sleeve", "right-sleeve", "collar"], "jacket-sleeves", (f) => {
    const [x, y] = jacketOrigin(f);
    return [x - 421, y - 500];
  });
  var homeBuild = build(house, "home-fold", "home-lock", ["window", "step"], "home-details");
  var loopEnds = [digitStem, [[[208, 500]]], digitTop, [[[208, 500]]]];
  var loop = house.parts.map((part, i) => prepareReverseMorph(clock, {
    source: part.destination,
    glyph: loopEnds[i],
    collapse: [208, 500],
    timing: { start: "return-four", lock: "loop" },
    lift: i === 2 ? 38 : 15
  }));
  var base = (id, position) => ({ id, position, orientation: 0, transformProgress: 0, anchors: {}, activated: false });
  var assembly = (p2) => ({
    parts: p2.parts,
    assemblyProgress: Math.min(...p2.parts.map((v) => v.progress)),
    phase: p2.ready ? "locked" : "forming"
  });
  function bedState(f) {
    const a = assembly(bedBuild.sample(f));
    return {
      ...base("bed", [89, 604]),
      ...a,
      activated: f >= at("bed-lock"),
      anchors: { deck: [210, 604] },
      parts: f >= at("return-four") ? [] : a.parts
    };
  }
  function jacketState(f) {
    const a = assembly(jacketBuild.sample(f)), worn3 = f >= at("jacket-on") && f < at("rest");
    return {
      ...base("jacket", jacketOrigin(f)),
      ...a,
      phase: worn3 ? "worn" : a.phase,
      activated: worn3,
      parts: f >= at("jacket-word") && f < at("jacket-on") ? a.parts : [],
      anchors: { grip0: jacketGrip(f, 0), grip1: jacketGrip(f, 1) }
    };
  }
  function homeState(f) {
    const a = assembly(homeBuild.sample(f));
    const resolving = f >= at("return-four");
    return {
      ...base("home", [293, floor]),
      ...a,
      phase: resolving ? "returning-to-four" : a.phase,
      activated: f >= at("enter-home"),
      anchors: { door: [293, floor] },
      transformProgress: phase(f, at("return-four"), at("loop")),
      parts: resolving ? loop.map((sample, i) => ({ id: house.parts[i].id, ...sample(f) })) : f >= at("home-word") ? a.parts : []
    };
  }
  function portalState(f) {
    const growth = phase(f, at("portal-growth"), at("portal-open"));
    const scaleY = 0.45, scaleX = 0.23, center3 = [693, 532];
    const contours = portalContours(
      { char: "O", x: 693 - 25 / scaleX, y: 499 - 38 / scaleY, w: 50 / scaleX, h: 76 / scaleY, color: "#6D28D9" },
      [693, 499],
      growth
    );
    const world2 = mapContours(contours, ([x, y]) => [center3[0] + (x - 693) * scaleX, center3[1] + (y - 499) * scaleY]);
    return {
      ...base("out-o", center3),
      phase: growth === 1 ? "open" : "forming",
      assemblyProgress: growth,
      transformProgress: growth,
      activated: f >= at("traverse"),
      anchors: { passage: [693, 604] },
      parts: f >= at("head-out") ? [{ id: "o-outer-and-counter", contours: world2, progress: growth }] : []
    };
  }
  var mappingManifest = [bed, jacket, house].map((m) => ({
    id: m.id,
    word: m.word,
    supplements: m.supplements,
    parts: m.parts.map((p2) => ({ id: p2.id, glyph: p2.glyph, source: p2.source, destination: p2.destination, materialArc: p2.lift }))
  }));
  var reverseManifest = house.parts.map((p2, i) => ({
    part: p2.id,
    destination: i === 0 ? "lower 4 stem" : i === 2 ? "upper 4 and counter" : "collapsed point",
    sourceContours: p2.destination,
    destinationContours: loopEnds[i]
  }));

  // ../series3-pilot-08/scene.ts
  var { paper: paper2, ink: ink2, violet: violet2, lavender, stone } = config.palette;
  var { floor: floor2 } = config;
  var p = (f, a, b) => phase(f, a, b);
  var camera = cameraTrack({
    x: [
      [0, 270],
      [26, 270],
      [61, 247],
      [110, 222],
      [156, 261],
      [205, 338],
      [242, 401],
      [268, 423],
      [312, 396],
      [343, 422],
      [395, 535],
      [455, 676],
      [481, 699],
      [533, 825],
      [570, 897],
      [586, 917],
      [627, 856],
      [690, 647],
      [738, 452],
      [773, 334],
      [804, 269],
      [839, 270]
    ],
    y: [
      [0, 482],
      [43, 490],
      [80, 494],
      [112, 494],
      [168, 478],
      [210, 490],
      [263, 481],
      [329, 494],
      [368, 499],
      [433, 490],
      [481, 494],
      [527, 490],
      [574, 485],
      [624, 490],
      [685, 490],
      [747, 489],
      [791, 487],
      [839, 482]
    ],
    scale: [
      [0, 1],
      [25, 1],
      [62, 1.045],
      [111, 1.09],
      [159, 1.07],
      [202, 1.015],
      [260, 1.07],
      [325, 1.08],
      [389, 1],
      [455, 1.06],
      [481, 1.07],
      [520, 0.96],
      [583, 0.94],
      [645, 0.96],
      [698, 1],
      [754, 1.005],
      [805, 1],
      [839, 1]
    ]
  });
  var composition = createComposer({
    frames: config.frames,
    clock,
    actions,
    objects: [bedState, jacketState, portalState, homeState],
    face,
    facing,
    camera
  });
  var line = (d, stroke = ink2, width = 2.6) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  var ellipse = (x, y, rx, ry, fill, opacity = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
  function bedDrawing(f, b) {
    const lock = p(f, 51, 63) * (1 - p(f, 779, 794));
    const pillow = lock > 0 ? `<g opacity="${lock}"><path d="M97 600q-6-17 9-17h39q13 1 13 21H98z" fill="${paper2}" stroke="${violet2}" stroke-width="2"/>
    ${line("M100 624H296", violet2, 2.6)}</g>` : "";
    const support = 1 - p(f, 35, 65) + p(f, 817, 839);
    const under = `<path d="M99 606H283" stroke="${violet2}" opacity="${0.38 * support}" stroke-width="1.7"/>`;
    const body = b.parts.map((part) => draw(
      part.contours,
      part.id === "mattress" && f >= 63 ? lavender : violet2,
      part.id === "mattress" && f >= 63 ? violet2 : "none",
      2
    )).join("");
    if (f >= at("return-four") && lock > 0) {
      return `<g opacity="${lock}">${draw([box(89, 622, 207, 12)], violet2)}
      ${draw([box(94, 604, 202, 22)], lavender, violet2, 2)}${pillow}</g>`;
    }
    return under + body + pillow;
  }
  function alarm(f) {
    const opacity = p(f, 58, 75) * (1 - p(f, 184, 204));
    if (!opacity) return "";
    const ring = p(f, 81, 83) * (1 - p(f, 104, 115));
    const wiggle = ring * 9 * Math.sin((f - 81) * 1.22);
    return `<g opacity="${opacity}" transform="translate(292 535) rotate(${wiggle})">
  ${ellipse(0, 39, 44, 3, ink2, 0.16)}
  ${line("M-23 25l-9 12m55-12 9 12", ink2, 3)}
  <circle r="35" fill="${paper2}" stroke="${ink2}" stroke-width="3.6"/>
  ${line("M-30 -34q9-12 15-7m30 0q6-5 15 7M0 -27v5m27 22h-5M0 27v-5m-27-22h5", violet2, 2.2)}
  ${line("M-10 13L0 0V-22", ink2, 3.2)}
  <circle r="2.7" fill="${violet2}"/>
  <g opacity="${ring}">${line("M-47-30l-8-6m10 16-11-2m102-8 8-6m-10 16 11-2", violet2, 2.7)}</g>
  </g>${small("7:00", 263, 597, 21, violet2)}`;
  }
  function jacketDrawing(f, b) {
    return b.parts.map((part, i) => draw(
      part.contours,
      i === 0 ? lavender : i === 4 || i === 5 ? ink2 : violet2,
      i === 0 ? violet2 : "none",
      1.7
    )).join("");
  }
  function worn(f, pose) {
    const attach = p(f, at("jacket-on") - 6, at("jacket-on") + 6) * (1 - p(f, 800, 818));
    if (attach === 0) return "";
    const rig = solve(pose), [x, y] = rig.pelvis;
    return `<g opacity="${attach}">
    ${rig.arms.map(({ origin, joint }, i) => line(`M${origin.join(" ")}L${(origin[0] + joint[0]) * 0.45 + joint[0] * 0.1} ${(origin[1] + joint[1]) * 0.45 + joint[1] * 0.1}`, i ? violet2 : "#51269A", 13)).join("")}
    <g transform="translate(${x} ${y}) rotate(${pose.lean})">
      <path d="M-18 -64l14 10-5 18v36h-11q-5-2-6-8l-4-37q0-13 12-19z
       M19-64L6-55l5 24-1 31h8q5-2 6-8l5-37q1-13-10-19z" fill="${violet2}" stroke="${ink2}" stroke-width="1.3"/>
      ${line("M14-25l7-1m-40 3l7 1", lavender, 1.8)}
    </g></g>`;
  }
  function houseDrawing(f, b) {
    const assembled = p(f, 688, 709) * (1 - p(f, 785, 802));
    return b.parts.map((part) => {
      const fill = part.id === "walls" && f >= 709 && f < 785 ? lavender : violet2;
      return draw(part.contours, fill, fill === lavender ? violet2 : "none", 2.6);
    }).join("") + (assembled > 0 ? `<g opacity="${assembled}">${line("M385 558v39m-22-18h44M259 657h70", violet2, 2)}</g>` : "");
  }
  function outside(f) {
    const k = p(f, 460, 511) * (1 - p(f, 687, 730));
    if (!k) return "";
    const sun = 1001 - 167 * p(f, 535, 651), y = 423 + 56 * p(f, 535, 644);
    return `<g opacity="${k}">
   <circle cx="${sun}" cy="${y}" r="31" fill="${lavender}" stroke="${violet2}" stroke-width="2"/>
   ${line("M770 603l51-46 38 24 37-35 65 44 43-27 43 28 84-43", stone, 2.4)}
   ${line("M830 646v-59h39v59m59 3v-81h48v81m65-4v-51h36v51", stone, 2.3)}
   ${line("M752 673h389m-412 13 329 3", stone, 1.8)}
   </g>`;
  }
  function renderFrame(f) {
    const { character, camera: c, objects: [bed2, jacket2, portal, home] } = composition.sample(f);
    const actorShadow = ellipse(rootX(f), floor2 + 1, 37, 3.4, ink2, (0.15 + 0.09 * p(f, 474, 510)) * (0.35 + 0.65 * p(f, 128, 170) * (1 - sleep(f))));
    const ring = portal.parts[0]?.contours ?? [];
    const clip2 = ring.length ? `<clipPath id="counter"><path d="${path([ring[1]])}"/></clipPath>` : "";
    const outsideFill = ring.length ? `<g clip-path="url(#counter)">${draw([ring[1]], lavender)}
      ${line("M598 625l231-119m-160 134 177-88", violet2, 1.5)}</g>` : "";
    const ringOpacity = (1 - p(f, 513, 548)) * p(f, 390, 407) + p(f, 647, 666) * (1 - p(f, 679, 707)) * 0.3;
    const body = renderCharacterSvg(character.pose, character.expression) + worn(f, character.pose);
    const actor = character.facing === "left" ? `<g transform="translate(${2 * rootX(f)} 0) scale(-1 1)">${body}</g>` : body;
    const pass = p(f, 448, 462) * (1 - p(f, 489, 510));
    const portalInk = ring.length ? draw(ring, violet2) : "";
    const houseForeground = f >= 709 && f < 785 ? draw([box(219, 518, 33, 139)], lavender, violet2, 2.2) : "";
    const enter = p(f, 775, 787) * (1 - p(f, 787, 798));
    const floorOpacity = 0.5 - 0.16 * p(f, 765, 815) * (1 - p(f, 816, 839));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 540 960" role="img">
    <defs>${clip2}<clipPath id="production-safe"><rect x="0" y="70" width="540" height="720"/></clipPath></defs>
    <rect width="540" height="960" fill="${paper2}"/>
    <g clip-path="url(#production-safe)">
    <g transform="translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})">
    <path d="M-200 ${floor2}h1600" stroke="${ink2}" opacity="${floorOpacity}" stroke-width="1.6"/>
    ${outside(f)}
    ${bedDrawing(f, bed2)}${alarm(f)}
    ${jacketDrawing(f, jacket2)}
    <g opacity="${ringOpacity}">${outsideFill}${portalInk}</g>
    ${houseDrawing(f, home)}
    ${actorShadow}
    ${actor}
    <g opacity="${ringOpacity * pass}">${portalInk}</g>
    <g opacity="${enter}">${houseForeground}</g>
    </g>
    ${typeField(f)}
    </g></svg>`;
  }

  // ../test-08-md-ab/cloth.ts
  var START = 211;
  var END = 390;
  var FPS = 30;
  var FRAMES = END - START;
  var timing = {
    folds: [235, 239, 247, 242, 247, 250],
    arrivals: [264, 266, 272, 262, 266, 269],
    windUp: 264,
    reach: 273,
    grip: 290,
    lift: 293,
    pullAudible: 297,
    fit: 326,
    release: 331,
    free: 346,
    settled: 352
  };
  var clamp2 = (t) => Math.max(0, Math.min(1, t));
  var ramp = (f, a, b) => clamp2((f - a) / (b - a));
  var smooth3 = (t) => t * t * (3 - 2 * t);
  var soft2 = (f, a, b) => smooth3(ramp(f, a, b));
  var envelope = (f, a, b, c, d) => soft2(f, a, b) * (1 - soft2(f, c, d));
  var mix3 = (x, y, u) => x + (y - x) * u;
  var point2 = (a, b, u) => [mix3(a[0], b[0], u), mix3(a[1], b[1], u)];
  var local = jacket.parts.map((p2) => mapContours(p2.destination, ([x, y]) => [x - 421, y - 500]));
  var fold = jacket.parts.map((p2) => morph(p2.source, p2.destination, p2.destination[0][0]));
  var gripLocal = [[-46, 29], [-2, 34]];
  function sampleBody(f) {
    const source = composition.sample(f).character;
    if (f <= timing.windUp || f >= timing.settled) return source;
    const { pose } = source;
    const gettingReady = envelope(f, timing.windUp, 278, 288, 305);
    const bearing = envelope(f, 289, 300, 315, 336);
    const release = envelope(f, 328, 336, 343, timing.settled);
    const x = pose.root[0] + 5.1 * gettingReady - 4 * bearing + 1.8 * release;
    const lean = pose.lean + 8.8 * gettingReady - 5.7 * bearing + 3.8 * release;
    const preferred = solve(pose).pelvis[1] + 3.6 * gettingReady + 2.3 * bearing - 0.8 * release;
    const y = reachablePelvisY(x, preferred, lean, pose.feet, defaultScale);
    const head2 = (pose.head ?? 0) + 10 * gettingReady - 9.5 * bearing + 3.4 * release;
    const free = armSwing(x, y, 0);
    const away = 1.1 * gettingReady, low = 4 * gettingReady;
    free[0] = [free[0][0] - away, free[0][1] + low];
    free[1] = [free[1][0] + 1.5 * away, free[1][1] + 1.2 * low];
    const restore = envelope(f, 264, 273, 345, timing.settled);
    const hands2 = [0, 1].map((i) => point2(pose.hands[i], free[i], restore));
    return {
      pose: poseAtPelvis(x, y, lean, pose.feet, hands2, defaultScale, head2, pose.footTilt),
      contacts: source.contacts.filter((c) => !c.id.startsWith("jacket-grip"))
    };
  }
  var bodies = /* @__PURE__ */ new Map();
  function bodyPose(f) {
    const cached = bodies.get(f);
    if (cached) return cached;
    const sample = sampleBody(f);
    bodies.set(f, sample);
    return sample;
  }
  function clothOrigin(f) {
    if (f <= timing.lift) return [421, 500];
    const q = ramp(f, timing.lift, timing.fit);
    const u = smooth3(Math.pow(q, 0.93));
    const { pose } = bodyPose(f);
    const { pelvis } = solve(pose);
    const seam = localPoint({ origin: pelvis, rotation: pose.lean }, [1, -56]);
    const pull = Math.sin(Math.PI * u);
    return [mix3(421, seam[0], u) + 3.5 * pull * (1 - 2 * u), mix3(500, seam[1], u) - 25 * pull];
  }
  function carriedPoint([x, y], f) {
    const origin = clothOrigin(f);
    const { pose } = bodyPose(f);
    const u = soft2(f, timing.lift, timing.fit);
    const angle = (pose.lean * u - 15 * Math.sin(Math.PI * u)) * Math.PI / 180;
    const trailing = 7.4 * envelope(f, 298, 312, 321, 343) * (Math.max(0, y) / 71) ** 2;
    const dx = x + trailing * 0.89, dy = y + trailing;
    return [origin[0] + dx * Math.cos(angle) - dy * Math.sin(angle), origin[1] + dx * Math.sin(angle) + dy * Math.cos(angle)];
  }
  function grip(f, i) {
    const { pose } = bodyPose(f);
    const mounted = localPoint({ origin: solve(pose).pelvis, rotation: pose.lean }, i === 0 ? [-31, -37] : [10, -24]);
    return point2(carriedPoint(gripLocal[i], f), mounted, soft2(f, 308, timing.fit));
  }
  function assembling(f, i) {
    const first = timing.folds[i], last = timing.arrivals[i];
    if (f <= first) return { contours: jacket.parts[i].source, progress: 0 };
    const t = ramp(f, first, last);
    const u = i === 1 || i === 2 ? smooth3(t) ** 0.87 : smooth3(t);
    const b = Math.sin(Math.PI * u);
    const dx = [-12, -27, 28, 0, 9, 15][i];
    const lift = [17, 33, 27, 19, 15, 22][i];
    const contours = mapContours(fold[i](u), ([x, y]) => {
      const slack = clamp2((y - mix3(320, 506, u)) / Math.max(44, mix3(125, 71, u)));
      return [
        x + b * (dx * 0.48 + dx * slack * slack * 0.66),
        y - b * (lift * (0.65 + 0.35 * (1 - slack))) + Math.sin(2 * Math.PI * t) * b * slack * 8
      ];
    });
    return { contours, progress: u };
  }
  function fabricState(f) {
    const baseline2 = jacketState(f);
    if (f <= 235 || f >= timing.settled) return baseline2;
    const parts = jacket.parts.map(({ id }, i) => {
      const shape = f < timing.lift ? assembling(f, i) : { contours: mapContours(local[i], (p2) => carriedPoint(p2, f)), progress: 1 };
      return { id, ...shape, locked: f >= timing.arrivals[i] };
    });
    return {
      ...baseline2,
      position: clothOrigin(f),
      parts,
      assemblyProgress: Math.min(...parts.map((p2) => p2.progress)),
      anchors: { grip0: grip(f, 0), grip1: grip(f, 1) }
    };
  }

  // ../test-08-md-ab/motion.ts
  var clock2 = createMotionClock(FPS, clock.ordered.map((event) => {
    if (event.id === "dress") return { ...event, sfx: void 0 };
    if (event.id === "jacket-ready" && event.sfx) return { ...event, sfx: [event.sfx[0], event.sfx[1], 0.065, event.sfx[3]] };
    if (event.id === "jacket-on" && event.sfx) return { ...event, sfx: [event.sfx[0], event.sfx[1], 0.096, event.sfx[3]] };
    return event;
  }).concat({ id: "cloth-pickup", frame: timing.pullAudible, kind: "cloth", after: ["dress"], sfx: clock.event("dress").sfx }));
  var arms = [0, 1].map((i) => bindHand(
    clock2,
    { approach: "reach", contact: "grip", release: "release", free: "hands-free" },
    { id: "jacket-grip-" + i, hand: i, anchor: (f) => grip(f, i) }
  ));
  var controller2 = (f) => {
    const body = bodyPose(f);
    if (f < timing.reach || f >= timing.free) return body;
    const a = arms.reduce((sample, bind) => bind(sample, f), body);
    const { pose } = a;
    const anticipation = envelope(f, timing.reach, 280, 281, timing.grip);
    const release = envelope(f, 331, 337, 340, timing.free);
    const hands2 = [0, 1].map((i) => {
      const [x, y] = pose.hands[i];
      return [x + (i === 0 ? -3 : 2) * anticipation + (i === 0 ? -7 : 6) * release, y + (i === 0 ? 5 : 3) * anticipation - 6 * release];
    });
    return { ...a, pose: { ...pose, hands: hands2 } };
  };
  var performance = createExpressionTrack(clock2, "FOCUS", [
    { event: "jacket-ready", expression: "FOCUS", transitionFrames: 0 },
    { event: "dress", expression: "EFFORT", transitionFrames: 10 },
    { event: "jacket-on", expression: "SATISFIED", transitionFrames: 9 }
  ], [{ event: "blink1", halfWidth: 2 }]);
  var composition2 = createComposer({
    frames: composition.frames,
    clock: clock2,
    actions: actions.map((a) => ({ ...a, controller: controller2 })),
    objects: [bedState, fabricState, portalState, homeState],
    facing,
    face: (f) => {
      const source = face(f);
      const weight = envelope(f, 249, 269, 339, 352);
      const expression = performance(f);
      return Object.fromEntries(Object.keys(source).map((k) => [k, mix3(source[k], expression[k], weight)]));
    },
    camera: (f, { root: root2 }) => {
      const c = composition.sample(f).camera;
      const u = envelope(f, 264, 310, 324, 357);
      const target = point2(c.center, [root2[0] + 31, 489], 0.3 * u);
      return { ...c, center: target, scale: c.scale * (1 + 0.037 * u) };
    }
  });

  // ../test-08-md-ab/render.ts
  var { ink: ink3, violet: violet3, lavender: lavender2 } = config.palette;
  var coatDestination = [
    [
      [[-18, -64], [-4, -54], [-9, -36], [-9, 0], [-20, 0], [-26, -8], [-30, -45], [-27, -56]],
      [[19, -64], [6, -55], [11, -31], [10, 0], [18, 0], [24, -8], [29, -45], [27, -56]]
    ],
    [tube([[-24, -48], [-31, -42], [-32, -34]], 11)],
    [tube([[22, -48], [29, -42], [31, -34]], 11)],
    [tube([[-17, -63], [-7, -53], [0, -51], [8, -54], [18, -63]], 1.8)],
    [tube([[6, -49], [10, -31], [9, -3]], 1.35)],
    [tube([[14, -25], [21, -26]], 1.9), tube([[-22, -23], [-15, -24]], 1.9)]
  ];
  var toFit = jacket.parts.map(({ destination }, i) => morph(mapContours(destination, ([x, y]) => [x - 421, y - 500]), coatDestination[i]));
  function paint(parts, fitting = 0) {
    return parts.map((part, i) => {
      const fill = i === 0 ? fitting === 0 ? lavender2 : blendColor(lavender2, violet3, fitting) : i === 4 ? ink3 : i === 5 ? blendColor(ink3, lavender2, fitting) : violet3;
      return draw(part.contours, fill, i === 0 ? violet3 : "none", 1.7);
    }).join("");
  }
  function blendColor(from, to, u) {
    return "#" + [1, 3, 5].map((i) => Math.round(parseInt(from.slice(i, i + 2), 16) * (1 - u) + parseInt(to.slice(i, i + 2), 16) * u).toString(16).padStart(2, "0")).join("");
  }
  function clothInFront(f, pose) {
    const { pelvis, head: head2 } = solve(pose);
    const focus = headAttachment(pose);
    const fit = soft2(f, 308, timing.fit);
    const seam = soft2(f, 346, timing.settled);
    const tail = envelope(f, 316, 327, 328, 347);
    const surface = { origin: pelvis, rotation: pose.lean };
    const parts = jacket.parts.map(({ id }, i) => {
      const shape = toFit[i](fit);
      const contours = mapContours(shape, (c) => {
        const live = carriedPoint(c, f);
        return point2(live, localPoint(surface, [c[0] + tail * Math.max(0, 1 + c[1] / 64) ** 2 * 5, c[1]]), fit);
      });
      return { id, contours };
    });
    return `<defs><mask id="cloth-behind-head"><rect x="-500" y="-500" width="2000" height="1600" fill="white"/>
    <circle cx="${head2[0]}" cy="${head2[1]}" r="${(geometry.radius + geometry.stroke * 0.5) * focus.scale}" fill="black"/></mask></defs>
    <g opacity="${1 - seam}" mask="url(#cloth-behind-head)">${paint(parts, fit)}</g>`;
  }
  function cameraTransform(c) {
    return `translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})`;
  }
  function renderFrame2(f) {
    const svg = renderFrame(f);
    if (f <= 235 || f >= 357) return svg;
    const a = composition.sample(f), b = composition2.sample(f);
    const oldRig = renderCharacterSvg(a.character.pose, a.character.expression);
    if (!svg.includes(oldRig)) throw new Error("TEST 08 actor slot changed");
    const priorJacket = paint(a.objects[1].parts);
    if (priorJacket && !svg.includes(priorJacket)) throw new Error("TEST 08 jacket slot changed");
    if (!svg.includes(cameraTransform(a.camera))) throw new Error("TEST 08 camera slot changed");
    let result = svg.replace(cameraTransform(a.camera), cameraTransform(b.camera));
    if (priorJacket) result = result.replace(priorJacket, f < timing.lift ? paint(b.objects[1].parts) : "");
    let rig = renderCharacterSvg(b.character.pose, b.character.expression);
    if (f >= timing.lift && f < timing.settled) {
      rig += clothInFront(f, b.character.pose);
      const after = result.indexOf(oldRig) + oldRig.length;
      const match = result.slice(after).match(/^<g opacity="[^"]+">[\s\S]*?<\/g><\/g>/);
      if (match) {
        const opacity = soft2(f, 346, timing.settled);
        result = result.slice(0, after) + (opacity > 0 ? match[0].replace(/opacity="[^"]+"/, `opacity="${opacity}"`) : "") + result.slice(after + match[0].length);
      }
    }
    return result.replace(oldRig, rig);
  }

  // gateway.ts
  var outGlyphs = typeset("OUT", 63, 209, 404, 127);
  var aperture = mapContours(portalState(465).parts[0].contours, ([x, y]) => [693 + (x - 693) * 1.23, 532 + (y - 532) * 1.04 + 9]);
  var gutter = [
    [[[726, 679], [766, 673], [910, 673], [975, 678], [968, 682], [732, 684]]],
    [[[820, 693], [1060, 693], [1068, 697], [830, 700]]]
  ];
  var destinations = [aperture, ...gutter];
  function gateway(f, camera3) {
    if (f < 398 || f > 775) return { opacity: 0, ring: [], street: [] };
    const growth = phase(f, at("portal-growth"), at("portal-open"));
    const travel = phase(f, 432, at("street"));
    const release = 1 - phase(f, 731, 775);
    const parts = outGlyphs.map((g, i) => {
      const u = i ? travel : growth;
      if (u === 1) return destinations[i];
      const shiftX = camera3.center[0] - 270 / camera3.scale;
      const shiftY = camera3.center[1] - 480 / camera3.scale;
      const source = mapContours(g.contours, ([x, y]) => [shiftX + x / camera3.scale, shiftY + y / camera3.scale]);
      if (u === 0) return source;
      return morph(source, destinations[i], i ? [806 + 57 * i, 682] : [693, 535])(u);
    });
    return { opacity: phase(f, 398, 416) * release, ring: parts[0], street: parts.slice(1) };
  }

  // motion.ts
  var { phase: phase2 } = v1_exports;
  var env = (f, a, b, c, d) => phase2(f, a, b) * (1 - phase2(f, c, d));
  var mix4 = (a, b, t) => a + (b - a) * t;
  var isB = (f) => f >= START && f < END;
  var baseline = Array.from({ length: 840 }, (_, f) => composition.sample(f));
  var sourceB = Array.from({ length: END - START }, (_, i) => composition2.sample(i + START));
  var get = (f) => isB(f) ? sourceB[f - START] : baseline[Math.max(0, Math.min(839, f))];
  var clock3 = createMotionClock(30, clock2.ordered.map((e2) => {
    if (!e2.sfx) return e2;
    const [asset, length, gain, pan] = e2.sfx;
    if (e2.id === "up-pull") return { ...e2, sfx: [asset, length, gain * 0.9, pan] };
    if (e2.id === "portal-open") return { ...e2, sfx: [asset, length, gain * 0.75, pan] };
    if (e2.id === "home-lock") return { ...e2, sfx: [asset, length, gain * 0.84, pan] };
    return e2;
  }));
  var at2 = clock3.frame;
  var controller3 = (f) => {
    const { pose, contacts, facing: facing2 } = get(f).character;
    if (isB(f) || f < 29) return { pose, contacts };
    const rising = env(f, 137, 154, 158, 176), thrust = env(f, 156, 164, 172, 192);
    const alert = env(f, 81, 86, 91, 109);
    const breathe = env(f, 32, 40, 69, 81) * Math.sin((f - 1) * Math.PI / 23);
    const stride = Math.max(env(f, 392, 417, 553, 572), env(f, 596, 613, 776, 793), env(f, 173, 186, 191, 210));
    const plant = env(f, 561, 574, 577, 589), rebound = env(f, 587, 600, 611, 626);
    const look = env(f, 562, 575, 579, 581) - env(f, 581, 583, 585, 598);
    const arm = env(f, 389, 413, 558, 575) + env(f, 591, 612, 760, 785);
    if (!rising && !thrust && !alert && !breathe && !stride && !plant && !rebound && !look) return { pose, contacts };
    const x = pose.root[0] + 4.2 * rising + 2.6 * thrust - 3.5 * plant + 2.9 * rebound;
    const lean = pose.lean + 8 * rising - 5 * thrust - 5.5 * plant + 4.3 * rebound;
    const old = solve(pose);
    const preferred = old.pelvis[1] + 3.3 * rising - 4.5 * thrust + 0.5 * breathe - 5.8 * stride + 3.8 * plant;
    const mirroredOffset = facing2 === "left" ? 2 * (x - pose.root[0]) : 0;
    const feet = pose.feet.map(([fx, fy]) => [fx + mirroredOffset, fy]);
    const y = reachablePelvisY(x, preferred, lean, feet, defaultScale);
    const head2 = (pose.head ?? 0) - 7 * alert + 3.4 * breathe + 7 * rising - 4 * thrust + 13 * look;
    const hands2 = pose.hands.map(([hx, hy], i) => [
      hx + (x - pose.root[0]) + 0.16 * arm * (hx - pose.root[0]),
      hy + (y - old.pelvis[1]) + (i ? 2 : 4) * rising
    ]);
    const worldLocks = mirroredOffset ? contacts.map((c) => c.endpoint.endsWith("Foot") ? { ...c, target: [c.target[0] + mirroredOffset, c.target[1]] } : c) : contacts;
    return { pose: poseAtPelvis(x, y, lean, feet, hands2, defaultScale, head2, pose.footTilt), contacts: worldLocks };
  };
  var face2 = (f) => {
    const { expression } = get(f).character;
    if (isB(f)) return expression;
    const sleepy = 1 - phase2(f, 80, 88) + phase2(f, 814, 835);
    const blend = env(f, 162, 178, 189, 211) * 0.56 + env(f, 569, 583, 604, 632) * 0.28;
    return Object.fromEntries(Object.keys(expression).map((k) => {
      const value = mix4(expression[k], presets.HAPPY[k], blend);
      return [k, k === "eyeHeight" ? mix4(value, 0.9, sleepy) : value];
    }));
  };
  var camera2 = (f) => {
    const value = get(f).camera;
    if (isB(f)) return value;
    const hook = env(f, 2, 23, 35, 62), awake = env(f, 64, 89, 157, 206);
    const through = env(f, 390, 451, 475, 536), outside3 = env(f, 482, 509, 545, 569);
    const pivot = env(f, 547, 572, 583, 619), home = env(f, 591, 657, 721, 750);
    return {
      center: [
        value.center[0] - 21 * hook - 9 * awake + 21 * through - 26 * pivot + 17 * home,
        value.center[1] - 17 * hook + 27 * awake + 11 * through - 10 * outside3 + 13 * home
      ],
      scale: value.scale * (1 + 0.071 * hook + 0.115 * awake + 0.084 * through - 0.047 * outside3 + 0.035 * home)
    };
  };
  var composition3 = createComposer({
    frames: 840,
    clock: clock3,
    actions: actions.map((a) => ({ ...a, controller: controller3 })),
    facing: (f) => get(f).character.facing,
    face: face2,
    camera: camera2,
    objects: [bedState, (f) => isB(f) ? get(f).objects[1] : jacketState(f), (f) => {
      const object = portalState(f);
      const { ring, street } = gateway(f, camera2(f));
      return { ...object, parts: ring.length ? [{ id: "o-outer-and-counter", contours: ring }, ...street.map((contours, i) => ({ id: "out-street-" + i, contours }))] : [] };
    }, homeState]
  });

  // typography.ts
  var { ink: ink4, violet: violet4 } = config.palette;
  var plate2 = (t, x, y, w, h, color = ink4) => typeset(t, x, y, w, h).map((g) => draw(g.contours, color)).join("");
  var group = (alpha2, content) => alpha2 > 0 ? `<g opacity="${alpha2}">${content}</g>` : "";
  var lerp = (a, b, u) => a + (b - a) * u;
  var head = plate2("HEAD", 63, 108, 233, 69);
  var outLine = plate2("HEAD", 62, 119, 215, 65) + plate2("OUT", 301, 119, 177, 65, violet4);
  var opening = plate2("EVERYDAY", 282, 333, 210, 35) + plate2("PHRASAL", 293, 381, 198, 35) + plate2("VERBS.", 308, 429, 170, 40) + `<path d="M289 482h177" stroke="${ink4}" stroke-width="2"/>`;
  function rail(x, y, example, meaning, blend = 0) {
    return `<path d="M${x} ${y - 26}h37" stroke="${violet4}" stroke-width="2.5"/>
    ${small(example, x, y, lerp(25, 27, blend))}${small(meaning, x, y + lerp(31, 30, blend), lerp(19, 20, blend), violet4)}`;
  }
  function shapes(g, fill, warp) {
    return g.map(({ contours }, i) => draw(mapContours(contours, (p2) => warp(p2, i)), fill)).join("");
  }
  function typeField2(f) {
    if (f >= 750 && f < 820) {
      const opacity = env(f, 750, 766, 801, 820);
      const recap = plate2("WAKE UP", 63, 114, 185, 27) + plate2("PUT ON", 291, 114, 156, 27) + plate2("HEAD OUT", 63, 161, 195, 27) + plate2("COME BACK", 291, 161, 189, 27);
      const practice = `<path d="M62 211h412" stroke="${violet4}" stroke-width="2"/>
      ${plate2("YOUR TURN.", 62, 234, 313, 38, violet4)}${small("I wake up at", 63, 321, 31)}
      <path d="M270 323h111m17 0h3" stroke="${ink4}" stroke-width="3"/>`;
      return group(1 - phase2(f, 750, 761), f < 759 ? typeField(Math.min(f, 747)) : "") + group(opacity, recap + practice) + group(phase2(f, 817, 839), opening);
    }
    if (f >= 820 && f < 827) return group(phase2(f, 817, 839), opening);
    if (f < 64 || f >= 740 || f >= 207 && f <= 397) return typeField(f);
    if (f < 207) {
      const exit2 = phase2(f, 178, 206);
      const opacity = env(f, 64, 89, 201, 224);
      const rise = env(f, at2("up-pull"), 172, 180, 198);
      const wake = plate2("WAKE", lerp(63, 75, exit2), lerp(151, 132, exit2), lerp(379, 311, exit2), lerp(94, 67, exit2));
      const wakeUp = typeset("UP", lerp(236, 213, exit2), lerp(312, 336, exit2), lerp(245, 248, exit2), lerp(121, 83, exit2));
      const stretch = shapes(wakeUp, violet4, ([x, y], i) => {
        const weight = Math.max(0, (479 - y) / 139);
        return [x + (i === 0 ? -12 : 9) * rise * weight, y - 61 * rise * weight];
      });
      return group(opacity, wake + stretch) + group(
        opacity * phase2(f, 96, 112),
        rail(lerp(69, 74, exit2), lerp(720, 736, exit2), "I wake up at seven.", "Th\u1EE9c d\u1EADy", exit2)
      );
    }
    if (f <= 588) {
      const held = group(env(f, 397, 415, 441, 456), head);
      const label = group(env(f, 451, 467, 563, 588), outLine);
      const note = group(env(f, 458, 474, 566, 588), rail(65, 249, "I head out for work.", "\u0110i ra ngo\xE0i"));
      return held + label + note;
    }
    const active = phase2(f, 589, 622), reversal = env(f, 591, 611, 614, 638), exit = phase2(f, 707, 739);
    const returnSweep = -41 * phase2(f, 727, 759) * exit;
    const come = plate2("COME", lerp(169, 93, exit) + returnSweep, lerp(119, 116, exit), lerp(315, 302, exit), lerp(75, 67, exit));
    const back = typeset("BACK", lerp(65, 55, exit) + returnSweep, lerp(205, 197, exit), lerp(374, 324, exit), lerp(97, 72, exit));
    const returnWord = shapes(back, violet4, ([x, y]) => [x + 31 * reversal * (1 - (y - 228) / 108), y]);
    return group(active, come + returnWord) + group(phase2(f, 623, 639), rail(lerp(75, 77, exit), lerp(728, 736, exit), "I come back home.", "Quay tr\u1EDF l\u1EA1i", exit));
  }

  // scene.ts
  var { paper: paper3, ink: ink5, violet: violet5, lavender: lavender3, stone: stone2 } = config.palette;
  var { floor: floor3 } = config;
  var line2 = (d, stroke = ink5, width = 2.6) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  var ellipse2 = (x, y, rx, ry, fill, opacity = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`;
  function bedDrawing2(f, b) {
    const lock = phase2(f, 51, 63) * (1 - phase2(f, 779, 794));
    const pillow = lock > 0 ? `<g opacity="${lock}"><path d="M97 600q-6-17 9-17h39q13 1 13 21H98z" fill="${paper3}" stroke="${violet5}" stroke-width="2"/>
    ${line2("M100 624H296", violet5, 2.6)}</g>` : "";
    const support = 1 - phase2(f, 35, 65) + phase2(f, 817, 839);
    const under = `<path d="M99 606H283" stroke="${violet5}" opacity="${0.38 * support}" stroke-width="1.7"/>`;
    const body = b.parts.map((part) => draw(
      part.contours,
      part.id === "mattress" && f >= 63 ? lavender3 : violet5,
      part.id === "mattress" && f >= 63 ? violet5 : "none",
      2
    )).join("");
    if (f >= at2("return-four") && lock > 0) {
      return `<g opacity="${lock}">${draw([box(89, 622, 207, 12)], violet5)}
      ${draw([box(94, 604, 202, 22)], lavender3, violet5, 2)}${pillow}</g>`;
    }
    const compress = env(f, 141, 153, 157, 173);
    const lining = env(f, 68, 79, 173, 201);
    const hem = lining > 0 ? `<path d="M158 607 Q218 ${606 + compress * 6} 281 605" stroke="${violet5}" stroke-width="2" opacity="${0.75 * lining}" fill="none"/>` : "";
    return under + body + pillow + hem;
  }
  function alarm2(f) {
    const opacity = phase2(f, 58, 75) * (1 - phase2(f, 184, 204));
    if (!opacity) return "";
    const ring = phase2(f, 81, 83) * (1 - phase2(f, 104, 115));
    const wiggle = ring * 8 * Math.sin((f - 81) * 1.22);
    return `<g opacity="${opacity}" transform="translate(292 535) rotate(${wiggle})">
  ${ellipse2(0, 39, 44, 3, ink5, 0.16)}
  ${line2("M-23 25l-9 12m55-12 9 12", ink5, 3)}
  <circle r="35" fill="${paper3}" stroke="${ink5}" stroke-width="3.6"/>
  ${line2("M-30 -34q9-12 15-7m30 0q6-5 15 7M0 -27v5m27 22h-5M0 27v-5m-27-22h5", violet5, 2.2)}
  ${line2("M-10 13L0 0V-22", ink5, 3.2)}
  <circle r="2.7" fill="${violet5}"/>
  <g opacity="${ring}">${line2("M-47-30l-8-6m10 16-11-2m102-8 8-6m-10 16 11-2", violet5, 2.7)}</g>
  </g>${small("7:00", 263, 597, 21, violet5)}`;
  }
  function jacketDrawing2(f, b) {
    return b.parts.map((part, i) => draw(
      part.contours,
      i === 0 ? lavender3 : i === 4 || i === 5 ? ink5 : violet5,
      i === 0 ? violet5 : "none",
      1.7
    )).join("");
  }
  function worn2(f, pose) {
    const attach = phase2(f, at2("jacket-on") - 6, at2("jacket-on") + 6) * (1 - phase2(f, 800, 818));
    if (attach === 0) return "";
    const rig = solve(pose), [x, y] = rig.pelvis;
    return `<g opacity="${attach}">
    ${rig.arms.map(({ origin, joint }, i) => line2(`M${origin.join(" ")}L${(origin[0] + joint[0]) * 0.45 + joint[0] * 0.1} ${(origin[1] + joint[1]) * 0.45 + joint[1] * 0.1}`, i ? violet5 : "#51269A", 13)).join("")}
    <g transform="translate(${x} ${y}) rotate(${pose.lean})">
      <path d="M-18 -64l14 10-5 18v36h-11q-5-2-6-8l-4-37q0-13 12-19z
       M19-64L6-55l5 24-1 31h8q5-2 6-8l5-37q1-13-10-19z" fill="${violet5}" stroke="${ink5}" stroke-width="1.3"/>
      ${line2("M14-25l7-1m-40 3l7 1", lavender3, 1.8)}
    </g></g>`;
  }
  function houseDrawing2(f, b) {
    const assembled = phase2(f, 688, 709) * (1 - phase2(f, 785, 802));
    return b.parts.map((part) => {
      const fill = part.id === "walls" && f >= 709 && f < 785 ? lavender3 : violet5;
      return draw(part.contours, fill, fill === lavender3 ? violet5 : "none", 2.6);
    }).join("") + (assembled > 0 ? `<g opacity="${assembled}">${line2("M385 558v39m-22-18h44M259 657h70", violet5, 2)}</g>` : "");
  }
  function outside2(f) {
    const k = phase2(f, 460, 511) * (1 - phase2(f, 687, 730));
    if (!k) return "";
    const sun = 1001 - 167 * phase2(f, 535, 651), y = 423 + 56 * phase2(f, 535, 644);
    return `<g opacity="${k}">
   <circle cx="${sun}" cy="${y}" r="31" fill="${lavender3}" stroke="${violet5}" stroke-width="2"/>
   ${line2("M770 603l51-46 38 24 37-35 65 44 43-27 43 28 84-43", stone2, 2.4)}
   ${line2("M830 646v-59h39v59m59 3v-81h48v81m65-4v-51h36v51", stone2, 2.3)}
   ${line2("M752 673h389m-412 13 329 3", stone2, 1.8)}
   </g>`;
  }
  function renderFrame3(f) {
    if (isB(f)) return renderFrame2(f);
    const { character, camera: c, objects: [bed2, jacket2, portal, home] } = composition3.sample(f);
    const actorShadow = ellipse2(character.root[0], floor3 + 1, 37, 3.4, ink5, (0.15 + 0.09 * phase2(f, 474, 510)) * (0.35 + 0.65 * phase2(f, 128, 170) * (1 - sleep(f))));
    const ring = portal.parts[0]?.contours ?? [];
    const clip2 = ring.length ? `<clipPath id="counter"><path d="${path([ring[1]])}"/></clipPath>` : "";
    const apertureReady = phase2(f, 440, 465);
    const archOpacity = phase2(f, 398, 416) * (1 - phase2(f, 523, 562));
    const railOpacity = phase2(f, 398, 416) * (1 - phase2(f, 687, 738));
    const street = portal.parts.slice(1).map((part, i) => draw(part.contours, i === 0 ? violet5 : ink5)).join("");
    const farJamb = ring.length && apertureReady > 0 ? draw(mapContours(ring, ([x, y]) => [x + 22 * apertureReady, y - 7 * apertureReady]), ink5) : "";
    const outsideFill = ring.length && apertureReady > 0 ? `<g clip-path="url(#counter)" opacity="${apertureReady}">
    ${draw([ring[1]], lavender3)}
    ${line2("M576 642l259-91m-219 103 225-32", violet5, 2)}
    ${line2("M666 616v-55l20-29 26 29v45m15-16v-67l29-21 33 21v42", violet5, 1.75)}</g>` : "";
    const body = renderCharacterSvg(character.pose, character.expression) + worn2(f, character.pose);
    const actor = character.facing === "left" ? `<g transform="translate(${2 * character.root[0]} 0) scale(-1 1)">${body}</g>` : body;
    const pass = f >= 456 && f <= 510;
    const portalInk = ring.length ? draw(ring, violet5) : "";
    const houseForeground = f >= 709 && f < 785 ? draw([box(219, 518, 33, 139)], lavender3, violet5, 2.2) : "";
    const enter = phase2(f, 775, 787) * (1 - phase2(f, 787, 798));
    const floorOpacity = 0.5 - 0.16 * phase2(f, 765, 815) * (1 - phase2(f, 816, 839));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 540 960" role="img">
    <defs>${clip2}<clipPath id="production-safe"><rect x="0" y="70" width="540" height="720"/></clipPath></defs>
    <rect width="540" height="960" fill="${paper3}"/>
    <g clip-path="url(#production-safe)">
    <g transform="translate(270 480) scale(${c.scale}) translate(${-c.center[0]} ${-c.center[1]})">
    <path d="M-200 ${floor3}h1600" stroke="${ink5}" opacity="${floorOpacity}" stroke-width="1.6"/>
    ${outside2(f)}
    ${bedDrawing2(f, bed2)}${alarm2(f)}
    ${jacketDrawing2(f, jacket2)}
    <g opacity="${archOpacity}">${farJamb}${outsideFill}${pass ? "" : portalInk}</g>
    <g opacity="${railOpacity * (1 - 0.66 * phase2(f, 439, 496))}">${street}</g>
    ${houseDrawing2(f, home)}
    ${actorShadow}
    ${actor}
    ${pass ? `<g opacity="${archOpacity}">${portalInk}</g>` : ""}
    <g opacity="${enter}">${houseForeground}</g>
    </g>
    ${typeField2(f)}
    </g></svg>`;
  }

  // hyperframes.ts
  var host = window;
  var root = document.getElementById(config.id);
  var world = document.getElementById("world");
  if (!host.__hyperframes?.registerFrameSource) throw new Error("Native HyperFrames frame source unavailable");
  host.__hyperframes.registerFrameSource({
    element: root,
    sourceRange: { start: 0, duration: config.frames / config.fps, fps: config.fps },
    render(time) {
      const frame = Math.max(0, Math.min(config.frames - 1, Math.round(time * config.fps)));
      world.innerHTML = renderFrame3(frame);
      world.dataset.frame = String(frame);
    }
  });
})();
