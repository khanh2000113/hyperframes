// Faceless production SVG at skills/video-shotcraft-main/videocodex/public/assets/stickman.svg.
// Rig coordinates keep its 34-unit radius, 106-unit spine, rounded strokes and limb reach.
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const lineTo = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;

function limb(start, target, upper, lower, bend) {
  const dx = target[0] - start[0];
  const dy = target[1] - start[1];
  const distance = Math.hypot(dx, dy) || .001;
  const reach = clamp(distance, Math.abs(upper - lower) + .01, upper + lower - .01);
  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const offset = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  const unit = [dx / distance, dy / distance];
  const elbow = [start[0] + unit[0] * along - unit[1] * offset,
    start[1] + unit[1] * along + unit[0] * offset];
  const end = [start[0] + unit[0] * reach, start[1] + unit[1] * reach];
  return `M${lineTo(start)} L${lineTo(elbow)} L${lineTo(end)}`;
}

export function stickman(group) {
  const part = Object.fromEntries(Array.from(group.children, child => [child.getAttribute("class"), child]));
  return ({ x, floor, scale = .76, lean = 0, squat = 0, stride = 0, phase = 0,
    reach, backReach, legs, mirror = 1 }) => {
    const hip = [0, -82 + squat];
    const shoulder = [lean * .64, hip[1] - 85];
    const head = [lean, hip[1] - 142];
    const front = Math.sin(phase);
    const back = -front;
    const foot = (step, bias) => [bias + step * stride, -Math.max(0, step) * stride * .65];
    const hand = (step, bias) => [shoulder[0] + bias - step * stride, shoulder[1] + 65 - Math.abs(step) * stride * .5];
    const local = ([px, py]) => [(px - x) / (scale * mirror), (py - floor) / scale];

    group.setAttribute("transform", `translate(${x} ${floor}) scale(${scale * mirror} ${scale})`);
    part.spine.setAttribute("d", `M${lineTo([head[0], head[1] + 36])} L${lineTo(hip)}`);
    part.head.setAttribute("cx", head[0]);
    part.head.setAttribute("cy", head[1]);
    part["leg-back"].setAttribute("d", limb(hip, legs?.[0] ?? foot(back, -23), 44, 44, -1));
    part["leg-front"].setAttribute("d", limb(hip, legs?.[1] ?? foot(front, 24), 44, 44, -1));
    part["arm-back"].setAttribute("d", limb(shoulder, backReach ? local(backReach) : hand(back, -22), 49, 47, 1));
    part["arm-front"].setAttribute("d", limb(shoulder, reach ? local(reach) : hand(front, 29), 54, 53, -1));
  };
}

