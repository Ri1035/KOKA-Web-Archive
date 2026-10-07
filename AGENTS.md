# AGENTS.md — 项目协作与代码开发规范

> **给 AI 助手与协作者看的操作手册。**
> 动手改代码前请完整读完本文件。

---

## 一、30 秒了解项目

**田园小景** —— 纯前端三渲二（NPR）实时 3D 田园采集游戏。
Three.js + Vite，无框架、无后端、仅两个依赖。

线上：<https://pastoral-scene.pages.dev>

---

## 二、改代码前必读的 5 条硬规则

### 1. 禁止 `Math.random()`

```js
// ✗ 绝对禁止
const x = Math.random() * 10;

// ✓ 用种子 rng
import { makeRng } from '../lib/shapes.js';
const rng = makeRng(20261007);
```

**为什么**：视觉回归基线依赖画面可复现。用 `Math.random()` 会让每次刷新
的采集物位置/姿态都不同，基线立刻失效。

⚠️ 种子要保证 **32 位内**。JS 的 `*` 不做溢出保护：

```js
const h = Math.abs(Math.floor(day * 2654435761) % 4294967296);  // ✓
```

### 2. 依赖箭头只能向下

```
main.js → core / render / sky / world / game → ui / lib
```

- `core` 不认识 `world`，`world` 不认识 `game`
- `ui/` 与 `lib/` 是叶子，任何模块可引，反向禁止
- **跨模块通信走 `main.js` 注入的 ctx**，模块之间不许直接 import

```js
// ✓
createCabin({ height: terrain.height, position });

// ✗
import { terrainHeight } from './terrain.js';
```

### 3. 几何必须落地

要放到地面上的几何，走 `lib/shapes.js` 三步：

```js
jitterVertices(g, 0.15, rng);          // 1. 扰动
const rawH = groundIt(g);              // 2. 底面 y=0、水平居中
g.scale(scaleToHeight(rawH, 0.34));    // 3. 缩放到目标高
```

漏掉第2 步 → 半悬空或半埋土。

### 4. 不要用 `flatShading` 做卡通

`MeshToonMaterial` 下 flatShading 会让渐变分级失效。靠 `gradientMap` 分档。

### 5. 不新增光源

需要"发光"效果时用**加色贴片**（`MeshBasicMaterial` + `depthWrite:false`），
不要加 `PointLight` / `SpotLight`。这是性能预算的硬约束。

---

## 三、常见任务的正确姿势

### 3.1 改模型/场景外观

**不要靠肉眼看截图判断对错。** 本轮"木桩""紫碑""红三角"三个问题，
肉眼猜错了三次。

```bash
npm run build
node .devtools/cabin-audit.cjs        # 枚举构件包围盒
node .devtools/visual-regress.cjs     # 差异热力图
npm run check:gltf                   # 新 GLB 才需要
```

关键技巧：**用 `__lookAt()` 摆机位**，不要直接改 `camera.position` ——
OrbitControls 的 `minDistance=8` 会把近距离机位推回去。

### 3.2 定位"屏幕某像素是什么"

```js
const rc = new THREE.Raycaster();
rc.setFromCamera(new THREE.Vector2(ndcX, ndcY), __camera);
const hit = rc.intersectObjects(__scene.children, true)[0];
// 看 hit.object 的路径 / 顶点数 / 材质色 / 与地形高度差
```

密集扫全屏做统计，能快速定位"占屏最多的是哪类对象"。

### 3.3 改玩法

```bash
node .devtools/game-check.cjs    # 关卡/采集/道具/结算/日志全链路
node .devtools/powerup-check.cjs # 改道具时
node .devtools/season-check.cjs  # 改季节时
```

### 3.4 加新玩法系统

1. 在 `src/game/` 建模块，导出 `createXxx(opt)`
2. 返回值含`{ group?, update(dt) }`
3. 在 `src/game/index.js` 的 `update()` 里挂一行
4. 若涉及新的场景物件，在 `src/main.js` 的装配区加create

---

## 四、常见坑速查

| 坑 | 症状 | 解法 |
| --- | --- | --- |
| `typeof x !== 'undefined'` 防不住 TDZ | `ReferenceError` | 别用，把声明提前 |
| 模块顶层同步执行 | 进度条卡住| `void document.body.offsetHeight` |
| 日志对象名不一致 | `log is not defined` | main.js 是 `logger`，game/ 是 `log` |
| `createGame` 参数名 | `opt is not defined` | 是 `ctx` 不是 `opt` |
| `instanceColor` 配了后改 material.color | 颜色没变 | 重写实例色 |
| 快照钩子写成"调用时遍历" | 拿到合并后残骸 | 构建时就拍快照 |
| `mergeStatic` 后想定位单构件 | 找不到 | 必须合并前拍快照 |
| OrbitControls 近机位 | 截图没变 | 用 `__lookAt()` |
| 种子超出 32 位 | 随机结果 NaN | 先 `Math.floor` 再 `% 2^32` |
| `Color.lerp(数字)` | 颜色变 NaN | 先 `new Color(数字)` |

---

## 五、验证命令速查

```bash
npm run verify                 # 提交前跑这个（build + gltf + 视觉回归）
node .devtools/game-check.cjs  # 玩法全链路
node .devtools/ui-check.cjs    # UI 五断点 + 交互态
```

完整清单见 [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md#五验证脚本清单)。

---

## 六、提交前

### 代码自检

- [ ] 没有 `Math.random()`
- [ ] 新模块返回 `{ group, update }` 并给 `group.name`
- [ ] 几何走了 `groundIt()`
- [ ] 材质用 `makeToonMaterial`，颜色从 `terrain.palette()` 取
- [ ] 没有新增光源
- [ ] UI 用令牌，按钮四态齐全
- [ ] **涉bug 的地方写了根因注释**
- [ ] 改模型后 `npm run test:visual` 通过并更新了基线

### 根因注释格式

这是本项目**最重要的约定**。本轮有 4 个 bug 属于"同一类错误"，
注释能避免第 5 次：

```js
// 根因记录（这一类坑出现过两次）：
// pushPlank 早期版本先用 rotY 建好几何（已经是"沿 Z 铺"的正确朝向），
// 又整体 makeRotationY(rotY) 转了 90° —— 同一份几何被转了两次朝向，
// 长边从 Z 被甩到 X，平移到 x=±2.3 后跨度达 4.25，一堵墙横穿房间。
// 教训：BoxGeometry 的尺寸参数已经表达了朝向，不要再叠加旋转矩阵。
```

---

## 七、版本与文档

```bash
# 改版本
#1. 改 src/core/version.js（VERSION + CHANGELOG）
npm version 1.5.0 --no-git-tag-version
npm run changelog              # 生成 CHANGELOG.md（不要手改）

# 长任务
维护 TODO.md 的进度表，避免上下文淹没后丢失方向
```

---

## 八、文档地图

| 文档 | 什么时候看 |
| --- | --- |
| [README.md](./README.md) | 项目总览、快速开始 |
| [TODO.md](./TODO.md) | 当前要做什么、做到哪了 |
| [DESIGN.md](./DESIGN.md) | 改配色/字号/动效前 |
| [docs/PROJECT-SPEC.md](./docs/PROJECT-SPEC.md) | 了解产品目标与范围边界 |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | 加模块前 |
| [docs/COMPONENT-GUIDELINES.md](./docs/COMPONENT-GUIDELINES.md) | 写代码前（规范+ 自检清单） |
| [docs/PAGE-STRUCTURE.md](./docs/PAGE-STRUCTURE.md) | 改界面时 |
| [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) | 调试、排查问题时 |
| [docs/REGISTRY.md](./docs/REGISTRY.md) | 加素材/道具/采集物时 |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | 发布时 |

---

## 九、给 AI 助手的特别提示

1. **先读TODO.md** 确认当前任务，避免重复劳动
2. **视觉问题必须用工具量**，不要靠读代码猜 —— 本轮猜错三次
3. **改模型后跑视觉回归**，并**确认基线已提交**
4. **长任务分批做**，每批更新 TODO.md 的进度表
5. **遇到"看起来是同一类错误反复出现"**，在注释里归纳教训

---

## 十、技术栈速览

| 项 | 选型 |
| --- | --- |
| 渲染 | Three.js 0.169（WebGL2） |
| 构建 | Vite 5 |
| 语言 | 原生 ES Module JavaScript，无框架 |
| 样式 | 原生 CSS + 设计令牌（CSS 变量） |
| UI | 原生 DOM |
| 依赖总数 | 2（three + vite） |
| 部署 | Cloudflare Pages |