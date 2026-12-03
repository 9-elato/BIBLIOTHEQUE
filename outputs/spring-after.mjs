// src/NaturalRocks.jsx
function Empty() {
  return null;
}

// src/ForestTrees.jsx
function Empty2() {
  return null;
}

// src/ForestSpring.jsx
import React7, { useMemo as useMemo6, useEffect as useEffect6, useRef as useRef5, useLayoutEffect as useLayoutEffect2 } from "react";
import { useFrame as useFrame4 } from "@react-three/fiber";
import * as THREE5 from "three";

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

// src/bookMetadata.js
var STAR_RATINGS = Array.from({ length: 9 }, (_, i) => 1 + i * 0.5);

// src/groundArchitecture.js
var SECRET_BOOKCASE_SCALE = 1.45;
var SECRET_BOOKCASE_TOP = 3.64 * SECRET_BOOKCASE_SCALE;

// src/basementLayout.js
var BASEMENT_HEIGHT = -5.2;
var BASEMENT_OPENING = [3.48, 12.75, -5.6, -4];
var BASEMENT_GROUND_GUARDS = [-1, 1].map((side) => ({
  id: `basement-ground-guard-${side}`,
  rect: [3.495, 12.745, -4.8 + side * 0.85 - 0.035, -4.8 + side * 0.85 + 0.035]
}));
var SPRING_WALK_REGION = [18.1, 26, 6.2, 18.3];
var SPRING_POOL = { x: 22.1, z: 8.6, rx: 2.45, rz: 7.2, barrier: [19.3, 24.9, 1.05, 16.15] };
var SPRING_BATH = { id: "spring-bath", label: "\uC232 \uC628\uCC9C", level: BASEMENT_HEIGHT, height: -0.72, turn: Math.PI / 2, entry: { x: 25.27, z: 8.6 }, anchor: { x: 23.85, z: 8.6 }, bathing: true };
var SPRING_LANTERNS = [[18.35, 1], [25.85, 1], [18.35, 17.65], [25.85, 17.65], [25.85, 5], [25.85, 13]];
var SPRING_CURBS = [
  { id: "spring-rear-curb", rect: [18.2, 26, 18.12, 18.38] },
  { id: "spring-west-curb", rect: [18.105, 18.335, 6.75, 18.25] },
  { id: "spring-east-curb", rect: [25.735, 25.965, 6.75, 18.25] }
];
var BASEMENT_SOLIDS = [
  ...SPRING_CURBS,
  ...[2.6, 16.8].map((z) => ({ id: "spring-canopy-post-" + z, rect: [25.78, 25.92, z - 0.07, z + 0.07] })),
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

// src/ForestSpring.jsx
var rockCount = 18;
var tileColumns = 16;
var tileRows = 40;
function LandscapeInstances() {
  const rocks = useMemo6(() => Array.from({ length: rockCount }, (_, i) => {
    return { position: [18.5 - i % 3 * 0.35, BASEMENT_HEIGHT + 0.12, 1.5 + i * 0.85], scale: [0.3 + i % 3 * 0.07, 0.18 + i % 4 * 0.03, 0.35], seed: i + 31, waterLevel: BASEMENT_HEIGHT + 0.13, moss: true };
  }), []), leaves = useRef5(), tiles = useRef5();
  useLayoutEffect2(() => {
    const o = new THREE5.Object3D(), c = new THREE5.Color();
    for (let i = 0; i < 180; i++) {
      const plant = Math.floor(i / 12), j = i % 12, side = plant % 2 ? -1 : 1, baseX = side < 0 ? 17.8 : 26.4, baseZ = 1.4 + Math.floor(plant / 2) * 1.6, a = j * 2.4;
      o.position.set(baseX + Math.cos(a) * 0.4, BASEMENT_HEIGHT + 0.6 + Math.sin(j * 0.7) * 0.28, baseZ + Math.sin(a) * 0.4);
      o.scale.set(0.11, 0.52, 0.045);
      o.rotation.set(0.7, a, 0.65);
      o.updateMatrix();
      leaves.current.setMatrixAt(i, o.matrix);
      c.set(["#365a3a", "#567448", "#77935a"][j % 3]);
      leaves.current.setColorAt(i, c);
    }
    for (let i = 0; i < tileColumns * tileRows; i++) {
      o.position.set(18.25 + i % tileColumns * 0.48, BASEMENT_HEIGHT + 0.025, -6.35 + Math.floor(i / tileColumns) * 0.62);
      o.rotation.set(0, 0, 0);
      const inPool = Math.abs(o.position.x - SPRING_POOL.x) < SPRING_POOL.rx + 0.24 && Math.abs(o.position.z - SPRING_POOL.z) < SPRING_POOL.rz + 0.31;
      o.scale.set(inPool ? 0 : 0.46, inPool ? 0 : 0.06, inPool ? 0 : 0.6);
      o.updateMatrix();
      tiles.current.setMatrixAt(i, o.matrix);
      c.set(["#48564e", "#56625a", "#606a5e", "#414e49"][i % 4]);
      tiles.current.setColorAt(i, c);
    }
    for (const ref of [leaves, tiles]) {
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      ref.current.computeBoundingSphere();
    }
  }, []);
  return /* @__PURE__ */ React7.createElement("group", null, /* @__PURE__ */ React7.createElement(Empty, { rocks }), /* @__PURE__ */ React7.createElement("instancedMesh", { ref: leaves, args: [null, null, 180] }, /* @__PURE__ */ React7.createElement("sphereGeometry", { args: [1, 6, 4] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { roughness: 0.95 })), /* @__PURE__ */ React7.createElement("instancedMesh", { ref: tiles, args: [null, null, tileColumns * tileRows], receiveShadow: true }, /* @__PURE__ */ React7.createElement("boxGeometry", { args: [1, 1, 1] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { metalness: 0.12, roughness: 0.38 })));
}
function SpringWater() {
  const water = useRef5(), steam = useRef5(), last = useRef5(null);
  const uniforms = useMemo6(() => ({ clock: { value: 0 } }), []);
  const shape = useMemo6(() => {
    const s = new THREE5.Shape();
    s.moveTo(-SPRING_POOL.rx, -SPRING_POOL.rz);
    s.lineTo(SPRING_POOL.rx, -SPRING_POOL.rz);
    s.lineTo(SPRING_POOL.rx, SPRING_POOL.rz);
    s.lineTo(-SPRING_POOL.rx, SPRING_POOL.rz);
    s.closePath();
    return s;
  }, []);
  const mist = useMemo6(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const x = canvas.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(225,240,220,.23)");
    g.addColorStop(1, "rgba(225,240,220,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE5.CanvasTexture(canvas);
  }, []);
  useEffect6(() => () => mist.dispose(), [mist]);
  const pos = useMemo6(() => new Float32Array(18 * 3), []);
  useFrame4(({ clock }) => {
    if (!ambientUpdateDue(water.current, clock.elapsedTime, null)) return;
    uniforms.clock.value = clock.elapsedTime;
    if (ambientUpdateDue(steam.current, clock.elapsedTime, last.current)) {
      last.current = clock.elapsedTime;
      const a = steam.current.geometry.attributes.position;
      for (let i = 0; i < 18; i++) {
        const t = (clock.elapsedTime * 0.12 + i * 0.37) % 1;
        a.setXYZ(i, Math.sin(i * 2.4) * 1.8 + Math.sin(t * 3 + i) * 0.12, 0.25 + t * 1.15, Math.cos(i * 2.4) * SPRING_POOL.rz * 0.8);
      }
      a.needsUpdate = true;
    }
  });
  return /* @__PURE__ */ React7.createElement("group", { position: [SPRING_POOL.x, BASEMENT_HEIGHT + 0.13, SPRING_POOL.z] }, /* @__PURE__ */ React7.createElement("mesh", { ref: water, rotation: [-Math.PI / 2, 0, 0] }, /* @__PURE__ */ React7.createElement("shapeGeometry", { args: [shape] }), /* @__PURE__ */ React7.createElement("shaderMaterial", { uniforms, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;uniform float clock;void main(){float r=sin(length(p)*12.-clock*.65)*sin(p.x*5.+p.y*3.+clock*.3);float glint=pow(max(0.,r),9.);vec3 c=mix(vec3(.06,.19,.16),vec3(.23,.39,.30),.5+.5*sin(p.y*2.+p.x));gl_FragColor=vec4(c+vec3(.60,.43,.19)*glint*.28,1.);}", side: THREE5.DoubleSide })), /* @__PURE__ */ React7.createElement("mesh", { position: [6.2, 2.58, 22 - SPRING_POOL.z] }, /* @__PURE__ */ React7.createElement("planeGeometry", { args: [0.55, 5.8] }), /* @__PURE__ */ React7.createElement("shaderMaterial", { uniforms, transparent: true, depthWrite: false, side: THREE5.DoubleSide, vertexShader: "varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 uvv;uniform float clock;void main(){float edge=sin(uvv.x*3.14159);float flow=.55+.25*sin(uvv.y*75.+clock*4.);gl_FragColor=vec4(.70,.82,.75,edge*flow);}" })), /* @__PURE__ */ React7.createElement("points", { ref: steam, frustumCulled: false }, /* @__PURE__ */ React7.createElement("bufferGeometry", null, /* @__PURE__ */ React7.createElement("bufferAttribute", { attach: "attributes-position", args: [pos, 3] })), /* @__PURE__ */ React7.createElement("pointsMaterial", { map: mist, size: 1.35, transparent: true, opacity: 0.3, depthWrite: false, color: "#dce8d5" })));
}
function Fireflies({ time, active }) {
  const positions = useMemo6(() => Float32Array.from(Array.from({ length: 44 }, (_, i) => [
    17 + i * 0.61803 % 1 * 12,
    BASEMENT_HEIGHT + 0.55 + i * 0.41421 % 1 * 2.8,
    5 + i * 0.73205 % 1 * 18
  ]).flat()), []);
  const uniforms = useMemo6(() => ({ clock: { value: 0 }, brightness: { value: 1 } }), []);
  useFrame4(({ clock }) => {
    if (active) {
      uniforms.clock.value = clock.elapsedTime;
      uniforms.brightness.value = time === "evening" ? 0.65 : 0.3;
    }
  });
  if (!active) return null;
  return /* @__PURE__ */ React7.createElement("points", null, /* @__PURE__ */ React7.createElement("bufferGeometry", null, /* @__PURE__ */ React7.createElement("bufferAttribute", { attach: "attributes-position", args: [positions, 3] })), /* @__PURE__ */ React7.createElement(
    "shaderMaterial",
    {
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE5.AdditiveBlending,
      vertexShader: `uniform float clock;varying float glow;
   void main(){
    float phase=position.x*3.1+position.z*1.7;
    vec3 p=position+vec3(sin(clock*.7+phase)*.42,cos(clock*.6+phase)*.29,sin(clock*.43-phase)*.39);
    glow=pow(.5+.5*sin(clock*1.6+phase),3.0);
    vec4 view=modelViewMatrix*vec4(p,1.0);
    gl_Position=projectionMatrix*view;
    gl_PointSize=clamp(84.0/max(1.0,-view.z),2.0,12.0);
   }`,
      fragmentShader: `uniform float brightness;varying float glow;
   void main(){
    float r=length(gl_PointCoord-.5)*2.0;
    float halo=(1.0-smoothstep(.0,1.0,r))*.42;
    float core=1.0-smoothstep(.08,.31,r);
    gl_FragColor=vec4(.88,1.0,.61,(halo+core*.58)*brightness*glow);
   }`
    }
  ));
}
function ForestSpring({ time, weather, active = true }) {
  const trees = useMemo6(() => [[28, BASEMENT_HEIGHT, 11], [17.6, BASEMENT_HEIGHT, 16], [27, BASEMENT_HEIGHT, 21]], []);
  const [, right, near, end] = SPRING_WALK_REGION;
  return /* @__PURE__ */ React7.createElement("group", null, /* @__PURE__ */ React7.createElement(StaticBatch, { revision: time }, cutFloor([18.1, 26, near, end], [SPRING_POOL.x - SPRING_POOL.rx, SPRING_POOL.x + SPRING_POOL.rx, SPRING_POOL.z - SPRING_POOL.rz, SPRING_POOL.z + SPRING_POOL.rz]).map(([l, r, b, f], i) => /* @__PURE__ */ React7.createElement(Box, { key: "slab" + i, p: [(l + r) / 2, BASEMENT_HEIGHT - 0.11, (b + f) / 2], s: [r - l, 0.22, f - b], c: "#465449" })), /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x, BASEMENT_HEIGHT - 1.04, SPRING_POOL.z], s: [SPRING_POOL.rx * 2, 0.16, SPRING_POOL.rz * 2], c: "#344c43" }), [-1, 1].map((side) => /* @__PURE__ */ React7.createElement("group", { key: "rim" + side }, /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x + side * (SPRING_POOL.rx + 0.08), BASEMENT_HEIGHT - 0.38, SPRING_POOL.z], s: [0.16, 1.24, SPRING_POOL.rz * 2 + 0.32], c: "#56645b" }), /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x + side * (SPRING_POOL.rx + 0.08), BASEMENT_HEIGHT + 0.24, SPRING_POOL.z], s: [0.28, 0.12, SPRING_POOL.rz * 2 + 0.4], c: "#899083" }), /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x, BASEMENT_HEIGHT - 0.38, SPRING_POOL.z + side * (SPRING_POOL.rz + 0.08)], s: [SPRING_POOL.rx * 2, 1.24, 0.16], c: "#56645b" }), /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x, BASEMENT_HEIGHT + 0.24, SPRING_POOL.z + side * (SPRING_POOL.rz + 0.08)], s: [SPRING_POOL.rx * 2, 0.12, 0.28], c: "#899083" }))), /* @__PURE__ */ React7.createElement(Box, { p: [SPRING_POOL.x + SPRING_POOL.rx - 0.42, BASEMENT_HEIGHT - 0.62, SPRING_POOL.z], s: [0.78, 0.24, SPRING_POOL.rz * 2 - 0.6], c: "#65776a" }), /* @__PURE__ */ React7.createElement(Box, { p: [25.35, BASEMENT_HEIGHT + 4.6, 9], s: [1.6, 0.18, 16], c: "#493d2e" }), [2.6, 16.8].map((z) => /* @__PURE__ */ React7.createElement(Box, { key: "post" + z, p: [25.85, BASEMENT_HEIGHT + 2.3, z], s: [0.14, 4.6, 0.14], c: "#493d2e" })), Array.from({ length: 40 }, (_, i) => /* @__PURE__ */ React7.createElement(Box, { key: "deck" + i, p: [25.35, BASEMENT_HEIGHT + 0.07, 1.6 + i * 0.39], s: [0.9, 0.04, 0.37], c: i % 3 ? "#705d45" : "#806b50" })), /* @__PURE__ */ React7.createElement(Box, { p: [24.68, BASEMENT_HEIGHT + 0.53, 4.8], s: [0.65, 0.14, 0.19], c: "#887148" }), /* @__PURE__ */ React7.createElement("mesh", { position: [24.39, BASEMENT_HEIGHT + 0.32, 4.8] }, /* @__PURE__ */ React7.createElement("cylinderGeometry", { args: [0.025, 0.04, 0.33, 8] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: "#b3cbb4", transparent: true, opacity: 0.4 })), /* @__PURE__ */ React7.createElement(Box, { p: [26, BASEMENT_HEIGHT + 2.43, 0], s: [0.13, 4.86, 13.3], c: "#35453b" }), Array.from({ length: 25 }, (_, i) => /* @__PURE__ */ React7.createElement(Box, { key: i, p: [25.92, BASEMENT_HEIGHT + 0.12 + i * 0.19, 0], s: [0.07, 0.025, 13.25], c: "#637063" })), /* @__PURE__ */ React7.createElement(Box, { p: [22.1, BASEMENT_HEIGHT + 0.17, end - 0.05], s: [7.8, 0.34, 0.26], c: "#59644f" }), [18.22, right - 0.15].map((x) => /* @__PURE__ */ React7.createElement(Box, { key: x, p: [x, BASEMENT_HEIGHT + 0.14, (6.75 + end - 0.05) / 2], s: [0.23, 0.28, end - 0.05 - 6.75], c: "#59644f" })), SPRING_LANTERNS.map(([x, z]) => /* @__PURE__ */ React7.createElement("group", { key: x + ":" + z, position: [x, BASEMENT_HEIGHT + 0.2, z] }, /* @__PURE__ */ React7.createElement(Box, { p: [0, 0, 0], s: [0.18, 0.4, 0.18], c: "#d8b77b", glow: time === "evening" ? "#e3ab59" : void 0 }), /* @__PURE__ */ React7.createElement(Box, { p: [0, 0.24, 0], s: [0.28, 0.06, 0.28], c: "#374339" }))), /* @__PURE__ */ React7.createElement("mesh", { position: [29, BASEMENT_HEIGHT + 3.4, 26], scale: [3.4, 4, 1.4] }, /* @__PURE__ */ React7.createElement("dodecahedronGeometry", { args: [1, 1] }), /* @__PURE__ */ React7.createElement("meshStandardMaterial", { color: "#596b56", roughness: 1 }))), [5, 13].map((z) => /* @__PURE__ */ React7.createElement("pointLight", { key: z, position: [25.1, BASEMENT_HEIGHT + 0.65, z], color: "#ffd393", intensity: active ? time === "evening" ? 1.6 : 0.65 : 0, distance: 4.5, decay: 2 })), /* @__PURE__ */ React7.createElement(Empty2, { positions: trees, weather }), /* @__PURE__ */ React7.createElement(LandscapeInstances, null), /* @__PURE__ */ React7.createElement(SpringWater, null), /* @__PURE__ */ React7.createElement(Fireflies, { time, active }));
}
export {
  ForestSpring as default
};
