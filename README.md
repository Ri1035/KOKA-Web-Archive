# KOKA FAMILY · 品牌展示官网

奶油糖果风单页品牌官网，Next.js 15 + React 19 + TypeScript + Tailwind CSS v4。

## 🧸 KOKA 家族 · 8 位成员

| 成员 | 角色 | 出现位置 |
|------|------|----------|
| **KOKA** | 家族大当家 | Hero 发光登场、导航 Logo、页脚 CTA、favicon |
| **兵王** | 守护担当 | 品牌故事插画（"别怕，有我在呢！"） |
| **开心果** | 快乐担当 | 系列产品 · 开心果系列卡片 |
| **小森** | 森林治愈师 | 系列产品 · 小森系列卡片 |
| **庄庄** | 元气小将 | 系列产品 · 庄庄系列卡片 |
| **琪** | 温柔担当 | KOKA 家族全员展示区 |
| **芝麻糊** | 暖心担当 | KOKA 家族全员展示区 |
| **饭特稀** | 干饭担当 | KOKA 家族全员展示区 |

## 页面结构

Hero 首屏（鼠标视差）→ 品牌故事 → 系列产品（3D 倾斜）→ 成员档案（可切换详情）→ KOKA 家族全员 → 品牌数据 → 页脚 CTA

## 动效与交互

- **家族粒子扩散背景**：Hero 首屏 8 位成员从中心持续向外扩散（Canvas，参数可调）
- 全站鼠标跟随糖果光斑（MouseGlow）
- 系列/家族卡片 3D 立体倾斜 + 高光跟随（TiltCard）
- Hero 公仔鼠标视差、顶部滚动进度条
- 8 位成员档案可点击/左右键切换（MemberDetail）

## 本地运行

```bash
env -u NODE_OPTIONS npx next dev -p 3000
```

## 构建部署

```bash
env -u NODE_OPTIONS npx next build   # 输出到 out/
```

## 线上站点

- 腾讯云 EdgeOne Makers：`https://koka-family-website-eha7dqwo.edgeone.cool`
