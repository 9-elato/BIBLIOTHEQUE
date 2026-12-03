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

// src/ambientUpdates.js
function ambientUpdateDue(object, now, last, interval = 1 / 24) {
  for (let o = object; o; o = o.parent) if (!o.visible) return false;
  return Boolean(object) && (last === null || now - last >= interval || now < last);
}

// src/gardenLampSupports.js
function gardenLampSupports(kind, height, side = 1) {
  const frame = [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ p: [x * 0.09, 0, z * 0.09], s: [0.014, 0.3, 0.014] })));
  if (kind === "low") return [
    { p: [0, -height + 0.02, 0], s: [0.28, 0.04, 0.28] },
    { p: [0, (-height - 0.15) / 2, 0], s: [0.045, height - 0.15, 0.045] },
    ...frame
  ];
  if (kind === "wall") return [
    // The wall column is x=±5.25,z=-11.1; the lantern is x=±5.1,z=-11.2.
    { p: [side * 0.15, 0.15, 0.1], s: [0.12, 0.28, 0.1] },
    { p: [side * 0.075, 0.15, 0.05], s: [0.15, 0.04, 0.14] },
    ...frame
  ];
  return frame;
}

// src/eastMeadowLayout.js
var MEADOW_STAIRS = { id: "meadow", from: [20, 0, -15.9], to: [8.15, 7.2, -15.9], width: 2, steps: 38 };

// src/greenhouseLayout.js
var GARDEN_LEVEL = 7.2;
var FOUNTAIN = { x: 0, z: -14, radius: 1.32 };
var POND = { x: -6.65, z: -14.6, radius: 1.22 };
var GARDEN_SEATING = [
  { id: "conservatory-sofa-left", label: "\uC628\uC2E4 \uB77C\uD0C4 \uC18C\uD30C \uC67C\uCABD", x: 7.15, z: -13, turn: -Math.PI / 2, height: 0.64, side: -0.48, style: "sofa" },
  { id: "conservatory-sofa-right", label: "\uC628\uC2E4 \uB77C\uD0C4 \uC18C\uD30C \uC624\uB978\uCABD", x: 7.15, z: -13, turn: -Math.PI / 2, height: 0.64, side: 0.48, style: "sofa" },
  { id: "conservatory-pond", label: "\uC5F0\uBABB \uC606 \uCCA0\uC81C \uBCA4\uCE58", x: -6.7, z: -11.85, turn: Math.PI, height: 0.62, style: "bench" },
  { id: "conservatory-flowers", label: "\uD5C8\uBE0C \uC815\uC6D0 \uB77C\uD0C4 \uC758\uC790", x: 3.65, z: -9.1, turn: Math.PI, height: 0.62, style: "chair" },
  { id: "conservatory-reading", label: "\uBD84\uC218 \uC606 \uB3C5\uC11C \uC758\uC790", x: 3.6, z: -18, turn: -Math.PI / 2, height: 0.62, style: "chair" }
];
var HERBS = [{ name: "\uB85C\uC988\uB9C8\uB9AC", x: -2.9, z: -9.4, type: "rosemary" }, { name: "\uB77C\uBCA4\uB354", x: 2.9, z: -10.4, type: "lavender" }, { name: "\uD0C0\uC784", x: -2.9, z: -11.2, type: "thyme" }, { name: "\uBBFC\uD2B8", x: 2.9, z: -12.1, type: "mint" }, { name: "\uBC14\uC9C8", x: -2.9, z: -12.8, type: "basil" }];
var TROPICALS = [
  { name: "\uC57C\uC790\uC218", type: "palm", x: -3.5, z: -22.7, scale: 1.2 },
  { name: "\uBC14\uB098\uB098", type: "banana", x: 3.3, z: -22.5, scale: 1.2 },
  { name: "\uC54C\uB85C\uCE74\uC2DC\uC544", type: "alocasia", x: 1.5, z: -21.2, scale: 0.85 },
  { name: "\uBAAC\uC2A4\uD14C\uB77C", type: "monstera", x: -1.6, z: -21.5, scale: 1 },
  { name: "\uD544\uB85C\uB374\uB4DC\uB860", type: "philodendron", x: -3.6, z: -20.3, scale: 0.9 },
  { name: "\uACE0\uC0AC\uB9AC", type: "fern", x: 3.7, z: -20.2, scale: 0.85 }
];
var FLOWERS = [[-4.45, -8.5, "rose"], [-4.45, -10.4, "hydrangea"], [4.45, -10.6, "fuchsia"], [-4.4, -18.6, "begonia"], [4.5, -16.1, "geranium"], [-4.3, -16.8, "daisy"]];
var GARDEN_SOLIDS = [
  { id: "conservatory-sofa", rect: [6.65, 7.68, -14.25, -11.75] },
  { id: "conservatory-bench", rect: [-7.85, -5.55, -12.35, -11.35] },
  { id: "conservatory-flower-chair", rect: [3.05, 4.25, -9.62, -8.58] },
  { id: "conservatory-reading-chair", rect: [3.08, 4.12, -18.6, -17.4] },
  { id: "conservatory-tea", rect: [5.2, 6.3, -16.25, -15.15] },
  ...HERBS.map((p, i) => ({ id: "conservatory-herb-" + i, rect: [p.x - 0.3, p.x + 0.3, p.z - 0.3, p.z + 0.3] })),
  ...FLOWERS.map(([x, z], i) => ({ id: "conservatory-flower-" + i, rect: [x - 0.45, x + 0.45, z - 0.55, z + 0.55] })),
  ...TROPICALS.map((p, i) => ({ id: "conservatory-tropical-" + i, rect: [p.x - 0.58, p.x + 0.58, p.z - 0.58, p.z + 0.58] }))
];
function glassDoorBlocks(x, z, door, r = 0.23) {
  if (!door) return false;
  const a = (door.amount || 0) * Math.PI / 2;
  return [-1, 1].some((side) => {
    const ax = side * 1.4, az = -6.95, dx = -side * 1.4 * Math.cos(a), dz = 1.4 * Math.sin(a) * (door.swing ?? -1);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < r + 0.05;
  });
}
function sweptGlassDoorBlocks(door, player, from, to) {
  if (!player || Number.isFinite(player.level) && Math.abs(player.level - GARDEN_LEVEL) > 0.1) return false;
  const steps = Math.max(1, Math.ceil(Math.abs(to - from) / 0.02));
  for (let i = 0; i <= steps; i++) if (glassDoorBlocks(player.x, player.z, { ...door, amount: from + (to - from) * i / steps })) return true;
  return false;
}
function advanceGlassDoor(door, dt, player) {
  const current = door.amount || 0, target = door.open ? 1 : 0, step = Math.max(0, dt) / 0.65;
  const next = target > current ? Math.min(target, current + step) : Math.max(target, current - step);
  if (next !== current && sweptGlassDoorBlocks(door, player, current, next)) {
    if (!door.open) door.open = true;
    return current;
  }
  door.amount = next;
  return next;
}
var GREENHOUSE_ALCOVE_BACK = -17.2;
var GREENHOUSE_ALCOVE_FRONT = -11;
var GREENHOUSE_ALCOVE_PANELS = Array.from({ length: 3 }, (_, i) => {
  const w = (GREENHOUSE_ALCOVE_FRONT - GREENHOUSE_ALCOVE_BACK) / 3;
  return { z: GREENHOUSE_ALCOVE_BACK + (i + 0.5) * w, w };
});
var GREENHOUSE_SIDE_PANELS = [{ z: -8.9, w: 4.2 }, { z: -20.8, w: 7.2 }];
var GREENHOUSE_GABLE = { halfWidth: 5.4, eave: 4.35, ridge: 6.46, front: -6.8, back: -24.4 };
var GREENHOUSE_HEIGHT_SCALE = 1.4;
var GREENHOUSE_DOOR_HEIGHT = 3.4;
var GREENHOUSE_CEILING_LAMP_Y = 5.7;
var greenhouseCeilingAt = (x) => (6.44 - Math.abs(x) * 0.389) * GREENHOUSE_HEIGHT_SCALE;
var GREENHOUSE_MEADOW_PORTAL = { x: 8.5, z: MEADOW_STAIRS.to[2], width: MEADOW_STAIRS.width, height: GREENHOUSE_DOOR_HEIGHT };
var GREENHOUSE_EAST_ALCOVE_PANELS = [
  [GREENHOUSE_ALCOVE_BACK, GREENHOUSE_MEADOW_PORTAL.z - GREENHOUSE_MEADOW_PORTAL.width / 2],
  [GREENHOUSE_MEADOW_PORTAL.z + GREENHOUSE_MEADOW_PORTAL.width / 2, GREENHOUSE_ALCOVE_FRONT]
].map(([back, front]) => ({ z: (back + front) / 2, w: front - back }));

// src/GreenhouseAtmosphere.jsx
import React7, { useEffect as useEffect6, useMemo as useMemo6, useRef as useRef5 } from "react";
import { useFrame as useFrame4 } from "@react-three/fiber";
import * as THREE5 from "three";

// src/bookMetadata.js
var STAR_RATINGS = Array.from({ length: 9 }, (_, i) => 1 + i * 0.5);

// src/groundArchitecture.js
var SECRET_BOOKCASE_SCALE = 1.45;
var SECRET_BOOKCASE_TOP = 3.64 * SECRET_BOOKCASE_SCALE;

// src/basementLayout.js
var BASEMENT_GROUND_GUARDS = [-1, 1].map((side) => ({
  id: `basement-ground-guard-${side}`,
  rect: [3.495, 12.745, -4.8 + side * 0.85 - 0.035, -4.8 + side * 0.85 + 0.035]
}));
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

// src/BookCover.jsx
import { useThree } from "@react-three/fiber";
import React5, { useEffect as useEffect4, useState, useMemo as useMemo4 } from "react";
import { TextureLoader, SRGBColorSpace as SRGBColorSpace3, CanvasTexture as CanvasTexture3 } from "three";

// src/GroundFloor.jsx
var oak = "#765036";
function Box({ p, s, c = oak, rot = [0, 0, 0], metal = 0, opacity = 1, glow }) {
  return /* @__PURE__ */ React6.createElement("mesh", { position: p, rotation: rot, receiveShadow: true }, /* @__PURE__ */ React6.createElement("boxGeometry", { args: s }), /* @__PURE__ */ React6.createElement("meshStandardMaterial", { color: c, metalness: metal, roughness: 0.72, transparent: opacity < 1, opacity, depthWrite: opacity === 1, emissive: glow || "#000", emissiveIntensity: glow?.length ? 1.5 : 0 }));
}

// src/greenhouseClimate.js
function gardenClimate(time = "afternoon", weather = "sunny") {
  const night = time === "night", late = time === "evening", clear = weather === "sunny";
  return { night, lamps: night || late || weather !== "sunny", sun: clear ? night ? 0.6 : late ? 1.3 : 3.2 : night ? 0.22 : 0.65, color: night ? "#a6c3f4" : time === "morning" ? "#fff4d6" : late ? "#f4b475" : "#ffd09a", position: time === "morning" ? [4, 14, -12] : night ? [9, 12, -22] : [-10, 8, -12], dust: clear && !night && !late, butterflies: clear && !night && !late };
}
var gardenRoofY = (x) => 6.44 - Math.abs(x) * 0.389;
function roofDrop(i, t) {
  const side = i % 2 ? 1 : -1;
  const x = side * (0.25 + (i * 0.618 + t * 0.11) % 1 * 4.85);
  return [x, gardenRoofY(x) + 0.09, -7.2 + i * 0.381 % 1 * -16.5];
}
function skyFlake(i, t) {
  return [Math.sin(i * 7.2) * 5, 8.1 + ((i * 0.317 - t * 0.13) % 1 + 1) % 1 * 4, -7.2 - i * 0.618 % 1 * 16.5];
}

// src/GreenhouseAtmosphere.jsx
function Lamp({ position, kind, on, side = 1 }) {
  return /* @__PURE__ */ React7.createElement("group", { position }, /* @__PURE__ */ React7.createElement(StaticBatch, { revision: `${kind}:${position[1]}:${side}:${on}` }, gardenLampSupports(kind, position[1], side).map((part, i) => /* @__PURE__ */ React7.createElement(Box, { key: "mount" + i, p: part.p, s: part.s, c: "#a88c50", metal: 0.65 })), /* @__PURE__ */ React7.createElement(Box, { p: [0, kind === "low" ? 0.13 : 0.25, 0], s: [0.035, kind === "low" ? 0.26 : 0.5, 0.035], c: "#b59a59", metal: 0.65 }), /* @__PURE__ */ React7.createElement("mesh", null, /* @__PURE__ */ React7.createElement("sphereGeometry", { args: [kind === "low" ? 0.09 : 0.13, 12, 8] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: "#f1d4a3", emissive: "#ffc573", emissiveIntensity: on ? 2 : 0.05 })), /* @__PURE__ */ React7.createElement(Box, { p: [0, 0.15, 0], s: [0.26, 0.04, 0.26], c: "#a88c50", metal: 0.65 }), /* @__PURE__ */ React7.createElement(Box, { p: [0, -0.15, 0], s: [0.22, 0.04, 0.22], c: "#a88c50", metal: 0.65 })), /* @__PURE__ */ React7.createElement("pointLight", { intensity: on ? kind === "low" ? 1.8 : 6 : 0, color: "#ffd19b", distance: kind === "low" ? 3.5 : 7, decay: 2 }));
}
function Butterflies() {
  const ref = useRef5(), lastUpdate = useRef5(null);
  useFrame4(({ clock }) => {
    if (!ambientUpdateDue(ref.current, clock.elapsedTime, lastUpdate.current)) return;
    lastUpdate.current = clock.elapsedTime;
    ref.current.children.forEach((g, i) => {
      const t = clock.elapsedTime;
      g.position.set(Math.sin(t * 0.22 + i * 2) * 2.8, 1.3 + Math.sin(t * 0.7 + i) * 0.4, -10 - i * 1.9 + Math.cos(t * 0.3 + i) * 0.5);
      g.rotation.y = t * 0.22 + i;
      g.children[0].rotation.y = Math.sin(t * 9 + i) * 0.9;
      g.children[1].rotation.y = -Math.sin(t * 9 + i) * 0.9;
    });
  });
  return /* @__PURE__ */ React7.createElement("group", { ref }, [0, 1, 2, 3].map((i) => /* @__PURE__ */ React7.createElement("group", { key: i }, [-1, 1].map((a) => /* @__PURE__ */ React7.createElement("group", { key: a }, /* @__PURE__ */ React7.createElement("mesh", { position: [a * 0.09, 0, 0], scale: [0.1, 0.16, 1] }, /* @__PURE__ */ React7.createElement("circleGeometry", { args: [1, 12] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: i % 2 ? "#e7cd96" : "#c2b8de", side: THREE5.DoubleSide })))))));
}
function RoofWeather({ weather }) {
  const drops = useRef5(), snow = useRef5(), lastUpdate = useRef5(null);
  const dummy = useMemo6(() => new THREE5.Object3D(), []);
  const flakes = useMemo6(() => new Float32Array(180 * 3), []);
  useEffect6(() => {
    lastUpdate.current = null;
  }, [weather]);
  useFrame4(({ clock }) => {
    const t = clock.elapsedTime;
    if (!ambientUpdateDue(drops.current || snow.current, t, lastUpdate.current)) return;
    lastUpdate.current = t;
    if (drops.current) {
      for (let i = 0; i < 100; i++) {
        dummy.position.set(...roofDrop(i, t));
        dummy.rotation.set(0, 0, i % 2 ? -0.37 : 0.37);
        dummy.scale.set(0.027, 0.012, 0.065 + i % 4 * 0.018);
        dummy.updateMatrix();
        drops.current.setMatrixAt(i, dummy.matrix);
      }
      drops.current.instanceMatrix.needsUpdate = true;
    }
    if (snow.current) {
      const a = snow.current.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) a.setXYZ(i, ...skyFlake(i, t));
      a.needsUpdate = true;
    }
  });
  if (weather === "rain") return /* @__PURE__ */ React7.createElement("group", null, /* @__PURE__ */ React7.createElement("instancedMesh", { ref: drops, args: [null, null, 100], frustumCulled: false }, /* @__PURE__ */ React7.createElement("sphereGeometry", { args: [1, 8, 6] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: "#bad9ea", metalness: 0.25, roughness: 0.1, transparent: true, opacity: 0.65 })), [-1, 1].map((a) => /* @__PURE__ */ React7.createElement("mesh", { key: a, position: [a * 2.7, 5.46, -15.55], rotation: [0, 0, -a * 0.37] }, /* @__PURE__ */ React7.createElement("boxGeometry", { args: [5.75, 0.018, 17.5] }), /* @__PURE__ */ React7.createElement("meshPhysicalMaterial", { color: "#9bb8ca", transparent: true, opacity: 0.1, roughness: 0.12, metalness: 0.2, depthWrite: false }))));
  if (weather !== "snow") return null;
  return /* @__PURE__ */ React7.createElement("group", null, /* @__PURE__ */ React7.createElement("points", { ref: snow, frustumCulled: false }, /* @__PURE__ */ React7.createElement("bufferGeometry", null, /* @__PURE__ */ React7.createElement("bufferAttribute", { attach: "attributes-position", args: [flakes, 3] })), /* @__PURE__ */ React7.createElement("pointsMaterial", { size: 0.07, color: "#edf5ff", transparent: true, opacity: 0.8, depthWrite: false })), [-1, 1].map((a) => /* @__PURE__ */ React7.createElement("group", { key: a }, [-7.3, -9, -11, -13, -15, -17, -19, -21, -23.8].map((z, i) => /* @__PURE__ */ React7.createElement("mesh", { key: z, position: [a * (i % 2 ? 4.7 : 3.5), gardenRoofY(i % 2 ? 4.7 : 3.5) + 0.11, z], rotation: [0, 0, -a * 0.37], scale: [i % 2 ? 0.65 : 1.4, 0.055, 0.22] }, /* @__PURE__ */ React7.createElement("sphereGeometry", { args: [1, 16, 8] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: "#e6edf0", roughness: 1 }))), /* @__PURE__ */ React7.createElement(Box, { p: [a * 6.9, 4.49, -11.1], s: [3.2, 0.06, 0.24], c: "#e5edf1" }))));
}
function SunDust({ visible }) {
  const ref = useRef5(), lastUpdate = useRef5(null);
  const data = useMemo6(() => Float32Array.from({ length: 240 }, (_, i) => i % 3 === 0 ? Math.sin(i * 12.3) * 3 : i % 3 === 1 ? 0.5 + Math.abs(Math.sin(i * 9.1)) * 4 : -8 - Math.abs(Math.sin(i * 7.7)) * 15), []);
  useFrame4(({ clock }) => {
    if (!ambientUpdateDue(ref.current, clock.elapsedTime, lastUpdate.current)) return;
    lastUpdate.current = clock.elapsedTime;
    ref.current.position.x = Math.sin(clock.elapsedTime * 0.14) * 0.13;
  });
  return /* @__PURE__ */ React7.createElement("points", { ref, visible }, /* @__PURE__ */ React7.createElement("bufferGeometry", null, /* @__PURE__ */ React7.createElement("bufferAttribute", { attach: "attributes-position", args: [data, 3] })), /* @__PURE__ */ React7.createElement("pointsMaterial", { color: "#ffe8bf", size: 0.022, transparent: true, opacity: 0.28, depthWrite: false }));
}
function GreenhouseAtmosphere({ time, weather, active }) {
  const c = gardenClimate(time, weather), target = useMemo6(() => {
    const o = new THREE5.Object3D();
    o.position.set(0, 0, -16);
    return o;
  }, []);
  return /* @__PURE__ */ React7.createElement("group", null, /* @__PURE__ */ React7.createElement("primitive", { object: target }), /* @__PURE__ */ React7.createElement("directionalLight", { position: c.position, target, color: c.color, intensity: active ? c.sun : 0, castShadow: active, "shadow-mapSize": [1024, 1024], "shadow-camera-left": -12, "shadow-camera-right": 12, "shadow-camera-top": 12, "shadow-camera-bottom": -12, "shadow-camera-near": 0.5, "shadow-camera-far": 40, "shadow-bias": -3e-4, "shadow-normalBias": 0.025 }), /* @__PURE__ */ React7.createElement(SunDust, { visible: c.dust }), c.butterflies && /* @__PURE__ */ React7.createElement(Butterflies, null), /* @__PURE__ */ React7.createElement("group", { scale: [1, GREENHOUSE_HEIGHT_SCALE, 1] }, /* @__PURE__ */ React7.createElement(RoofWeather, { weather })), [-1, 1].map((a) => /* @__PURE__ */ React7.createElement("group", { key: a }, /* @__PURE__ */ React7.createElement(Box, { p: [a * 3.4, (greenhouseCeilingAt(3.4) + GREENHOUSE_CEILING_LAMP_Y + 0.5) / 2, -16], s: [0.025, greenhouseCeilingAt(3.4) - GREENHOUSE_CEILING_LAMP_Y - 0.5, 0.025], c: "#b59a59", metal: 0.65 }), /* @__PURE__ */ React7.createElement(Lamp, { position: [a * 3.4, GREENHOUSE_CEILING_LAMP_Y, -16], kind: "ceiling", on: c.lamps }), /* @__PURE__ */ React7.createElement(Lamp, { position: [a * 5.1, 2.8, -11.2], kind: "wall", side: a, on: c.lamps }), /* @__PURE__ */ React7.createElement(Lamp, { position: [a * 3.1, 0.42, -20.1], kind: "low", on: c.lamps }))), weather === "sunny" && !c.night && [-1, 1].map((a) => /* @__PURE__ */ React7.createElement("mesh", { key: a, position: [a * 5.27, 3.2, -19.4], rotation: [0, Math.PI / 2, 0] }, /* @__PURE__ */ React7.createElement("planeGeometry", { args: [2.7, 0.045] }), /* @__PURE__ */ React7.createElement("meshBasicMaterial", { color: c.color, transparent: true, opacity: 0.32, side: THREE5.DoubleSide, depthWrite: false }))));
}

// src/audioActivity.js
function createAudioActivity(context, gain, { fade = 0.4, setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
  let target = null, timer = null, idleReady = false, disposed = false, resuming = false, suspending = false;
  const live = () => !disposed && context.state !== "closed";
  const wake = () => {
    if (!live() || !target || context.state === "running" || resuming || suspending) return;
    resuming = true;
    Promise.resolve().then(() => live() && target ? context.resume() : void 0).catch(() => {
    }).finally(() => {
      resuming = false;
      if (live() && !target && idleReady) sleep();
    });
  };
  const sleep = () => {
    if (!live() || target || !idleReady || resuming || suspending || context.state !== "running") return;
    suspending = true;
    Promise.resolve().then(() => live() && !target ? context.suspend() : void 0).catch(() => {
    }).finally(() => {
      suspending = false;
      if (live() && target) wake();
    });
  };
  return {
    setVolume(volume, fadeSeconds = fade) {
      if (!live()) return;
      const value = Number.isFinite(volume) ? Math.max(0, volume) : 0;
      if (value !== target) {
        target = value;
        gain.gain.setTargetAtTime(value, context.currentTime, fadeSeconds);
        if (timer !== null) {
          clearTimer(timer);
          timer = null;
        }
        idleReady = false;
        if (!value) timer = setTimer(() => {
          timer = null;
          idleReady = true;
          sleep();
        }, fadeSeconds * 6e3);
      }
      if (value) wake();
    },
    dispose() {
      disposed = true;
      if (timer !== null) clearTimer(timer);
      timer = null;
    }
  };
}

// src/greenhouseRainAudio.js
import { useEffect as useEffect7, useRef as useRef6 } from "react";
function useGreenhouseRain(active, weather) {
  const audio = useRef6(null), enabled = useRef6(false), conditions = useRef6({ active, weather });
  conditions.current = { active, weather };
  const sync = () => {
    const audible = conditions.current.active && conditions.current.weather === "rain" && document.visibilityState !== "hidden";
    if (audible && enabled.current && !audio.current) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const ctx = new Audio(), noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2300;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const echo = ctx.createConvolver(), impulse = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = impulse.getChannelData(ch);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) * 0.35;
      }
      echo.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.22;
      source.connect(filter);
      filter.connect(gain);
      filter.connect(echo).connect(wet).connect(gain);
      gain.connect(ctx.destination);
      source.start();
      audio.current = { ctx, gain, activity: createAudioActivity(ctx, gain, { fade: 0.6 }) };
    }
    audio.current?.activity.setVolume(audible ? 0.14 : 0);
  };
  useEffect7(() => {
    const unlock = () => {
      enabled.current = true;
      sync();
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", sync);
      audio.current?.activity.dispose();
      audio.current?.ctx.close().catch(() => {
      });
      audio.current = null;
    };
  }, []);
  useEffect7(sync, [active, weather]);
}

// src/Greenhouse.jsx
import { MeshReflectorMaterial } from "@react-three/drei";

// src/greenhouseAudio.js
import { useEffect as useEffect8, useRef as useRef7 } from "react";
function useGardenWater(active) {
  const audio = useRef7(null), inside = useRef7(active);
  inside.current = active;
  const sync = () => {
    const a = audio.current;
    if (a) a.activity.setVolume(a.on && inside.current && document.visibilityState !== "hidden" ? 0.28 : 0);
  };
  useEffect8(() => {
    const toggle = () => {
      if (!audio.current) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        const ctx = new Audio(), buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < data.length; i++) {
          last = (last + Math.random() * 0.04 - 0.02) * 0.98;
          data[i] = last;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1600;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start();
        audio.current = { ctx, gain, on: false, activity: createAudioActivity(ctx, gain, { fade: 0.4 }) };
      }
      const a = audio.current;
      a.on = !a.on;
      a.activity.setVolume(a.on && inside.current && document.visibilityState !== "hidden" ? 0.28 : 0, 0.25);
    };
    window.addEventListener("greenhouse-water-toggle", toggle);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("greenhouse-water-toggle", toggle);
      document.removeEventListener("visibilitychange", sync);
      audio.current?.activity.dispose();
      audio.current?.ctx.close().catch(() => {
      });
      audio.current = null;
    };
  }, []);
  useEffect8(sync, [active]);
}

// src/Greenhouse.jsx
import React8, { useMemo as useMemo7, useRef as useRef8, useEffect as useEffect9 } from "react";
import { useFrame as useFrame5 } from "@react-three/fiber";
import * as THREE6 from "three";
var iron = "#254b3c";
var stone = "#ded9c4";
var brass = "#b79b58";
var rattan = "#b7a07b";
function Ball({ p, s, c }) {
  return /* @__PURE__ */ React8.createElement("mesh", { position: p, scale: s }, /* @__PURE__ */ React8.createElement("sphereGeometry", { args: [1, 12, 8] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: c, roughness: 0.83 }));
}
function Tube({ p, r, h, c = stone, top = r }) {
  return /* @__PURE__ */ React8.createElement("mesh", { position: p, receiveShadow: true }, /* @__PURE__ */ React8.createElement("cylinderGeometry", { args: [top, r, h, 24] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: c, roughness: 0.7 }));
}
function Ring({ p, r, t = 0.04, c = iron, rot = [Math.PI / 2, 0, 0], arc = Math.PI * 2 }) {
  return /* @__PURE__ */ React8.createElement("mesh", { position: p, rotation: rot }, /* @__PURE__ */ React8.createElement("torusGeometry", { args: [r, t, 8, 48, arc] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: c, metalness: 0.3, roughness: 0.5 }));
}
function Label({ text }) {
  const map = useMemo7(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 80;
    const x = c.getContext("2d");
    x.fillStyle = "#ad955c";
    x.fillRect(0, 0, 256, 80);
    x.strokeStyle = "#5d583b";
    x.strokeRect(5, 5, 246, 70);
    x.font = "bold 31px sans-serif";
    x.textAlign = "center";
    x.fillStyle = "#243b2c";
    x.fillText(text, 128, 50);
    return new THREE6.CanvasTexture(c);
  }, [text]);
  useEffect9(() => () => map.dispose(), [map]);
  return /* @__PURE__ */ React8.createElement("mesh", { position: [0, 0.45, 0.34], rotation: [-0.4, 0, 0] }, /* @__PURE__ */ React8.createElement("planeGeometry", { args: [0.52, 0.16] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { map }));
}
function Plant({ type = "monstera", scale = 1 }) {
  const ref = useRef8();
  const palm = type === "palm", fern = type === "fern", banana = type === "banana";
  const height = palm ? 2.8 : banana ? 2.1 : fern ? 0.65 : 1.15;
  const shape = useMemo7(() => {
    const s = new THREE6.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(-0.38, 0.22, -0.45, 0.7, 0, 1);
    s.bezierCurveTo(0.45, 0.7, 0.38, 0.22, 0, 0);
    if (type === "monstera") for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const h = new THREE6.Path();
      h.absellipse(side * 0.13, 0.32 + i * 0.16, 0.055, 0.045, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    return s;
  }, [type]);
  useFrame5(({ clock }) => {
    if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.018;
  });
  return /* @__PURE__ */ React8.createElement("group", { scale }, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.26, 0], r: 0.46, top: 0.55, h: 0.52, c: palm || banana ? "#b37c59" : "#476550" }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.535, 0], r: 0.48, h: 0.025, c: "#4e4833" }), /* @__PURE__ */ React8.createElement("group", { ref, userData: { noBatch: true } }, /* @__PURE__ */ React8.createElement(StaticBatch, null, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.5 + height / 2, 0], r: palm ? 0.075 : 0.035, top: 0.025, h: height, c: "#66714b" }), Array.from({ length: palm || fern ? 9 : 8 }, (_, i) => {
    const a = i * 2.4;
    return /* @__PURE__ */ React8.createElement("group", { key: i, position: [0, 0.55 + height * (palm ? 1 : 0.3 + i % 4 * 0.18), 0], rotation: [palm ? 1.35 : fern ? 1.1 : 0.8 + i % 3 * 0.23, a, 0] }, /* @__PURE__ */ React8.createElement(Box, { p: [0, 0.42, 0], s: [0.025, 0.84, 0.025], c: "#7e8a52" }), palm || fern ? Array.from({ length: 8 }, (_2, j) => [-1, 1].map((side) => /* @__PURE__ */ React8.createElement("mesh", { key: j + ":" + side, position: [side * 0.14, 0.12 + j * 0.12, 0], rotation: [0, 0, -side * 0.7], scale: [fern ? 0.45 : 0.6, palm ? 0.65 : 0.45, 1] }, /* @__PURE__ */ React8.createElement("shapeGeometry", { args: [shape] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: j % 2 ? "#477650" : "#6c9259", side: THREE6.DoubleSide })))) : /* @__PURE__ */ React8.createElement("mesh", { scale: [banana ? 1.25 : 1.2, banana ? 1.65 : 1.05, 1] }, /* @__PURE__ */ React8.createElement("shapeGeometry", { args: [shape] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: i % 2 ? "#427655" : "#72965e", side: THREE6.DoubleSide, roughness: 0.8 })));
  }))));
}
function Flowers({ type, herb = false, name }) {
  const colors = { rose: "#dab4b1", hydrangea: "#b5b4cf", fuchsia: "#c58da4", begonia: "#e5c8ad", geranium: "#e0b3b1", daisy: "#f4e9ca", lavender: "#b3a2cd" };
  return /* @__PURE__ */ React8.createElement("group", null, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.23, 0], r: herb ? 0.25 : 0.4, top: herb ? 0.32 : 0.46, h: 0.46, c: "#b48263" }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.47, 0], r: herb ? 0.28 : 0.41, h: 0.02, c: "#554b36" }), Array.from({ length: herb ? 7 : 9 }, (_, i) => {
    const a = i * 2.4, x = Math.sin(a) * 0.22, z = Math.cos(a) * 0.22, y = 0.67 + i % 3 * 0.12;
    return /* @__PURE__ */ React8.createElement("group", { key: i }, /* @__PURE__ */ React8.createElement(Box, { p: [x, y - 0.1, z], s: [0.018, 0.5, 0.018], c: "#60825b" }), /* @__PURE__ */ React8.createElement(Ball, { p: [x, y - 0.12, z], s: [0.13, 0.19, 0.1], c: i % 2 ? "#799468" : "#4b7054" }), (!herb || type === "lavender") && /* @__PURE__ */ React8.createElement("group", { position: [x, y + 0.13, z] }, [0, 1, 2, 3, 4].map((j) => /* @__PURE__ */ React8.createElement(Ball, { key: j, p: [Math.sin(j * 1.257) * 0.07, 0, Math.cos(j * 1.257) * 0.07], s: [0.065, 0.04, 0.065], c: colors[type] || "#ded3b2" })), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 0.02, 0], s: [0.04, 0.035, 0.04], c: "#c9aa62" })));
  }), name && /* @__PURE__ */ React8.createElement(Label, { text: name }));
}
function Vine({ x, z }) {
  return /* @__PURE__ */ React8.createElement("group", { position: [x, 0, z] }, Array.from({ length: 16 }, (_, i) => /* @__PURE__ */ React8.createElement("group", { key: i, position: [Math.sin(i * 0.8) * 0.16, 1 + i * 0.21, Math.cos(i * 0.8) * 0.1] }, /* @__PURE__ */ React8.createElement(Box, { p: [0, 0, 0], s: [0.018, 0.3, 0.018], c: "#66794b", rot: [0, 0, 0.25 * Math.cos(i)] }), /* @__PURE__ */ React8.createElement(Ball, { p: [0.09 * (i % 2 ? 1 : -1), 0.07, 0], s: [0.14, 0.07, 0.11], c: i % 2 ? "#5a8255" : "#7e9965" }))));
}
function Seat({ s }) {
  const bench = s.style === "bench", sofa = s.style === "sofa", w = bench ? 2.2 : sofa ? 2.35 : 1.05;
  return /* @__PURE__ */ React8.createElement("group", { position: [s.x, 0, s.z], rotation: [0, s.turn, 0] }, [-1, 1].flatMap((a) => [-1, 1].map((b) => /* @__PURE__ */ React8.createElement(Box, { key: a + ":" + b, p: [a * (w / 2 - 0.1), 0.27, b * 0.36], s: [0.06, 0.54, 0.06], c: bench ? iron : rattan }))), /* @__PURE__ */ React8.createElement(Box, { p: [0, 0.52, 0], s: [w, 0.13, 0.9], c: bench ? "#8d7754" : rattan }), /* @__PURE__ */ React8.createElement(Box, { p: [0, 0.97, -0.4], s: [w, 0.8, 0.08], c: bench ? iron : rattan }), bench && [-0.6, 0, 0.6].map((x) => /* @__PURE__ */ React8.createElement("group", { key: x, position: [x, 1.08, -0.33] }, /* @__PURE__ */ React8.createElement(Ring, { p: [0, 0, 0], r: 0.15, t: 0.018, rot: [0, 0, 0], c: brass }), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 0.03, 0], s: [0.05, 0.12, 0.025], c: iron }))), Array.from({ length: Math.ceil(w * 12) }, (_, i) => /* @__PURE__ */ React8.createElement(Box, { key: i, p: [-w / 2 + 0.05 + i / 12, 1, -0.345], s: [0.025, 0.65, 0.025], rot: [0, 0, i % 2 ? 0.1 : -0.1], c: bench ? "#6b8870" : "#d1bd9a" })), !bench && /* @__PURE__ */ React8.createElement(React8.Fragment, null, /* @__PURE__ */ React8.createElement(Ball, { p: [0, 0.64, 0], s: [w * 0.49, 0.15, 0.44], c: "#a9b89a" }), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 0.95, -0.26], s: [w * 0.45, 0.34, 0.17], c: "#afbb9f" }), /* @__PURE__ */ React8.createElement(Ball, { p: [w * 0.2, 1.03, -0.02], s: [0.25, 0.24, 0.12], c: "#e3d7b7" }), [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ React8.createElement(Ball, { key: "petal" + i, p: [w * 0.2 + Math.sin(i * 1.257) * 0.07, 1.03 + Math.cos(i * 1.257) * 0.07, 0.095], s: [0.045, 0.045, 0.012], c: "#bba6ad" })), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement(Box, { key: a, p: [a * w / 2, 0.83, 0], s: [0.08, 0.12, 0.88], c: rattan }))));
}
function Water({ pond = false, active = false }) {
  const rings = useRef8();
  useFrame5(({ clock }) => {
    if (rings.current) rings.current.children.forEach((m, i) => {
      const k = (clock.elapsedTime * 0.15 + i * 0.24) % 1;
      m.scale.setScalar(0.2 + k * 0.8);
      m.material.opacity = (1 - k) * 0.3;
    });
  });
  const p = pond ? POND : FOUNTAIN;
  return /* @__PURE__ */ React8.createElement("group", { position: [p.x, 0, p.z] }, /* @__PURE__ */ React8.createElement(Tube, { p: [0, pond ? 0.12 : 0.25, 0], r: p.radius, h: pond ? 0.24 : 0.5 }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, pond ? 0.25 : 0.51, 0], r: p.radius - 0.12, h: 0.025, c: "#739a93" }), pond && /* @__PURE__ */ React8.createElement("mesh", { rotation: [-Math.PI / 2, 0, 0], position: [0, 0.267, 0] }, /* @__PURE__ */ React8.createElement("circleGeometry", { args: [p.radius - 0.13, 48] }), active ? /* @__PURE__ */ React8.createElement(MeshReflectorMaterial, { resolution: 128, mirror: 0.45, mixStrength: 0.5, color: "#8aa89b", metalness: 0.25, roughness: 0.28 }) : /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: "#8aa89b", metalness: 0.25, roughness: 0.28 })), /* @__PURE__ */ React8.createElement(Ring, { p: [0, pond ? 0.27 : 0.53, 0], r: p.radius - 0.06, t: 0.09, c: stone }), /* @__PURE__ */ React8.createElement("group", { ref: rings, position: [0, pond ? 0.27 : 0.53, 0] }, [0, 1, 2, 3].map((i) => /* @__PURE__ */ React8.createElement("mesh", { key: i, rotation: [-Math.PI / 2, 0, 0] }, /* @__PURE__ */ React8.createElement("ringGeometry", { args: [p.radius * 0.85, p.radius * 0.85 + 0.015, 48] }), /* @__PURE__ */ React8.createElement("meshBasicMaterial", { color: "#d2e4d1", transparent: true, opacity: 0.2, depthWrite: false })))), pond ? /* @__PURE__ */ React8.createElement(React8.Fragment, null, [-0.6, 0.15, 0.6].map((x, i) => /* @__PURE__ */ React8.createElement("group", { key: x, position: [x, 0.29, i % 2 ? 0.3 : -0.3] }, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0, 0], r: 0.23, h: 0.018, c: "#698658" }), i === 1 && /* @__PURE__ */ React8.createElement(FlowersSmall, null))), Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ React8.createElement(Ball, { key: i, p: [Math.sin(i * 1.7) * 1.18, 0.26, Math.cos(i * 1.7) * 1.18], s: [0.15, 0.08, 0.12], c: i % 2 ? "#9a9c7d" : "#718365" }))) : /* @__PURE__ */ React8.createElement(React8.Fragment, null, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 1.03, 0], r: 0.21, top: 0.13, h: 1 }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 1.52, 0], r: 0.48, top: 0.56, h: 0.13 }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 1.7, 0], r: 0.1, h: 0.3 }), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 1.96, 0], s: [0.22, 0.16, 0.3], c: "#e3ddc8" }), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 2.12, -0.19], s: [0.13, 0.13, 0.13], c: "#e3ddc8" }), /* @__PURE__ */ React8.createElement(Box, { p: [0, 2.09, -0.34], s: [0.07, 0.06, 0.14], c: brass }), [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React8.createElement("mesh", { key: i, position: [Math.sin(i * Math.PI / 3) * 0.48, 1.02, Math.cos(i * Math.PI / 3) * 0.48] }, /* @__PURE__ */ React8.createElement("cylinderGeometry", { args: [0.025, 0.04, 0.96, 8] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: "#b1d9cf", transparent: true, opacity: 0.4, roughness: 0.1 })))));
}
function FlowersSmall() {
  return /* @__PURE__ */ React8.createElement("group", null, [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ React8.createElement(Ball, { key: i, p: [Math.sin(i) * 0.07, 0.045, Math.cos(i) * 0.07], s: [0.08, 0.055, 0.04], c: "#f0d4cd" })));
}
function Glazing({ x, z, w = 2.2, turn = 0, time, weather, event }) {
  return /* @__PURE__ */ React8.createElement("group", { position: [x, 0, z], rotation: [0, turn, 0] }, /* @__PURE__ */ React8.createElement(Box, { p: [0, 0.45, 0], s: [w, 0.9, 0.18], c: stone }), /* @__PURE__ */ React8.createElement(Box, { p: [0, 0.94, 0], s: [w + 0.06, 0.12, 0.3], c: "#ece5d2" }), /* @__PURE__ */ React8.createElement("group", { position: [0, 2.7, -0.04], userData: { noBatch: true } }, /* @__PURE__ */ React8.createElement(WindowLandscape, { rectangular: true, width: w - 0.04, height: 3.4, celestial: x === 0 && z < -24, time, weather, event })), Array.from({ length: Math.ceil(w / 1.2) + 1 }, (_, i) => -w / 2 + i * w / Math.ceil(w / 1.2)).map((x2) => /* @__PURE__ */ React8.createElement(Box, { key: x2, p: [x2, 2.65, 0.04], s: [0.06, 3.5, 0.09], c: iron })), [1, 2.3, 4.4].map((y) => /* @__PURE__ */ React8.createElement(Box, { key: y, p: [0, y, 0.05], s: [w, 0.06, 0.1], c: iron })), /* @__PURE__ */ React8.createElement(Box, { p: [0, 2.7, 0.06], s: [w, 0.025, 0.025], c: brass }));
}
function MeadowStairPortal() {
  const p = GREENHOUSE_MEADOW_PORTAL, top = 4.4;
  return /* @__PURE__ */ React8.createElement("group", { position: [p.x, 0, p.z], rotation: [0, -Math.PI / 2, 0] }, [-1, 1].map((side) => /* @__PURE__ */ React8.createElement(Box, { key: side, p: [side * (p.width / 2 + 0.04), p.height / 2, 0], s: [0.08, p.height, 0.15], c: iron })), /* @__PURE__ */ React8.createElement(Box, { p: [0, p.height + 0.04, 0], s: [p.width + 0.16, 0.08, 0.15], c: iron }), /* @__PURE__ */ React8.createElement(Box, { p: [0, top, 0], s: [p.width + 0.16, 0.08, 0.15], c: iron }), /* @__PURE__ */ React8.createElement("mesh", { position: [0, (top + p.height) / 2, 0] }, /* @__PURE__ */ React8.createElement("planeGeometry", { args: [p.width + 0.08, top - p.height] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: "#c9e1d5", transparent: true, opacity: 0.23, side: THREE6.DoubleSide, depthWrite: false })));
}
function GableClosure() {
  const g = GREENHOUSE_GABLE;
  const shape = useMemo7(() => {
    const s = new THREE6.Shape();
    s.moveTo(-g.halfWidth, g.eave);
    s.lineTo(g.halfWidth, g.eave);
    s.lineTo(0, g.ridge);
    s.closePath();
    return s;
  }, []);
  return /* @__PURE__ */ React8.createElement("group", null, [g.front, g.back].map((z) => /* @__PURE__ */ React8.createElement("group", { key: z }, /* @__PURE__ */ React8.createElement("mesh", { position: [0, 0, z] }, /* @__PURE__ */ React8.createElement("shapeGeometry", { args: [shape] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: "#c9e1d5", transparent: true, opacity: 0.23, side: THREE6.DoubleSide, depthWrite: false })), /* @__PURE__ */ React8.createElement(Box, { p: [0, g.eave, z], s: [10.8, 0.09, 0.12], c: iron }), /* @__PURE__ */ React8.createElement(Box, { p: [0, (g.eave + g.ridge) / 2, z], s: [0.08, g.ridge - g.eave, 0.12], c: iron }), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement(Box, { key: a, p: [a * 2.7, (g.eave + g.ridge) / 2, z], s: [5.8, 0.1, 0.12], rot: [0, 0, -a * Math.atan2(g.ridge - g.eave, g.halfWidth)], c: iron })))), /* @__PURE__ */ React8.createElement(Box, { p: [0, 3.875, -6.95], s: [10.8, 0.95, 0.06], c: "#c9e1d5", opacity: 0.23 }), /* @__PURE__ */ React8.createElement(Box, { p: [0, GREENHOUSE_DOOR_HEIGHT, -6.95], s: [10.8, 0.09, 0.12], c: iron }));
}
function Greenhouse({ time, weather, event, door, active, playerPosition }) {
  useGardenWater(active);
  useGreenhouseRain(active, weather);
  const shell = useRef8();
  useEffect9(() => {
    shell.current?.traverse((o) => {
      if (o.isMesh && o.material && !o.material.transparent) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }, []);
  const left = useRef8(), right = useRef8();
  useFrame5((_, dt) => {
    if (!door) return;
    advanceGlassDoor(door, dt, playerPosition?.current);
    const angle = -(door.swing ?? -1) * door.amount * Math.PI / 2;
    if (left.current) left.current.rotation.y = angle;
    if (right.current) right.current.rotation.y = -angle;
  });
  return /* @__PURE__ */ React8.createElement("group", { ref: shell, position: [0, GARDEN_LEVEL, 0] }, /* @__PURE__ */ React8.createElement(GreenhouseAtmosphere, { time, weather, active }), /* @__PURE__ */ React8.createElement(StaticBatch, null, /* @__PURE__ */ React8.createElement(Box, { p: [0, -0.12, -15.55], s: [10.8, 0.24, 17.7], c: stone }), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement(Box, { key: a, p: [a * 6.9, -0.12, -14.05], s: [3.3, 0.24, 6.5], c: stone })), Array.from({ length: 17 }, (_, j) => Array.from({ length: 10 }, (_2, i) => /* @__PURE__ */ React8.createElement(Box, { key: j + ":" + i, p: [-4.78 + i * 1.06, 5e-3, -7.3 - j], s: [1.03, 0.015, 0.97], c: (i + j) % 3 ? "#d5d5c7" : "#bec4bb" }))), /* @__PURE__ */ React8.createElement("group", { scale: [1, GREENHOUSE_HEIGHT_SCALE, 1] }, [-1, 1].map((a) => /* @__PURE__ */ React8.createElement("group", { key: a }, GREENHOUSE_SIDE_PANELS.map(({ z, w }) => /* @__PURE__ */ React8.createElement(Glazing, { key: z, x: a * 5.35, z, w, turn: -a * Math.PI / 2, time, weather, event })), (a < 0 ? GREENHOUSE_ALCOVE_PANELS : GREENHOUSE_EAST_ALCOVE_PANELS).map(({ z, w }) => /* @__PURE__ */ React8.createElement(Glazing, { key: z, x: a * 8.5, z, w, turn: -a * Math.PI / 2, time, weather, event })), [GREENHOUSE_ALCOVE_FRONT, GREENHOUSE_ALCOVE_BACK].map((z) => /* @__PURE__ */ React8.createElement(Glazing, { key: z, x: a * 6.9, z, w: 3.2, turn: z === GREENHOUSE_ALCOVE_FRONT ? Math.PI : 0, time, weather, event })), /* @__PURE__ */ React8.createElement(Box, { p: [a * 2.7, 5.4, -15.55], s: [5.82, 0.045, 17.7], rot: [0, 0, -a * 0.37], c: "#d1e7dc", opacity: 0.18 }), [-7, -9, -11, -13, -15, -17, -19, -21, -23, -24.3].map((z) => /* @__PURE__ */ React8.createElement("group", { key: z }, /* @__PURE__ */ React8.createElement(Box, { p: [a * 2.7, 5.4, z], s: [5.82, 0.075, 0.075], rot: [0, 0, -a * 0.37], c: iron }), /* @__PURE__ */ React8.createElement(Ball, { p: [a * 5.35, 4.38, z], s: [0.1, 0.1, 0.1], c: brass }))), [1.2, 2.7, 4.2].map((x) => /* @__PURE__ */ React8.createElement(Box, { key: x, p: [a * x, 6.44 - x * 0.389, -15.55], s: [0.05, 0.05, 17.7], c: iron })), [-11.1, -17.1].map((z) => /* @__PURE__ */ React8.createElement(Box, { key: "post" + z, p: [a * 5.25, 2.2, z], s: [0.12, 4.4, 0.12], c: iron })), /* @__PURE__ */ React8.createElement("group", { position: [a * 5.25, 2, -14.1], rotation: [0, Math.PI / 2, 0], scale: [1, 0.75, 1] }, /* @__PURE__ */ React8.createElement(Ring, { p: [0, 0, 0], r: 3, rot: [0, 0, 0], arc: Math.PI })), /* @__PURE__ */ React8.createElement(Box, { p: [a * 6.9, 4.4, -14.1], s: [3.2, 0.045, 6.2], c: "#cde1d5", opacity: 0.22 }), [-11, -13, -15, -17.2].map((z) => /* @__PURE__ */ React8.createElement(Box, { key: z, p: [a * 6.9, 4.45, z], s: [3.3, 0.09, 0.08], c: iron })), [-11.1, -17.1].map((z) => /* @__PURE__ */ React8.createElement(Vine, { key: z, x: a * 5.23, z })), /* @__PURE__ */ React8.createElement(Box, { p: [a * 3.4, GREENHOUSE_DOOR_HEIGHT / 2, -6.95], s: [3.9, GREENHOUSE_DOOR_HEIGHT, 0.12], c: "#b9d3c5", opacity: 0.25 }), /* @__PURE__ */ React8.createElement(Box, { p: [a * 3.4, 0.45, -6.95], s: [3.9, 0.9, 0.2], c: stone }))), [-4.25, -2.12, 0, 2.12, 4.25].map((x) => /* @__PURE__ */ React8.createElement(Glazing, { key: x, x, z: -24.3, w: 2.12, time, weather, event })), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement(Box, { key: "entry-corner" + a, p: [a * 5.35, 2.175, -6.875], s: [0.1, 4.35, 0.25], c: iron })), /* @__PURE__ */ React8.createElement(GableClosure, null), /* @__PURE__ */ React8.createElement(MeadowStairPortal, null), /* @__PURE__ */ React8.createElement(Box, { p: [0, 6.46, -15.55], s: [0.12, 0.13, 17.7], c: brass }), /* @__PURE__ */ React8.createElement("mesh", { position: [0, 6.43, -14], scale: [1.3, 0.8, 1.8] }, /* @__PURE__ */ React8.createElement("sphereGeometry", { args: [1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: "#badbd2", transparent: true, opacity: 0.28, side: THREE6.DoubleSide })), /* @__PURE__ */ React8.createElement(Ring, { p: [0, 6.45, -14], r: 1.3, c: brass }), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement("group", { key: a, position: [a * 1.4, 0, -6.95] }, /* @__PURE__ */ React8.createElement(Box, { p: [0, 1.75, 0], s: [0.1, 3.5, 0.15], c: iron }), /* @__PURE__ */ React8.createElement("group", { ref: a < 0 ? left : right, userData: { noBatch: true } }, /* @__PURE__ */ React8.createElement(Box, { p: [-a * 0.7, GREENHOUSE_DOOR_HEIGHT / 2, 0], s: [1.34, GREENHOUSE_DOOR_HEIGHT - 0.05, 0.055], c: "#c9e4d7", opacity: 0.23 }), [0, 0.7, 1.4].map((x) => /* @__PURE__ */ React8.createElement(Box, { key: x, p: [-a * x, GREENHOUSE_DOOR_HEIGHT / 2, 0], s: [0.04, GREENHOUSE_DOOR_HEIGHT, 0.08], c: iron })), [0.1, 1.2, GREENHOUSE_DOOR_HEIGHT].map((y) => /* @__PURE__ */ React8.createElement(Box, { key: y, p: [-a * 0.7, y, 0], s: [1.4, 0.045, 0.08], c: iron })), /* @__PURE__ */ React8.createElement(Box, { p: [-a * 1.2, 1.18, 0.09], s: [0.04, 0.28, 0.06], c: brass })))), /* @__PURE__ */ React8.createElement("group", { position: [0, GREENHOUSE_DOOR_HEIGHT, -6.95], scale: [1, 0.46, 1] }, /* @__PURE__ */ React8.createElement(Ring, { p: [0, 0, 0], r: 1.4, rot: [0, 0, 0], arc: Math.PI }))), /* @__PURE__ */ React8.createElement(Ring, { p: [0, 0.04, -14], r: 2.05, t: 0.08, c: "#7b8d7b" }), Array.from({ length: 12 }, (_, i) => /* @__PURE__ */ React8.createElement(Box, { key: i, p: [Math.sin(i * Math.PI / 6) * 1.85, 0.03, -14 + Math.cos(i * Math.PI / 6) * 1.85], s: [0.18, 0.025, 0.18], rot: [0, i * Math.PI / 6, 0], c: brass })), /* @__PURE__ */ React8.createElement("group", { userData: { noBatch: true } }, /* @__PURE__ */ React8.createElement(Water, { active }), /* @__PURE__ */ React8.createElement(Water, { pond: true, active })), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement("group", { key: "path" + a }, [-12, -13, -14, -15, -16].map((z, i) => /* @__PURE__ */ React8.createElement("mesh", { key: z, position: [a * (2.05 + i % 2 * 0.1), 0.03, z], rotation: [-Math.PI / 2, 0, i * 0.4] }, /* @__PURE__ */ React8.createElement("circleGeometry", { args: [0.42, 6] }), /* @__PURE__ */ React8.createElement("meshStandardMaterial", { color: i % 2 ? "#c4c3b4" : "#ded9c8" }))))), FLOWERS.map(([x, z], i) => /* @__PURE__ */ React8.createElement("group", { key: "moss" + i }, [0, 1, 2, 3].map((j) => /* @__PURE__ */ React8.createElement(Ball, { key: j, p: [x + Math.sin(j * 2) * 0.48, 0.045, z + Math.cos(j * 2) * 0.5], s: [0.2, 0.04, 0.16], c: j % 2 ? "#7d8d68" : "#adb09a" })))), TROPICALS.map((p) => /* @__PURE__ */ React8.createElement("group", { key: p.name, position: [p.x, 0, p.z] }, /* @__PURE__ */ React8.createElement(Plant, { ...p }))), HERBS.map((p) => /* @__PURE__ */ React8.createElement("group", { key: p.name, position: [p.x, 0, p.z] }, /* @__PURE__ */ React8.createElement(Flowers, { ...p, herb: true }))), FLOWERS.map(([x, z, type]) => /* @__PURE__ */ React8.createElement("group", { key: type, position: [x, 0, z] }, /* @__PURE__ */ React8.createElement(Flowers, { type }))), GARDEN_SEATING.filter((s) => !s.id.endsWith("right")).map((s) => /* @__PURE__ */ React8.createElement(Seat, { key: s.id, s })), /* @__PURE__ */ React8.createElement(Tube, { p: [6.7, 0.025, -13], r: 1.35, h: 0.03, c: "#9aab90" }), /* @__PURE__ */ React8.createElement("group", { position: [5.75, 0, -15.7] }, /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.34, 0], r: 0.08, h: 0.68, c: "#796548" }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.7, 0], r: 0.55, h: 0.1, c: "#9b8463" }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 0.76, 0], r: 0.51, h: 0.02, c: "#e9e0c8" }), Array.from({ length: 24 }, (_, i) => /* @__PURE__ */ React8.createElement(Ball, { key: i, p: [Math.sin(i * Math.PI / 12) * 0.5, 0.75, Math.cos(i * Math.PI / 12) * 0.5], s: [0.06, 0.02, 0.06], c: "#ece6d4" })), /* @__PURE__ */ React8.createElement(Ball, { p: [0, 0.9, 0], s: [0.16, 0.13, 0.14], c: "#ebe5d4" }), /* @__PURE__ */ React8.createElement(Tube, { p: [0, 1.03, 0], r: 0.07, h: 0.03, c: brass }), [-1, 1].map((a) => /* @__PURE__ */ React8.createElement("group", { key: a }, /* @__PURE__ */ React8.createElement(Tube, { p: [a * 0.31, 0.79, 0.13], r: 0.12, h: 0.02, c: "#f0eadb" }), /* @__PURE__ */ React8.createElement(Tube, { p: [a * 0.31, 0.85, 0.13], r: 0.065, top: 0.085, h: 0.1, c: "#e9e3d1" }))))));
}
export {
  Greenhouse as default
};
