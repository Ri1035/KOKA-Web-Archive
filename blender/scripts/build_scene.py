# -*- coding: utf-8 -*-
"""迦勒底亚斯 v2 —— 从零程序化构建（不复用 v1 工程）。

用法（后台）：
  blender.exe -b --factory-startup --python build_scene.py -- --mode preview
  blender.exe -b --factory-startup --python build_scene.py -- --mode final
  blender.exe -b --factory-startup --python build_scene.py -- --mode build

全部几何由本脚本生成；refs/原图_核对答案.jpg 只用于人工对照，不参与生成。
构图按原图反推：墙基线约在画面 56% 处、球心约 31%、球径约 9.5% 画宽、
最大环径约 39% 画宽。
"""
import bpy
import math
import os
import random
import sys
from mathutils import Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_ICON = os.path.join(ROOT, "refs", "迦勒底_图标.png")
BLEND_PATH = os.path.join(ROOT, "迦勒底亚斯_v2.blend")

ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = "preview"
if "--mode" in ARGV:
    MODE = ARGV[ARGV.index("--mode") + 1]

RNG = random.Random(20261114)

# ---------------------------------------------------------------- 场景常量
ASPECT = 1920.0 / 1170.0
S = 2.0                       # 场地/建筑/地面放大倍率；球仪尺寸不变
CAM_POS = Vector((0.0, -19.0 * S, 2.6 * S))
CAM_PITCH = 0.0               # 度，负值向下；场地放大后球仪在画面 30% 高度
CAM_LENS = 18.0               # mm，36mm 画幅 → 水平视角 90°
# 球仪整体上移悬浮：球心 15 m，最低环点约 9 m，圆台顶 1.9 m → 悬空约 7 m
ORB_CENTER = Vector((0.0, 0.0, 13.5))
RING_CENTER = Vector((0.0, 0.0, 14.9))
ORB_RADIUS = 2.35

# 入口门洞：位于正前方（270°，中央步道延伸处），高门洞，敞开
DOOR_CENTER = 270.0
DOOR_HALF = 13.0         # 半张角（度）
DOOR_TOP = 23.0 * S      # 门洞顶高（穿过前 6 层阶梯）

TIERS = [  # (半径, z0, z1) —— 自下而上向内收的阶梯碗形墙（已乘 S）
    (R * S, z0 * S, z1 * S) for (R, z0, z1) in [
        (24.0, 1.4, 5.0),
        (24.4, 5.0, 8.6),
        (24.0, 8.6, 12.2),
        (23.0, 12.2, 15.8),
        (21.4, 15.8, 19.4),
        (19.2, 19.4, 23.0),
        (16.4, 23.0, 27.0),
        (13.0, 27.0, 31.5),
        (9.0, 31.5, 37.0),
    ]
]
FLOOR_R = 24.0 * S
DAIS_OUTER_R = 11.2 * S
DAIS_INNER_R = 8.5 * S
PEDESTAL_R = 3.6 * S
WALKWAY_HALF = 1.95 * S
WALKWAY_Y0 = -26.0 * S
WALKWAY_Y1 = -DAIS_OUTER_R
STRIPE_FREQ = 1.6 / S   # 每米条纹数（周期 1.25 m，每层仍约 6 条）
WALL_BACK = 0.75 * S    # 板条背衬偏移
WALL_SHELL = 1.2 * S    # 外壳厚度（闭合用）

RINGS = [  # (名称, 半径, 带宽, 厚度, 倾角, 倾角方位)
    ("Orbit_Ring_A", 9.3, 0.92, 0.24, 22.0, 0.0),
    ("Orbit_Ring_B", 8.1, 0.88, 0.23, 66.0, 26.0),
    ("Orbit_Ring_C", 6.9, 0.84, 0.22, -48.0, -36.0),
]

# 全息板：围绕球体成环，半径 12.5 m，均布 9 块，每块法线朝向球心
PANEL_RADIUS = 13.0        # 围绕球仪的环半径（球仪尺寸不变）
PANEL_COUNT = 9
PANEL_HALF_SPAN = 148.0   # 环绕范围：避开正前方的入口门洞与相机
PANELS = [  # (角度, 高度, 宽, 高, 额外偏航, 后仰)
    (-148.0 + 296.0 * i / (PANEL_COUNT - 1), ORB_CENTER.z + 2.4 + 1.2 * math.sin(i * 1.9),
     1.5 + 0.25 * math.sin(i * 2.3), 2.3 + 0.35 * math.sin(i * 1.3),
     8.0 * math.sin(i * 2.1), 6.0 + 3.0 * math.sin(i * 1.7))
    for i in range(PANEL_COUNT)
]


# ---------------------------------------------------------------- 基础工具
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = "ChaldeasV2"
    return sc


def get_collection(name):
    coll = bpy.data.collections.get(name)
    if coll is None:
        coll = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(coll)
    return coll


class Builder:
    """累积顶点/面/UV，最后一次性生成网格对象。"""

    def __init__(self):
        self.verts = []
        self.faces = []
        self.uvs = []

    def quad(self, pts, uvs):
        base = len(self.verts)
        self.verts.extend([tuple(p) for p in pts])
        self.faces.append((base, base + 1, base + 2, base + 3))
        self.uvs.extend(uvs)

    def box(self, mat, sx, sy, sz, u=0.5, phase=0.0, z0=0.0):
        """局部盒体：x/y 居中，z 从 z0 到 z0+sz。UV: u=亮度随机值, v=高度+相位。"""
        hx, hy = sx / 2.0, sy / 2.0
        corners = [(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)]
        zl, zh = z0, z0 + sz

        def P(cx, cy, z):
            return mat @ Vector((cx, cy, z))

        def UV(z):
            return (u, z + phase)

        for i in range(4):
            a = corners[i]
            b = corners[(i + 1) % 4]
            self.quad([P(a[0], a[1], zl), P(b[0], b[1], zl),
                       P(b[0], b[1], zh), P(a[0], a[1], zh)],
                      [UV(zl), UV(zl), UV(zh), UV(zh)])
        self.quad([P(c[0], c[1], zh) for c in corners], [UV(zh)] * 4)
        self.quad([P(c[0], c[1], zl) for c in reversed(corners)], [UV(zl)] * 4)

    def emit(self, name, coll, mat, smooth=False, sharp_angle=None):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.verts, [], self.faces)
        me.update()
        uvl = me.uv_layers.new(name="UVMap")
        i = 0
        for poly in me.polygons:
            for li in poly.loop_indices:
                uvl.data[li].uv = self.uvs[i]
                i += 1
        if smooth:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            if sharp_angle is not None:
                me.set_sharp_from_angle(angle=math.radians(sharp_angle))
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me)
        coll.objects.link(ob)
        return ob


def revolve(profile, a0=0.0, a1=360.0, seg=96, closed_profile=True):
    """把 (r, z) 轮廓绕 Z 轴旋转成面。返回 (verts, faces)。"""
    n = seg
    full = abs((a1 - a0) - 360.0) < 1e-6
    steps = n if full else n + 1
    verts = []
    for i in range(steps):
        ang = math.radians(a0 + (a1 - a0) * i / n)
        c, s = math.cos(ang), math.sin(ang)
        for (r, z) in profile:
            verts.append((r * c, r * s, z))
    m = len(profile)
    faces = []
    rings = steps if full else steps - 1
    for i in range(rings):
        j = (i + 1) % steps
        limit = m if closed_profile else m - 1
        for k in range(limit):
            k2 = (k + 1) % m
            faces.append((i * m + k, j * m + k, j * m + k2, i * m + k2))
    return verts, faces


def revolve_object(name, profile, coll, mat, a0=0.0, a1=360.0, seg=96,
                   smooth=True, sharp_angle=40.0, close_caps=False,
                   closed_profile=True):
    verts, faces = revolve(profile, a0, a1, seg, closed_profile=closed_profile)
    if close_caps and abs((a1 - a0) - 360.0) > 1e-6:
        m = len(profile)
        steps = seg + 1
        faces.append(tuple(range(m)))
        faces.append(tuple(reversed([(steps - 1) * m + k for k in range(m)])))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(sharp_angle))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def sphere_object(name, radius, coll, mat, seg=64, rings=32):
    verts, faces = [], []
    verts.append((0.0, 0.0, radius))
    for i in range(1, rings):
        phi = math.pi * i / rings
        for j in range(seg):
            th = 2.0 * math.pi * j / seg
            verts.append((radius * math.sin(phi) * math.cos(th),
                          radius * math.sin(phi) * math.sin(th),
                          radius * math.cos(phi)))
    verts.append((0.0, 0.0, -radius))
    last = len(verts) - 1
    for j in range(seg):
        faces.append((0, 1 + j, 1 + (j + 1) % seg))
    for i in range(rings - 2):
        for j in range(seg):
            a = 1 + i * seg + j
            b = 1 + i * seg + (j + 1) % seg
            faces.append((a, a + seg, b + seg, b))
    base = 1 + (rings - 2) * seg
    for j in range(seg):
        faces.append((last, base + (j + 1) % seg, base + j))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def camera_basis():
    p = math.radians(CAM_PITCH)
    forward = Vector((0.0, math.cos(p), math.sin(p)))
    up = Vector((0.0, -math.sin(p), math.cos(p)))
    right = Vector((1.0, 0.0, 0.0))
    return right, up, forward


def screen_to_world(fx, fy, depth):
    """把画面相对坐标 (0..1, 0..1) 与深度换算成世界坐标。"""
    right, up, forward = camera_basis()
    tan_h = 18.0 / CAM_LENS
    tan_v = tan_h / ASPECT
    x = (fx - 0.5) * 2.0 * tan_h * depth
    y = (0.5 - fy) * 2.0 * tan_v * depth
    return CAM_POS + right * x + up * y + forward * depth

# ---------------------------------------------------------------- 材质工具
def new_material(name):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (300, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat, nt, bsdf, out


def node(nt, idname, loc=(0, 0), **props):
    n = nt.nodes.new(idname)
    n.location = loc
    for k, v in props.items():
        setattr(n, k, v)
    return n


def math_node(nt, op, a=None, b=None, c=None, loc=(0, 0), clamp=False):
    n = node(nt, "ShaderNodeMath", loc, operation=op)
    n.use_clamp = clamp
    for idx, val in enumerate((a, b, c)):
        if val is None:
            continue
        if isinstance(val, (int, float)):
            n.inputs[idx].default_value = float(val)
        else:
            nt.links.new(val, n.inputs[idx])
    return n.outputs[0]


def map_range(nt, value, fmin, fmax, tmin, tmax, loc=(0, 0), smooth=False):
    n = node(nt, "ShaderNodeMapRange", loc)
    n.interpolation_type = "SMOOTHSTEP" if smooth else "LINEAR"
    nt.links.new(value, n.inputs[0])
    n.inputs[1].default_value = fmin
    n.inputs[2].default_value = fmax
    n.inputs[3].default_value = tmin
    n.inputs[4].default_value = tmax
    return n.outputs[0]


def mix_color(nt, fac, col_a, col_b, loc=(0, 0)):
    n = node(nt, "ShaderNodeMix", loc, data_type="RGBA")
    if isinstance(fac, (int, float)):
        n.inputs[0].default_value = float(fac)
    else:
        nt.links.new(fac, n.inputs[0])
    for idx, col in ((6, col_a), (7, col_b)):
        if isinstance(col, (tuple, list)):
            n.inputs[idx].default_value = (tuple(col) + (1.0,)) if len(col) == 3 else tuple(col)
        else:
            nt.links.new(col, n.inputs[idx])
    return n.outputs[2]


def set_input(nt, sock, value):
    if isinstance(value, (int, float)):
        sock.default_value = float(value)
    elif isinstance(value, (tuple, list)):
        sock.default_value = tuple(value)
    else:
        nt.links.new(value, sock)


# ---------------------------------------------------------------- 材质
def mat_slat(name, dark=(0.002, 0.010, 0.075), bright=(0.14, 0.46, 1.0), emis=1.75):
    """墙面板条：UV.x 为每块随机亮度，UV.y 沿高度方向产生固定周期的亮/暗条纹。"""
    mat, nt, bsdf, _ = new_material(name)
    uv = node(nt, "ShaderNodeUVMap", (-900, 0))
    sep = node(nt, "ShaderNodeSeparateXYZ", (-700, 0))
    nt.links.new(uv.outputs["UV"], sep.inputs[0])
    v_scaled = math_node(nt, "MULTIPLY", sep.outputs[1], STRIPE_FREQ, loc=(-600, 120))
    frac = math_node(nt, "FRACT", v_scaled, loc=(-500, 120))
    # 亮带占周期 45%，其余为深色
    band = map_range(nt, frac, 0.0, 0.52, 1.0, 0.0, loc=(-340, 120))
    band = math_node(nt, "POWER", band, 0.55, loc=(-160, 120))
    lum = math_node(nt, "MULTIPLY", math_node(nt, "ADD", sep.outputs[0], 0.3, loc=(-340, -80)),
                    band, loc=(40, 60), clamp=True)
    col = mix_color(nt, lum, dark, bright, loc=(200, 60))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(col, bsdf.inputs["Emission Color"])
    set_input(nt, bsdf.inputs["Emission Strength"], emis)
    bsdf.inputs["Roughness"].default_value = 0.5
    bsdf.inputs["Metallic"].default_value = 0.25
    return mat


def mat_plain(name, base, emis=0.0, emis_col=None, rough=0.4, metal=0.0, alpha=1.0,
              blend=False):
    mat, nt, bsdf, _ = new_material(name)
    bsdf.inputs["Base Color"].default_value = tuple(base) + (1.0,)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emis_col is not None:
        bsdf.inputs["Emission Color"].default_value = tuple(emis_col) + (1.0,)
        bsdf.inputs["Emission Strength"].default_value = emis
    if blend:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.surface_render_method = "BLENDED"
        mat.use_transparency_overlap = True
    return mat


def mat_ring(name):
    """黑色轨道环：深色金属，掠射角带一点蓝色轮廓光。"""
    mat, nt, bsdf, _ = new_material(name)
    bsdf.inputs["Base Color"].default_value = (0.010, 0.016, 0.045, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.8
    bsdf.inputs["Roughness"].default_value = 0.34
    lw = node(nt, "ShaderNodeLayerWeight", (-400, -200))
    lw.inputs["Blend"].default_value = 0.3
    rim = map_range(nt, lw.outputs["Facing"], 0.62, 1.0, 0.0, 1.0, loc=(-200, -200))
    bsdf.inputs["Emission Color"].default_value = (0.04, 0.3, 1.0, 1.0)
    set_input(nt, bsdf.inputs["Emission Strength"],
              math_node(nt, "MULTIPLY", rim, 0.7, loc=(60, -200)))
    return mat


def mat_orb_core(name):
    """球体内核：中心明亮、边缘压暗的青蓝能量体，带噪声流动。"""
    mat, nt, bsdf, _ = new_material(name)
    tc = node(nt, "ShaderNodeTexCoord", (-1100, 100))
    noise = node(nt, "ShaderNodeTexNoise", (-900, 100))
    noise.inputs["Scale"].default_value = 0.9
    noise.inputs["Detail"].default_value = 3.0
    noise.inputs["Roughness"].default_value = 0.45
    noise.inputs["Distortion"].default_value = 1.6
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    lw = node(nt, "ShaderNodeLayerWeight", (-900, -200))
    lw.inputs["Blend"].default_value = 0.3
    # 中心亮、边缘压暗；暗边让球体从墙面里分离出来
    facing = map_range(nt, lw.outputs["Facing"], 0.15, 0.85, 1.0, 0.0, loc=(-700, -200),
                       smooth=True)
    swirl = map_range(nt, noise.outputs["Fac"], 0.3, 0.72, 0.0, 1.0, loc=(-700, 100),
                      smooth=True)
    inner = math_node(nt, "ADD", math_node(nt, "MULTIPLY", swirl, 0.6, loc=(-560, 100)),
                      0.4, loc=(-460, 100))
    lum = math_node(nt, "MULTIPLY", facing, inner, loc=(-300, 0), clamp=True)
    col = mix_color(nt, lum, (0.0, 0.02, 0.30), (0.20, 0.82, 1.0), loc=(-100, 0))
    nt.links.new(col, bsdf.inputs["Base Color"])
    nt.links.new(col, bsdf.inputs["Emission Color"])
    set_input(nt, bsdf.inputs["Emission Strength"], 2.9)
    bsdf.inputs["Roughness"].default_value = 0.2
    return mat


def mat_orb_shell(name, alpha_scale=0.35, emis=0.5, tint=(0.1, 0.55, 1.0)):
    """球体外层云壳：噪声控制透明度，菲涅尔边缘增亮。"""
    mat, nt, bsdf, _ = new_material(name)
    tc = node(nt, "ShaderNodeTexCoord", (-1000, 100))
    noise = node(nt, "ShaderNodeTexNoise", (-800, 100))
    noise.inputs["Scale"].default_value = 2.2
    noise.inputs["Detail"].default_value = 5.0
    noise.inputs["Distortion"].default_value = 1.6
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    cloud = map_range(nt, noise.outputs["Fac"], 0.45, 0.75, 0.0, 1.0, loc=(-600, 100),
                      smooth=True)
    lw = node(nt, "ShaderNodeLayerWeight", (-800, -200))
    lw.inputs["Blend"].default_value = 0.4
    rim = map_range(nt, lw.outputs["Facing"], 0.3, 1.0, 0.2, 1.0, loc=(-600, -200))
    alpha = math_node(nt, "MULTIPLY", math_node(nt, "MULTIPLY", cloud, rim, loc=(-400, 0)),
                      alpha_scale, loc=(-200, 0), clamp=True)
    bsdf.inputs["Base Color"].default_value = (0.0, 0.1, 0.45, 1.0)
    bsdf.inputs["Emission Color"].default_value = tuple(tint) + (1.0,)
    bsdf.inputs["Emission Strength"].default_value = emis
    bsdf.inputs["Roughness"].default_value = 0.15
    set_input(nt, bsdf.inputs["Alpha"], alpha)
    mat.surface_render_method = "BLENDED"
    mat.use_transparency_overlap = True
    return mat


def mat_floor(name):
    """液态能量水面：4D Voronoi 裂纹随时间流动 + 反射金属面 + 细胞内深浅变化。

    流动方式（不是 Mantaflow 流体模拟）：
      - 裂纹与云雾纹理用 4D 噪声，W 轴由驱动器按帧推进 → 纹理本身在“沸腾/流动”
      - 整个坐标场沿环向缓慢旋转 → 水流绕着中央圆台打旋
      - 物体上再叠 Wave + Displace 修改器 → 真实的几何起伏
    """
    mat, nt, bsdf, _ = new_material(name)
    tc = node(nt, "ShaderNodeTexCoord", (-1600, 0))
    # 旋流：绕 Z 轴缓慢旋转的坐标场
    swirl = node(nt, "ShaderNodeMapping", (-1400, 0))
    swirl.name = "Flow_Swirl"
    swirl.vector_type = "POINT"
    nt.links.new(tc.outputs["Object"], swirl.inputs["Vector"])
    mapping = node(nt, "ShaderNodeMapping", (-1200, 0))
    mapping.name = "Flow_Scale"
    mapping.inputs["Scale"].default_value = (0.42 / S, 0.42 / S, 0.42 / S)
    nt.links.new(swirl.outputs["Vector"], mapping.inputs["Vector"])
    # 时间轴：驱动 W
    clock = node(nt, "ShaderNodeValue", (-1600, -300))
    clock.name = "Flow_Clock"
    clock.label = "Flow_Clock"
    clock.outputs[0].default_value = 0.0
    vor_edge = node(nt, "ShaderNodeTexVoronoi", (-1000, 200), feature="DISTANCE_TO_EDGE",
                    voronoi_dimensions="4D")
    vor_edge.inputs["Scale"].default_value = 1.0
    nt.links.new(mapping.outputs["Vector"], vor_edge.inputs["Vector"])
    nt.links.new(clock.outputs[0], vor_edge.inputs["W"])
    crack = map_range(nt, vor_edge.outputs["Distance"], 0.0, 0.05, 1.0, 0.0, loc=(-780, 200),
                      smooth=True)
    vor_cell = node(nt, "ShaderNodeTexVoronoi", (-1000, -150), feature="F1",
                    voronoi_dimensions="4D")
    vor_cell.inputs["Scale"].default_value = 1.0
    nt.links.new(mapping.outputs["Vector"], vor_cell.inputs["Vector"])
    nt.links.new(clock.outputs[0], vor_cell.inputs["W"])
    sep = node(nt, "ShaderNodeSeparateColor", (-780, -150))
    nt.links.new(vor_cell.outputs["Color"], sep.inputs[0])
    noise = node(nt, "ShaderNodeTexNoise", (-1000, -450), noise_dimensions="4D")
    noise.inputs["Scale"].default_value = 0.8
    noise.inputs["Detail"].default_value = 3.0
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(clock.outputs[0], noise.inputs["W"])
    patch = map_range(nt, noise.outputs["Fac"], 0.4, 0.72, 0.0, 1.0, loc=(-780, -450),
                      smooth=True)
    crack_lum = math_node(nt, "MULTIPLY", crack, patch, loc=(-560, 100), clamp=True)
    wave = node(nt, "ShaderNodeTexNoise", (-1000, 480), noise_dimensions="4D")
    wave.inputs["Scale"].default_value = 0.3
    wave.inputs["Detail"].default_value = 2.0
    wave.inputs["Distortion"].default_value = 1.4
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    nt.links.new(clock.outputs[0], wave.inputs["W"])
    haze = map_range(nt, wave.outputs["Fac"], 0.42, 0.78, 0.0, 1.0, loc=(-780, 480),
                     smooth=True)
    base_col = mix_color(nt, haze, (0.008, 0.03, 0.26), (0.02, 0.22, 0.75), loc=(-560, 420))
    base_col = mix_color(nt, math_node(nt, "MULTIPLY", sep.outputs[0], 0.4, loc=(-560, -150)),
                         base_col, (0.0, 0.015, 0.14), loc=(-360, 320))
    nt.links.new(base_col, bsdf.inputs["Base Color"])
    emis_col = mix_color(nt, crack_lum, (0.0, 0.015, 0.09), (0.4, 0.92, 1.0), loc=(-360, 60))
    nt.links.new(emis_col, bsdf.inputs["Emission Color"])
    # 裂纹亮度随时间轻微脉动
    pulse = node(nt, "ShaderNodeValue", (-360, -240))
    pulse.name = "Flow_Pulse"
    pulse.label = "Flow_Pulse"
    pulse.outputs[0].default_value = 1.0
    set_input(nt, bsdf.inputs["Emission Strength"],
              math_node(nt, "MULTIPLY",
                        math_node(nt, "ADD",
                                  math_node(nt, "MULTIPLY", crack_lum, 6.5, loc=(-160, 0)),
                                  math_node(nt, "MULTIPLY", haze, 0.35, loc=(-160, 140)),
                                  loc=(40, 60)),
                        pulse.outputs[0], loc=(180, 0)))
    bsdf.inputs["Metallic"].default_value = 0.9
    bsdf.inputs["Roughness"].default_value = 0.05
    return mat


def mat_holo(name):
    """全息板：带扫描线与边缘亮框的半透明发光面。"""
    mat, nt, bsdf, _ = new_material(name)
    tc = node(nt, "ShaderNodeTexCoord", (-1000, 0))
    sep = node(nt, "ShaderNodeSeparateXYZ", (-800, 0))
    nt.links.new(tc.outputs["UV"], sep.inputs[0])
    lines = math_node(nt, "FRACT", math_node(nt, "MULTIPLY", sep.outputs[1], 22.0, loc=(-620, 80)),
                      loc=(-440, 80))
    scan = map_range(nt, lines, 0.0, 0.5, 1.0, 0.6, loc=(-260, 80))
    ex = math_node(nt, "MINIMUM", sep.outputs[0],
                   math_node(nt, "SUBTRACT", 1.0, sep.outputs[0], loc=(-620, -120)),
                   loc=(-440, -120))
    ey = math_node(nt, "MINIMUM", sep.outputs[1],
                   math_node(nt, "SUBTRACT", 1.0, sep.outputs[1], loc=(-620, -280)),
                   loc=(-440, -280))
    edge = map_range(nt, math_node(nt, "MINIMUM", ex, ey, loc=(-260, -200)),
                     0.0, 0.07, 1.7, 1.0, loc=(-80, -200))
    lum = math_node(nt, "MULTIPLY", scan, edge, loc=(100, 0))
    bsdf.inputs["Base Color"].default_value = (0.2, 0.8, 1.0, 1.0)
    bsdf.inputs["Emission Color"].default_value = (0.3, 0.88, 1.0, 1.0)
    set_input(nt, bsdf.inputs["Emission Strength"],
              math_node(nt, "MULTIPLY", lum, 3.2, loc=(280, 0)))
    set_input(nt, bsdf.inputs["Alpha"],
              math_node(nt, "MULTIPLY", lum, 0.6, loc=(280, -160), clamp=True))
    bsdf.inputs["Roughness"].default_value = 0.1
    mat.surface_render_method = "BLENDED"
    mat.use_transparency_overlap = True
    return mat


def mat_panel_metal(name):
    """圆台/外圈矮墙的浅青蓝金属面板，带扇区分缝与环缝。"""
    mat, nt, bsdf, _ = new_material(name)
    tc = node(nt, "ShaderNodeTexCoord", (-900, 0))
    sep = node(nt, "ShaderNodeSeparateXYZ", (-700, 0))
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    ang = math_node(nt, "ARCTAN2", sep.outputs[1], sep.outputs[0], loc=(-500, 160))
    sect = math_node(nt, "FRACT", math_node(nt, "MULTIPLY", ang, 6.0 / math.pi, loc=(-340, 160)),
                     loc=(-180, 160))
    seam_a = map_range(nt, math_node(nt, "ABSOLUTE",
                                     math_node(nt, "SUBTRACT", sect, 0.5, loc=(-20, 160)),
                                     loc=(140, 160)), 0.47, 0.5, 0.0, 1.0, loc=(300, 160))
    rad = math_node(nt, "SQRT", math_node(nt, "ADD",
                                          math_node(nt, "MULTIPLY", sep.outputs[0],
                                                    sep.outputs[0], loc=(-500, -100)),
                                          math_node(nt, "MULTIPLY", sep.outputs[1],
                                                    sep.outputs[1], loc=(-500, -220)),
                                          loc=(-340, -160)), loc=(-180, -160))
    ring = math_node(nt, "FRACT", math_node(nt, "MULTIPLY", rad, 0.6, loc=(-20, -160)),
                     loc=(140, -160))
    seam_r = map_range(nt, math_node(nt, "ABSOLUTE",
                                     math_node(nt, "SUBTRACT", ring, 0.5, loc=(300, -160)),
                                     loc=(460, -160)), 0.46, 0.5, 0.0, 1.0, loc=(620, -160))
    seam = math_node(nt, "MAXIMUM", seam_a, seam_r, loc=(780, 0), clamp=True)
    base = mix_color(nt, seam, (0.10, 0.36, 0.78), (0.008, 0.03, 0.16), loc=(940, 120))
    nt.links.new(base, bsdf.inputs["Base Color"])
    emis = mix_color(nt, seam, (0.08, 0.4, 0.9), (0.0, 0.04, 0.25), loc=(940, -120))
    nt.links.new(emis, bsdf.inputs["Emission Color"])
    set_input(nt, bsdf.inputs["Emission Strength"], 0.3)
    bsdf.inputs["Metallic"].default_value = 0.85
    bsdf.inputs["Roughness"].default_value = 0.14
    return mat


def mat_emblem(name, icon_path):
    """地面徽纹：用户图标贴图，Alpha 作遮罩，图形本身压暗成深色印记。"""
    mat, nt, bsdf, _ = new_material(name)
    img = bpy.data.images.load(icon_path)
    tex = node(nt, "ShaderNodeTexImage", (-500, 0))
    tex.image = img
    tex.extension = "CLIP"
    bsdf.inputs["Base Color"].default_value = (0.0, 0.01, 0.07, 1.0)
    bsdf.inputs["Emission Color"].default_value = (0.0, 0.02, 0.12, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 0.2
    bsdf.inputs["Roughness"].default_value = 0.25
    bsdf.inputs["Metallic"].default_value = 0.6
    set_input(nt, bsdf.inputs["Alpha"], tex.outputs["Alpha"])
    mat.surface_render_method = "BLENDED"
    return mat

# ---------------------------------------------------------------- 几何
def in_door(ang_deg, z0, z1):
    """判断某段圆弧/高度是否落在入口门洞内。"""
    d = (ang_deg - DOOR_CENTER + 180.0) % 360.0 - 180.0
    return abs(d) < DOOR_HALF and z0 < DOOR_TOP


def door_span(ang_deg):
    """门洞在给定角度处允许的最大高度（门洞内为 0，门外无限制）。"""
    d = (ang_deg - DOOR_CENTER + 180.0) % 360.0 - 180.0
    return abs(d) < DOOR_HALF


def build_wall(coll, mat_slat_wall, mat_dark, mat_frame, mat_glow):
    # 背衬碗：在门洞处断开（门洞范围留空，敞开到外部）
    prof_full = [(FLOOR_R + WALL_BACK, 0.0)]
    for (R, z0, z1) in TIERS:
        prof_full.append((R + WALL_BACK, z0))
        prof_full.append((R + WALL_BACK, z1))
    a0 = DOOR_CENTER + DOOR_HALF
    a1 = DOOR_CENTER - DOOR_HALF + 360.0
    revolve_object("Wall_Backing", prof_full, coll, mat_dark, a0, a1, seg=128,
                   smooth=False, closed_profile=False)
    # 门洞顶以上的背衬（门楣以上部分仍保留）
    prof_top = [(R + WALL_BACK, z) for (R, z0, z1) in TIERS for z in (z0, z1) if z >= DOOR_TOP]
    if len(prof_top) >= 2:
        revolve_object("Wall_Backing_OverDoor", prof_top, coll, mat_dark, a0, a1, seg=128,
                       smooth=False, closed_profile=False)
    # 外壳：给阶梯碗包一层有厚度的外皮 + 顶盖，让模型从外面看是闭合实体
    r_out = TIERS[0][0] + WALL_BACK + WALL_SHELL
    z_top = TIERS[-1][2]
    r_top = TIERS[-1][0] + WALL_BACK
    shell_prof = [(r_out, -0.6 * S), (r_out, z_top + 0.6 * S),
                  (r_top, z_top + 0.6 * S), (r_top, z_top - 0.2 * S)]
    revolve_object("Wall_Outer_Shell", shell_prof, coll, mat_dark, a0, a1, seg=128,
                   smooth=False, closed_profile=False)
    # 顶盖：封住碗口（门洞上方也封）
    revolve_object("Wall_Top_Cap",
                   [(0.0, z_top + 0.6 * S), (r_out, z_top + 0.6 * S)],
                   coll, mat_dark, seg=96, smooth=False, closed_profile=False)
    # 条纹板条：每层按圆周分列，逐列随机出挑深度与亮度
    # 门洞处理：先把每层在门洞边界处切开，边界内的段整段丢弃（门洞顶以上的保留），
    # 这样门洞两侧是整齐的竖直边，不会出现半截板条。
    b = Builder()
    d_lo = DOOR_CENTER - DOOR_HALF
    d_hi = DOOR_CENTER + DOOR_HALF
    for ti, (R, z0, z1) in enumerate(TIERS):
        ncol = max(18, 44 - ti * 2)
        for ci in range(ncol):
            c0 = 360.0 * ci / ncol
            c1 = 360.0 * (ci + 1) / ncol
            nsub = RNG.choice([1, 2, 2, 3])
            cuts = [c0]
            for k in range(1, nsub):
                cuts.append(c0 + (c1 - c0) * (k + RNG.uniform(-0.22, 0.22)) / nsub)
            cuts.append(c1)
            for k in range(nsub):
                s0, s1 = cuts[k], cuts[k + 1]
                mid_deg = (s0 + s1) / 2.0
                mid = math.radians(mid_deg)
                depth = RNG.choice([0.0, 0.4, 0.9, 1.4, 2.0]) * S
                width = 2.0 * R * math.tan(math.radians((s1 - s0) / 2.0)) + 0.05
                thick = depth + WALL_BACK
                rc = R + WALL_BACK - thick / 2.0
                m = Matrix.Rotation(mid, 4, "Z") @ Matrix.Translation((rc, 0.0, 0.0))
                u = RNG.choice([0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0])
                phase = RNG.uniform(0.0, 1.0)
                # 与门洞的相对位置（把角度规范到 0–360）
                lo = s0 % 360.0
                hi = s1 % 360.0
                if hi < lo:
                    hi += 360.0
                # 该段是否与门洞 [d_lo, d_hi] 相交
                overlaps = not (hi <= d_lo or lo >= d_hi)
                if not overlaps:
                    b.box(m, thick, width, (z1 - z0) - 0.05, u=u, phase=phase, z0=z0 + 0.025)
                    continue
                # 相交：门洞顶以下的整段不要；门洞顶以上的部分保留
                if z1 <= DOOR_TOP:
                    continue
                zb = max(z0, DOOR_TOP)
                b.box(m, thick, width, (z1 - zb) - 0.05, u=u, phase=phase, z0=zb + 0.025)
    slats = b.emit("Wall_Slats", coll, mat_slat_wall)
    # 门框：两根高门柱 + 顶部横梁 + 发光轮廓
    frame = Builder()
    glow = Builder()
    for side in (-1.0, 1.0):
        ang = math.radians(DOOR_CENTER + side * DOOR_HALF)
        rp = FLOOR_R + 0.2 * S
        m = Matrix.Rotation(ang, 4, "Z") @ Matrix.Translation((rp, 0.0, 0.0))
        frame.box(m, 2.0 * S, 1.5 * S, DOOR_TOP + 1.6 * S, u=1.0, z0=0.0)
        mg = Matrix.Rotation(ang, 4, "Z") @ Matrix.Translation((rp - 1.04 * S, 0.0, 0.0))
        glow.box(mg, 0.1 * S, 0.7 * S, DOOR_TOP + 1.3 * S, u=1.0, z0=0.2)
    # 门楣横梁（沿弧线）
    a0 = DOOR_CENTER - DOOR_HALF - 1.5
    a1 = DOOR_CENTER + DOOR_HALF + 1.5
    r_in, r_out2 = FLOOR_R - 1.4 * S, FLOOR_R + 1.4 * S
    verts, faces = revolve([(r_in, DOOR_TOP - 0.4 * S), (r_in, DOOR_TOP + 1.6 * S),
                            (r_out2, DOOR_TOP + 1.6 * S), (r_out2, DOOR_TOP - 0.4 * S)],
                           a0, a1, seg=24, closed_profile=True)
    me = bpy.data.meshes.new("Door_Lintel")
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(mat_frame)
    ob = bpy.data.objects.new("Door_Lintel", me)
    coll.objects.link(ob)
    revolve_object("Door_Lintel_Glow",
                   [(r_in - 0.06 * S, DOOR_TOP + 0.1 * S), (r_in - 0.06 * S, DOOR_TOP + 0.45 * S)],
                   coll, mat_glow, a0, a1, seg=24, smooth=False, closed_profile=False)
    frame.emit("Door_Pillars", coll, mat_frame)
    glow.emit("Door_Pillar_Glow", coll, mat_glow)
    return slats


def build_floor(coll, mats):
    # 水面：细分圆盘，供波动位移使用
    rings, seg = 48, 128
    verts = [(0.0, 0.0, 0.0)]
    for ri in range(1, rings + 1):
        r = FLOOR_R * ri / rings
        for si in range(seg):
            a = 2.0 * math.pi * si / seg
            verts.append((r * math.cos(a), r * math.sin(a), 0.0))
    faces = []
    for si in range(seg):
        faces.append((0, 1 + si, 1 + (si + 1) % seg))
    for ri in range(rings - 1):
        base = 1 + ri * seg
        nxt = base + seg
        for si in range(seg):
            s2 = (si + 1) % seg
            faces.append((base + si, nxt + si, nxt + s2, base + s2))
    me = bpy.data.meshes.new("Chamber_Floor")
    me.from_pydata(verts, [], faces)
    me.update()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mats["floor"])
    ob = bpy.data.objects.new("Chamber_Floor", me)
    coll.objects.link(ob)
    # 外圈矮墙：在门洞处断开
    a0 = DOOR_CENTER + DOOR_HALF
    a1 = DOOR_CENTER - DOOR_HALF + 360.0
    revolve_object("Floor_Curb",
                   [(FLOOR_R - 1.6 * S, 0.0), (FLOOR_R - 1.6 * S, 0.55 * S),
                    (FLOOR_R - 0.9 * S, 0.55 * S), (FLOOR_R - 0.9 * S, 0.0)],
                   coll, mats["panel"], a0, a1, seg=128, smooth=False)
    # 底座：给整个场地一个闭合的厚底，从外面看是实体
    revolve_object("Ground_Slab",
                   [(0.0, -0.6 * S), (FLOOR_R + WALL_BACK + WALL_SHELL, -0.6 * S),
                    (FLOOR_R + WALL_BACK + WALL_SHELL, -0.02)],
                   coll, mats["dark"], seg=128, smooth=False, closed_profile=False)
    return ob


def build_dais(coll, mats):
    revolve_object("Dais_Outer",
                   [(DAIS_INNER_R, 0.0), (DAIS_INNER_R, 0.28 * S),
                    (DAIS_INNER_R + 0.35 * S, 0.46 * S),
                    (DAIS_OUTER_R - 0.9 * S, 0.46 * S), (DAIS_OUTER_R - 0.6 * S, 0.85 * S),
                    (DAIS_OUTER_R, 0.85 * S), (DAIS_OUTER_R, 0.0)],
                   coll, mats["panel"], seg=192)
    revolve_object("Dais_Outer_Glow",
                   [(DAIS_INNER_R + 0.03 * S, 0.29 * S), (DAIS_INNER_R + 0.2 * S, 0.47 * S)],
                   coll, mats["glow"], seg=192, smooth=False, closed_profile=False)
    revolve_object("Dais_Center",
                   [(0.0, 0.95 * S), (PEDESTAL_R - 0.45 * S, 0.95 * S),
                    (PEDESTAL_R, 0.62 * S), (PEDESTAL_R, 0.0)],
                   coll, mats["panel"], seg=128)
    revolve_object("Dais_Center_Glow",
                   [(PEDESTAL_R - 1.0 * S, 0.965 * S), (PEDESTAL_R - 0.5 * S, 0.965 * S)],
                   coll, mats["glow"], seg=128, smooth=False, closed_profile=False)
    revolve_object("Dais_Core",
                   [(0.0, 0.97 * S), (0.8 * S, 0.97 * S)],
                   coll, mats["glow"], seg=64, smooth=False, closed_profile=False)


def build_walkway(coll, mats):
    # 步道从圆台一直延伸穿过门洞到门外
    y0, y1 = -(FLOOR_R + 5.0 * S), WALKWAY_Y1
    yc = (y0 + y1) / 2.0
    length = y1 - y0
    b = Builder()
    b.box(Matrix.Translation((0.0, yc, 0.0)), WALKWAY_HALF * 2.0, length, 0.16 * S, u=1.0)
    b.emit("Walkway_Base", coll, mats["walk"])
    for side, name in ((-1.0, "L"), (1.0, "R")):
        cb = Builder()
        cb.box(Matrix.Translation((side * (WALKWAY_HALF + 0.28 * S), yc, 0.0)), 0.56 * S,
               length, 0.66 * S, u=1.0)
        cb.emit(f"Walkway_Curb_{name}", coll, mats["curb"])
        gb = Builder()
        gb.box(Matrix.Translation((side * (WALKWAY_HALF - 0.05 * S), yc, 0.0)), 0.07 * S,
               length - 0.1, 0.03 * S, u=1.0, z0=0.16 * S)
        gb.emit(f"Walkway_Glow_{name}", coll, mats["glow"])
    # 地面徽纹：图标 Alpha 作遮罩
    w, h = 2.3 * S, 1.73 * S
    yc2 = -17.4 * S
    eb = Builder()
    eb.quad([(-w / 2, yc2 - h / 2, 0.17 * S), (w / 2, yc2 - h / 2, 0.17 * S),
             (w / 2, yc2 + h / 2, 0.17 * S), (-w / 2, yc2 + h / 2, 0.17 * S)],
            [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)])
    eb.emit("Floor_Emblem", coll, mats["emblem"])


def build_orb(coll, mats):
    core = sphere_object("CHALDEAS_Core", ORB_RADIUS * 0.84, coll, mats["orb_core"],
                         seg=96, rings=48)
    core.location = ORB_CENTER
    shell = sphere_object("CHALDEAS_Shell", ORB_RADIUS, coll, mats["orb_shell"],
                          seg=96, rings=48)
    shell.location = ORB_CENTER
    halo = sphere_object("CHALDEAS_Halo", ORB_RADIUS * 1.25, coll, mats["orb_halo"],
                         seg=64, rings=32)
    halo.location = ORB_CENTER
    # 左上白色高光片（贴球面朝相机）
    hb = Builder()
    dirv = Vector((-0.52, -0.72, 0.46)).normalized()
    up = Vector((0.0, 0.0, 1.0))
    side = dirv.cross(up).normalized()
    upv = side.cross(dirv).normalized()
    c = ORB_CENTER + dirv * (ORB_RADIUS * 1.02)
    hw, hh = 0.2, 0.62
    hb.quad([c - side * hw - upv * hh, c + side * hw - upv * hh,
             c + side * hw + upv * hh, c - side * hw + upv * hh],
            [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)])
    hb.emit("CHALDEAS_Highlight", coll, mats["highlight"])


def build_rings(coll, mat_ring_dark):
    """三道环：半径错开、绕各自法线自转，环心略高于球心，避免互相穿模。"""
    for (name, R, w, t, tilt, azim) in RINGS:
        c = 0.04
        prof = [(R - w / 2 + c, -t / 2), (R + w / 2 - c, -t / 2),
                (R + w / 2, -t / 2 + c), (R + w / 2, t / 2 - c),
                (R + w / 2 - c, t / 2), (R - w / 2 + c, t / 2),
                (R - w / 2, t / 2 - c), (R - w / 2, -t / 2 + c)]
        ob = revolve_object(name, prof, coll, mat_ring_dark, seg=192, smooth=True,
                            sharp_angle=30.0)
        ob.location = RING_CENTER
        ob.rotation_mode = "XYZ"
        ob.rotation_euler = (math.radians(tilt), 0.0, math.radians(azim))


def build_panels(coll, mat_holo_panel):
    """全息板：沿半径 12.5 m 的圆环绕球体悬浮，法线朝向球心。"""
    for idx, (ang, z, w, h, yaw, lean) in enumerate(PANELS, start=1):
        a = math.radians(ang)
        pos = Vector((PANEL_RADIUS * math.cos(a), PANEL_RADIUS * math.sin(a), z))
        n = (Vector((ORB_CENTER.x, ORB_CENTER.y, z)) - pos).normalized()   # 朝球心轴
        n = Matrix.Rotation(math.radians(yaw), 3, "Z") @ n
        upw = Vector((0.0, 0.0, 1.0))
        tl = math.radians(lean)
        up2 = upw * math.cos(tl) + n * math.sin(tl)
        n2 = n * math.cos(tl) - upw * math.sin(tl)
        xaxis = up2.cross(n2).normalized()
        m = Matrix((xaxis, up2, n2)).transposed().to_4x4()
        m.translation = pos
        pb = Builder()
        pb.quad([m @ Vector((-w / 2, -h / 2, 0.0)), m @ Vector((w / 2, -h / 2, 0.0)),
                 m @ Vector((w / 2, h / 2, 0.0)), m @ Vector((-w / 2, h / 2, 0.0))],
                [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)])
        pb.emit(f"HoloDisplay_{idx:02d}", coll, mat_holo_panel)


# ---------------------------------------------------------------- 灯光/相机/渲染
def add_light(name, kind, loc, energy, color, coll, size=4.0, target=None, radius=1.0):
    data = bpy.data.lights.new(name, kind)
    data.energy = energy
    data.color = color
    if kind == "AREA":
        data.size = size
    elif kind == "POINT":
        data.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, data)
    ob.location = loc
    coll.objects.link(ob)
    if target is not None:
        d = Vector(target) - Vector(loc)
        ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return ob


def build_lights(coll):
    add_light("Light_Orb", "POINT", ORB_CENTER, 9000.0, (0.25, 0.7, 1.0), coll, radius=2.0)
    add_light("Light_Key_Front", "AREA", (0.0, -18.0 * S, 18.0 * S), 5000.0 * S * S,
              (0.45, 0.75, 1.0), coll, size=14.0 * S, target=(0.0, 0.0, 6.0 * S))
    add_light("Light_Fill_L", "AREA", (-18.0 * S, -9.0 * S, 12.0 * S), 3200.0 * S * S,
              (0.3, 0.6, 1.0), coll, size=11.0 * S, target=(0.0, 0.0, 7.0 * S))
    add_light("Light_Fill_R", "AREA", (18.0 * S, -9.0 * S, 12.0 * S), 3200.0 * S * S,
              (0.3, 0.6, 1.0), coll, size=11.0 * S, target=(0.0, 0.0, 7.0 * S))
    add_light("Light_Top", "AREA", (0.0, 0.0, 34.0 * S), 4000.0 * S * S, (0.35, 0.65, 1.0),
              coll, size=14.0 * S, target=(0.0, 0.0, 0.0))
    add_light("Light_Floor_Front", "AREA", (0.0, -21.0 * S, 6.0 * S), 1500.0 * S * S,
              (0.3, 0.7, 1.0), coll, size=9.0 * S, target=(0.0, -9.0 * S, 0.0))


def build_camera(sc, coll, name="Camera_Main", pos=None, pitch=None, lens=None):
    data = bpy.data.cameras.new(name)
    data.lens = lens if lens is not None else CAM_LENS
    data.sensor_width = 36.0
    data.sensor_fit = "HORIZONTAL"
    data.clip_start = 0.1
    data.clip_end = 400.0
    cam = bpy.data.objects.new(name, data)
    cam.location = pos if pos is not None else CAM_POS
    cam.rotation_mode = "XYZ"
    p = pitch if pitch is not None else CAM_PITCH
    cam.rotation_euler = (math.radians(90.0 + p), 0.0, 0.0)
    coll.objects.link(cam)
    sc.camera = cam
    return cam


def setup_world(sc):
    world = bpy.data.worlds.new("World")
    sc.world = world
    if world.node_tree is None:
        world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg is None:
        bg = nt.nodes.new("ShaderNodeBackground")
        out = nt.nodes.new("ShaderNodeOutputWorld")
        nt.links.new(bg.outputs[0], out.inputs["Surface"])
    bg.inputs[0].default_value = (0.002, 0.008, 0.03, 1.0)
    bg.inputs[1].default_value = 0.3


def setup_compositor(sc):
    tree = bpy.data.node_groups.new("Compositing", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layers = tree.nodes.new("CompositorNodeRLayers")
    layers.location = (0, 0)
    glare = tree.nodes.new("CompositorNodeGlare")
    glare.location = (250, 0)
    glare.inputs["Type"].default_value = "Fog Glow"
    glare.inputs["Quality"].default_value = "High"
    glare.inputs["Threshold"].default_value = 1.3
    glare.inputs["Strength"].default_value = 0.4
    glare.inputs["Size"].default_value = 0.5
    out = tree.nodes.new("NodeGroupOutput")
    out.location = (500, 0)
    tree.links.new(layers.outputs[0], glare.inputs["Image"])
    tree.links.new(glare.outputs[0], out.inputs[0])
    sc.compositing_node_group = tree
    sc.render.use_compositing = True


def setup_render(sc, mode):
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1170
    sc.render.resolution_percentage = 50 if mode == "preview" else 100
    if mode == "anim":
        # H.264 要求宽高均为偶数；用 1280×780 保持 1.641 比例
        sc.render.resolution_x = 1280
        sc.render.resolution_y = 780
        sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.film_transparent = False
    sc.eevee.taa_render_samples = 32 if mode == "anim" else (
        48 if mode == "preview" else 128)
    sc.eevee.use_raytracing = True
    sc.eevee.ray_tracing_method = "SCREEN"
    sc.eevee.use_shadows = True
    sc.eevee.shadow_pool_size = "1024"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "Medium High Contrast"
    sc.view_settings.exposure = -0.45
    sc.view_settings.gamma = 1.0
    sc.render.fps = 24
    sc.frame_start = 1
    sc.frame_end = 192


# ---------------------------------------------------------------- 动画
def add_driver(id_data, path, expr, index=-1):
    fc = id_data.driver_add(path, index) if index >= 0 else id_data.driver_add(path)
    fc.driver.type = "SCRIPTED"
    fc.driver.expression = expr
    return fc


def animate_floor(floor_ob, mat_floor_obj):
    """水面流动：纹理时间轴 + 旋流 + 几何起伏。"""
    nt = mat_floor_obj.node_tree
    # W 轴推进（4D 纹理的“沸腾”）
    add_driver(nt, 'nodes["Flow_Clock"].outputs[0].default_value', "frame*0.012")
    # 裂纹亮度脉动
    add_driver(nt, 'nodes["Flow_Pulse"].outputs[0].default_value',
               "1.0 + 0.18*sin(frame*0.11)")
    # 坐标场绕 Z 缓慢旋转（水流绕圆台打旋）
    add_driver(nt, 'nodes["Flow_Swirl"].inputs[2].default_value', "frame*0.0042", index=2)
    # 几何起伏：环形波纹（Wave）+ 噪声置换（Displace）
    w = floor_ob.modifiers.new("Surface_Wave", "WAVE")
    w.use_x = True
    w.use_y = True
    w.use_cyclic = True
    w.height = 0.07
    w.width = 3.2
    w.narrowness = 1.1
    w.speed = 0.12
    w.time_offset = -40.0
    w.start_position_x = 0.0
    w.start_position_y = 0.0
    tex = bpy.data.textures.new("Surface_Noise", "CLOUDS")
    tex.noise_scale = 5.5
    tex.noise_depth = 2
    d = floor_ob.modifiers.new("Surface_Displace", "DISPLACE")
    d.texture = tex
    d.texture_coords = "OBJECT"
    d.direction = "Z"
    d.mid_level = 0.5
    d.strength = 0.16
    # 让置换纹理随时间平移，产生持续起伏
    ctrl = bpy.data.objects.new("Surface_Flow_Ctrl", None)
    ctrl.empty_display_size = 0.3
    bpy.context.scene.collection.objects.link(ctrl)
    d.texture_coords_object = ctrl
    add_driver(ctrl, "location", "frame*0.035", index=0)
    add_driver(ctrl, "location", "frame*0.022", index=1)
    return ctrl


def animate_scene(sc, mats):
    """轨道环自转、球体与面板呼吸、面板浮动。"""
    for name, speed in (("Orbit_Ring_A", 0.0060), ("Orbit_Ring_B", -0.0045),
                        ("Orbit_Ring_C", 0.0080)):
        ob = bpy.data.objects.get(name)
        if ob is None:
            continue
        base = ob.rotation_euler[2]
        add_driver(ob, "rotation_euler", f"{base:.6f} + frame*{speed}", index=2)
    # 球体内核自转
    core = bpy.data.objects.get("CHALDEAS_Core")
    if core is not None:
        add_driver(core, "rotation_euler", "frame*0.010", index=2)
    # 球体发光呼吸
    orb_nt = mats["orb_core"].node_tree
    for n in orb_nt.nodes:
        if n.type == "BSDF_PRINCIPLED":
            add_driver(orb_nt, f'nodes["{n.name}"].inputs["Emission Strength"].default_value',
                       "2.9 + 0.45*sin(frame*0.09)")
            break
    # 全息板上下浮动 + 亮度呼吸
    for i in range(1, PANEL_COUNT + 1):
        ob = bpy.data.objects.get(f"HoloDisplay_{i:02d}")
        if ob is None:
            continue
        base_z = ob.location[2]
        add_driver(ob, "location", f"{base_z:.4f} + 0.18*sin(frame*0.06 + {i * 1.3:.3f})",
                   index=2)
    holo_nt = mats["holo"].node_tree
    for n in holo_nt.nodes:
        if n.type == "MATH" and n.operation == "MULTIPLY" and abs(n.location[0] - 280) < 1 \
                and abs(n.location[1]) < 1:
            add_driver(holo_nt, f'nodes["{n.name}"].inputs[1].default_value',
                       "3.2 + 0.5*sin(frame*0.08)")
            break


def render_animation(sc, out_mp4, seconds=8):
    """Eevee + 合成器可直接出 MP4（Blender 5.2 用 media_type 切换）。"""
    sc.render.image_settings.media_type = "VIDEO"
    sc.render.ffmpeg.format = "MPEG4"
    sc.render.ffmpeg.codec = "H264"
    sc.render.ffmpeg.constant_rate_factor = "HIGH"
    sc.render.ffmpeg.ffmpeg_preset = "GOOD"
    sc.render.filepath = out_mp4
    bpy.ops.render.render(animation=True)
    print("ANIMATED", out_mp4)


# ---------------------------------------------------------------- 主流程
def main():
    sc = reset_scene()
    c_orb = get_collection("CHALDEAS")
    c_arch = get_collection("ARCHITECTURE")
    c_light = get_collection("LIGHTS")
    c_cam = get_collection("CAMERAS")

    mats = {
        "slat": mat_slat("MAT_Wall_Slat"),
        "dark": mat_plain("MAT_Wall_Dark", (0.004, 0.014, 0.07), emis=0.12,
                           emis_col=(0.01, 0.08, 0.35), rough=0.55, metal=0.3),
        "floor": mat_floor("MAT_Floor"),
        "panel": mat_panel_metal("MAT_Panel_Metal"),
        "glow": mat_plain("MAT_Glow_Cyan", (0.0, 0.3, 0.8), emis=3.0,
                          emis_col=(0.2, 0.8, 1.0), rough=0.3),
        "walk": mat_plain("MAT_Walkway", (0.05, 0.24, 0.62), emis=0.28,
                          emis_col=(0.05, 0.32, 0.9), rough=0.08, metal=0.85),
        "curb": mat_plain("MAT_Curb", (0.008, 0.025, 0.11), rough=0.28, metal=0.85),
        "emblem": mat_emblem("MAT_Emblem", REF_ICON),
        "orb_core": mat_orb_core("MAT_Orb_Core"),
        "orb_shell": mat_orb_shell("MAT_Orb_Shell", alpha_scale=0.22, emis=0.5),
        "orb_halo": mat_orb_shell("MAT_Orb_Halo", alpha_scale=0.14, emis=0.8,
                                  tint=(0.2, 0.7, 1.0)),
        "highlight": mat_plain("MAT_Orb_Highlight", (1.0, 1.0, 1.0), emis=3.0,
                               emis_col=(0.9, 0.98, 1.0), rough=0.2),
        "ring": mat_ring("MAT_Ring_Dark"),
        "holo": mat_holo("MAT_Holo"),
        "frame": mat_plain("MAT_Door_Frame", (0.01, 0.05, 0.22), emis=0.25,
                            emis_col=(0.03, 0.22, 0.8), rough=0.28, metal=0.85),
    }

    build_wall(c_arch, mats["slat"], mats["dark"], mats["frame"], mats["glow"])
    floor_ob = build_floor(c_arch, mats)
    build_dais(c_arch, mats)
    build_walkway(c_arch, mats)
    build_orb(c_orb, mats)
    build_rings(c_orb, mats["ring"])
    build_panels(c_orb, mats["holo"])
    build_lights(c_light)
    build_camera(sc, c_cam)
    setup_world(sc)
    setup_compositor(sc)
    setup_render(sc, MODE)
    animate_floor(floor_ob, mats["floor"])
    animate_scene(sc, mats)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("SAVED", BLEND_PATH)
    print("OBJECTS", len(bpy.data.objects), "MESHES", len(bpy.data.meshes))

    if MODE == "preview":
        sc.frame_set(1)
        out = os.path.join(ROOT, "renders", "preview.png")
        sc.render.filepath = out
        bpy.ops.render.render(write_still=True)
        print("RENDERED", out)
        # 入口视角：站在门外看门洞
        cam2 = build_camera(sc, c_cam, name="Camera_Entry",
                            pos=Vector((0.0, -52.0 * S, 9.0 * S)), pitch=6.0, lens=24.0)
        sc.camera = cam2
        out2 = os.path.join(ROOT, "renders", "preview_entry.png")
        sc.render.filepath = out2
        bpy.ops.render.render(write_still=True)
        print("RENDERED", out2)
        sc.camera = bpy.data.objects["Camera_Main"]
    elif MODE == "final":
        sc.frame_set(1)
        out = os.path.join(ROOT, "renders", "final_main.png")
        sc.render.filepath = out
        bpy.ops.render.render(write_still=True)
        print("RENDERED", out)
        # 入口视角：站在门外看门洞
        cam2 = build_camera(sc, c_cam, name="Camera_Entry",
                            pos=Vector((0.0, -52.0 * S, 9.0 * S)), pitch=6.0, lens=24.0)
        sc.camera = cam2
        out2 = os.path.join(ROOT, "renders", "final_entry.png")
        sc.render.filepath = out2
        bpy.ops.render.render(write_still=True)
        print("RENDERED", out2)
        sc.camera = bpy.data.objects["Camera_Main"]
    elif MODE == "anim":
        render_animation(sc, os.path.join(ROOT, "renders", "迦勒底亚斯_v2_水面流动.mp4"))


if __name__ == "__main__":
    main()
