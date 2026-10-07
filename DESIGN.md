# DESIGN.md — 视觉设计规范

> 本项目的视觉目标是**三渲二手绘感**（NPR），不是写实。
> 所有规格服务于这一目标，冲突时以本文为准。
>
> 相关：[PAGE-STRUCTURE.md](./docs/PAGE-STRUCTURE.md)（DOM 层级）·
> [COMPONENT-GUIDELINES.md](./docs/COMPONENT-GUIDELINES.md)（UI 开发规范）

---

## 一、风格定位

**关键词**：三渲二 · 橡皮手绘 · 低饱和马卡龙 · 温暖乡村 · 无反光

| 维度 | 做什么 | 不做什么 |
| --- | --- | --- |
| 光影 | 二分/三分档的硬边光影 | 连续渐变、柔和 PBR |
| 轮廓 | 细、浅棕、带手绘抖动 | 粗黑硬边 |
| 材质 | 全哑光，无高光项 | 金属、镜面、玻璃反射 |
| 贴图 | 程序化 canvas 色块 | 照片纹理 |
| 饱和度 | 低饱和马卡龙 | 鲜艳糖果色 |
| 几何 | 低面数，形状可辨识 | 高模写实 |

---

## 二、配色

### 2.1 UI 令牌（`src/ui/ui-tokens.css`）

所有 UI 样式**必须**走令牌，不写死值。

**间距**（4px 基准）

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--sp-1` | 4px | 图标与文字间隙 |
| `--sp-2` | 8px | 紧凑内边距 |
| `--sp-3` | 12px | 常规内边距 |
| `--sp-4` | 16px | 面板内边距 |
| `--sp-5` | 20px | 面板外边距 |
| `--sp-6` | 24px | 模态内边距 |
| `--sp-8` | 32px | 大间距 |

**圆角**（按体量分 4 档）

| 令牌 | 值 | 用于 |
| --- | --- | --- |
| `--r-xs` | 8px | 徽章、小标签 |
| `--r-sm` | 12px | 内嵌卡片、按钮 |
| `--r-md` | 18px | 常规面板（HUD、时间面板） |
| `--r-lg` | 26px | 模态卡片 |
| `--r-pill` | 999px | 胶囊（筹码、天气徽章） |

**阴影**（4 级层次）

| 令牌 | 用于 |
| --- | --- |
| `--sh-1` | 贴纸感静态标签 |
| `--sh-2` | 常规面板 |
| `--sh-3` | 悬浮层（提示条、模态） |
| `--sh-4` | 模态卡片 |
| `--sh-focus` | 键盘焦点环 |

**白天配色**

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ui-bg` | `rgba(255,253,247,.86)` | 面板底 |
| `--ui-text` | `#6b5546` | 正文（暖棕） |
| `--ui-text-dim` | `rgba(107,85,70,.62)` | 次要文字 |
| `--ui-text-mute` | `rgba(107,85,70,.40)` | 占位文字 |
| `--ui-accent` | `#8fc47a` | 主按钮、强调 |
| `--ui-accent-deep` | `#6f9e5c` | 按钮厚度、hover |
| `--ui-warn` | `#d8583f` | 倒计时告急 |
| `--ui-star-on` | `#f0b258` | 已获得星 |

**夜间皮肤**：令牌挂在 `html` 上（`:root`），需**同时给 html 与 body 打 `.night`**。
只切 body 无效 —— 这是踩过的坑。

```js
document.documentElement.classList.toggle('night', isNight);
document.body.classList.toggle('night', isNight);
```

### 2.2 场景配色

从 `terrain.palette()` 取，保证场景物件与地面同源、不出断层。

| 令牌 | 值 | 用于 |
| --- | --- | --- |
| `grass[0/1]` | `0xa8cf8a` / `0x8fbf78` | 草地（随季节变） |
| `grassDry` | `0xc8cf9a` | 干草坡地 |
| `bank` | `0xcfb894` | 河岸泥沙 |
| `rock[0..2]` | bank 压暗去饱和 | 岩石三档 |
| `wood[0..2]` | `0x8a6242` / `0xa87d52` / `0xc09a6a` | 木质构件三档 |

**季节草色**

| 季 | 草地色 |
| --- | --- |
| 春 | `0xa8cf8a` / `0x8fbf78` |
| 夏 | `0x8fc46a` / `0x76ab52` |
| 秋 | `0xd4b06a` / `0xb8924e` |
| 冬 | `0xb8bcb4` / `0x9aa096` |

### 2.3 描边色

| 用途 | 色值 |
| --- | --- |
| 通用描边 | `0xbb9a80` |
| 木构件 | `0x9a7a62` |
| 岩石/基座 | `0xa98a72` |
| 窗框类 | `0x8fa89e` |
| 百叶窗 | `0x7fa294` |

描边宽度按物体体量：主要体块 0.02~0.024，小构件 0.014~0.018。

---

## 三、字体

| 用途 | 栈 |
| --- | --- |
| 全局 | `"Nunito", "Quicksand", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif` |
| 数字 | `ui-monospace, "SF Mono", Menlo, Consolas, monospace` + `font-variant-numeric: tabular-nums` |

**等宽数字很重要**：倒计时、分数、道具剩余秒数用 `tabular-nums`，
否则数字跳动时宽度会抖。

| 层级 | 字号 | 字重 |
| --- | --- | --- |
| 大标题（模态） | 24px | 800 |
| 结算总分 | 27px | 800 |
| 星级 | 32px | — |
| 关卡名 | 15px | 800 |
| 面板标题 | 14px | 800 |
| 正文 | 13px | 400~700 |
| 筹码 / 徽章 | 12px | 700 |
| 说明文字 | 11.5px | 600 |

---

## 四、动效

### 4.1 时长与曲线

| 令牌 | 值 | 用于 |
| --- | --- | --- |
| `--t-fast` | 0.14s | 按钮悬停/按下 |
| `--t-base` | 0.22s | 提示条、状态切换 |
| `--t-slow` | 0.42s | 模态出现、皮肤切换 |
| `--ease-out` | `cubic-bezier(.22,.8,.32,1)` | 进入、位移 |
| `--ease-in-out` | `cubic-bezier(.6,0,.3,1)` | 循环动画 |

### 4.2 反馈原则

**每个交互都要有反馈**，且反馈要说明"发生了什么"。

| 交互 | 反馈 |
| --- | --- |
| 按钮 hover | 上浮 1px + 提亮 + 阴影加深 |
| 按钮 active | 下沉 2px + 底部厚度条压扁 |
| 分数变化 | 弹跳 0.42s + 补间滚动 |
| 目标达成 | 筹码变绿 + 缩放脉冲 |
| 道具生效 | 槽位缩放入场 + 圆点呼吸 |
| 倒计时告急 | 变红 + 0.9s 闪烁循环 |
| 采集物可拾 | 光环变暖金 + 上浮 |
| 非目标采集物 | 光环压暗到 0.05 |

### 4.3 立体按钮

```css
.ui-btn {
  border-radius: var(--r-sm);
  box-shadow: var(--sh-1);
  transition: transform var(--t-fast) var(--ease-out);
}
.ui-btn::after {              /* 底部"厚度" */
  content: ""; position: absolute; left: 0; right: 0; bottom: -3px; height: 3px;
  border-radius: 0 0 var(--r-xs) var(--r-xs);
  background: var(--ui-accent-deep);
}
.ui-btn:active::after { transform: scaleY(0.4); opacity: .6; }
```

### 4.4 无障碍

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
```

已全局生效：注意对比环、抖动、飘字等都会被抑制。

---

## 五、3D 视觉

### 5.1 三渲二材质

```js
makeToonMaterial(color, { map, vertexColors, side, transparent })
```

`MeshToonMaterial` + 3 段 `gradientMap`（暗 150 / 中 205 / 亮 255）实现二分光影。
暗部抬亮到 0.59，避免背光面变成"灰蓝黑块"。

`onBeforeCompile` 注入三层质感：

| 层 | 参数 | 效果 |
| --- | --- | --- |
| 纸纹颗粒 | `uGrain=0.075` `uGrainScale=5.5` | 橡皮/蜡笔在纸上的颗粒 |
| 交界铅笔线 | `uEdgeWidth=0.13` `uEdgeDark=0.16` | 明暗交界处轻微压暗 |
| 暗冷亮暖 | `uShadowTint=(.86,.9,1.02)` | 暗部偏冷、亮部偏暖 |

> ⚠️ **不要用 `flatShading`**。会破坏 gradientMap 分档，变成"低模"而非"三渲二"。

### 5.2 描边（反向外壳）

```js
attachOutlines(root, { width: 0.022, color: 0xbb9a80, jitter: 0.32, boil: 0.2 })
```

| 参数 | 值 | 说明 |
| --- | --- | --- |
| `width` | 0.014~0.024 | 按体量 |
| `color` | `0xbb9a80` 等 | 浅棕系，不用黑色 |
| `jitter` | 0.32 | 顶点哈希抖动，手绘感 |
| `boil` | 0.2 | 线宽缓慢"沸腾" |

**反向外壳天然只画外轮廓**，内部转折边不出线 —— 这是选它的主要原因。

### 5.3 贴图

全部程序化 canvas 生成（`src/render/textures.js`）：

| 函数 | 内容 | 平铺 |
| --- | --- | --- |
| `stoneTexture` | 石墙 | [2,2] |
| `shingleTexture` | 屋瓦 | [5,2] |
| `plankTexture` | 木板 | [2,1] |
| `dirtTexture` | 泥地 | [2,2] |
| `clothTexture` | 布艺 | [1,1] |
| `softCircleTexture` | 径向柔光 | — |

### 5.4 顶点色烘焙

低模靠顶点色增加层次，避免大片死板：

```js
bakeVertexColor(geo, color, { dark: 0.72, mid: 0.9, top: 1.08, jitter: 0.06 });
```

按法线朝上程度分三档。`jitter` 是逐顶点扰动。

### 5.5 昼夜的关键帧

`src/sky/dayNight.js` 顶部 `K` 表，每项含 9 个参数：

| 时段 | 天空 | 光 | 特征 |
| --- | --- | --- | --- |
| 凌晨 00-05 | 深蓝 + 星点 | 冷月光、太阳关 | 窗户暖光 |
| 清晨 05-08 | 粉青渐变 | 低角度暖金 | 雾气最浓 |
| 日间 08-18 | 浅蓝 | 明亮柔和 | 干净软阴影 |
| 黄昏 18-21 | 橙粉紫 | 低角度橙红逆光 | 暗部带紫 |
| 夜晚 21-24 | 深蓝 + 星 | 微弱月光 | 窗户暖光 |

**平滑性两层保证**：关键帧间 `smoothstep` 插值 + 目标时间指数阻尼
（即使从 3:00 拖到 22:00 也是平滑过渡）。

---

## 六、昼夜联动清单

改配色时要确认这 9 项都跟着变：

- [ ] 天空穹顶三段渐变色
- [ ] 星星透明度
- [ ] 日月光晕与圆盘
- [ ] 半球环境光颜色与强度
- [ ] 方向光方向 / 强度 / 色温
- [ ] 距离雾颜色与浓度
- [ ] 云朵整体亮度
- [ ] 木屋窗光 + 室内点光源
- [ ] 水面色调（×亮度增益，防夜里水比天亮）
- [ ] 草亮度（平涂材质需外部给值）
- [ ] 后处理整体色调

---

## 七、自检清单

新增或修改 UI/视觉时：

- [ ] 所有样式走 `ui-tokens.css` 令牌，没写死圆角/阴影/间距
- [ ] 按钮四态齐全（hover / active / focus-visible / disabled）
- [ ] 交互有反馈，且反馈能说明"发生了什么"
- [ ] 空数据有 `:empty::after` 占位，不留白框
- [ ] 数字用了 `tabular-nums`
- [ ] 模态框有 `role="dialog"` + `aria-modal` + 焦点管理
- [ ] 夜间皮肤令牌生效（html + body 都打了 `.night`）
- [ ] `prefers-reduced-motion` 下无动画
- [ ] 5 个断点无越界、无重叠
- [ ] 3D 用 `makeToonMaterial`，没用 `flatShading`
- [ ] 描边是浅棕且线宽按体量
- [ ] 新增物件颜色从 `terrain.palette()` 取
- [ ] `npm run test:visual` 通过并更新了基线