# -*- coding: utf-8 -*-
"""把 v2 工程导出给网页用。

输出（web/assets/）：
  model.json   场景清单：对象、材质名、变换、缓冲区偏移
  model.bin    紧凑二进制：position / normal / uv / index
  emblem.png   地面徽纹贴图

网页端按材质名重建 shader（Blender 的节点材质不导出）。
用法：
  blender.exe -b 迦勒底亚斯_v2.blend --python export_web.py
"""
import bpy
import json
import os
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets")
os.makedirs(OUT, exist_ok=True)

# 需要导出的网格对象（跳过渲染辅助与空物体）
SKIP = {"Surface_Flow_Ctrl"}
# 网格太密的水面单独处理：网页用自己的 shader，不需要导出细分
FLOOR_NAME = "Chamber_Floor"

manifest = {"objects": [], "materials": {}, "meta": {}}
chunks = []
offset = 0


def add_buffer(data: bytes):
    global offset
    pad = (-offset) % 4
    if pad:
        chunks.append(b"\x00" * pad)
        offset += pad
    start = offset
    chunks.append(data)
    offset += len(data)
    return start


for ob in bpy.data.objects:
    if ob.type != "MESH" or ob.name in SKIP:
        continue
    if ob.name == FLOOR_NAME:
        # 只记录参数，网页生成水面
        manifest["meta"]["floor"] = {
            "radius": max(v.co.x for v in ob.data.vertices),
        }
        continue
    me = ob.data
    me.calc_loop_triangles()
    n_loop = len(me.loops)
    if n_loop == 0:
        continue
    # 展开为逐顶点数组。顶点用「对象局部坐标」，世界矩阵单独导出：
    # 这样网页端可以让轨道环绕自身法线自转（倾斜姿态不烘进顶点）。
    pos = bytearray()
    nor = bytearray()
    uv = bytearray()
    uvl = me.uv_layers.active
    mat_world = ob.matrix_world
    for loop in me.loops:
        v = me.vertices[loop.vertex_index]
        p = v.co
        n = v.normal.normalized()
        pos += struct.pack("<3f", p.x, p.y, p.z)
        nor += struct.pack("<3f", n.x, n.y, n.z)
        if uvl is not None:
            u = uvl.data[loop.index].uv
            uv += struct.pack("<2f", u.x, u.y)
        else:
            uv += struct.pack("<2f", 0.0, 0.0)
    idx = bytearray()
    for tri in me.loop_triangles:
        idx += struct.pack("<3I", tri.loops[0], tri.loops[1], tri.loops[2])
    entry = {
        "name": ob.name,
        "material": me.materials[0].name if me.materials else None,
        "vertexCount": n_loop,
        "indexCount": len(me.loop_triangles) * 3,
        "pos": add_buffer(bytes(pos)),
        "nor": add_buffer(bytes(nor)),
        "uv": add_buffer(bytes(uv)),
        "idx": add_buffer(bytes(idx)),
        # 世界矩阵（Blender 空间，行主序 4x4）
        "matrix": [list(r) for r in mat_world],
        "location": list(ob.location),
        "rotation": list(ob.rotation_euler),
        "pivot": [mat_world.translation.x, mat_world.translation.y,
                  mat_world.translation.z],
    }
    manifest["objects"].append(entry)

# 材质参数（只导出网页需要的数值）
for m in bpy.data.materials:
    if not m.node_tree:
        continue
    bsdf = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        continue
    def val(name, default):
        s = bsdf.inputs.get(name)
        if s is None:
            return default
        v = s.default_value
        try:
            return [round(float(x), 5) for x in v]
        except TypeError:
            return round(float(v), 5)
    manifest["materials"][m.name] = {
        "base": val("Base Color", [0.5, 0.5, 0.5, 1.0])[:3],
        "emission": val("Emission Color", [0, 0, 0, 1])[:3],
        "emissionStrength": val("Emission Strength", 0.0),
        "roughness": val("Roughness", 0.5),
        "metallic": val("Metallic", 0.0),
    }

# 场景关键参数
sc = bpy.context.scene
manifest["meta"]["stripeFreq"] = 1.6 / 2.0
manifest["meta"]["frameRange"] = [sc.frame_start, sc.frame_end]
manifest["meta"]["fps"] = sc.render.fps
orb = bpy.data.objects.get("CHALDEAS_Core")
if orb is not None:
    manifest["meta"]["orbCenter"] = list(orb.location)
ring = bpy.data.objects.get("Orbit_Ring_A")
if ring is not None:
    manifest["meta"]["ringCenter"] = list(ring.location)

with open(os.path.join(OUT, "model.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False)
with open(os.path.join(OUT, "model.bin"), "wb") as f:
    for c in chunks:
        f.write(c)

# 徽纹贴图
img = bpy.data.images.get("迦勒底_图标.png")
if img is not None:
    img.save_render(os.path.join(OUT, "emblem.png"))

print("EXPORTED objects", len(manifest["objects"]),
      "materials", len(manifest["materials"]),
      "bytes", offset)
