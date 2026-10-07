# 素材与组件登记表

> 本项目所有模型、贴图、道具的清单与接入方式。
> 加新素材前先读 [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md)。

---

## 一、素材总原则

| 原则 | 说明 |
| --- | --- |
| 优先程序化 | 形状可控、颜色自洽、不增包体 |
| 复用须校验 | 任何 GLB 入库前跑 `npm run check:gltf` |
| 贴图不外链 | 全部打进 `dist/`，源码里不出现 CDN 地址 |

---

## 二、程序化几何（`src/lib/shapes.js`）

**这是本项目的首选方案。** 目前 6 类构件 + 4 个工具函数。

### 工具函数

| 函数 | 作用 |
| --- | --- |
| `makeRng(seed)` | 确定性随机（**禁止用 `Math.random()`**） |
| `bakeVertexColor(geo, base, opt)` | 按法线朝上程度烘三档明暗到顶点色 |
| `jitterVertices(geo, amount, rng)` | 逐顶点扰动，去掉"数学感完美" |
| `groundIt(geo)` | 底面移到 y=0、水平居中，返回原始高度 |
| `scaleToHeight(rawH, target)` | 缩放到目标高度 |
| `mergeAndDispose(geos)` | 合并并释放输入几何 |
| `assembleByMaterial(entries)` | 按材质分组合并成 Group（少 draw call） |
| `instanceByPart(parts, matByPart, count)` | 按part 建多个 InstancedMesh |

### 构件

| 函数 | 返回 | 用于 |
| --- | --- | --- |
| `buildBoulder(rng, detail)` | BufferGeometry | `world/rocks.js` 圆润扁石 |
| `buildMonolith(rng, sides)` | BufferGeometry | `world/rocks.js` 竖立尖石 |
| `buildPebblePile(rng)` | BufferGeometry | `world/rocks.js` 碎石堆 |
| `buildFenceSegment(span, postH, rng)` | BufferGeometry | `world/fence.js` 尖桩横栏 |
| `buildMushroomParts(detail)` | `[{g, part}]` | 采集物·蘑菇 |
| `buildWoodBundleParts()` | `[{g, part}]` | 采集物·柴捆 |
| `buildFlowerParts(scale)` | `[{g, part}]` | 采集物·野花 |
| `buildPebbleParts()` | `[{g, part}]` | 采集物·石块 |

`part` 字段是材质分组键（`stem`/`cap`/`wood`/`rope`…），
用 `assembleByMaterial` 或 `instanceByPart` 组装。

### 加新构件的模板

```js
// src/lib/shapes.js
export function buildBird(rng) {
  const g = new THREE.SphereGeometry(0.16, 5, 4);
  g.scale(2.4, 0.7, 0.8);
  jitterVertices(g, 0.08, rng);
  const rawH = groundIt(g);      // 注意：飞行物不需要 groundIt
  g.computeVertexNormals();
  return rawH;
}
```

---

## 三、GLB 素材（`public/models/`）

来源：**Kenney Mini Forest**（CC0 公共领域，可商用免署名）
许可原文：`public/models/LICENSE-Kenney-CC0.txt`
<https://kenney.nl/assets/mini-forest>

### 3.1 当前在用

| 文件 | 用途 | 面数 | 原始尺寸 | 目标高度 |
| --- | --- | --- | --- | --- |
| `tree.glb` | 普通树 | 182 | 0.93×1.68×0.88 | 1.55~2.55 |
| `tree-high.glb` | 高树 | 266 | 0.93×2.28×0.88 | 2.3~3.6 |
| `plant.glb` | 草叶点缀 | 156 | 0.40×0.19×0.43 | 0.30~0.52 |
| `bridge.glb` | 小木桥 | 372 | 1.04×0.47×0.80 | scale 1.9 |
| `patch-dirt.glb` | 泥土斑块（小路） | 108 | 1×0.1×1 | scale 0.96 |
| `patch-grass.glb` | 草皮斑块 | 295 | 1×0.17×1 | scale 0.9~1.4 |
| `character.glb` | 玩家角色（蒙皮） | 574 | 0.78×0.82×0.47 | 归一化到 1.72 |

### 3.2 已弃用（重要）

| 文件 | 弃用原因 |
| --- | --- |
| `rocks-low.glb` | UV 落在 colormap 紫蓝区（色相 244°）→ "岩石"渲染成紫碑 |
| `rocks-high.glb` | 同上 + 包围盒长宽比 1.00（立方体感）→ 像纪念碑 |
| `stones.glb` | UV 落在橙红区（色相 18°）→ "石块"渲染成红三角 |
| `fence.glb` | 造型名不副实（实为"木桶+弧形杆"）+ 贴图色相 130°（绿色） |

**弃用后由程序化替代**：`world/rocks.js`、`world/fence.js`。
文件仍留在 `public/models/`（因为 `check-gltf` 会扫全目录），
但**不在 `MODELS` 表里**，不会被载入。

### 3.3 共用色板的陷阱

`colormap.png` 是**一张多模型共用的调色板**，GLB 的 UV 直接指向色块。
后果是：**贴图里取到 UV 指向的颜色 = 最终渲染的颜色**。

当前实测色相：

| 模型 | UV 区域采样 | 色相 | 语义是否相符 |
| --- | --- | --- | --- |
| tree / tree-high | (0.5, 0.5) | 60° 黄绿 | ✓ |
| plant | (0.5, 0.6) | 141° 绿 | ✓ |
| patch-dirt | — | 18° 土色 | ✓ |
| patch-grass | — | 135° 绿 | ✓ |
| bridge | — | **130° 绿** | ✗ 已加暖木色校正 |
| rocks-* | (0.09, 0.85) | **244° 紫蓝** | ✗ 已弃用 |
| stones | (0.97, 0.86) | **18° 橙红** | ✗ 已弃用 |
| fence | (0.5, 0.75) | **130° 绿** | ✗ 已弃用 |

### 3.4 接入新 GLB 的流程

```bash
# 1. 丢进 public/models/
cp xxx.glb public/models/

# 2. 校验
npm run check:gltf

# 3. 若有色相不符，先决定：改色校正 还是 弃用
```

在 `src/world/reuse.js` 的 `MODELS` 表加一行：

```js
const MODELS = {
  xxx: { file: 'xxx.glb', outline: 0.02 },   // outline = 描边宽度
};

// TARGET_SIZE：目标成品高度（反推缩放）
const TARGET_SIZE = {
  xxx: [1.2, 1.8],
};
```

然后在 `createReusableLayer` 里加散布逻辑。

### 3.5 校验脚本能查什么

`scripts/check-gltf.mjs` 检查 5 类问题：

| 代码 | 级别 | 含义 |
| --- | --- | --- |
| `NO_BASE_COLOR` | 阻塞 | 缺 `baseColorFactor` → GLTFLoader 回填黑色 → 贴图×黑 = 全黑 |
| `HUE_MISMATCH` | 阻塞 | 贴图色相与文件名语义不符 |
| `SAT_TOO_HIGH` | 警告 | 饱和度超过期望上限 |
| `CUBICAL_SHAPE` | 警告 | 包围盒长宽比接近 1 且面数高 → 可能像"方块" |
| `HIGH_POLY` | 警告 | 面数 > 1200 |
| `NO_TRIS` | 阻塞 | 面数为 0 |
| `SHARED_PALETTE` | 提示 | 用了共用调色板，需人工确认 UV |

判定阈值在脚本顶部的 `EXPECT` 词典，加新素材时在那里加一行就纳入校验。

---

## 四、程序化贴图（`src/render/textures.js`）

全部由 canvas 生成，仓库内零照片贴图。

| 函数 | 生成内容 |
| --- | --- |
| `stoneTexture(repeat)` | 石墙 |
| `shingleTexture(repeat)` | 屋瓦 |
| `plankTexture(repeat, color)` | 木板 |
| `dirtTexture(repeat)` | 泥地 |
| `clothTexture(repeat)` | 布艺（窗帘/地垫） |
| `softCircleTexture()` | 径向柔光（光环/烟雾） |

加新贴图：

```js
export function brickTexture(repeat = [2, 2]) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  // ... 画砖缝 ...
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
```

---

## 五、采集物登记表（`src/game/collectibles.js`）

| 类型 | 中文 | 几何来源 | 基础分 | 颜色 |
| --- | --- | --- | --- | --- |
| `flower` | 野花 | `buildFlowerParts(1.5)` | 8 | `0xffd76a` |
| `mushroom` | 蘑菇 | `buildMushroomParts(1)` | 10 | `0xff9a7a` |
| `wood` | 木柴 | `buildWoodBundleParts()` | 12 | `0xffb86a` |
| `stone` | 石块 | `buildPebbleParts()` | 9 | `0xa8d8ff` |

**加新采集物**：

```js
// 1. src/lib/shapes.js 加几何
export function buildBerryParts() { /* ... */ return [{g, part}]; }

// 2. collectibles.js 的 ITEM_TYPES / LABEL / COLOR 登记
export const ITEM_TYPES = ['flower', 'mushroom', 'wood', 'stone', 'berry'];
const LABEL = { /* ... */ berry: '浆果' };
const COLOR = { /* ... */ berry: 0xc06a9c };

// 3. buildItemMesh 加分支
if (type === 'berry') {
  return assemble(buildBerryParts(), { stem: matStem, berry: matBerry });
}
```

---

## 六、道具登记表（`src/game/powerups.js`）

| key | 名称 | 效果 | 持续 |
| --- | --- | --- | --- |
| `hourglass` | 沙漏 | 时间预算 +45 游戏分钟 | 瞬时 |
| `magnet` | 磁铁 | 11 米内采集物被吸过来，进 1.6 米自动收 | 8 秒 |
| `boots` | 快跑靴 | 移动速度 ×1.6 | 12 秒 |
| `lantern` | 提灯 | 采集物脚下光环亮度 ×2.2 | 15 秒 |

发放采用**洗牌牌堆**（Fisher-Yates + 循环），不是固定顺序。

---

## 七、订单客户登记表（`src/game/orders.js`）

| id | 客户 | 偏好 | 报酬倍率 | 额外委托 |
| --- | --- | --- | --- | --- |
| `baker` | 面包师 阿麦 | 木柴 | ×1.30 | +1 |
| `florist` | 花匠 小荠 | 野花 | ×1.35 | +2 |
| `chef` | 厨师 老徐 | 蘑菇 | ×1.40 | +1 |
| `mason` | 石匠 老陈 | 石块 | ×1.32 | +2 |
| `child` | 小豆子 | 野花 | ×0.92 | +3 |
| `innkeeper` | 客栈老板娘 | 木柴 | ×1.45 | +2 |
| `herbalist` | 采药人 白氏 | 蘑菇 | ×1.25 | +1 |
| `wandering` | 行脚商贩 | 无 | ×1.10 | +3 |

偏好物品在本关清单里时，视为"本单主打"，报酬再 +0.15。

---

## 八、季节登记表（`src/game/season.js`）

每 3 个游戏日进一季。

| 季 | 键 | 草地色 | 可采集物 | 天气权重 |
| --- | --- | --- | --- | --- |
| 春 | `spring` | `0xa8cf8a` / `0x8fbf78` | 野花×2 蘑菇 木柴 石块 | 晴 0.6 / 雨 0.3 / 云 0.1 |
| 夏 | `summer` | `0x8fc46a` / `0x76ab52` | 蘑菇×2 野花 木柴 石块 | 晴 0.75 / 雨 0.15 / 云 0.1 |
| 秋 | `autumn` | `0xd4b06a` / `0xb8924e` | 蘑菇×2 木柴 石块 野花 | 晴 0.45 / 雨 0.25 / 云 0.3 |
| 冬 | `winter` | `0xb8bcb4` / `0x9aa096` | 木柴×2 石块×2 | 晴 0.3 / 雨 0.15 / 云 0.25 / 雪 0.3 |

> **冬季没有花** —— 所以关卡目标要做季节适配（`adaptNeed()`），
> 否则玩家会遇到"这一关根本不可能完成"的死局。

天气效果：

| 天气 | 时间预算 | 移动速度 |
| --- | --- | --- |
| 晴 / 多云 | ×1.0 | ×1.0 |
| 雨 | ×0.88 | ×0.93 |
| 雪 | ×0.82 | ×0.89 |

---

## 九、相关文档

- [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md) — 加新组件的规范
- [ARCHITECTURE.md](./ARCHITECTURE.md) — 模块职责与依赖方向
- [../DESIGN.md](../DESIGN.md) — 配色与视觉规范