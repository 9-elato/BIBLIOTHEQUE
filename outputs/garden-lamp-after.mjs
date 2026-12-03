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

// src/greenhouseLayout.js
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
var GREENHOUSE_ALCOVE_BACK = -17.2;
var GREENHOUSE_ALCOVE_FRONT = -11;
var GREENHOUSE_ALCOVE_PANELS = Array.from({ length: 3 }, (_, i) => {
  const w = (GREENHOUSE_ALCOVE_FRONT - GREENHOUSE_ALCOVE_BACK) / 3;
  return { z: GREENHOUSE_ALCOVE_BACK + (i + 0.5) * w, w };
});
var GREENHOUSE_HEIGHT_SCALE = 1.4;
var GREENHOUSE_CEILING_LAMP_Y = 5.7;
var greenhouseCeilingAt = (x) => (6.44 - Math.abs(x) * 0.389) * GREENHOUSE_HEIGHT_SCALE;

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

// src/WindowLandscape.jsx
import React3, { useEffect as useEffect2 } from "react";

// src/ForestVista.jsx
import React2, { useMemo, useEffect, useRef as useRef2 } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE2 from "three";

// src/forestLandscape.js
import * as THREE from "three";

// src/WindowLandscape.jsx
import { useMemo as useMemo2 } from "react";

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
export {
  Lamp,
  GreenhouseAtmosphere as default
};
