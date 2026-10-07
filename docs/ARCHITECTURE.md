# 项目架构

> 说明目录结构、模块职责与数据如何组织。
> 新增模块前请先读 [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md)。

---

## 一、目录结构

```
pastoral-scene/
├── index.html                    页面骨架 + 分阶段加载层
├── vite.config.js                base:'./'、three 单独分包
├── AGENTS.md                     协作与代码规范（提交前必读）
├── README.md                     项目总览与快速开始
├── DESIGN.md                     视觉设计规范
├── TODO.md                开发计划与进度
├── CHANGELOG.md                  由 npm run changelog 生成，勿手改
│
├── docs/
│   ├── PROJECT-SPEC.md           项目定位与产品目标
│   ├── ARCHITECTURE.md           本文
│   ├── COMPONENT-GUIDELINES.md   模块开发规范
│   ├── PAGE-STRUCTURE.md         页面结构与 DOM 层级
│   ├── DEVELOPMENT.md            开发流程与调试钩子
│   ├── REGISTRY.md               模型/贴图/道具登记表
│   └── DEPLOYMENT.md             构建与部署
│
├── scripts/
│   ├── gen-changelog.mjs         从 version.js 生成 CHANGELOG.md
│   └── check-gltf.mjs            GLB 导入校验（C-7）
│
├── .devtools/                    开发期验证脚本（不进构建）
│   ├── baseline/                 视觉回归基线（需提交）
│   ├── game-check.cjs            玩法全链路
│   ├── ui-check.cjs              UI 五断点 + 交互态
│   ├── visual-regress.cjs        视觉回归比对
│   ├── cabin-audit.cjs           木屋构件穿模审计
│   ├── season-check.cjs          季节系统验证
│   ├── b23-check.cjs订单与动物验证
│   ├── prop-closeup.cjs          道具与模型特写
│   └── ...共 20 个可复用脚本
│
├── .github/workflows/
│   ├── ci.yml                    构建 + 素材校验 + 视觉回归门禁
│   └── deploy.yml                构建并发布到 Cloudflare Pages
│
├── public/
│   ├── favicon.svg
│   └── models/                   Kenney Mini Forest（CC0）+ colormap 色板
│
└── src/                7241 行，7 个模块
    ├── main.js                   入口：装配、主循环、静态合并、调试钩子
    ├── core/         488 行     基础设施
    ├── render/       709 行     NPR 渲染管线
    ├── sky/          320 行     天空与昼夜
    ├── world/       2086 行     场景内容
    ├── game/        3599 行     玩法逻辑
    ├── ui/           514 行     界面
    └── lib/          351 行     程序化几何库
```

---

## 二、分层与依赖方向

```
                ┌──────────────────────────────┐
                    │        main.js（装配层）              │
                    │  ·按顺序create 各模块                  │
                    │  · 驱动主循环                           │
                    │  · 调用 mergeStatic 优化               │
                    │  · 挂载 window.__ 调试钩子              │
                    └───────────────┬──────────────────────┘
                                    │
        ┌───────────┬───────────┬───┴───────┬───────────┐
        ▼           ▼           ▼           ▼           ▼
   ┌─────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
   │  core   │ │ render │ │  sky   │ │ world  │ │  game  │
   │ 488 行  │ │ 709 行 │ │ 320 行 │ │2086 行 │ │3599 行 │
   └─────────┘ └────────┘ └────────┘ └────────┘ └────────┘
        ▲           ▲           ▲           ▲           ▲
        └───────────┴───────────┴───────────┴───────────┘
                          │
                     ┌─────┴─────┐
                     │ ui/ + lib/ │  无状态工具
                     └───────────┘
```

**依赖规则（硬性）**：

1. **箭头只能向下**。`core` 不认识 `world`，`world` 不认识 `game`。
2. **`lib/` 与 `ui/` 是叶子**，任何模块都可引用，反向依赖禁止。
3. **跨模块通信走 `main.js` 注入的 ctx**，不允许模块间直接 import彼此。
   ```js
   // ✓ 正确：terrain 通过 ctx 拿到 height 函数
   createCabin({ height: terrain.height, position });
   // ✗ 错误：cabin 直接 import terrain
   import { terrainHeight } from './terrain.js';
   ```
4. **`game/` 可以读 `world/` 的高度函数，但绝不能改 `world/` 的节点**。
   例外：`mergeStatic` 在 main.js 里统一调用，游戏层不碰。

---

## 三、模块职责

### core/ —— 基础设施（488 行）

| 文件 | 职责 | 关键约定 |
| --- | --- | --- |
| `version.js` | **版本单一数据源**：VERSION + CHANGELOG | 改版本只改这里 |
| `logger.js` | 四级日志 + 环形缓冲 + localStorage 持久化 + 全局异常兜底 | 键名 `pastoral-scene:logs` |
| `renderer.js` | 渲染器/阴影/抗锯齿/画质档位与自适应降级 | `TIER_PRESET` 控制三档 |
| `camera.js` | 相机 + OrbitControls + 地面碰撞限制 | `minDistance=8`（调试时需注意） |
| `loop.js` | 主循环、delta 截断、页面隐藏暂停、销毁钩子 | — |

### render/ —— NPR 渲染管线（709 行）

| 文件 | 职责 |
| --- | --- |
| `toonMaterial.js` | 三渲二材质工厂：`onBeforeCompile` 注入纸纹颗粒 + 明暗交界铅笔线 + 暗冷亮暖微染色 |
| `outline.js` | 反向外壳描边（只画外轮廓）+ 视距补偿 + 手绘抖动 + 雾融合 |
| `textures.js` | 程序化 canvas 贴图：石墙/屋瓦/木板/泥地/布艺/光环 |
| `optimize.js` | 静态几何合并：按「材质 + renderOrder」分桶烘焙世界变换 |
| `postfx.js` | 轻量后处理（MSAA + 合成调色，无 Bloom 等重型 pass） |

### sky/ —— 天空与昼夜（320 行）

| 文件 | 职责 |
| --- | --- |
| `skyDome.js` | 渐变天空穹顶 + 程序化星点 + 日月光晕 |
| `dayNight.js` | **关键帧表 + smoothstep 插值 + 指数阻尼**。改配色只编辑顶部 `K` 表 |

### world/ —— 场景内容（2086 行）

每个模块都是一个 `createXxx(opt)` 工厂，返回 `{ group, update }`。

| 文件 | 职责 |
| --- | --- |
| `terrain.js` | 缓坡地形 / 海拔函数 / 河道下切 / 顶点色 AO。**并导出 `palette()`** 给其他模块取色 |
| `river.js` | 蜿蜒小河（流动波纹 + 天空反射） |
| `cabin.js` | 木屋 + 菜园/水井/柴垛/花箱/炊烟。**并导出 `debugParts()`** 穿模诊断快照 |
| `vegetation.js` | 草丛（风摆）/ 野花 / 卵石，全部 InstancedMesh |
| `clouds.js` `hills.js` | 卡通软云 / 远景山丘 |
| `rocks.js` `fence.js` | **程序化**岩石 / 栅栏（替代了命名不符的 GLB） |
| `reuse.js` | 复用 CC0 GLB 的散布与实例化描边 |

### game/ —— 玩法逻辑（3599 行）

| 文件 | 职责 |
| --- | --- |
| `index.js` | **总控状态机**：title → playing → paused → settled |
| `levels.js` | 关卡表 / 难度曲线 / `settle()` 三星规则 |
| `quest.js` `scoring.js` | 目标追踪 / 连击计分 |
| `collectibles.js` | 采集物生成/拾取/磁铁/光环/拾取高亮 |
| `player.js` | 移动/跳跃/涉水/蒙皮动画状态机 |
| `season.js` `orders.js` `animals.js` | 季节 / 订单 / 动物 |
| `hud.js` `hud.css` | 全部界面 |
| `save.js` `input.js` | 存档 / 输入抽象 |

### lib/ —— 程序化几何库（351 行）

`shapes.js` 收敛所有程序化几何：顶点色烘焙、几何扰动、落地归一化、合并释放，
以及岩石/栅栏/蘑菇/柴捆/野花/石子六类构件。**新增道具优先从这里取。**

---

## 四、数据流

### 4.1 启动序列

```
index.html 加载
  └─ main.js 模块顶层同步执行
       ├─ step('renderer')  → createRenderer()      进度 12%
       ├─ step('terrain')   → createTerrain()       进度 26%
       ├─ step('sky')       → createSky()           进度 38%
       ├─ step('world')     → createRiver/Cabin...  进度 52%
       ├─ step('vegetation')→ createVegetation()    进度 66%
       └─ 首帧渲染 → loading.done()隐藏加载层
  └─ 异步 IIFE（不阻塞首帧）
       ├─ step('models')    → loadReusableModels()  进度 80%
       ├─ createRocks / createFence（程序化，同步）
       ├─ step('merge')     → mergeStatic(scene)    进度 90%
       ├─ step('game')      → createGame()          进度 97%
       └─ step('ready')                          进度 100%
```

**关键**：`void document.body.offsetHeight` 在每个 `step()` 后强制同步布局，
否则浏览器不会在两次 step 之间重绘，进度条会卡住。

### 4.2 主循环每帧

```js
loop.add((dt, elapsed) => {
  const adt = frozen ? 0 : dt;                // 视觉回归冻结点
  const aelapsed = frozen ? frozenTime : elapsed;

  if (!frozen) dayNight.update(dt);           // 昼夜阻尼插值
  sky.uniforms.uTime.value = aelapsed;
  updateOutlineTime(aelapsed);
  river.update(adt); vegetation.update(adt);
  clouds.update(adt);hills.update(adt);
  cabin.update(adt, cam.camera);

  if (game && !frozen) game.update(dt);

  // 阴影按需更新：太阳方向变化 > 0.7° 且间隔 > 0.25s 才重算
  shadowCooldown -= dt;
  if (shadowCooldown <= 0 && sunDir.angleTo(shadowAnchor) > 0.012) {
    shadowAnchor.copy(sunDir);
    renderer.shadowMap.needsUpdate = true;
    shadowCooldown = 0.25;
  }

  cam.update();
  panel.setReadout(dayNight.time);
  rendererCtx.reportFrame(dt);                // 画质自适应采样
  postfx.composer.render();
});
```

### 4.3 昼夜联动

`dayNight.js` 的关键帧表 `K` 每项含9 个参数。改动任意一项都会自动传播到：

```
K 表 → 天空穹顶三段渐变 / 星透明度 / 日月光晕
     → 半球光颜色强度 / 方向光方向·强度·色温
     → 距离雾颜色浓度
     → 云朵亮度 / 草亮度（平涂材质需外部给值）
     → 木屋窗光+ 室内点光源
     → 水面色调 × 亮度增益（防夜里水比天亮）
     → 后处理整体色调
```

---

## 五、静态合并的边界

`mergeStatic()` 会把「材质相同 + renderOrder 相同」的静态网格烘焙世界变换后合并。
**必须排除**的对象：

| 排除项 | 标记方式 | 原因 |
| --- | --- | --- |
| 地形 | `userData.noMerge = true` | 后续要做地形交互 |
| 天空穹顶 / 水面 | `userData.noMerge = true` | 自有着色器，逐帧变uniform |
| 炊烟 | `userData.noMerge = true` | 逐帧动画 |
| 玩家 | `userData.dynamic` | 蒙皮 + 动画 |
| 采集物 / 道具 | `userData.dynamic` | 逐帧位移 |
| 游戏家具 | 父级 `userData.noMerge` | 运行时可见性切换 |
| 所有 InstancedMesh | 自动排除 | 实例矩阵 |
| 描边外壳 | `userData.isOutline` | 单独合并成一批 |

> ⚠️ **重要**：`mergeStatic` 之后所有静态构件会变成几个大网格，
> 再想逐个定位某个构件的位置就不可能了。所以 `cabin.js` 的 `debugParts()`
> 必须在**构建时**（合并前）拍快照，不能写成"调用时才遍历"。

---

## 六、调试钩子

全部挂在 `window` 上，不影响 UI：

| 钩子 | 用途 |
| --- | --- |
| `__setTime(h)` | 跳到某时刻（含 UI 同步） |
| `__home()` | 回初始机位 |
| `__lookAt(x,y,z,dist,elev,azim)` | 摆机位（**自动避开 OrbitControls 的 minDistance**） |
| `__freeze(on, t)` | 冻结全部动画（视觉回归用） |
| `__stats()` | fps / draw call / 三角面 / 版本号 / 日志统计 |
| `__scene` `__camera` `__renderer` | three 对象 |
| `__game` | 游戏总控（player / quest / season / animals / order …） |
| `__cabinDebug()` | 木屋构件快照（穿模审计） |
| `__vegSetSeason(s)` | 强制季节染色 |
| `__logDump(n)` / `__logDownload()` | 日志查看/导出 |

---

## 七、相关文档

- [PROJECT-SPEC.md](./PROJECT-SPEC.md) — 项目定位与目标
- [COMPONENT-GUIDELINES.md](./COMPONENT-GUIDELINES.md) — 新增模块规范
- [DEVELOPMENT.md](./DEVELOPMENT.md) — 开发流程
- [REGISTRY.md](./REGISTRY.md) — 素材与道具登记表