"""
Orakzai Star Properties — cinematic villa scene (Blender 5.x, Cycles).
Run headless:  python build_scene.py [--frame N] [--still out.png] [--res 1280x720] [--samples 48]
               python build_scene.py --anim out_dir --step 3
Everything is authored procedurally here (geometry + PBR shader networks), so there are no
third-party asset licences to track. Units: metres, Z up. The villa's rear (pool/garden) faces +Y.
"""
import bpy, bmesh, math, random, sys, argparse
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--still'); ap.add_argument('--frame', type=int, default=1)
ap.add_argument('--anim'); ap.add_argument('--step', type=int, default=1)
ap.add_argument('--start', type=int, default=1); ap.add_argument('--end', type=int, default=0)
ap.add_argument('--res', default='1280x720'); ap.add_argument('--samples', type=int, default=48)
ap.add_argument('--grass', type=float, default=0.0); ap.add_argument('--save')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
FRAMES = 300  # 10 s at 30 fps master timeline
scene.frame_start, scene.frame_end = 1, FRAMES

# ------------------------------------------------------------------ helpers
def link(obj, coll=None):
    (coll or scene.collection).objects.link(obj)
    return obj

def mesh_obj(name, bm, mat=None, loc=(0, 0, 0), bevel=0.0, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    if mat: me.materials.append(mat)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'
    return link(ob)

def box(name, size, loc, mat, bevel=0.012):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    return mesh_obj(name, bm, mat, loc, bevel)

def plane(name, sx, sy, loc, mat, subdiv=0):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=max(1, subdiv), y_segments=max(1, subdiv), size=0.5)
    for v in bm.verts: v.co.x *= sx; v.co.y *= sy
    return mesh_obj(name, bm, mat, loc)

def cylinder(name, r, h, loc, mat, seg=32, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    return mesh_obj(name, bm, mat, loc, smooth=True)

# ------------------------------------------------------------------ materials
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    return m, nt, p

def coord(nt, kind='Object'):
    tc = nt.nodes.new('ShaderNodeTexCoord'); return tc.outputs[kind]

def noise(nt, vec, scale, detail=6, rough=0.55, distortion=0.0):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = distortion; nt.links.new(vec, n.inputs['Vector']); return n

def ramp(nt, fac, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1)
    el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = el.new(pos); e.color = (*col, 1)
    nt.links.new(fac, r.inputs['Fac']); return r

def bump(nt, height, strength, p, dist=0.02):
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    nt.links.new(height, b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal']); return b

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def mat_stucco():
    m, nt, p = new_mat('Stucco_White')
    n = noise(nt, coord(nt), 22, 8, 0.6)
    r = ramp(nt, n.outputs['Fac'], [(0.35, hexc('e7e2d8')), (0.65, hexc('f2eee7'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.62
    bump(nt, noise(nt, coord(nt), 160, 4).outputs['Fac'], 0.06, p)
    return m

def mat_travertine():
    m, nt, p = new_mat('Travertine')
    v = coord(nt)
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 7); nt.links.new(v, mp.inputs['Vector'])
    veins = noise(nt, mp.outputs['Vector'], 2.2, 12, 0.6, distortion=0.6)
    r = ramp(nt, veins.outputs['Fac'], [(0.38, hexc('d0bfa2')), (0.52, hexc('ddcfb6')), (0.66, hexc('e7dcc8'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.55
    brick = nt.nodes.new('ShaderNodeTexBrick'); brick.inputs['Scale'].default_value = 1.0
    brick.inputs['Mortar Size'].default_value = 0.006; brick.inputs['Brick Width'].default_value = 1.2; brick.inputs['Row Height'].default_value = 0.6
    brick.offset = 0.0; nt.links.new(v, brick.inputs['Vector'])
    pits = noise(nt, v, 120, 2)
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    nt.links.new(brick.outputs['Fac'], mul.inputs[0]); nt.links.new(pits.outputs['Fac'], mul.inputs[1])
    bump(nt, mul.outputs['Value'], 0.2, p)
    return m

def mat_marble(name='Marble_White', base='f3f1ec', vein='9c968c', rough=0.12):
    m, nt, p = new_mat(name)
    v = coord(nt)
    n = noise(nt, v, 1.4, 12, 0.62, distortion=4.5)
    r = ramp(nt, n.outputs['Fac'], [(0.44, hexc(base)), (0.5, hexc(vein)), (0.56, hexc(base))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = 0.3
    return m

def mat_wood(name='Wood_Teak', dark='6b4226', light='a8754a', planks=False, rough=0.42):
    m, nt, p = new_mat(name)
    v = coord(nt)
    mapping = nt.nodes.new('ShaderNodeMapping'); mapping.inputs['Scale'].default_value = (1, 6, 1); nt.links.new(v, mapping.inputs['Vector'])
    wave = nt.nodes.new('ShaderNodeTexWave'); wave.wave_type = 'RINGS'; wave.inputs['Scale'].default_value = 2.2
    wave.inputs['Distortion'].default_value = 8; wave.inputs['Detail'].default_value = 4; nt.links.new(mapping.outputs['Vector'], wave.inputs['Vector'])
    r = ramp(nt, wave.outputs['Fac'], [(0.2, hexc(dark)), (0.8, hexc(light))])
    out = r.outputs['Color']
    if planks:
        brick = nt.nodes.new('ShaderNodeTexBrick'); brick.inputs['Scale'].default_value = 1
        brick.inputs['Brick Width'].default_value = 2.4; brick.inputs['Row Height'].default_value = 0.15
        brick.inputs['Mortar Size'].default_value = 0.004; brick.inputs['Color1'].default_value = (1, 1, 1, 1); brick.inputs['Color2'].default_value = (0.8, 0.8, 0.8, 1)
        nt.links.new(v, brick.inputs['Vector'])
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        nt.links.new(out, mul.inputs['A']); nt.links.new(brick.outputs['Color'], mul.inputs['B']); out = mul.outputs['Result']
        bump(nt, brick.outputs['Fac'], 0.4, p)
    nt.links.new(out, p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough
    return m

def mat_metal(name, color, rough=0.3):
    m, nt, p = new_mat(name)
    p.inputs['Base Color'].default_value = (*hexc(color), 1); p.inputs['Metallic'].default_value = 1; p.inputs['Roughness'].default_value = rough
    return m

def mat_glass(name='Glass_Low_Iron', tint='e9f2f0', rough=0.0):
    """Architectural glass: thin-wall Principled; shadow rays pass through (less noise inside)."""
    m, nt, p = new_mat(name)
    p.inputs['Base Color'].default_value = (*hexc(tint), 1); p.inputs['Transmission Weight'].default_value = 1
    p.inputs['Roughness'].default_value = rough; p.inputs['IOR'].default_value = 1.52; p.inputs['Thin Wall'].default_value = True
    out = nt.nodes['Material Output']; lp = nt.nodes.new('ShaderNodeLightPath'); tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Shadow Ray'], mix.inputs['Fac']); nt.links.new(p.outputs['BSDF'], mix.inputs[1]); nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m

def mat_water(name, color, scale, strength):
    m, nt, p = new_mat(name)
    p.inputs['Base Color'].default_value = (*hexc(color), 1); p.inputs['Transmission Weight'].default_value = 1
    p.inputs['IOR'].default_value = 1.333; p.inputs['Roughness'].default_value = 0.02
    v = coord(nt, 'Object')
    vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.feature = 'SMOOTH_F1'; vor.inputs['Scale'].default_value = scale; nt.links.new(v, vor.inputs['Vector'])
    n = noise(nt, v, scale * 0.35, 6)
    mix = nt.nodes.new('ShaderNodeMath'); mix.operation = 'ADD'
    nt.links.new(vor.outputs['Distance'], mix.inputs[0]); nt.links.new(n.outputs['Fac'], mix.inputs[1])
    bump(nt, mix.outputs['Value'], strength, p, 0.05)
    return m

def mat_tiles():
    m, nt, p = new_mat('Pool_Mosaic')
    v = coord(nt); brick = nt.nodes.new('ShaderNodeTexBrick'); brick.inputs['Scale'].default_value = 22
    brick.inputs['Brick Width'].default_value = 0.5; brick.inputs['Row Height'].default_value = 0.5; brick.offset = 0
    brick.inputs['Color1'].default_value = (*hexc('2f8f9b'), 1); brick.inputs['Color2'].default_value = (*hexc('4fb3bd'), 1)
    brick.inputs['Mortar'].default_value = (*hexc('d8e6e4'), 1); brick.inputs['Mortar Size'].default_value = 0.04
    nt.links.new(v, brick.inputs['Vector']); nt.links.new(brick.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.18; bump(nt, brick.outputs['Fac'], 0.3, p)
    return m

def mat_pavers():
    m, nt, p = new_mat('Driveway_Pavers')
    v = coord(nt); brick = nt.nodes.new('ShaderNodeTexBrick'); brick.inputs['Scale'].default_value = 1.4
    brick.inputs['Brick Width'].default_value = 0.9; brick.inputs['Row Height'].default_value = 0.45
    brick.inputs['Color1'].default_value = (*hexc('bdb4a5'), 1); brick.inputs['Color2'].default_value = (*hexc('a59c8e'), 1)
    brick.inputs['Mortar'].default_value = (*hexc('6f675c'), 1); brick.inputs['Mortar Size'].default_value = 0.008
    nt.links.new(v, brick.inputs['Vector'])
    n = noise(nt, v, 30, 6)
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'OVERLAY'; mix.inputs['Factor'].default_value = 0.25
    nt.links.new(brick.outputs['Color'], mix.inputs['A']); nt.links.new(n.outputs['Color'], mix.inputs['B'])
    nt.links.new(mix.outputs['Result'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.7
    bump(nt, brick.outputs['Fac'], 0.35, p)
    return m

def mat_simple(name, color, rough=0.6, emission=None, strength=0, sub=0.0):
    m, nt, p = new_mat(name)
    p.inputs['Base Color'].default_value = (*hexc(color), 1); p.inputs['Roughness'].default_value = rough
    if emission:
        p.inputs['Emission Color'].default_value = (*hexc(emission), 1); p.inputs['Emission Strength'].default_value = strength
    if sub: p.inputs['Subsurface Weight'].default_value = sub
    return m

def mat_leaf(name='Palm_Leaf', a='3e5a24', b='6f8a35'):
    m, nt, p = new_mat(name)
    n = noise(nt, coord(nt, 'Object'), 3, 3)
    r = ramp(nt, n.outputs['Fac'], [(0.3, hexc(a)), (0.75, hexc(b))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.45
    tl = nt.nodes.new('ShaderNodeBsdfTranslucent'); nt.links.new(r.outputs['Color'], tl.inputs['Color'])
    mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs['Fac'].default_value = 0.3
    nt.links.new(p.outputs['BSDF'], mix.inputs[1]); nt.links.new(tl.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], nt.nodes['Material Output'].inputs['Surface'])
    m.use_backface_culling = False
    return m

def mat_trunk():
    m, nt, p = new_mat('Palm_Trunk')
    v = coord(nt); wave = nt.nodes.new('ShaderNodeTexWave'); wave.bands_direction = 'Z'; wave.inputs['Scale'].default_value = 6
    wave.inputs['Distortion'].default_value = 2; nt.links.new(v, wave.inputs['Vector'])
    n = noise(nt, v, 25, 6)
    r = ramp(nt, n.outputs['Fac'], [(0.3, hexc('5d4a38')), (0.7, hexc('8f7a62'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.9
    bump(nt, wave.outputs['Fac'], 0.6, p, 0.05)
    return m

def mat_hedge():
    m, nt, p = new_mat('Hedge')
    v = coord(nt); vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 28; nt.links.new(v, vor.inputs['Vector'])
    r = ramp(nt, vor.outputs['Distance'], [(0.1, hexc('1f3315')), (0.6, hexc('4b6a2b'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.8
    p.inputs['Subsurface Weight'].default_value = 0.15
    bump(nt, vor.outputs['Distance'], 1.0, p, 0.08)
    return m

def mat_ground(name, a, b, scale=0.6, rough=0.95):
    m, nt, p = new_mat(name)
    n = noise(nt, coord(nt, 'Object'), scale, 8)
    r = ramp(nt, n.outputs['Fac'], [(0.3, hexc(a)), (0.7, hexc(b))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough
    bump(nt, noise(nt, coord(nt, 'Object'), 40, 4).outputs['Fac'], 0.3, p)
    return m

def mat_lawn():
    m, nt, p = new_mat('Lawn_Mowed')
    v = coord(nt, 'Object')
    stripes = nt.nodes.new('ShaderNodeTexWave'); stripes.bands_direction = 'Y'; stripes.inputs['Scale'].default_value = 0.28
    stripes.wave_profile = 'SAW'; stripes.inputs['Distortion'].default_value = 0.4; nt.links.new(v, stripes.inputs['Vector'])
    sq = nt.nodes.new('ShaderNodeMath'); sq.operation = 'GREATER_THAN'; sq.inputs[1].default_value = 0.5; nt.links.new(stripes.outputs['Fac'], sq.inputs[0])
    n = noise(nt, v, 1.2, 8)
    mix = nt.nodes.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = 0.18
    nt.links.new(sq.outputs['Value'], mix.inputs[0]); nt.links.new(n.outputs['Fac'], mix.inputs[2])
    r = ramp(nt, mix.outputs['Value'], [(0.25, hexc('2f5418')), (0.5, hexc('467a22')), (0.8, hexc('6b9a2e'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.85
    blades = noise(nt, v, 260, 2)
    bump(nt, blades.outputs['Fac'], 0.55, p, 0.01)
    return m

def mat_grass_hair():
    m, nt, p = new_mat('Grass_Blades')
    hi = nt.nodes.new('ShaderNodeHairInfo')
    r = ramp(nt, hi.outputs['Random'], [(0.0, hexc('3f5f22')), (0.5, hexc('5d7f2e')), (1.0, hexc('7d9a3c'))])
    nt.links.new(r.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.5
    return m

M = dict(
    stucco=mat_stucco(), trav=mat_travertine(), marble=mat_marble(), marble_dark=mat_marble('Marble_Nero', '1d1c1b', '8a847a', 0.08),
    wood=mat_wood(), deck=mat_wood('Deck_Teak', '6b4a30', '9c7350', planks=True, rough=0.5), louver=mat_wood('Louver_Oak', '7a5634', 'b48a5e', rough=0.5),
    frame=mat_metal('Aluminium_Bronze', '2b2723', 0.35), gold=mat_metal('Brushed_Gold', 'd4a017', 0.22), steel=mat_metal('Steel', 'b8b8b4', 0.25),
    glass=mat_glass(), water=mat_water('Pool_Water', '7fd6dc', 9, 0.12), sea=mat_water('Sea_Water', '6fa9b5', 0.6, 0.35),
    tiles=mat_tiles(), pavers=mat_pavers(), concrete=mat_ground('Concrete_Fair', '9d9890', 'b6b0a6', 3, 0.8),
    lawn=mat_lawn(), sand=mat_ground('Desert_Sand', 'cdb68d', 'e2cfa6', 0.15), beach=mat_ground('Beach_Sand', 'c9ae84', 'd9c29a', 0.4),
    trunk=mat_trunk(), leaf=mat_leaf(), hedge=mat_hedge(), grass=mat_grass_hair(),
    fabric=mat_simple('Linen_Cushion', 'eae3d6', 0.95, sub=0.05), fabric_dark=mat_simple('Charcoal_Fabric', '3a3734', 0.9),
    interior_wall=mat_simple('Interior_Plaster', 'efe8dc', 0.8), led=mat_simple('LED_Strip', 'ffffff', 0.5, 'ffd9a0', 14),
    lamp=mat_simple('Pendant_Glow', 'ffffff', 0.5, 'ffcf8a', 22), pool_light=mat_simple('Pool_Light', 'ffffff', 0.5, 'a8f4ff', 40),
    planter=mat_simple('Planter_Concrete', '6d6760', 0.85), black=mat_simple('Matte_Black', '141414', 0.6),
    neighbour=mat_simple('Neighbour_Render', 'd8d0c2', 0.8), city=mat_simple('City_Glass', '6d7a86', 0.25),
)

# ------------------------------------------------------------------ site
plane('Ground_Sand', 1600, 900, (0, -300, -0.03), M['beach'])
box('Road', (1600, 12, 0.06), (0, -50, 0.0), mat_ground('Asphalt', '2b2b2d', '3a3a3c', 6, 0.75), 0)
for side in (-1, 1): box(f'Kerb_{side}', (1600, 0.3, 0.16), (0, -50 + side * 6.15, 0.05), M['concrete'], 0.01)
box('Sidewalk', (1600, 3.6, 0.1), (0, -43.2, 0.03), M['pavers'], 0.005)

plane('Sea', 4000, 2000, (0, 1070, -0.4), M['sea'], subdiv=1)
plane('Beach', 1600, 60, (0, 75, -0.02), M['beach'])
box('Plot_Base', (66, 82, 0.4), (0, 4, -0.2), M['lawn'], 0.05)
box('Paving_Around', (44, 30, 0.06), (0, 2, 0.03), M['trav'], 0.01)
lawn = plane('Lawn', 62, 24, (0, 31, 0.07), M['lawn'], subdiv=40)
plane('Lawn_Front_L', 16, 18, (-22, -26, 0.02), M['lawn'], subdiv=12)
plane('Lawn_Front_R', 16, 18, (22, -26, 0.02), M['lawn'], subdiv=12)
box('Driveway', (14, 30, 0.08), (0, -26, 0.04), M['pavers'], 0.01)
# boundary walls with gold-trimmed caps and wall lights
for nm, sz, loc in [('Wall_Front_L', (24, 0.4, 2.2), (-21, -41, 1.1)), ('Wall_Front_R', (24, 0.4, 2.2), (21, -41, 1.1)),
                    ('Wall_Side_L', (0.4, 70, 2.2), (-33, -6, 1.1)), ('Wall_Side_R', (0.4, 70, 2.2), (33, -6, 1.1))]:
    box(nm, sz, loc, M['stucco'], 0.02)
    box(nm + '_Cap', (sz[0] + 0.1, sz[1] + 0.1, 0.06), (loc[0], loc[1], 2.23), M['gold'], 0.005)
box('Gate_Rail_Top', (9, 0.1, 0.08), (0, -41, 1.96), M['frame'], 0.005)
box('Gate_Rail_Bot', (9, 0.1, 0.08), (0, -41, 0.12), M['frame'], 0.005)
for i in range(30): box(f'Gate_Bar_{i}', (0.04, 0.12, 1.9), (-4.4 + i * 0.3, -41, 1.0), M['gold'], 0.0)

# ------------------------------------------------------------------ villa
H1, H2 = 4.2, 3.8
box('Plinth', (36, 22, 0.6), (0, 0, 0.3), M['trav'], 0.02)
# ground floor shell
box('GF_Wall_Front_L', (9, 0.35, H1), (-8.5, -6.8, 0.6 + H1 / 2), M['stucco'])
box('GF_Wall_Side_L', (0.35, 13.6, H1), (-13, 0, 0.6 + H1 / 2), M['stucco'])
box('GF_Stone_Core', (6, 6, H1 + H2 + 1.2), (10.5, -3.5, 0.6 + (H1 + H2 + 1.2) / 2), M['trav'], 0.02)   # travertine-clad stair core
box('GF_Wall_Side_R', (0.35, 7.6, H1), (13, 3, 0.6 + H1 / 2), M['stucco'])
box('GF_Floor', (26, 13.6, 0.12), (0, 0, 0.66), M['marble'], 0.004)
box('GF_Ceiling', (26.6, 14.2, 0.45), (0, 0, 0.6 + H1 + 0.22), M['stucco'], 0.02)

def glazing(prefix, x0, x1, y, z0, h, bays, axis='x'):
    """Floor-to-ceiling sliding glass with slim bronze frames."""
    L = abs(x1 - x0); c = (x0 + x1) / 2
    if axis == 'x':
        box(prefix + '_Glass', (L, 0.03, h), (c, y, z0 + h / 2), M['glass'], 0)
        for i in range(bays + 1):
            box(f'{prefix}_Mullion_{i}', (0.06, 0.12, h), (x0 + (L / bays) * i, y, z0 + h / 2), M['frame'], 0.004)
        box(prefix + '_Head', (L, 0.14, 0.08), (c, y, z0 + h - 0.04), M['frame'], 0.004)
        box(prefix + '_Sill', (L, 0.16, 0.05), (c, y, z0 + 0.025), M['frame'], 0.004)
    else:
        box(prefix + '_Glass', (0.03, L, h), (y, c, z0 + h / 2), M['glass'], 0)
        for i in range(bays + 1):
            box(f'{prefix}_Mullion_{i}', (0.12, 0.06, h), (y, x0 + (L / bays) * i, z0 + h / 2), M['frame'], 0.004)
        box(prefix + '_Head', (0.14, L, 0.08), (y, c, z0 + h - 0.04), M['frame'], 0.004)

glazing('GF_Rear', -12.8, 12.8, 6.75, 0.72, H1 - 0.1, 8)
glazing('GF_Front_R', -4, 7.4, -6.75, 0.72, H1 - 0.1, 4)
glazing('GF_Side_R', -6.7, -0.8, 13.0, 0.72, H1 - 0.1, 2, axis='y')

# entrance: pivot door in travertine portal, canopy with LED cove
box('Entrance_Portal', (4.2, 1.2, H1 + 0.3), (-2.0, -7.4, 0.6 + (H1 + 0.3) / 2), M['trav'], 0.02)
box('Pivot_Door', (1.8, 0.12, 3.6), (-2.0, -8.02, 0.6 + 1.8), M['wood'], 0.006)
box('Door_Handle', (0.04, 0.06, 1.2), (-1.3, -8.12, 0.6 + 1.6), M['gold'], 0.004)
box('Canopy', (9, 4.5, 0.3), (-2.0, -9.6, 0.6 + H1 + 0.15), M['stucco'], 0.02)
box('Canopy_LED', (8.6, 0.05, 0.02), (-2.0, -11.8, 0.6 + H1 - 0.01), M['led'], 0)
box('Canopy_Fascia_Gold', (9.02, 0.02, 0.06), (-2.0, -11.86, 0.6 + H1 + 0.18), M['gold'], 0)
for i, s in enumerate([-1, 1]): box(f'Entrance_Step_{i}', (5, 1.2, 0.18), (-2.0, -9.2 - i * 1.1, 0.5 - i * 0.18), M['trav'], 0.01)

# first floor: cantilevered volume with balconies
z2 = 0.6 + H1 + 0.45
box('FF_Wall_Back', (20, 0.3, H2), (-1, -5.6, z2 + H2 / 2), M['stucco'])
box('FF_Wall_Left', (0.3, 12, H2), (-11, 0.4, z2 + H2 / 2), M['stucco'])
glazing('FF_Rear', -10.8, 8.8, 6.2, z2, H2 - 0.05, 7)
glazing('FF_Side_R', -5.6, 6.2, 9.0, z2, H2 - 0.05, 4, axis='y')
box('FF_Side_Head_Wall', (0.3, 11.8, 0.2), (9.0, 0.3, z2 + H2 - 0.1), M['stucco'], 0.01)
box('FF_Slab_Overhang', (24, 4.2, 0.35), (-1, 8.3, z2 - 0.2), M['stucco'], 0.02)
box('FF_Balcony_Glass', (23.6, 0.03, 1.1), (-1, 10.3, z2 + 0.55), M['glass'], 0)
box('FF_Balcony_Rail', (23.6, 0.07, 0.05), (-1, 10.3, z2 + 1.12), M['gold'], 0.004)
box('FF_Slab_LED', (23.6, 0.04, 0.02), (-1, 10.35, z2 - 0.39), M['led'], 0)
box('FF_Deck', (23.6, 3.9, 0.04), (-1, 8.3, z2 - 0.01), M['deck'], 0)
# front first-floor volume with vertical oak louvres
box('FF_Front_Wall', (13, 0.3, H2), (-4.5, -6.9, z2 + H2 / 2), M['stucco'])
for i in range(40): box(f'FF_Louver_{i}', (0.08, 0.24, H2 - 0.2), (-10.6 + i * 0.3, -7.3, z2 + H2 / 2), M['louver'], 0.006)
box('FF_Louver_Head', (12.2, 0.4, 0.12), (-4.6, -7.3, z2 + H2 - 0.06), M['frame'], 0.004)
# roof with deep overhangs, gold fascia and LED cove
zr = z2 + H2
box('Roof_Slab', (27, 18.5, 0.45), (-0.5, 1.4, zr + 0.22), M['stucco'], 0.02)
box('Roof_Fascia_Gold', (27.02, 0.02, 0.08), (-0.5, 10.66, zr + 0.3), M['gold'], 0)
box('Roof_Cove_LED', (26.4, 0.04, 0.02), (-0.5, 10.5, zr - 0.01), M['led'], 0)
box('Roof_Parapet_Back', (27, 0.2, 0.5), (-0.5, -7.8, zr + 0.7), M['stucco'], 0.01)
box('Roof_Deck', (12, 7, 0.05), (-5, 4, zr + 0.47), M['deck'], 0)
box('Roof_Glass_Rail', (12, 0.03, 1.0), (-5, 7.5, zr + 0.95), M['glass'], 0)
box('Roof_Pergola_Top', (6, 4, 0.12), (-7, 3.5, zr + 3.2), M['louver'], 0.01)
for i, (dx, dy) in enumerate([(-2.9, -1.9), (2.9, -1.9), (-2.9, 1.9), (2.9, 1.9)]): box(f'Pergola_Post_{i}', (0.15, 0.15, 2.8), (-7 + dx, 3.5 + dy, zr + 1.85), M['frame'], 0.005)
box('Roof_Planter', (0.8, 7, 0.6), (2.2, 4, zr + 0.75), M['planter'], 0.02)
box('Roof_Planter_Hedge', (0.7, 6.9, 0.5), (2.2, 4, zr + 1.2), M['hedge'], 0.12)
box('Skylight', (5, 3, 0.12), (6, -2, zr + 0.5), M['glass'], 0.005)

# interior (seen through the glazing)
box('Int_Back_Wall', (25, 0.1, H1), (0, -6.4, 0.6 + H1 / 2), M['interior_wall'], 0)
box('Feature_Wall_Marble', (6, 0.12, H1 - 0.6), (-4, -6.3, 0.72 + (H1 - 0.6) / 2), M['marble_dark'], 0.004)
box('Sofa_Base', (4.4, 1.1, 0.42), (-5, 1.5, 0.93), M['fabric'], 0.08)
box('Sofa_Back', (4.4, 0.25, 0.5), (-5, 2.0, 1.25), M['fabric'], 0.08)
box('Sofa_Chaise', (1.1, 2.4, 0.42), (-7.7, 0.9, 0.93), M['fabric'], 0.08)
box('Coffee_Table', (1.6, 0.9, 0.36), (-5, -0.1, 0.9), M['marble'], 0.02)
box('Rug', (5.5, 4, 0.01), (-5, 0.6, 0.73), M['fabric_dark'], 0)
box('Dining_Table', (3.2, 1.1, 0.06), (3.5, 0.5, 1.48), M['wood'], 0.01)
for j in range(2): box(f'Dining_Leg_{j}', (0.1, 0.9, 0.74), (2.2 + j * 2.6, 0.5, 1.08), M['gold'], 0.004)
for k in range(3):
    cylinder(f'Pendant_{k}', 0.18, 0.12, (2.4 + k * 1.1, 0.5, 3.4), M['lamp'], 24)
    cylinder(f'Pendant_Cord_{k}', 0.006, 1.3, (2.4 + k * 1.1, 0.5, 4.1), M['black'], 6)
box('Kitchen_Island', (3.8, 1.1, 0.95), (7.5, -3.0, 1.18), M['marble'], 0.01)

# ------------------------------------------------------------------ pool & terrace
box('Terrace_Deck', (36, 6.5, 0.05), (0, 10.4, 0.62), M['deck'], 0)
for nm, sz, loc in [('Pool_Coping_N', (22, 0.9, 0.08), (0, 20.25, 0.6)), ('Pool_Coping_S', (22, 0.9, 0.08), (0, 13.75, 0.6)),
                    ('Pool_Coping_W', (0.9, 5.6, 0.08), (-10.55, 17.0, 0.6)), ('Pool_Coping_E', (0.9, 5.6, 0.08), (10.55, 17.0, 0.6))]:
    box(nm, sz, loc, M['marble'], 0.01)
box('Pool_Shell', (20.2, 5.8, 1.4), (0, 17.0, -0.16), M['tiles'], 0)
box('Pool_Shell_Inner_Floor', (20, 5.6, 0.02), (0, 17.0, -0.8), M['tiles'], 0)
box('Pool_Water', (20, 5.6, 0.02), (0, 17.0, 0.55), M['water'], 0)
box('Pool_Edge_Gold_LED', (20, 0.04, 0.03), (0, 19.78, 0.53), M['pool_light'], 0)
box('Pool_Catch_Basin', (21, 0.9, 0.5), (0, 20.3, 0.1), mat_simple('Basalt', '2c2a28', 0.5), 0.01)
for i in range(4):
    box(f'Pool_Light_{i}', (0.3, 0.02, 0.15), (-7.5 + i * 5, 14.22, 0.15), M['pool_light'], 0)
def lounger(i, x, y):
    box(f'Lounger_Frame_{i}', (0.75, 2.0, 0.28), (x, y, 0.79), M['wood'], 0.03)
    box(f'Lounger_Cushion_{i}', (0.7, 1.4, 0.1), (x, y + 0.28, 0.98), M['fabric'], 0.04)
    b = box(f'Lounger_Back_{i}', (0.7, 0.72, 0.1), (x, y - 0.7, 1.18), M['fabric'], 0.04); b.rotation_euler.x = math.radians(-35)
for i in range(4): lounger(i, -6 + i * 2.2, 11.6)
cylinder('Umbrella_Pole', 0.03, 2.6, (4.2, 11.4, 1.9), M['steel'], 12)
cylinder('Umbrella_Canopy', 1.5, 0.35, (4.2, 11.4, 3.15), M['fabric'], 32, r2=0.05)
# sunken lounge / fire pit
box('Firepit', (2.2, 2.2, 0.4), (13.5, 26, 0.2), M['marble_dark'], 0.02)
box('Firepit_Glow', (1.6, 1.6, 0.02), (13.5, 26, 0.41), mat_simple('Fire', '000000', 1, 'ff8a2a', 18), 0)
for i, (dx, dy) in enumerate([(-2.4, 0), (2.4, 0), (0, 2.4)]):
    box(f'Outdoor_Sofa_{i}', (1.0 if dx else 3.2, 3.2 if dx else 1.0, 0.45), (13.5 + dx, 26 + dy, 0.25), M['fabric'], 0.06)

# hedges, planters
for nm, sz, loc in [('Hedge_Rear_L', (0.9, 22, 1.4), (-31.5, 25, 0.7)), ('Hedge_Rear_R', (0.9, 22, 1.4), (31.5, 25, 0.7)),
                    ('Hedge_Front_L', (14, 0.9, 1.0), (-22, -39.8, 0.5)), ('Hedge_Front_R', (14, 0.9, 1.0), (22, -39.8, 0.5)),
                    ('Hedge_Drive_L', (0.7, 22, 0.7), (-7.6, -27, 0.35)), ('Hedge_Drive_R', (0.7, 22, 0.7), (7.6, -27, 0.35))]:
    box(nm, sz, loc, M['hedge'], 0.15)
for i, x in enumerate([-16, 16]):
    box(f'Planter_{i}', (2.2, 2.2, 0.8), (x, -10, 0.4), M['planter'], 0.02)

# ------------------------------------------------------------------ palms (procedural, many leaflets)
def palm(name, base, height, lean, fronds=16, seed=0):
    rnd = random.Random(seed)
    cu = bpy.data.curves.new(name + '_TrunkCurve', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.2; cu.bevel_resolution = 4
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(3)
    pts = [Vector((0, 0, 0)), Vector((lean * 0.2, lean * 0.05, height * 0.35)), Vector((lean * 0.6, lean * 0.1, height * 0.7)), Vector((lean, lean * 0.15, height))]
    for bp, co, r in zip(sp.bezier_points, pts, [1.3, 1.0, 0.85, 0.75]):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = r
    tr = bpy.data.objects.new(name + '_Trunk', cu); tr.location = base; cu.materials.append(M['trunk']); link(tr)
    top = Vector(base) + pts[-1]
    bm = bmesh.new()
    for f in range(fronds):
        ang = f / fronds * math.tau + rnd.uniform(-0.15, 0.15)
        tilt = rnd.uniform(0.15, 0.85)  # 0 = upright, 1 = drooping
        length = rnd.uniform(3.4, 4.4)
        d = Vector((math.cos(ang), math.sin(ang), 0))
        side = Vector((-d.y, d.x, 0))
        steps = 34
        for s in range(2, steps):
            t = s / steps
            # rachis arc: rises then droops
            pos = d * (length * t) + Vector((0, 0, length * (0.55 - tilt) * math.sin(t * math.pi * 0.9) - tilt * 1.6 * t * t))
            ll = 0.95 * math.sin(math.pi * min(1, t * 1.05)) + 0.12
            for sgn in (-1, 1):
                tip = pos + side * sgn * ll + Vector((0, 0, -0.35 * ll)) + d * 0.18
                w = 0.055
                v1 = bm.verts.new(top + pos - d * w); v2 = bm.verts.new(top + pos + d * w)
                mid = (pos + tip) / 2 + Vector((0, 0, 0.06))
                v3 = bm.verts.new(top + mid + d * w * 0.8); v4 = bm.verts.new(top + mid - d * w * 0.8)
                v5 = bm.verts.new(top + tip)
                bm.faces.new((v1, v2, v3, v4)); bm.faces.new((v4, v3, v5))
    lf = mesh_obj(name + '_Fronds', bm, M['leaf'], smooth=True)
    # crown boss
    cylinder(name + '_Crown', 0.32, 0.9, tuple(top - Vector((0, 0, 0.3))), M['trunk'], 16, r2=0.18)
    return tr, lf

palm_spots = [(-28, 6, 9.5, 0.8), (-27, 18, 8.6, -0.6), (29, -8, 9.0, -0.9), (27.5, 18, 10.0, 0.7), (-18, 33, 8.0, 0.5), (18, 34, 8.8, -0.5),
              (-13, -20, 7.5, 0.4), (13.5, -21, 7.8, -0.4), (-12, -32, 7.2, -0.3), (12, -32, 7.6, 0.3), (-26, -26, 8.4, 0.6), (26, -26, 8.2, -0.6)]
for i, (x, y, h, l) in enumerate(palm_spots):
    palm(f'Palm_{i}', (x, y, 0.02), h, l, seed=i)
    # uplight at the palm base
    L = bpy.data.lights.new(f'Palm_Uplight_{i}', 'SPOT'); L.energy = 180; L.color = (1, 0.82, 0.6); L.spot_size = math.radians(40); L.spot_blend = 0.6; L.shadow_soft_size = 0.05
    o = bpy.data.objects.new(L.name, L); o.location = (x + 0.6, y + 0.6, 0.15); o.rotation_euler = (0, 0, 0); link(o)

# street palms along the frond road (outside the villa kit, so they are not instanced)
for i in range(44):
    x = -560 + i * 26
    if abs(x) > 6: palm(f'Street_Palm_{i}', (x, -56.8, 0.02), 8 + (i % 3), 0.3 * (-1) ** i, fronds=12, seed=100 + i)

# grass on the rear lawn (only where the camera gets close)
if args.grass > 0:
    ps = lawn.modifiers.new('Grass', 'PARTICLE_SYSTEM').particle_system.settings
    ps.type = 'HAIR'; ps.count = int(14000 * args.grass); ps.hair_length = 0.07; ps.length_random = 0.5
    ps.child_type = 'INTERPOLATED'; ps.rendered_child_count = 30; ps.child_percent = 30
    ps.root_radius = 1.0; ps.tip_radius = 0.0; ps.radius_scale = 0.004
    ps.roughness_1 = 0.02; ps.roughness_endpoint = 0.02
    lawn.data.materials.append(M['grass'])
    ps.material = 2

# distant skyline across the water (small and hazy on screen)
for i in range(46):
    x = -620 + i * 27 + random.uniform(-8, 8)
    h = 30 + random.random() ** 2 * 160 * math.exp(-((x + 80) / 300) ** 2)
    box(f'City_{i}', (16, 16, h), (x, 1500 + random.uniform(0, 120), h / 2), M['city'], 0)
box('City_Landmark', (22, 22, 420), (-90, 1560, 210), M['city'], 0)
# neighbouring frond villas: instances of this villa (same architecture, like a real master-planned frond)
villa_coll = bpy.data.collections.new('VillaKit')
for ob in list(scene.collection.objects):
    if ob.type in ('MESH', 'CURVE', 'LIGHT') and not ob.name.startswith(('Ground', 'Sea', 'Beach', 'City', 'Sun', 'Road', 'Kerb', 'Sidewalk', 'Street')):
        villa_coll.objects.link(ob)
for i, x in enumerate([-74, 74, -148, 148, -222, 222]):
    e = bpy.data.objects.new(f'Neighbour_{i}', None); e.instance_type = 'COLLECTION'; e.instance_collection = villa_coll
    e.location = (x, 0, 0); e.rotation_euler.z = 0 if i % 2 else 0; link(e)

# ------------------------------------------------------------------ lights: interior warmth + sun + sky
def area(name, size, loc, energy, color=(1, 0.72, 0.45), rot=(0, 0, 0)):
    L = bpy.data.lights.new(name, 'AREA'); L.size = size[0]; L.shape = 'RECTANGLE'; L.size_y = size[1]; L.energy = energy; L.color = color
    o = bpy.data.objects.new(name, L); o.location = loc; o.rotation_euler = rot; link(o); return o
area('Int_GF_Light_A', (8, 4), (-5, 0.5, 4.6), 1500)
area('Int_GF_Light_B', (8, 4), (5, 0.5, 4.6), 1500)
area('Int_FF_Light', (16, 4), (-1, 1.5, z2 + H2 - 0.1), 1500)
area('Pool_Underwater', (18, 4.5), (0, 17, -0.6), 260, (0.55, 0.95, 1.0), (0, 0, 0))

SUN_DIR = Vector((-0.9, -0.3, 0.19)).normalized()   # direction *towards* the sun: low, from the sea-side left
sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 4.6; sun.angle = math.radians(0.8); sun.color = (1.0, 0.64, 0.38)
so = bpy.data.objects.new('Sun', sun); so.rotation_euler = (-SUN_DIR).to_track_quat('-Z', 'Y').to_euler(); link(so)

world = bpy.data.worlds.new('Sky'); scene.world = world; world.use_nodes = True
wn = world.node_tree; sky = wn.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
sky.sun_elevation = math.asin(SUN_DIR.z); sky.sun_rotation = math.atan2(SUN_DIR.x, SUN_DIR.y) % math.tau; sky.sun_disc = False
sky.air_density = 1.0; sky.aerosol_density = 1.0; sky.ozone_density = 1.0; sky.altitude = 20
bg = wn.nodes['Background']; bg.inputs['Strength'].default_value = 0.22
wn.links.new(sky.outputs['Color'], bg.inputs['Color'])

# ------------------------------------------------------------------ camera journey (Bezier-eased keys)
cam_d = bpy.data.cameras.new('Camera'); cam = bpy.data.objects.new('Camera', cam_d); link(cam); scene.camera = cam
cam_d.sensor_width = 36; cam_d.clip_end = 5000
tgt = bpy.data.objects.new('CamTarget', None); link(tgt)
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
cam_d.dof.use_dof = True; cam_d.dof.focus_object = tgt; cam_d.dof.aperture_fstop = 8

KEYS = [  # frame, camera location, look-at, focal length (mm)
    (1,   (-62, -82, 44), (0, -2, 2), 30),      # 1 wide aerial establishing
    (70,  (-30, -44, 7.5), (-2, -6, 3.4), 32),      # 2 slow approach from the front
    (130, (20, -30, 6.5), (1, -4, 4), 30),      # 3 sweep around the front corner
    (158, (40, -10, 8.0), (3, 0, 4.5), 28),       #   wide swing around the side
    (195, (30, 20, 7.0), (-1, 6, 5.0), 28),       # 4 side → rear: glass façade & balconies
    (250, (12, 30, 2.4), (-2, 15.5, 1.6), 28),  # 5 pool & garden reveal
    (300, (-46, 62, 22), (0, 2, 3), 26),        # 6 final luxury wide
]
for f, loc, look, fl in KEYS:
    cam.location = loc; cam.keyframe_insert('location', frame=f)
    tgt.location = look; tgt.keyframe_insert('location', frame=f)
    cam_d.lens = fl; cam_d.keyframe_insert('lens', frame=f)
# default key interpolation is Bezier with auto-clamped handles → eased, jump-free motion

# ------------------------------------------------------------------ render settings
rw, rh = [int(x) for x in args.res.split('x')]
r = scene.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = rw, rh; r.resolution_percentage = 100
r.film_transparent = False; r.use_persistent_data = True
cy = scene.cycles; cy.device = 'CPU'; cy.samples = args.samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 6; cy.transparent_max_bounces = 8
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.blur_glossy = 1.0; cy.sample_clamp_indirect = 8
cy.use_light_tree = True
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = -0.55
r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94

if args.save: bpy.ops.wm.save_as_mainfile(filepath=args.save)
if args.still:
    scene.frame_set(args.frame); r.filepath = args.still; bpy.ops.render.render(write_still=True)
elif args.anim:
    end = args.end or FRAMES
    for f in range(args.start, end + 1, args.step):
        scene.frame_set(f); r.filepath = f'{args.anim}/f_{f:04d}.jpg'; bpy.ops.render.render(write_still=True)
        print(f'RENDERED {f}', flush=True)
