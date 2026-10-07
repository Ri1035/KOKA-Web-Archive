# 开发流程

> 从零上手、调试技巧、以及这个项目特有的验证工作流。

---

## 一、环境要求

| 项| 要求 |
| --- | --- |
| Node.js | ≥ 18（推荐 20 LTS） |
| 浏览器 | Edge / Chrome（无头模式亦可） |
| 依赖 | `three` + `vite`，仅两个 |

```bash
npm install       # 安装
npm run dev       # 开发：http://localhost:5173
```

---

## 二、常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 开发服务器 |
| `npm run build` | 产出 `dist/` |
| `npm run preview` | 预览构建产物（:4173） |
| `npm run verify` | **提交前跑这个**：build + GLB 校验 + 视觉回归 |
| `npm run test:visual` | 视觉回归比对（9 机位） |
| `npm run test:visual:update` | 更新视觉基线（**改模型后确认无误再跑**） |
| `npm run check:gltf` | GLB 导入校验 |
| `npm run changelog` | 从 `version.js` 重新生成 CHANGELOG.md |
| `npm run deploy` | 发布到 Cloudflare Pages |

---

## 三、开发工作流

### 3.1 日常改动

```
1. npm run dev            # 起开发服务器
2. 改代码
3. 浏览器控制台验证（见调试钩子）
4. npm run test:visual    # 看画面有没有意外变化
5. 有预期外的变化 → 看差异热力图定位
```

### 3.2 改了模型/场景之后（重要）

```bash
npm run test:visual       # 先看差异是否符合预期
# 差异热力图在 .devtools/shots/diff/*.png（红色 = 变了）
# 确认都是预期变化后：
npm run test:visual:update  # 更新基线
git add .devtools/baseline  # 基线要提交！
```

> ⚠️ 基线必须与代码一起提交，否则 CI 会因"画面变了"而失败。

### 3.3 改了玩法之后

```bash
node .devtools/game-check.cjs   # 关卡/采集/道具/结算/日志全链路
```

### 3.4 加了 GLB 素材之后

```bash
npm run check:gltf      # 5类问题检查，见 REGISTRY.md
```

---

## 四、调试钩子

全部在浏览器控制台可用，不影响 UI。

### 场景控制

```js
__setTime(21.5)          // 跳到某时刻（含 UI 同步）
__home()                 // 回初始机位
__lookAt(x, y, z, dist, elev, azim)   // 摆机位
__freeze(true, 0)        // 冻结全部动画（视觉回归用）
__stats()                // 完整运行时状态
```

> **为什么要`__lookAt` 而不是直接改 camera？**
> `OrbitControls` 的 `minDistance = 8` 会在每帧 `update()` 里把近距离机位推回去。
> 直接 `camera.position.set()` 再 `controls.update()` 常常"看起来没生效"。
> `__lookAt` 内部会clamp 到合法距离。

### 游戏状态

```js
__game.player       // 玩家（position / teleport / setBoost / faceTo）
__game.collectibles // 采集物（items / add / clear / spawnRound）
__game.quest        // 目标（need / carried / isWanted / isReady）
__game.season       // 季节（current / setDay / nextDay / adaptNeed）
__game.orders       // 订单（makeOrder / customerForDay）
__game.animals      // 动物（chickens / birds / feed / collectEgg）
__game.day          // 游戏时钟（clock / day / start / pause / setClock）
```

### three 对象

```js
__scene / __camera / __renderer / __THREE
```

### 场景专项

```js
__cabinDebug()      // 木屋所有构件的包围盒（穿模审计）
__vegSetSeason(s)   // 强制把植被染成某季节
```

### 日志

```js
__logDump(200)      // 查最近 200 条（对象数组：lv / tag / msg / ts / data）
__logDownload()     // 下载日志文件
__stats().log       // { level, count, capacity, key, persisted }
```

---

## 五、验证脚本清单

`.devtools/` 下共 20 个脚本，按用途分类：

### 玩法验证

| 脚本 | 覆盖 |
| --- | --- |
| `game-check.cjs` | 关卡流程 / 采集 / 道具 / 结算 / 日志 |
| `powerup-check.cjs` | 四种道具逐一验证 |
| `season-check.cjs` | 四季循环 / 天气 / 关卡目标适配 / 植被染色 |
| `b23-check.cjs` | 订单系统 + 动物系统 |
| `a-group-check.cjs` | 调色板派生 + 采集物拾取高亮 |

### UI 验证

| 脚本 | 覆盖 |
| --- | --- |
| `ui-check.cjs` | 加载态 / 设计令牌 / 按钮四态 / 空状态 / 5 断点 / 夜间 / 动效偏好 |
| `boot-check.cjs` | 启动是否成功、是否有JS 错误 |

### 视觉验证

| 脚本 | 覆盖 |
| --- | --- |
| `visual-regress.cjs` | 9 机位逐像素比对 + 差异热力图 |
| `final-look.cjs` | 6 机位效果图 + 性能 |
| `visual-audit.cjs` | 8 机位 + 各物体 Y 范围 |
| `prop-closeup.cjs` | 道具与模型特写 |
| `scene-inventory.cjs` | 包围盒与离地间隙 |
| `cabin-audit.cjs` | 木屋构件穿模审计 |
| `bridge-check.cjs` | 木桥位置与朝向 |
| `player-diag.cjs` | 玩家尺寸 / 骨骼 / 贴地 |

### 素材与线上

| 脚本 | 覆盖 |
| --- | --- |
| `../scripts/check-gltf.mjs` | GLB 导入校验 |
| `sample-tex.cjs` | 从 colormap 采样指定 UV 处的颜色 |
| `online-check.cjs` | 线上版本 / 玩法 / 性能 |
| `push.cjs` | 起进程内代理并 push |

---

## 六、排查思路

### 6.1 「看起来不对」但代码没报错

**先用工具量数据，不要靠读代码猜。** 本轮"木桩""紫碑""红三角"三个问题，
靠肉眼猜错了三次。

| 症状 | 用什么查 |
| --- | --- |
| 某块几何穿模/悬空 | `cabin-audit.cjs` / `scene-inventory.cjs` 看包围盒 |
| 颜色不对 | `check-gltf` 看色相；`sample-tex.cjs` 采样贴图 |
| 画面整体变化 | `visual-regress` 差异热力图 |
| 元素身份不明 | `__cabinDebug()` 或遍历 `__scene` 打印路径+顶点数 |
| 性能下降 | `__stats()` 看 draw call / 三角面 |

### 6.2 射线定位"屏幕某像素是什么"

```js
const rc = new THREE.Raycaster();
rc.setFromCamera(new THREE.Vector2(ndcX, ndcY), __camera);
const hit = rc.intersectObjects(__scene.children, true)[0];
// 打印 hit.object 的路径 / 顶点数 / 材质色 / 与地形的高度差
```

密集扫一遍全屏做统计，能快速定位"占屏最多的对象是哪类"。

### 6.3 视觉回归失败

```
变动占比 > 0.4%？
├─ 是 → 打开 .devtools/shots/diff/<机位>.png 看红色区域
│      ├─ 红色是预期变化 → npm run test:visual:update 并提交基线
│      └─ 红色是意外变化 → 找原因（多半是漏了冻结某个动画源）
└─ 否 → 尺寸不一致，通常是分辨率变了
```

> **如果多个机位同时轻微失败**（0.1~0.3%），大概率是软件渲染的浮点抖动，
> 属于可接受范围。若某个机位明显超标，说明那个方向的动画没冻住。

---

## 七、性能调试

```js
__stats()
// {
//   fps, calls, tris, pr,        // 帧率 / draw call / 三角面 / 像素比
//   tier,                        // 画质档位
//   renderer: { info.memory }    // 几何体与纹理数量
// }
```

| 症状 | 优先检查 |
| --- | --- |
| draw call 高 | 是否有静态物件没被 `mergeStatic` 合并 |
| 三角面高 | 几何细分是否过高（`IcosahedronGeometry` 的 detail） |
| fps 波动 | 阴影是否在每帧重算（静止时不该重算） |
| 卡顿集中在某操作 | 是否有大数组在每帧分配 |

---

## 八、常见坑速查

| 坑 | 症状 | 解法 |
| --- | --- | --- |
| `typeof x !== 'undefined'` 防不住 TDZ | `ReferenceError` | 别用；把声明提前到使用之前 |
| 模块顶层同步执行 | 进度条卡住不動 | `void document.body.offsetHeight` |
| 日志对象名不一致 | `log is not defined` | main.js 是 `logger`，game/ 是 `log` |
| `instanceColor` 配了之后改 material.color | 颜色没变 | 重写实例色，不要改材质色 |
| 快照钩子写成"调用时遍历" | 拿到的是合并后的残骸 | 在构建时就拍快照 |
| `mergeStatic` 后想定位单个构件 | 找不到 | 必须在合并前拍快照 |
| OrbitControls 近距离机位被推回 | 截图没变 | 用 `__lookAt()` |
| 种子超出32 位 | 随机结果为 NaN | 先 `Math.floor` 再 `% 2^32` |
| `Math.random()` | 每次刷新画面都不同 | 用 `makeRng(seed)` |
| 几何没走 `groundIt()` | 半悬空/半埋土 | 走 `lib/shapes.js` 的落地三步 |

---

## 九、提交前检查

```bash
npm run verify     # = build + check:gltf + visual-regress
```

代码层面见 [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md) 的自检清单。

改了版本的话：

```bash
# 1. 改 src/core/version.js（VERSION + CHANGELOG）
# 2. 同步 package.json
npm version 1.5.0 --no-git-tag-version
# 3. 重新生成 CHANGELOG
npm run changelog
# 4. 构建 + 提交
npm run build && git add -A && git commit
```

---

## 十、相关文档

- [ARCHITECTURE.md](./ARCHITECTURE.md) — 架构与数据流
- [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md) — 模块开发规范
- [REGISTRY.md](./REGISTRY.md) — 素材与道具登记表
- [DEPLOYMENT.md](./DEPLOYMENT.md) — 部署流程