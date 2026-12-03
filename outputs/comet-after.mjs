// src/atticLayout.js
var ATTIC_EXPANSION = 1.12;
var atticX = (x) => -11.45 + (x + 11.45) * ATTIC_EXPANSION;
var ATTIC_TERRACE_BOUNDS = [atticX(-19.5), atticX(-11.65), 6.35, 10.8];
var ATTIC_SHELL_SCALE = 1.25;
var ATTIC_HALF_WIDTH = 4.36;
var ATTIC_EAVE = 4.26 * ATTIC_SHELL_SCALE;
var ATTIC_RIDGE = 7.62 * ATTIC_SHELL_SCALE;
var atticRoofY = (x) => ATTIC_RIDGE - Math.abs(x) * (ATTIC_RIDGE - ATTIC_EAVE) / ATTIC_HALF_WIDTH;
var ATTIC_SCREEN = [2.2, 6.4, -0.4];
var ATTIC_SCREEN_SLOPE = (ATTIC_RIDGE - ATTIC_EAVE) / ATTIC_HALF_WIDTH;
var ATTIC_SCREEN_TARGET = [atticX(-15.6 + ATTIC_SCREEN[0]), 10.6 + ATTIC_SCREEN[1], ATTIC_SCREEN[2]];

// src/AtticCosmos.jsx
import React2, { useMemo as useMemo2, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE3 from "three";

// src/surfaceRelief.js
import * as THREE from "three";

// src/StorybookDecor.jsx
import React, { useMemo, useEffect } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE2 from "three";
function CarvedBox({ p = [0, 0, 0], s, c = "#624331", r = 0.035, rot = [0, 0, 0], metal = 0, finish }) {
  return /* @__PURE__ */ React.createElement(RoundedBox, { position: p, args: s, radius: Math.min(r, ...s.map((v) => v * 0.35)), smoothness: 2, rotation: rot, castShadow: true, receiveShadow: true }, finish ? /* @__PURE__ */ React.createElement("meshPhysicalMaterial", { color: c, metalness: metal, ...finish }) : /* @__PURE__ */ React.createElement("meshStandardMaterial", { color: c, roughness: metal ? 0.36 : 0.82, metalness: metal }));
}
function Folios({ p, tidy = false }) {
  return /* @__PURE__ */ React.createElement("group", { position: p }, ["#566c60", "#8a5a4c", "#b59c76"].map((c, i) => /* @__PURE__ */ React.createElement("group", { key: c, position: [0, i * 0.075, 0], rotation: [0, tidy ? 0 : i * 0.09, 0] }, /* @__PURE__ */ React.createElement(CarvedBox, { s: [0.48, 0.065, 0.33], c }), /* @__PURE__ */ React.createElement(CarvedBox, { p: [0.025, 0, 0.17], s: [0.4, 0.035, 8e-3], c: "#decdaa" }))));
}

// src/AtticCosmos.jsx
function cometSuspension(curve) {
  const anchor = curve.getPoint(0.55).applyAxisAngle(new THREE3.Vector3(0, 0, 1), 0.15).add(new THREE3.Vector3(0.4, 4.7, 1.3));
  const top = atticRoofY(anchor.x);
  return { anchor, top, position: [anchor.x, (anchor.y + top) / 2, anchor.z], size: [0.012, top - anchor.y, 0.012] };
}
function Orb({ p, r = 0.05, c = "#c5a468" }) {
  return /* @__PURE__ */ React2.createElement("mesh", { position: p }, /* @__PURE__ */ React2.createElement("sphereGeometry", { args: [r, 12, 8] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: c, roughness: 0.65 }));
}
function AtticCosmos({ time, textures }) {
  const night = ["night", "evening"].includes(time), moon = useRef(), light = useRef();
  const tail = useMemo2(() => new THREE3.CatmullRomCurve3([new THREE3.Vector3(0, 0, 0), new THREE3.Vector3(0.45, 0.07, 0), new THREE3.Vector3(0.9, 0.36, 0), new THREE3.Vector3(1.3, 0.42, 0)]), []);
  const suspension = useMemo2(() => cometSuspension(tail), [tail]);
  useFrame(({ clock }) => {
    moon.current.rotation.z = 0.14 + Math.sin(clock.elapsedTime * 0.3) * 0.05;
    light.current.intensity = (night ? 4 : 1.2) * (1 + Math.sin(clock.elapsedTime * 0.15) * 0.12);
  });
  return /* @__PURE__ */ React2.createElement("group", null, [[2.85, 5.45, -3.9]].map(([x, bottom, z]) => {
    const top = atticRoofY(x) - 0.08;
    return /* @__PURE__ */ React2.createElement(CarvedBox, { key: z, p: [x, (bottom + top) / 2, z], s: [0.014, top - bottom, 0.014], c: "#ac9161" });
  }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: suspension.position, s: suspension.size, c: "#ac9161" }), /* @__PURE__ */ React2.createElement("mesh", { position: [-4.035, 2.63, -0.4], rotation: [0, Math.PI / 2, 0] }, /* @__PURE__ */ React2.createElement("planeGeometry", { args: [3.7, 1.65] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { map: textures.wallpaper, color: "#a7b79c", roughness: 1 })), /* @__PURE__ */ React2.createElement("mesh", { position: [0, 2.43, -6.205] }, /* @__PURE__ */ React2.createElement("planeGeometry", { args: [7.7, 2] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { map: textures.wallpaper, roughness: 1 })), /* @__PURE__ */ React2.createElement("group", { position: [-3.96, 2.9, 1.3], rotation: [0, Math.PI / 2, 0] }, /* @__PURE__ */ React2.createElement(CarvedBox, { s: [1.15, 0.82, 0.06], c: "#a58b57" }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [0, 0, 0.04], s: [1.02, 0.7, 0.02], c: "#e1d4b4" }), [-0.28, 0, 0.27].map((x, i) => /* @__PURE__ */ React2.createElement("group", { key: x }, /* @__PURE__ */ React2.createElement(CarvedBox, { p: [x, -0.04, 0.065], s: [0.012, 0.4, 8e-3], c: "#697658", rot: [0, 0, i * 0.12] }), [-1, 1].map((a) => /* @__PURE__ */ React2.createElement("mesh", { key: a, position: [x + a * 0.055, 0.04, 0.07], rotation: [0, 0, a * 0.5] }, /* @__PURE__ */ React2.createElement("circleGeometry", { args: [0.07, 12] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#87916c" })))))), /* @__PURE__ */ React2.createElement("group", { position: [2.6, 1.3, -5.35] }, /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.35, 0.014, 0.13], s: [0.75, 0.02, 0.42], c: "#d6c59e", rot: [0, 0.17, 0] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.2, 0.032, 0.13], s: [0.34, 6e-3, 0.01], c: "#8d7659", rot: [0, 0.6, 0] }), /* @__PURE__ */ React2.createElement("mesh", { position: [-0.55, 0.08, 0.04], rotation: [-Math.PI / 2, 0, 0] }, /* @__PURE__ */ React2.createElement("cylinderGeometry", { args: [0.11, 0.11, 0.06, 24] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#b79a58", metalness: 0.7 })), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.55, 0.12, 0.04], s: [0.015, 0.012, 0.16], c: "#724c53", rot: [0, 0.45, 0] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [0.48, 0.16, -0.12], s: [0.35, 0.25, 0.17], c: "#493e38" }), /* @__PURE__ */ React2.createElement("mesh", { position: [0.48, 0.16, -0.015], rotation: [Math.PI / 2, 0, 0] }, /* @__PURE__ */ React2.createElement("cylinderGeometry", { args: [0.085, 0.085, 0.1, 20] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#bda572", metalness: 0.65 })), /* @__PURE__ */ React2.createElement("group", { position: [0.1, 0.05, 0.2] }, [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ React2.createElement("mesh", { key: i, position: [i * 0.025, 0, 0], rotation: [0, 0, i * 0.18] }, /* @__PURE__ */ React2.createElement("sphereGeometry", { args: [0.08, 12, 8] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: i % 2 ? "#d6bfa9" : "#eee0c8" }))))), /* @__PURE__ */ React2.createElement("group", { position: [0, 1.72, -5.7] }, /* @__PURE__ */ React2.createElement(Folios, { p: [0.55, 0, 0] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.1, 0.03, 0.05], s: [0.38, 0.04, 0.3], c: "#dacbac", rot: [0, -0.22, 0] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.1, 0.055, 0.05], s: [0.26, 6e-3, 0.015], c: "#aa807c" }), /* @__PURE__ */ React2.createElement("mesh", { position: [-0.65, 0.18, 0] }, /* @__PURE__ */ React2.createElement("cylinderGeometry", { args: [0.12, 0.12, 0.35, 16] }), /* @__PURE__ */ React2.createElement("meshPhysicalMaterial", { color: "#c5e1d0", transparent: true, opacity: 0.25, roughness: 0.2 })), /* @__PURE__ */ React2.createElement(Orb, { p: [-0.65, 0.14, 0], r: 0.085, c: "#847797" })), /* @__PURE__ */ React2.createElement("group", { position: [-1.05, 1.7, -5.6] }, /* @__PURE__ */ React2.createElement(Folios, { p: [0, 0, 0] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.2, 0.37, 0], s: [0.09, 0.32, 0.36], c: "#7c5261" }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [0.2, 0.37, 0], s: [0.09, 0.32, 0.36], c: "#697f6e" }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [-0.12, 0.58, 0], s: [0.32, 0.045, 0.44], c: "#c9b985", rot: [0, 0, 0.42] }), /* @__PURE__ */ React2.createElement(CarvedBox, { p: [0.12, 0.58, 0], s: [0.32, 0.045, 0.44], c: "#c9b985", rot: [0, 0, -0.42] }), [-0.1, 0, 0.1].map((x) => /* @__PURE__ */ React2.createElement(CarvedBox, { key: x, p: [x, 0.41, 0.2], s: [0.065, 0.22, 0.012], c: "#e9dfc3", rot: [0, 0, x] }))), /* @__PURE__ */ React2.createElement("group", { position: [2.85, 3.95, -3.9], rotation: [0, -0.4, 0] }, /* @__PURE__ */ React2.createElement(CarvedBox, { p: [0, 0.75, 0], s: [0.016, 1.5, 0.016], c: "#9a8050" }), /* @__PURE__ */ React2.createElement("group", { ref: moon }, /* @__PURE__ */ React2.createElement("mesh", { rotation: [0, 0, 0.85] }, /* @__PURE__ */ React2.createElement("torusGeometry", { args: [0.34, 0.075, 12, 40, 4.5] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#f5d89a", emissive: "#ffcc77", emissiveIntensity: night ? 1.6 : 0.6 })), /* @__PURE__ */ React2.createElement(Orb, { p: [0.12, -0.05, 0], r: 0.035 })), /* @__PURE__ */ React2.createElement("pointLight", { ref: light, position: [0, -0.1, 0.15], color: "#ffd396", distance: 6 })), /* @__PURE__ */ React2.createElement("group", { position: [0.4, 4.7, 1.3], rotation: [0, 0, 0.15] }, /* @__PURE__ */ React2.createElement("mesh", null, /* @__PURE__ */ React2.createElement("sphereGeometry", { args: [0.1, 16, 12] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#dceaff", emissive: "#94bfff", emissiveIntensity: night ? 2 : 0.7 })), /* @__PURE__ */ React2.createElement("mesh", null, /* @__PURE__ */ React2.createElement("tubeGeometry", { args: [tail, 24, 0.026, 8, false] }), /* @__PURE__ */ React2.createElement("meshStandardMaterial", { color: "#c1d4f0", emissive: "#9fb8e5", emissiveIntensity: 0.6 }))));
}
export {
  cometSuspension,
  AtticCosmos as default
};
