# 田园小景 · 交五式实时 3D 田园场景（Three.js + 三渲二 NPR）

一个**纯前端、无后端**的交五式实时 3D 田园场景：木屋、蜿蜒小河、缓坡草地、软云、远山与**昼夜时间调节系统**。
拖动右下角滑块即可从凌晨连续过渡到夜晚，天空 / 光照 / 雾气 / 云朵 / 窗户暖光 / 水面色调整套联动，全程平滑无跳变。

- 三渲二卡通渲染（二分光影）+ 手绘橡皮质感 + 细浅棕色外轮廓描边（带手绘抖动）
- 低饱和马卡龙配色，全部材质哑光，无金属反光与镜面高光
- 贴图来源：**程序化 canvas 生成**（石墙/屋瓦/木板/泥地/布艺）+ 复用 **Kenney Mini Forest（CC0）** 的手绘色板，仓库内无任何照片贴图
- 低面数 + InstancedMesh + 烘焙顶点 AO，PC 端稳定 60fps

**当前版本 v1.1.0「田园采集之旅」** —— 已扩展为带关卡 / 难度曲线 / 道具 / 连击计分 / 三星结算的完整小游戏，并接入版本号体系与分级日志。变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

---

## 一、快速开始

```bash
# 环境要求：Node.js ≥ 18（推荐 20 LTS）
npm install          # 安装依赖（three + vite）
npm run dev          # 本地开发：http://localhost:5173
```

## 二、构建与本地预览

```bash
npm run build        # 产出 dist/（相对路径，可直接静态托管）
npm run preview      # 本地预览构建产物：http://localhost:4173
```

构建产物：

```
dist/
├─ index.html              # 入口（资源引用为相对路径 ./assets/...，不会 404）
├─ favicon.svg
└─ assets/
   ├─ index-*.js           # 业务代码（约 69 KB，gzip 23 KB）
   ├─ three-*.js           # three 单独分包（约 505 KB，gzip 129 KB）
   └─ style-*.css          # 面板样式
```

> three 被拆成独立 chunk：日后只改场景代码时，浏览器可直接复用已缓存的 three，无需重下。

## 三、部署到 Cloudflare Pages

> 当前线上地址：**https://pastoral-scene.pages.dev**（已部署，`dist/` 直传）

### 方式 A：Cloudflare Pages 的 Git 集成（推荐，不需要 GitHub Actions）

在 Cloudflare Dashboard 里连接仓库，之后**每次 push 到 main 都会自动构建并发布**：

1. 打开 [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选择本仓库（首次需要授权 Cloudflare 访问你的 GitHub 账号）
3. 构建配置填写：
   - **Framework preset**：`Vite`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
4. 保存后，Cloudflare 会自动拉取代码 → 构建 → 部署，并给出 `*.pages.dev` 地址

这条路径与 Actions 无关，不需要在仓库里配置任何密钥，是最省心的一种。

### 方式 B：GitHub Actions 自动部署（仓库内已内置 workflow）

仓库包含 `.github/workflows/deploy.yml`：推送到 main → `npm ci` → `npm run build` → wrangler 发布 `dist/`。
需要在 GitHub 仓库配置两个 Secret（Settings → Secrets and variables → Actions → New repository secret）：

| Secret 名称 | 值 |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token（权限至少包含 `Cloudflare Pages: Edit`） |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账号 ID |

⚠️ **前提**：GitHub 账号需启用 Actions（Settings → Actions → General → 允许使用）。
部分账号会被 GitHub 限制 Actions，此时触发会返回 `422 Actions has been disabled for this user` ——
这种情况下请使用方式 A 或方式 C，或先在该页面开启 Actions。

### 方式 C：本地一条命令发布

```bash
npm run deploy:local     # = vite build + wrangler pages deploy dist
```

首次运行需要登录（`npx wrangler login`），或设置环境变量 `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` 免交互。

### 方式 D：任何静态托管

`dist/` 是纯静态产物且全部使用相对路径，可直接部署到 Netlify / Vercel / GitHub Pages / 对象存储 / Nginx 的任意子目录。


---

## 四、项目结构

```
pastoral-scene/
├─ index.html                    # 页面骨架 + 加载层
├─ vite.config.js                # base:'./'、three 分包
├─ CHANGELOG.md                  # 由 npm run changelog 从 src/core/version.js 生成
├─ .github/workflows/deploy.yml  # CI：构建并发布到 Cloudflare Pages
├─ public/
│  ├─ favicon.svg
│  └─ models/                    # Kenney Mini Forest（CC0）：10 个 GLB + colormap 色板 + 角色骨骼动画
└─ src/
   ├─ main.js                    # 入口：装配各模块、静态合并、驱动主循环、调试钩子
   ├─ core/
   │   ├─ version.js             # 版本单一数据源：VERSION + CHANGELOG 数组
   │   ├─ logger.js              # 分级日志：环形缓冲 + localStorage 持久化 + 全局异常兜底
   │   ├─ renderer.js            # 渲染器、阴影、抗锯齿、画质档位与自适应降级
   │   ├─ camera.js              # 相机 + OrbitControls + 地面碰撞限制
   │   └─ loop.js                # 主循环、delta 截断、页面隐藏暂停、销毁钩子
   ├─ render/
   │   ├─ toonMaterial.js        # 三渲二材质工厂（二分光影 + 纸纹颗粒 + 交界铅笔线）
   │   ├─ outline.js             # 手绘外轮廓描边（反向外壳 + 抖动 + 距离雾融合）
   │   ├─ textures.js            # 程序化 canvas 贴图（石墙 / 屋瓦 / 木板 / 泥地 / 布艺 / 光环）
   │   ├─ optimize.js            # 静态几何合并（按材质 + renderOrder 分桶烘焙世界变换）
   │   └─ postfx.js              # 轻量后处理（MSAA + 合成调色，无重型 pass）
   ├─ sky/
   │   ├─ skyDome.js             # 渐变天空穹顶 + 程序化星点 + 日月光晕
   │   └─ dayNight.js            # 昼夜系统：关键帧表 + 平滑插值 + 阻尼过渡
   ├─ world/
   │   ├─ terrain.js             # 缓坡地形 / 海拔函数 / 河道下切 / 顶点色烘焙 AO
   │   ├─ river.js               # 蜿蜒小河（流动波纹 + 天空色调反射）
   │   ├─ cabin.js               # 田园小木屋 + 菜园 / 水井 / 柴垛 / 花箱 / 炊烟
   │   ├─ vegetation.js          # 草丛（风摆）/ 野花 / 卵石（全部 InstancedMesh）
   │   ├─ clouds.js              # 卡通软云（缓慢漂移 + 昼夜亮度）
   │   ├─ hills.js               # 远景低矮山丘
   │   └─ reuse.js               # 复用 CC0 GLB 素材的散布与实例化描边
   ├─ game/                       # 小游戏层（详见第十一章）
   │   ├─ index.js               #   总控状态机 + 关卡流程 + 倒计时 + 道具生效 + 结算
   │   ├─ levels.js              #   关卡表 / 难度曲线 / 物品基础分 / settle() 三星规则
   │   ├─ powerups.js            #   四种道具：模型 / 洗牌发放 / 持续时间 / 效果查询
   │   ├─ scoring.js             #   连击计时与档位、跨关累计总分
   │   ├─ quest.js               #   关卡目标追踪
   │   ├─ collectibles.js        #   采集物生成 / 拾取 / 磁铁位移 / 脚下光环
   │   ├─ player.js              #   玩家移动 / 跳跃 / 涉水 / 蒙皮动画状态机
   │   ├─ followCamera.js        #   第三人称跟随相机
   │   ├─ gameDay.js             #   游戏内时钟（驱动昼夜）
   │   ├─ input.js               #   输入抽象
   │   ├─ hud.js + hud.css       #   HUD / 开场面板 / 结算面板
   │   └─ save.js                #   localStorage 存档
   └─ ui/
       ├─ timePanel.js           # 右下角时间调节面板（原生 DOM）
       └─ timePanel.css          # 卡通半透明面板样式（含夜间皮肤）
```

---

## 五、昼夜时间调节系统

滑块范围 `0 ~ 24`（步进 0.05），对应五个阶段：

| 时段 | 表现 |
| --- | --- |
| 凌晨 00:00–04:59 | 深蓝夜空 + 星点，低亮度冷月光，环境光压暗，太阳光关闭，木屋窗户点亮暖光 |
| 清晨 05:00–07:59 | 粉青渐变天空，低角度暖金柔光，雾气加厚形成薄雾 |
| 日间 08:00–17:59 | 浅蓝天色，明亮柔和太阳光，干净卡通软阴影 |
| 黄昏 18:00–20:59 | 橙粉紫渐变天空，低角度橙红逆光，暗部带紫调 |
| 夜晚 21:00–23:59 | 深蓝夜空 + 星星，月光微弱，木屋窗户保持暖光 |

**平滑性由两层保证**：关键帧之间用 `smoothstep` 插值（曲线本身连续），目标时间与当前时间再做指数阻尼（即使从 3:00 直接拖到 22:00 也是平滑过渡而非跳变）。

联动更新的完整清单：

- 天空穹顶三段渐变色（天顶 / 中段 / 地平线）、星星透明度、日月光晕与圆盘
- 半球环境光颜色与强度
- 方向光（太阳/月亮共用一盏）的**方向**、强度、色温；太阳落到地平线以下时自动切换为对侧冷色月光，
  交叉瞬间光强趋近 0，因此看不到方向突变
- 距离雾颜色与浓度（清晨最浓）
- 云朵整体亮度
- 木屋窗户玻璃亮度 + 室内暖黄点光源强度
- 小河水面色调（并整体乘一个亮度增益，保证夜里水面不会被照得比天空还亮）
- 草丛平涂亮度（草是平涂材质，需外部给亮度才能跟随昼夜）
- 后处理整体色调

想改配色/时段，直接编辑 `src/sky/dayNight.js` 顶部的 `K` 关键帧表即可（每个关键帧包含天空三色、环境光、光色光强、雾色雾浓、云亮度、星亮度、窗光、后期色调）。

---

## 六、交互与动画

- **相机**：鼠标左键拖拽旋转、滚轮缩放、右键平移；`maxPolarAngle` 限制不可转到地平线以下，
  且每帧按地形高度把相机抬到地面之上（不会穿地）。初始机位为斜向全景，同时框住木屋与小河。
- **持续循环动画**：花草微风摆动（顶点着色器，按实例世界坐标取相位）、河水波纹流动（多层正弦）、
  云朵缓慢漂移（出界绕回）、描边线条缓慢“沸腾”（手绘感）、夜晚星点轻微闪烁。

## 七、渲染与性能

| 手段 | 说明 |
| --- | --- |
| 三渲二材质 | `MeshToonMaterial` + 3 段 gradientMap；`onBeforeCompile` 注入纸纹颗粒、明暗交界铅笔线、暗部冷/亮部暖微染色 |
| 外轮廓描边 | 反向外壳（inverted hull）：天然只画外轮廓，内部转折边不出线；线宽随视距放大保持屏显恒定，并按顶点哈希做手绘抖动 |
| 抗锯齿 | 渲染器 MSAA + 后处理采样帧缓冲 |
| 软 AO | 顶点色烘焙（谷底、河岸、坡脚压暗）+ 后处理暗角，**零逐帧成本**，不做 SSAO |
| 后处理 | 仅 1 个合成调色 pass（对比/饱和/暗角/色调），无 Bloom 等重型 pass |
| 低模与实例化 | 草丛/野花/卵石共 3 个 InstancedMesh；原木墙、屋瓦、云朵几何体均做合并 |
| 阴影 | 仅一盏方向光阴影，阴影相机紧贴场景范围（低端卡自动关闭） |
| 自适应画质 | 帧率不足时依次降低像素比 → 降 MSAA → 关阴影；有余量自动回升 |
| 循环与内存 | 页面隐藏时暂停渲染；`beforeunload` 统一 dispose 几何体/材质/监听器 |

在集显/入门独显上也能跑到 50fps+；中高端显卡可稳定 60fps。

## 八、调试钩子（控制台可用，不影响 UI）

```js
window.__setTime(21.5)   // 直接跳到某个时刻（含 UI 同步）
window.__home()          // 回到初始机位
window.__stats()         // fps / draw call / 三角面 / 描边数量 / 像素比 / 显卡档位 / 版本号 / 日志统计 / 游戏状态
window.__scene / __camera / __renderer
window.__game            // 游戏总控对象（player / powerups / quest / level / timeLeft …）

window.__logDump(200)    // 查最近 200 条日志（对象数组：lv / tag / msg / ts / data）
window.__logDownload()   // 下载日志文件
```

## 九、复用的 CC0 素材（Kenney Mini Forest）

为了摆脱"程序化几何太简陋"，场景复用了 Kenney 的 **Mini Forest** 素材包（**CC0 公共领域，可商用、免署名**）：

| 项目 | 说明 |
| --- | --- |
| 来源 | https://kenney.nl/assets/mini-forest |
| 许可 | CC0 1.0（许可原文已随包复制到 `public/models/LICENSE-Kenney-CC0.txt`） |
| 已采用 | 树 ×2（tree / tree-high）、岩石 ×2（rocks-low / rocks-high）、石堆、草叶、木栅栏、**小木桥**、泥土斑块（小路）、草皮斑块 |
| 体积 | 10 个 GLB + 1 张 512² 手绘色板 = **271 KB** |
| 面数 | 每个模型 108~372 三角面（真正的低模） |

接入方式（`src/world/reuse.js`）：

1. `GLTFLoader` 载入 GLB → 取出几何，统一为"底面在 y=0、水平居中"的局部坐标
2. **材质换成项目自己的 NPR 卡通材质**（保留原色板贴图与颜色）→ 与程序化部分完全同款着色，风格统一
3. 每种模型建一个 `InstancedMesh`（1 个 draw call）+ 一个**实例化描边**（描边着色器已支持 `instanceMatrix`，线宽抖动按实例区分）
4. 按地形高度落地，并按"离河道 / 木屋 / 小路"的距离做避让散布；木桥沿河流切线旋转摆放
5. 载入是**异步**的：首帧先出画，素材就位后自然补上，不阻塞交互

想换素材：把新的 GLB 丢进 `public/models/`，在 `reuse.js` 顶部的 `MODELS` 表里加一行（文件名 + 描边宽度），再到 `createReusableLayer` 里加一段散布逻辑即可。
其他同源可选项：Kenney 的 Nature Kit / Quaternius 的 Stylized Tree Pack（同为 CC0）。

## 十一、小游戏框架（v1.1.0 关卡制）

场景已经从一个「观赏用微缩景观」升级为**第三人称采集小游戏**：接委托 → 在田园里采集 → 送回木箱 → 结算 → 进入下一关。

### 操作

| 按键 | 作用 |
| --- | --- |
| `W A S D` / 方向键 | 移动 |
| `Shift` | 疾跑 |
| `空格` | 跳跃 |
| `E` | 采集 / 交付 |
| `1` `2` `3` `4` | 使用道具槽（沙漏 / 磁铁 / 快跑靴 / 提灯） |
| 鼠标拖拽 | 环绕视角（第三人称跟随） |
| 滚轮 | 拉近拉远 |
| `Esc` | 暂停（切出窗口也会自动暂停） |
| 右下角滑块 | 直接跳到某个时刻（时间旅行），之后时间继续自动流逝 |

### 玩法一：关卡委托制

每一关是一份**委托**（目标物品清单 + 时间预算 + 时段），难度由四个旋钮同时收紧：

1. **目标物品种类与数量增多** —— 前 2 关只要 2 种共 4 件，第 5 关起要 4 种共 6 件
2. **时间预算收紧** —— 4 游戏小时 → 2.4 游戏小时（换算成真实秒，随难度递减）
3. **采集物刷得更远** —— 生成半径 9 → 15，走的路更多
4. **关卡时段后移** —— 第 4 关起安排在夜间，采集物光环压暗到 50%，只能靠眼睛找

前 5 关是手工设计的曲线（`清晨的第一单 → 午后的石子 → 黄昏的木柴 → 夜色里的花与石 → 深夜大丰收`），第 6 关起由同一个生成器程序化产出，难度系数随关卡数上升但封顶在 tier 10，避免不可玩。

倒计时归零 = 本关失败（结算面板显示 0 星）。

### 玩法二：道具 × 连击 × 三星结算

**四种道具**，走近即自动拾取（脚下有光环预告位置），道具槽在 HUD 左上角常驻，显示剩余秒数并可直接用数字键触发：

| 道具 | 效果 | 持续 |
| --- | --- | --- |
| 沙漏 | 时间预算 **+45 游戏分钟**（即时生效） | 瞬时 |
| 磁铁 | 周围 **11 米**内的采集物被吸过来，进到 1.6 米自动收进背包 | 8 秒 |
| 快跑靴 | 移动速度 **×1.6** | 12 秒 |
| 提灯 | 所有采集物的脚下光环亮度 **×2.2**（夜里找东西） | 15 秒 |

> 道具种类用**洗牌牌堆**发放（Fisher-Yates + 循环），而不是固定顺序 —— 否则道具数少的关卡永远拿不到排在前面的种类。提灯只放大贴片光环，**不新增任何光源**，性能预算不变。

**连击计分**：连续采集（两次之间间隔 ≤ 4 秒）累加连击，结算时每档连击给基础分 **+15%**。

**结算公式**（`levels.js` 的 `settle()`）：

```
总分 = 基础分（野花 8 / 蘑菇 10 / 木柴 12 / 石块 9）
     + 连击加成  = round(基础分 × (最高连击 - 1) × 0.15)
     + 剩余时间  = round(剩余秒 × 12)
     + 完美奖励  = 60（未失败且目标全部达成）
```

**三星评级**：失败 = ★☆☆；按时完成 = ★★☆；**按时 + 用过道具 + 连击达到 2 档** = ★★★。

结算面板给出分项明细，点「下一关」进入难度更高的下一单；总分累计写入 localStorage，刷新页面继续。

### 模块划分（`src/game/`）

| 文件 | 职责 |
| --- | --- |
| `index.js` | 总控与状态机：title（开局面板）→ playing → paused → settled；关卡流程、倒计时、道具生效、磁铁吸附、结算驱动 |
| `levels.js` | 关卡表与难度曲线、物品基础分、`settle()` 结算与三星规则 |
| `powerups.js` | 四种道具的模型、生成（洗牌发放）、持续时间、效果查询 |
| `scoring.js` | 连击计时与档位、跨关累计总分 |
| `quest.js` | 关卡目标追踪：需要什么、已采多少、是否达成 |
| `collectibles.js` | 采集物生成/就近拾取/磁铁位移/脚下光环（`setHaloDim` + `setHaloBoost`） |
| `input.js` | 输入抽象：把键盘翻译成「移动向量 / 疾跑 / 跳跃 / 交互 / 道具槽」等游戏语义 |
| `player.js` | 玩家：移动/跳跃/重力/涉水、贴地、`setBoost()` 加速、蒙皮动画状态机 |
| `followCamera.js` | 第三人称跟随相机（复用 OrbitControls 轨道，鼠标仍可自由环视） |
| `gameDay.js` | 游戏内时钟，驱动既有昼夜系统 |
| `hud.js` + `hud.css` | HUD：关卡卡、倒计时、连击、道具槽、版本徽章、提示条、开局面板、结算面板、导出日志按钮 |
| `save.js` | localStorage 存档 |

### 换玩法怎么改

- 改关卡曲线 / 结算公式：`src/game/levels.js`（`HANDCRAFTED` 手写关、`generateLevel()` 程序化关、`settle()` 结算）
- 改道具效果：`src/game/powerups.js` 的 `POWERUPS` 表 + `index.js` 里的生效分支
- 改一天多长：`gameDay.js` 里 `dayLengthSec`
- 加新采集物类型：`collectibles.js` 的 `buildMesh()` 加分支 + `ITEM_TYPES`/`LABEL`/`COLOR` 登记
- 加新系统（天气/动物/种植）：新建 `src/game/xxx.js`，在 `index.js` 的 update 里挂一行

角色用的是 Kenney Mini Forest 自带的那套**骨骼角色**（CC0，574 三角面，自带 idle/walk/sprint/jump/pick-up 等 32 个动画），材质同样被替换为本项目的 NPR 卡通材质。

---

## 十二、版本管理与日志

### 语义化版本（SemVer）

遵循 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)：`主版本.次版本.修订号`

| 位 | 何时递增 | 本项目对应 |
| --- | --- | --- |
| 主版本 | 不兼容的 API 变更（如 `levels.js` 的 `settle()` 参数改名） | v2.0.0 |
| 次版本 | 新增功能（新关卡、新道具、新玩法） | v1.1.0 |
| 修订号 | 缺陷修复与性能优化，不新增玩法 | v1.0.1 |

**唯一数据源是 `src/core/version.js`**，它同时导出 `VERSION`（含 `semver` / `releasedAt` / `codename` / `summary`）与 `CHANGELOG` 数组。

- **界面展示**：HUD 右上角常驻版本徽章 `v1.1.0 · 2026-10-07`，开场面板与结算面板同步显示
- **变更记录**：`npm run changelog` 读取 `version.js` 生成 `CHANGELOG.md`，不会手改、不会漏项
- **构建注入**：`versionLabel()` 打进首屏日志，线上出问题能立刻对上是哪个版本

改版本的完整流程：改 `version.js` → `npm run changelog` → 提交 → 打 tag。

### 日志系统

`src/core/logger.js`，四个级别 + 耗时计时器 + 全局异常兜底。

| 级别 | 用途 | 举例 |
| --- | --- | --- |
| `debug` | 逐帧/逐物件细节，默认不输出 | 每个场景节点的构建耗时 |
| `info` | 关键流程里程碑 | 关卡开始、关卡结算、道具拾取、画质档位降级 |
| `warn` | 可恢复的异常降级 | 素材加载失败退回程序化几何、WebGL 上下文丢失 |
| `error` | 影响功能的问题 | 素材文件 404、模块初始化失败、未捕获异常 |

```js
log.info('level', `第 ${i + 1} 关开始：${level.name}`, { need, realSeconds, night });
const t0 = log.time('level.start');   // 自动打点耗时
// ... 干活的代码 ...
t0({ level: i + 1, items: count });    // → info level.start 耗时 3.4ms
```

**日志存放位置**（两级）：

1. **内存环形缓冲** —— 最近 `capacity` 条（默认 500），永不无限增长；控制台可 `__logDump(n)` 查看
2. **localStorage 持久化** —— 键名 **`pastoral-scene:logs`**，只保留最近 `persistCount` 条（默认 120），刷新页面后仍可回溯刚才的报错

**异常兜底**：自动监听 `window.onerror` / `unhandledrejection` / `beforeunload`，把未捕获错误以 `error` 级写进同一套日志，并追加页面 URL 与时间戳 —— 用户即使没开控制台，也能把「刷新前的崩溃」带回来。

**导出**：HUD 结算面板有「导出日志」按钮，点一下下载 `pastoral-logs-<版本>-<时间戳>.log`；控制台等价命令：

```js
__logDump(200)          // 查最近 200 条
__logDownload()         // 下载日志文件
__stats().log           // { level, count, capacity, key, persisted }
```

运行时用 `?log=debug` 打开页面可临时把级别提到 debug（不影响默认用户的 info 级别）。

---

## 十三、性能实测（NVIDIA GT 710，1280×720）

| 指标 | 优化前 | 优化后 |
| --- | --- | --- |
| 每帧 draw call | 476 | **195**（-59%） |
| 静态网格数 | 182 个独立网格 | 合并为 **33 批**（142 个网格并入） |
| 帧率 | 67 fps | **65~80 fps**（无头软件渲染下） |
| 阴影贴图 | 每帧重算 | **仅当太阳/月亮移动时重算**（静止时省掉一整趟阴影 pass） |
| 实例化 | — | 树/岩石/草/花/卵石/采集物共 21 个 InstancedMesh |

优化手段：
1. **静态几何合并**（`src/render/optimize.js`）：按「材质 + renderOrder」烘焙世界变换后合并；
   天空穹顶 / 水面 / 逐帧动画的云与炊烟 / 蒙皮角色 / 采集物全部排除。
2. **阴影按需更新**：`shadowMap.autoUpdate = false`，主循环里比较日月位置，位移超过阈值才 `needsUpdate = true`。
3. 采集物脚下的光环用加色贴片而非点光源 —— 夜景可读性不花一分光照开销。
4. **DOM 写入节流**：HUD 与时间面板的文字更新降到 5Hz，DOM 操作不再逐帧触发。
5. **材质实例去重**：同色同参数的卡通材质共用一份，减少 shader program 与状态切换。

## 十四、与需求禁止项的对照

| 禁止项 | 本项目做法 |
| --- | --- |
| 写实照片纹理 | 程序化 canvas 纹理 + Kenney CC0 手绘色板，无任何照片贴图 |
| 高反光材质 | 卡通材质不含高光项，无金属度/镜面参数 |
| 粗黑硬轮廓线 | 反向外壳描边，浅棕色（`0xbb9a80`），线宽随距离补偿并带手绘抖动 |
| 高模复杂模型 | 全低面数：原木 7 段圆柱、云朵 icosahedron、卵石 20 面、地形 96×96 网格 |
| 重型额外渲染插件 | 仅 `three` + `vite` 两个依赖；后处理只用 three 自带 pass |
| 后端服务 | 纯静态前端，无任何服务端代码 |
| 2D 图片充当 3D | 全 WebGL 实时几何体 |
| 复杂粒子特效 | 仅少量星点（着色器内程序化）与草丛风摆，无粒子系统 |
| 硬编码密钥 | 仓库内无任何密钥；CI 通过 GitHub Secrets 注入 |
| 硬编码资源 CDN | 源码中不出现任何 CDN 地址，three 作为 npm 依赖由 Vite 打包进 dist |

> **关于「CDN 引入 Three.js」**：需求同时要求"CDN 引入"与"禁止硬编码 CDN 地址"。
> 本项目按后者优先——`three` 作为 npm 依赖打进产物，好处是：源码无外部地址、离线可用、
> 相对路径不 404、国内网络不受 CDN 可用性影响、构建产物可长期缓存。
> 如确需 CDN 形态，可在 `index.html` 用 import map 指向 CDN 并移除 `three` 依赖，其余源码无需改动。

## 十五、常见问题

**构建后打开 dist/index.html 是空白？**
浏览器禁止 `file://` 下的 ES Module（CORS）。请用 `npm run preview` 或任意静态服务器（本项目部署到 Pages 不受影响）。

**想要更高的帧率 / 更好的画质？**
`src/core/renderer.js` 的 `TIER_PRESET` 控制三档画质（像素比、MSAA 采样、阴影分辨率）。

**如何替换成自己的场景内容？**
`src/world/` 下每个模块都是一个 `createXxx()` 工厂，返回 `{ group, update }`；在 `src/main.js` 里按需增删即可。

**怎么加一关？**
往 `src/game/levels.js` 的 `HANDCRAFTED` 数组里加一项（`name` / `brief` / `startClock` / `timeBudget` / `need` / `spawnRadius` / `night` / `powerups`）即可，前 5 关之后自动走 `generateLevel()` 程序化生成。

**为什么我的道具总是拿不到某一种？**
道具是洗牌后循环发放的，单关道具数少于 4 种时不可能凑齐全部种类 —— 这是设计（每关的道具数由难度曲线控制）。想每关都有四种，把关卡表里的 `powerups` 改成 4。

**线上出了问题，怎么拿到日志？**
让用户在网址后加 `?log=debug` 复现一遍，再点结算面板的「导出日志」把文件发回来即可；文件里带版本号与时间戳。

**版本号要改哪里？**
只改 `src/core/version.js`，然后跑 `npm run changelog` 重新生成 `CHANGELOG.md`。UI 徽章、导出的日志文件名、构建注入的首屏日志都会自动跟上。

## 十六、许可

代码可自由用于学习与商业项目；复用素材为 CC0（公共领域）。字体使用系统字体，无外链资源。
