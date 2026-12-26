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
    const { root: root2, scale, lean, crouch } = p;
    const pelvis = point(root2[0], root2[1] - (108 - crouch) * scale);
    const toWorld = ([x, y]) => {
      const r = rotate([x * scale, (y - design.pelvisY) * scale], deg(lean));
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
  var step = (f, a, b, ease2 = smooth) => ease2(clamp((f - a) / (b - a)));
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
    const { x, y, rotation, scale } = headAttachment(pose);
    const cx = v.gaze * 0.78, cy = 20, w = v.mouthWidth, open = v.opening > 0.1;
    const mouth = "M" + (cx - w) + " " + cy + " Q" + cx + " " + (cy + v.curve - v.opening) + " " + (cx + w) + " " + cy + (open ? " Q" + cx + " " + (cy + v.curve + v.opening * 1.5) + " " + (cx - w) + " " + cy + "Z" : "");
    const eyes = [v.gaze - v.spread, v.gaze + v.spread].map((g) => '<ellipse cx="' + g + '" cy="-8" rx="' + v.eyeWidth + '" ry="' + v.eyeHeight + '" fill="' + geometry.ink + '"/>').join("");
    return '<g transform="translate(' + x + " " + y + ") rotate(" + rotation + ") scale(" + scale + ')">' + eyes + '<path d="' + mouth + '" fill="' + (open ? geometry.ink : "none") + '" stroke="' + geometry.ink + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }

  // ../character-system/v1/events.ts
  function createMotionClock(fps2, definitions) {
    if (!Number.isFinite(fps2) || fps2 <= 0) throw new RangeError("FPS must be finite and positive");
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
    return Object.freeze({ fps: fps2, ordered, event, frame, occurred: (id, f) => f >= frame(id) });
  }
  function soundCues(clock2, sampleRate = 48e3) {
    if (!Number.isInteger(sampleRate) || sampleRate <= 0) throw new RangeError("Invalid sample rate");
    return clock2.ordered.flatMap((event) => event.sfx ? [{
      event: event.id,
      frame: event.frame,
      seconds: event.frame / clock2.fps,
      startSample: Math.round(event.frame * sampleRate / clock2.fps),
      sfx: event.sfx
    }] : []);
  }

  // ../character-system/v1/contacts.ts
  function localPoint(surface2, [x, y]) {
    const theta = surface2.rotation * Math.PI / 180, sin = Math.sin(theta), cos = Math.cos(theta);
    return [surface2.origin[0] + x * cos - y * sin, surface2.origin[1] + x * sin + y * cos];
  }
  function surfaceFoot(surface2, local, soleRadius) {
    return (frame) => {
      const state = surface2(frame);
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
      const key = keys[i], rise = key.riseFraction ?? 0.88, clearance = key.clearance ?? 0;
      if (!key.id || !Number.isFinite(key.land) || !Number.isFinite(clearance) || clearance < 0 || !(rise > 0 && rise <= 1) || i > 0 && (key.liftOff === void 0 || !Number.isFinite(key.liftOff) || key.liftOff < keys[i - 1].land || key.liftOff >= key.land)) {
        throw new Error("Invalid footfall " + key.id);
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
  function reachablePelvisY(x, preferred, lean, feet, scale) {
    const theta = lean * Math.PI / 180;
    return Math.max(preferred, ...feet.map(([fx, fy], side) => {
      const anchor = geometry.hips[side][0] * scale.factor;
      const reach = (boneLengths.legs[side][0] + boneLengths.legs[side][1]) * scale.factor * 0.993;
      return fy - anchor * Math.sin(theta) - Math.sqrt(Math.max(0, reach ** 2 - (fx - x - anchor * Math.cos(theta)) ** 2));
    }));
  }
  function poseAtPelvis(x, y, lean, feet, hands, scale = defaultScale, head = -lean * 0.3, footTilt = [0, 0]) {
    return { root: [x, y + 108 * scale.factor], scale: scale.factor, crouch: 0, lean, head, feet, hands, footTilt, profile: true };
  }
  function armSwing(x, y, cycle, amount = 1, scale = defaultScale) {
    const k = scale.factor / defaultScale.factor;
    return [[x + (-14 - 16 * cycle * amount) * k, y + (-20 + 7 * cycle) * k], [x + (18 + 20 * cycle * amount) * k, y + (-21 - 8 * cycle) * k]];
  }
  function createGroundedController(config) {
    const { feet, rootX, preferredPelvis, lean, head, scale = defaultScale, reachEnvelope } = config;
    if (reachEnvelope && (!Number.isInteger(reachEnvelope.lookFrames) || reachEnvelope.lookFrames < 1 || !Number.isFinite(reachEnvelope.maxChangePerFrame) || reachEnvelope.maxChangePerFrame <= 0)) {
      throw new RangeError("Invalid reach envelope");
    }
    const bound = (f) => {
      const pair = [feet[0](f).point, feet[1](f).point];
      return reachablePelvisY(rootX(f), preferredPelvis(f), lean(f), pair, scale);
    };
    return (f) => {
      const x = rootX(f), angle = lean(f), left = feet[0](f), right = feet[1](f);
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

  // ../continuous-motion-composer/v1/composer.ts
  function createComposer(config) {
    const { clock: clock2, frames: frames2, actions, objects } = config;
    if (!Number.isInteger(frames2) || frames2 < 2 || !actions.length || clock2.frame(actions[0].event) !== 0) throw new Error("Invalid composition range");
    if (clock2.ordered.some((event) => event.frame >= frames2)) throw new Error("An event falls outside the composition");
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
    for (const event of clock2.ordered) eventsByFrame.set(event.frame, [...eventsByFrame.get(event.frame) ?? [], event]);
    function sample(frame) {
      if (!Number.isInteger(frame) || frame < 0 || frame >= frames2) throw new RangeError("Frame outside composition");
      const state = character(frame), prev = character(Math.max(0, frame - 1)).pose.root;
      const root2 = state.pose.root;
      const objectStates = objects.map((object) => object(frame));
      if (new Set(objectStates.map((object) => object.id)).size !== objectStates.length) throw new Error("Duplicate object identity");
      const index = actions.findLastIndex((a) => frame >= clock2.frame(a.event));
      const action = actions[index];
      const next = actions[index + 1];
      return { frame, events: eventsByFrame.get(frame) ?? [], character: {
        ...state,
        root: root2,
        velocity: [root2[0] - prev[0], root2[1] - prev[1]],
        facing: config.facing?.(frame) ?? "right",
        expression: config.face(frame),
        action: action.id,
        entered: frame === clock2.frame(action.event),
        completes: next ? clock2.frame(next.event) - 1 : frames2 - 1
      }, objects: objectStates, camera: config.camera(frame, { root: root2, objects: objectStates }) };
    }
    return { frames: frames2, clock: clock2, sample, handoffs, cues: soundCues(clock2) };
  }
  function cameraTrack(keys) {
    if (keys.scale.some(([, value]) => value <= 0)) throw new RangeError("Camera scale must be positive");
    const log = keys.scale.map(([frame, value]) => [frame, Math.log(value)]);
    return (frame) => ({
      center: [flow(frame, keys.x), flow(frame, keys.y)],
      scale: Math.exp(flow(frame, log))
    });
  }

  // motion.ts
  var fps = 30;
  var frames = 750;
  var floor = 682;
  var clock = createMotionClock(fps, [
    { id: "question", kind: "speech", frame: 0 },
    { id: "freeze", kind: "reaction", frame: 32, sfx: ["tension", 0.24, 0.13, -0.15] },
    { id: "scatter", kind: "motion", frame: 73, sfx: ["sweep", 0.28, 0.16, -0.2] },
    { id: "collision", kind: "impact", frame: 104, sfx: ["click.wav", 0.1, 0.17, 0.25] },
    { id: "interrupt", kind: "impact", frame: 124, sfx: ["thud", 0.15, 0.13, 0.12] },
    { id: "starter", kind: "assembly", frame: 150, sfx: ["snap.wav", 0.15, 0.17, 0] },
    { id: "reach", kind: "contact", frame: 213, sfx: ["pop.wav", 0.12, 0.14, -0.19] },
    { id: "work", kind: "speech", frame: 239 },
    { id: "case-click", kind: "transform", frame: 269, sfx: ["click.wav", 0.16, 0.15, -0.18] },
    { id: "set-case", kind: "contact", frame: 325, sfx: ["thud", 0.18, 0.16, 0.05] },
    { id: "home-starter", kind: "assembly", frame: 345 },
    { id: "home", kind: "speech", frame: 362 },
    { id: "roof-close", kind: "transform", frame: 396, sfx: ["rubber", 0.25, 0.15, -0.23] },
    { id: "door-shut", kind: "impact", frame: 431, sfx: ["thud", 0.16, 0.13, -0.26] },
    { id: "friend-starter", kind: "assembly", frame: 463 },
    { id: "friend", kind: "speech", frame: 484 },
    { id: "meet", kind: "contact", frame: 540, sfx: ["snap.wav", 0.14, 0.15, 0.05] },
    { id: "release", kind: "expression", frame: 572, sfx: ["sweep", 0.36, 0.11, 0.04] },
    { id: "recap", kind: "speech", frame: 603, sfx: ["chime.wav", 0.63, 0.14, -0.05] },
    { id: "smile", kind: "expression", frame: 705 }
  ]);
  var at = clock.frame;
  var ease = phase;
  var flow2 = flow;
  var pulse = (f, a, b, c, d) => ease(f, a, b) * (1 - ease(f, c, d));
  var mix2 = (a, b, u) => a + (b - a) * u;
  function placement(scale, id, land, x, liftOff, clearance = 0) {
    return { id, land, liftOff, clearance, anchor: floorFoot(x, floor, scale.soleRadius) };
  }
  var size = createScale(0.91);
  var step2 = (id, land, x, liftOff, clearance = 0) => placement(size, id, land, x, liftOff, clearance);
  var learner = createGroundedController({
    scale: size,
    feet: [
      createFootTrack([
        step2("L-start", 0, 223),
        step2("L-make-room", 182, 141, 154, 8),
        step2("L-home", 381, 236, 353, 8),
        step2("L-meet", 506, 172, 483, 7)
      ]),
      createFootTrack([
        step2("R-start", 0, 282),
        step2("R-make-room", 211, 198, 182, 8),
        step2("R-home", 356, 288, 326, 9),
        step2("R-meet", 531, 239, 506, 7)
      ])
    ],
    rootX: (f) => flow2(f, [
      [0, 251],
      [31, 251],
      [65, 246],
      [148, 247],
      [181, 210],
      [211, 174],
      [316, 174],
      [353, 219],
      [383, 266],
      [470, 266],
      [504, 233],
      [534, 206],
      [749, 206]
    ]),
    preferredPelvis: (f) => floor - 101 + flow2(f, [
      [0, 0],
      [28, 0],
      [43, 6],
      [64, 3],
      [111, 3],
      [151, 0],
      [184, -1],
      [211, 0],
      [327, 0],
      [356, -1],
      [382, 0],
      [469, 0],
      [507, -1],
      [533, 0],
      [550, 0],
      [570, 2],
      [595, 0],
      [749, 0]
    ]),
    lean: (f) => flow2(f, [
      [0, 0],
      [21, 0],
      [41, -7],
      [62, -3],
      [102, 3],
      [121, 6],
      [145, 0],
      [178, -3],
      [211, 0],
      [270, 3],
      [320, 0],
      [350, 3],
      [380, 0],
      [408, -1],
      [467, 0],
      [501, -2],
      [533, 1],
      [542, 2],
      [573, 0],
      [749, 0]
    ]),
    head: (f) => flow2(f, [
      [0, -4],
      [19, -7],
      [40, 9],
      [62, 4],
      [98, -7],
      [122, 6],
      [149, -6],
      [201, -3],
      [240, 4],
      [299, 1],
      [332, -1],
      [388, 5],
      [421, 8],
      [469, 0],
      [511, -3],
      [542, 1],
      [598, -4],
      [749, 0]
    ]),
    hands: (f, x, y) => {
      const freeze = pulse(f, 20, 39, 58, 85);
      const retry = pulse(f, 82, 103, 107, 141);
      const caseMove = pulse(f, 191, 219, 320, 345);
      const homeLook = pulse(f, 362, 397, 413, 445);
      const steps = (pulse(f, 153, 162, 200, 214) + pulse(f, 326, 337, 371, 388) + pulse(f, 482, 490, 519, 535)) * Math.sin(f * 0.128);
      return [
        [x - 63 + 12 * steps - 10 * freeze - 8 * homeLook, y - 15 - 46 * freeze - 10 * homeLook],
        [x + 64 - 10 * steps + 14 * retry - 3 * caseMove - 13 * ease(f, 551, 567), y - 17 - 39 * freeze - 46 * retry - 46 * caseMove]
      ];
    }
  });
  function grip(f) {
    return [237 + 7 * ease(f, 213, 269) + 4 * ease(f, 291, 325), 526 + 26 * ease(f, 269, 325)];
  }
  function joinedPalm(f) {
    return [274 + 3 * ease(f, 540, 548), 513 + 4 * ease(f, 540, 553)];
  }
  var learnerController = (f) => {
    const carry = applyHandContact(learner(f), f, {
      id: "case-handle",
      hand: 1,
      anchor: grip,
      approachStart: 207,
      lockStart: at("reach"),
      releaseStart: 325,
      releaseEnd: 337
    });
    return applyHandContact(carry, f, {
      id: "meet-palm",
      hand: 1,
      anchor: joinedPalm,
      approachStart: 518,
      lockStart: at("meet"),
      releaseStart: 548,
      releaseEnd: 566
    });
  };
  var friendSize = createScale(0.82);
  var friendStep = (id, land, x, liftOff, clearance = 0) => placement(friendSize, id, land, x, liftOff, clearance);
  var friendWalk = createGroundedController({
    scale: friendSize,
    feet: [
      createFootTrack([
        friendStep("friend-L-out", 0, 503),
        friendStep("friend-L-in", 508, 375, 471, 8),
        friendStep("friend-L-meet", 536, 300, 515, 7)
      ]),
      createFootTrack([
        friendStep("friend-R-out", 0, 552),
        friendStep("friend-R-in", 518, 411, 491, 8),
        friendStep("friend-R-meet", 554, 350, 537, 7)
      ])
    ],
    rootX: (f) => flow2(f, [[0, 523], [472, 523], [496, 453], [519, 371], [537, 335], [554, 326], [749, 326]]),
    preferredPelvis: (f) => floor - 91 - pulse(f, 472, 478, 547, 554),
    lean: (f) => -3 * pulse(f, 472, 488, 530, 550),
    head: (f) => 3 * pulse(f, 488, 527, 560, 595),
    hands: (f, x, y) => [[x - 52 + 14 * ease(f, 550, 566), y - 18 - 27 * pulse(f, 502, 521, 541, 573)], [x + 53, y - 15]]
  });
  var friend = (f) => applyHandContact(friendWalk(f), f, {
    id: "friend-palm",
    hand: 0,
    anchor: joinedPalm,
    approachStart: 523,
    lockStart: at("meet"),
    releaseStart: 548,
    releaseEnd: 566
  });
  var expression = createExpressionTrack(clock, "FOCUS", [
    { event: "freeze", expression: "SURPRISED", transitionFrames: 5 },
    { event: "scatter", expression: "EFFORT", transitionFrames: 8 },
    { event: "starter", expression: "HAPPY", transitionFrames: 8 },
    { event: "work", expression: "SATISFIED", transitionFrames: 8 },
    { event: "home", expression: "NEUTRAL", transitionFrames: 9 },
    { event: "friend", expression: "HAPPY", transitionFrames: 10 },
    { event: "recap", expression: "SATISFIED", transitionFrames: 9 },
    { event: "smile", expression: "HAPPY", transitionFrames: 6 }
  ]);
  var composition = createComposer({
    frames,
    clock,
    actions: [{ id: "find-the-words", event: "question", controller: learnerController }],
    objects: [],
    face: (f) => ({
      ...expression(f),
      gaze: flow2(f, [
        [0, -8],
        [24, 0],
        [87, 13],
        [110, 8],
        [141, 5],
        [190, 8],
        [260, 9],
        [338, 6],
        [395, -11],
        [463, 2],
        [537, 13],
        [600, 5],
        [749, 5]
      ]),
      eyeHeight: expression(f).eyeHeight - 3.1 * [20, 191, 301, 435, 578, 718].reduce((blink, at2) => Math.max(blink, Math.max(0, 1 - Math.abs(f - at2) / 3)), 0)
    }),
    camera: cameraTrack({
      x: [[0, 270], [35, 267], [105, 266], [150, 270], [221, 263], [308, 263], [398, 276], [455, 270], [538, 274], [603, 270], [749, 270]],
      y: [[0, 470], [35, 461], [108, 475], [150, 468], [223, 474], [315, 474], [396, 481], [462, 476], [538, 477], [603, 475], [749, 475]],
      scale: [[0, 1], [35, 1.035], [107, 1.045], [150, 1.006], [222, 1.006], [315, 1], [398, 1.026], [462, 1], [538, 1.018], [603, 1], [749, 1]]
    })
  });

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

  // ../s3-production-pilot-02/pilot-02-1/hose.json
  var hose_default = { weights: [[[1, 0], [0, 0], [0, 0]], [[1, 0], [0, 0], [0, 0]], [[0.6666666666666666, 0.33333333333333337], [0.3333333333333333, -0.3333333333333333], [0, 0]], [[0.3333333333333333, 0.6666666666666667], [0.6666666666666666, -0.6666666666666666], [0, 0]], [[0, 1], [1, -1], [0, 0]], [[0, 0.3333333333333333], [1, -0.33333333333333326], [0, 0]], [[0, 0], [1, -0.33333333333333326], [0, 0.3333333333333333]], [[0, 0], [1, -1], [0, 1]], [[0, 0], [0.6666666666666666, -0.6666666666666666], [0.3333333333333333, 0.6666666666666667]], [[0, 0], [0.3333333333333333, -0.3333333333333333], [0.6666666666666666, 0.33333333333333337]], [[0, 0], [0, 0], [1, 0]], [[0, 0], [0, 0], [1, 0]]], budget: 0.06 };

  // scene.ts
  var paper = "#F7F6F2";
  var ink = "#141416";
  var orange = "#F0A23A";
  var rust = "#7A3D12";
  var blue = "#4169E1";
  var navy = "#2245AC";
  var tint = "#A9BDF5";
  var mist = "#E7EDFF";
  var white = "#FFFFFF";
  var fmt = (n) => Number(n.toFixed(3));
  var tr = (x, y) => `translate(${fmt(x)} ${fmt(y)})`;
  var group = (html, transform = "", alpha = 1) => alpha > 1e-3 ? `<g transform="${transform}" opacity="${fmt(alpha)}">${html}</g>` : "";
  var path2 = (d, fill = "none", stroke = ink, width = 2.5, extra = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  var box2 = (x, y, w, h, r, fill, stroke = "none", sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  var dot = (x, y, r, fill = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  var label = (copy, x, y, size2, color = ink, extra = "", key = copy) => `<text id="line-${encodeURIComponent(key).replace(/%/g, "_")}" x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size2}" ${extra}>${copy}</text>`;
  function limbLine(limb2, weight, flex = 0) {
    const anchors = [limb2.origin, limb2.joint, limb2.end];
    const length = distance(anchors[0], anchors[1]) + distance(anchors[1], anchors[2]);
    const trim = Math.min(0.034 + 0.25 * flex, hose_default.budget * length / Math.max(length - distance(anchors[0], anchors[2]), 1e-5));
    const points = hose_default.weights.map((row) => [0, 1].map((axis) => fmt(row.reduce((total, [a, b], i) => total + (a + b * trim) * anchors[i][axis], 0))).join(" "));
    return path2(`M${points[1]}C${points.slice(2, 5).join(" ")}C${points.slice(5, 8).join(" ")}C${points.slice(8, 11).join(" ")}`, "none", ink, weight);
  }
  function actor(pose, face, near, shirt, flex = 0) {
    const solved = solveCharacter(pose, near);
    const d = geometry;
    const sw = d.stroke * pose.scale;
    const body = group(
      path2(d.torso, shirt, ink, d.stroke) + path2(d.collar, "none", ink, 5),
      tr(...solved.pelvis) + ` rotate(${pose.lean}) scale(${pose.scale}) translate(0 -210)`
    );
    const head = `<circle cx="${solved.head[0]}" cy="${solved.head[1]}" r="${d.radius * pose.scale}" fill="${white}" stroke="${ink}" stroke-width="${sw}"/>`;
    return solved.legs.map((limb2) => limbLine(limb2, sw)).join("") + limbLine(solved.arms[1 - near], sw, flex * 0.65) + body + limbLine(solved.arms[near], sw, flex) + head + renderFaceSvg(pose, face);
  }
  function question(f) {
    const gone = ease(f, 97, 138);
    const returnQuestion = ease(f, 596, 610);
    const frame = path2("M-193-32H194Q208-32 208-17V10Q208 27 191 27H-150L-169 42V27H-193Q-208 27-208 11V-17Q-208-32-193-32Z", white, ink, 2.5);
    return group(frame + label("What did you do today?", 0, 7, 28), tr(251, 185 - 3 * gone), 1 - gone) + group(frame + label("What did you do today?", 0, 7, 28, ink, "", "recap-question"), tr(251, 179 + 6 * returnQuestion), returnQuestion);
  }
  function reply(f) {
    const stuck = pulse(f, 10, 23, 83, 116);
    const raise = ease(f, 28, 42);
    const bubble = path2(
      "M16 0H109Q126 0 126 17V36Q126 52 110 52H30L9 66L12 52Q0 50 0 36V17Q0 0 16 0Z",
      white,
      rust,
      2.3,
      `stroke-dasharray="${raise > 0.2 ? "6 7" : "0"}"`
    );
    const ellipsis = [0, 1, 2].map((i) => dot(59 + 14 * i, 30, 2.3 + 1.6 * pulse(f, 15 + i * 5, 20 + i * 5, 31, 50), rust)).join("");
    return group(bubble + label("I", 33, 37, 27, ink, "", "stuck-reply") + ellipsis, tr(311 - 4 * raise, 336 + 6 * raise), stuck);
  }
  var fragments = [
    { word: "I", width: 37, from: [366, 402], hit: [103, 410], end: [164, 267], angle: -15, drift: 0 },
    { word: "work", width: 89, from: [415, 389], hit: [344, 427], end: [356, 267], angle: 14, drift: 5 },
    { word: "went", width: 82, from: [395, 451], hit: [265, 307], end: [235, 267], angle: -11, drift: 3 },
    { word: "to", width: 49, from: [429, 485], hit: [380, 357], end: [306, 267], angle: 18, drift: 8 }
  ];
  function scatter(f) {
    const collect = ease(f, 124, at("starter"));
    const color = collect > 0.76 ? navy : rust;
    const fill = collect > 0.76 ? mist : "#FCE3BE";
    return fragments.map(({ word, width, from, hit, end, angle, drift }) => {
      const launch = ease(f, at("scatter") + drift, 104 + drift);
      const stall = pulse(f, 100 + drift, 105 + drift, 107 + drift, 115 + drift);
      const x = mix2(mix2(from[0], hit[0], launch) - 6 * stall, end[0], collect);
      const y = mix2(mix2(from[1], hit[1], launch) - 37 * Math.sin(Math.PI * launch) + 7 * stall, end[1], collect);
      const alpha = ease(f, 66 + drift, 75 + drift) * (1 - ease(f, 141, 146));
      return group(
        box2(-width / 2, -23, width, 46, 8, fill, color, 2) + label(word, 0, 8, 25, color),
        tr(x, y) + ` rotate(${fmt(angle * (launch + 0.15 - stall * 0.32) * (1 - collect))})`,
        alpha
      );
    }).join("");
  }
  function strokes(x, y, progress, color, radius = 30) {
    if (progress <= 0 || progress >= 1) return "";
    return group([205, 246, 296, 336].map((angle) => group(
      path2(`M${radius + progress * 10} 0h${13 * (1 - progress)}`, "none", color, 2),
      `rotate(${angle})`
    )).join(""), tr(x, y), Math.sin(Math.PI * progress));
  }
  function materialWord(word, x, base, width, height) {
    return typeset(word, x - width / 2, base - height, width, height).map((glyph) => path2(path(glyph.contours), navy, "none", 0, 'fill-rule="evenodd"')).join("");
  }
  function starter(word, w, x, y, alpha) {
    return group(box2(-w / 2, -30, w, 61, 19, mist, blue, 2.4) + label(word, 0, 10, 35, navy), tr(x, y), alpha);
  }
  var examples = [
    { lead: "I went to", rest: " work.", meaning: "M\xECnh \u0111\xE3 \u0111i l\xE0m.", frame: at("work"), end: 340, x: 253, y: 188 },
    { lead: "I stayed", rest: " at home.", meaning: "M\xECnh \u0111\xE3 \u1EDF nh\xE0.", frame: at("home"), end: 457, x: 248, y: 283 },
    { lead: "I met", rest: " a friend.", meaning: "M\xECnh \u0111\xE3 g\u1EB7p m\u1ED9t ng\u01B0\u1EDDi b\u1EA1n.", frame: at("friend"), end: 595, x: 251, y: 196 }
  ];
  function responses(f) {
    const early = ease(f, at("starter") - 4, at("starter"));
    const moving = ease(f, 202, 230);
    const workTip = group(label("B\u1EAFt \u0111\u1EA7u b\u1EB1ng m\u1ED9t c\u1EE5m quen.", 0, 0, 23), tr(263, 324), pulse(f, 152, 161, 211, 233));
    const starters = starter("I went to...", 227, 260 + 9 * moving, 267 - 55 * moving, early * (1 - ease(f, 229, 235))) + starter("I stayed...", 206, 248, 283, pulse(f, 342, 347, 352, 358)) + starter("I met...", 160, 251, 196, pulse(f, 459, 463, 473, 479));
    return workTip + starters + examples.map(({ lead, rest, meaning, frame, end, x, y }, i) => {
      const appeared = ease(f, frame - 1, frame + 4), left = ease(f, end - 16, end);
      const drift = i === 0 ? -24 : i === 1 ? 22 : -12;
      if (appeared <= 1e-3 || left >= 0.999) return "";
      const bubble = i === 2 ? path2("M-165-44H165Q177-44 177-31V22Q177 35 165 35H-87l-15 13 2-13h-65q-12 0-12-13v-53q0-13 12-13Z", white, blue, 2) : "";
      const sentence = label(`<tspan fill="${navy}">${lead}</tspan><tspan>${rest}</tspan>`, 0, 7, 36, `${i === 0 ? 'textLength="291" lengthAdjust="spacing"' : ""}`);
      return group(
        bubble + sentence + label(meaning, 0, i === 2 ? 87 : 55, 21),
        tr(x + drift * left, y + 9 * (1 - appeared) - 14 * left),
        appeared * (1 - left)
      );
    }).join("");
  }
  function work(f) {
    const reveal = ease(f, 199, 213), pack = ease(f, 244, at("case-click"));
    const send = ease(f, 338, 365);
    const [gx, gy] = grip(f);
    const x = mix2(351, gx, reveal) + 104 * send;
    const y = mix2(452, gy, reveal) + 65 * send - 22 * Math.sin(Math.PI * reveal);
    const w = mix2(106, 92, pack), h = mix2(41, 61, pack);
    const handle = path2("M-15 6V0q0-2 4-2h22q4 0 4 3v5", "none", ink, 3);
    const shell = box2(-w / 2, 6, w, h, 7, mist, ink, 2.5);
    const seams = path2(`M${-w / 2} 23H${w / 2}m-12 0v7h-7v-7m-53 0v7h7v-7`, "none", navy, 2);
    const shelf = path2("M222 619h56m-48 1v61m41-61v61", "none", "#8B94A7", 3);
    return group(shelf, "", pulse(f, 289, 308, 340, 365)) + group(
      group(handle, "", pack) + shell + group(seams, "", pack) + materialWord("WORK", 0, 38 + 13 * pack, 56, 15),
      tr(x, y) + ` rotate(${fmt((1 - reveal) * 9 + send * 11)})`,
      pulse(f, 197, 204, 342, 365)
    ) + strokes(x, y + 20, ease(f, 265, 284), blue, 48);
  }
  function home(f) {
    const material = ease(f, 361, at("roof-close"));
    const open = pulse(f, 396, 411, 423, at("door-shut"));
    const clear = ease(f, 442, 473);
    const w = mix2(61, 71, material), peak = mix2(-27, -104, material);
    const panels = path2(`M${-w} 34V-30L0 ${peak + 15}L${w} -30V34Z`, mist, ink, 2.6);
    const roof = path2(`M${-w - 10} -24L0 ${peak}L${w + 10} -24`, "none", blue, 5);
    const door = path2("M-16 34V-1q0-9 9-9H9q8 0 8 9V34Z", white, navy, 2.4);
    const closure = path2(`M-16 34V-1q0-9 9-9h${21 - 15 * open}V34Z`, tint, navy, 2);
    const window2 = box2(-52, -4, 21, 22, 3, white, navy, 2);
    const x = 139 - 26 * clear, y = 648;
    return group(
      panels + group(roof + door + window2 + closure + dot(9 - 15 * open, 17, 2, navy), "", material) + materialWord("HOME", 0, 9 - 43 * material, 66 - 8 * material, 17 - 2 * material),
      tr(x, y),
      pulse(f, 347, 363, 449, 473)
    ) + strokes(x, y + peak, ease(f, 391, 411), blue, 37);
  }
  function meeting(f) {
    const [x, y] = joinedPalm(f);
    const u = ease(f, at("meet"), at("meet") + 16);
    const beacon = group(
      path2("M-44-13Q0-32 44-13L52 8Q0 29-52 8Z", mist, blue, 2) + materialWord("FRIEND", 0, 6, 68, 12),
      tr(x + 8 * (1 - u), 332 - 20 * u),
      pulse(f, 535, 545, 570, 588)
    );
    return beacon + strokes(x, y, u, blue, 18);
  }
  function closing(f) {
    const cards = [
      ["I went to...", 138, 321, 0, 112],
      ["I stayed...", 257, 310, 0, 113],
      ["I met...", 364, 321, 0, 84]
    ];
    return cards.map(([copy, x, y, a, w], i) => {
      const u = ease(f, 603 + i * 4, 619 + i * 4);
      return group(
        box2(-w / 2, -21, w, 42, 10, mist, blue, 2) + label(copy, 0, 6, 17, navy, "", "recap-" + copy),
        tr(x, y + 36 * (1 - u)) + ` rotate(${a * u})`,
        u
      );
    }).join("") + group(label("B\u1EAFt \u0111\u1EA7u b\u1EB1ng m\u1ED9t c\u1EE5m quen.", 250, 259, 24, navy, "", "recap-tip"), "", ease(f, 610, 622));
  }
  function ground(f) {
    const start = pulse(f, 55, 78, 96, 122);
    const curve = "M331 438C360 425 429 382 471 416";
    return path2("M99 682h338", "none", "#CECED0", 2) + group(
      path2(curve, "none", orange, 2, `stroke-dasharray="3 8"`),
      "",
      start * 0.88
    );
  }
  function renderFrame(f) {
    const { character, camera } = composition.sample(f);
    const companion = friend(f);
    const flick = pulse(f, 24, 42, 50, 85) * 0.79 + pulse(f, 94, 110, 115, 141) * 0.24;
    const friendShowing = ease(f, 476, 498);
    const listening = presets.HAPPY;
    const companionFace = { ...listening, gaze: -10, eyeHeight: listening.eyeHeight - 3 * pulse(f, 617, 620, 620, 623) };
    const world = [
      ground(f),
      question(f),
      group(label("Hi\u1EC3u r\u1ED3i\u2026 sao kh\xF3 n\xF3i?", 250, 250, 22), "", pulse(f, 17, 23, 73, 77)) + group(label("C\xF3 th\u1EC3 do r\xE1p t\u1EEBng t\u1EEB.", 250, 250, 22), "", pulse(f, 77, 82, 135, 142)),
      reply(f),
      home(f),
      responses(f),
      closing(f),
      group(actor(companion.pose, companionFace, 0, "#DEE7FC"), "", friendShowing),
      actor(character.pose, character.expression, 1, tint, flick),
      work(f),
      scatter(f),
      meeting(f),
      strokes(374, 357, ease(f, 100, 114), rust, 26),
      strokes(277, 269, ease(f, 147, 166), blue, 46)
    ].join("");
    const transform = `translate(270 475) scale(${camera.scale}) ${tr(-camera.center[0], -camera.center[1])}`;
    return `<svg width="1080" height="1920" viewBox="0 0 540 960" xmlns="http://www.w3.org/2000/svg">${box2(0, 0, 540, 960, 0, paper)}${group(world, transform)}</svg>`;
  }

  // hyperframes.ts
  var host = window;
  var root = document.getElementById("s3-ep01");
  var stage = document.getElementById("world");
  if (!root || !stage) throw new Error("Episode composition is missing");
  var surface = stage;
  var drawing = document.createElement("template");
  var readingLines = /* @__PURE__ */ new Map();
  var rendered = -1;
  function render(time) {
    const frame = Math.min(frames - 1, Math.max(0, Math.round(time * fps)));
    if (frame === rendered) return;
    drawing.innerHTML = renderFrame(frame);
    for (const next of drawing.content.querySelectorAll("text[id]")) {
      const previous = readingLines.get(next.id);
      if (previous) next.replaceWith(previous);
      else readingLines.set(next.id, next);
    }
    surface.replaceChildren(drawing.content);
    rendered = frame;
  }
  host.renderEpisodeFrame = render;
  host.__hyperframes?.registerFrameSource?.({ element: root, sourceRange: { start: 0, duration: frames / fps, fps }, render });
  window.addEventListener("hf-seek", (event) => {
    render(event.detail.time);
  });
  render(0);
})();
