"""Build the visitors and desert mouse from the supplied character studies.
Blender --background --factory-startup --python scripts/build_story_characters.py

Draw in game coordinates (Y up, facing +Z). Each independently posed piece
has a local joint and inherits the pose of its parent in both Blender and glTF.
"""
import sys
from pathlib import Path
from random import Random
from math import sin, cos, pi, exp, sqrt

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_conservatory as mesh
from build_conservatory import begin, ball, cord, flush, ring_mesh, root, tau, bpy, Vector

rng = Random(784)
up = Vector((0, 1, 0))
sides = (-1, 1)
origin = (0, 0, 0)
pivots = {}
mesh.mat.name = 'Painted porcelain, silk and mineral'
mesh.bs.inputs['Roughness'].default_value = .68


def actor(name, x):
    ob = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(ob)
    ob.location = (x, 0, 0)
    ob.empty_display_size = .18
    pivots[name] = Vector(origin)
    begin()


def part(name, parent, joint=origin):
    # Reshape in world coordinates, including the joints (Blender's vertical axis is Z).
    if name.startswith('Jack'):
        def height(y):
            if name == 'JackSkull':
                return 4.448 + (y - 2.49) / 1.5
            return 1.96 * y if y <= 1.55 else 3.038 + (y - 1.55) * 1.5
        scale = 1 / 1.5 if name == 'JackSkull' else 1
        mesh.verts = [(x * scale, (z + .03) * scale - .03, height(y)) for x, z, y in mesh.verts]
        joint = (joint[0], height(joint[1]), joint[2])
    if name in ('EmilyBodice', 'EmilyBouquet', 'EmilyBoneArm', 'EmilyGown'):
        def slender(y):
            return .8 - .077 * exp(-((y - 1.42) / .22)**2) + .072 * max(0, 1 - y)
        mesh.verts = [(x * slender(y), z * .87, y) for x, z, y in mesh.verts]
        joint = (joint[0] * slender(joint[1]), joint[1], joint[2] * .87)
    flush(name)
    ob = bpy.data.objects[name]
    pivots[name] = p = Vector(joint)
    ob.data.transform(mesh.Matrix.Translation((-p.x, p.z, -p.y)))
    ob.parent = bpy.data.objects[parent]
    offset = p - pivots[parent]
    ob.location = (offset.x, -offset.z, offset.y)
    begin()
    return ob


def profile(rows, color, n=28, folds=0, depth=0):
    # Each row is the height, lateral and sagittal radii, then the Z offset.
    rings = []
    for y, rx, rz, z in rows:
        row = []
        for i in range(n):
            a = tau * i / n
            f = 1 + depth * cos(folds * a + .8 * y)
            row.append((rx * f * cos(a), y, z + rz * f * sin(a)))
        rings.append(row)
    ring_mesh(rings, color)


def line(points, r, color, n=5):
    cord(points, [r] * len(points), color, n)


def sheet(rows, color, wrap=False):
    """Open the ends of a loft and, for a sheet, its last longitudinal seam."""
    start = len(mesh.polys)
    ring_mesh(rows, color)
    del mesh.polys[-2:]
    if not wrap:
        n = len(rows[0])
        del mesh.polys[start + n - 1::n]


def soften(points, closed=False):
    # Corner cutting, preserving the ends of a lock of hair.
    pts = [Vector(p) for p in points]
    for _ in range(2):
        targets = pts[1:] + (pts[:1] if closed else [])
        curve = [a.lerp(b, t) for a, b in zip(pts, targets) for t in (.25, .75)]
        pts = curve if closed else [pts[0], *curve, pts[-1]]
    return pts


def facet(points, radii, color, n=10):
    # Broken, pentagonal cross sections with strata following the bend.
    rings = []
    variation = [rng.uniform(.89, 1.09) for _ in range(n)]
    for j, p in enumerate(points):
        v = (points[min(j + 1, len(points) - 1)] - points[max(0, j - 1)]).normalized()
        a = v.orthogonal().normalized() if not j else (a - v * a.dot(v)).normalized()
        b = a.cross(v)
        ring = []
        for i in range(n):
            angle = tau * i / n
            f = variation[i] * rng.uniform(.92, 1.08)
            ring.append(p + radii[j] * (f * (cos(angle) * a + sin(angle) * b) + rng.uniform(-.11, .11) * v))
        rings.append(ring)
    start = len(mesh.colors)
    ring_mesh(rings, color)
    for k in range(start, len(mesh.colors)):
        tint = rng.uniform(.34, 1.24)
        red, green, blue, _ = mesh.colors[k]
        mesh.colors[k] = (red * .78 * tint, green * tint, (blue + green * .24) * tint, 1)



def rock_segment(a, b, radius, color):
    axis = b - a
    facet([a + axis * f for f in (0, .13, .39, .65, .9, 1)],
          [radius * f for f in (.68, .96, 1, .89, .72, .42)], color)
def stone_hand(wrist, direction):
    mid = wrist + direction * .075
    ball(mid, (.115, .112, .116), 'bf874f', 9)
    a = Vector((1, 0, 0))
    b = direction.cross(a).normalized()
    for k in range(3):
        delta = a * cos(k * tau / 3) + b * sin(k * tau / 3)
        knuckle = mid + direction * .11 + delta * .105
        nail = knuckle + direction * .092 - delta * .04
        facet([mid + delta * .052, knuckle, nail], [.06, .053, .031], 'd59b59', 7)
        facet([nail, nail + direction * .026 - delta * .045], [.032, .006], '5f392d', 6)


def rocky():
    actor('Rocky', -2.6)
    center = Vector((0, 1.15, 0))
    facet([up * h for h in (.79, .85, .98, 1.18, 1.32, 1.41, 1.49, 1.52)],
          [.205, .334, .382, .434, .458, .388, .235, .056], 'b9804c', 15)
    # Plated radial carapace. No face, eyes or bilateral head.
    for i in range(5):
        a = tau * (i + .5) / 5
        d = Vector((sin(a), 0, cos(a)))
        facet([center + up * y + d * z for y, z in
               [(-.34, .185), (-.24, .285), (.04, .307), (.18, .28), (.3, .183), (.36, .08)]],
              [.07, .123, .171, .187, .135, .08], ['e0aa70', 'ce925b', 'daa064'][i % 3], 8)
    for i in range(3):
        y = .79 + i * .054
        facet([up * y, up * (y + .026)], [.232 + i * .053, .252 + i * .053], '65402c', 12)
    part('Carapace', 'Rocky', center)
    for i in range(5):
        a = tau * i / 5
        d = Vector((sin(a), 0, cos(a)))
        side = Vector((cos(a), 0, -sin(a)))
        shoulder = center + d * .32 + up * .145
        elbow = (d * .68 + up * 1.05 - side * .245 if not i
                 else d * .87 + up * (.84 + .058 * sin(i * 2)) + side * .048)
        ball(shoulder, (.149, .122, .136), '4d3327', 8)
        rock_segment(shoulder, elbow, .156, 'c59056')
        ball(elbow, (.134, .122, .13), '513528', 8)
        # Verdigris mineral deposits on the shoulders and hinge.
        for j in range(3):
            p = shoulder.lerp(elbow, .19 + j * .098) + up * .111
            ball(p, (.082, .033, .072), ['70a581', 'a1bd87', '778d63'][j], 7)
        if not i:
            part('RockyArm', 'Carapace', shoulder)
            wrist = Vector((-.324, 1.12, .933))
            rock_segment(elbow, wrist, .112, 'b37542')
            stone_hand(wrist, Vector((.016, .71, .63)).normalized())
            part('RockyClaw', 'RockyArm', elbow)
        else:
            heel = d * (1.048 if i % 2 else .99) + up * .147
            ankle = elbow.lerp(heel, .23) + d * .067
            rock_segment(elbow, ankle, .126, '975930')
            facet([ankle, ankle.lerp(heel, .19), ankle.lerp(heel, .38), ankle.lerp(heel, .83), heel],
                  [.147, .16, .127, .09, .066], 'b57842', 9)
            for k in range(3):
                toe = d * .078 * cos(k * tau / 3) + side * .078 * sin(k * tau / 3)
                facet([heel + up * .028, heel + toe - up * .072, heel + toe * 1.14 - up * .141],
                      [.052, .045, .019], '68432e', 6)
            part('RockyLeg' + str(i), 'Rocky', shoulder)


bone = 'fff4dd'
black = '151222'
stripe = 'd7d3e6'


def striped(points, radii, n=6):
    cord(points, radii, black, 14)
    v = (points[-1] - points[0]).normalized()
    a = v.orthogonal().normalized()
    b = a.cross(v)
    for i in range(n):
        d = a * cos(i * tau / n) + b * sin(i * tau / n)
        line([p + d * r for p, r in zip(points, radii)], .0038, stripe, 4)


def hand(wrist, direction, outward, skin=bone, size=1):
    v = direction.normalized() * size
    a = v.cross(Vector((0, 0, 1))).normalized() * outward * size
    knuckles = wrist + v * .095
    cord([wrist, wrist + v * .042, knuckles], [.028 * size, .05 * size, .041 * size], skin)
    for j, length in enumerate([.116, .184, .21, .18, .134]):
        spread = (j - 2.45) * .024
        start = knuckles + a * spread
        if not j:
            start -= .05 * v
        end = start + length * v + a * (spread * 1.38 - (.024 if not j else 0))
        mid = start.lerp(end, .54) + Vector((0, 0, .034 * size))
        for p, q in ((start, mid), (mid, end)):
            ball(p, (.017 * size,) * 3, skin, 6)
            cord([p, p.lerp(q, .6), q], [.014 * size, .01 * size, .012 * size], skin, 6)


def skull():
    y = 2.792
    def surface(x, dy, depth=.006):
        return (x, y + dy, .03 + .3 * sqrt(max(.001, 1 - (x / .327)**2 - (dy / .34)**2)) + depth)
    ball((0, y, .03), (.327, .34, .3), 'fff8ef', 44)
    for s in sides:
        # Deep almond sockets hug the curvature, from the raised brow to the cheek.
        contour = [(.033, .018), (.096, .056), (.169, .116), (.209, .146), (.243, .121),
                   (.26, .047), (.247, -.021), (.22, -.059), (.173, -.076), (.113, -.072), (.063, -.042)]
        contour = soften(contour, closed=True)
        rings = []
        for scale in (0, .33, .65, 1):
            rings.append([surface(s * (.153 + scale * (x - .153)), .017 + (dy - .017) * scale, .013 - scale * .007)
                          for x, dy in contour])
        if s > 0:
            rings = [list(reversed(r)) for r in rings]
        # Open patch, no cap cutting through the sphere.
        sheet(rings, '0d0b19', wrap=True)
        cord([surface(s * x, dy, .008) for x, dy in [(.009, -.044), (.018, -.065), (.036, -.091)]],
             [.002, .015, .007], black)
    def smile(x):
        return -.183 + .142 * (x / .302)**2
    cord([surface(i * .01, smile(i * .01)) for i in range(-30, 31)],
         [.009 - .004 * (i / 30)**2 for i in range(-30, 31)], '241624')
    for i in range(-11, 12):
        x = i * .025
        dy = smile(x)
        d = .021 + sin(i * 2.5) * .004
        cord([surface(x - j * .005, dy + j * d) for j in (-1, 0, 1)], [.002, .006, .002], '241624')
    part('JackSkull', 'JackCoat', (0, 2.49, .03))


def jack():
    actor('Jack', 0)
    for s in sides:
        p = Vector((s * .079, 1.556, 0))
        knee = Vector((s * .11, .824, .031))
        foot = Vector((s * .152, .107, 0))
        striped([p, p.lerp(knee, .44), knee], [.077, .065, .056], 8)
        striped([knee, knee.lerp(foot, .53), foot], [.056, .047, .04], 8)
        ball(foot, (.067, .086, .071), black)
        cord([foot, (s * .171, .066, .083), (s * .204, .055, .197), (s * .235, .082, .273)],
             [.072, .067, .05, .015], '211c2b', 10)
    part('JackLegs', 'Jack')
    rows = [(1.46, .138, .09, -.014), (1.575, .157, .125, 0), (1.75, .122, .103, -.013),
            (1.86, .12, .102, -.014), (2.136, .214, .142, 0), (2.283, .278, .132, 0),
            (2.34, .139, .087, 0)]
    profile(rows, black, 32)
    for i in range(22):
        a = tau * i / 22
        line([(x * cos(a), y, z + r * sin(a)) for y, x, r, z in rows], .004, stripe)
    for s in sides:
        for j in range(3):
            cord([(s * (.048 + .031 * j), 1.665, -.068), (s * (.089 + .035 * j), 1.446, -.128),
                  (s * (.116 + .047 * j), 1.266, -.198), (s * (.16 + .063 * j), .92 + j * .1, -.35 - j * .085)],
                 [.049, .054, .044, .002], '1f192d')
        cord([(s * .207, 2.28, .079), (s * .134, 2.165, .124), (s * .009, 1.973, .138)],
             [.031, .037, .007], '352e43')
    profile([(1.98, .008, .006, .135), (2.181, .12, .033, .132), (2.292, .145, .039, .099),
             (2.325, .075, .04, .063)], 'fffaf7', 18)
    for j in range(3):
        ball((0, 1.92 - .106 * j, .115), (.017, .017, .014), stripe, 7)
    cord([(0, 2.28, 0), (0, 2.555, .03)], [.057, .051], bone, 12)
    # Scalloped bat cravat, swept spines and two bead eyes.
    for s in sides:
        for j in range(4):
            pts = [(0, 2.31, .174), (s * .14, 2.353 - j * .043, .18),
                   (s * .302, 2.40 - j * .063, .126), (s * (.462 - .03 * j), 2.409 - j * .08, .066)]
            cord(pts, [.039, .041, .021, .002], black)
            line([(x, y, z + dz) for (x, y, z), dz in zip(pts, [.034, .04, .021, 0])], .0036, stripe, 4)
        cord([(s * .042, 2.324, .207), (s * .088, 2.406, .196)], [.024, .002], black)
        ball((s * .027, 2.322, .257), (.012, .009, .008), bone, 7)
    ball((0, 2.31, .208), (.072, .057, .053), black, 12)
    part('JackCoat', 'Jack', (0, 1.55, 0))
    skull()
    for s in sides:
        shoulder = Vector((s * .231, 2.261, .004))
        elbow = Vector((-.584, 1.948, .137) if s < 0 else (.461, 1.785, -.014))
        wrist = Vector((-.572, 2.454, .286) if s < 0 else (.555, 1.283, .146))
        striped([shoulder, shoulder.lerp(elbow, .6), elbow], [.067, .049, .044])
        ball(elbow, (.045,) * 3, black)
        striped([elbow, elbow.lerp(wrist, .55), wrist], [.044, .042, .052])
        ball(wrist, (.053,) * 3, bone)
        if s < 0:
            part('JackSleeve', 'JackCoat', shoulder)
            hand(wrist, Vector((-.196, .97, .062)), 1)
            part('JackHand', 'JackSleeve', wrist)
        else:
            hand(wrist, Vector((.216, -.97, .164)), -1)
            part('JackArm', 'JackCoat', shoulder)


skin = '88c6e4'
lip = '9c3f68'
navy = '162040'
silk = 'daeafa'


def flower(p, radius, color, petals=6):
    for i in range(petals):
        a = i * tau / petals
        q = p + Vector((cos(a), sin(a), -.12)) * radius * .617
        ball(q, (radius * .43, radius * .43, radius * .41), color, 6)
    ball(p, (radius * .49,) * 3, 'ffe2ac', 7)


def emily_face():
    profile([(2.057, .036, .046, .154), (2.1, .109, .099, .118), (2.176, .193, .156, .079),
             (2.26, .26, .203, .043), (2.373, .286, .242, .019), (2.51, .284, .25, .008),
             (2.595, .256, .224, .009), (2.661, .198, .161, .014), (2.704, .095, .096, .009),
             (2.717, .014, .019, 0)], '9bcee7', 40)
    for s in sides:
        ball((s * .131, 2.391, .215), (.118, .128, .085), '354270', 22)
        # Fine eyeliner, arched brows and individual lashes.
        cord([(s * .033, 2.574, .25), (s * .076, 2.544, .247), (s * .163, 2.528, .221),
              (s * .218, 2.49, .182)], [.005, .014, .011, .002], navy)
        for j in range(10):
            a = -1.14 + j * .331
            p = Vector((s * (.131 + .094 * cos(a)), 2.377 + .085 * sin(a), .267))
            d = Vector((s * (.019 + .032 * cos(a)), .047 * sin(a), .021))
            cord([p, p + d * .58, p + d + up * .008], [.0075, .005, .001], navy, 5)
        pts = [(s * (.131 + .095 * cos(i * pi / 15)), 2.372 + .092 * sin(i * pi / 15), .261) for i in range(16)]
        line(pts, .014, '142039')
        ball((s * .248, 2.232, -.014), (.026, .036, .024), 'e1ecf3', 8)
        line([(s * .255, 2.314, -.014), (s * .248, 2.232, -.014)], .005, 'b3d3db')
    cord([(0, 2.419, .243), (0, 2.281, .276), (0, 2.254, .323)],
         [.018, .024, .017], 'b3dfed', 9)
    for s in sides:
        ball((s * .018, 2.25, .29), (.012, .009, .021), '365679', 7)
    # Hollow cheek, asymmetric Cupid's bow and the lower lip.
    cord([(-.26, 2.291, .112), (-.21, 2.23, .176), (-.15, 2.211, .209)],
         [.004, .016, .002], '3c648c')
    cord([(-.092, 2.173, .226), (-.052, 2.183, .239), (-.023, 2.186, .248),
          (0, 2.181, .252), (.027, 2.187, .25), (.061, 2.18, .24), (.099, 2.174, .219)],
         [.002, .013, .016, .013, .016, .009, .002], lip)
    cord([(-.084, 2.169, .226), (-.036, 2.156, .235), (0, 2.15, .241),
          (.038, 2.157, .237), (.091, 2.17, .228)], [.002, .019, .022, .017, .002], 'cf6789')
    line([(-.068, 2.17, .237), (0, 2.169, .26), (.065, 2.171, .238)], .005, '482442')
    part('EmilyFace', 'Emily', (0, 2.11, .012))
    for s in sides:
        ball((s * .129, 2.374, .246), (.093, .089, .083), 'fffbfc', 22)
    part('EmilyEyes', 'EmilyFace', (0, 2.374, .246))
    for s in sides:
        x = s * .121
        ball((x, 2.366, .328), (.023, .024, .011), '1b2442', 12)
        ball((x - .006, 2.375, .338), (.0055,) * 3, 'ffffff', 6)
    part('EmilyPupils', 'EmilyEyes', (0, 2.374, .334))


def waves():
    ball((0, 2.468, -.109), (.324, .307, .269), '182443', 28)
    for i in range(25):
        a = pi * (i / 24 - .5)
        n = 26
        h = .92 + .37 * abs(cos(a)) + .13 * sin(17 * a)
        pts = []
        for j in range(n):
            f = j / (n - 1)
            wave = .041 * sin(17 * f + 4 * a) * f
            x = sin(a) * (.29 + .066 * sin(pi * f) + wave)
            z = -.299 * cos(a) - .088 * f + .042 * sin(13 * f + a * 3)
            pts.append((x, 2.6 - f * h, z))
        cord(pts, [.055 * (1 - (j / n)**3) for j in range(n)], ['102443', '283d65', '203959', '1d3054'][i % 4])
    for s in sides:
        for j in range(4):
            pts = [(-.061, 2.717 + .013 * j, .093), (s * .11, 2.64 + j * .021, .188),
                   (s * .226, 2.596 + j * .012, .155), (s * (.284 + .017 * j), 2.474, .083),
                   (s * (.289 + .023 * j), 2.285, .101), (s * (.281 + .026 * j), 2.17, .04),
                   (s * (.34 + j * .019), 2.04, .072), (s * (.303 + j * .027), 1.954, .092),
                   (s * .26, 1.921 - .024 * j, .083)]
            lock = soften([(*p, r) for p, r in zip(pts, [.044, .056, .047, .033, .026, .021, .016, .012, .002])])
            cord([p.xyz for p in lock], [p.w for p in lock], ['2b5581', '183658', '304a69', '112a46'][j])
        for j in range(3):
            tendril = [(s * (.289 + j * .026 + .046 * sin(k * .33 + j)),
                        2.343 - k * .022, .126 + .043 * cos(k * .33 + j)) for k in range(27)]
            cord(tendril, [.013 * (1 - k / 27) for k in range(27)], '335881', 5)
    arc = [Vector((.322 * sin(i * .144), 2.605 + .132 * cos(i * .144), .195 * cos(i * .144))) for i in range(-12, 13)]
    line(arc, .017, '6d777c')
    for i, p in enumerate(arc):
        if i in (4, 7, 8, 14, 17, 21):
            continue
        stem = p + Vector((.024 * cos(3 * i), .064 * sin(5 * i) + .012, .044))
        line([p, stem], .008, '796449')
        if i % 3:
            flower(stem, .031 + .025 * sin(i)**2, ['996963', 'c2ac89', '926876'][i % 3], 3 + i % 3)
        else:
            cord([stem, stem + (.064 if i % 2 else -.083) * up], [.018, .001], '817147')
    for i in (2, 19, 22):
        p = arc[i]
        cord([p, p - .085 * up, p + Vector((.025, -.147, .027))], [.007, .005, .001], '847156')
    part('EmilyLocks', 'EmilyFace', (0, 2.468, 0))
    # A single open gauze surface, pleated and torn at the hem.
    rows = []
    for j in range(21):
        f = j / 20
        row = []
        for k in range(49):
            a = (k / 48 - .5) * pi
            scallop = .056 * sin(13 * a + 3 * f) * f
            x = (.34 + .393 * f + scallop) * sin(a)
            z = .04 - (.36 + .46 * f + scallop) * cos(a) - .27 * f
            y = 2.659 - 1.98 * f - .19 * cos(a) * sin(2.8 * f) - .147 * cos(a)
            row.append((x, y + f**5 * (.175 * cos(8 * a) + .075 * sin(20 * a)), z))
        rows.append(row)
    sheet(rows, 'bcb5aa')
    for i in reversed(range(48)):
        if i in (2, 7, 14, 23, 24, 33, 46):
            del mesh.polys[19 * 48 + i]
    veil = part('EmilyVeil', 'EmilyFace', (0, 2.524, -.197))
    gauze = mesh.mat.copy()
    gauze.name = 'Moonlit tulle'
    gauze.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .36
    gauze.surface_render_method = 'BLENDED'
    veil.data.materials[0] = gauze
    for k in (0, 48):
        line([row[k] for row in rows], .009, silk)
    for k in (3, 11, 20, 35):
        line(rows[-1][k:k + 4], .006, 'a89982')
    for j in range(1, 20, 2):
        for k in (0, 48):
            ball(rows[j][k], (.014,) * 3, 'fff3d9', 6)
    part('VeilLace', 'EmilyVeil', (0, 2.524, -.197))


def gown():
    # The underdress is in shadow. Two pleated panels split over it at the front.
    profile([(.06, .453, .373, -.13), (.4, .32, .262, -.093), (.76, .248, .205, -.056),
             (1.2, .183, .148, -.013), (1.4, .118, .103, 0)], '686879', 54, 9, .067)
    for s in sides:
        rows = []
        for j in range(13):
            f = j / 12
            row = []
            for i in range(43):
                a = .021 + f * .34 + i / 42 * (pi - f * .34 - .021)
                wave = .065 * sin(12 * a + 2 * f) + .035 * cos(7 * a - 1.4 * f)
                r = (.144 + .35 * f**.63 + .144 * f**4) * (1 + wave * min(1, f * 3.5))
                y = 1.37 * (1 - f) + f**5 * (.109 + .041 * sin(9 * a) + .036 * sin(23 * a))
                y += f**6 * (.033 + .113 * abs(sin(i * 3.77 + s)) + .207 * (i % 8 == 1))
                row.append((s * r * sin(a), y, .854 * r * cos(a) - .126 * f))
            rows.append(row if s < 0 else row[::-1])
        start, first = len(mesh.polys), len(mesh.colors)
        sheet(rows, 'd6cdbb')
        # Frayed, sun-stained gores with actual openings over the darker petticoat.
        for i, row in enumerate(rows):
            for k, p in enumerate(row):
                j = first + i * len(row) + k
                stain = (.12 + .32 * (i / 12)**2 + .10 * sin(2 * i + k) + .08 * cos(3 * k + i))
                mesh.colors[j] = (*(c * (1 - stain) for c in mesh.colors[j][:3]), 1)
        tears = [(3, 7, 12), (9, 9, 12), (14, 5, 8), (21, 7, 11), (29, 9, 12), (36, 6, 10), (40, 8, 12)]
        holes = set()
        for k, a, b in tears:
            for i in range(a + (k * s % 2), b):
                holes.add(start + i * 42 + k)
                if i > a + 1 and i % 3:
                    holes.add(start + i * 42 + k - 1)
                p = Vector(rows[i][k])
                cord([p, p + Vector((.013, -.038, .009)), p - .084 * up], [.006, .003, .001], 'b99c7b', 4)
        for j in sorted(holes, reverse=True):
            del mesh.polys[j]
        for k in range(1, 40, 6):
            line(rows[-1][k:k + 3], .006, 'ae9a7d')
            p = Vector(rows[-1][k])
            cord([p, p - up * .093], [.009, .001], 'ac9986', 4)
    part('EmilyGown', 'Emily', (0, 1.37, 0))


def emily():
    actor('Emily', 2.3)
    gown()
    profile([(1.5, .116, .116, 0), (1.717, .249, .161, .02), (1.798, .315, .114, 0),
             (1.85, .181, .103, .004), (1.927, .082, .077, 0), (2.182, .07, .068, .036)], skin)
    bodice = []
    for y, rx, rz, z in [(1.159, .291, .258, -.013), (1.281, .232, .191, 0),
                         (1.412, .143, .124, 0), (1.526, .176, .148, .008),
                         (1.608, .247, .193, .023), (1.667, .258, .198, .025),
                         (1.706, .263, .184, .021)]:
        row = []
        for i in range(64):
            a = i * tau / 64
            scallop = .044 * abs(sin(2 * a)) if y > 1.7 else 0
            row.append((rx * cos(a), y + scallop, z + rz * sin(a)))
        bodice.append(row)
    ring_mesh(bodice, 'c7bfaf')
    for k in range(1, 32):
        if k in (5, 7, 12, 13, 19, 24, 25, 26):
            continue
        ball(bodice[-1][k], (.017, .021, .016), 'c8b18d', 8)
    for k in (5, 10, 22, 27):
        line([row[k] for row in bodice], .006, '9b7f70')
    for k in (13, 16, 19):
        flower(Vector(bodice[-1][k]) + Vector((0, 0, .019)), .035, 'bb9982', 4)
    for s in sides:
        shoulder = Vector((s * .296, 1.778, .003))
        ball(shoulder, (.077, .064, .069), bone if s < 0 else skin, 12)
    for i, p in enumerate(bodice[0][::2]):
        if i % 5 not in (0, 1):
            ball(Vector(p) + .018 * sin(5 * i) * up, (.018,) * 3, 'b8a98f', 7)
    part('EmilyBodice', 'Emily')
    emily_face()
    waves()
    # Exposed right humerus, radius and ulna, left sleeve and faded posy.
    elbow = Vector((-.444, 1.264, .088))
    wrist = Vector((-.591, .845, .261))
    cord([(-.296, 1.778, .003), (-.354, 1.544, .051), elbow], [.035, .023, .032], bone)
    ball(elbow, (.051, .043, .048), bone)
    for s in sides:
        mid = elbow.lerp(wrist, .537) + Vector((s * .037, 0, .018))
        cord([elbow, mid, wrist], [.021, .016, .019], bone)
    hand(wrist, Vector((-.24, -1, .276)), -1, size=.88)
    part('EmilyBoneArm', 'Emily', (-.296, 1.778, .003))
    wrist = Vector((.386, 1.076, .414))
    cord([(.296, 1.778, .003), (.365, 1.58, .011), (.464, 1.277, .028), (.439, 1.203, .18), wrist],
         [.065, .055, .043, .052, .028], skin, 12)
    cord([(.449, 1.236, .103), (.425, 1.171, .265), wrist], [.061, .053, .038], 'c4def1', 12)
    hand(wrist, Vector((-.45, -.627, .641)), -1, 'd2e7ef', .75)
    for i in range(7):
        a = tau * i / 7
        p = Vector((.342 + .083 * cos(a), 1.179 + .096 * sin(a), .6 + .042 * cos(a)))
        line([(.367, .926, .415), (.362, 1.018, .484), p], .007, '4e7872')
        flower(p, .064, ['9483b3', 'd5c9ed', '6e84b8'][i % 3])
    part('EmilyBouquet', 'Emily', (.296, 1.778, .003))


def jerboa():
    actor('MuadDib', 4)
    fur, cream = 'be7d42', 'ffe3b6'
    ball((0, .237, -.034), (.146, .173, .179), fur, 18)
    ball((0, .222, .039), (.11, .148, .139), cream, 16)
    for s in sides:
        ball((s * .098, .189, -.091), (.083, .113, .104), 'a36038', 14)
        cord([(s * .113, .29, .033), (s * .128, .247, .132), (s * .068, .25, .19)],
             [.033, .024, .016], cream)
        cord([(s * .118, .183, -.11), (s * .126, .049, -.189), (s * .147, .035, .12)],
             [.032, .023, .019], 'c68c64')
        ball((s * .148, .031, .12), (.045, .029, .083), cream)
    part('Hopper', 'MuadDib')
    ball((0, .397, .118), (.148, .129, .127), 'ce8c4e', 18)
    ball((0, .36, .208), (.104, .069, .083), cream, 12)
    ball((0, .38, .288), (.03, .018, .018), '48312a')
    for s in sides:
        ball((s * .086, .42, .211), (.047, .053, .038), '241a1b', 14)
        ball((s * .074, .44, .244), (.012,) * 3, 'fff7d9', 6)
        for i in range(3):
            line([(s * .04, .36, .27), (s * .11, .37 - .015 * i, .284),
                  (s * (.208 - i * .02), .391 - i * .031, .261)], .0018, 'fbe4c5', 3)
    part('Snout', 'Hopper', (0, .332, .068))
    for s in sides:
        pts = [Vector((s * x, y, z)) for x, y, z in
               [(.085, .457, .081), (.123, .537, .052), (.195, .643, .016), (.209, .724, -.016)]]
        for inset, col in ((0, '9d5d34'), (.022, 'eea18b')):
            cord([p + Vector((0, 0, inset)) for p in pts], [.035, .074 - inset, .086 - inset, .012], col, 12)
        part('EarWest' if s < 0 else 'EarEast', 'Snout', pts[0])
    cord([(0, .17, -.16), (.04, .125, -.34), (.119, .17, -.56), (.154, .288, -.72)],
         [.024, .017, .013, .014], 'cb8657')
    cord([(.155, .288, -.713), (.167, .339, -.77), (.17, .379, -.82)], [.015, .035, .003], '422821')
    part('Tassel', 'Hopper', (0, .17, -.16))


jerboa()
rocky()
jack()
emily()
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'assets/blender/story_characters.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(root / 'public/models/story_characters.glb'), export_format='GLB',
                          export_yup=True, export_attributes=True, export_vertex_color='ACTIVE', export_materials='EXPORT')
