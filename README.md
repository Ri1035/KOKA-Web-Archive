# CHALDEAS · 迦勒底亚斯中央观测室

《Fate/Grand Order》迦勒底亚斯中央观测室的**程序化复现项目**：Blender 中的完整场景工程，以及基于 Three.js 的实时 Web 展示页。

- **在线展示**：<https://chaldeas.pages.dev>
- **GitHub 仓库**：<https://github.com/Ri1035/chaldeas>

![主视图](webcc/shots/main.png)

## 项目内容

| 模块 | 说明 |
| --- | --- |
| `webcc/` | **最终展示版 Web 应用**（Cloudflare Pages 部署目录）。Three.js 实时渲染，6 个预设机位、自动巡航、HUD 交互。 |
| `docs/` | 复现计划、AI 接入教程、工程总结报告、Web 方案文档。 |
| `blender/` | Blender 主工程（`.blend`）、阶段备份、建模脚本与 Blenderwright 工具 schema。 |
| `renders/` | 成品渲染图（主视图 / 侧视图 / 入口）、8 秒动画、各阶段过程预览。 |
| `refs/` | 参考图与迦勒底图标素材。 |
| `web-legacy/` | 早期 Web 版与第三人称漫游原型（GLB 内嵌单文件）。 |
| `archive/` | 历史归档：旧版打包、重复素材、动画中间帧。 |

## Web 展示版

`webcc/` 是纯静态站点，无后端依赖：

- **视角**：主视 / 水面 / 球仪 / 仰望 / 入口 / 俯视，快捷键 `1`–`6`
- **操作**：拖拽旋转、滚轮缩放、右键平移；`T` 自动巡航、`空格` 暂停、`H` 隐藏 HUD
- **实现**：Three.js r170 + esbuild 打包，模型数据内嵌于 `assets/model-data.js`，无需加载外部模型文件
- **兼容**：桌面 Chrome / Edge；移动端自适应布局

### 本地运行

直接双击 `webcc/index.html` 即可打开；或启动本地静态服务器：

```powershell
cd webcc
python -m http.server 8080
# 打开 http://127.0.0.1:8080
```

### 构建

```powershell
cd webcc
npm install
npm run build      # esbuild 打包 src/app.js -> dist/app.js
npm run stage      # 生成 dist-site/（仅含 index.html、assets、dist）
npm run shot       # 可选：本机 Chrome 截图检查
```

### 部署到 Cloudflare Pages

```powershell
cd webcc
npm run build
npm run stage
npx wrangler pages deploy dist-site --project-name chaldeas --branch main
```

当前线上地址：<https://chaldeas.pages.dev>

## Blender 工程

- Blender 版本：5.2.4 LTS，渲染器 Eevee
- 主工程：`blender/迦勒底亚斯.blend`
- 静态图：1920×1170 / 128 samples；动画：1280×720 / 24fps / 192 帧
- 场景要素：中央发光球体、多层轨道环、300° 环形剧场墙、7 块全息屏、中央圆台、入口门柱与连续步道
- 详细参数、阶段记录与已知问题见 [`docs/迦勒底亚斯_复现计划.md`](docs/迦勒底亚斯_复现计划.md)

## 说明

- 本项目为风格化同人复现，未使用《FGO》原始模型、贴图或提取资源；场景几何与材质均由 Blender 程序化生成。
- 地面徽纹使用项目所有者提供的图标素材。
- `archive/p7_frames/` 为 8 秒动画的 192 帧中间帧（约 176 MB），不纳入 Git 历史；已打包为 [v1.0.0 Release 附件](https://github.com/Ri1035/chaldeas/releases/tag/v1.0.0)，成品见 `renders/迦勒底亚斯_8秒动画.mp4`。
- `webcc/node_modules/` 不纳入 Git，按上面的构建步骤安装依赖即可。

## 许可

仅用于个人学习与展示。文中涉及的《Fate/Grand Order》相关名称与设定归其权利人所有。
