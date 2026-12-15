# KIRK SEKİZ · Blender Cycles gece stadyumu (sinematik ana plan)
#   python3 futbol/blender/stadyum.py --out out/blender/st.png --res 1280x720 --samples 64 [--frame N --anim]
import bpy, math, sys, argparse, random
from mathutils import Vector
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='out/blender/st.png'); ap.add_argument('--res', default='1280x720')
ap.add_argument('--samples', type=int, default=64); ap.add_argument('--c1', default='0.02,0.02,0.02'); ap.add_argument('--c2', default='0.9,0.9,0.9')
ap.add_argument('--cam', default='low'); a = ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
C1 = tuple(map(float, a.c1.split(','))); C2 = tuple(map(float, a.c2.split(',')))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; W, H = map(int, a.res.split('x'))
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = a.samples; S.cycles.use_denoising = True
S.render.resolution_x, S.render.resolution_y = W, H; S.render.film_transparent = False
S.cycles.max_bounces = 6; S.cycles.volume_bounces = 1; S.cycles.volume_step_rate = 4
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = -0.2
PW, PH = 105, 68

def mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); build(nt, out); return m
def L(nt, a, b): nt.links.new(a, b)

# ---- çim: şeritler + gürültü + çizgiler (image), ıslak parlaklık
def grass(nt, out):
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sep.inputs[0])
    m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'DIVIDE'; m1.inputs[1].default_value = 5.25; L(nt, sep.outputs[0], m1.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; L(nt, m1.outputs[0], fr.inputs[0])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'GREATER_THAN'; st.inputs[1].default_value = .5; L(nt, fr.outputs[0], st.inputs[0])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; nz.inputs['Detail'].default_value = 8; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeMix'); ramp.data_type = 'RGBA'; ramp.inputs[6].default_value = (.018, .075, .022, 1); ramp.inputs[7].default_value = (.032, .12, .036, 1); L(nt, st.outputs[0], ramp.inputs[0])
    mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = .55; L(nt, ramp.outputs[2], mul.inputs[6]); L(nt, nz.outputs['Color'], mul.inputs[7])
    img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(LINES); img.extension = 'CLIP'
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (1/PW, 1/PH, 1)
    L(nt, tc.outputs['Object'], mp.inputs[0]); L(nt, mp.outputs[0], img.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.75, .78, .75, 1); L(nt, img.outputs['Color'], mx.inputs[0]); L(nt, mul.outputs[2], mx.inputs[6])
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); L(nt, mx.outputs[2], b.inputs['Base Color'])
    rn = nt.nodes.new('ShaderNodeTexNoise'); rn.inputs['Scale'].default_value = 6; L(nt, tc.outputs['Object'], rn.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .28; rr.inputs[4].default_value = .6; L(nt, rn.outputs['Fac'], rr.inputs[0]); L(nt, rr.outputs[0], b.inputs['Roughness'])
    L(nt, b.outputs[0], out.inputs[0])

# saha çizgileri görseli (Pillow yoksa saf python ile PPM)
import os, struct, zlib
def lines_png(path, S=16):
    w, h = PW*S, PH*S; px = bytearray(w*h)
    def dot(x, y):
        for dx in range(-1, 2):
            for dy in range(-1, 2):
                xx, yy = int(x)+dx, int(y)+dy
                if 0 <= xx < w and 0 <= yy < h: px[yy*w+xx] = 255
    def line(x0, y0, x1, y1):
        n = int(max(abs(x1-x0), abs(y1-y0))*S)+1
        for i in range(n+1): t = i/n; dot((x0+(x1-x0)*t)*S, (y0+(y1-y0)*t)*S)
    def rect(x, y, ww, hh): line(x, y, x+ww, y); line(x+ww, y, x+ww, y+hh); line(x+ww, y+hh, x, y+hh); line(x, y+hh, x, y)
    def arc(cx, cy, r, a0=0, a1=2*math.pi):
        n = int(r*S*7)
        for i in range(n+1): t = a0+(a1-a0)*i/n; dot((cx+r*math.cos(t))*S, (cy+r*math.sin(t))*S)
    rect(.5, .5, PW-1, PH-1); line(PW/2, .5, PW/2, PH-.5); arc(PW/2, PH/2, 9.15)
    for sd in (0, 1):
        x0 = PW-.5 if sd else .5; d = -1 if sd else 1
        rect(min(x0, x0+d*16.5), PH/2-20.16, 16.5, 40.32); rect(min(x0, x0+d*5.5), PH/2-9.16, 5.5, 18.32)
        a0 = math.acos(5.5/9.15)
        if sd: arc(x0+d*11, PH/2, 9.15, math.pi-a0, math.pi+a0)
        else: arc(x0+d*11, PH/2, 9.15, -a0, a0)
    raw = b''.join(b'\x00'+bytes(px[y*w:(y+1)*w]) for y in range(h))
    def ch(t, d): c = struct.pack('>I', len(d))+t+d; return c+struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0))+ch(b'IDAT', zlib.compress(raw, 6))+ch(b'IEND', b''))
os.makedirs('out/blender', exist_ok=True); LINES = os.path.abspath('out/blender/lines.png')
if not os.path.exists(LINES): lines_png(LINES)

bpy.ops.mesh.primitive_plane_add(size=1); g = bpy.context.object; g.scale = (PW+10, PH+10, 1); bpy.ops.object.transform_apply(scale=True)
g.data.materials.append(mat('grass', grass))

# ---- tribün: basamaklı (gerçek geometri) + kalabalık (voronoi hücreleri, kulüp renkleri, telefon ışıkları)
def crowd(nt, out):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 4.2; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].position = .0; e[0].color = (*C1, 1); e[1].position = 1.; e[1].color = (*C2, 1)
    e2 = e.new(.5); e2.color = (.03, .03, .035, 1)
    L(nt, vo.outputs['Color'], ramp.inputs[0])
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .85; L(nt, ramp.outputs[0], b.inputs['Base Color'])
    # telefon ışıkları: seyrek hücre
    sep = nt.nodes.new('ShaderNodeSeparateColor'); L(nt, vo.outputs['Color'], sep.inputs[0])
    th = nt.nodes.new('ShaderNodeMath'); th.operation = 'GREATER_THAN'; th.inputs[1].default_value = .985; L(nt, sep.outputs[0], th.inputs[0])
    sm = nt.nodes.new('ShaderNodeMath'); sm.operation = 'LESS_THAN'; sm.inputs[1].default_value = .12; L(nt, vo.outputs['Distance'], sm.inputs[0])
    pr = nt.nodes.new('ShaderNodeMath'); pr.operation = 'MULTIPLY'; L(nt, th.outputs[0], pr.inputs[0]); L(nt, sm.outputs[0], pr.inputs[1])
    em = nt.nodes.new('ShaderNodeMath'); em.operation = 'MULTIPLY'; em.inputs[1].default_value = 25; L(nt, pr.outputs[0], em.inputs[0])
    b.inputs['Emission Color'].default_value = (1, .95, .85, 1); L(nt, em.outputs[0], b.inputs['Emission Strength'])
    L(nt, b.outputs[0], out.inputs[0])
CM = mat('crowd', crowd)
def concrete(nt, out):
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.05, .055, .065, 1); b.inputs['Roughness'].default_value = .9; L(nt, b.outputs[0], out.inputs[0])
CO = mat('concrete', concrete)
def emis(col, s):
    def f(nt, out):
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s; L(nt, e.outputs[0], out.inputs[0])
    return f
LED = mat('led', emis((.75, .85, 1.), 6))

def stand(length, dist, rot, rows=28, tiers=2):
    import bmesh
    me = bpy.data.meshes.new('stand'); ob = bpy.data.objects.new('stand', me); bpy.context.collection.objects.link(ob)
    bm = bmesh.new(); y0 = dist; z0 = 0
    for t in range(tiers):
        for r in range(rows):
            y = y0 + r*.85; z = z0 + r*.42
            v = [bm.verts.new((x, y, z)) for x in (-length/2, length/2)] + [bm.verts.new((x, y, z+.42)) for x in (length/2, -length/2)]
            bm.faces.new(v)  # yükseltme
            v2 = [bm.verts.new((x, y, z+.42)) for x in (-length/2, length/2)] + [bm.verts.new((x, y+.85, z+.42)) for x in (length/2, -length/2)]
            bm.faces.new(v2)  # basamak
        y0 = y0 + rows*.85 + 2; z0 = z0 + rows*.42 + 5
        # ara kat LED şeridi
        lv = [bm.verts.new((x, y0-2, z0-4.6)) for x in (-length/2, length/2)] + [bm.verts.new((x, y0-2, z0-4.2)) for x in (length/2, -length/2)]
        f = bm.faces.new(lv); f.material_index = 1
    bm.to_mesh(me); bm.free(); me.materials.append(CM); me.materials.append(LED)
    ob.rotation_euler = (0, 0, rot); return ob
D = 4
stand(PW+30, PH/2+D, 0); stand(PW+30, PH/2+D, math.pi); stand(PH+24, PW/2+D, math.pi/2); stand(PH+24, PW/2+D, -math.pi/2)
# çatı (kenarında LED)
for rot, ln, dd in ((0, PW+30, PH/2+D), (math.pi, PW+30, PH/2+D), (math.pi/2, PH+24, PW/2+D), (-math.pi/2, PH+24, PW/2+D)):
    bpy.ops.mesh.primitive_cube_add(size=1); r = bpy.context.object; r.scale = (ln, 30, .6)
    r.location = (Vector((0, dd+28, 36))); r.location.rotate(__import__('mathutils').Euler((0, 0, rot))); r.rotation_euler = (0.08, 0, rot); r.data.materials.append(CO)
    bpy.ops.mesh.primitive_cube_add(size=1); e = bpy.context.object; e.scale = (ln, .3, .3)
    e.location = Vector((0, dd+13.2, 34.6)); e.location.rotate(__import__('mathutils').Euler((0, 0, rot))); e.rotation_euler = (0, 0, rot); e.data.materials.append(LED)
# reklam panosu bandı (marka yok: düz LED gradyan)
BOARD = mat('board', emis((.55, .6, .7), .45))
for rot, ln, dd in ((0, PW+6, PH/2+2.5), (math.pi, PW+6, PH/2+2.5)):
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.object; b.scale = (ln, .2, .9)
    b.location = Vector((0, dd, .45)); b.location.rotate(__import__('mathutils').Euler((0, 0, rot))); b.rotation_euler = (0, 0, rot); b.data.materials.append(BOARD)

LAMP = mat('lamp', emis((1, .97, .9), 40))
# ---- projektörler (çatı kenarı boyunca spot ışıklar → hacimsel huzme)
for side in (-1, 1):
    for i in range(7):
        x = -45 + i*15
        bpy.ops.object.light_add(type='SPOT', location=(x, side*(PH/2+D+12), 34))
        l = bpy.context.object; l.data.energy = 45000; l.data.spot_size = math.radians(48); l.data.spot_blend = .6; l.data.shadow_soft_size = 1.5
        l.data.color = (1, .96, .9)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, side*(PH/2+D+12.4), 34.4)); fx = bpy.context.object; fx.scale = (4.5, .3, 1.6); fx.data.materials.append(LAMP)
        d = Vector((x*.6, -side*8, 0)) - l.location; l.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
# ---- dünya: hacimsel pus + koyu gece gökyüzü
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree
bg = nt.nodes['Background']; bg.inputs[0].default_value = (.006, .008, .014, 1); bg.inputs[1].default_value = 1
vol = nt.nodes.new('ShaderNodeVolumePrincipled'); vol.inputs['Density'].default_value = .0024; vol.inputs['Anisotropy'].default_value = .55
L(nt, vol.outputs[0], nt.nodes['World Output'].inputs['Volume'])

# ---- kamera
cams = {'low': ((-28, -22, 2.2), (0, 6, 4), 24), 'high': ((-95, -88, 62), (0, 0, 0), 30), 'wide': ((0, -82, 24), (0, 0, 2), 22)}
p, t, fl = cams[a.cam]
bpy.ops.object.camera_add(location=p); c = bpy.context.object; S.camera = c; c.data.lens = fl; c.data.sensor_width = 36
c.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector(t)-Vector(p)).length; c.data.dof.aperture_fstop = 4
S.render.filepath = os.path.abspath(a.out)
import time; t0 = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', round(time.time()-t0, 1), 's')
