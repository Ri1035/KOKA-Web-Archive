<div align="center">

# 🌾 田园小景

**三渲二实时 3D 田园采集游戏**

拖动时间滑块从凌晨走到夜晚 · 四季轮转改变物产 · 每日 NPC 上门下单

[![版本](https://img.shields.io/badge/version-v1.4.0-8fc47a?style=flat-square)](https://pastoral-scene.pages.dev)
[![Three.js](https://img.shields.io/badge/Three.js-0.169-黑?style=flat-square)](https://threejs.org)
[![许可](https://img.shields.io/badge/素材-CC0-橙?style=flat-square)](./public/models/LICENSE-Kenney-CC0.txt)
[![依赖](https://img.shields.io/badge/依赖-仅%202%20个-8fc47a?style=flat-square)](#技术栈)

[在线试玩](https://pastoral-scene.pages.dev) · [快速开始](#-快速开始) · [文档](#-文档地图)

</div>

---

## 📸 这是什么

一个**纯前端、无后端**的三渲二（NPR）实时 3D 田园场景 —— 木屋、蜿蜒小河、缓坡草地、软云、远山，
以及一套完整的**昼夜时间调节系统**。

拖动右下角滑块，天空 / 光照 / 雾气 / 云朵 / 窗户暖光 / 水面色调整套联动，全程平滑无跳变。
在此之上还有**四季轮转、天气变化、NPC 订单、母鸡养殖**构成的采集玩法闭环。

<div align="center">

| 视觉 |玩法 | 工程 |
| --- | --- | --- |
| 二分光影 + 手绘纸纹 | 关卡委托制 + 难度曲线 | 零后端 · 静态托管 |
| 细浅棕描边（带手绘抖动） | 四种道具 × 连击 × 三星| 依赖仅 2 个 |
| 程序化贴图，零照片 | 四季影响物产与天气 | draw call 138 |
| 全部材质哑光无高光 | 8 位 NPC 客户与报酬倍率 | 9 机位视觉回归门禁 |

</div>

---

## 🎮 玩法速览

| 按键 | 作用 |
| --- | --- |
| `W A S D` / 方向键 | 移动 |
| `Shift` | 疾跑 |
| `空格` | 跳跃 |
| `E` | 采集 / 交付 / 喂食 / 捡蛋 |
| `1` `2` `3` `4` | 使用道具 |
| 鼠标拖拽 | 环绕视角 |
| 滚轮 | 拉近拉远 |
| `Esc` | 暂停 |
| 右下角滑块 | 时间旅行（跳到任意时刻） |

**核心循环**：接单 → 按季节与订单采齐 → 送回木箱 → 三星结算 → 更高难度的下一单。

---

## 🚀 快速开始

```bash
# 需要 Node.js ≥ 18
npm install
npm run dev        # → http://localhost:5173
```

其他命令：

```bash
npm run build      # 产出 dist/
npm run preview    # 预览产物
npm run verify     # 提交前完整验证（构建 + 素材校验 + 视觉回归）
npm run deploy     # 发布到 Cloudflare Pages
```

📦 构建产物约 **210 KB**（gzip ~76 KB，three 单独分包可长期缓存）。

---

## ✨ 特性

### 视觉

- **三渲二卡通渲染** —— `MeshToonMaterial` + 3 段 gradientMap 二分光影
- **橡皮手绘质感** —— `onBeforeCompile` 注入纸纹颗粒、明暗交界铅笔线、暗冷亮暖微染色
- **细浅棕描边** —— 反向外壳（inverted hull），天然只画外轮廓，线宽随视距补偿 + 顶点哈希抖动
- **零照片贴图** —— 石墙/屋瓦/木板/泥地/布艺全部 canvas 程序化生成
- **全部材质哑光** —— 不含任何高光项、金属度、镜面参数

### 玩法

| 系统 | 说明 |
| --- | --- |
| 关卡委托制 | 5 个难度旋钮同时收紧；前 5 关手工设计，之后程序化生成 |
| 四季系统 | 每 3 游戏日进一季，影响植被配色、可采集物种类、天气权重 |
| 天气 | 晴/多云/雨/雪按日确定性生成，影响时间预算与移动速度 |
| NPC订单 | 8 位客户，各有偏好物品与报酬倍率（×1.07~×1.60） |
| 道具 ×4 | 沙漏（+45 分钟）/ 磁铁（吸物）/ 快跑靴（×1.6）/ 提灯（光环 ×2.2） |
| 连击计分 | 连续采集 ≤4 秒内累加，结算每档 +15% |
| 动物 | 母鸡游走可喂食下蛋；雁阵随机飞过 |

### 工程

| 手段 | 效果 |
| --- | --- |
| 静态几何合并 | 142 个网格并入 33 批 |
| InstancedMesh | 树/岩石/草/花/采集物/动物共 20+ 个实例网格 |
| 阴影按需更新 | 太阳位移 > 0.7° 且间隔 > 0.25s 才重算，静止时零开销 |
| 软 AO | 顶点色烘焙 + 后处理暗角，**零逐帧成本** |
| 自适应画质 | 帧率不足依次降像素比 → 降 MSAA → 关阴影 |
| **GLB 导入校验** | 自动检出「贴图色相与文件名语义不符」等问题 |
| **视觉回归门禁** | 9 机位逐像素比对，改模型时自动发现渲染错误 |

---

## 🗂️ 项目结构

```
pastoral-scene/
├── AGENTS.md                 协作与代码规范（改代码前必读）
├── README.md                 本文
├── DESIGN.md                 视觉设计规范
├── TODO.md                   开发计划与进度
├── CHANGELOG.md              版本记录（由脚本生成）
├── docs/                详细文档
│   ├── PROJECT-SPEC.md           项目定位与产品目标
│   ├── ARCHITECTURE.md           架构 / 目录 / 数据流
│   ├── COMPONENT-GUIDELINES.md   模块开发规范 + 自检清单
│   ├── PAGE-STRUCTURE.md         页面结构与 DOM 层级
│   ├── DEVELOPMENT.md            开发流程与调试钩子
│   ├── REGISTRY.md               模型 / 贴图 / 道具登记表
│   └── DEPLOYMENT.md构建与部署
├── scripts/                 工具脚本
│   ├── gen-changelog.mjs         从 version.js 生成 CHANGELOG
│   └── check-gltf.mjs            GLB 导入校验
├── .devtools/               20 个验证脚本 + 视觉基线
└── src/                     7241 行 / 7 个模块
    ├── main.js                   入口：装配 / 主循环 / 调试钩子
    ├── core/         488 行     基础设施
    ├── render/       709 行     NPR 渲染管线
    ├── sky/320 行     天空与昼夜
    ├── world/       2086 行     场景内容
    ├── game/        3599 行     玩法逻辑
    ├── ui/           514 行     界面
    └── lib/          351 行     程序化几何库
```

---

## 🛠️ 技术栈

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 渲染 | Three.js 0.169 | WebGL2，ES Module |
| 构建 | Vite 5 | `base:'./'`，three 单独分包 |
| 语言 | 原生 ES Module JS | 无框架、无 TypeScript |
| 样式 | 原生 CSS + 设计令牌 | CSS 变量 |
| UI | 原生 DOM | 无 UI 库 |
| 依赖 | **2 个** | three + vite |

---

## 🎨 设计原则

1. **程序化优先** —— 形状可控、颜色自洽、不增包体
2. **令牌统一** —— 间距/圆角/阴影/配色/动效全部走 `ui-tokens.css`
3. **可复现** —— 所有散布用种子 rng，视觉回归才有意义
4. **根因注释** —— 修 bug 时在原处写明「当时为什么错」
5. **不靠肉眼验收** —— 视觉问题先量数据（包围盒、色相、差异热力图）

📖 完整规范见 [DESIGN.md](./DESIGN.md)。

---

## 🔧 调试

```js
__setTime(21.5)              // 跳到某时刻
__lookAt(x,y,z, dist, ...)   // 摆机位（自动避开 OrbitControls 限制）
__freeze(true)               // 冻结全部动画
__stats()                    // fps / draw call / 三角面 / 日志统计
__game.season.setDay(10)     // 跳到冬天
__logDump(200)               // 查最近 200 条日志
```

📖 全部钩子见 [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md#四调试钩子)。

---

## 📊 性能

在NVIDIA GT 710 上实测（1280×720）：

| 指标 | 数值 |
| --- | --- |
| draw call | **138~168**（优化前 476） |
| 三角面 | ~37 万 |
| 帧率 | 68~93 fps |
| 依赖体积 | 210 KB（gzip 76 KB） |
| 首屏 | ~1~2 秒 |

---

## 🎨 素材来源

复用 **Kenney Mini Forest**（[官网](https://kenney.nl/assets/mini-forest)），
**CC0 公共领域**，可商用、免署名。许可原文见 `public/models/LICENSE-Kenney-CC0.txt`。

> ⚠️ 部分 GLB 存在「UV 指向共用色板导致颜色与命名不符」的问题
> （如"岩石"渲染成紫碑、"石块"渲染成红三角），已改用程序化生成替代。
> `npm run check:gltf` 可检出这类问题。

---

## 📚 文档地图

| 我想… | 看 |
| --- | --- |
| 快速跑起来 | 本文「快速开始」 |
| 知道要做什么 | [TODO.md](./TODO.md) |
| 改代码 | [AGENTS.md](./AGENTS.md) → [docs/COMPONENT-GUIDELINES.md](./docs/COMPONENT-GUIDELINES.md) |
| 加新模块 | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) |
| 加素材 / 道具 | [docs/REGISTRY.md](./docs/REGISTRY.md) |
| 改界面 | [docs/PAGE-STRUCTURE.md](./docs/PAGE-STRUCTURE.md) |
| 改配色 / 动效 | [DESIGN.md](./DESIGN.md) |
| 调试排查 | [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) |
| 发布上线 | [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) |
| 了解产品目标 | [docs/PROJECT-SPEC.md](./docs/PROJECT-SPEC.md) |

---

## 🚀 部署

```bash
npm run build
CLOUDFLARE_API_TOKEN=xxx CLOUDFLARE_ACCOUNT_ID=yyy npm run deploy
```

`dist/` 是纯静态产物且全部相对路径，可直接托管到 Cloudflare Pages / Netlify /
Vercel / GitHub Pages / 对象存储 / Nginx 任意子目录。

📖 四种部署方式对比见 [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md#三部署方式)。

---

## 📄 许可

代码可自由用于学习与商业项目；复用素材为 CC0（公共领域）；字体使用系统字体，无外链资源。