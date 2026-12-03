// src/basementLayout.js
var BASEMENT_HEIGHT = -5.2;
var BASEMENT_STAIR = { id: "basement", from: [3.5, 0, -4.8], to: [12.7, BASEMENT_HEIGHT, -4.8], width: 1.6, steps: 32 };
var BASEMENT_GROUND_GUARDS = [-1, 1].map((side) => ({
  id: `basement-ground-guard-${side}`,
  rect: [3.495, 12.745, -4.8 + side * 0.85 - 0.035, -4.8 + side * 0.85 + 0.035]
}));
var BASEMENT_BOUNDS = [7.4, 26, -6.65, 6.5];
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
function cafeWalk(x, z) {
  if (x <= -30 || x >= -12.75 || z <= 14.7 || z >= 31.3) return null;
  if (x > -16.4) return z > 21 + 0.23 && z < 23.5 - 0.23;
  if (x < -29.65 || z < 15.35 || z > 30.65) return false;
  return !CAFE_SOLIDS.some(({ rect: [l, r, b, f] }) => x > l - 0.23 && x < r + 0.23 && z > b - 0.23 && z < f + 0.23);
}

// src/eastMeadowLayout.js
var STUDY_EXIT = { x: 7.23, z: -21.3, width: 2 };
var MEADOW_STAIRS = { id: "meadow", from: [20, 0, -15.9], to: [8.15, 7.2, -15.9], width: 2, steps: 38 };
var inEastMeadow = (x, z, end = 43.1) => x > 7.65 && x < Math.max(80, end + 14) && z > -34 && z < -5.65;
function eastMeadowWalk(x, z, gateReady, end = 43.1) {
  if (x > end + 8.3 && x < Math.max(80, end + 14) && z > -34 && z < 4) return true;
  if (z < -5.5 && z > -6.09 && x > 7.65 && x < 80) return false;
  if (x > 6.7 && x < 7.65 && z > -29.3 && z < -19) return Boolean(gateReady && Math.abs(z - STUDY_EXIT.z) < STUDY_EXIT.width / 2 - 0.23);
  return inEastMeadow(x, z, end) ? true : null;
}

// src/greenhouseLayout.js
var GARDEN_LEVEL = 7.2;
var GREENHOUSE_REGIONS = [[-5.25, 5.25, -24, -6.3], [-8.4, -4.95, -17.1, -11], [4.95, 8.4, -17.1, -11]];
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
function gardenWaterBlocks(x, z, r = 0.23) {
  return [FOUNTAIN, POND].some((p) => Math.hypot(x - p.x, z - p.z) < p.radius + r);
}
function glassDoorBlocks(x, z, door, r = 0.23) {
  if (!door) return false;
  const a = (door.amount || 0) * Math.PI / 2;
  return [-1, 1].some((side) => {
    const ax = side * 1.4, az = -6.95, dx = -side * 1.4 * Math.cos(a), dz = 1.4 * Math.sin(a) * (door.swing ?? -1);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < r + 0.05;
  });
}
var GREENHOUSE_ALCOVE_BACK = -17.2;
var GREENHOUSE_ALCOVE_FRONT = -11;
var GREENHOUSE_ALCOVE_PANELS = Array.from({ length: 3 }, (_, i) => {
  const w = (GREENHOUSE_ALCOVE_FRONT - GREENHOUSE_ALCOVE_BACK) / 3;
  return { z: GREENHOUSE_ALCOVE_BACK + (i + 0.5) * w, w };
});
var GREENHOUSE_DOOR_HEIGHT = 3.4;
var GREENHOUSE_MEADOW_PORTAL = { x: 8.5, z: MEADOW_STAIRS.to[2], width: MEADOW_STAIRS.width, height: GREENHOUSE_DOOR_HEIGHT };
var GREENHOUSE_EAST_ALCOVE_PANELS = [
  [GREENHOUSE_ALCOVE_BACK, GREENHOUSE_MEADOW_PORTAL.z - GREENHOUSE_MEADOW_PORTAL.width / 2],
  [GREENHOUSE_MEADOW_PORTAL.z + GREENHOUSE_MEADOW_PORTAL.width / 2, GREENHOUSE_ALCOVE_FRONT]
].map(([back, front]) => ({ z: (back + front) / 2, w: front - back }));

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

// src/roomFurniture.js
var READING_CHAIRS = [
  { id: "upper-0", label: "\uC5F4\uB78C\uC2E4 \uC138\uC774\uC9C0 \uC548\uB77D\uC758\uC790", x: 10.2, z: -2.65, level: 7.2, turn: 0, color: "#526957" },
  { id: "upper-1", label: "\uC5F4\uB78C\uC2E4 \uBC84\uAC74\uB514 \uC548\uB77D\uC758\uC790", x: 10.2, z: 2.65, level: 7.2, turn: Math.PI, color: "#795251" },
  { id: "attic-0", label: "\uB2E4\uB77D \uBCC4\uBE5B \uBE48\uBC31", x: atticX(-15.15), z: -2.4, level: 10.6, turn: 0, color: "#637482" },
  { id: "attic-1", label: "\uB2E4\uB77D \uCF54\uB0D1 \uAC00\uC8FD \uBE48\uBC31", x: atticX(-12.9), z: -3.3, level: 10.6, turn: 0, color: "#98714f" }
];
var CHAIR_HEIGHT = 0.62;
var STUDY_CHAIR = { id: "study-chair", label: "\uC791\uC5C5\uC2E4 \uB3C5\uC11C \uC548\uB77D\uC758\uC790", x: -3.8, z: -25, turn: 0, level: 0, color: "#6a5360" };

// src/stacksLayout.js
var stacksWing = (end) => ({ left: end - 1, right: end + 8, back: -12, front: 12, doorZ: 0, doorHalf: 2.3 });
function wingWalk(x, z, end) {
  const w = stacksWing(end);
  if (x < w.left - 0.3) return null;
  if (x > w.right + 0.35) return null;
  if (x > w.right - 0.3) return Math.abs(z) < w.doorHalf - 0.3;
  if (x < w.left + 0.3 && Math.abs(z) > 5.5) return false;
  if (x > w.right - 1.1 && Math.abs(z) > 4) return false;
  return z > w.back + 0.3 && z < w.front - 0.3;
}

// src/groundArchitecture.js
var HALL_ARCH = { halfWidth: 2.02, spring: 4.35, rise: 1.5, wallTop: 7.2, jambWidth: 0.33, playerClear: 1.6 };
var SECRET_BOOKCASE_SCALE = 1.45;
var SECRET_BOOKCASE_TOP = 3.64 * SECRET_BOOKCASE_SCALE;
function archBlocks(x, z) {
  const a = HALL_ARCH.playerClear;
  return Math.abs(Math.abs(x) - 7.5) < 0.4 && Math.abs(z) > a && Math.abs(z) < 2.35 || (Math.abs(z + 6.82) < 0.4 || Math.abs(z - 7.25) < 0.4) && Math.abs(x) > a && Math.abs(x) < 2.35;
}

// src/meadowLayout.js
var smooth = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
function inMeadow(x, z, margin = 0) {
  return x > -48 + margin && x < 48 - margin && z > 32 + margin && z < 112 - margin;
}
function meadowHeight(x, z) {
  const blend = smooth((z - 32) / 24);
  return blend * (2.8 + 2.1 * Math.sin((z - 35) * 0.038) + 1.15 * Math.sin(x * 0.047 + z * 0.016));
}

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
var inside = (x, z, [left, right, back, front]) => x > left && x < right && z > back && z < front;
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
function canWalk(x, z, { end, gateReady, entranceOpen, verandaDoor }) {
  const cafe = cafeWalk(x, z);
  if (cafe !== null) return cafe;
  const wing = wingWalk(x, z, end);
  if (wing !== null) return wing;
  const meadow = eastMeadowWalk(x, z, gateReady, end);
  if (meadow !== null) return meadow;
  if (archBlocks(x, z)) return false;
  if (x < -8.8 && z < -6.35) {
    if (z > -7.15) return Math.abs(x + 10.2) < 0.64 && verandaDoor?.open && (verandaDoor?.amount ?? 0) > 0.85;
    if (x <= -20.25 || x >= -9.05 || z <= -13.7) return false;
    return !(Math.abs(x + 15) < 1.1 && Math.abs(z + 11) < 0.8);
  }
  if (inMeadow(x, z, 0.3)) return true;
  const ax = Math.abs(x);
  if (z > 11.3) {
    if (z < 17.4 && x > 6.55) return false;
    if (z < 12.25) return entranceOpen && ax < 1.23;
    return ax < 12.8 && z < 33.5;
  }
  if (z > 7.1) return ax < 2.55;
  if (z < -6.48 && z > -7.35 && ax < 7.5 && ax >= 1.95) return false;
  if (Math.abs(ax - 7.5) < 0.35 && z > -6.8 && Math.abs(z) >= 2.05) return false;
  if (z <= -6.8 && ax < 7.5) {
    if (z > -13 && ax >= 2.1) return false;
    if (z <= -13 && z > -14.02 && ax >= 4.55) return false;
    if (z <= -14.02 && z >= -15.18 && (!gateReady || ax >= 1.25)) return false;
    if (z < -15.18 && z > -19 && ax >= 1.35) return false;
    if (z <= -19 && (ax >= 7 || z <= -29.3)) return false;
    return !SOLIDS.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.22 && Math.abs(z - cz) < d / 2 + 0.22);
  }
  const inRoom = [[-7.5, 7.5, -6.8, 7.2], [-20.5, -7.15, -6.6, 6.6], [7.15, end, -5.75, 5.75]].some((rect) => inside(x, z, rect));
  if (!inRoom || x > 13.5 && Math.abs(z) > 4.23 || x > end - 0.9) return false;
  return !SOLIDS.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.22 && Math.abs(z - cz) < d / 2 + 0.22);
}

// src/terraceFurniture.js
var TERRACE_FURNITURE = [
  { id: "terrace-sofa", rect: [-19.35, -17.65, 6.95, 8.65] },
  { id: "terrace-tea-table", rect: [-18.65, -17.55, 9.25, 10.05] },
  { id: "terrace-console", rect: [-12.35, -11.75, 7.35, 9.45] },
  { id: "terrace-pouf", rect: [-15.8, -14.7, 10, 10.65] },
  { id: "terrace-planter", rect: [-19.45, -18.95, 10.1, 10.6] }
];

// src/doorMotion.js
function verandaDoorBlocks(x, z, door) {
  const center = -10.2 - (door.amount || 0) * 1.9;
  return Math.abs(z + 6.7) < 0.34 && Math.abs(x - center) < 1.18;
}
function entranceDoorBlocks(x, z, door) {
  const a = (door.amount || 0) * 1.24;
  return [-1, 1].some((side) => {
    const ax = side * 1.33, az = 11.66, dx = -side * 1.33 * Math.cos(a), dz = -1.33 * Math.sin(a);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < 0.34;
  });
}

// src/studyLayout.js
function studyDoorBlocks(x, z, door) {
  if (!door) return false;
  const angle2 = (door.amount || 0) * Math.PI / 2;
  return [-1, 1].some((side) => {
    const ax = side * 1.32, az = -19, bx = ax - side * 1.32 * Math.cos(angle2), bz = az + 1.32 * Math.sin(angle2) * (door.swing ?? -1);
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - t * dx, z - az - t * dz) < 0.31;
  });
}

// src/ladderSystem.js
var ladderBlocks = (s, x, z) => Math.abs(x - s.x) < 0.65 && Math.abs(z - s.z) < 0.85;

// src/gardenLayout.js
var GARDEN_BENCHES = [[-5.6, 19], [5.6, 25]];
var GARDEN_BEDS = [[-6, 25], [6, 19]];
var GARDEN_TREES = [[-10, 16], [10, 16], [-10, 28], [10, 28]];
var GARDEN_LAMPS = [[-2.65, 18], [2.65, 18], [-2.65, 27], [2.65, 27]];
var GARDEN_SOLIDS2 = [
  { id: "vestibule-console", rect: [-2.65, -2.01, 8.7, 10.4] },
  { id: "vestibule-coat-stand", rect: [2.1, 2.3, 9.9, 10.1] },
  ...GARDEN_BENCHES.map(([x, z]) => ({ id: "garden-bench", rect: [x - 1.5, x + 1.5, z - 0.55, z + 0.55] })),
  ...GARDEN_BEDS.map(([x, z]) => ({ id: "garden-flowerbed", rect: [x - 1.6, x + 1.6, z - 1, z + 1] })),
  ...GARDEN_TREES.map(([x, z]) => ({ id: "garden-tree", rect: [x - 0.45, x + 0.45, z - 0.45, z + 0.45] })),
  ...GARDEN_LAMPS.map(([x, z]) => ({ id: "garden-lantern", rect: [x - 0.22, x + 0.22, z - 0.22, z + 0.22] })),
  { id: "mailbox", rect: [-5.95, -4.95, 13.15, 13.85] },
  { id: "umbrella-stand", rect: [2.1, 2.48, 8.85, 9.55] }
];

// src/navigation.js
var GALLERY_HEIGHT = 7.2;
var ATTIC_HEIGHT = 10.6;
var PLAYER_RADIUS = 0.23;
var STAIRS = [
  BASEMENT_STAIR,
  MEADOW_STAIRS,
  { id: "main", from: [-6.35, 0, 5.25], to: [-6.35, GALLERY_HEIGHT, -4.85], width: 1.9, steps: 36 },
  { id: "attic", from: [-7.2, GALLERY_HEIGHT, 5.65], to: [-11.45, ATTIC_HEIGHT, 5.65], width: 1.7, steps: 18 }
];
function stairCoordinates(stair, x, z) {
  const dx = stair.to[0] - stair.from[0], dz = stair.to[2] - stair.from[2], length = Math.hypot(dx, dz);
  return {
    t: ((x - stair.from[0]) * dx + (z - stair.from[2]) * dz) / (length * length),
    side: ((z - stair.from[2]) * dx - (x - stair.from[0]) * dz) / length
  };
}
var inRect = (x, z, [l, r, b, f]) => x >= l && x <= r && z >= b && z <= f;
var upperRegions = [
  ...GREENHOUSE_REGIONS,
  [-7.6, -5.3, -6.7, -4.85],
  [-7.6, -5.3, 5.25, 6.7],
  [5.3, 7.6, -6.7, 6.7],
  [-7.6, 7.6, -6.7, -4.45],
  [-7.6, 7.6, 4.9, 6.7],
  [7.3, 15, -4.85, 4.85]
];
var FURNITURE = [
  ...CAFE_SOLIDS.map((s) => ({ ...s, floor: 0 })),
  ...BASEMENT_SOLIDS.map((s) => ({ ...s, floor: BASEMENT_HEIGHT })),
  ...BASEMENT_GROUND_GUARDS.map((s) => ({ ...s, floor: 0 })),
  { floor: 0, id: "forest-sofa", rect: [8.45, 12.95, 3.4, 4.7] },
  { floor: 0, id: "forest-chaise", rect: [11.5, 12.9, 2.4, 3.45] },
  { floor: 0, id: "forest-table", rect: [9.425, 10.775, 1.475, 2.225] },
  { floor: 0, id: "forest-lamp", rect: [7.8, 8.5, 4.2, 4.9] },
  ...[-17.5, -12.5].map((x) => ({ floor: 0, id: `veranda-cushion-${x}`, rect: [x - 0.7, x + 0.7, -12.45, -11.15] })),
  { floor: 0, id: "veranda-lantern", rect: [-19.2, -18.8, -13, -12.6] },
  ...[-1, 1].map((a) => ({ floor: 0, id: `estate-portico-${a}`, rect: [a * 2.05 - 0.325, a * 2.05 + 0.325, 11.05, 13.15] })),
  { floor: 0, rect: [-6.51, -4.29, -20.27, -19.43], id: "study-bench" },
  { floor: 0, rect: [5.8, 7, -29.47, -22.33], id: "study-lp" },
  { floor: 0, rect: [-1.6, 1.6, -29.245, -27.595], id: "study-writing-desk" },
  { floor: 0, rect: [-0.64, 0.64, -27.17, -26.13], id: "study-desk-chair" },
  ...GARDEN_SOLIDS.map((s) => ({ ...s, floor: GALLERY_HEIGHT })),
  { floor: 0, rect: [-4.44, -3.16, -25.52, -24.48], id: "study-chair" },
  { floor: 0, rect: [-3.1, -2.5, -24.4, -23.8], id: "study-lamp" },
  ...GARDEN_SOLIDS2.map((s) => ({ ...s, floor: 0 })),
  ...[[-17.9, -3.3], [-8.25, 4.9]].map(([x, z]) => ({ floor: 0, rect: [x - 0.28, x + 0.28, z - 0.28, z + 0.28], id: "lounge-lamp" })),
  { floor: 0, rect: [-2, 2, 0.45, 3.05], id: "central-table" },
  { floor: 0, rect: [-2.65, -1.95, 8.65, 10.45], id: "vestibule-console" },
  { floor: 0, rect: [1.8, 2.6, 9.5, 10.5], id: "coat-stand" },
  { floor: 0, rect: [-3.28, -2.52, 13.1, 14], id: "planter-left" },
  { floor: 0, rect: [2.52, 3.28, 13.1, 14], id: "planter-right" },
  { floor: 0, rect: [-2.9, -2.3, 13.55, 15.95], id: "porch-left" },
  { floor: 0, rect: [2.3, 2.9, 13.55, 15.95], id: "porch-right" },
  { floor: GALLERY_HEIGHT, rect: [8.9, 11.6, -0.64, 0.64], id: "reading-table" },
  ...READING_CHAIRS.map((s) => ({ floor: s.level, rect: [s.x - (s.level === ATTIC_HEIGHT ? 0.8 : 0.64), s.x + (s.level === ATTIC_HEIGHT ? 0.8 : 0.64), s.z - (s.level === ATTIC_HEIGHT ? 0.65 : 0.52), s.z + (s.level === ATTIC_HEIGHT ? 0.65 : 0.52)], id: s.id })),
  { floor: GALLERY_HEIGHT, rect: [13.65, 14.8, -4.3, 4.3], id: "reading-shelves" },
  ...[-3.1, 2.4].map((z) => ({ floor: GALLERY_HEIGHT, rect: [7.05, 7.95, z - 0.92, z + 0.92], id: "gallery-shelf" })),
  ...TERRACE_FURNITURE.map((s) => ({ ...s, rect: [...s.rect], floor: ATTIC_HEIGHT })),
  { floor: ATTIC_HEIGHT, rect: [-17.25, -16.35, 8.8, 9.8], id: "terrace-telescope" },
  { floor: ATTIC_HEIGHT, rect: [-19.15, -16.05, -1.65, 1.65], id: "daybed" },
  { floor: ATTIC_HEIGHT, rect: [-17.45, -14.35, -6.3, -5.1], id: "attic-shelves" },
  { floor: ATTIC_HEIGHT, rect: [-13.78, -12, -5.85, -4.9], id: "attic-cabinet" },
  { floor: ATTIC_HEIGHT, rect: [-17.85, -16.65, 4, 5.2], id: "telescope" },
  { floor: ATTIC_HEIGHT, rect: [-12.15, -11.55, -5.3, 4.65], id: "attic-side-furnishings" }
];
FURNITURE.forEach((item) => {
  if (item.floor === ATTIC_HEIGHT && !item.id.startsWith("attic-0") && !item.id.startsWith("attic-1")) {
    item.rect[0] = atticX(item.rect[0]);
    item.rect[1] = atticX(item.rect[1]);
  }
});
function occupied(x, z, y) {
  for (let i = 0; i < FURNITURE.length; i++) {
    const item = FURNITURE[i], r = item.rect;
    if (Math.abs(y - item.floor) < 0.2 && x >= r[0] - PLAYER_RADIUS && x <= r[1] + PLAYER_RADIUS && z >= r[2] - PLAYER_RADIUS && z <= r[3] + PLAYER_RADIUS) return true;
  }
  return false;
}
var SUPPORT_OFFSETS = [[0, 0], [PLAYER_RADIUS, 0], [-PLAYER_RADIUS, 0], [0, PLAYER_RADIUS], [0, -PLAYER_RADIUS]];
var basementRegions = [BASEMENT_BOUNDS, SPRING_WALK_REGION];
var atticRegions = [ATTIC_TERRACE_BOUNDS, [atticX(-19.5), -11.65, -6.35, 6.35], [-12, -11.43, 5.03, 6.27]];
var atticLanding = [-11.7, -11.43, 5.15, 6.15];
function supported(regions, x, z) {
  return SUPPORT_OFFSETS.every(([dx, dz]) => regions.some((rect) => inRect(x + dx, z + dz, rect)));
}
function walkHeight(x, z, previousY, world) {
  if (Math.abs(previousY - GALLERY_HEIGHT) < 0.18 && (gardenWaterBlocks(x, z) || glassDoorBlocks(x, z, world.glassDoor) || Math.abs(z + 6.95) < 0.29 && Math.abs(x) > 1.16)) return null;
  if (Math.abs(previousY) < 0.18 && studyDoorBlocks(x, z, world.studyDoor)) return null;
  if (Math.abs(previousY) < 0.18 && world.entranceDoor && entranceDoorBlocks(x, z, world.entranceDoor)) return null;
  if (Math.abs(previousY) < 0.18 && world.verandaDoor && verandaDoorBlocks(x, z, world.verandaDoor)) return null;
  if (!world.entranceDoor && previousY < 0.18 && world.entranceOpen && z > 10.15 && z < 11.95 && Math.abs(x) > 0.65 && Math.abs(x) < 1.75) return null;
  if (previousY < 0.18 && world.ladders?.some((s) => ladderBlocks(s, x, z))) return null;
  const candidates = [];
  let onStair = false;
  for (const stair of STAIRS) {
    const { t, side } = stairCoordinates(stair, x, z);
    if (t >= 0 && t <= 1 && Math.abs(side) <= stair.width / 2 && previousY <= Math.max(stair.from[1], stair.to[1]) + 0.18) {
      onStair = true;
      if (Math.abs(side) <= stair.width / 2 - PLAYER_RADIUS) candidates.push(stair.from[1] + t * (stair.to[1] - stair.from[1]));
    }
  }
  if (!onStair) {
    if (canWalk(x, z, world)) candidates.push(inMeadow(x, z) ? meadowHeight(x, z) : 0);
    if (supported(basementRegions, x, z)) candidates.push(BASEMENT_HEIGHT);
    const { to, width } = MEADOW_STAIRS;
    if (supported(upperRegions, x, z) || x >= to[0] - PLAYER_RADIUS && x <= to[0] && Math.abs(z - to[2]) <= width / 2 - PLAYER_RADIUS) candidates.push(GALLERY_HEIGHT);
    if (supported(atticRegions, x, z) || inRect(x, z, atticLanding)) candidates.push(ATTIC_HEIGHT);
  }
  if (onStair && previousY < 0.18 && canWalk(x, z, world) && STAIRS.every((stair) => {
    const { t, side } = stairCoordinates(stair, x, z);
    return t < 0 || t > 1 || Math.abs(side) > stair.width / 2 || stair.from[1] + t * (stair.to[1] - stair.from[1]) >= 2.2;
  })) candidates.push(0);
  let height, bestDistance = Infinity;
  for (const y of candidates) {
    const distance = Math.abs(y - previousY);
    if (distance <= 0.18 && distance < bestDistance) {
      height = y;
      bestDistance = distance;
    }
  }
  return height === void 0 || occupied(x, z, height) ? null : height;
}
function crossesRail(a, b) {
  return STAIRS.some((stair) => {
    const p = stairCoordinates(stair, a.x, a.z), q = stairCoordinates(stair, b.x, b.z);
    const within = (v) => Math.abs(v.side) <= stair.width / 2 - PLAYER_RADIUS;
    return within(p) !== within(q) && Math.min(p.t, q.t) > 0.015 && Math.max(p.t, q.t) < 0.985 && Math.abs(a.level - (stair.from[1] + p.t * (stair.to[1] - stair.from[1]))) < 1.7;
  });
}
function movePlayer(position, dx, dz, world, scratch) {
  const next = scratch ? scratch.next : { ...position };
  if (scratch) {
    next.x = position.x;
    next.z = position.z;
    next.level = position.level;
  }
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.055));
  const stepX = dx / steps, stepZ = dz / steps;
  const candidate = scratch ? scratch.candidate : { x: next.x, z: next.z, level: next.level };
  for (let i = 0; i < steps; i++) for (let axisIndex = 0; axisIndex < 2; axisIndex++) {
    const axis = axisIndex === 0 ? "x" : "z", delta = axisIndex === 0 ? stepX : stepZ;
    if (!delta) continue;
    candidate.x = next.x;
    candidate.z = next.z;
    candidate.level = next.level;
    candidate[axis] += delta;
    if (crossesRail(next, candidate)) continue;
    const height = walkHeight(candidate.x, candidate.z, next.level, world);
    if (height !== null) {
      next[axis] = candidate[axis];
      next.level = height;
    }
  }
  return next;
}

// src/seatExitPath.js
function findSeatExitPath(start, target, clear) {
  if (Math.hypot(target.x - start.x, target.z - start.z) > 1.05) return null;
  if (clear(start, target)) return [start, target];
  if (!clear(start, start) || !clear(target, target)) return null;
  const queue = [{ point: start, parent: -1, length: 0 }], seen = /* @__PURE__ */ new Set(["0,0"]);
  for (let i = 0; i < queue.length && i < 169; i++) {
    const node = queue[i], p = node.point;
    if (Math.hypot(target.x - p.x, target.z - p.z) <= 0.31 && clear(p, target)) {
      const path = [target];
      let index = i;
      while (index >= 0) {
        path.push(queue[index].point);
        index = queue[index].parent;
      }
      return path.reverse();
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const gx = Math.round((p.x - start.x) / 0.2) + dx, gz = Math.round((p.z - start.z) / 0.2) + dz;
      const key = `${gx},${gz}`, q = { x: start.x + gx * 0.2, z: start.z + gz * 0.2 };
      if (seen.has(key) || Math.abs(gx) > 6 || Math.abs(gz) > 6 || node.length + 0.2 > 2.8) continue;
      if (clear(p, q)) {
        seen.add(key);
        queue.push({ point: q, parent: i, length: node.length + 0.2 });
      }
    }
  }
  return null;
}

// src/seating.js
function point(x, z, turn, side, front) {
  return { x: x + Math.cos(turn) * side + Math.sin(turn) * front, z: z - Math.sin(turn) * side + Math.cos(turn) * front };
}
function seat(id, label, x, z, turn, level, height, side = 0, front = 0.24, approach = 1.12) {
  return { id, label, turn, level, height, anchor: point(x, z, turn, side, front), entry: point(x, z, turn, side, approach) };
}
var sofaNames = ["\uBC84\uAC74\uB514 \uAE34 \uC18C\uD30C", "\uB525\uADF8\uB9B0 \uC18C\uD30C", "\uAC00\uC8FD \uC18C\uD30C", "\uB3C5\uC11C \uC548\uB77D\uC758\uC790"];
var SEATS = [
  seat("basement-sofa-west", "\uC9C0\uD558 \uD06C\uB9BC \uC18C\uD30C", 9.7, 4.4, Math.PI, -5.2, 0.68, 0, 0.14, 1.25),
  seat("basement-sofa-east", "\uC9C0\uD558 \uC232 \uC804\uB9DD \uC18C\uD30C", 14, 4.4, Math.PI, -5.2, 0.68, 0, 0.14, 1.25),
  seat("forest-sofa-west", "\uC232 \uC804\uB9DD \uC18C\uD30C", 9.3, 4.05, Math.PI, 0, 0.75, 0, 0.16, 1.15),
  seat("forest-sofa-center", "\uC232 \uC804\uB9DD \uC18C\uD30C \uAC00\uC6B4\uB370", 10.7, 4.05, Math.PI, 0, 0.75, 0, 0.16, 1.15),
  seat("veranda-west", "\uBC14\uB2E4 \uB9C8\uB8E8 \uC11C\uCABD \uBC29\uC11D", -17.5, -11.8, Math.PI, 0, 0.24, 0, 0, 1.12),
  seat("veranda-east", "\uBC14\uB2E4 \uB9C8\uB8E8 \uB3D9\uCABD \uBC29\uC11D", -12.5, -11.8, Math.PI, 0, 0.24, 0, 0, 1.12),
  ...GARDEN_SEATING.map((s) => seat(s.id, s.label, s.x, s.z, s.turn, GARDEN_LEVEL, s.height, s.side || 0, 0.1, 1.15)),
  seat("study-window", "\uC791\uC5C5\uC2E4 \uCC3D\uAC00 \uBCA4\uCE58", -5.4, -19.85, Math.PI, 0, 0.67, 0, 0.1, 1.13),
  { ...seat("study-desk", "\uC791\uC5C5\uC2E4 \uC9D1\uD544 \uC758\uC790", 0, -26.65, Math.PI, 0, 0.62, 0, 0.1, 1.13), entry: { x: 1.85, z: -25.52 } },
  seat(STUDY_CHAIR.id, STUDY_CHAIR.label, STUDY_CHAIR.x, STUDY_CHAIR.z, 0, 0, CHAIR_HEIGHT, 0, 0.1, 1.13),
  ...SOFAS.flatMap((s, index) => Array.from({ length: s.seats }, (_, i) => seat(`lounge-${index}-${i}`, `${sofaNames[index]}${s.seats > 1 ? " \xB7 " + (i + 1) + "\uBC88 \uC790\uB9AC" : ""}`, s.x, s.z, s.turn, 0, 0.7, (i - (s.seats - 1) / 2) * 0.72))),
  ...READING_CHAIRS.map((s) => seat(s.id, s.label, s.x, s.z, s.turn, s.level, s.level === 10.6 ? 0.53 : CHAIR_HEIGHT, 0, 0.1, s.level === 10.6 ? 1.26 : 1.13)),
  seat("attic-daybed", "\uB2E4\uB77D \uB370\uC774\uBCA0\uB4DC", -17.55, -0.4, Math.PI / 2, 10.6, 0.84, 0, 0.87, 1.95),
  seat("terrace-sofa", "\uD14C\uB77C\uC2A4 \uC18C\uD30C", -18.5, 7.85, Math.PI / 2, 10.6, 0.76, 0, 0.14, 1.2),
  ...GARDEN_BENCHES.map(([x, z], i) => seat(`garden-${i}`, i === 0 ? "\uC11C\uCABD \uC815\uC6D0 \uBCA4\uCE58" : "\uB3D9\uCABD \uC815\uC6D0 \uBCA4\uCE58", x, z, Math.PI, 0, 0.71, 0, 0.08, 1.25)),
  SPRING_BATH,
  ...CAFE_SEATS.map(([x, z], i) => seat(`cafe-seat-${i}`, i < 2 ? "\uBD81\uCE74\uD398 \uB3C5\uC11C \uC758\uC790" : "\uBBF8\uB2C8 \uADF9\uC7A5 \uC758\uC790", x, z, Math.PI, 0, 0.63, 0, 0.1, 1.2))
];
var bed = SEATS.find((s) => s.id === "attic-daybed");
bed.anchor.x = atticX(bed.anchor.x);
bed.entry.x = atticX(bed.entry.x);
var terrace = SEATS.find((s) => s.id === "terrace-sofa");
terrace.anchor.x = atticX(terrace.anchor.x);
terrace.entry.x = atticX(terrace.entry.x);
function seatGroundPathClear(from, to, level, world) {
  if (!Number.isFinite(from.x + from.z + to.x + to.z + level)) return false;
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  if (distance > 1.05) return false;
  const initial = walkHeight(from.x, from.z, level, world);
  if (initial === null || Math.abs(initial - level) > 0.08) return false;
  const steps = Math.max(1, Math.ceil(distance / 0.05));
  const previous = { x: from.x, z: from.z, level }, scratch = { next: {}, candidate: {} };
  for (let i = 1; i <= steps; i++) {
    const x = from.x + (to.x - from.x) * i / steps, z = from.z + (to.z - from.z) * i / steps;
    const moved = movePlayer(previous, x - previous.x, z - previous.z, world, scratch);
    if (Math.hypot(moved.x - x, moved.z - z) > 1e-3 || Math.abs(moved.level - level) > 0.08) return false;
    previous.x = x;
    previous.z = z;
    previous.level = level;
  }
  return true;
}
function nearbySeat(position, world) {
  let nearest = null, best = 0.88 * 0.88;
  for (const seat2 of SEATS) {
    if (Math.abs(position.level - seat2.level) >= 0.08) continue;
    const d = (position.x - seat2.entry.x) ** 2 + (position.z - seat2.entry.z) ** 2;
    if (d < best) {
      nearest = seat2;
      best = d;
    }
  }
  if (!nearest || !world || seatGroundPathClear(position, nearest.entry, nearest.level, world)) return nearest;
  const blocked = nearest;
  nearest = null;
  best = 0.88 * 0.88;
  for (const seat2 of SEATS) {
    if (seat2 === blocked || Math.abs(position.level - seat2.level) >= 0.08) continue;
    const d = (position.x - seat2.entry.x) ** 2 + (position.z - seat2.entry.z) ** 2;
    if (d >= best || !seatGroundPathClear(position, seat2.entry, seat2.level, world)) continue;
    nearest = seat2;
    best = d;
  }
  return nearest;
}
var smooth2 = (t) => t * t * (3 - 2 * t);
var lerp = (a, b, t) => a + (b - a) * t;
var angle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
function startSitting(position, chosen, world) {
  if (world && (Math.abs(position.level - chosen.level) > 0.08 || !seatGroundPathClear(position, chosen.entry, chosen.level, world))) return null;
  return {
    seat: chosen,
    posture: chosen.posture || "sitting",
    phase: "entering",
    elapsed: 0,
    duration: chosen.bathing ? 3.2 : 1.05,
    origin: { x: position.x, z: position.z, level: position.level, yaw: position.yaw, bodyYaw: position.bodyYaw ?? -position.yaw }
  };
}
function exitForSeat(sitting, world, includeOrigin = true) {
  const { seat: s, origin } = sitting;
  const candidates = [...includeOrigin ? [origin] : [], { ...s.entry, level: s.level, yaw: origin.yaw }, ...[-0.35, 0.35].map((offset) => ({ ...point(s.entry.x, s.entry.z, s.turn, offset, 0.3), level: s.level, yaw: origin.yaw }))];
  return candidates.find((p) => Math.abs(p.level - s.level) < 0.08 && seatGroundPathClear(s.entry, p, s.level, world)) || null;
}
function startStanding(sitting, world) {
  if (sitting.phase !== "seated") return sitting;
  const s = sitting.seat, o = sitting.origin;
  const path = Math.abs(o.level - s.level) < 0.08 ? findSeatExitPath(s.entry, o, (a, b) => seatGroundPathClear(a, b, s.level, world)) : null;
  if (path && path.length > 2) return { ...sitting, origin: { ...s.entry, level: s.level, yaw: o.yaw }, floorExit: path, exitBlocked: false, phase: "leaving", elapsed: 0, duration: s.bathing ? 3.2 : ["attic-daybed", "meadow-rest"].includes(s.id) ? 2.8 : 0.9, exitRecline: sitting.recline || 0 };
  const exit = path?.length === 2 ? o : exitForSeat(sitting, world, false);
  return exit ? { ...sitting, origin: exit, exitBlocked: false, phase: "leaving", elapsed: 0, duration: s.bathing ? 3.2 : ["attic-daybed", "meadow-rest"].includes(sitting.seat.id) ? 2.8 : 0.9, exitRecline: sitting.recline || 0 } : { ...sitting, exitBlocked: true };
}
function sampleSeating(sitting, dt) {
  const next = { ...sitting, elapsed: Math.min(sitting.duration, sitting.elapsed + Math.max(0, Math.min(dt, 0.1))) };
  if (next.phase === "entering" && next.elapsed >= next.duration) next.phase = "seated";
  const bedExit = next.phase === "leaving" && ["attic-daybed", "meadow-rest"].includes(next.seat.id);
  const t = next.elapsed / next.duration;
  const progress = next.phase === "seated" ? 1 : smooth2(bedExit ? Math.max(0, (t - 0.45) / 0.55) : t);
  const routeAmount = next.phase === "leaving" ? 1 - progress : progress;
  const { seat: s, origin: o } = next;
  next.recline = (sitting.recline || 0) + ((next.posture === "lying" && next.phase !== "leaving" ? Math.PI / 2 : 0) - (sitting.recline || 0)) * (1 - Math.exp(-5 * Math.max(0, Math.min(dt, 0.1))));
  if (bedExit) next.recline = (next.exitRecline || 0) * (1 - smooth2(Math.min(1, t / 0.45)));
  const lie = next.recline / (Math.PI / 2);
  const anchor = { x: s.anchor.x - 0.22 * lie, z: s.anchor.z };
  const groundDistance = Math.hypot(o.x - s.entry.x, o.z - s.entry.z);
  const cushionDistance = Math.hypot(anchor.x - s.entry.x, anchor.z - s.entry.z);
  const split = groundDistance > 1e-3 ? Math.min(0.65, groundDistance / (groundDistance + cushionDistance || 1)) : 0;
  const amount = split ? Math.max(0, (routeAmount - split) / (1 - split)) : routeAmount;
  const groundProgress = split ? Math.min(1, routeAmount / split) : 1;
  const pose = {
    x: routeAmount < split ? lerp(o.x, s.entry.x, groundProgress) : lerp(s.entry.x, anchor.x, amount),
    z: routeAmount < split ? lerp(o.z, s.entry.z, groundProgress) : lerp(s.entry.z, anchor.z, amount),
    // Rotation is around the avatar's feet, not its body centre. Lift the
    // horizontal torso above the thick quilt (top ~1.18m, body radius ~.5m).
    y: s.level + s.height * amount + 0.1 * Math.sin(Math.PI * amount) + (s.id === "attic-daybed" ? 0.85 * lie * amount : 0),
    rotation: angle(o.bodyYaw ?? -o.yaw, s.turn + Math.PI, amount),
    amount,
    recline: next.recline,
    walking: split > 0 && routeAmount < split && next.phase !== "seated"
  };
  if (s.bathing && routeAmount >= split) {
    const across = smooth2(Math.max(0, Math.min(1, (amount - 0.15) / 0.55))), lower = Math.max(0, (amount - 0.7) / 0.3);
    pose.x = lerp(s.entry.x, s.anchor.x, across);
    pose.z = lerp(s.entry.z, s.anchor.z, across);
    pose.y = s.level + 0.38 * smooth2(Math.min(1, amount / 0.15)) + (s.height - 0.38) * smooth2(lower);
    pose.bathing = true;
  }
  return { seating: next.phase === "leaving" && next.elapsed >= next.duration ? null : next, pose };
}
function advanceSeating(sitting, dt, world) {
  if (sitting.phase === "floorExit") return advanceFloorExit(sitting, dt, world);
  const result = sampleSeating(sitting, dt);
  if (!world || sitting.phase === "seated") return result;
  const previous = sampleSeating(sitting, 0).pose;
  const { seat: s, origin: o } = sitting;
  const from = previous.amount === 0 ? previous : s.entry;
  const to = sitting.phase === "leaving" ? o : s.entry;
  const needsCheck = sitting.phase === "leaving" || previous.amount === 0;
  if (needsCheck && !seatGroundPathClear(from, to, s.level, world)) {
    let retry = Math.max(0, (sitting.retry || 0) - Math.max(0, Math.min(dt, 0.1)));
    if (sitting.phase === "leaving" && previous.amount === 0 && retry === 0) {
      const route = findSeatExitPath(previous, o, (a, b) => seatGroundPathClear(a, b, s.level, world));
      if (route) return { seating: { ...sitting, phase: "floorExit", floorExit: route, floorPose: previous, routeIndex: 1, retry: 0, transitionBlocked: false }, pose: { ...previous, walking: false } };
      retry = 0.3;
    }
    return { seating: { ...sitting, retry, transitionBlocked: true }, pose: { ...previous, walking: false } };
  }
  if (result.seating) result.seating.transitionBlocked = false;
  if (!result.seating && sitting.floorExit) {
    result.seating = { ...sitting, phase: "floorExit", floorPose: result.pose, transitionBlocked: false, routeIndex: 1, retry: 0 };
  }
  return result;
}
function advanceFloorExit(state, dt, world) {
  const next = { ...state }, pose = { ...state.floorPose, walking: false };
  const goal = state.floorExit.at(-1), target = state.floorExit[state.routeIndex];
  const clear = (a, b) => seatGroundPathClear(a, b, state.seat.level, world);
  if (!clear(pose, target)) {
    next.retry = Math.max(0, (state.retry || 0) - Math.min(dt, 0.1));
    if (next.retry === 0) {
      const route = findSeatExitPath(pose, goal, clear);
      next.retry = 0.3;
      if (route) {
        next.floorExit = route;
        next.routeIndex = 1;
        next.transitionBlocked = false;
      } else next.transitionBlocked = true;
    }
    return { seating: next, pose };
  }
  next.transitionBlocked = false;
  next.retry = 0;
  const dx = target.x - pose.x, dz = target.z - pose.z, d = Math.hypot(dx, dz);
  const step = Math.min(d, Math.max(0, Math.min(dt, 0.1)) * 0.85);
  if (d > 0) {
    pose.x += dx / d * step;
    pose.z += dz / d * step;
    pose.walking = true;
    pose.rotation = angle(pose.rotation, Math.atan2(dx, dz), 1 - Math.exp(-8 * Math.min(dt, 0.1)));
  }
  next.floorPose = pose;
  if (d <= step + 1e-5) next.routeIndex++;
  return { seating: next.routeIndex >= next.floorExit.length ? null : next, pose };
}
export {
  SEATS,
  advanceSeating,
  exitForSeat,
  nearbySeat,
  seatGroundPathClear,
  startSitting,
  startStanding
};
