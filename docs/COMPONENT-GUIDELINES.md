# 组件开发规范

> 写新模块前必读。违反这些约定的代码在 review 时会被打回。

---

## 一、模块统一签名

`world/` 与 `game/` 下每个模块都是工厂函数，统一签名：

```js
export function createXxx(opt = {}) {
  const group = new THREE.Group();
  group.name = 'xxx';                      // 便于 isolate 调试
  // ... 构建 ...
  let time = 0;
  function update(dt, camera) { time += dt; /* ... */ }
  return { group, update };// 至少这两个
}
```

| 约定 | 原因 |
| --- | --- |
| 必须在 `opt` 里接 `height(x,z)` 而不是自己算地形 | 地形高度函数由 `terrain` 提供，避免两套算法不一致 |
| 返回值至少含 `{ group, update }` | `main.js` 统一装配，少一种就要改main |
| 需要诊断就额外返回快照函数 | 见 [ARCHITECTURE.md](./ARCHITECTURE.md#五静态合并的边界) 的警告 |
| 纯静态物件标记 `userData.noMerge = true` | 否则会被合并，之后无法单独定位 |

---

## 二、几何规范

### 2.1 落地三步

任何要放到地面上的几何，必须走`lib/shapes.js` 的流程：

```js
import { groundIt, scaleToHeight, jitterVertices, bakeVertexColor } from '../lib/shapes.js';

const g = new THREE.IcosahedronGeometry(0.16, 1);
jitterVertices(g, 0.15, rng);          // 1. 扰动，避免"数学感完美"
const rawH = groundIt(g);              // 2. 底面移到 y=0、水平居中
g.scale(scaleToHeight(rawH, 0.34));    // 3. 缩放到目标高度
bakeVertexColor(g, color);             // 可选：烘三档明暗
g.computeVertexNormals();              // 平滑着色
```

**漏掉第2 步的后果**：物体半悬空或半埋土—— 这类 bug 在俯视图里很难发现，
用 `cabin-audit.cjs` 之类的工具量包围盒才看得出来。

### 2.2 低面数与平滑着色

| 场景 | 细分 | 说明 |
| --- | --- | --- |
| 卵石/碎石 | `IcosahedronGeometry(0.16, 1)` → 80 面 | detail 0（20 面）近看是明显多面体 |
| 大块岩石 | `IcosahedronGeometry(1, 2)` → 320 面 | 配合扰动后足够圆润 |
| 圆柱桩/柱 | 7~8 段 | 6 段以下轮廓太"棱角" |
| 花瓣 | 球体的 `phiLength/thetaLength` 部分 | 用半球压扁，不要整球压 |

> ⚠️ **不要用 `flatShading` 做"卡通"**。`MeshToonMaterial` 下 flatShading
> 会让渐变分级失效，看起来是"低模"而不是"三渲二"。要靠 `gradientMap` 分档。

### 2.3 合并与实例化

| 场景 | 做法 |
| --- | --- |
| 同材质多部件的小物件 | `assembleByMaterial(entries)` → 每材质一个网格 |
| 大量同种物件 | `InstancedMesh` + 每实例一个 `instanceColor` |
| 连续构件（栅栏/围栏） | `lockScale()` 严格等比，避免段间缺口 |

**染色陷阱**：`InstancedMesh` 配了 `instanceColor` 后，改 `material.color`
会被实例色**乘掉**。换季染色要重写所有实例色（见 `vegetation.setSeason`）。

---

## 三、材质规范

```js
const mat = makeToonMaterial(0xffffff, { map: tex, color: tint });
```

| 规则 | 原因 |
| --- | --- |
| 一律用 `makeToonMaterial`，不用 `MeshStandardMaterial` | 项目禁止 PBR 高光 |
| 颜色参数尽量传 `0xffffff` + `color` tint | 便于统一调色 |
| 地形之上的物件从 `terrain.palette()` 取色 | 避免"各自拍脑袋选色"产生色块断层 |
| 半透明贴片用 `MeshBasicMaterial` + `depthWrite:false` | 光环/烟雾这类，加色混合不写深度 |

### 顶点色烘焙

`MeshToonMaterial` 支持 `vertexColors: true`。烘焙后单一材质即可呈现多样色：

```js
bakeVertexColor(g, base, { dark: 0.72, mid: 0.9, top: 1.08, jitter: 0.06 });
```

按法线朝上程度分三档。`jitter` 是逐顶点扰动，避免大片死板。

---

## 四、随机性规范

**任何散布逻辑都不许用 `Math.random()`。** 否则每次刷新画面都不一样，
视觉回归基线无法建立。

```js
import { makeRng } from '../lib/shapes.js';
const rng = makeRng(seed);                // 种子固定 → 可复现
```

| 场景 | 种子来源 |
| --- | --- |
| 静态散布（岩石/栅栏） | 硬编码常量，如 `makeRng(20261007)` |
| 按天变化（天气/客户） | 用天数算，如 `makeRng(gameDay)` |
| 关卡内采集物 | `makeRng(1000 + center.x*100 + count*37)` |

> ⚠️ 种子要保证**数值在 32 位内**。JS 的 `*` 不做溢出保护，
> `day * 2654435761` 会超出精确范围，必须先 `Math.floor` 再 `% 2^32`。

---

## 五、命名与注释

| 规则 | 示例 |
| --- | --- |
| 文件用小写短横线 | `followCamera.js` `gameDay.js` |
| 工厂用 `createXxx` | `createCabin` `createRocks` |
| 常量表用大写 | `ITEM_TYPES` `POWERUPS` `MODELS` `TARGET_SIZE` |
| 布尔参数用 `on/off` 或直接对象 | `setSeason(season)`优于 `setSeason(true)` |
| **根因注释必须写"为什么"** | 见下|

### 根因注释格式

改 bug 时在原处留注释，说明**当时为什么错**。这是本项目最重要的约定——
本轮有 4 个 bug 是"同一类错误"，注释能避免第 5 次：

```js
// 根因记录（这一类坑出现过两次）：
// pushPlank 早期版本先用 rotY 建好几何（已经是"沿 Z 铺"的正确朝向），
// 又整体 makeRotationY(rotY) 转了 90° —— 同一份几何被转了两次朝向，
// 长边从 Z 被甩到 X，平移到 x=±2.3 后跨度达 4.25，一堵墙横穿房间。
// 教训：BoxGeometry 的尺寸参数已经表达了朝向，不要再叠加旋转矩阵。
```

---

## 六、性能规范

| 手段 | 阈值 |
| --- | --- |
| draw call | 整帧 ≤ 250 |
| 三角面 | ≤ 40 万 |
| 新增光照 | **默认不允许**（提灯/光环都用加色贴片实现） |
| 新增纹理 | 优先程序化 canvas，其次复用 colormap |

**新物件默认走 InstancedMesh。** 单个静态小网格超过 20 个就该考虑合并。

---

## 七、UI 规范

| 规则 | 说明 |
| --- | --- |
| 样式令牌一律来自 `ui-tokens.css` | 不写死圆角/阴影/间距 |
| 按钮必须四态齐全 | hover / active / focus-visible / disabled |
| 交互反馈要有立体感 | 底部 `::after` 做"厚度"，按下时`scaleY(0.4)` |
| 每帧不写 DOM | 用 `lastXxx` 缓存做节流；换关时必须清缓存 |
| 空数据要有占位 | `:empty::after` 给说明文案，不留白框 |
| 模态框补ARIA | `role="dialog"` + `aria-modal` + 焦点管理 |
| 尊重 `prefers-reduced-motion` | 全局已抑制动画 |

**UI 缓存坑**：写`update(state)` 时若用 `if (x !== lastX)` 省DOM 写入，
那么换关/换数据时必须把 `lastX` 置空，否则新数据不会显示出来。

---

## 八、自检清单

提交前逐条过：

```bash
npm run build                # 构建通过
npm run test:visual          # 视觉回归 9/9
node .devtools/game-check.cjs   # 玩法全链路（改动玩法时）
npm run check:gltf           # 新增 GLB 素材时
```

代码层面：

- [ ] 新模块返回 `{ group, update }` 并给 `group.name`
- [ ] 几何走了 `groundIt()`，底面贴地不悬空
- [ ] 散布用了种子 `rng`，不是 `Math.random()`
- [ ] 材质用 `makeToonMaterial`，颜色从 palette 取
- [ ] 没有新增光源
- [ ] 涉bug 的地方写了**根因注释**
- [ ] UI 用令牌，按钮四态齐全
- [ ] `debugParts()` 类快照在**构建时**拍，不是调用时

---

## 九、诊断工具箱

改模型时不要靠肉眼看截图，先用工具量：

| 工具 | 用途 |
| --- | --- |
| `cabin-audit.cjs` | 枚举构件包围盒，与设计尺寸比对（查穿模） |
| `scene-inventory.cjs` | 各物体 Y 范围与离地间隙 |
| `visual-regress.cjs` | 差异热力图，红色区域就是变化处 |
| `check-gltf.mjs` | GLB 的贴图色相是否与命名相符 |
| `__stats()` | draw call / 三角面 / fps |

> **教训**：本轮"木桩""紫碑""红三角"三个问题，
> **靠读代码猜错了三次**，最后靠"程序化枚举包围盒 + 采样贴图色相"才定位。
> 看到不对劲，先量数据。