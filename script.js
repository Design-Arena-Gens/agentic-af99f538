const svg = document.getElementById("diagram");
const circleC = document.getElementById("circle-c");
const circleCp = document.getElementById("circle-cp");
const lineDelta = document.getElementById("line-delta");
const diameterMM = document.getElementById("diameter-mm");
const diameterNN = document.getElementById("diameter-nn");
const pointO = document.getElementById("point-o");
const pointOp = document.getElementById("point-op");
const pointA = document.getElementById("point-a");
const pointB = document.getElementById("point-b");
const pointM = document.getElementById("point-m");
const pointN = document.getElementById("point-n");
const pointMp = document.getElementById("point-mp");
const pointNp = document.getElementById("point-np");
const pointP = document.getElementById("point-p");
const directionHandle = document.getElementById("direction-handle");
const labelO = document.getElementById("label-o");
const labelOp = document.getElementById("label-op");
const labelA = document.getElementById("label-a");
const labelB = document.getElementById("label-b");
const labelM = document.getElementById("label-m");
const labelN = document.getElementById("label-n");
const labelMp = document.getElementById("label-mp");
const labelNp = document.getElementById("label-np");
const labelP = document.getElementById("label-p");
const labelHandle = document.getElementById("label-handle");
const segmentAP = document.getElementById("segment-ap");
const segmentOP = document.getElementById("segment-op");
const segmentOPp = document.getElementById("segment-opprime");

const width = 600;
const height = 420;

const O = { x: 220, y: 245 };
const Op = { x: 395, y: 190 };
const radiusC = 175;
const radiusCp = 148;

const handleRadius = 115;
let theta = -Math.PI / 6;

const gridGroup = document.getElementById("grid");
generateGrid(gridGroup);

const [A, B] = circleCircleIntersection(O, radiusC, Op, radiusCp);

const state = {
  A,
  B,
  handle: { x: 0, y: 0 },
  M: null,
  N: null,
  Mp: null,
  Np: null,
  P: null,
};

initializeScene();
attachHandleEvents();
updateGeometry();

function initializeScene() {
  circleC.setAttribute("cx", O.x);
  circleC.setAttribute("cy", O.y);
  circleC.setAttribute("r", radiusC);

  circleCp.setAttribute("cx", Op.x);
  circleCp.setAttribute("cy", Op.y);
  circleCp.setAttribute("r", radiusCp);

  setPoint(pointO, labelO, O, { x: -16, y: -12 });
  setPoint(pointOp, labelOp, Op, { x: 6, y: -12 });
  setPoint(pointA, labelA, state.A, { x: -20, y: -12 });
  setPoint(pointB, labelB, state.B, { x: 10, y: -10 });
  updateHandlePosition();
}

function updateGeometry() {
  const direction = {
    x: Math.cos(theta),
    y: Math.sin(theta),
  };

  // Line Δ parameters: B + t * direction
  const deltaSegment = fullLineThrough(state.B, direction, 360);
  setLine(lineDelta, deltaSegment.start, deltaSegment.end, false);

  const M = circleLineSecondIntersection(O, radiusC, state.B, direction);
  const N = circleLineSecondIntersection(Op, radiusCp, state.B, direction);

  state.M = M;
  state.N = N;
  state.Mp = pointOppositeOnCircle(O, M);
  state.Np = pointOppositeOnCircle(Op, N);
  state.P = intersectionOfLines(O, M, Op, N);

  setPoint(pointM, labelM, state.M, { x: 12, y: -12 });
  setPoint(pointN, labelN, state.N, { x: 12, y: -12 });
  setPoint(pointMp, labelMp, state.Mp, { x: 12, y: 20 });
  setPoint(pointNp, labelNp, state.Np, { x: -24, y: 24 });
  setPoint(pointP, labelP, state.P, { x: 14, y: 16 });

  setLine(diameterMM, state.M, state.Mp);
  setLine(diameterNN, state.N, state.Np);
  setLine(segmentAP, state.A, state.P);
  setLine(segmentOP, O, state.P);
  setLine(segmentOPp, Op, state.P);
}

function setPoint(node, labelNode, position, labelOffset) {
  node.setAttribute("cx", position.x);
  node.setAttribute("cy", position.y);
  labelNode.setAttribute("x", position.x + labelOffset.x);
  labelNode.setAttribute("y", position.y + labelOffset.y);
}

function circleCircleIntersection(center1, r1, center2, r2) {
  const d = distance(center1, center2);
  if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) {
    return [
      { x: center1.x, y: center1.y },
      { x: center2.x, y: center2.y },
    ];
  }

  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(r1 * r1 - a * a, 0));

  const mx = center1.x + (a * (center2.x - center1.x)) / d;
  const my = center1.y + (a * (center2.y - center1.y)) / d;

  const rx = -((center2.y - center1.y) * (h / d));
  const ry = (center2.x - center1.x) * (h / d);

  const int1 = { x: mx + rx, y: my + ry };
  const int2 = { x: mx - rx, y: my - ry };

  return int1.y < int2.y ? [int1, int2] : [int2, int1];
}

function circleLineSecondIntersection(center, radius, pointOnLine, direction) {
  const dx = direction.x;
  const dy = direction.y;

  const fx = pointOnLine.x - center.x;
  const fy = pointOnLine.y - center.y;

  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;

  const discriminant = b * b - 4 * a * c;
  const sqrtDisc = Math.sqrt(Math.max(discriminant, 0));

  const t1 = (-b + sqrtDisc) / (2 * a);
  const t2 = (-b - sqrtDisc) / (2 * a);

  const candidates = [t1, t2].filter((t) => Math.abs(t) > 1e-4);
  const t = candidates.length ? candidates[0] : t1;

  return {
    x: pointOnLine.x + t * dx,
    y: pointOnLine.y + t * dy,
  };
}

function pointOppositeOnCircle(center, point) {
  return {
    x: 2 * center.x - point.x,
    y: 2 * center.y - point.y,
  };
}

function intersectionOfLines(p1, p2, p3, p4) {
  const denom =
    (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);

  if (Math.abs(denom) < 1e-6) {
    return { x: NaN, y: NaN };
  }

  const x =
    ((p1.x * p2.y - p1.y * p2.x) * (p3.x - p4.x) -
      (p1.x - p2.x) * (p3.x * p4.y - p3.y * p4.x)) /
    denom;
  const y =
    ((p1.x * p2.y - p1.y * p2.x) * (p3.y - p4.y) -
      (p1.y - p2.y) * (p3.x * p4.y - p3.y * p4.x)) /
    denom;

  return { x, y };
}

function distance(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

function fullLineThrough(point, direction, span) {
  const dx = direction.x * span;
  const dy = direction.y * span;
  return {
    start: { x: point.x - dx, y: point.y - dy },
    end: { x: point.x + dx, y: point.y + dy },
  };
}

function setLine(element, from, to, showIfInvalid = true) {
  if (!isFinitePoint(from) || !isFinitePoint(to)) {
    element.setAttribute("opacity", showIfInvalid ? "0" : "0.3");
    return;
  }
  element.setAttribute("opacity", "1");
  element.setAttribute("x1", from.x);
  element.setAttribute("y1", from.y);
  element.setAttribute("x2", to.x);
  element.setAttribute("y2", to.y);
}

function isFinitePoint(p) {
  return Number.isFinite(p.x) && Number.isFinite(p.y);
}

function updateHandlePosition() {
  state.handle.x = state.B.x + handleRadius * Math.cos(theta);
  state.handle.y = state.B.y + handleRadius * Math.sin(theta);
  directionHandle.setAttribute("cx", state.handle.x);
  directionHandle.setAttribute("cy", state.handle.y);
  labelHandle.setAttribute("x", state.handle.x + 8);
  labelHandle.setAttribute("y", state.handle.y - 8);
}

function attachHandleEvents() {
  directionHandle.addEventListener("pointerdown", startDrag);
  directionHandle.addEventListener("pointerup", endDrag);
  directionHandle.addEventListener("pointerleave", endDrag);
  directionHandle.addEventListener("pointermove", onDrag);
}

let dragging = false;
let pointerId = null;

function startDrag(event) {
  dragging = true;
  pointerId = event.pointerId;
  directionHandle.setPointerCapture(pointerId);
}

function endDrag(event) {
  if (!dragging || event.pointerId !== pointerId) return;
  dragging = false;
  directionHandle.releasePointerCapture(pointerId);
  pointerId = null;
}

function onDrag(event) {
  if (!dragging || event.pointerId !== pointerId) return;
  const pt = getSVGPoint(event);
  theta = Math.atan2(pt.y - state.B.y, pt.x - state.B.x);
  updateHandlePosition();
  updateGeometry();
}

function getSVGPoint(event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const ctm = svg.getScreenCTM();
  if (ctm === null) return { x: event.clientX, y: event.clientY };
  const transformed = point.matrixTransform(ctm.inverse());
  return { x: transformed.x, y: transformed.y };
}

function generateGrid(group) {
  const step = 40;
  for (let x = step; x < width; x += step) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x);
    line.setAttribute("y1", 0);
    line.setAttribute("x2", x);
    line.setAttribute("y2", height);
    line.setAttribute("stroke", "rgba(148, 163, 184, 0.08)");
    line.setAttribute("stroke-width", "1");
    group.appendChild(line);
  }
  for (let y = step; y < height; y += step) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", 0);
    line.setAttribute("y1", y);
    line.setAttribute("x2", width);
    line.setAttribute("y2", y);
    line.setAttribute("stroke", "rgba(148, 163, 184, 0.08)");
    line.setAttribute("stroke-width", "1");
    group.appendChild(line);
  }
}
