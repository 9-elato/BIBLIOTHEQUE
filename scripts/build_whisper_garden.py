"""Blender --background --factory-startup --python scripts/build_whisper_garden.py
All geometry uses metres and Y-up coordinates. The scene instances the same
painted meshes at the positions used for walking and interaction.
"""
from pathlib import Path
from math import sin, cos, pi
from random import Random
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_conservatory import begin, ball, cord, flush, ring_mesh, root, tau, bpy, Vector

rng = Random(497)
u = rng.uniform
up = Vector((0, 1, 0))


def blade(start, tip, width, color, bend=.07):
    a, b = Vector(start), Vector(tip)
    side = (b - a).cross(up).normalized() * width
    if side.length == 0:
        side = Vector((width, 0, 0))
    rows = []
    for t, w in ((0, .03), (.36, 1), (.68, .72), (1, .015)):
        mid = a.lerp(b, t) + up * (bend * sin(t * pi))
        ridge = up * width * .32 * w
        rows.append([mid - side * w, mid + ridge, mid + side * w])
    ring_mesh(rows, color)


def bamboo():
    begin()
    def p(y):
        return Vector((.0029 * y * y, y, -.015 * y))
    for j in range(14):
        h = j * .695
        r = .122 - j * .0055
        cord([p(h + y) for y in (-.015, .042, .33, .676, .699)],
             [r, r, .94 * r, r, r], '688050' if j % 2 else '718557', 9)
        cord([p(h + y) for y in (.004, .024, .05)],
             [r * 1.06, r * 1.085, r], 'a7a977', 9)
        if j < 3 or j % 2 == 0:
            continue
        a = j * 2.34
        d = Vector((cos(a), 0, sin(a)))
        side = d.cross(up)
        for s in (-1, 1):
            t = p(h) + d * (.88 if j < 7 else 1.51) + side * s * .37 + up * .56
            mid = p(h).lerp(t, .54) + up * .23
            cord([p(h), mid, t], [.025, .013, .003], '778655', 5)
            for k in range(6):
                leaf = mid.lerp(t, k / 5)
                tip = leaf + side * (-1)**k * u(.16, .37) + d * u(.18, .55) - up * u(.08, .36)
                blade(leaf, tip, u(.027, .064), rng.choice(['62894a', '829954', '477546', '9cb763']))
    flush('WhisperBamboo')
    begin()
    for j in range(11):
        a = j * 2.4
        blade((0, 0, 0), (.42 * sin(a), u(.04, .23), .42 * cos(a)), .047, '6d8c53' if j % 2 else '869559', .18)
    flush('GroundLeaves')


def woodland():
    # Beyond the path the culms share one lightweight, continuous mesh.
    begin()
    points, radii = [], []
    for j in range(13):
        for offset, bevel in ((0, 1.12), (.044, .94)):
            v = j * .81 + offset
            points.append((v * v * .004, v, 0))
            radii.append((.125 - v * .007) * bevel)
    cord(points, radii, '58764e', 5)
    flush('FarBamboo')

    begin()
    for j in range(9):
        a = j * 2.4
        ball((sin(a) * .61, u(-.18, .29), cos(a) * .61),
             (u(.42, .68), u(.36, .67), u(.47, .66)),
             rng.choice(['305637', '415f39', '557940', '758e49']), 9)
    for j in range(35):
        a = j * 2.4
        leaf = (sin(a) * .92, u(-.25, .28), cos(a) * .92)
        blade(leaf, (sin(a) * 1.5, u(-.6, .25), cos(a) * 1.5), .086,
              rng.choice(['415c36', '57733a', '8a9d55']), .2)
    flush('GroveThicket')

    begin()
    rows = []
    radii = [u(.79, 1.12) for j in range(10)]
    for h, r in ((-.4, .64), (.01, 1), (.53, .82), (.79, .55), (.91, .12)):
        rows.append([(cos(i*tau/10) * r * s + .13 * h, h + u(-.06, .06), sin(i*tau/10) * r * s)
                     for i, s in enumerate(radii)])
    ring_mesh(rows, '737566')
    for j in range(14):
        a = j * 2.4
        ball((sin(a) * .31, .817, cos(a) * .31), (.27, u(.085, .17), .26),
             rng.choice(['627740', '798749', '637644']), 6)
    flush('LichenRock')

    begin()
    for j in range(4):
        a = 2.4 * j
        ball((.2 * sin(a), .004 * j, .2 * cos(a)), (.154, .011, .136),
             '748e49' if j % 2 else '557f61', 10)
    for j in range(12):
        a = 2.4 * j
        blade((0, .02, 0), (.11 * sin(a), .086 + j * .007, .11 * cos(a)),
              .035, 'f9eada' if j % 2 else 'e4c1c8', .015)
    ball((0, .118, 0), (.052, .035, .052), 'e8be76', 8)
    flush('PondLily')


def block(x, y, z, w, h, d, color, rough=0):
    rows = []
    corners = [(-.45, -.5), (.45, -.5), (.5, -.44), (.5, .44),
               (.45, .5), (-.45, .5), (-.5, .44), (-.5, -.44)]
    for k, s in ((-.5, .95), (-.45, 1), (.45, 1), (.5, .95)):
        rows.append([(x + w * (a * s + u(-rough, rough)), y + h * (k + u(-rough, rough)),
                      z + d * (b * s + u(-rough, rough))) for a, b in corners])
    ring_mesh(rows, color)


def stonework():
    begin()
    block(0, 0, 0, 1, 1, 1, '827d6a', .048)
    for j in range(7):
        ball((u(-.42, .4), .473, u(-.38, .38)), (u(.05, .25), .067, .14), '768050', 6)
    flush('MossStone')
    begin()
    for k in range(10):
        x = u(-.12, .12)
        pts = [Vector((x + .092 * sin(j * .92 + k), -j * .122, .051 * cos(j + k))) for j in range(rng.randint(4, 15))]
        cord(pts, [.016 - .012 * i / len(pts) for i in range(len(pts))], '655436', 4)
        for j, start in enumerate(pts):
            tip = start + Vector((.095 * (-1)**j, -.166, u(-.13, .13)))
            blade(start, tip, .074, rng.choice(['496b44', '7d9054', '5b7639']), .025)
    flush('TrailingIvy')


def gate():
    begin()
    for j in range(9):
        x = (j - 4) * .223
        block(x, 1.32, 0, .221, 2.64, .147, ['69432b', '765237', '62442e'][j % 3], .005)
        for s in (-1, 1):
            for k in range(5):
                z = s * .074
                x0 = x + u(-.09, .09)
                y = u(.13, 2.5)
                cord([(x0, y - .21, z), (x0 + .007, y, z), (x0, y + .129, z)],
                     [.001, .004, .001], '4c301e', 3)
    for s in (-1, 1):
        for y in (.24, 1.95, 2.43):
            block(0, y, s * .101, 2, .13, .08, '3a3226')
            for k in range(8):
                ball((-.88 + k * .25, y, s * .145), (.023, .024, .016), 'ac894f', 8)
        block(.594, 1.26, .103 * s, .165, .292, .052, '54432d')
        ball((.594, 1.32, s * .152), (.054, .054, .057), 'b88f4b', 10)
        ring = [(.594 + .096 * sin(j * tau / 20), 1.224 + .12 * cos(j * tau / 20), s * .185) for j in range(21)]
        cord(ring, [.015] * 21, 'cfa568')
    flush('OldOakDoor')


def bowl():
    begin()
    # Foot, column, projecting rim, inner lip and sloping well.
    profile = [(0, .52), (.11, .52), (.17, .42), (.3, .35), (.41, .26), (.73, .22),
               (.77, .33), (.81, .32), (.85, .46), (.97, .64), (1.14, .792),
               (1.25, .82), (1.28, .788), (1.28, .701), (1.16, .67), (.919, .33), (.89, .018)]
    ring_mesh([[(r * cos(j * tau / 48), y, r * sin(j * tau / 48)) for j in range(48)]
               for y, r in profile], '98a398')
    for y, r in ((.19, .41), (.77, .33), (1.137, .79), (1.248, .818)):
        cord([(r * cos(tau * i / 48), y, r * sin(tau * i / 48)) for i in range(49)], [.017] * 49, 'd5c38c', 6)
    for i in range(28):
        a = i * tau / 28
        p = Vector((.81 * cos(a), 1.197, .81 * sin(a)))
        ball(p, (.019, .038, .019), 'e8e2b6', 6)
    flush('SilverBasin')


def bench():
    begin()
    for s in (-1, 1):
        block(s * .94, .235, 0, .19, .47, .58, '575949')
        block(s * .94, .685, -.24, .1, .81, .13, '5a4026')
    for j in range(4):
        block(0, .473, -.27 + j * .177, 2.45, .081, .166, '956d41')
    for j in range(2):
        block(0, .784 + j * .178, -.22, 2.44, .157, .093, '815b37')
    flush('QuietBench')


bamboo()
stonework()
gate()
bowl()
bench()
woodland()
for i, ob in enumerate(bpy.context.scene.objects):
    ob.location.x = i * 3.5
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'assets/blender/whisper_garden.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(root / 'public/models/whisper_garden.glb'), export_format='GLB',
                          export_yup=True, export_attributes=True, export_vertex_color='ACTIVE', export_materials='EXPORT')
