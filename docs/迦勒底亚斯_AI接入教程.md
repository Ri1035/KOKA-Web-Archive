# 《迦勒底亚斯》Blender AI 接入快速教程

> 面向后续操作者与 AI Agent 的交接卡  
> 版本：2026-11-14；当前状态：P6-I 入口初版完成，待验收

## 0. 先读这一段

- 先读计划：`C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯_复现计划.md` 第 13 节。
- 先只读检查，不要直接修改 `.blend`。
- 任何删除、切墙、重建、批量材质修改前，先复制备份。
- 同一时间只允许一个写入者操作同一个 `.blend`；GUI 打开时不要后台保存同一文件。
- 不要重跑切墙、转墙、删屏、重建入口脚本；这些是一次性或会叠加的操作。
- 交付前必须出 960×540 测试图，再出 1920×1170 成品；修改后更新计划文档。

## 1. 当前工程事实卡

```yaml
project_root: C:\Users\KOKA\Desktop\迦勒底
main_blend: C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯.blend
plan: C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯_复现计划.md
blender: C:\Blender\blender-5.2.4-windows-x64\blender.exe
blender_version: 5.2.4 LTS
render_engine: Eevee (BLENDER_EEVEE)
static: 1920x1170 / 128 samples
animation: 1280x720 / 32 samples / 24fps / 192 frames
current_state: P6-I entrance first version, awaiting review
animation_state: old version before portal rework
main_camera: Camera_Main, [0,-18.6,2.7], 19mm, target [0,0,8.8]
side_camera: Camera_Side_High, [-13,-15,20], 40mm, target [0,0,8.5]
entry_camera: Camera_Front_Entry, (0,-34,9), 16mm, target (0,0,9)
opening: 240°–300°, center 270°
wall: 300° ring, radius ~22.8, height ~16
screens: 7 HoloDisplay, radius ~12.5, no borders
portal_columns: (±11.274,-19.529), height 16, radius 0.62→0.42
portal_lintel: radius 21.9–23.1, z 14.88–16.0
portal_threshold: radius 21.7–23.2, z 0.02–0.28
walkway_base: 7.2×19.0×0.22, center y=-13.1
```

## 2. 三种接入方式

| 方式 | 适合 | 限制 |
|---|---|---|
| Blenderwright MCP | 对象查询、材质/相机设置、结构化编辑 | `execute_blender_code` 默认关闭；复杂布尔/阵列不稳；端口 9876 |
| 后台 Python | 批量建模、应用修改器、渲染、动画 | `-b` 无窗口；不能和 GUI 同时写同一文件 |
| GUI 自动化/人工 | 构图检查、最终验收、演示 | 慢，受窗口焦点影响 |

**推荐组合**：MCP 或只读 Python 检查 → 关闭 GUI → 后台 Python 执行一次性脚本 → 960×540 验证 → 1920×1170 成品 → GUI 给用户验收。

## 3. 标准流程

1. 读计划第 13 节，确认开口、屏幕、入口版本。
2. 列出对象、尺寸、材质、相机；确认 `Portal_Column_L/R`、`Portal_Lintel`、`Portal_Threshold`、`Walkway_Base` 存在。
3. 备份为语义明确的 `.blend`，不要覆盖旧备份。
4. 写独立 `.py`，显式指定对象名、尺寸、材质和保存路径。
5. 出 960×540 测试图，检查黑块、穿模、遮挡、相机出画。
6. 保存主工程；静态 1920×1170/128；动画先 PNG 后编码。
7. 更新计划文档：改动、参数、失败原因、备份名、下一步。

## 4. 常用命令

### 4.1 后台渲染三张成品

```powershell
& 'C:\Blender\blender-5.2.4-windows-x64\blender.exe' -b `
  'C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯.blend' `
  --python 'C:\Blender\tools\p7_render_portal_final.py'
```

### 4.2 打开 GUI 给用户看

```powershell
$exe='C:\Blender\blender-5.2.4-windows-x64\blender.exe'
$file='C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯.blend'
Start-Process -FilePath $exe -ArgumentList "`"$file`""
```

打开后让用户在 Outliner 选中 `Camera_Front_Entry`，按 `Ctrl+Numpad0` 切入口相机。

### 4.3 只读检查

```python
import bpy
print('CAMERA', bpy.context.scene.camera.name if bpy.context.scene.camera else None)
for name in ('Camera_Main','Camera_Side_High','Camera_Front_Entry'):
    o=bpy.data.objects.get(name)
    if o: print(name, tuple(round(v,3) for v in o.location), o.data.lens)
```

## 5. 已知坑

| 坑 | 处理 |
|---|---|
| `Action.fcurves` 不存在 | 不要强制 LINEAR；用默认插值 |
| `image_settings.file_format='FFMPEG'` 报错 | 渲染 PNG 序列，再用 imageio_ffmpeg 编码 |
| `BLENDER_EEVEE_NEXT` 不可用 | 用 `BLENDER_EEVEE` |
| 后台无窗口 | 用 `Start-Process` 启动 GUI |
| GUI 与后台同时写 | 只允许一个写入者 |
| 360° 环绕球体背面变黑 | 动画相机固定前侧、只轻推 |
| 入口仍像方盒 | 保留 `Walkway_Base + Curb`，不要回退四段长盒 |

## 6. 一次性脚本，不要重跑

- `p7_entrance_portal.py`：第一版入口门柱/门楣/门槛。
- `p7_entrance_portal_v2.py`：第二版细柱+连续平台。
- `p7_portal_v3.py`：门柱加粗/墙端倒角试验。
- `p7_portal_v4.py`：门楣/门槛/柱内侧发光轮廓。
- `p7_rotate_to_front.py`：墙体 +225° 旋转。
- 切墙、删屏、删边框脚本同理；只读计划和当前 `.blend` 即可，不要复跑。

可重复脚本：`p7_render_front_entry.py`、`p7_render_portal_final.py`、`p6_final_render.py`、`p7_render_frames.py`（耗时长）。

## 7. 交给新 Agent 的提示词

```text
你在接手《迦勒底亚斯》Blender 工程。先只读：
1) 读 C:\Users\KOKA\Desktop\迦勒底\迦勒底亚斯_复现计划.md 第 13 节；
2) 打开 迦勒底亚斯.blend，列出 Camera_Main / Camera_Front_Entry /
   Portal_Column_L/R / Portal_Lintel / Walkway_Base 的位置和尺寸；
3) 不要修改、不要重跑切墙/转墙/删屏/入口脚本；
4) 先给出现状摘要、改动范围和备份计划，等我确认后再动手。
验收：入口正面 1920×1170、主/侧视图、计划文档更新；动画另行确认。
```

## 8. 验收清单

- 工程能打开，三个相机存在。
- 墙是 300° 环，开口 240°–300°，正对中央步道。
- 7 块屏只有 `_Screen` 与 `_Glow`，没有 Border。
- 入口有门柱、门楣、门槛；步道是连续平台+两道 Curb。
- 主/侧/入口三张 1920×1170 能正常渲染。
- 计划文档已记录本版参数、备份和未完成项。

## 9. 当前未完成

- 8 秒动画与动画工程仍是入口改造前版本，不包含新门柱、门楣、连续平台。
- 若要更新动画：基于当前主工程重建动画工程，渲染 192 帧，再编码 MP4。
- 入口造型仍待用户验收；可能继续调门柱比例、门楣厚度或顶部黑边。
