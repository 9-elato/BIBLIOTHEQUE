// src/StaticBatch.jsx
import React, { useLayoutEffect, useRef } from "react";

// src/staticMeshBatch.js
import { Float32BufferAttribute, Matrix4, Mesh, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
function batchStaticMeshes(root) {
  root.updateWorldMatrix(true, true);
  const inverse = new Matrix4().copy(root.matrixWorld).invert(), matrix = new Matrix4(), center = new Vector3(), groups = /* @__PURE__ */ new Map(), hidden = [], created = [];
  const staticObjects = [];
  function collect(node) {
    if (!node.visible || node.userData.noBatch) return;
    staticObjects.push(node);
    for (const child of node.children) collect(child);
  }
  collect(root);
  for (const object of staticObjects) {
    const m = object.material, g = object.geometry;
    if (!object.isMesh || object.isInstancedMesh || object.isSkinnedMesh || object.isTroikaText || g?.isInstancedBufferGeometry || !m?.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.transparent || m.normalMap || !g?.attributes.normal || g.morphAttributes.position?.length) continue;
    matrix.multiplyMatrices(inverse, object.matrixWorld);
    center.setFromMatrixPosition(matrix);
    const key = [Math.floor(center.x / 8), Math.floor(center.y / 6), Math.floor(center.z / 8), m.roughness, m.metalness, m.map?.uuid, m.bumpMap?.uuid, m.bumpScale, m.emissive.getHex(), m.emissiveIntensity, m.side, m.alphaTest, m.depthWrite, object.castShadow, object.receiveShadow].join("|");
    if (!groups.has(key)) groups.set(key, { material: m, objects: [] });
    groups.get(key).objects.push(object);
  }
  for (const { material, objects } of groups.values()) {
    if (objects.length < 2) continue;
    const geometries = [];
    for (const object of objects) {
      const m = object.material, g = object.geometry, copy = g.index ? g.toNonIndexed() : g.clone();
      matrix.multiplyMatrices(inverse, object.matrixWorld);
      copy.applyMatrix4(matrix);
      for (const name of Object.keys(copy.attributes)) if (!["position", "normal", "uv", "color"].includes(name)) copy.deleteAttribute(name);
      if (!copy.attributes.uv) copy.setAttribute("uv", new Float32BufferAttribute(new Float32Array(copy.attributes.position.count * 2), 2));
      const old = m.vertexColors ? copy.attributes.color : null, colors = new Float32Array(copy.attributes.position.count * 3);
      const { r, g: green, b } = m.color;
      for (let i = 0; i < copy.attributes.position.count; i++) {
        const offset = i * 3;
        colors[offset] = r * (old ? old.getX(i) : 1);
        colors[offset + 1] = green * (old ? old.getY(i) : 1);
        colors[offset + 2] = b * (old ? old.getZ(i) : 1);
      }
      copy.setAttribute("color", new Float32BufferAttribute(colors, 3));
      copy.clearGroups();
      geometries.push(copy);
    }
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((g) => g.dispose());
    if (!merged) continue;
    const mat = material.clone();
    mat.color.set("white");
    mat.vertexColors = true;
    const mesh = new Mesh(merged, mat);
    mesh.castShadow = objects[0].castShadow;
    mesh.receiveShadow = objects[0].receiveShadow;
    mesh.name = "Static decoration batch";
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    root.add(mesh);
    created.push(mesh);
    for (const object of objects) {
      object.visible = false;
      hidden.push(object);
    }
  }
  return { sourceCount: hidden.length, batchCount: created.length, dispose() {
    for (const mesh of created) {
      root.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    for (const object of hidden) object.visible = true;
  } };
}

// src/StaticBatch.jsx
function StaticBatch({ children, revision = "" }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const batch = batchStaticMeshes(ref.current);
    return () => batch.dispose();
  }, [revision]);
  return /* @__PURE__ */ React.createElement("group", { ref }, children);
}

// src/fixtureMounts.js
var CORRIDOR_CEILING = { y: 6.55, thickness: 0.16 };
var PASSAGE_CEILING = { y: 5.96, thickness: 0.18 };
function underside(ceiling) {
  return ceiling.y - ceiling.thickness / 2;
}
function suspension(lightY, mountY) {
  if (!Number.isFinite(lightY) || !Number.isFinite(mountY) || mountY <= lightY) throw new RangeError("Pendant mount must be above the light");
  const length = mountY - lightY;
  return { length, center: length / 2, cap: length };
}

// src/bookAppearance.js
function bookDimensions(pages) {
  const n = Number(pages), count = Number.isFinite(n) && n > 0 ? n : 300;
  return { thickness: Math.min(0.29, Math.max(0.075, 0.055 + count * 29e-5)), height: 0.54, depth: 0.37 };
}
function fitImage(width, height, box) {
  const ratio = Math.min(box[0] / width, box[1] / height);
  return [width * ratio, height * ratio];
}
function coverColor(pixels, fallback = "#795440") {
  const bins = /* @__PURE__ */ new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, a] = pixels.slice(i, i + 4);
    if (a < 128) continue;
    const key = [r, g, b].map((v) => Math.floor(v / 32)).join(",");
    const bin = bins.get(key) || [0, 0, 0, 0];
    bin[0] += r;
    bin[1] += g;
    bin[2] += b;
    bin[3]++;
    bins.set(key, bin);
  }
  const best = [...bins.values()].sort((a, b) => b[3] - a[3])[0];
  return best ? "#" + best.slice(0, 3).map((v) => Math.round(v / best[3]).toString(16).padStart(2, "0")).join("") : fallback;
}

// src/coverUrl.js
function normalizeCoverUrl(value = "") {
  const raw = String(value).trim();
  const markdown = raw.match(/^\[[\s\S]*\]\((https?:\/\/[^\s]+)\)$/i);
  const candidate = (markdown?.[1] || raw).replace(/^<|>$/g, "");
  if (!candidate) return "";
  try {
    const url = new URL(candidate);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

// src/bookMetadata.js
var STAR_RATINGS = Array.from({ length: 9 }, (_, i) => 1 + i * 0.5);
function spineSource(value = "") {
  return /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : "";
}
function shelfImage(book) {
  return spineSource(book?.spine) || normalizeCoverUrl(book?.cover);
}

// src/groundArchitecture.js
var HALL_ARCH = { halfWidth: 2.02, spring: 4.35, rise: 1.5, wallTop: 7.2, jambWidth: 0.33, playerClear: 1.6 };
var SECRET_BOOKCASE_SCALE = 1.45;
var SECRET_BOOKCASE_TOP = 3.64 * SECRET_BOOKCASE_SCALE;
var CORRIDOR_TOP = 6.5;
function archInfillPoints() {
  const a = HALL_ARCH, p = [[-2.2, a.wallTop], [2.2, a.wallTop], [2.2, a.spring]];
  for (let i = 0; i <= 40; i++) {
    const t = i * Math.PI / 40;
    p.push([a.halfWidth * Math.cos(t), a.spring + a.rise * Math.sin(t)]);
  }
  p.push([-2.2, a.spring]);
  return p;
}

// src/basementLayout.js
var BASEMENT_OPENING = [3.48, 12.75, -5.6, -4];
var SPRING_POOL = { x: 22.1, z: 8.6, rx: 2.45, rz: 7.2, barrier: [19.3, 24.9, 1.05, 16.15] };
var SPRING_LANTERNS = [[18.35, 1], [25.85, 1], [18.35, 17.65], [25.85, 17.65]];
var SPRING_CURBS = [
  { id: "spring-rear-curb", rect: [18.2, 26, 18.12, 18.38] },
  { id: "spring-west-curb", rect: [18.105, 18.335, 6.75, 18.25] },
  { id: "spring-east-curb", rect: [25.735, 25.965, 6.75, 18.25] }
];
var BASEMENT_SOLIDS = [
  ...SPRING_CURBS,
  { id: "basement-stairwell-north", rect: [3.5, 12.75, -5.83, -5.65] },
  { id: "basement-stairwell-south", rect: [3.5, 12.75, -3.95, -3.77] },
  ...SPRING_LANTERNS.map(([x, z], i) => ({ id: "spring-lantern-" + i, rect: [x - 0.09, x + 0.09, z - 0.09, z + 0.09] })),
  { id: "basement-sofa", rect: [9, 15, 3.55, 5.25] },
  { id: "basement-table", rect: [10.35, 13.65, 1.9, 3.1] },
  { id: "basement-fireplace", rect: [7.4, 8.3, 0, 4.2] },
  { id: "forest-spring-pool", rect: SPRING_POOL.barrier },
  { id: "basement-vanity", rect: [24.8, 26, -4.5, -1] },
  { id: "basement-towel-bench", rect: [21.7, 24.4, -1.1, -0.3] },
  { id: "basement-partition-south", rect: [17.8, 18.05, 1, 6.5] },
  { id: "basement-partition-north", rect: [17.8, 18.05, -6.65, -1.1] }
];
function cutFloor(bounds, hole = BASEMENT_OPENING) {
  const [l, r, b, f] = bounds, [hl, hr, hb, hf] = hole;
  const a = Math.max(l, hl), c = Math.min(r, hr), d = Math.max(b, hb), e = Math.min(f, hf);
  if (a >= c || d >= e) return [bounds];
  return [[l, a, b, f], [c, r, b, f], [a, c, b, d], [a, c, e, f]].filter(([l2, r2, b2, f2]) => r2 - l2 > 1e-3 && f2 - b2 > 1e-3);
}

// src/secretGate.js
var GATE_SECONDS = 0.65;
function advanceGate(progress, open, dt) {
  return Math.max(0, Math.min(1, progress + (open ? 1 : -1) * Math.max(0, dt) / GATE_SECONDS));
}
function gatePose(progress, half) {
  const ease = (t) => t * t * (3 - 2 * t);
  const p = ease(progress);
  return { x: half * 1.53 * p, z: -0.42 * Math.min(1, p * 3), rotation: half * ease(Math.max(0, (p - 0.25) / 0.75)) * 0.65 };
}

// src/GroundFloor.jsx
import React6, { useEffect as useEffect5, useMemo as useMemo5, useRef as useRef4 } from "react";
import { useFrame as useFrame3 } from "@react-three/fiber";
import * as THREE4 from "three";

// src/cafeLayout.js
var CAFE_SEATS = [[-28, 20], [-28, 23], [-28, 27], [-25, 27], [-22, 27]];
var CAFE_SOLIDS = [
  { id: "cafe-counter", rect: [-19.25, -16.55, 16, 20.5] },
  { id: "cafe-curation", rect: [-29.6, -25.5, 15.4, 16.3] },
  { id: "cafe-goods", rect: [-24.8, -20.5, 15.4, 16.3] },
  ...CAFE_SEATS.map(([x, z], i) => ({ id: `cafe-seat-${i}`, rect: [x - 0.6, x + 0.6, z - 0.48, z + 0.48] })),
  { id: "cafe-table", rect: [-26.7, -25.3, 20, 21.1] },
  { id: "cafe-divider", rect: [-30, -22, 24, 24.47] }
];

// src/meadowLayout.js
var smooth = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
function meadowHeight(x, z) {
  const blend = smooth((z - 32) / 24);
  return blend * (2.8 + 2.1 * Math.sin((z - 35) * 0.038) + 1.15 * Math.sin(x * 0.047 + z * 0.016));
}

// src/atticLayout.js
var ATTIC_EXPANSION = 1.12;
var atticX = (x) => -11.45 + (x + 11.45) * ATTIC_EXPANSION;
var ATTIC_TERRACE_BOUNDS = [atticX(-19.5), atticX(-11.65), 6.35, 10.8];
var ATTIC_SHELL_SCALE = 1.25;
var ATTIC_HALF_WIDTH = 4.36;
var ATTIC_EAVE = 4.26 * ATTIC_SHELL_SCALE;
var ATTIC_RIDGE = 7.62 * ATTIC_SHELL_SCALE;
var ATTIC_SCREEN = [2.2, 6.4, -0.4];
var ATTIC_SCREEN_SLOPE = (ATTIC_RIDGE - ATTIC_EAVE) / ATTIC_HALF_WIDTH;
var ATTIC_SCREEN_TARGET = [atticX(-15.6 + ATTIC_SCREEN[0]), 10.6 + ATTIC_SCREEN[1], ATTIC_SCREEN[2]];

// src/layout.js
var ROOM_SPOTS = {
  eastmeadow: [21, -19, 0, Math.PI / 2],
  terrace: [-13.2, 8, 10.6, 0],
  basement: [14, -2.9, -5.2, -2.75],
  bathroom: [19.3, 0, -5.2, 2.7],
  basementstairs: [3, -4.8, 0, -Math.PI / 2],
  veranda: [-10.2, -8.5, 0, 0],
  greenhouse: [0, -6, 7.2, 0],
  vestibule: [0, 9.3, 0, 0],
  "garden-west": [-5.6, 17.75, 0, Math.PI],
  "garden-east": [5.6, 23.75, 0, Math.PI],
  cafe: [-17.5, 22.25, 0, -Math.PI / 2],
  meadow: [0, 48, meadowHeight(0, 48), Math.PI],
  estate: [0, 23, 0, 0],
  main: [0, 5.5, 0, 0],
  lounge: [-8.8, 0, 0, -Math.PI / 2],
  stacks: [8.4, 0, 0, Math.PI / 2],
  corridor: [0, -9, 0, 0],
  secret: [0, -20, 0, 0],
  mezzanine: [-6.35, -5.7, 7.2, Math.PI],
  reading: [8.2, 0, 7.2, Math.PI / 2],
  attic: [-15.6, 4.4, 10.6, 0],
  atticbed: [atticX(-15.6), -0.4, 10.6, 0],
  stairs: [-6.35, 6.1, 0, 0]
};
var SOFAS = [
  { x: -13.6, z: 2.8, seats: 6, turn: Math.PI, color: "#674044" },
  { x: -9.2, z: -3.6, seats: 3, turn: -Math.PI / 2, color: "#425c4d" },
  { x: -17, z: 0.3, seats: 2, turn: Math.PI / 2, color: "#795740" },
  { x: -9.9, z: 3.6, seats: 1, turn: -Math.PI / 2, color: "#76604b" }
];
var DESKS = [[9.6, -3], [12, -3]];
var SOLIDS = [
  ...SOFAS.map(({ x, z, seats, turn }) => {
    const width = seats * 0.72 + 0.35;
    const alongZ = Math.abs(Math.sin(turn)) > 0.9;
    return [x, z, alongZ ? 1.1 : width, alongZ ? width : 1.1];
  }),
  ...DESKS.map(([x, z]) => [x, z, 2.05, 1.9]),
  [-13.8, -5.9, 4.3, 1.4],
  [-16.35, -5.8, 1.3, 0.8],
  [-13.4, 0.15, 1.75, 0.85],
  [-3.1, -14.4, 3.05, 1],
  [3.1, -14.4, 3.05, 1],
  [0, -28.45, 13.7, 1.5],
  [-6.15, -25.25, 1.5, 7]
];

// src/windowGeometry.js
import { Shape, ShapeGeometry } from "three";
function createWindowGeometry(w, h, rectangular = false) {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  if (rectangular) {
    s.lineTo(w / 2, h / 2);
    s.lineTo(-w / 2, h / 2);
  } else {
    s.lineTo(w / 2, h / 2 - w / 2);
    s.absarc(0, h / 2 - w / 2, w / 2, 0, Math.PI, false);
  }
  s.closePath();
  const g = new ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

// src/WindowLandscape.jsx
import React3, { useEffect as useEffect2 } from "react";

// src/ambientUpdates.js
function ambientUpdateDue(object, now, last, interval = 1 / 24) {
  for (let o = object; o; o = o.parent) if (!o.visible) return false;
  return Boolean(object) && (last === null || now - last >= interval || now < last);
}

// src/ForestVista.jsx
import React2, { useMemo, useEffect, useRef as useRef2 } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE2 from "three";

// src/forestLandscape.js
import * as THREE from "three";

// src/natureMood.js
function solarProfile(time = "afternoon") {
  const profiles = { morning: { direction: [0.85, 0.38, 0.3], color: "#ffe5c9", strength: 0.72, sky: "#72b6de", horizon: "#f1dfce" }, noon: { direction: [0.12, 0.96, 0.24], color: "#fff4dc", strength: 1.25, sky: "#238cdd", horizon: "#b8dfea" }, afternoon: { direction: [-0.45, 0.65, 0.35], color: "#ffe4b4", strength: 1, sky: "#4b9dd5", horizon: "#d8dfd0" }, evening: { direction: [-0.88, 0.23, 0.25], color: "#f6bf86", strength: 0.36, sky: "#354e77", horizon: "#c59c8c" } };
  const p = profiles[time === "night" ? "evening" : time] || profiles.afternoon, l = Math.hypot(...p.direction);
  return { ...p, direction: p.direction.map((v) => v / l) };
}
function natureMood(time = "afternoon", weather = "sunny") {
  const solar = solarProfile(time);
  const evening = time === "evening" || time === "night", wet = weather === "rain", snow = weather === "snow", overcast = wet || snow;
  return { evening, wet, snow, sunDirection: solar.direction, sunStrength: overcast ? 0.25 : solar.strength, sky: overcast ? "#a4b7bc" : solar.sky, horizon: overcast ? "#ccd5ce" : solar.horizon, fog: evening ? "#647782" : overcast ? "#b8c7c4" : "#b5cbc4", far: evening ? "#60777a" : overcast ? "#97b0a6" : "#93b4a3", mid: evening ? "#354e49" : snow ? "#8d9e89" : "#527c59", near: evening ? "#1f3630" : snow ? "#657b63" : "#2c5339", sea: evening ? "#315b77" : wet ? "#4f7c8b" : "#258db3", sun: overcast ? "#dbe5e0" : solar.color, wind: wet ? 0.75 : 0.28, fogNear: overcast ? 43 : 70, fogFar: overcast ? 145 : 185 };
}

// src/forestLandscape.js
var SIZE = 768;
function layer() {
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  return [c, c.getContext("2d")];
}
function random(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
}
function tree(ctx, rand, x, base, h, color, detail) {
  const trunk = h * (0.023 + rand() * 0.024);
  ctx.strokeStyle = detail ? "#4c4e39" : color;
  ctx.lineWidth = trunk;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.bezierCurveTo(x - 9, base - h * 0.35, x + 8, base - h * 0.7, x, base - h);
  ctx.stroke();
  for (let j = 0; j < 6; j++) {
    const side = j % 2 ? 1 : -1, y = base - h * (0.35 + j * 0.09), end = x + side * h * (0.12 + rand() * 0.12);
    ctx.lineWidth = trunk * (0.45 - j * 0.045);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(end, y - h * 0.03, end, y - h * 0.16);
    ctx.stroke();
    for (let k = 0; k < (detail ? 26 : 12); k++) {
      const a = rand() * 6.28, r = rand() * h * 0.15, px = end + Math.cos(a) * r, py = y - h * 0.16 + Math.sin(a) * r * 0.6;
      const tint = new THREE.Color(color);
      tint.offsetHSL((rand() - 0.5) * 0.035, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.09);
      ctx.fillStyle = tint.getStyle();
      ctx.globalAlpha = 0.65 + rand() * 0.35;
      ctx.beginPath();
      ctx.ellipse(px, py, detail ? 4 + rand() * 10 : 10 + rand() * 13, detail ? 2 + rand() * 5 : 7 + rand() * 8, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
      if (detail && k % 5 === 0) {
        ctx.fillStyle = "#b4b979";
        ctx.globalAlpha = 0.22;
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
}
function createForestLayers(time, weather) {
  const m = natureMood(time, weather), [far, f] = layer(), [mid, g] = layer(), [near, n] = layer(), r = random(62419);
  const sky = f.createLinearGradient(0, 0, 0, SIZE);
  sky.addColorStop(0, m.sky);
  sky.addColorStop(0.64, m.horizon);
  sky.addColorStop(1, m.far);
  f.fillStyle = sky;
  f.fillRect(0, 0, SIZE, SIZE);
  for (let l = 0; l < 4; l++) {
    f.fillStyle = [m.fog, m.far, m.mid, m.near][l];
    f.globalAlpha = 0.28 + l * 0.1;
    f.beginPath();
    f.moveTo(0, SIZE);
    for (let x = 0; x <= SIZE; x += 12) f.lineTo(x, 300 + l * 92 + Math.sin(x * 6e-3 + l * 1.9) * 65 + Math.sin(x * 0.021 + l) * 15);
    f.lineTo(SIZE, SIZE);
    f.fill();
  }
  f.globalAlpha = 1;
  f.strokeStyle = m.evening ? "#9aabaa" : "#d6dfcb";
  f.lineWidth = 3;
  f.beginPath();
  f.moveTo(410, 454);
  f.bezierCurveTo(470, 530, 330, 580, 510, 768);
  f.stroke();
  for (let i = 0; i < 24; i++) tree(f, r, i * 36 - 40, 600 + r() * 110, 150 + r() * 130, m.far, false);
  for (let i = 0; i < 15; i++) tree(g, r, i * 61 - 40, 760 + r() * 80, 360 + r() * 250, i % 3 ? m.mid : m.near, false);
  const haze = g.createLinearGradient(0, 420, 0, 768);
  haze.addColorStop(0, "rgba(180,204,179,0)");
  haze.addColorStop(1, m.evening ? "rgba(36,56,48,.18)" : "rgba(199,211,169,.18)");
  g.fillStyle = haze;
  g.fillRect(0, 420, 768, 348);
  for (const [x, b, h] of [[-18, 840, 850], [745, 890, 940], [640, 930, 680]]) tree(n, r, x, b, h, m.near, true);
  for (let i = 0; i < 110; i++) {
    const x = r() * 768, y = 700 + r() * 68;
    n.strokeStyle = i % 3 ? m.near : m.mid;
    n.lineWidth = 1.5;
    n.beginPath();
    n.moveTo(x, 780);
    n.quadraticCurveTo(x - 14, y, x - 25, y - 15);
    n.stroke();
  }
  if (m.snow) {
    for (let i = 0; i < 90; i++) {
      const x = r() * 768, y = r() * 768;
      n.fillStyle = "rgba(230,237,224,.60)";
      n.beginPath();
      n.ellipse(x, y, 3 + r() * 8, 1.8, 0, 0, 7);
      n.fill();
    }
  }
  return [far, mid, near].map((c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = true;
    return t;
  });
}

// src/ForestVista.jsx
var cache = /* @__PURE__ */ new Map();
function ForestVista({ width = 1, height = 1, geometry, time, weather }) {
  const lastUpdate = useRef2(null), ref = useRef2(), key = time + ":" + weather, mood = natureMood(time, weather);
  const entry = useMemo(() => {
    if (!cache.has(key)) cache.set(key, { maps: createForestLayers(time, weather), users: 0 });
    return cache.get(key);
  }, [key]);
  useEffect(() => {
    entry.users++;
    return () => {
      if (--entry.users === 0) {
        entry.maps.forEach((t) => t.dispose());
        cache.delete(key);
      }
    };
  }, [entry, key]);
  const local = useMemo(() => new THREE2.Vector3(), []), uniforms = useMemo(() => ({ farMap: { value: entry.maps[0] }, midMap: { value: entry.maps[1] }, nearMap: { value: entry.maps[2] }, clock: { value: 0 }, shift: { value: 0 }, wind: { value: mood.wind }, rain: { value: mood.wet ? 1 : 0 }, snow: { value: mood.snow ? 1 : 0 } }), [entry, mood.wind, mood.wet, mood.snow]);
  useFrame(({ clock, camera }) => {
    if (!ambientUpdateDue(ref.current, clock.elapsedTime, lastUpdate.current)) return;
    lastUpdate.current = clock.elapsedTime;
    ref.current.worldToLocal(local.copy(camera.position));
    uniforms.clock.value = clock.elapsedTime;
    uniforms.shift.value = THREE2.MathUtils.clamp(local.x / Math.max(2, Math.abs(local.z)), -1, 1) * 0.018;
  });
  return /* @__PURE__ */ React2.createElement("mesh", { ref, geometry }, !geometry && /* @__PURE__ */ React2.createElement("planeGeometry", { args: [width, height] }), /* @__PURE__ */ React2.createElement("shaderMaterial", { uniforms, toneMapped: false, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `
 varying vec2 v;uniform sampler2D farMap,midMap,nearMap;uniform float clock,shift,wind,rain,snow;
 void main(){vec2 uv=v*.94+.03;float sway=sin(clock*.48+v.y*6.+v.x*9.)*.005*wind;vec4 a=texture2D(farMap,uv+vec2(shift*.15,0.));vec4 b=texture2D(midMap,uv+vec2(shift*.5+sway,0.));vec4 c=texture2D(nearMap,uv+vec2(shift+sway*2.+sin(clock*2.3+v.x*87.+v.y*43.)*.0013*wind,cos(clock*1.7+v.x*61.)*.0008*wind));vec3 color=mix(mix(a.rgb,b.rgb,b.a),c.rgb,c.a);
 vec2 d=fract(v*vec2(47.,15.)+vec2(0.,clock*.26));float streak=smoothstep(.965,1.,d.x)*smoothstep(.35,.9,d.y)*rain;vec2 f=fract(v*vec2(27.,23.)+vec2(sin(clock*.2)*.15,clock*.09));float flake=(1.-smoothstep(.02,.065,length(f-.5)))*snow;color=mix(color,vec3(.78,.86,.83),streak*.16+flake*.6);gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }` }));
}

// src/WindowLandscape.jsx
import { useMemo as useMemo2 } from "react";
function WindowLandscape({ time = "afternoon", weather = "sunny", width = 1.5, height = 4, rectangular = false }) {
  const shape = useMemoShape(width, height, rectangular);
  return /* @__PURE__ */ React3.createElement(ForestVista, { geometry: shape, time, weather });
}
function useMemoShape(w, h, rectangular = false) {
  const geometry = useMemo2(() => createWindowGeometry(w, h, rectangular), [w, h, rectangular]);
  useEffect2(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

// src/LoungeRoom.jsx
import React4, { useMemo as useMemo3, useEffect as useEffect3, useRef as useRef3 } from "react";
import { useFrame as useFrame2 } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE3 from "three";
var wood = "#513327";
var brass = "#b89454";
var ivory = "#d7c3a2";
function Box({ p, s, c = wood, r = 0.025, map, rot = [0, 0, 0], metal = 0 }) {
  return /* @__PURE__ */ React4.createElement(RoundedBox, { args: s, radius: Math.min(r, ...s.map((v) => v * 0.4)), smoothness: 2, position: p, rotation: rot, castShadow: true, receiveShadow: true }, /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: c, map, roughness: metal ? 0.37 : 0.85, metalness: metal }));
}
function Ball({ p, s = [0.1, 0.1, 0.1], c = brass, metal = 0 }) {
  return /* @__PURE__ */ React4.createElement("mesh", { position: p, scale: s, castShadow: true }, /* @__PURE__ */ React4.createElement("sphereGeometry", { args: [1, 14, 10] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: c, roughness: metal ? 0.36 : 0.8, metalness: metal }));
}
function textures() {
  const make = (size, draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    draw(canvas.getContext("2d"), size);
    const t = new THREE3.CanvasTexture(canvas);
    t.colorSpace = THREE3.SRGBColorSpace;
    return t;
  };
  const fabric = make(128, (c, n) => {
    c.fillStyle = "#b9afa3";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < n; i += 3) {
      c.strokeStyle = i % 2 ? "#c9bfb2" : "#a89e93";
      c.lineWidth = 0.5;
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, n);
      c.moveTo(0, i);
      c.lineTo(n, i);
      c.stroke();
    }
  });
  fabric.wrapS = fabric.wrapT = THREE3.RepeatWrapping;
  fabric.repeat.set(2, 2);
  const grain = make(256, (c, n) => {
    c.fillStyle = "#c4a581";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 170; i++) {
      c.strokeStyle = `rgba(68,36,20,${0.03 + i % 5 * 0.015})`;
      c.beginPath();
      for (let x = 0; x <= n; x += 8) {
        const y = i * 1.55 + Math.sin(x * 0.03 + i) * 2;
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
  });
  grain.wrapS = grain.wrapT = THREE3.RepeatWrapping;
  grain.repeat.set(2, 2);
  const rug = make(512, (c, n) => {
    c.fillStyle = "#633b3e";
    c.fillRect(0, 0, n, n);
    [[12, "#bd9566", 4], [24, "#344c46", 14], [38, "#c59e6e", 3], [55, "#916e4e", 3]].forEach(([inset, color, width]) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.strokeRect(inset, inset, n - 2 * inset, n - 2 * inset);
    });
    c.save();
    c.translate(n / 2, n / 2);
    c.rotate(Math.PI / 4);
    c.fillStyle = "#304d46";
    c.fillRect(-90, -90, 180, 180);
    c.strokeStyle = "#caa675";
    c.lineWidth = 5;
    c.strokeRect(-98, -98, 196, 196);
    c.restore();
    for (let y = 85; y < 460; y += 57) for (let x = 85; x < 460; x += 57) {
      if (Math.hypot(x - 256, y - 256) < 135) continue;
      c.fillStyle = "#b6956a";
      c.beginPath();
      c.ellipse(x, y, 4, 9, 0.4, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.fillStyle = i % 2 ? "#bc9769" : "#94614c";
      c.beginPath();
      c.ellipse(256 + Math.cos(a) * 37, 256 + Math.sin(a) * 37, 20, 8, a, 0, Math.PI * 2);
      c.fill();
    }
  });
  const portrait = make(256, (c, n) => {
    c.fillStyle = "#7f8e80";
    c.fillRect(0, 0, n, n);
    c.fillStyle = "#d2b887";
    c.beginPath();
    c.arc(178, 64, 25, 0, Math.PI * 2);
    c.fill();
    [["#596b60", 110], ["#3c544d", 155], ["#30433d", 202]].forEach(([color, y]) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, n);
      for (let x = 0; x <= n; x += 16) c.lineTo(x, y + Math.sin(x * 0.024) * 28);
      c.lineTo(n, n);
      c.fill();
    });
    c.strokeStyle = "#b59e70";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(140, 120);
    c.bezierCurveTo(90, 165, 190, 190, 130, 256);
    c.stroke();
  });
  return { fabric, grain, rug, portrait };
}
function Foot({ x, z, map }) {
  const profile = useMemo3(() => [[0.1, 0], [0.14, 0.04], [0.11, 0.09], [0.075, 0.17], [0.12, 0.23], [0.1, 0.29]].map(([x2, y]) => new THREE3.Vector2(x2, y)), []);
  return /* @__PURE__ */ React4.createElement("mesh", { position: [x, 0.04, z], castShadow: true }, /* @__PURE__ */ React4.createElement("latheGeometry", { args: [profile, 14] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: wood, map, roughness: 0.7 }));
}
function UpholsteredSeat({ item, maps }) {
  const { x, z, seats, turn, color } = item, w = seats * 0.72 + 0.35, chair = seats === 1;
  return /* @__PURE__ */ React4.createElement("group", { position: [x, 0, z], rotation: [0, turn, 0] }, /* @__PURE__ */ React4.createElement(Box, { p: [0, 0.31, 0], s: [w, 0.22, 1.08], map: maps.grain }), [-1, 1].flatMap((a) => [-0.36, 0.36].map((d) => /* @__PURE__ */ React4.createElement(Foot, { key: `${a}/${d}`, x: a * (w / 2 - 0.18), z: d, map: maps.grain }))), /* @__PURE__ */ React4.createElement(Box, { p: [0, 0.46, 0], s: [w - 0.09, 0.28, 1.04], c: color, r: 0.09, map: maps.fabric }), /* @__PURE__ */ React4.createElement(Box, { p: [0, chair ? 1.17 : 1.04, -0.42], s: [w, 0.98 + (chair ? 0.35 : 0), 0.23], c: wood, r: 0.1, map: maps.grain }), /* @__PURE__ */ React4.createElement(Box, { p: [0, chair ? 1.2 : 1.07, -0.28], s: [w - 0.19, chair ? 1.13 : 0.84, 0.21], c: color, r: 0.09, map: maps.fabric }), Array.from({ length: seats }, (_, i) => {
    const xx = (i - (seats - 1) / 2) * 0.72;
    return /* @__PURE__ */ React4.createElement("group", { key: i }, /* @__PURE__ */ React4.createElement(Box, { p: [xx, 0.6, 0.075], s: [0.695, 0.22, 0.84], c: color, r: 0.08, map: maps.fabric }), /* @__PURE__ */ React4.createElement(Box, { p: [xx, 0.67, 0.49], s: [0.62, 0.014, 0.015], c: "#c4a081", r: 5e-3 }), [0.91, 1.24].map((y, j) => /* @__PURE__ */ React4.createElement(Ball, { key: y, p: [xx + (j % 2 ? 0.08 : -0.08), y, -0.153], s: [0.031, 0.031, 0.017], c: "#b99569", metal: 0.25 })));
  }), [-1, 1].map((a) => /* @__PURE__ */ React4.createElement("group", { key: a }, /* @__PURE__ */ React4.createElement(Box, { p: [a * (w / 2 - 0.09), 0.76, 0.04], s: [0.22, 0.42, 1.03], c: color, r: 0.085, map: maps.fabric }), /* @__PURE__ */ React4.createElement("mesh", { position: [a * (w / 2 - 0.09), 0.97, 0.04], rotation: [Math.PI / 2, 0, 0], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.12, 0.12, 0.88, 18] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color, map: maps.fabric, roughness: 0.84 })), Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ React4.createElement(Ball, { key: i, p: [a * (w / 2 + 0.025), 0.61, 0.42 - i * 0.12], s: [0.018, 0.018, 0.018], metal: 0.6 })), chair && /* @__PURE__ */ React4.createElement(Box, { p: [a * (w / 2 - 0.08), 1.32, -0.2], s: [0.15, 0.63, 0.35], c: color, map: maps.fabric, r: 0.07 }))), seats > 2 && /* @__PURE__ */ React4.createElement("group", { position: [w / 2 - 0.03, 0.96, 0.1] }, /* @__PURE__ */ React4.createElement(Box, { p: [0.06, -0.18, 0], s: [0.09, 0.55, 0.5], c: "#b99d79", map: maps.fabric, r: 0.025 }), Array.from({ length: 7 }, (_, i) => /* @__PURE__ */ React4.createElement(Box, { key: i, p: [0.07, -0.48, -0.21 + i * 0.07], s: [0.018, 0.1, 0.018], c: "#d9c5a2" }))));
}
function Fire({ time }) {
  const flames = useRef3(), light = useRef3();
  useFrame2(({ clock }) => {
    const t = clock.elapsedTime;
    if (light.current) light.current.intensity = (time === "evening" ? 13 : 10) + Math.sin(t * 3.1) * 0.75 + Math.sin(t * 7.7) * 0.3;
    flames.current?.children.forEach((child, i) => {
      child.scale.y = 0.88 + 0.18 * Math.sin(t * 4.2 + i * 1.7);
      child.rotation.z = Math.sin(t * 2.1 + i) * 0.09;
    });
  });
  return /* @__PURE__ */ React4.createElement("group", null, [-0.62, -0.2, 0.22, 0.63].map((x, i) => /* @__PURE__ */ React4.createElement("mesh", { key: i, position: [x, 0.29, 0.16], rotation: [0, 0, Math.PI / 2], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.14, 0.16, 0.73, 10] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: i % 2 ? "#403026" : "#59402c", roughness: 1 }))), /* @__PURE__ */ React4.createElement("group", { ref: flames }, [-0.65, -0.32, 0, 0.34, 0.65].map((x, i) => /* @__PURE__ */ React4.createElement("group", { key: i, position: [x, 0.3, 0.13] }, /* @__PURE__ */ React4.createElement(Ball, { p: [0, 0.28, 0], s: [0.16, 0.4 + i % 2 * 0.12, 0.13], c: "#d36c29" }), /* @__PURE__ */ React4.createElement("mesh", { position: [0, 0.25, 0.07], scale: [0.11, 0.32, 0.1] }, /* @__PURE__ */ React4.createElement("sphereGeometry", { args: [1, 12, 9] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: "#ffb650", emissive: "#ff8e28", emissiveIntensity: 2.2, roughness: 1 })), /* @__PURE__ */ React4.createElement("mesh", { position: [0, 0.1, 0.1], scale: [0.08, 0.15, 0.07] }, /* @__PURE__ */ React4.createElement("sphereGeometry", { args: [1, 12, 9] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: "#ffe0a0", emissive: "#ffd27a", emissiveIntensity: 2 }))))), /* @__PURE__ */ React4.createElement("pointLight", { ref: light, position: [0, 0.9, 0.6], color: "#ffb86a", intensity: 10, distance: 9, decay: 2, castShadow: true, "shadow-mapSize": [512, 512], "shadow-bias": -1e-3 }));
}
function Fireplace({ maps, time }) {
  return /* @__PURE__ */ React4.createElement("group", { position: [-13.8, 0, -5.9] }, /* @__PURE__ */ React4.createElement(Box, { p: [0, 1.45, -0.53], s: [4.28, 2.9, 0.4], c: "#8f7862", r: 0.035 }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 1.06, -0.29], s: [2.85, 2.12, 0.08], c: "#261e1b" }), [-1, 1].map((a) => /* @__PURE__ */ React4.createElement("group", { key: a }, [0.34, 0.86, 1.38, 1.9].map((y, i) => /* @__PURE__ */ React4.createElement(Box, { key: y, p: [a * 1.69, y, 0.01], s: [0.66, 0.49, 0.73], c: i % 2 ? "#b4a087" : "#c0ad93", r: 0.035 })), /* @__PURE__ */ React4.createElement(Box, { p: [a * 1.69, 2.2, 0.02], s: [0.84, 0.16, 0.87], c: ivory }), /* @__PURE__ */ React4.createElement(Box, { p: [a * 1.69, 0.09, 0.15], s: [0.86, 0.18, 0.97], c: "#a08b73" }))), Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * i / 10;
    return /* @__PURE__ */ React4.createElement(Box, { key: i, p: [Math.cos(a) * 1.39, 1.74 + Math.sin(a) * 0.81, 0.05], s: [0.43, 0.32, 0.72], c: i % 2 ? "#c4b296" : "#b7a58b", rot: [0, 0, a - Math.PI / 2] });
  }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 2.74, 0.04], s: [4.42, 0.23, 1.01], c: "#d1b995" }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 2.92, 0.03], s: [4.15, 0.12, 0.86], c: wood, map: maps.grain }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 0.055, 0.34], s: [4.28, 0.11, 1.25], c: "#8c7762" }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 3.95, -0.33], s: [3.15, 1.96, 0.46], c: "#b19b80" }), /* @__PURE__ */ React4.createElement(Box, { p: [0, 3.96, -0.05], s: [1.74, 1.47, 0.1], c: brass }), /* @__PURE__ */ React4.createElement("mesh", { position: [0, 3.96, 0.01] }, /* @__PURE__ */ React4.createElement("planeGeometry", { args: [1.49, 1.23] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { map: maps.portrait, roughness: 0.95 })), [-1.55, 1.55].map((x) => /* @__PURE__ */ React4.createElement("group", { key: x }, /* @__PURE__ */ React4.createElement(Ball, { p: [x, 3.13, 0.06], s: [0.13, 0.19, 0.13], c: "#60776b" }), /* @__PURE__ */ React4.createElement(Box, { p: [x, 3.34, 0.06], s: [0.09, 0.22, 0.09], c: "#dac9a7" }), /* @__PURE__ */ React4.createElement(Ball, { p: [x, 3.48, 0.06], s: [0.027, 0.055, 0.027], c: "#ffd89a" }))), /* @__PURE__ */ React4.createElement("group", { userData: { noBatch: true } }, /* @__PURE__ */ React4.createElement(Fire, { time })), [-0.9, 0.9].map((x) => /* @__PURE__ */ React4.createElement(Box, { key: x, p: [x, 0.34, 0.56], s: [0.06, 0.58, 0.06], c: "#38322b" })), /* @__PURE__ */ React4.createElement(Box, { p: [0, 0.34, 0.56], s: [1.9, 0.035, 0.035], c: "#38322b" }));
}
function Lamp({ x, z, time }) {
  return /* @__PURE__ */ React4.createElement("group", { position: [x, 0, z] }, /* @__PURE__ */ React4.createElement("mesh", { position: [0, 0.08, 0], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.22, 0.28, 0.14, 20] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: wood, roughness: 0.7 })), /* @__PURE__ */ React4.createElement(Box, { p: [0, 0.99, 0], s: [0.055, 1.85, 0.055], c: brass, metal: 0.65 }), /* @__PURE__ */ React4.createElement(Ball, { p: [0, 1.83, 0], s: [0.12, 0.19, 0.12], metal: 0.5 }), /* @__PURE__ */ React4.createElement("mesh", { position: [0, 2.14, 0], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.22, 0.45, 0.53, 28, 1, true] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: "#dbc6a0", side: THREE3.DoubleSide, emissive: "#e4ae66", emissiveIntensity: time === "evening" ? 0.25 : 0.12, roughness: 0.95 })), [1.875, 2.405].map((y, i) => /* @__PURE__ */ React4.createElement("mesh", { key: y, position: [0, y, 0], rotation: [Math.PI / 2, 0, 0] }, /* @__PURE__ */ React4.createElement("torusGeometry", { args: [i ? 0.22 : 0.45, 0.018, 6, 28] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: brass, metalness: 0.5, roughness: 0.4 }))), /* @__PURE__ */ React4.createElement("pointLight", { position: [0, 1.85, 0], intensity: time === "evening" ? 10 : 7, distance: 6, color: "#ffdfaa", decay: 2 }));
}
function LoungeRoom({ weather, time, event }) {
  const maps = useMemo3(textures, []);
  useEffect3(() => () => Object.values(maps).forEach((t) => t.dispose()), [maps]);
  return /* @__PURE__ */ React4.createElement(StaticBatch, { revision: time + weather + event }, /* @__PURE__ */ React4.createElement(Box, { p: [-14.05, -0.12, 0], s: [13.1, 0.24, 13.5], c: "#8b6849", map: maps.grain }), Array.from({ length: 25 }, (_, i) => /* @__PURE__ */ React4.createElement(Box, { key: i, p: [-13.15, 5e-3, -6.5 + i * 0.54], s: [11.23, 7e-3, 0.014], c: "#5d4431" })), /* @__PURE__ */ React4.createElement(Box, { p: [-14.05, 7.15, 0], s: [13.1, 0.18, 13.5], c: "#d3c1a2" }), /* @__PURE__ */ React4.createElement(Box, { p: [-15.85, 3.5, -6.7], s: [9.5, 7, 0.25], c: "#c4ad8e" }), /* @__PURE__ */ React4.createElement(Box, { p: [-8.4, 3.5, -6.7], s: [1.8, 7, 0.25], c: "#c4ad8e" }), /* @__PURE__ */ React4.createElement(Box, { p: [-10.2, 6.15, -6.7], s: [1.8, 1.7, 0.25], c: "#c4ad8e" }), /* @__PURE__ */ React4.createElement(Box, { p: [-20.59, 3.5, 0], s: [0.25, 7, 13.5], c: "#c4ad8e" }), /* @__PURE__ */ React4.createElement(Box, { p: [-14.05, 5.95, 6.7], s: [13.1, 2.2, 0.25], c: "#c4ad8e" }), /* @__PURE__ */ React4.createElement(Box, { p: [-14.05, 0.62, 6.7], s: [13.1, 1.24, 0.25], c: wood }), /* @__PURE__ */ React4.createElement(Box, { p: [-19.47, 2.425, 6.7], s: [2.26, 4.85, 0.25], c: ivory }), /* @__PURE__ */ React4.createElement(Box, { p: [-7.72, 2.425, 6.7], s: [0.44, 4.85, 0.25], c: ivory }), [0.15, 1.42, 6.82].map((y) => /* @__PURE__ */ React4.createElement("group", { key: y }, /* @__PURE__ */ React4.createElement(Box, { p: [-15, y, -6.51], s: [7.4, 0.12, 0.15], c: y > 4 ? ivory : wood }), /* @__PURE__ */ React4.createElement(Box, { p: [-8.4, y, -6.51], s: [1.5, 0.12, 0.15], c: y > 4 ? ivory : wood }), /* @__PURE__ */ React4.createElement(Box, { p: [-20.4, y, 0], s: [0.15, 0.12, 13.3], c: y > 4 ? ivory : wood }))), Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ React4.createElement("group", { key: i }, /* @__PURE__ */ React4.createElement(Box, { p: [-20.39, 0.78, -5.9 + i * 1.3], s: [0.08, 1.18, 1.14], c: "#6b4c37", map: maps.grain }), /* @__PURE__ */ React4.createElement(Box, { p: [-20.33, 0.78, -5.9 + i * 1.3], s: [0.055, 0.92, 0.88], c: "#59402f" }))), [-17.1, -14.46, -11.82, -9.18].map((x) => /* @__PURE__ */ React4.createElement("group", { key: x }, /* @__PURE__ */ React4.createElement("group", { position: [x, 3.08, 6.64], rotation: [0, Math.PI, 0] }, /* @__PURE__ */ React4.createElement("group", { userData: { noBatch: true } }, /* @__PURE__ */ React4.createElement(WindowLandscape, { width: 2.48, height: 3.65, time, weather, event }))), /* @__PURE__ */ React4.createElement(Box, { p: [x, 3.08, 6.7], s: [2.54, 3.7, 0.07], c: time === "evening" ? "#566d81" : weather === "rain" ? "#91a9a9" : "#b9ccc1" }), /* @__PURE__ */ React4.createElement(Box, { p: [x - 1.29, 3.08, 6.59], s: [0.12, 3.9, 0.2], c: wood }), /* @__PURE__ */ React4.createElement(Box, { p: [x, 3.1, 6.56], s: [2.6, 0.09, 0.2], c: wood }), /* @__PURE__ */ React4.createElement(Box, { p: [x, 1.24, 6.48], s: [2.64, 0.15, 0.38], c: "#b29470" }))), [-18.22, -7.98].map((x) => /* @__PURE__ */ React4.createElement("group", { key: x }, Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ React4.createElement("mesh", { key: i, position: [x + (i - 2) * 0.11, 2.95, 6.32], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.12, 0.13, 4.15, 12] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: "#694047", map: maps.fabric, roughness: 1 }))), /* @__PURE__ */ React4.createElement(Box, { p: [x, 1.65, 6.18], s: [0.58, 0.09, 0.06], c: brass }))), /* @__PURE__ */ React4.createElement(Box, { p: [-13.15, 5, 6.35], s: [11.2, 0.16, 0.26], c: wood }), /* @__PURE__ */ React4.createElement("mesh", { position: [-13.66, 0.025, -0.25], rotation: [-Math.PI / 2, 0, 0], receiveShadow: true }, /* @__PURE__ */ React4.createElement("planeGeometry", { args: [7, 7.2] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { map: maps.rug, roughness: 1 })), [-3.9, 3.4].map((z) => Array.from({ length: 30 }, (_, i) => /* @__PURE__ */ React4.createElement(Box, { key: `${z}/${i}`, p: [-17.05 + i * 0.23, 0.029, z], s: [0.027, 0.012, 0.16], c: "#c1a67d" }))), /* @__PURE__ */ React4.createElement(Fireplace, { maps, time }), SOFAS.map((item, i) => /* @__PURE__ */ React4.createElement(UpholsteredSeat, { key: i, item, maps })), /* @__PURE__ */ React4.createElement(Box, { p: [-13.4, 0.36, 0.15], s: [1.75, 0.14, 0.85], c: "#704c31", map: maps.grain, r: 0.065 }), [-0.66, 0.66].flatMap((x) => [-0.24, 0.24].map((z) => /* @__PURE__ */ React4.createElement(Foot, { key: `${x}/${z}`, x: -13.4 + x, z: 0.15 + z, map: maps.grain }))), /* @__PURE__ */ React4.createElement(Lamp, { x: -17.9, z: -3.3, time }), /* @__PURE__ */ React4.createElement(Lamp, { x: -8.25, z: 4.9, time }), [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React4.createElement("mesh", { key: i, position: [-16.35 + (i % 3 - 1) * 0.29, 0.15 + Math.floor(i / 3) * 0.25, -5.8], rotation: [Math.PI / 2, 0, 0], castShadow: true }, /* @__PURE__ */ React4.createElement("cylinderGeometry", { args: [0.123, 0.15, 0.67, 12] }), /* @__PURE__ */ React4.createElement("meshStandardMaterial", { color: i % 2 ? "#624431" : "#926c46", roughness: 1 }))));
}

// src/resourcePool.js
function createResourcePool(load, dispose) {
  const entries = /* @__PURE__ */ new Map();
  return { acquire(key) {
    let entry = entries.get(key);
    if (!entry) {
      entry = { refs: 0, value: null, ready: false };
      entries.set(key, entry);
      entry.promise = Promise.resolve().then(() => load(key)).then((value) => {
        entry.value = value;
        entry.ready = true;
        if (entry.refs === 0) dispose(value);
        return value;
      }, (error) => {
        if (entries.get(key) === entry) entries.delete(key);
        throw error;
      });
    }
    entry.refs++;
    let released = false;
    return { promise: entry.promise, release() {
      if (released) return;
      released = true;
      if (--entry.refs === 0) {
        if (entries.get(key) === entry) entries.delete(key);
        if (entry.ready) dispose(entry.value);
      }
    } };
  } };
}

// src/BookCover.jsx
import { useThree } from "@react-three/fiber";
import React5, { useEffect as useEffect4, useState, useMemo as useMemo4 } from "react";
import { TextureLoader, SRGBColorSpace as SRGBColorSpace3, CanvasTexture as CanvasTexture3 } from "three";
var coverPools = /* @__PURE__ */ new WeakMap();
function coverPool(gl) {
  let pool = coverPools.get(gl);
  if (!pool) {
    const loader = new TextureLoader().setCrossOrigin("anonymous");
    pool = createResourcePool(async (src) => {
      const texture = await loader.loadAsync(src);
      texture.colorSpace = SRGBColorSpace3;
      texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      return texture;
    }, (texture) => texture.dispose());
    coverPools.set(gl, pool);
  }
  return pool;
}
function BookCoverMesh({ url, position = [0, 0, 0], rotation = [0, 0, 0], size = [0.3, 0.4], onColor }) {
  const { gl } = useThree();
  const src = spineSource(url) || normalizeCoverUrl(url), [loaded, setLoaded] = useState(null);
  useEffect4(() => {
    if (!src) return;
    let live = true;
    const lease = coverPool(gl).acquire(src);
    lease.promise.then((t) => {
      if (!live) return;
      setLoaded({ src, texture: t });
      if (onColor) {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 32;
          canvas.height = 32;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(t.image, 0, 0, 32, 32);
          onColor(coverColor(ctx.getImageData(0, 0, 32, 32).data));
        } catch {
        }
      }
    }, () => {
      if (live) setLoaded(null);
    });
    return () => {
      live = false;
      lease.release();
    };
  }, [src, gl, onColor]);
  if (!src || loaded?.src !== src) return null;
  return /* @__PURE__ */ React5.createElement("mesh", { userData: { noCameraCollision: true }, position, rotation }, /* @__PURE__ */ React5.createElement("planeGeometry", { args: fitImage(loaded.texture.image.width, loaded.texture.image.height, size) }), /* @__PURE__ */ React5.createElement("meshBasicMaterial", { map: loaded.texture, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 }));
}
function SpineTitle({ title, width }) {
  const texture = useMemo4(() => {
    const c = document.createElement("canvas");
    c.width = 192;
    c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#eee2c8";
    x.fillRect(0, 0, 192, 256);
    x.fillStyle = "#342b22";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const chars = Array.from(title || "");
    const lines = [];
    for (let i = 0; i < chars.length; i += 4) lines.push(chars.slice(i, i + 4).join(""));
    const count = Math.max(1, lines.length);
    x.font = `bold ${Math.min(40, 220 / count)}px sans-serif`;
    lines.forEach((line, i) => x.fillText(line, 96, 18 + (i + 0.5) * 220 / count, 176));
    const t = new CanvasTexture3(c);
    t.colorSpace = SRGBColorSpace3;
    return t;
  }, [title]);
  useEffect4(() => () => texture.dispose(), [texture]);
  return /* @__PURE__ */ React5.createElement("mesh", { userData: { noCameraCollision: true }, position: [0, -0.15, 0.197] }, /* @__PURE__ */ React5.createElement("planeGeometry", { args: [width, 0.2] }), /* @__PURE__ */ React5.createElement("meshBasicMaterial", { map: texture, toneMapped: false }));
}

// src/GroundFloor.jsx
var cream = "#cbb394";
var oak = "#765036";
var gold = "#c79c55";
var covers = ["#7a4739", "#536047", "#7a6a46", "#4b596c", "#734d57", "#a27a52"];
var click = (action) => action ? { onClick: (e) => {
  e.stopPropagation();
  action();
}, onPointerOver: () => {
  document.body.style.cursor = "pointer";
}, onPointerOut: () => {
  document.body.style.cursor = "";
} } : {};
function Box2({ p, s, c = oak, rot = [0, 0, 0], metal = 0, opacity = 1, glow }) {
  return /* @__PURE__ */ React6.createElement("mesh", { position: p, rotation: rot, receiveShadow: true }, /* @__PURE__ */ React6.createElement("boxGeometry", { args: s }), /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: c, metalness: metal, roughness: 0.72, transparent: opacity < 1, opacity, depthWrite: opacity === 1, emissive: glow || "#000", emissiveIntensity: glow?.length ? 1.5 : 0 }));
}
function Round({ p, r = 0.2, c = gold, scale = [1, 1, 1] }) {
  return /* @__PURE__ */ React6.createElement("mesh", { position: p, scale }, /* @__PURE__ */ React6.createElement("sphereGeometry", { args: [r, 16, 12] }), /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: c, roughness: 0.55 }));
}
function Ring({ p, r = 0.3, c = gold, rot = [0, 0, 0] }) {
  return /* @__PURE__ */ React6.createElement("mesh", { position: p, rotation: rot }, /* @__PURE__ */ React6.createElement("torusGeometry", { args: [r, 0.021, 8, 30] }), /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: c, metalness: 0.45, roughness: 0.5 }));
}
function Plate({ p, label, w = 1.65, h = 0.32, c = gold, onClick }) {
  const texture = useMemo5(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 768, 160);
    ctx.strokeStyle = "#62472d";
    ctx.lineWidth = 4;
    ctx.strokeRect(13, 13, 742, 134);
    ctx.font = 'bold 69px "Malgun Gothic", "Noto Sans CJK KR", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#271b13";
    ctx.fillText(label, 384, 82, 705);
    const map = new THREE4.CanvasTexture(canvas);
    map.colorSpace = THREE4.SRGBColorSpace;
    return map;
  }, [c, label]);
  useEffect5(() => () => texture.dispose(), [texture]);
  return /* @__PURE__ */ React6.createElement("group", { position: p, ...click(onClick) }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0, 0], s: [w, h, 0.07], c, metal: 0.42 }), /* @__PURE__ */ React6.createElement("mesh", { position: [0, 0, 0.038] }, /* @__PURE__ */ React6.createElement("planeGeometry", { args: [w * 0.97, h * 0.93] }), /* @__PURE__ */ React6.createElement("meshBasicMaterial", { map: texture })));
}
function Floor({ x, z, w, d, c = oak, opening = false }) {
  if (opening) return /* @__PURE__ */ React6.createElement("group", null, cutFloor([x - w / 2, x + w / 2, z - d / 2, z + d / 2]).map(([l, r, b, f], i) => /* @__PURE__ */ React6.createElement(Floor, { key: i, x: (l + r) / 2, z: (b + f) / 2, w: r - l, d: f - b, c })));
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Box2, { p: [x, -0.14, z], s: [w, 0.27, d], c }), Array.from({ length: Math.ceil(d / 0.75) - 1 }, (_, i) => /* @__PURE__ */ React6.createElement(Box2, { key: i, p: [x, 1e-3, z - d / 2 + (i + 1) * 0.75], s: [w, 8e-3, 0.012], c: "#4b3026" })));
}
function Wall({ x, z, w, d, h = 5 }) {
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Box2, { p: [x, h / 2, z], s: [w, h, d], c: cream }), /* @__PURE__ */ React6.createElement(Box2, { p: [x, 0.59, z], s: [w + 0.04, 1.18, d + 0.04], c: "#63402d" }), /* @__PURE__ */ React6.createElement(Box2, { p: [x, 1.19, z], s: [w + 0.08, 0.11, d + 0.08], c: "#926744" }), /* @__PURE__ */ React6.createElement(Box2, { p: [x, h - 0.15, z], s: [w + 0.06, 0.21, d + 0.06], c: "#8f6746" }));
}
function Arch({ x = 0, z, turn = 0, title, top = HALL_ARCH.wallTop }) {
  const curve = useMemo5(() => new THREE4.CatmullRomCurve3(Array.from({ length: 31 }, (_, i) => {
    const t = i * Math.PI / 30;
    return new THREE4.Vector3(HALL_ARCH.halfWidth * Math.cos(t), HALL_ARCH.spring + HALL_ARCH.rise * Math.sin(t), 0);
  })), []);
  const infill = useMemo5(() => {
    const shape = new THREE4.Shape(archInfillPoints().map(([x2, y]) => new THREE4.Vector2(x2, y === HALL_ARCH.wallTop ? top : y)));
    return new THREE4.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: false });
  }, [top]);
  useEffect5(() => () => infill.dispose(), [infill]);
  return /* @__PURE__ */ React6.createElement("group", { position: [x, 0, z], rotation: [0, turn, 0] }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, top - 0.07, 0], s: [4.4, 0.14, 0.9], c: cream }), /* @__PURE__ */ React6.createElement("mesh", { geometry: infill, position: [0, 0, -0.14], receiveShadow: true }, /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: cream, roughness: 0.85 })), [-2.02, 2.02].map((a) => /* @__PURE__ */ React6.createElement("group", { key: a }, /* @__PURE__ */ React6.createElement(Box2, { p: [a, 2.17, 0], s: [0.33, 4.34, 0.39], c: "#976d48" }), /* @__PURE__ */ React6.createElement(Box2, { p: [a, 0.16, 0], s: [0.54, 0.32, 0.54] }), /* @__PURE__ */ React6.createElement(Box2, { p: [a, 4.31, 0], s: [0.46, 0.22, 0.51], c: gold }))), /* @__PURE__ */ React6.createElement("mesh", null, /* @__PURE__ */ React6.createElement("tubeGeometry", { args: [curve, 36, 0.15, 10, false] }), /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: "#a78059" })), /* @__PURE__ */ React6.createElement(Plate, { p: [0, 6.12, 0.13], label: title, w: 1.65 }));
}
function Lamp2({ p, ceiling }) {
  const mount = suspension(p[1], underside(ceiling));
  return /* @__PURE__ */ React6.createElement("group", { position: p }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, mount.center, 0], s: [0.06, mount.length, 0.06], c: gold }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, mount.cap, 0], s: [0.3, 0.1, 0.3], c: gold, metal: 0.6 }), /* @__PURE__ */ React6.createElement(Round, { p: [0, 0, 0], r: 0.23, c: "#ffdfa1" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, -0.03, 0], s: [0.58, 0.12, 0.58], c: "#876143", metal: 0.6 }));
}
function Rug({ x, z, w, d, c }) {
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Box2, { p: [x, 0.018, z], s: [w, 0.024, d], c: gold }), /* @__PURE__ */ React6.createElement(Box2, { p: [x, 0.033, z], s: [w - 0.14, 0.014, d - 0.14], c }), /* @__PURE__ */ React6.createElement(Ring, { p: [x, 0.052, z], r: Math.min(w, d) * 0.3, rot: [Math.PI / 2, 0, 0] }));
}
function Desk({ x, z, wide = false, onNote }) {
  const w = wide ? 3.2 : 1.95;
  return /* @__PURE__ */ React6.createElement("group", { position: [x, 0, z] }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.86, 0], s: [w, 0.15, 0.8] }), [-w / 2 + 0.14, w / 2 - 0.14].flatMap((a) => [-0.28, 0.28].map((b) => /* @__PURE__ */ React6.createElement(Box2, { key: a + "/" + b, p: [a, 0.42, b], s: [0.12, 0.82, 0.12], c: "#503226" }))), /* @__PURE__ */ React6.createElement("group", { ...click(onNote) }, /* @__PURE__ */ React6.createElement(Box2, { p: [-0.25, 0.95, 0.06], s: [0.53, 0.05, 0.36], c: "#ead6ab" }), /* @__PURE__ */ React6.createElement(Box2, { p: [-0.25, 0.981, 0.06], s: [0.012, 0.012, 0.34], c: "#95704d" })), /* @__PURE__ */ React6.createElement(Round, { p: [0.55, 1.14, -0.16], r: 0.17, c: "#d9ae59" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0.55, 1, -0.16], s: [0.07, 0.19, 0.08], c: gold }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.46, 0.78], s: [0.65, 0.16, 0.62], c: "#526754" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.76, 1.04], s: [0.66, 0.57, 0.12], c: "#526754" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.21, 0.78], s: [0.38, 0.42, 0.37], c: "#4c3020" }));
}
function ArtFrame({ x, y, z, kind = "map" }) {
  const colors = kind === "art" ? ["#c98e5b", "#53695d", "#a85f4b"] : ["#ad8656", "#906d46", "#c8a870"];
  return /* @__PURE__ */ React6.createElement("group", { position: [x, y, z] }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0, 0], s: [0.7, 0.63, 0.075], c: gold }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0, 0.046], s: [0.59, 0.52, 0.025], c: "#e2c89a" }), colors.map((c, i) => /* @__PURE__ */ React6.createElement(Box2, { key: c, p: [i * 0.12 - 0.12, (i % 2 - 0.5) * 0.13, 0.066], s: [0.22, 0.07 + i * 0.065, 0.015], c, rot: [0, 0, i * 0.43 - 0.4] })));
}
function Display({ id }) {
  if (id === "literature") return /* @__PURE__ */ React6.createElement(React6.Fragment, null, [0, 1, 2].map((i) => /* @__PURE__ */ React6.createElement(Box2, { key: i, p: [0.3, 3.78 + i * 0.085, 0.18], s: [0.57 - i * 0.025, 0.073, 0.37], c: covers[i], rot: [0, i * 0.1, 0] })));
  if (id === "humanities") return /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Box2, { p: [-0.55, 3.77, 0.17], s: [0.43, 0.13, 0.33], c: "#cdbca0" }), /* @__PURE__ */ React6.createElement(Round, { p: [-0.55, 3.94, 0.17], r: 0.19, c: "#dacbb1", scale: [1, 0.66, 0.74] }), /* @__PURE__ */ React6.createElement(Round, { p: [-0.55, 4.16, 0.17], r: 0.13, c: "#dacbb1", scale: [0.81, 1.21, 0.84] }), /* @__PURE__ */ React6.createElement(Round, { p: [0.5, 3.99, 0.18], r: 0.23, c: "#708784" }), /* @__PURE__ */ React6.createElement(Ring, { p: [0.5, 3.99, 0.18], r: 0.26, rot: [0.4, 0, -0.5] }), /* @__PURE__ */ React6.createElement(ArtFrame, { x: 0, y: 4.72, z: -0.14, kind: "portrait" }));
  if (id === "history") return /* @__PURE__ */ React6.createElement(React6.Fragment, null, [-0.79, 0, 0.79].map((x) => /* @__PURE__ */ React6.createElement(ArtFrame, { key: x, x, y: 4.23, z: -0.14 })), /* @__PURE__ */ React6.createElement(Ring, { p: [0, 4.23, -0.048], r: 0.17 }));
  if (id === "science") return /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Round, { p: [-0.57, 4.01, 0.12], r: 0.18, c: "#dfb365" }), /* @__PURE__ */ React6.createElement(Ring, { p: [-0.57, 4.01, 0.12], r: 0.3, rot: [1, 0.2, 0] }), /* @__PURE__ */ React6.createElement(Round, { p: [-0.32, 4.08, 0.17], r: 0.073, c: "#819a9c" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0.56, 4.22, 0.15], s: [0.66, 0.16, 0.17], c: gold, rot: [0, 0, 0.44] }), /* @__PURE__ */ React6.createElement(Box2, { p: [0.51, 3.96, 0.15], s: [0.07, 0.39, 0.07], c: "#483628" }), /* @__PURE__ */ React6.createElement(Box2, { p: [0.97, 3.9, 0.16], s: [0.085, 0.26, 0.09], c: "#ab9c79", rot: [0, 0, -0.27] }), /* @__PURE__ */ React6.createElement(Box2, { p: [0.97, 3.78, 0.15], s: [0.24, 0.045, 0.23], c: gold }));
  if (id === "art") return /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(ArtFrame, { x: -0.55, y: 4.17, z: -0.08, kind: "art" }), /* @__PURE__ */ React6.createElement(ArtFrame, { x: 0.16, y: 4.45, z: -0.13, kind: "art" }), /* @__PURE__ */ React6.createElement(Round, { p: [0.76, 3.93, 0.16], r: 0.17, c: "#c48663", scale: [1, 1.38, 1] }), /* @__PURE__ */ React6.createElement(Round, { p: [0.9, 3.83, 0.29], r: 0.14, c: "#dfb476", scale: [1.5, 0.63, 0.82] }));
  return /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(ArtFrame, { x: -0.68, y: 4.17, z: -0.08 }), /* @__PURE__ */ React6.createElement(ArtFrame, { x: 0.48, y: 4.17, z: -0.08, kind: "art" }), /* @__PURE__ */ React6.createElement(Round, { p: [0.07, 3.85, 0.23], r: 0.13, c: "#e0c6a4", scale: [1, 0.6, 1] }), /* @__PURE__ */ React6.createElement(Ring, { p: [0.22, 3.85, 0.23], r: 0.065 }));
}
function Bookcase({ item, genre, onGenre, onPick, heldBook }) {
  const { wood: wood2, trim, plate, id, name } = genre;
  const history = id === "history";
  return /* @__PURE__ */ React6.createElement("group", { position: [item.x, 0, item.z], rotation: [0, item.z > 0 ? Math.PI : 0, 0] }, /* @__PURE__ */ React6.createElement(StaticBatch, { revision: [id, wood2, trim, plate].join(":") }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 1.83, -0.27], s: [2.9, 3.66, 0.22], c: wood2 }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.28, 0.02], s: [2.95, 0.56, 0.75], c: wood2 }), [0.19, 0.39].map((y) => /* @__PURE__ */ React6.createElement("group", { key: y }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, y, 0.41], s: [2.53, 0.15, 0.06], c: trim }), (history || id === "science" ? [-0.81, 0, 0.81] : [0]).map((x) => /* @__PURE__ */ React6.createElement(Box2, { key: x, p: [x, y, 0.46], s: [0.13, 0.04, 0.045], c: plate, metal: 0.5 })))), [-1.37, 1.37].map((x) => /* @__PURE__ */ React6.createElement("group", { key: x }, /* @__PURE__ */ React6.createElement(Box2, { p: [x, 1.96, 0.02], s: [0.22, 3.33, 0.66], c: wood2 }), (id === "literature" ? [-0.072, 0, 0.072] : [0]).map((a) => /* @__PURE__ */ React6.createElement(Box2, { key: a, p: [x + a, 1.96, 0.363], s: [0.022, 3.02, 0.025], c: trim })), [0.6, 3.37].map((y) => /* @__PURE__ */ React6.createElement(Box2, { key: y, p: [x, y, 0.07], s: [0.33, 0.18, 0.73], c: trim })))), [0.67, 1.32, 1.97, 2.62].map((y, row) => /* @__PURE__ */ React6.createElement("group", { key: y }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, y - 0.05, 0.02], s: [2.55, 0.11, 0.68], c: trim }), Array.from({ length: 6 }, (_, i) => {
    const book = item.books[row * 6 + i];
    if (!book || book.id === heldBook) return null;
    const { height: h, thickness: thick } = bookDimensions(book.pages);
    return /* @__PURE__ */ React6.createElement("group", { key: i, userData: { noBatch: true }, position: [(i - 2.5) * 0.373, y + h / 2, 0.15], ...click(book ? () => onPick(book.id) : null) }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0, 0], s: [thick, h, 0.35], c: book?.color || covers[(i + row) % covers.length] }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, h * 0.23, 0.178], s: [thick * 0.85, 0.016, 0.014], c: book ? gold : "#a18262", metal: book ? 0.45 : 0 }), shelfImage(book) && /* @__PURE__ */ React6.createElement(BookCoverMesh, { url: shelfImage(book), position: [0, spineSource(book.spine) ? 0 : 0.12, 0.196], size: [thick - 8e-3, spineSource(book.spine) ? h - 0.018 : 0.27] }), !spineSource(book.spine) && /* @__PURE__ */ React6.createElement(SpineTitle, { title: book.title, width: thick - 8e-3 }), book && /* @__PURE__ */ React6.createElement(Round, { p: [0, -h * 0.23, 0.182], r: 0.018, scale: [1, 1, 0.28] }));
  }))), history && [-0.65, 0.65].map((x) => /* @__PURE__ */ React6.createElement("group", { key: x }, /* @__PURE__ */ React6.createElement(Box2, { p: [x, 1.96, 0.34], s: [1.16, 2.6, 0.02], c: "#b3c8c6", opacity: 0.16 }), /* @__PURE__ */ React6.createElement(Box2, { p: [x - 0.61, 1.96, 0.35], s: [0.052, 2.66, 0.065], c: trim }))), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 3.51, 0.02], s: [3.01, 0.31, 0.73], c: wood2 }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 3.7, 0.03], s: [3.14, 0.13, 0.82], c: trim }), (id === "literature" || id === "humanities" || id === "art") && [-0.97, 0.97].map((x) => /* @__PURE__ */ React6.createElement(Round, { key: x, p: [x, 3.51, 0.41], r: 0.105, c: trim, scale: [1.32, 0.82, 0.52] })), /* @__PURE__ */ React6.createElement("group", { userData: { noBatch: true } }, /* @__PURE__ */ React6.createElement(Plate, { label: `${name} \xB7 ${item.number}`, p: [0, 3.5, 0.437], c: plate, onClick: () => onGenre(id) })), id === "languages" && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Plate, { p: [-0.68, 3.16, 0.36], label: "English", w: 0.82, h: 0.21, c: plate }), /* @__PURE__ */ React6.createElement(Plate, { p: [0.68, 3.16, 0.36], label: "Fran\xE7ais", w: 0.82, h: 0.21, c: plate })), /* @__PURE__ */ React6.createElement(Display, { id })));
}
function Stacks({ layout, onGenre, onPick, heldBook }) {
  const w = layout.end - 7.15, x = 7.15 + w / 2;
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Floor, { opening: true, x, z: 0, w, d: 11.65, c: "#825e43" }), /* @__PURE__ */ React6.createElement(Wall, { x: x - 0.5, z: 5.85, w: w - 1, d: 0.26, h: 10.3 }), /* @__PURE__ */ React6.createElement(Wall, { x: x - 0.5, z: -5.85, w: w - 1, d: 0.26, h: 10.3 }), /* @__PURE__ */ React6.createElement(Floor, { x: layout.end + 3.5, z: 0, w: 9, d: 24 }), [-12, 12].map((z) => /* @__PURE__ */ React6.createElement(Wall, { key: z, x: layout.end + 3.5, z, w: 9, d: 0.26, h: 10.3 })), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement("group", { key: a }, /* @__PURE__ */ React6.createElement(Wall, { x: layout.end - 1, z: a * 8.9, w: 0.26, d: 6.2, h: 10.3 }), /* @__PURE__ */ React6.createElement(Wall, { x: layout.end + 8, z: a * 7.1, w: 0.26, d: 9.8, h: 10.3 }))), /* @__PURE__ */ React6.createElement("group", { position: [layout.end + 8, 0, 0], scale: [1, 1, 1.24] }, /* @__PURE__ */ React6.createElement(Arch, { z: 0, turn: -Math.PI / 2, title: "\uB3D9\uCABD \uC794\uB514 \uB4E4\uD310", top: 10.3 })), /* @__PURE__ */ React6.createElement(Box2, { p: [layout.end + 3.5, 10.4, 0], s: [9, 0.16, 24], c: cream }), DESKS.map(([a, z]) => /* @__PURE__ */ React6.createElement(Desk, { key: a + "/" + z, x: a, z })), layout.sections.map(({ genre, cases, start }) => /* @__PURE__ */ React6.createElement("group", { key: genre.id }, /* @__PURE__ */ React6.createElement(Rug, { x: start, z: 0, w: 2.45, d: 3.45, c: genre.wood }), cases.map((item) => /* @__PURE__ */ React6.createElement(Bookcase, { key: item.number, item, genre, onGenre, onPick, heldBook })))));
}
function SecretCabinet({ x = 0, half = 0, moving, open, onKey, onReady }) {
  const ref = useRef4();
  const ready = useRef4(false), progress = useRef4(0);
  useFrame3((_, dt) => {
    if (!moving || !ref.current) return;
    progress.current = advanceGate(progress.current, open, dt);
    const pose = gatePose(progress.current, half);
    ref.current.position.set(pose.x, 0, pose.z);
    ref.current.rotation.y = pose.rotation;
    if (open && half === 1 && !ready.current && progress.current === 1) {
      ready.current = true;
      onReady();
    }
  });
  useEffect5(() => {
    if (!open) ready.current = false;
  }, [open]);
  const w = moving ? 1.48 : 2.72;
  return /* @__PURE__ */ React6.createElement("group", { position: [x, 0, -14.65], scale: [1, SECRET_BOOKCASE_SCALE, 1] }, /* @__PURE__ */ React6.createElement("group", { ref }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 1.79, -0.24], s: [w, 3.58, 0.27], c: "#57382a" }), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement(Box2, { key: a, p: [a * (w / 2 - 0.065), 1.8, 0], s: [0.13, 3.6, 0.57], c: "#67422e" })), [0.44, 1.12, 1.8, 2.48, 3.19].map((y, j) => /* @__PURE__ */ React6.createElement("group", { key: y }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, y, 0], s: [w, 0.115, 0.64], c: "#986943" }), j < 4 && Array.from({ length: moving ? 5 : 10 }, (_, i) => {
    const flag = moving && half === 1 && j === 1 && i === 1;
    return /* @__PURE__ */ React6.createElement("group", { key: i, position: [-w / 2 + 0.24 + i * (moving ? 0.235 : 0.245), y + 0.29, 0.08], ...click(flag && !open ? onKey : null) }, /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0, 0], s: [0.185, 0.45 + i % 3 * 0.045, 0.34], c: flag ? "#9c5636" : covers[(i + j) % covers.length] }), flag && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 0.08, 0.177], s: [0.185, 0.046, 0.026], c: "#ffce76", glow: "#b17b2b" }), /* @__PURE__ */ React6.createElement(Round, { p: [0, -0.056, 0.177], r: 0.057 }))));
  }))), /* @__PURE__ */ React6.createElement(Box2, { p: [0, 3.57, 0.01], s: [w + 0.04, 0.14, 0.68], c: "#a07349" })));
}
function North({ open, onKey, onReady, onNote }) {
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: -9.97, w: 4.55, d: 6.36 }), /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: -14.03, w: 9.5, d: 1.87 }), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement("group", { key: a }, /* @__PURE__ */ React6.createElement(Wall, { x: a * 2.24, z: -10, w: 0.22, d: 6.48, h: 6.5 }), /* @__PURE__ */ React6.createElement(Wall, { x: a * 3.5, z: -13.08, w: 2.62, d: 0.22, h: 6.5 }), /* @__PURE__ */ React6.createElement(Wall, { x: a * 4.74, z: -14.01, w: 0.22, d: 1.95, h: 6.5 }), /* @__PURE__ */ React6.createElement(Wall, { x: a * 3.12, z: -14.96, w: 3.46, d: 0.22, h: 6.5 }), /* @__PURE__ */ React6.createElement(SecretCabinet, { x: a * 3.13 }))), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement(SecretCabinet, { key: a, x: a * 0.75, half: a, moving: true, open, onKey, onReady })), /* @__PURE__ */ React6.createElement(Box2, { p: [0, (CORRIDOR_TOP + SECRET_BOOKCASE_TOP) / 2, -14.96], s: [3.05, CORRIDOR_TOP - SECRET_BOOKCASE_TOP, 0.24], c: cream }), /* @__PURE__ */ React6.createElement(Box2, { p: [0, SECRET_BOOKCASE_TOP + 0.06, -14.59], s: [3.1, 0.12, 0.22], c: "#896744" }), /* @__PURE__ */ React6.createElement(Lamp2, { p: [0, 3.63, -10.6], ceiling: CORRIDOR_CEILING }), /* @__PURE__ */ React6.createElement(Lamp2, { p: [0, 3.4, -13.3], ceiling: CORRIDOR_CEILING }), open && /* @__PURE__ */ React6.createElement(React6.Fragment, null, /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: -17, w: 2.95, d: 4.08 }), /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: -24.3, w: 14.5, d: 10.65, c: "#79523b" }), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement("group", { key: a }, /* @__PURE__ */ React6.createElement(Wall, { x: a * 1.47, z: -16.95, w: 0.21, d: 4.08, h: 5.9 }), /* @__PURE__ */ React6.createElement(Wall, { x: a * 4.3, z: -19, w: 5.6, d: 0.23, h: 7.6 }), a < 0 && /* @__PURE__ */ React6.createElement(Wall, { x: a * 7.23, z: -24.3, w: 0.23, d: 10.62, h: 7.6 }), /* @__PURE__ */ React6.createElement("group", { position: [a * 5.55, 0, -29] }, /* @__PURE__ */ React6.createElement(Box2, { p: [0, 1.25, 0], s: [2, 2.5, 0.55], c: "#593a2d" }), [0.46, 1.15, 1.84].map((y) => /* @__PURE__ */ React6.createElement(Box2, { key: y, p: [0, y, 0.25], s: [1.8, 0.11, 0.4], c: "#ac7e55" }))))), /* @__PURE__ */ React6.createElement(Wall, { x: 0, z: -29.63, w: 14.6, d: 0.24, h: 7.6 }), /* @__PURE__ */ React6.createElement(Lamp2, { p: [0, 2.93, -17.2], ceiling: PASSAGE_CEILING }), /* @__PURE__ */ React6.createElement("pointLight", { position: [0, 5.8, -25], intensity: 12, distance: 10, color: "#ffd4a4" })));
}
function GroundFloor({ sceneTime, event, layout, map, weather, time, open, onKey, onReady, onGenre, onPick, onNote, heldBook }) {
  return /* @__PURE__ */ React6.createElement("group", null, /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: 7.39, w: 5.6, d: 0.54, c: "#76685c" }), map && /* @__PURE__ */ React6.createElement(Floor, { x: 0, z: 9.45, w: 5.6, d: 4.5, c: "#76685c" }), /* @__PURE__ */ React6.createElement(Floor, { opening: true, x: 0, z: 0.15, w: 15, d: 14.1, c: "#8a654a" }), /* @__PURE__ */ React6.createElement(Rug, { x: 0, z: 0, w: 5.1, d: 4.7, c: "#684a41" }), [-1, 1].map((a) => /* @__PURE__ */ React6.createElement("group", { key: a }, /* @__PURE__ */ React6.createElement(Wall, { x: a * 4.79, z: -6.8, w: 5.44, d: 0.28, h: 7.2 }), /* @__PURE__ */ React6.createElement(Wall, { x: a * 5.15, z: 7.2, w: 4.72, d: 0.24, h: 7.2 }), [-4.48, 4.65].map((z) => /* @__PURE__ */ React6.createElement(Wall, { key: z, x: a * 7.5, z, w: 0.25, d: z < 0 ? 4.78 : 5.1, h: 7.2 })), /* @__PURE__ */ React6.createElement(Arch, { x: a * 7.5, z: 0, turn: -a * Math.PI / 2, title: a < 0 ? "\uBCBD\uB09C\uB85C \uB77C\uC6B4\uC9C0" : "\uC11C\uAC00" }))), /* @__PURE__ */ React6.createElement(Arch, { z: -6.82, title: "\uBD81\uCABD \uBCF5\uB3C4" }), /* @__PURE__ */ React6.createElement(Arch, { z: 7.25, turn: Math.PI, title: "\uC911\uC559 \uD640" }), /* @__PURE__ */ React6.createElement(LoungeRoom, { time: sceneTime || time, weather, event }), /* @__PURE__ */ React6.createElement(Stacks, { layout, onGenre, onPick, heldBook }), /* @__PURE__ */ React6.createElement(North, { open, onKey, onReady, onNote }));
}
export {
  Bookcase,
  Box2 as Box,
  GroundFloor as default
};
