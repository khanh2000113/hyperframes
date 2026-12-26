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
  function limb(origin, target, bones, sign, scale2) {
    const near = bones[0] * scale2, far = bones[1] * scale2;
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
    const { root, scale: scale2, lean, crouch } = p;
    const pelvis = point(root[0], root[1] - (108 - crouch) * scale2);
    const toWorld = ([x, y]) => {
      const r = rotate([x * scale2, (y - design.pelvisY) * scale2], deg(lean));
      return point(pelvis[0] + r[0], pelvis[1] + r[1]);
    };
    const headPivot = [0, 72];
    const offset = rotate([design.head[0] - headPivot[0], design.head[1] - headPivot[1]], deg(p.head ?? 0));
    const head = toWorld([headPivot[0] + offset[0], headPivot[1] + offset[1]]);
    const hands = p.hands ?? design.neutralHands.map(toWorld);
    const feet = p.feet ?? design.ankles.map(toWorld);
    const arms = design.shoulders.map((v, i) => limb(toWorld(v), hands[i], lengths.arms[i], elbowSigns[i], scale2));
    const legs = design.hips.map((v, i) => limb(toWorld(v), feet[i], lengths.legs[i], p.profile ? kneeSigns[0] : kneeSigns[i], scale2));
    return { pelvis, head, arms, legs, scale: scale2 };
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
      return typeof entry.width === "number" && Number.isFinite(entry.width) && entry.width > 0 && typeof entry.height === "number" && Number.isFinite(entry.height) && entry.height > 0 && Array.isArray(entry.contours) && entry.contours.every((contour2) => Array.isArray(contour2) && contour2.every((point2) => Array.isArray(point2) && point2.length === 2 && point2.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate))));
    });
  }
  var outlineData = glyph_outlines_default;
  if (!isOutlineTable(outlineData)) throw new TypeError("Invalid glyph outline table");
  var outlines = outlineData;
  var clamp = (v) => Math.max(0, Math.min(1, v));
  var mix = (a, b, t) => a + (b - a) * t;
  var smooth = (t) => t * t * (3 - 2 * t);
  var soft = (t) => t * t * t * (t * (6 * t - 15) + 10);
  var step = (f, a, b, ease2 = smooth) => ease2(clamp((f - a) / (b - a)));
  var pointMix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  function path(contours) {
    return contours.map((contour2) => "M" + contour2.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join("L") + "Z").join("");
  }
  var center = [0.5, 0.5];
  var cross = (x, y, u, v) => x * v - y * u;
  function sampleContour(contour2, theta) {
    const dx = Math.cos(theta), dy = Math.sin(theta);
    const intersections = [];
    for (let i = 0; i < contour2.length; i++) {
      const a = contour2[i], b = contour2[(i + 1) % contour2.length];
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
  var presets = Object.freeze(Object.fromEntries(Object.entries(expressions).map(([key, value]) => [key, Object.freeze({ ...value })])));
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
    const { x, y, rotation, scale: scale2 } = headAttachment(pose);
    const cx = v.gaze * 0.78, cy = 20, w = v.mouthWidth, open = v.opening > 0.1;
    const mouth = "M" + (cx - w) + " " + cy + " Q" + cx + " " + (cy + v.curve - v.opening) + " " + (cx + w) + " " + cy + (open ? " Q" + cx + " " + (cy + v.curve + v.opening * 1.5) + " " + (cx - w) + " " + cy + "Z" : "");
    const eyes = [v.gaze - v.spread, v.gaze + v.spread].map((g2) => '<ellipse cx="' + g2 + '" cy="-8" rx="' + v.eyeWidth + '" ry="' + v.eyeHeight + '" fill="' + geometry.ink + '"/>').join("");
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rotation + ") scale(" + scale2 + ')">' + eyes + '<path d="' + mouth + '" fill="' + (open ? geometry.ink : "none") + '" stroke="' + geometry.ink + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }

  // ../character-system/v1/events.ts
  function createMotionClock(fps, definitions) {
    if (!Number.isFinite(fps) || fps <= 0) throw new RangeError("FPS must be finite and positive");
    const records = /* @__PURE__ */ new Map();
    for (const event3 of definitions) {
      if (!event3.id || !event3.kind || records.has(event3.id) || !Number.isInteger(event3.frame) || event3.frame < 0) {
        throw new Error("Invalid motion event " + event3.id);
      }
      if (event3.sfx) {
        const [material, duration, gain, pan] = event3.sfx;
        if (!material || !Number.isFinite(duration) || duration <= 0 || !Number.isFinite(gain) || gain < 0 || !Number.isFinite(pan) || Math.abs(pan) > 1) {
          throw new Error("Invalid sound cue for " + event3.id);
        }
      }
      const after = event3.after && Object.freeze([...event3.after]);
      const sfx = event3.sfx && Object.freeze([...event3.sfx]);
      records.set(event3.id, Object.freeze({ ...event3, after, sfx }));
    }
    function event2(id) {
      const record = records.get(id);
      if (!record) throw new Error("Unknown motion event " + id);
      return record;
    }
    const ordered = Object.freeze([...records.values()].sort((a, b) => a.frame - b.frame));
    for (const item of ordered) {
      for (const predecessor of item.after ?? []) {
        if (event2(predecessor).frame >= item.frame) throw new Error("Event must follow " + predecessor + ": " + item.id);
      }
    }
    const frame = (id) => event2(id).frame;
    return Object.freeze({ fps, ordered, event: event2, frame, occurred: (id, f) => f >= frame(id) });
  }
  function soundCues(clock2, sampleRate = 48e3) {
    if (!Number.isInteger(sampleRate) || sampleRate <= 0) throw new RangeError("Invalid sample rate");
    return clock2.ordered.flatMap((event2) => event2.sfx ? [{
      event: event2.id,
      frame: event2.frame,
      seconds: event2.frame / clock2.fps,
      startSample: Math.round(event2.frame * sampleRate / clock2.fps),
      sfx: event2.sfx
    }] : []);
  }

  // ../character-system/v1/contacts.ts
  function phase(frame, start, end) {
    return end === start ? Number(frame >= start) : step(frame, start, end, soft);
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
      const key = keys[i], rise = key.riseFraction ?? 0.88, clearance = key.clearance ?? 0;
      if (!key.id || !Number.isFinite(key.land) || !Number.isFinite(clearance) || clearance < 0 || !(rise > 0 && rise <= 1) || i > 0 && (key.liftOff === void 0 || !Number.isFinite(key.liftOff) || key.liftOff < keys[i - 1].land || key.liftOff >= key.land)) {
        throw new Error("Invalid footfall " + key.id);
      }
    }
    return (f) => {
      const next = keys.findIndex((k) => k.land > f);
      const active = keys[next < 0 ? keys.length - 1 : Math.max(0, next - 1)];
      if (next < 1 || f <= keys[next].liftOff) return { ...active.anchor(f), plant: active.id };
      const target = keys[next], lift2 = target.liftOff, clock2 = (f - lift2) / (target.land - lift2);
      const from = active.anchor(lift2), to = target.anchor(target.land), u = phase(f, lift2, target.land);
      const raise = Math.sin(Math.PI * clock2) ** 2, rising = to.point[1] < from.point[1];
      const yMix = rising ? phase(clock2, 0, target.riseFraction ?? 0.88) : u;
      return {
        point: [mix(from.point[0], to.point[0], u), mix(from.point[1], to.point[1], yMix) - (target.clearance ?? 0) * raise],
        tilt: mix(from.tilt, to.tilt, u) + 18 * raise * (1 - 2 * clock2)
      };
    };
  }
  function reachablePelvisY(x, preferred, lean, feet, scale2) {
    const theta = lean * Math.PI / 180;
    return Math.max(preferred, ...feet.map(([fx, fy], side) => {
      const anchor = geometry.hips[side][0] * scale2.factor;
      const reach = (boneLengths.legs[side][0] + boneLengths.legs[side][1]) * scale2.factor * 0.993;
      return fy - anchor * Math.sin(theta) - Math.sqrt(Math.max(0, reach ** 2 - (fx - x - anchor * Math.cos(theta)) ** 2));
    }));
  }
  function poseAtPelvis(x, y, lean, feet, hands, scale2 = defaultScale, head = -lean * 0.3, footTilt = [0, 0]) {
    return { root: [x, y + 108 * scale2.factor], scale: scale2.factor, crouch: 0, lean, head, feet, hands, footTilt, profile: true };
  }
  function armSwing(x, y, cycle, amount = 1, scale2 = defaultScale) {
    const k = scale2.factor / defaultScale.factor;
    return [[x + (-14 - 16 * cycle * amount) * k, y + (-20 + 7 * cycle) * k], [x + (18 + 20 * cycle * amount) * k, y + (-21 - 8 * cycle) * k]];
  }
  function createGroundedController(config) {
    const { feet, rootX, preferredPelvis, lean, head, scale: scale2 = defaultScale, reachEnvelope } = config;
    if (reachEnvelope && (!Number.isInteger(reachEnvelope.lookFrames) || reachEnvelope.lookFrames < 1 || !Number.isFinite(reachEnvelope.maxChangePerFrame) || reachEnvelope.maxChangePerFrame <= 0)) {
      throw new RangeError("Invalid reach envelope");
    }
    const bound = (f) => {
      const pair = [feet[0](f).point, feet[1](f).point];
      return reachablePelvisY(rootX(f), preferredPelvis(f), lean(f), pair, scale2);
    };
    return (f) => {
      const x = rootX(f), angle = lean(f), left = feet[0](f), right = feet[1](f);
      let y = reachablePelvisY(x, preferredPelvis(f), angle, [left.point, right.point], scale2);
      if (reachEnvelope) {
        const { lookFrames, maxChangePerFrame, weight } = reachEnvelope;
        const own = y, amount = Math.max(0, Math.min(1, weight?.(f) ?? 1));
        for (let i = 1; amount > 0 && i <= lookFrames; i++) {
          const neighbor = Math.max(bound(f - i), bound(f + i)) - i * maxChangePerFrame;
          y = Math.max(y, mix(own, neighbor, amount));
        }
      }
      const hands = config.hands?.(f, x, y) ?? armSwing(x, y, 0, 1, scale2);
      const pose = poseAtPelvis(x, y, angle, [left.point, right.point], hands, scale2, head?.(f), [left.tilt, right.tilt]);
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
    const lean = Math.abs(a.pose.lean - b.pose.lean);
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
    for (const { controller, handoff } of list) {
      if (!Number.isInteger(handoff.frame) || handoff.frame <= last) throw new Error("Action boundaries must be ordered integer frames");
      const result = inspectHandoff(previous, controller, handoff);
      if (!result.ok) throw new Error("Discontinuous handoff " + JSON.stringify(result));
      previous = controller;
      last = handoff.frame;
    }
    return (f) => (list.findLast((part) => f >= part.handoff.frame)?.controller ?? first)(f);
  }

  // ../s3-production-pilot-02/pilot-02-1/arm-fit.ts
  var armRatio = 0.88;
  var armLengths = boneLengths.arms.map((bones) => bones.map((length) => length * armRatio));
  function solveCharacter(pose, lowElbow) {
    const full = solve(pose);
    const shoulders = full.arms.map((limb2) => limb2.origin);
    const offsets = shoulders.map(([x, y]) => [
      (x - full.pelvis[0]) * (1 - armRatio),
      (y - full.pelvis[1]) * (1 - armRatio)
    ]);
    const targets = pose.hands ?? full.arms.map((limb2) => limb2.end);
    const virtualTarget = (i) => {
      const [x, y] = targets[i], [dx, dy] = offsets[i];
      const relativeY = i === lowElbow ? 2 * shoulders[i][1] - y : y;
      return [x - dx, relativeY - dy];
    };
    const hands = [virtualTarget(0), virtualTarget(1)];
    const virtual = solve({
      ...pose,
      hands,
      scale: pose.scale * armRatio,
      root: [pose.root[0], pose.root[1] - (108 - pose.crouch) * pose.scale * (1 - armRatio)]
    });
    const restore = ([x, y], i) => {
      const [dx, dy] = offsets[i];
      return [x + dx, i === lowElbow ? 2 * shoulders[i][1] - y - dy : y + dy];
    };
    const arms = virtual.arms.map((limb2, i) => ({
      origin: shoulders[i],
      joint: restore(limb2.joint, i),
      end: restore(limb2.end, i)
    }));
    return { ...full, arms };
  }

  // ../continuous-motion-composer/v1/composer.ts
  function createComposer(config) {
    const { clock: clock2, frames, actions, objects } = config;
    if (!Number.isInteger(frames) || frames < 2 || !actions.length || clock2.frame(actions[0].event) !== 0) throw new Error("Invalid composition range");
    if (clock2.ordered.some((event2) => event2.frame >= frames)) throw new Error("An event falls outside the composition");
    if (new Set(actions.map((action) => action.id)).size !== actions.length) throw new Error("Duplicate action IDs");
    const switches = actions.slice(1).map((a) => ({ controller: a.controller, handoff: { ...a.handoff, frame: clock2.frame(a.event) } }));
    const character = composeActions(actions[0].controller, switches);
    const handoffs = switches.map((s, i) => {
      const { frame } = s.handoff;
      const before = actions[i].controller, after = actions[i + 1].controller;
      return {
        from: actions[i].id,
        to: actions[i + 1].id,
        check: inspectHandoff(before, after, s.handoff),
        input: before(frame),
        output: after(frame)
      };
    });
    const eventsByFrame = /* @__PURE__ */ new Map();
    for (const event2 of clock2.ordered) eventsByFrame.set(event2.frame, [...eventsByFrame.get(event2.frame) ?? [], event2]);
    function sample(frame) {
      if (!Number.isInteger(frame) || frame < 0 || frame >= frames) throw new RangeError("Frame outside composition");
      const state = character(frame), prev = character(Math.max(0, frame - 1)).pose.root;
      const root = state.pose.root;
      const objectStates = objects.map((object) => object(frame));
      if (new Set(objectStates.map((object) => object.id)).size !== objectStates.length) throw new Error("Duplicate object identity");
      const index = actions.findLastIndex((a) => frame >= clock2.frame(a.event));
      const action = actions[index];
      const next = actions[index + 1];
      return { frame, events: eventsByFrame.get(frame) ?? [], character: {
        ...state,
        root,
        velocity: [root[0] - prev[0], root[1] - prev[1]],
        facing: config.facing?.(frame) ?? "right",
        expression: config.face(frame),
        action: action.id,
        entered: frame === clock2.frame(action.event),
        completes: next ? clock2.frame(next.event) - 1 : frames - 1
      }, objects: objectStates, camera: config.camera(frame, { root, objects: objectStates }) };
    }
    return { frames, clock: clock2, sample, handoffs, cues: soundCues(clock2) };
  }

  // motion.ts
  var FPS = 30;
  var FRAMES = 900;
  var LOOP = 2050;
  var FLOOR = 727;
  var cafe = 460;
  var station = 935;
  var help = 1210;
  var recap = 1630;
  var examples = [
    { chunk: "I'd like...", prefix: "I'd like", tail: "a coffee, please.", full: "I'd like a coffee, please." },
    { chunk: "I'm looking for...", prefix: "I'm looking for", tail: "the station.", full: "I'm looking for the station." },
    { chunk: "Could you help me...?", prefix: "Could you help me", tail: "find it?", full: "Could you help me find it?" }
  ];
  var event = (id, frame, kind, sfx, after) => ({ id, frame, kind, sfx, after });
  var clock = createMotionClock(FPS, [
    event("start", 0, "entry"),
    event("gear-tick", 10, "mechanical-tick", ["click.wav", 0.12, 0.16, 0.17]),
    event("gear-accelerate", 32, "acceleration", ["tension", 0.38, 0.105, 0.22]),
    event("gear-fast", 38, "mechanical-tick", ["click.wav", 0.11, 0.12, 0.27]),
    event("gear-jam", 55, "impact", ["record_scratch.wav", 0.32, 0.2, 0.24]),
    event("lever-grip", 75, "hand-contact", ["click.wav", 0.11, 0.105, -0.31]),
    event("lever-off", 90, "release", ["snap.wav", 0.2, 0.19, -0.25], ["lever-grip"]),
    event("cafe-cup-land", 147, "placement", ["pop.wav", 0.18, 0.14, 0.24], ["lever-off"]),
    event("coffee-grip", 168, "hand-contact", ["click.wav", 0.1, 0.1, 0.15], ["cafe-cup-land"]),
    event("coffee-dock", 198, "hand-release", ["pop.wav", 0.19, 0.19, 0.1], ["coffee-grip"]),
    event("coffee-read", 218, "text-lock", ["chime.wav", 0.4, 0.1, 0.09], ["coffee-dock"]),
    event("coffee-return", 303, "shape-lock", ["pop.wav", 0.16, 0.11, 0.09], ["coffee-read"]),
    event("station-spot", 339, "spot"),
    event("station-grip", 382, "hand-contact", ["click.wav", 0.11, 0.1, 0.13], ["station-spot"]),
    event("station-dock", 408, "hand-release", ["snap.wav", 0.18, 0.17, 0.12], ["station-grip"]),
    event("station-read", 427, "text-lock", ["chime.wav", 0.28, 0.085, 0.1], ["station-dock"]),
    event("sign-return", 510, "shape-lock", ["snap.wav", 0.19, 0.13, 0.15], ["station-read"]),
    event("sign-travel", 519, "directional-pass", ["whoosh_soft.wav", 0.34, 0.1, 0.3], ["sign-return"]),
    event("help-grip", 570, "hand-contact", ["click.wav", 0.13, 0.1, -0.16]),
    event("help-stretch", 577, "elastic-load", ["rubber", 0.46, 0.12, -0.12], ["help-grip"]),
    event("help-release", 599, "elastic-release", ["pop.wav", 0.19, 0.17, -0.08], ["help-stretch"]),
    event("help-read", 618, "text-lock", void 0, ["help-release"]),
    event("point", 652, "helper-points", ["chime.wav", 0.34, 0.11, 0.32], ["help-read"]),
    event("see", 751, "recap-step", ["click.wav", 0.1, 0.1, -0.18]),
    event("choose", 766, "recap-step", ["click.wav", 0.1, 0.11, 0], ["see"]),
    event("say", 781, "recap-step", ["pop.wav", 0.16, 0.13, 0.18], ["choose"]),
    event("bookmark", 823, "bookmark-lock", ["snap.wav", 0.18, 0.18, 0.15], ["say"]),
    event("loop-plates", 869, "machine-fold", ["whoosh_soft.wav", 0.45, 0.11, 0.23], ["bookmark"])
  ]);
  var at = clock.frame;
  var mix2 = (a, b, u) => a + (b - a) * u;
  var clamp2 = (u) => Math.max(0, Math.min(1, u));
  var ease = (f, a, b) => {
    const u = clamp2((f - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  var pulse = (f, a, b, c, d) => ease(f, a, b) * (1 - ease(f, c, d));
  var tween = (a, b, u) => [mix2(a[0], b[0], u), mix2(a[1], b[1], u)];
  var add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  var scale = createScale(0.82);
  var walk = [
    { start: 94, end: 160, from: 125, to: cafe + 205, steps: 10 },
    { start: 304, end: 374, from: cafe + 205, to: station + 193, steps: 10 },
    { start: 509, end: 556, from: station + 193, to: help + 160, steps: 6 },
    { start: 717, end: 792, from: help + 160, to: recap + 193, steps: 10 },
    { start: 846, end: 893, from: recap + 193, to: LOOP + 125, steps: 8 }
  ];
  function travelAt(f) {
    let x = 125;
    for (const { start, end, from, to } of walk) {
      const u = clamp2((f - start) / (end - start));
      const ramp = 0.15;
      const regularized = u < ramp ? u * u / (2 * ramp) : u > 1 - ramp ? 1 - ramp - (1 - u) ** 2 / (2 * ramp) : u - ramp / 2;
      x += (to - from) * regularized / (1 - ramp);
    }
    return x;
  }
  var footTrack = (side) => {
    const rest = side === 0 ? -23 : 23;
    const anchor = (x) => () => ({ point: [x, FLOOR - scale.soleRadius], tilt: 0 });
    const placements = [{ id: "initial-" + side, land: 0, anchor: anchor(125 + rest) }];
    for (const [i, { start, end, to, steps }] of walk.entries()) {
      const stride = (end - start) / (steps + 1);
      for (let j = side; j < steps; j += 2) {
        const land = start + (j + 1.65) * stride;
        const liftOff = land - 1.24 * stride;
        const final = j + 2 >= steps;
        placements.push({
          id: `stride-${i}-${j}`,
          land,
          liftOff,
          clearance: final ? 11 : 20,
          anchor: anchor(final ? to + rest : travelAt(land + 0.86 * stride))
        });
      }
    }
    return createFootTrack(placements);
  };
  function stridePhase(f) {
    const run = walk.find(({ start, end }) => f >= start && f <= end);
    if (!run) return 0;
    return Math.sin((f - run.start) * Math.PI * (run.steps + 1) / (run.end - run.start)) * pulse(f, run.start, run.start + 7, run.end - 7, run.end);
  }
  var leverTip = (f) => tween([193, 545], [209, 586], ease(f, at("lever-grip"), at("lever-off")));
  var coffeeDock = [cafe + 290, 515];
  function coffee(f) {
    if (f < at("lever-off")) return [420, 458];
    if (f < at("cafe-cup-land")) {
      const u2 = clamp2((f - at("lever-off")) / (at("cafe-cup-land") - at("lever-off")));
      return [mix2(420, cafe + 286, u2), mix2(458, 571, u2) - Math.sin(Math.PI * u2) * 60];
    }
    if (f < at("coffee-dock")) {
      const u2 = ease(f, at("coffee-grip"), at("coffee-dock"));
      return [mix2(cafe + 286, coffeeDock[0], u2) + Math.sin(Math.PI * u2) * 21, mix2(571, coffeeDock[1], u2)];
    }
    if (f <= at("coffee-return")) return coffeeDock;
    const u = ease(f, at("coffee-return"), at("coffee-return") + 31);
    return [coffeeDock[0] + 153 * u, coffeeDock[1] + 70 * u - 33 * Math.sin(Math.PI * u)];
  }
  var signDock = [station + 270, 523];
  function stationToken(f) {
    const u = ease(f, at("station-grip"), at("station-dock"));
    return [mix2(station + 282, signDock[0], u), mix2(577, signDock[1], u)];
  }
  var directionSign = (f) => tween(
    [station + 270, 510],
    [help + 405, 465],
    ease(f, at("sign-return"), 552)
  );
  function ribbonGrip(f) {
    const u = ease(f, at("help-grip"), at("help-release"));
    return [help + 210 + 40 * u, 548 - 5 * u];
  }
  var bookmark = (f) => [recap + 256, 552 + 15 * ease(f, 807, at("bookmark"))];
  var contacts = [
    { id: "lever", from: 61, lock: at("lever-grip"), release: at("lever-off"), end: 99, anchor: leverTip },
    { id: "cup", from: 151, lock: at("coffee-grip"), release: at("coffee-dock"), end: 211, anchor: (f) => add(coffee(f), [-24, 0]) },
    { id: "station-token", from: 366, lock: at("station-grip"), release: at("station-dock"), end: 421, anchor: (f) => add(stationToken(f), [-25, 0]) },
    { id: "sentence-tab", from: 557, lock: at("help-grip"), release: at("help-release"), end: 613, anchor: ribbonGrip },
    { id: "bookmark", from: 800, lock: 807, release: at("bookmark"), end: 839, anchor: bookmark }
  ];
  var mainPos = createGroundedController({
    feet: [footTrack(0), footTrack(1)],
    rootX: travelAt,
    scale,
    preferredPelvis: (f) => FLOOR - 103 + 2 * stridePhase(f) ** 2 + 5 * pulse(f, 54, 58, 69, 83),
    lean: (f) => 3 * stridePhase(f) + 4 * pulse(f, 62, 75, 88, 104) + 5 * pulse(f, 155, 169, 194, 212) - 5 * pulse(f, 570, 586, 597, 615),
    hands: (f, x, y) => {
      const stride = stridePhase(f);
      const swing = [[x - 57 + 15 * stride, y - 6 + 10 * stride], [x + 54 - 16 * stride, y - 8 - 11 * stride]];
      const contact = contacts.find((c) => f >= c.from && f <= c.end);
      const brace = pulse(f, 575, 590, 597, 616);
      swing[0] = add(swing[0], [-18 * brace, -26 * brace]);
      if (contact) swing[1] = tween(swing[1], contact.anchor(f), pulse(f, contact.from, contact.lock, contact.release, contact.end));
      return swing;
    },
    reachEnvelope: { lookFrames: 4, maxChangePerFrame: 2.25 }
  });
  var face = createExpressionTrack(clock, "FOCUS", [
    { event: "gear-jam", expression: "SURPRISED", transitionFrames: 4 },
    { event: "lever-grip", expression: "EFFORT", transitionFrames: 5 },
    { event: "lever-off", expression: "FOCUS", transitionFrames: 6 },
    { event: "coffee-read", expression: "HAPPY", transitionFrames: 8 },
    { event: "station-spot", expression: "FOCUS", transitionFrames: 7 },
    { event: "station-read", expression: "SATISFIED", transitionFrames: 8 },
    { event: "help-grip", expression: "EFFORT", transitionFrames: 6 },
    { event: "help-read", expression: "FOCUS", transitionFrames: 8 },
    { event: "point", expression: "HAPPY", transitionFrames: 8 },
    { event: "bookmark", expression: "SATISFIED", transitionFrames: 6 },
    { event: "loop-plates", expression: "FOCUS", transitionFrames: 14 }
  ], [{ event: "coffee-return" }, { event: "sign-return" }]);
  function helper(f) {
    const x = help + 285;
    const turn = pulse(f, 622, 651, 710, 731);
    const wrist = tween([x + 53, 626], [x + 99, 535], turn);
    const pose = {
      root: [x, FLOOR - 4],
      scale: 0.79,
      lean: turn * 4,
      crouch: 5,
      head: turn * -2,
      hands: [[x - 52, 628], wrist],
      feet: [[x - 29, FLOOR - 3.16], [x + 26, FLOOR - 3.16]]
    };
    const expression = {
      ...presets.HAPPY,
      gaze: mix2(-11, 13, turn),
      eyeHeight: mix2(4.9, 1, 0.85 * pulse(f, 666, 668, 668, 670))
    };
    return { pose, expression, wrist, turn };
  }
  function camera(f) {
    const x = cafe * ease(f, 91, 140) + (station - cafe) * ease(f, 308, 350) + (help - station) * ease(f, 510, 547) + (recap - help) * ease(f, 724, 753) + (LOOP - recap) * ease(f, 850, 895);
    const zoom = 1 + 0.095 * pulse(f, 510, 530, 533, 547) + 0.045 * pulse(f, 47, 57, 63, 83);
    return { center: [270 + x, 480], scale: zoom };
  }
  var sampleObject = (id, position) => (f) => ({
    id,
    position: position(f),
    orientation: 0,
    phase: id,
    assemblyProgress: 0,
    transformProgress: 0,
    activated: true,
    anchors: {},
    parts: []
  });
  var composition = createComposer({
    frames: FRAMES,
    clock,
    actions: [{ id: "continuous-route", event: "start", controller: mainPos }],
    objects: [sampleObject("coffee", coffee), sampleObject("station-token", stationToken), sampleObject("direction-sign", directionSign)],
    face,
    camera
  });

  // ../s3-production-pilot-02/pilot-02-1/hose.json
  var hose_default = { weights: [[[1, 0], [0, 0], [0, 0]], [[1, 0], [0, 0], [0, 0]], [[0.6666666666666666, 0.33333333333333337], [0.3333333333333333, -0.3333333333333333], [0, 0]], [[0.3333333333333333, 0.6666666666666667], [0.6666666666666666, -0.6666666666666666], [0, 0]], [[0, 1], [1, -1], [0, 0]], [[0, 0.3333333333333333], [1, -0.33333333333333326], [0, 0]], [[0, 0], [1, -0.33333333333333326], [0, 0.3333333333333333]], [[0, 0], [1, -1], [0, 1]], [[0, 0], [0.6666666666666666, -0.6666666666666666], [0.3333333333333333, 0.6666666666666667]], [[0, 0], [0.3333333333333333, -0.3333333333333333], [0.6666666666666666, 0.33333333333333337]], [[0, 0], [0, 0], [1, 0]], [[0, 0], [0, 0], [1, 0]]], budget: 0.06 };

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
    const { atlas: atlas2 = series2Glyphs, cap = 735, spaceAdvance = 260 } = options;
    if (!text.trim() || ![width, height, cap, spaceAdvance].every((v) => Number.isFinite(v) && v > 0) || !Number.isFinite(x) || !Number.isFinite(y)) {
      throw new RangeError("Invalid glyph layout");
    }
    const chars = [...text];
    const advances = chars.map((ch) => {
      if (ch === " ") return spaceAdvance;
      const glyph = Object.hasOwn(atlas2, ch) ? atlas2[ch] : void 0;
      if (!glyph) throw new RangeError("Glyph is missing from the atlas: " + ch);
      return glyph.advance;
    });
    const scaleX = width / advances.reduce((sum, value) => sum + value, 0);
    let pen = x;
    return chars.map((ch, i) => {
      const left = pen;
      pen += advances[i] * scaleX;
      const contours = ch === " " ? [] : atlas2[ch].contours.map((c) => c.map(([a, b]) => [left + a * scaleX, y + (b + cap) * height / cap]));
      return { ch, contours };
    });
  }
  var box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  var circle = ([x, y], r, count = 72) => Array.from({ length: count }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / count), y + r * Math.sin(i * 2 * Math.PI / count)]);
  function area(c) {
    return c.reduce((sum, [x, y], i) => {
      const [u, v] = c[(i + 1) % c.length];
      return sum + x * v - u * y;
    }, 0) / 2;
  }
  var sortByArea = (contours) => [...contours].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));

  // ../semantic-motion-system/v1/morphing.ts
  function measure(input) {
    const points = input.filter((p, i) => Math.hypot(p[0] - input[(i + input.length - 1) % input.length][0], p[1] - input[(i + input.length - 1) % input.length][1]) > 1e-7);
    if (points.length < 2) return { knots: [0], at: () => input[0] };
    let length = 0;
    const distances = points.map((p, i) => {
      const start = length, next = points[(i + 1) % points.length];
      length += Math.hypot(p[0] - next[0], p[1] - next[1]);
      return start;
    });
    const knots = distances.map((d) => d / length);
    const at2 = (param) => {
      const t = (param % 1 + 1) % 1;
      let i = knots.findIndex((k) => k > t) - 1;
      if (i < 0) i = points.length - 1;
      return pointMix(points[i], points[(i + 1) % points.length], (t - knots[i]) / ((knots[i + 1] ?? 1) - knots[i]));
    };
    return { knots, at: at2 };
  }
  function center2(c) {
    const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  }
  function prepare(a, b) {
    const start = measure(a), end = measure(area(a) * area(b) < 0 ? [...b].reverse() : b);
    const ac = center2(a), bc = center2(b);
    let best = Infinity, phase2 = 0;
    for (let shift = 0; shift < 48; shift++) {
      let error = 0;
      for (let i = 0; i < 32; i++) {
        const q = start.at(i / 32), r = end.at(i / 32 + shift / 48);
        error += (q[0] - ac[0] - r[0] + bc[0]) ** 2 + (q[1] - ac[1] - r[1] + bc[1]) ** 2;
      }
      if (error < best) {
        best = error;
        phase2 = shift / 48;
      }
    }
    const knots = [.../* @__PURE__ */ new Set([...start.knots, ...end.knots.map((k) => (k - phase2 + 1) % 1)])].sort((q, r) => q - r);
    return knots.map((t) => [start.at(t), end.at(t + phase2)]);
  }
  function morph(source, destination2, collapse) {
    const a = sortByArea(source), b = sortByArea(destination2);
    if (!a.length || !b.length || [...a, ...b].some((c) => c.length === 0 || c.some((p) => p.length !== 2 || !p.every(Number.isFinite)))) {
      throw new Error("Morph requires nonempty contours with finite two-dimensional points");
    }
    const pairs = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => prepare(a[i] ?? [collapse ?? center2(b[i])], b[i] ?? [collapse ?? center2(a[i])]));
    return (u, carry = [0, 0], lift2 = 0) => {
      if (!Number.isFinite(u) || u < 0 || u > 1) throw new RangeError("Morph progress must be between 0 and 1");
      const rise = Math.sin(Math.PI * u) * lift2;
      return pairs.map((c) => c.map(([from, to]) => {
        const [x, y] = pointMix(from, to, u);
        return [x + carry[0], y + carry[1] - rise];
      }));
    };
  }

  // ../semantic-motion-system/v1/events.ts
  function requires(clock2, later, earlier) {
    if (later === earlier) return;
    const visit = (id) => clock2.event(id).after?.some((parent) => parent === earlier || visit(parent)) ?? false;
    if (!visit(later)) throw new Error(later + " needs an explicit dependency on " + earlier);
  }

  // ../semantic-motion-system/v1/reverse.ts
  function prepareReverseMorph(clock2, config) {
    const start = clock2.frame(config.timing.start), end = clock2.frame(config.timing.lock);
    requires(clock2, config.timing.lock, config.timing.start);
    if (start >= end) throw new RangeError("Reverse morph requires a positive interval");
    const sampler = morph(config.source, config.glyph, config.collapse);
    return (frame) => {
      const progress = phase(frame, start, end);
      const [x, y] = config.displacement?.(frame) ?? [0, 0];
      const contours = sampler(progress, [x * (1 - progress), y * (1 - progress)], config.lift);
      return { frame, progress, contours, locked: frame >= end };
    };
  }

  // assets/lesson-outlines.json
  var lesson_outlines_default = { a: { contours: [[[289, -540], [313.38, -538.97], [335.5, -535.88], [355.38, -530.72], [373, -523.5], [388.62, -515.06], [402.5, -506.25], [414.62, -497.06], [425, -487.5], [433.75, -478.22], [441, -469.87], [446.75, -462.47], [451, -456], [457, -456], [457, -530], [590, -530], [590, 0], [457, 0], [457, -74], [451, -74], [446.75, -67.5], [441, -60], [433.75, -51.5], [425, -42], [414.62, -32.25], [402.5, -23], [388.62, -14.25], [373, -6], [355.38, 1], [335.5, 6], [313.38, 9], [289, 10], [260.44, 8.53], [233.75, 4.12], [208.94, -3.22], [186, -13.5], [164.91, -26.25], [145.62, -41], [128.16, -57.75], [112.5, -76.5], [98.69, -96.84], [86.75, -118.38], [76.69, -141.09], [68.5, -165], [62.16, -189.62], [57.62, -214.5], [54.91, -239.62], [54, -265], [54.91, -290.38], [57.62, -315.5], [62.16, -340.38], [68.5, -365], [76.69, -388.91], [86.75, -411.62], [98.69, -433.16], [112.5, -453.5], [128.16, -472.25], [145.62, -489], [164.91, -503.75], [186, -516.5], [208.94, -526.78], [233.75, -534.12], [260.44, -538.53], [289, -540]], [[324, -431], [302.41, -429.47], [282.62, -424.88], [264.66, -417.22], [248.5, -406.5], [234.22, -393.41], [221.88, -378.62], [211.47, -362.16], [203, -344], [196.44, -324.81], [191.75, -305.25], [188.94, -285.31], [188, -265], [188.94, -244.69], [191.75, -224.75], [196.44, -205.19], [203, -186], [211.47, -167.84], [221.88, -151.38], [234.22, -136.59], [248.5, -123.5], [264.66, -112.78], [282.62, -105.12], [302.41, -100.53], [324, -99], [345.56, -100.53], [365.25, -105.12], [383.06, -112.78], [399, -123.5], [413.06, -136.59], [425.25, -151.38], [435.56, -167.84], [444, -186], [450.56, -205.19], [455.25, -224.75], [458.06, -244.69], [459, -265], [458.06, -285.31], [455.25, -305.25], [450.56, -324.81], [444, -344], [435.56, -362.16], [425.25, -378.62], [413.06, -393.41], [399, -406.5], [383.06, -417.22], [365.25, -424.88], [345.56, -429.47], [324, -431]]], advance: 652 }, c: { contours: [[[325, 10], [292.06, 8.53], [261.25, 4.12], [232.56, -3.22], [206, -13.5], [181.56, -26.25], [159.25, -41], [139.06, -57.75], [121, -76.5], [105.09, -96.84], [91.38, -118.38], [79.84, -141.09], [70.5, -165], [63.28, -189.62], [58.12, -214.5], [55.03, -239.62], [54, -265], [55.03, -290.38], [58.12, -315.5], [63.28, -340.38], [70.5, -365], [79.81, -388.91], [91.25, -411.62], [104.81, -433.16], [120.5, -453.5], [138.34, -472.25], [158.38, -489], [180.59, -503.75], [205, -516.5], [231.62, -526.78], [260.5, -534.12], [291.62, -538.53], [325, -540], [357.56, -538.75], [387.25, -535], [414.06, -528.75], [438, -520], [459.34, -509.38], [478.37, -497.5], [495.09, -484.38], [509.5, -470], [521.91, -455.03], [532.62, -440.12], [541.66, -425.28], [549, -410.5], [559.75, -383.38], [566, -361], [567.75, -352.25], [569, -346], [569.75, -342.25], [570, -341], [445, -341], [444.75, -341.84], [444, -344.38], [442.75, -348.59], [441, -354.5], [435, -369.12], [425, -386], [418.28, -394.75], [410.12, -403], [400.53, -410.75], [389.5, -418], [376.78, -424.12], [362.12, -428.5], [345.53, -431.12], [327, -432], [304.91, -430.53], [284.62, -426.12], [266.16, -418.78], [249.5, -408.5], [234.72, -395.84], [221.88, -381.38], [210.97, -365.09], [202, -347], [195, -327.62], [190, -307.5], [187, -286.62], [186, -265], [187, -243.38], [190, -222.5], [195, -202.38], [202, -183], [210.97, -164.91], [221.88, -148.62], [234.72, -134.16], [249.5, -121.5], [266.16, -111.22], [284.62, -103.88], [304.91, -99.47], [327, -98], [345.53, -98.88], [362.12, -101.5], [376.78, -105.88], [389.5, -112], [400.53, -119.25], [410.12, -127], [418.28, -135.25], [425, -144], [435, -160.88], [441, -175.5], [442.75, -181.41], [444, -185.62], [444.75, -188.16], [445, -189], [570, -189], [569.75, -187.75], [569, -184], [567.75, -177.75], [566, -169], [559.75, -146.62], [549, -119.5], [541.66, -104.72], [532.62, -89.88], [521.91, -74.97], [509.5, -60], [495.09, -45.62], [478.37, -32.5], [459.34, -20.62], [438, -10], [414.06, -1.25], [387.25, 5], [357.56, 8.75], [325, 10]]], advance: 624 }, o: { contours: [[[326, 10], [284.12, 7.56], [245.5, 0.25], [210.12, -11.94], [178, -29], [149.34, -49.97], [124.37, -73.88], [103.09, -100.72], [85.5, -130.5], [71.72, -162.34], [61.88, -195.38], [55.97, -229.59], [54, -265], [55.97, -300.41], [61.88, -334.62], [71.72, -367.66], [85.5, -399.5], [103.09, -429.28], [124.37, -456.12], [149.34, -480.03], [178, -501], [210.12, -518.06], [245.5, -530.25], [284.12, -537.56], [326, -540], [368.28, -537.56], [407.12, -530.25], [442.53, -518.06], [474.5, -501], [502.94, -480.03], [527.75, -456.12], [548.94, -429.28], [566.5, -399.5], [580.28, -367.66], [590.12, -334.62], [596.03, -300.41], [598, -265], [596.03, -229.59], [590.12, -195.38], [580.28, -162.34], [566.5, -130.5], [548.94, -100.72], [527.75, -73.88], [502.94, -49.97], [474.5, -29], [442.53, -11.94], [407.12, 0.25], [368.28, 7.56], [326, 10]], [[326, -101], [347.59, -102.44], [367.38, -106.75], [385.34, -113.94], [401.5, -124], [415.84, -136.41], [428.38, -150.62], [439.09, -166.66], [448, -184.5], [455, -203.59], [460, -223.37], [463, -243.84], [464, -265], [463, -286.56], [460, -307.25], [455, -327.06], [448, -346], [439.09, -363.62], [428.38, -379.5], [415.84, -393.62], [401.5, -406], [385.34, -416.06], [367.38, -423.25], [347.59, -427.56], [326, -429], [304.81, -427.56], [285.25, -423.25], [267.31, -416.06], [251, -406], [236.44, -393.62], [223.75, -379.5], [212.94, -363.62], [204, -346], [197, -327.06], [192, -307.25], [189, -286.56], [188, -265], [189, -243.84], [192, -223.37], [197, -203.59], [204, -184.5], [212.94, -166.66], [223.75, -150.62], [236.44, -136.41], [251, -124], [267.31, -113.94], [285.25, -106.75], [304.81, -102.44], [326, -101]]], advance: 652 }, f: { contours: [[[124, 0], [124, -423], [39, -423], [39, -530], [124, -530], [124, -579], [126, -609.88], [132, -642.5], [136.72, -658.97], [142.88, -674.88], [150.47, -690.22], [159.5, -705], [170.25, -718.81], [183, -731.25], [197.75, -742.31], [214.5, -752], [233.41, -759.88], [254.62, -765.5], [278.16, -768.88], [304, -770], [318.34, -769.72], [331.38, -768.88], [343.09, -767.47], [353.5, -765.5], [362.03, -763.53], [368.12, -762.12], [371.78, -761.28], [373, -761], [373, -664], [372.19, -664.16], [369.75, -664.62], [365.69, -665.41], [360, -666.5], [332, -669], [312.19, -667.44], [295.75, -662.75], [282.69, -654.94], [273, -644], [266, -630.56], [261, -615.25], [258, -598.06], [257, -579], [257, -530], [370, -530], [370, -423], [257, -423], [257, 0], [124, 0]]], advance: 401 }, e: { contours: [[[318, 10], [285.16, 8.53], [254.62, 4.12], [226.41, -3.22], [200.5, -13.5], [176.81, -26.25], [155.25, -41], [135.81, -57.75], [118.5, -76.5], [103.28, -96.84], [90.12, -118.38], [79.03, -141.09], [70, -165], [63, -189.62], [58, -214.5], [55, -239.62], [54, -265], [54.97, -290.34], [57.87, -315.38], [62.72, -340.09], [69.5, -364.5], [78.25, -388.22], [89, -410.88], [101.75, -432.47], [116.5, -453], [133.34, -471.97], [152.38, -488.88], [173.59, -503.72], [197, -516.5], [222.62, -526.78], [250.5, -534.12], [280.62, -538.53], [313, -540], [347.94, -538], [380.75, -532], [411.44, -522], [440, -508], [466, -490.16], [489, -468.62], [509, -443.41], [526, -414.5], [539.56, -381.91], [549.25, -345.62], [555.06, -305.66], [557, -262], [557, -228], [188, -228], [191.44, -201.91], [198.75, -177.62], [209.94, -155.16], [225, -134.5], [243.56, -117.22], [265.25, -104.88], [290.06, -97.47], [318, -95], [334.25, -95.69], [349, -97.75], [362.25, -101.19], [374, -106], [393.5, -117.88], [408, -131.5], [418.25, -145], [425, -156.5], [427.19, -161.09], [428.75, -164.38], [429.69, -166.34], [430, -167], [553, -167], [552.69, -165.91], [551.75, -162.62], [550.19, -157.16], [548, -149.5], [540.88, -129.75], [529.5, -105.5], [521.97, -92.25], [512.88, -79], [502.22, -65.75], [490, -52.5], [476, -39.78], [460, -28.12], [442, -17.53], [422, -8], [399.75, -0.13], [375, 5.5], [347.75, 8.88], [318, 10]], [[188, -315], [429, -315], [425.56, -344], [418.25, -369], [407.06, -390], [392, -407], [374.25, -420.12], [355, -429.5], [334.25, -435.12], [312, -437], [287.56, -434.97], [265.25, -428.88], [245.06, -418.72], [227, -404.5], [211.81, -386.72], [200.25, -365.88], [192.31, -341.97], [188, -315]]], advance: 611 }, ",": { contours: [[[82, 137], [161, 8], [146.19, 5.75], [132.75, 1], [120.69, -6.25], [110, -16], [101.25, -27.62], [95, -40.5], [91.25, -54.62], [90, -70], [91.44, -86.22], [95.75, -100.88], [102.94, -113.97], [113, -125.5], [125.12, -134.91], [138.5, -141.62], [153.12, -145.66], [169, -147], [185.78, -145.66], [201.12, -141.62], [215.03, -134.91], [227.5, -125.5], [237.78, -113.72], [245.12, -99.88], [249.53, -83.97], [251, -66], [249.5, -49.38], [245, -31.5], [237.5, -12.38], [227, 8], [213.06, 31.19], [195.25, 58.75], [173.56, 90.69], [148, 127], [140, 137], [82, 137]]], advance: 332 }, p: { contours: [[[72, 196], [72, -530], [205, -530], [205, -456], [212, -456], [216.22, -462.5], [221.88, -470], [228.97, -478.5], [237.5, -488], [247.66, -497.75], [259.62, -507], [273.41, -515.75], [289, -524], [306.62, -531], [326.5, -536], [348.62, -539], [373, -540], [402, -538.53], [429, -534.12], [454, -526.78], [477, -516.5], [498.06, -503.75], [517.25, -489], [534.56, -472.25], [550, -453.5], [563.59, -433.16], [575.38, -411.62], [585.34, -388.91], [593.5, -365], [599.84, -340.38], [604.38, -315.5], [607.09, -290.38], [608, -265], [607.09, -239.62], [604.38, -214.5], [599.84, -189.62], [593.5, -165], [585.34, -141.09], [575.38, -118.38], [563.59, -96.84], [550, -76.5], [534.56, -57.75], [517.25, -41], [498.06, -26.25], [477, -13.5], [454, -3.22], [429, 4.12], [402, 8.53], [373, 10], [348.62, 8.97], [326.5, 5.87], [306.62, 0.72], [289, -6.5], [273.41, -14.97], [259.62, -23.88], [247.66, -33.22], [237.5, -43], [228.97, -52.44], [221.88, -60.75], [216.22, -67.94], [212, -74], [205, -74], [205, 196], [72, 196]], [[203, -265], [203.94, -244.69], [206.75, -224.75], [211.44, -205.19], [218, -186], [226.44, -167.84], [236.75, -151.38], [248.94, -136.59], [263, -123.5], [278.94, -112.78], [296.75, -105.12], [316.44, -100.53], [338, -99], [360, -100.53], [380, -105.12], [398, -112.78], [414, -123.5], [428.06, -136.59], [440.25, -151.38], [450.56, -167.84], [459, -186], [465.56, -205.19], [470.25, -224.75], [473.06, -244.69], [474, -265], [473.06, -285.31], [470.25, -305.25], [465.56, -324.81], [459, -344], [450.56, -362.16], [440.25, -378.62], [428.06, -393.41], [414, -406.5], [398, -417.22], [380, -424.88], [360, -429.47], [338, -431], [316.44, -429.47], [296.75, -424.88], [278.94, -417.22], [263, -406.5], [248.94, -393.41], [236.75, -378.62], [226.44, -362.16], [218, -344], [211.44, -324.81], [206.75, -305.25], [203.94, -285.31], [203, -265]]], advance: 662 }, l: { contours: [[[72, 0], [73, -760], [205, -760], [205, 0], [72, 0]]], advance: 277 }, s: { contours: [[[276, 10], [244.94, 8.91], [216.75, 5.62], [191.44, 0.16], [169, -7.5], [149.09, -16.81], [131.38, -27.25], [115.84, -38.81], [102.5, -51.5], [91.03, -64.72], [81.12, -77.88], [72.78, -90.97], [66, -104], [56.12, -127.88], [50.5, -147.5], [48.97, -155.16], [47.88, -160.62], [47.22, -163.91], [47, -165], [173, -165], [173.22, -164.31], [173.88, -162.25], [174.97, -158.81], [176.5, -154], [181.75, -142.12], [190.5, -128.5], [196.47, -121.47], [203.87, -114.88], [212.72, -108.72], [223, -103], [234.88, -98.19], [248.5, -94.75], [263.88, -92.69], [281, -92], [301, -93.16], [318, -96.62], [332, -102.41], [343, -110.5], [351.31, -120.03], [357.25, -130.12], [360.81, -140.78], [362, -152], [360.97, -162.47], [357.88, -171.88], [352.72, -180.22], [345.5, -187.5], [336.28, -193.84], [325.12, -199.37], [312.03, -204.09], [297, -208], [224, -223], [181.5, -234.12], [142, -249.5], [123.88, -259.06], [107.5, -270.25], [92.88, -283.06], [80, -297.5], [69.5, -313.84], [62, -332.38], [57.5, -353.09], [56, -376], [56.84, -393.37], [59.38, -409.97], [63.59, -425.8], [69.5, -440.87], [77.09, -455.18], [86.38, -468.72], [97.34, -481.49], [110, -493.5], [124.11, -504.4], [139.44, -513.84], [155.98, -521.84], [173.75, -528.38], [192.73, -533.46], [212.94, -537.09], [234.36, -539.27], [257, -540], [285.22, -539], [310.88, -536], [333.97, -531], [354.5, -524], [372.81, -515.5], [389.25, -506], [403.81, -495.5], [416.5, -484], [427.5, -472], [437, -460], [445, -448], [451.5, -436], [461, -413.88], [466.5, -395.5], [468.03, -388.28], [469.12, -383.12], [469.78, -380.03], [470, -379], [348, -379], [347.25, -381.38], [345, -388.5], [340.38, -398.62], [332.5, -410], [320.75, -421.38], [304.5, -431.5], [294.47, -435.66], [282.88, -438.62], [269.72, -440.41], [255, -441], [235.53, -439.87], [219.12, -436.5], [205.78, -430.87], [195.5, -423], [187.84, -413.87], [182.38, -404.5], [179.09, -394.88], [178, -385], [179.19, -374.62], [182.75, -365.5], [188.69, -357.62], [197, -351], [207.19, -345.38], [218.75, -340.5], [231.69, -336.38], [246, -333], [315, -318], [350.34, -309.12], [382.38, -297.5], [411.09, -283.12], [436.5, -266], [447.63, -256.23], [457.28, -245.44], [465.45, -233.61], [472.12, -220.75], [477.32, -206.86], [481.03, -191.94], [483.26, -175.98], [484, -159], [482.47, -136.03], [477.88, -114.12], [470.22, -93.28], [459.5, -73.5], [445.87, -55.25], [429.5, -39], [410.37, -24.75], [388.5, -12.5], [364.03, -2.66], [337.12, 4.37], [307.78, 8.59], [276, 10]]], advance: 527 }, t: { contours: [[[301, 10], [275.19, 9], [251.75, 6], [230.69, 1], [212, -6], [195.47, -14.62], [180.88, -24.5], [168.22, -35.62], [157.5, -48], [148.47, -61.31], [140.88, -75.25], [134.72, -89.81], [130, -105], [124, -135.75], [122, -166], [122, -423], [31, -423], [31, -530], [122, -530], [122, -662], [255, -662], [255, -530], [374, -530], [374, -423], [255, -423], [255, -169], [256.25, -152.36], [260, -137.94], [266.25, -125.73], [275, -115.75], [286.25, -107.98], [300, -102.44], [316.25, -99.11], [335, -98], [370.5, -100.5], [377.72, -101.59], [382.87, -102.38], [385.97, -102.84], [387, -103], [387, 1], [385.41, 1.28], [380.62, 2.12], [372.66, 3.53], [361.5, 5.5], [333.62, 8.88], [301, 10]]], advance: 434 }, i: { contours: [[[142, -612], [125.28, -613.44], [110.12, -617.75], [96.53, -624.94], [84.5, -635], [74.66, -647.06], [67.62, -660.25], [63.41, -674.56], [62, -690], [63.41, -705.44], [67.62, -719.75], [74.66, -732.94], [84.5, -745], [96.53, -755.06], [110.12, -762.25], [125.28, -766.56], [142, -768], [158.75, -766.56], [174, -762.25], [187.75, -755.06], [200, -745], [210.06, -732.94], [217.25, -719.75], [221.56, -705.44], [223, -690], [221.56, -674.56], [217.25, -660.25], [210.06, -647.06], [200, -635], [187.75, -624.94], [174, -617.75], [158.75, -613.44], [142, -612]], [[76, 0], [76, -530], [209, -530], [209, 0], [76, 0]]], advance: 285 }, n: { contours: [[[62, 0], [62, -530], [195, -530], [195, -454], [201, -454], [211.25, -469.62], [226, -488.5], [235.31, -498.44], [246.25, -507.75], [258.81, -516.44], [273, -524.5], [289, -531.28], [307, -536.12], [327, -539.03], [349, -540], [378.16, -538.28], [404.62, -533.12], [428.41, -524.53], [449.5, -512.5], [468, -497.66], [484, -480.62], [497.5, -461.41], [508.5, -440], [517.03, -417.06], [523.12, -393.25], [526.78, -368.56], [528, -343], [528, 0], [395, 0], [395, -325], [393.5, -345.75], [389, -365], [381.5, -382.75], [371, -399], [357.5, -412.56], [341, -422.25], [321.5, -428.06], [299, -430], [281.38, -428.84], [265.5, -425.38], [251.38, -419.59], [239, -411.5], [228.28, -401.59], [219.12, -390.37], [211.53, -377.84], [205.5, -364], [200.91, -349.31], [197.62, -334.25], [195.66, -318.81], [195, -303], [195, 0], [62, 0]]], advance: 590 }, h: { contours: [[[72, 0], [72, -760], [205, -760], [205, -454], [211, -454], [221.25, -469.62], [236, -488.5], [245.31, -498.44], [256.25, -507.75], [268.81, -516.44], [283, -524.5], [299, -531.28], [317, -536.12], [337, -539.03], [359, -540], [388.16, -538.28], [414.62, -533.12], [438.41, -524.53], [459.5, -512.5], [478, -497.66], [494, -480.62], [507.5, -461.41], [518.5, -440], [527.03, -417.06], [533.12, -393.25], [536.78, -368.56], [538, -343], [538, 0], [405, 0], [405, -325], [403.5, -345.75], [399, -365], [391.5, -382.75], [381, -399], [367.5, -412.56], [351, -422.25], [331.5, -428.06], [309, -430], [291.38, -428.84], [275.5, -425.38], [261.38, -419.59], [249, -411.5], [238.28, -401.59], [229.12, -390.37], [221.53, -377.84], [215.5, -364], [210.91, -349.31], [207.62, -334.25], [205.66, -318.81], [205, -303], [205, 0], [72, 0]]], advance: 600 }, d: { contours: [[[289, 10], [260.44, 8.53], [233.75, 4.12], [208.94, -3.22], [186, -13.5], [164.91, -26.25], [145.62, -41], [128.16, -57.75], [112.5, -76.5], [98.69, -96.84], [86.75, -118.38], [76.69, -141.09], [68.5, -165], [62.16, -189.62], [57.62, -214.5], [54.91, -239.62], [54, -265], [54.91, -290.38], [57.62, -315.5], [62.16, -340.38], [68.5, -365], [76.69, -388.91], [86.75, -411.62], [98.69, -433.16], [112.5, -453.5], [128.16, -472.25], [145.62, -489], [164.91, -503.75], [186, -516.5], [208.94, -526.78], [233.75, -534.12], [260.44, -538.53], [289, -540], [313.38, -538.97], [335.5, -535.88], [355.38, -530.72], [373, -523.5], [388.62, -515.06], [402.5, -506.25], [414.62, -497.06], [425, -487.5], [433.75, -478.22], [441, -469.87], [446.75, -462.47], [451, -456], [457, -456], [457, -760], [590, -760], [590, 0], [457, 0], [457, -74], [451, -74], [446.75, -67.5], [441, -60], [433.75, -51.5], [425, -42], [414.62, -32.25], [402.5, -23], [388.62, -14.25], [373, -6], [355.38, 1], [335.5, 6], [313.38, 9], [289, 10]], [[324, -99], [345.56, -100.53], [365.25, -105.12], [383.06, -112.78], [399, -123.5], [413.06, -136.59], [425.25, -151.38], [435.56, -167.84], [444, -186], [450.56, -205.19], [455.25, -224.75], [458.06, -244.69], [459, -265], [458.06, -285.31], [455.25, -305.25], [450.56, -324.81], [444, -344], [435.56, -362.16], [425.25, -378.62], [413.06, -393.41], [399, -406.5], [383.06, -417.22], [365.25, -424.88], [345.56, -429.47], [324, -431], [302.41, -429.47], [282.62, -424.88], [264.66, -417.22], [248.5, -406.5], [234.22, -393.41], [221.88, -378.62], [211.47, -362.16], [203, -344], [196.44, -324.81], [191.75, -305.25], [188.94, -285.31], [188, -265], [188.94, -244.69], [191.75, -224.75], [196.44, -205.19], [203, -186], [211.47, -167.84], [221.88, -151.38], [234.22, -136.59], [248.5, -123.5], [264.66, -112.78], [282.62, -105.12], [302.41, -100.53], [324, -99]]], advance: 662 }, "?": { contours: [[[230, -207], [230, -240], [231.19, -262.19], [234.75, -282.75], [240.69, -301.69], [249, -319], [270.25, -349.88], [296, -376.5], [351.5, -423], [376.88, -445.88], [398, -470.5], [406.31, -483.78], [412.25, -498.12], [415.81, -513.53], [417, -530], [414.84, -552.28], [408.37, -572.12], [397.59, -589.53], [382.5, -604.5], [364.47, -616.53], [344.88, -625.12], [323.72, -630.28], [301, -632], [285.72, -631.16], [270.88, -628.62], [256.47, -624.41], [242.5, -618.5], [229.41, -610.84], [217.62, -601.38], [207.16, -590.09], [198, -577], [190.56, -562], [185.25, -545], [182.06, -526], [181, -505], [52, -505], [54.28, -544.72], [61.12, -580.88], [72.53, -613.47], [88.5, -642.5], [108.09, -668], [130.38, -690], [155.34, -708.5], [183, -723.5], [212.38, -735.09], [242.5, -743.38], [273.38, -748.34], [305, -750], [337.84, -748.34], [369.38, -743.38], [399.59, -735.09], [428.5, -723.5], [455.34, -708.88], [479.38, -691.5], [500.59, -671.38], [519, -648.5], [533.88, -623.09], [544.5, -595.38], [550.88, -565.34], [553, -533], [551.78, -508.47], [548.12, -485.88], [542.03, -465.22], [533.5, -446.5], [511.88, -413.25], [486, -384.5], [457.88, -359.12], [429.5, -336], [403.38, -313.88], [382, -291.5], [373.69, -279.84], [367.75, -267.38], [364.19, -254.09], [363, -240], [363, -207], [230, -207]], [[297, 10], [281.25, 8.62], [267, 4.5], [254.25, -2.38], [243, -12], [233.81, -23.56], [227.25, -36.25], [223.31, -50.06], [222, -65], [223.31, -79.91], [227.25, -93.62], [233.81, -106.16], [243, -117.5], [254.25, -126.91], [267, -133.62], [281.25, -137.66], [297, -139], [312.34, -137.66], [326.38, -133.62], [339.09, -126.91], [350.5, -117.5], [359.91, -106.16], [366.62, -93.62], [370.66, -79.91], [372, -65], [370.66, -50.06], [366.62, -36.25], [359.91, -23.56], [350.5, -12], [339.09, -2.38], [326.38, 4.5], [312.34, 8.62], [297, 10]]], advance: 605 }, ".": { contours: [[[159, 10], [142.75, 8.53], [128, 4.12], [114.75, -3.22], [103, -13.5], [93.38, -25.78], [86.5, -39.12], [82.38, -53.53], [81, -69], [82.38, -84.44], [86.5, -98.75], [93.38, -111.94], [103, -124], [114.75, -134.06], [128, -141.25], [142.75, -145.56], [159, -147], [175.28, -145.56], [190.12, -141.25], [203.53, -134.06], [215.5, -124], [225.34, -111.94], [232.38, -98.75], [236.59, -84.44], [238, -69], [236.59, -53.12], [232.38, -38.5], [225.34, -25.12], [215.5, -13], [203.53, -2.94], [190.12, 4.25], [175.28, 8.56], [159, 10]]], advance: 319 } };

  // scene.ts
  var paper = "#F7F6F2";
  var ink = "#141416";
  var violet = "#6D28D9";
  var tint = "#E8DDF9";
  var light = "#F1EAF9";
  var trim = "#D7C8E8";
  var mute = "#595264";
  var white = "#FFFDFA";
  var dark = "#29164B";
  var n = (v) => Number(v.toFixed(3));
  var xy = ([x, y]) => `${n(x)} ${n(y)}`;
  var move = (x, y = 0) => `translate(${n(x)} ${n(y)})`;
  var g = (s, tx = "", a = 1) => a < 1e-3 || !s ? "" : `<g transform="${tx}" opacity="${n(a)}">${s}</g>`;
  var path2 = (d, fill, stroke = "none", w = 1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  var line = (d, c = ink, w = 2) => path2(d, "none", c, w);
  var rect = (x, y, w, h, r, c, s = "none", sw = 2) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
  var dot = (x, y, r, c = ink) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"/>`;
  var ellipse = (x, y, rx, ry, c) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  var type = (s, x, y, size, c = ink, anchor = "start", spacing = 0) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${c}" text-anchor="${anchor}" letter-spacing="${spacing}">${s}</text>`;
  var eyebrow = (s, x, y) => type(s, x, y, 18, violet, "start", 2.2);
  var arrow = (x, y, c = violet) => g(line("M-13 0H13m-8-8 8 8-8 8", c, 2.6), move(x, y));
  var hatch = (x, y, count, pitch, len) => Array.from({ length: count }, (_, i) => line(`M${x + i * pitch} ${y}l-6 ${len}`, trim, 1.2)).join("");
  var slotted = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${light}" stroke="${violet}" stroke-width="1.7" stroke-dasharray="5 7"/>`;
  var cupShell = [[
    [-25, -16],
    [19, -16],
    [24, -13],
    [23, 2],
    [17, 17],
    [11, 22],
    [-13, 22],
    [-21, 15],
    [-25, 3]
  ], [[22, -12], [33, -13], [40, -8], [41, 1], [38, 9], [30, 13], [22, 13], [22, 6], [30, 6], [34, 2], [34, -4], [30, -6], [23, -5]]];
  var trainShell = [[
    [-27, -16],
    [-21, -23],
    [20, -23],
    [27, -16],
    [27, 14],
    [19, 23],
    [-19, 23],
    [-27, 14]
  ], box(-17, -12, 34, 14), circle([-13, 11], 3.5, 14), circle([13, 11], 3.5, 14)];
  var atlas = readGlyphAtlas(lesson_outlines_default);
  function outlines2(s, cx, baseline, size) {
    const w = [...s].reduce((sum, ch) => sum + (ch === " " ? 260 : atlas[ch].advance), 0) * size / 1e3;
    return typeset(s, cx - w / 2, baseline - 0.735 * size, w, 0.735 * size, { atlas }).flatMap((c) => c.contours);
  }
  var shapeMove = (parts, p) => parts.map((contour2) => contour2.map((v) => add(v, p)));
  var transforms = [
    prepareReverseMorph(clock, {
      source: shapeMove(cupShell, coffeeDock),
      glyph: outlines2(examples[0].tail, cafe + 270, 402, 43),
      timing: { start: "coffee-dock", lock: "coffee-read" }
    }),
    prepareReverseMorph(clock, {
      source: shapeMove(trainShell, signDock),
      glyph: outlines2(examples[1].tail, station + 270, 401, 50),
      timing: { start: "station-dock", lock: "station-read" }
    }),
    prepareReverseMorph(clock, {
      source: [box(help + 200, 535, 52, 16)],
      glyph: outlines2(examples[2].tail, help + 253, 396, 58),
      timing: { start: "help-release", lock: "help-read" }
    })
  ];
  var returns = [
    prepareReverseMorph(clock, {
      source: outlines2(examples[0].tail, cafe + 270, 402, 43),
      glyph: shapeMove(cupShell, coffeeDock),
      timing: { start: "coffee-read", lock: "coffee-return" }
    }),
    prepareReverseMorph(clock, {
      source: outlines2(examples[1].tail, station + 270, 401, 50),
      glyph: shapeMove(trainShell, [station + 270, 510]),
      timing: { start: "station-read", lock: "sign-return" }
    })
  ];
  var contour = (contours, c = violet) => `<path fill="${c}" fill-rule="evenodd" d="${path(contours)}"/>`;
  function cup(p, steam, solid = 0) {
    const art = contour(cupShell, violet) + ellipse(-3, -16, 22, 5, dark) + g(ellipse(-3, -17, 19, 3, white) + line("M-17 4Q-5 12 7 5", white, 2.3), "", 1 - solid) + g(line("M-14-30q-8-8 0-15t0-12M3-30q-8-8 0-15t0-12", violet, 2.2), "", steam * (1 - solid));
    return g(art, move(...p));
  }
  function train(p, scale2 = 1, c = violet) {
    return g(contour(trainShell, c) + line("M-13 22l-7 7m33-7 7 7", c, 3), move(...p) + ` scale(${scale2})`);
  }
  function gear(x, y, r, a, c) {
    const teeth = Array.from({ length: 12 }, (_, i) => `<rect x="-4.5" y="${-r - 6}" width="9" height="11" rx="2" fill="${c}" transform="rotate(${i * 30})"/>`).join("");
    return g(teeth + dot(0, 0, r, c) + dot(0, 0, r * 0.7, white) + dot(0, 0, r * 0.45, c) + line(`M0 ${-r * 0.72}V${r * 0.72}M${-r * 0.72} 0H${r * 0.72}`, c, r * 0.18) + dot(0, 0, 4, white), move(x, y) + ` rotate(${a})`);
  }
  function conveyor(f, offset, wordAlpha = 1) {
    const jam = pulse(f, at("gear-jam") - 1, at("gear-jam") + 2, at("gear-jam") + 4, at("gear-jam") + 10);
    const phase2 = (Math.min(f, 55) / 55) ** 1.65;
    const shake = jam * Math.sin(f * 2.3) * 3;
    const lever = leverTip(f);
    const active = 1 - ease(f, at("lever-off") - 4, at("lever-off") + 4);
    const tileData = [["I'd", 0, 54], ["like", 1, 57], ["a", 2, 38], ["coffee", 3, 80]];
    const tiles = tileData.map(([word, i, w]) => {
      const x = [230, 289, 340, 406][i] + phase2 * (15 - 9 * i) + shake;
      const y = 503 + phase2 * [5, -14, -2, -12][i] + (1 - active) * (i === 3 ? -48 : 13);
      const a = phase2 * [12, -19, 20, -11][i] + jam * 12 + Math.sin(Math.min(f, 55) * 0.17 + i * 0.8) * 9 * pulse(f, 0, 15, 42, 55);
      return g(
        rect(-w / 2, -20, w, 40, 7, i === 3 ? tint : white, ink, 2) + type(word, 0, 8, 22, ink, "middle"),
        move(x, y) + ` rotate(${a})`,
        i === 3 ? 1 - ease(f, 91, 112) : 1
      );
    }).join("");
    return g(
      rect(201, 526, 221, 77, 22, light, ink, 2.5) + rect(211, 537, 201, 51, 18, white, ink, 2) + line("M229 603l-13 101m181-101 13 101", ink, 4) + line("M208 651h207", trim, 3) + gear(252, 563, 17, phase2 * 325, violet) + gear(289, 562, 12, -phase2 * 440, violet) + gear(322, 563, 16, phase2 * 312, violet) + gear(368, 561, 23, -phase2 * 226, violet) + line("M234 528H398m-163 71h163", ink, 3) + dot(212, 607, 15, white) + dot(212, 607, 11, ink) + line(`M212 607L${xy(lever)}`, ink, 6) + dot(...lever, 10, violet) + dot(398, 614, 7, active > 0.2 ? violet : trim) + tiles + g(line("M292 458l-6-17m26 15 7-15m7 25 16-8", violet, 3.4), move(shake), jam) + g(eyebrow("WORD BY WORD", 57, 408), "", 1 - ease(f, 83, 107)),
      move(offset)
    );
  }
  function intro(f, origin) {
    const fade = 1 - ease(f, 91, 115);
    return g(type("Build Sentences", 56, 151, 21, mute) + type("Without Translating", 56, 180, 21, mute) + g(type("STILL TRANSLATING", 54, 264, 38) + type("EVERY WORD?", 53, 321, 58, violet) + line("M56 338q64-9 161-2", violet, 3), move(0, -12 * (1 - fade)), fade), move(origin));
  }
  var lift = (f, i) => {
    const dock = [at("coffee-dock"), at("station-dock"), at("help-release")][i];
    const read = [at("coffee-read"), at("station-read"), at("help-read")][i];
    return [112, 116, 132][i] * ease(f, dock, read);
  };
  function cafeSet(f) {
    const board = ease(f, 141, 160);
    const linger = 1 - ease(f, 306, 327);
    return g(
      path2("M259 649V475a97 97 0 0 1 194 0v174Z", light, trim, 1.7) + line("M269 581h171m-91-173v172", trim, 1.4) + ellipse(396, 465, 31, 31, tint) + rect(307, 605, 204, 122, 11, light, trim) + rect(332, 622, 178, 92, 8, white, trim) + hatch(344, 637, 14, 11, 59) + rect(282, 593, 240, 16, 5, white, ink, 2) + eyebrow("ORDERING COFFEE", 63, 179) + g(
        rect(55, 322, 428, 225, 17, white, tint, 2) + line("M72 414h395", trim, 1.5) + line("M79 352h26m-26 9h17", trim, 1.8) + g(slotted(108, 469, 325, 58), "", 1 - ease(f, at("coffee-dock"), at("coffee-read"))),
        move(0, mix2(36, 0, board) - lift(f, 0)),
        board * linger
      ),
      move(cafe),
      pulse(f, 103, 133, 323, 344)
    );
  }
  function stationSet(f) {
    const board = ease(f, 356, 377);
    const linger = 1 - ease(f, 509, 525);
    return g(
      line("M55 723V518Q55 460 117 460H440q43 0 43 48v215M434 616h50M55 616h52", trim, 2) + rect(63, 630, 45, 97, 0, light) + rect(443, 630, 37, 97, 0, light) + g(line("M361 489h62m-62 13h49M415 450v-19", trim, 2) + train([387, 468], 0.52, violet), "", 1 - ease(f, 371, 383)) + eyebrow("LOOKING FOR THE STATION", 61, 174) + g(
        line("M112 286v42m317-42v42", trim, 3) + rect(58, 321, 424, 229, 14, white, tint, 2) + line("M79 350h26m-26 9h17", trim, 1.8) + line("M80 421h381", trim, 1.5) + g(slotted(119, 468, 302, 62), "", 1 - ease(f, at("station-dock"), at("station-read"))),
        move(0, -26 * (1 - board) - lift(f, 1)),
        board * linger
      ),
      move(station),
      pulse(f, 320, 345, 507, 529)
    );
  }
  function destination(f) {
    const p = directionSign(f);
    const open = ease(f, at("sign-return"), at("sign-return") + 17);
    const ping = pulse(f, at("point"), at("point") + 7, at("point") + 16, at("point") + 31);
    const look = 1 - ease(f, 726, 747);
    return g(
      g(line("M17 23v178m-14 0h28", trim, 4), "", open) + g(
        path2("M-70-28H42l33 28-33 28H-70q-9 0-9-9v-38q0-9 9-9Z", tint, violet, 2.2) + arrow(49, 0) + train([-39, 0], 0.66) + type("STATION", -17, 4, 10.5, violet, "start", 0.6),
        `scale(${n(mix2(0.33, 1, open))})`,
        open
      ) + g(line("M-30-37l-5-9m27 6v-13m22 16 5-9", violet, 2), "", ping),
      move(...p),
      look
    );
  }
  function helpSet(f) {
    const a = pulse(f, 534, 552, 724, 749);
    const bubble = ease(f, 548, 564);
    const ux = ease(f, at("help-grip"), at("help-release"));
    const recoil = pulse(f, at("help-release"), 604, 606, 618);
    const h = riseRibbon(f, ux, recoil);
    return g(
      path2("M337 712V565q0-39 42-39h72q35 0 35 37v149Z", light) + line("M342 711V566q0-35 39-35h71q31 0 31 30v150", trim, 2) + eyebrow("ASKING FOR DIRECTIONS", 57, 149) + g(
        path2(
          "M71 316H436q20 0 20 20v186q0 20-20 20H202l-39 34 7-34H71q-20 0-20-20V336q0-20 20-20Z",
          white,
          tint,
          2
        ) + line("M76 345h26m-26 9h17", trim, 1.8) + line("M72 432h361", trim, 1.5),
        move(0, 16 * (1 - bubble) - lift(f, 2)),
        bubble
      ) + h,
      move(help),
      a
    );
  }
  function riseRibbon(f, u, recoil) {
    if (f >= at("help-read")) return "";
    const grip = ribbonGrip(f);
    const alpha = 1 - ease(f, at("help-release"), at("help-release") + 10);
    const x = grip[0] - help;
    return g(path2(`M155 509Q${175 + u * 18} ${509 - u * 7} ${x} ${grip[1] - 7}
    L${x + 2} ${grip[1] + 7}Q${179 + u * 14} ${541 + u * 7 + recoil * 18} 155 526Z`, tint, violet, 1.6) + dot(x, grip[1], 7, violet) + line("M167 515h17", violet, 1.7), "", alpha);
  }
  function lesson(f, index) {
    const x = [cafe + 270, station + 270, help + 253][index], start = [141, 356, 550][index];
    const y = [398, 402, 409][index], size = [48, 46, 39][index];
    const begin = [at("coffee-dock"), at("station-dock"), at("help-release")][index];
    const ready = [at("coffee-read"), at("station-read"), at("help-read")][index];
    const back = [283, 490, 714][index], end = [at("coffee-return"), at("sign-return"), 729][index];
    if (f < start || f > end) return "";
    const prefixA = pulse(f, start, start + 19, end - 14, end);
    const prefix = type(f < begin ? examples[index].chunk : examples[index].prefix, x, y, index === 2 && f < begin ? 34 : size, ink, "middle");
    const a = ease(f, begin - 2, ready);
    const desc = `<g role="img" aria-label="${examples[index].full}">`;
    let completion = "";
    if (f >= begin && f < ready) completion = contour(transforms[index](f).contours);
    if (f >= ready && f < back) completion = type(examples[index].tail, x, [402, 401, 396][index], [43, 50, 58][index], violet, "middle");
    if (f >= back && index < 2) {
      const lock = [at("coffee-return"), at("sign-return")][index];
      const inverseFrame = mix2(ready, lock, ease(f, back, lock));
      completion = contour(returns[index](inverseFrame).contours);
    }
    if (f >= back && index === 2) completion = g(type(examples[index].tail, x, 396, 58, violet, "middle"), move(0, -9 * ease(f, back, end)), 1 - ease(f, back, end));
    return (f >= ready ? desc : "") + g(prefix, move(0, 18 * (1 - prefixA) - lift(f, index)), prefixA) + g(completion, "", index === 2 ? Math.max(0.65, a) : 1) + (f >= ready ? "</g>" : "");
  }
  function hose(limb2, flex) {
    const { origin, joint, end } = limb2;
    const anchors = [origin, joint, end];
    const length = distance(origin, joint) + distance(joint, end);
    const cut = Math.min(0.036 + 0.25 * flex, hose_default.budget * length / Math.max(length - distance(origin, end), 1e-5));
    const v = hose_default.weights.map((row) => xy([0, 1].map((axis) => row.reduce((sum, [a, b], j) => sum + (a + b * cut) * anchors[j][axis], 0))));
    return `M${v[1]}C${v.slice(2, 5).join(" ")}C${v.slice(5, 8).join(" ")}C${v.slice(8, 11).join(" ")}`;
  }
  function actor(pose, face2, flex, shirt = tint, point2 = 0) {
    const r = solveCharacter(pose, 1), D = geometry;
    const stroke = D.stroke * pose.scale;
    return ellipse(pose.root[0], FLOOR + 4, 53, 4, light) + [...r.legs, r.arms[0]].map((limb2, i) => line(hose(limb2, i === 2 ? flex * 0.6 : 0), ink, stroke)).join("") + g(
      path2(D.torso, shirt, ink, D.stroke) + line(D.collar, ink, 5),
      move(...r.pelvis) + ` rotate(${pose.lean}) scale(${pose.scale}) translate(0 -210)`
    ) + line(hose(r.arms[1], flex), ink, stroke) + g(line("M-2 1l12-8", ink, 3.3), move(...r.arms[1].end), point2) + `<circle cx="${r.head[0]}" cy="${r.head[1]}" r="${D.radius * pose.scale}" fill="${D.headFill}" stroke="${ink}" stroke-width="${stroke}"/>` + renderFaceSvg(pose, face2);
  }
  function bookmarkPath(fill, stroke) {
    return path2("M-19-28h38v57L0 15l-19 14Z", fill, stroke, 2.5);
  }
  function recapSet(f) {
    const a = pulse(f, 736, 750, 863, 884);
    const acted = ease(f, 807, at("bookmark"));
    const fold = ease(f, 847, 887);
    const symbols = [
      line("M-18 0q18-24 36 0q-18 24-36 0Z", violet, 2.6) + dot(0, 0, 5, violet),
      rect(-18, -12, 36, 24, 5, "none", violet, 2.6) + line("M-7 0h14", violet, 2.6),
      path2("M-20-12h40v24H0l-9 8 2-8h-13Z", "none", violet, 2.6)
    ];
    const keys = ["see", "choose", "say"];
    const actions = ["SEE IT", "CHOOSE A CHUNK", "SAY IT"];
    const names = ["SITUATION", "CHUNK", "SENTENCE"];
    const xl = [109, 270, 431];
    const hand = bookmark(f);
    const tiles = names.map((label, i) => {
      const p = ease(f, at(keys[i]), at(keys[i]) + 10);
      const x = mix2(xl[i], LOOP - recap + 235 + i * 60, fold);
      const y = mix2(331, 509, fold);
      const stepDown = ease(f, at("say") + 2 + i * 2, at("say") + 7 + i * 2);
      const name = ease(f, at("say") + 8 + i * 2, at("say") + 16 + i * 2);
      const title = g(type(label, 0, 20, 17, ink, "middle", 0.3) + rect(-65, -5, 130, 37, 7, "none", violet, 1.4), "", p * name);
      return g(
        rect(-70, -50, 140, 117, 13, white, tint, 2) + g(symbols[i], move(0, -25), p) + title + g(type(actions[i], 0, mix2(17, 49, stepDown), 14, mute, "middle", 0.25), "", p * (1 - fold)),
        move(x, y) + ` rotate(${n(fold * [8, -9, 13][i])}) scale(${n(1 - 0.54 * fold)})`,
        p * (1 - ease(f, 863, 876))
      );
    }).join("");
    const saved = ease(f, at("bookmark"), at("bookmark") + 11);
    const callout = pulse(f, 785, 802, 853, 869);
    return g(
      eyebrow("SPEAKING PRACTICE", 57, 176) + g(line("M51 330h435", trim, 3) + arrow(189, 330) + arrow(351, 330), "", 1 - fold) + tiles + g(rect(56, 207, 423, 56, 10, dark) + type("SAVE THIS SPEAKING TRICK!", 268, 242, 23, white, "middle"), move(0, -12 * (1 - callout)), callout) + g(line("M258 583h57m-50 7h41", trim, 2), "", callout) + g(
        bookmarkPath(acted > 0.72 ? violet : white, violet) + g(line("M-8-3l6 6L10-9", white, 2.5), "", saved),
        move(hand[0] - recap + 17, hand[1]) + ` rotate(${n(-12 * (1 - acted))})`,
        callout
      ),
      move(recap),
      a
    );
  }
  function renderFrame(f) {
    const state = composition.sample(f);
    const { center: center3, scale: scale2 } = state.camera;
    const offset = f > 820 ? LOOP : 0;
    const hookFrame = f > 820 ? 0 : f;
    const view = [270 - center3[0] * scale2, 480 - center3[1] * scale2];
    const [cupState, trainState] = state.objects;
    const isCup = f < at("coffee-dock") || f > at("coffee-return") && f <= 336;
    const isToken = f >= 357 && f < at("station-dock");
    const helperState = helper(f);
    const flex = pulse(f, 53, 64, 85, 104) * 0.85 + pulse(f, 565, 584, 599, 613) * 0.72;
    const floor = line(`M${center3[0] - 330} ${FLOOR}h660`, trim, 2) + line(`M${Math.floor((center3[0] - 340) / 50) * 50} 771h700`, light, 2) + hatch(Math.floor((center3[0] - 315) / 50) * 50, 733, 14, 50, 11);
    const introShow = f <= 132 || f >= 842;
    const props = [
      introShow ? conveyor(hookFrame, offset, offset ? ease(f, 874, 891) : 1) : "",
      cafeSet(f),
      stationSet(f),
      helpSet(f),
      recapSet(f),
      introShow ? g(intro(hookFrame, offset), "", offset ? ease(f, 859, 885) : 1) : "",
      f >= at("sign-return") && f < 748 ? destination(f) : "",
      isCup ? g(cup(
        cupState.position,
        0.77 + 0.18 * Math.sin(2 * Math.PI * f / 32),
        ease(f, at("coffee-dock") - 8, at("coffee-dock")) * (1 - ease(f, at("coffee-return"), at("coffee-return") + 8))
      ), "", 1 - ease(f, 326, 337)) : "",
      f >= 842 ? cup([LOOP + 420, 458], 0.77 + 0.18 * Math.sin(2 * Math.PI * (f - 900) / 32)) : "",
      isToken ? g(train(trainState.position), "", ease(f, 357, 371)) : "",
      lesson(f, 0),
      lesson(f, 1),
      lesson(f, 2)
    ].join("");
    return `<svg width="1080" height="1920" viewBox="0 0 540 960" aria-label="Build sentences without translating">
  ${rect(0, 0, 540, 960, 0, paper)}
  ${g(
      floor + props + g(actor(helperState.pose, helperState.expression, 0.03, "#EFE6CF", helperState.turn), "", pulse(f, 534, 553, 731, 749)) + actor(state.character.pose, state.character.expression, flex),
      move(...view) + ` scale(${scale2})`
    )}</svg>`;
  }

  // hyperframes.ts
  var stage = document.getElementById("world");
  if (!stage) throw new Error("Missing stage");
  var playhead = 0;
  function render(time) {
    playhead = time;
    const frame = Math.max(0, Math.min(FRAMES - 1, Math.round(time * FPS)));
    if (stage.dataset.frame === String(frame)) return;
    stage.innerHTML = renderFrame(frame);
    stage.dataset.frame = String(frame);
  }
  var timeline = {
    duration: () => FRAMES / FPS,
    totalDuration: () => FRAMES / FPS,
    seek(time) {
      render(time);
      return this;
    },
    time(time) {
      return time === void 0 ? playhead : this.seek(time);
    },
    totalTime(time) {
      return this.time(time);
    },
    pause() {
      return this;
    }
  };
  Object.assign(window, { __timelines: { ...Reflect.get(window, "__timelines"), "build-sentences": timeline } });
  render(0);
})();
