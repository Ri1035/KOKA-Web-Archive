// Vibe Coding knowledge base data (fully inlined)
window.KB_DATA = {
  "meta": {
    "title": "Vibe Coding 实战与交互设计知识库",
    "source": "由两个飞书知识库（Vibe coding项目实战 / Vibe Coding 词典）全量迁移",
    "articleCount": 44,
    "groupCount": 5,
    "tableCount": 127,
    "imageCount": 0,
    "diagramCount": 8
  },
  "sections": [
    {
      "id": "dict",
      "name": "Vibe Coding 词典",
      "subtitle": "网页动效 · 前端交互 · 视觉设计：可直接复制给 AI 的术语话术手册",
      "tree": {
        "id": "WfeadBZxToyhZxxYMWzcaBGYnLc",
        "title": "Vibe Coding 词典",
        "level": 0,
        "parent": null,
        "order": 0,
        "type": "group",
        "content": "",
        "charCount": 0,
        "children": [
          {
            "id": "Tf88dhkoroFFhjx919TcQ3FNnph",
            "title": "Vibe Coding视觉词典",
            "level": 1,
            "parent": "WfeadBZxToyhZxxYMWzcaBGYnLc",
            "order": 1,
            "type": "group",
            "content": "# Vibe Coding 视觉词典",
            "charCount": 18,
            "children": [
              {
                "id": "DFHqdKEXDoeSokxqtFXcnL0dnzg",
                "title": "视觉词典-上篇：布局页面结构导航与常用组件",
                "level": 2,
                "parent": "Tf88dhkoroFFhjx919TcQ3FNnph",
                "order": 101,
                "type": "article",
                "content": "# 上篇：布局、页面结构、导航与常用组件\n\n## 第一章：页面布局 Layout\n\n页面布局决定内容如何占据屏幕：是整齐排列、错落排列、左右分屏，还是由大小不同的模块组成。它回答的是“页面上的东西怎么排”。\n\n### 卡片式布局 Card-based Layout\n\n把内容拆成一张张独立卡片，每张卡片承载一个项目、一篇文章、一项服务或一组信息。卡片之间边界清楚，浏览速度快，也是 AI 最容易稳定实现的布局之一。\n\n**适合：** 作品集、博客列表、功能介绍、工具导航、商品列表、个人主页。\n\n```Plain Text\n为 Punk 的个人网站创建一个响应式卡片式布局，\n项目区展示 6 张独立卡片，每张卡片包含项目封面、项目名称、两行简介、技术标签和“查看项目”按钮；\n桌面端三列，平板端两列，手机端单列；\n使用米白背景、深绿色强调色、细边框、克制圆角和轻微阴影。\n```\n\n### 瀑布流 Masonry Layout\n\n卡片宽度大致一致，但高度不统一，内容像瀑布一样自然错落。它不会强迫每一行严格对齐，因此特别适合不同尺寸的图片和视觉作品。\n\n**适合：** AI 生图作品集、摄影集、灵感墙、案例封面、视觉型博客。\n\n```Plain Text\n为 Punk 创建一个瀑布流作品画廊，\n使用三列 Masonry Layout 展示不同宽高比的 AI 作品，保留图片原始比例，不要裁切成统一高度；\n桌面端三列，平板端两列，手机端单列；\n图片进入视口附近时再加载，点击后打开全屏预览。\n```\n\n### 便当盒布局 Bento Grid\n\n用大小不同的矩形模块组成页面。最大的区域负责展示核心内容，小模块放技能、文章、联系方式、数字或状态，依靠尺寸差异建立视觉优先级。\n\n**适合：** 个人主页、产品首页、SaaS 首页、创作者网站、AI 工具展示页。\n\n```Plain Text\n为 Punk 设计一个 Bento Grid 个人主页，\n左侧使用一张大型 Hero 卡片展示姓名、身份介绍和主要按钮，右\n侧使用大小不同的模块卡片展示 About、Skills、Latest Writing 和 Contact，底部放一张横向 Featured Project 卡片；\n不要做成平均九宫格，要通过模块大小突出主次关系。\n```\n\n### 分屏布局 Split-screen Layout\n\n把页面分成左右两部分，常见形式是左边文字、右边视觉，或者一边固定、另一边滚动。它能让信息和视觉同时成为主角。\n\n**适合：** 个人首页、产品介绍、登录页、创意作品集、对比页面。\n\n```Plain Text\n为 Punk 的个人主页设计一个 Split-screen Hero，\n左侧占 45%，展示姓名、身份、简介和两个操作按钮，右侧占 55%，\n展示抽象的网页界面与空间化视觉；\n桌面端保持左右分屏，手机端改为上下结构，文字在前、视觉在后。\n```\n\n### CSS 网格布局 CSS Grid Layout\n\n按照明确的行和列组织页面，适合处理二维关系。它可以让不同模块占据不同列宽，构建规则或非对称的复杂页面。\n\n**适合：** 复杂首页、杂志排版、Dashboard、非对称作品集、响应式模块。\n\n```Plain Text\n使用 CSS Grid 构建 Punk 的作品页面，\n桌面端采用 12 列网格，主项目占 8 列，项目说明占 4 列，其余项目每张占 4 列；\n900px 以下改为 6 列，640px 以下改为单列；\n使用 grid-template-columns 和 gap，不要用绝对定位硬拼布局。\n```\n\n### 弹性布局 Flexbox\n\n让一组元素沿一个主要方向排列，最适合处理一行或一列中的对齐、间距和顺序。它常出现在导航栏、按钮组和卡片内部。\n\n**适合：** 顶部导航、工具栏、按钮组、标签、头像与文字组合、卡片内部。\n\n```Plain Text\nPunk 网站的顶部导航使用 Flexbox，左侧显示 Punk Logo，右侧显示 Work、About、Writing、Contact 和主题切换按钮；\n使用 justify-content: space-between 和 align-items: center，\n小屏幕时隐藏文字导航并显示 Hamburger Menu。\n```\n\n### 侧边栏布局 Sidebar Layout\n\n页面一侧长期保留一条栏，另一侧显示主要内容。侧边栏可以承载个人信息、分类、目录、筛选器或后台导航。\n\n**适合：** 博客、文档站、后台、作品归档、设置页。\n\n```Plain Text\n为 Punk 的 Journal 页面添加左侧 Sidebar，宽度为 260px，\n包含头像、个人简介、文章分类、标签和社交链接，右侧为文章列表；\n桌面端侧边栏保持 Sticky，手机端把侧边栏内容折叠到顶部筛选按钮中。\n```\n\n### 仪表盘布局 Dashboard Layout\n\n通常由侧边导航、顶部工具栏、统计卡片、图表、表格和最近活动构成，强调信息密度与任务效率。\n\n**适合：** 个人内容后台、项目管理、数据产品、CMS、AI 工具控制台。\n\n```Plain Text\n为 Punk 制作一个个人创作后台 Dashboard，\n左侧导航包含 Overview、Projects、Writing、Analytics 和 Settings，\n顶部包含搜索框、通知和头像，主内容区展示 4 张统计卡片、最近项目列表和访问趋势图；\n桌面端侧栏固定，手机端转换为 Drawer。\n```\n\n### 响应式布局 Responsive Layout\n\n同一个网页根据屏幕尺寸重新排列，而不是把桌面页面整体缩小。桌面、平板和手机应该有不同的布局状态。\n\n**适合：** 几乎所有公开网页。\n\n```Plain Text\n让 Punk 的个人网站完全响应式，设置 desktop、tablet、mobile 三种布局状态；\n桌面端内容最大宽度为 1200px，平板端卡片两列，手机端单列并把顶部导航改成 Hamburger Menu；\n保证正文不出现横向滚动，所有按钮在触屏设备上都有清晰点击区域。\n```\n\n### 全出血布局 Full-bleed Layout\n\n图片、视频或颜色区域一直延伸到屏幕边缘，不受普通内容容器限制。它常被用来制造沉浸式首屏或章节过渡。\n\n**适合：** 品牌首页、作品开场、摄影网站、产品发布页、沉浸式故事。\n\n```Plain Text\n为 Punk 的首页创建一个 Full-bleed Hero，\n背景视觉铺满浏览器宽度并占据 90vh，不受主内容 max-width 限制，\n前景放置大标题、简短介绍和 View Work 按钮；\nHero 下方的正文重新回到 1120px 的居中容器，并保证文字与背景有足够对比度。\n```\n\n## 第二章：页面结构 Page Structure\n\n页面结构决定用户先看到什么、接着看到什么，以及一个页面如何讲完一件事。它回答的是“内容按什么顺序出现”。\n\n### 单页网站 Single-page Website\n\n所有主要内容都放在同一页面中，用户通过滚动或锚点导航浏览 Hero、About、Projects、Writing 和 Contact。\n\n**适合：** 个人名片、轻量作品集、活动页、早期产品介绍、信息量不大的官网。\n\n```Plain Text\n为 Punk 制作一个单页个人作品网站，页面顺序为 Hero、About、Selected Work、Writing、Contact 和 Footer；\n顶部导航通过 Anchor Links 跳转到对应区块，\n使用平滑滚动但尊重 prefers-reduced-motion，每个区块都设置清晰的 id 和语义化标题。\n```\n\n### 多页网站 Multi-page Website\n\n不同内容拥有独立页面和网址，例如首页、作品列表、项目详情、关于、文章和联系页面。它更适合长期扩展。\n\n**适合：** 成熟作品集、博客、企业官网、内容站、项目较多的网站。\n\n```Plain Text\n把 Punk 的网站设计为多页网站，包含 Home、Work、Project Detail、About、Journal、Article 和 Contact；\n所有页面共享统一的 Header 与 Footer，\n当前导航项显示 active 状态，项目卡片点击后进入独立详情页。\n```\n\n### 落地页 Landing Page\n\n围绕一个明确目标组织页面，用户被引导完成注册、购买、预约、下载或联系。页面中的每一部分都服务于同一个行动。\n\n**适合：** AI 产品、课程、活动、Newsletter、个人服务、作品发布。\n\n```Plain Text\n为 Punk 的 AI 设计服务制作一个 Landing Page，唯一目标是引导访客预约咨询；\n页面包含 Hero、服务价值、工作流程、三个案例、客户评价、FAQ 和最终 CTA，所有主要按钮统一使用“预约一次沟通”，\n不要加入与转化目标无关的复杂导航。\n```\n\n### 案例研究页 Case Study Page\n\n不仅展示最终效果，还讲清项目背景、问题、过程、关键决策、方案、结果和复盘。\n\n**适合：** 设计师作品集、开发者项目、产品项目、品牌案例、求职作品集。\n\n```Plain Text\n为 Punk 创建一个项目案例研究页，\n包含项目概览、背景问题、Punk 的职责、设计过程、关键决策、最终方案、结果数据和复盘；\n顶部使用大封面，正文保持窄阅读宽度，过程图片可全宽穿插，桌面端右侧提供 Sticky Table of Contents。\n```\n\n### 首屏 Hero Section\n\n用户打开页面最先看到的区域，负责快速回答你是谁、你做什么、为什么值得继续看，以及下一步该点哪里。\n\n**适合：** 几乎所有首页和 Landing Page。\n\n```Plain Text\n为 Punk 的个人主页创建一个清晰的 Hero Section，\n主标题为“Punk designs and builds AI-native experiences.”，副标题控制在两行以内，包含 View Work 和 Contact 两个按钮；\n右侧使用抽象、低饱和的网页界面意象，不要使用办公桌、家居产品或商业图库人物。\n```\n\n### 功能网格 Feature Grid\n\n用三到六个并列模块介绍能力、服务或产品功能，每个模块通常包含图标、标题和短说明。\n\n**适合：** 能力介绍、产品功能、服务清单、优势展示。\n\n```Plain Text\n在 Punk 的 About 区块下方添加一个四列 Feature Grid，四项内容为 Design、Frontend、AI Prototyping 和 Writing，每项包含一个线性图标、标题和不超过两行的说明；桌面端四列，平板两列，手机单列，避免夸张阴影。\n```\n\n### 固定叙事区 Sticky Storytelling\n\n一侧内容固定，另一侧随着滚动依次出现不同阶段，让复杂过程像讲故事一样被阅读。\n\n**适合：** 产品故事、项目过程、时间线、复杂功能解释、品牌叙事。\n\n```Plain Text\n为 Punk 的项目详情页设计一个 Sticky Storytelling Section，桌面端左侧 38% 区域保持 Sticky 并展示当前阶段标题和说明，右侧依次滚动展示 Discover、Design、Build 三个内容面板；当前阶段进入视口时更新左侧文字，手机端取消 Sticky 并改为正常纵向排列。\n```\n\n### 时间线 Timeline\n\n用一条线和多个节点按时间顺序展示经历、版本、里程碑或项目进展。\n\n**适合：** 职业经历、项目里程碑、产品版本、公司历史、学习路径。\n\n```Plain Text\n在 Punk 的 About 页面添加一条 Vertical Timeline，每个节点包含年份、事件名称和两行说明；桌面端内容位于时间线右侧，手机端保持单列；使用细绿色线条和圆形节点，不要做成复杂路线地图。\n```\n\n### 常见问题 FAQ Section\n\n把常见问题集中放在页面末段，通常通过折叠面板展开答案，帮助用户快速消除疑虑。\n\n**适合：** 服务说明、产品定价、课程、合作流程、常见疑问。\n\n```Plain Text\n在 Punk 的 Contact 页面之前添加 FAQ Section，\n包含 6 个问题，例如 Punk 接受什么项目、合作周期多久、是否提供开发、如何开始合作；\n答案默认折叠，同一时间只允许打开一个问题，使用原生 button 并正确设置 aria-expanded。\n```\n\n### 页脚 Footer\n\n页面最底部的收尾区域，用来承载站点导航、社交链接、联系方式、版权信息和订阅入口。\n\n**适合：** 所有完整网站。\n\n```Plain Text\n为 Punk 的个人网站设计一个完整 Footer，左侧显示 Punk Logo 和一句简介，中间分为 Explore、Connect、Elsewhere 三组链接，\n右侧显示邮箱和 Newsletter 订阅框，底部显示版权与隐私链接；\n使用深绿色背景和米白文字，与页面主体形成明确收尾。\n```\n\n## 第三章：导航与切换 Navigation\n\n导航决定用户怎样在页面和内容之间移动。它回答的是“我在哪里、我还能去哪里、点击后会发生什么”。\n\n### 固定导航 Sticky Navbar\n\n页面向下滚动时，顶部导航仍然保持可见，适合长页面和需要频繁跳转的内容。\n\n**适合：** 长页面、单页网站、文档、Landing Page、作品集。\n\n```Plain Text\n为 Punk 的网站添加 Sticky Navbar，\n初始状态使用透明背景，滚动超过 40px 后变为米白背景并增加细边框和轻微 backdrop blur；\n导航高度保持稳定，移动端使用 Hamburger Menu。\n```\n\n### 汉堡菜单 Hamburger Menu\n\n手机端右上角常见的三条横线按钮，点击后展开或滑出完整导航。\n\n**适合：** 移动网站、小屏界面、极简导航、导航项较少的网站。\n\n```Plain Text\nPunk 网站在 768px 以下使用 Hamburger Menu，\n右上角显示三条横线按钮，点击后从右侧滑出 Drawer，\n包含 Home、Work、About、Writing 和 Contact；\n打开后锁定背景滚动，支持 Esc 关闭、点击遮罩关闭和键盘焦点管理。\n```\n\n### 面包屑 Breadcrumb\n\n在页面顶部显示层级路径，例如“首页 › 作品 › AI 工具 › 项目详情”，帮助用户理解当前页面在网站结构中的位置。\n\n**适合：** 多层级网站、电商、博客、文档、项目详情页。\n\n```Plain Text\n在 Punk 的项目详情页顶部添加 Breadcrumb，\n路径为 Home › Work › AI Tools › Project Detail；\n使用 nav aria-label=\"Breadcrumb\" 和有序列表，\n最后一项表示当前页面，不设置链接，并添加 aria-current=\"page\"。\n```\n\n### 锚点跳转 Anchor Link\n\n点击导航后不打开新页面，而是移动到当前页面中的指定区块。\n\n**适合：** 单页网站、长文章、Landing Page、文档目录、页面内目录。\n\n```Plain Text\n为 Punk 的单页网站添加 Anchor Links，About、Work、Writing、Contact 分别链接到对应 section id；\n点击后平滑滚动，到达区块时预留 Sticky Header 高度，\n并让当前所在区块对应的导航项显示 active 状态。\n```\n\n### 标签切换 Tabs\n\n多个标签共用同一块内容区域，一次只显示其中一个同等级视图。\n\n**适合：** 内容分类、数据视图、设置、作品分类、月度与年度图表。\n\n```Plain Text\n在 Punk 的作品区添加 Tabs，标签为 All、Web、AI、Experiments，默认显示 All；\n切换标签时只更新下方项目网格，不刷新整个页面；\n使用 tablist、tab 和 tabpanel 语义，支持左右方向键切换并显示清晰 active 状态。\n```\n\n### 侧边导航 Sidebar Navigation\n\n把主要导航长期放在页面左侧或右侧，适合入口较多、层级较深的系统。\n\n**适合：** 后台、文档、设置页、复杂工具、个人内容管理。\n\n```Plain Text\n为 Punk 的创作后台添加 Sidebar Navigation，\n包含 Overview、Projects、Posts、Media、Analytics 和 Settings，当前页面使用绿色背景和图标强调，二级菜单允许折叠；\n桌面端固定显示，手机端收起为 Drawer。\n```\n\n### 超级菜单 Mega Menu\n\n点击主导航后展开一个面积较大的多列菜单，可以同时展示分类、子页面和精选内容。\n\n**适合：** 内容很多的网站、产品矩阵、资源中心、复杂作品分类。\n\n```Plain Text\nPunk 网站的 Work 导航项使用 Mega Menu，\n展开后显示 Projects、Experiments、Resources 三列，并在右侧增加一个 Featured Project 预览；\n菜单通过点击打开，不依赖 hover，支持键盘导航和 Esc 关闭，手机端改为 Accordion Menu。\n```\n\n### 底部导航 Bottom Navigation\n\n在手机屏幕底部长期显示三到五个最重要的入口，适合需要频繁切换核心区域的移动产品。\n\n**适合：** 移动 Web App、Dashboard、内容工具、创作工具。\n\n```Plain Text\n为 Punk 的移动端创作工具添加 Bottom Navigation，\n固定在屏幕底部，包含 Home、Projects、Create、Notes 和 Profile，\n当前项使用绿色填充图标，并考虑 iPhone safe-area-inset-bottom；\n桌面端不显示该组件。\n```\n\n### 分页 Pagination\n\n把长列表拆成多个固定页面，用户通过页码或上一页、下一页进行切换。\n\n**适合：** 博客归档、搜索结果、后台表格、作品列表、数据量较大的列表。\n\n```Plain Text\n为 Punk 的 Journal 文章列表添加 Pagination，\n每页显示 10 篇文章，底部显示 Previous、页码和 Next，\n当前页具有明显状态，并在 URL 查询参数中保存页码，例如 ?page=2；\n按钮使用真实链接，便于刷新、分享和返回。\n```\n\n### 返回顶部 Back to Top\n\n页面滚动到一定距离后，右下角出现返回顶部按钮，帮助用户快速回到页面开头。\n\n**适合：** 长文章、长作品页、文档、长列表。\n\n```Plain Text\n为 Punk 的长篇文章页添加 Back to Top 按钮，\n滚动超过 800px 后淡入显示并固定在右下角，点击后返回页面顶部；\n按钮提供 aria-label=\"返回顶部\"，并在 reduced motion 模式下取消平滑动画。\n```\n\n## 第四章：常用组件 UI Components\n\n组件是页面中的局部交互单元。它回答的是“点击、输入、展开、关闭和反馈应该如何发生”。\n\n### 模态框 Modal\n\n一个覆盖在当前页面之上的对话框，背景被遮罩，用户需要先处理或关闭它才能回到页面。\n\n**适合：** 联系表单、确认操作、登录、快速预览、必须立即处理的任务。\n\n```Plain Text\nPunk 网站点击 Contact 后打开 Modal，\nModal 内包含姓名、邮箱、项目类型和留言；\n打开时把键盘焦点移动到标题或第一个输入框，关闭后把焦点返回触发按钮；\n使用原生 dialog 和 showModal()，支持 Esc 关闭，并阻止背景内容被键盘访问。\n```\n\n### 抽屉 Drawer\n\n一个从屏幕左侧、右侧或底部滑出的面板，可以展示导航、筛选、设置或详情。\n\n**适合：** 移动导航、筛选、设置、详情预览、购物车、通知中心。\n\n```Plain Text\nPunk 的项目列表点击卡片后，从右侧打开一个 Project Detail Drawer，桌面端宽度为 420px，\n显示封面、简介、技术栈和访问链接；\n页面主体仍然可见但不可操作，手机端让 Drawer 从底部打开并接近全屏。\n```\n\n### 手风琴 Accordion\n\n多组标题纵向排列，点击标题后展开或收起对应内容。\n\n**适合：** FAQ、移动菜单、筛选器、课程目录、分组说明。\n\n```Plain Text\n为 Punk 的 FAQ 创建 Accordion，每个标题使用 button，\n右侧显示加号或箭头，展开时更新 aria-expanded，并通过 aria-controls 关联内容面板；\n同一时间只展开一个项目，动画控制在 200ms 左右。\n```\n\n### 气泡提示 Tooltip\n\n鼠标悬停或键盘聚焦到图标时，旁边出现一小块简短说明。它只适合补充短信息。\n\n**适合：** 图标解释、术语补充、按钮名称、图表数据说明。\n\n```Plain Text\n在 Punk 的项目卡片图标上添加 Tooltip，鼠标 hover 或键盘 focus 时显示，\n内容控制在一句话以内，Tooltip 不获得独立焦点，离开触发元素或按 Esc 后消失；\n不要只支持 hover，触屏设备需要提供可理解的替代方式。\n```\n\n### 轻提示 Toast\n\n完成操作后在页面角落短暂出现的状态消息，不会像 Modal 一样中断用户。\n\n**适合：** 保存、复制、发布、删除、网络状态和轻量操作反馈。\n\n```Plain Text\nPunk 后台保存文章后，在右上角显示 Success Toast“文章已保存”，\nToast 包含状态图标、文字和关闭按钮，4 秒后自动消失；\n错误 Toast 不要快速自动消失，并提供重试操作；\n使用 aria-live 向辅助技术宣布状态。\n```\n\n### 轮播图 Carousel\n\n在有限空间中轮流展示多个项目，通常带有左右箭头、圆点指示和当前序号。\n\n**适合：** 精选项目、客户评价、产品截图、活动 Banner。\n\n```Plain Text\n在 Punk 首页添加 Featured Projects Carousel，\n一次展示 1 个主项目和下一项目的一小部分预览，提供 Previous、Next 按钮和 01 / 05 序号；\n默认不自动播放，支持触摸滑动和键盘操作，用户启用 reduced motion 时取消滑行动画。\n```\n\n### 图片灯箱 Lightbox\n\n点击缩略图后，在遮罩层上放大显示原图，并支持关闭、切换和查看标题。\n\n**适合：** 摄影、AI 作品、插画、项目截图、视觉作品集。\n\n```Plain Text\n为 Punk 的 AI Gallery 添加 Lightbox，\n点击缩略图后全屏显示原图，支持左右切换、Esc 关闭和图片标题，打开后锁定背景滚动；\n缩略图使用 button 或 link 触发，所有图片提供准确的 alt 文本。\n```\n\n### 表单 Form\n\n由输入框、标签、选择器、复选框和提交按钮组成，用来完成联系、订阅、登录或设置等任务。\n\n**适合：** 联系、订阅、登录、搜索、预约、设置。\n\n```Plain Text\n为 Punk 的 Contact 页面创建一个可访问的联系表单，\n字段包括 Name、Email、Project Type、Budget Range 和 Message；\n每个输入框都有可见 label，必填项和错误信息清晰，\n提交中显示 loading 状态，成功后显示 Toast，并在确认提交成功前保留用户输入内容。\n```\n\n### 命令面板 Command Palette\n\n按下快捷键后弹出的快速搜索与操作面板，用户可以通过键盘跳转页面或执行命令。\n\n**适合：** 开发者工具、文档站、复杂个人网站、Dashboard、效率工具。\n\n```Plain Text\n为 Punk 的网站添加 Command Palette，用户按 Command+K 或 Ctrl+K 后打开，可以搜索并执行 Go to Work、Open About、Read Journal、Toggle Theme 和 Contact Punk；支持上下方向键选择、Enter 执行、Esc 关闭，并按页面与操作分组显示结果。\n```\n\n### 悬浮操作按钮 Floating Action Button\n\n固定在界面角落的主要操作按钮，不随内容滚走，通常代表新增、创建或快速联系。\n\n**适合：** Dashboard、移动工具、创作应用、快速联系、主要新增操作。\n\n```Plain Text\n在 Punk 的项目后台右下角添加 Floating Action Button，\n使用加号图标并固定在视口右下角，点击后展开 New Project、New Post 和 Upload Image 三个快捷操作；\n按钮不能遮挡底部导航或重要内容，并考虑移动端安全区域。\n```\n\n### 一段可以直接复制的完整网页提示词\n\n```Plain Text\n请为 Punk 设计并实现一个响应式个人作品网站。\n\n网站包含 Home、Work、Project Detail、About、Journal 和 Contact。\n\n首页使用 Split-screen Hero：左侧展示 Punk 的姓名、身份介绍、简介和主要按钮，右侧展示抽象的网页界面与空间化视觉。Hero 下方使用 Bento Grid，展示 Featured Project、About、Skills、Latest Writing 和 Contact。\n\n作品页面使用响应式 Card-based Layout，桌面端三列、平板端两列、手机端单列；AI 图片作品使用 Masonry Gallery，并保留不同图片的原始宽高比。\n\n项目详情使用 Case Study Page，包含 Overview、Problem、Role、Process、Key Decisions、Solution、Outcome 和 Reflection，桌面端右侧提供 Sticky Table of Contents。\n\n桌面端使用 Sticky Navbar，移动端使用 Hamburger Menu 并从右侧打开 Drawer；项目详情顶部显示 Breadcrumb；单页区块使用 Anchor Links。\n\n联系表单使用 Modal，作品图片支持 Lightbox，保存和复制操作使用 Toast，FAQ 使用 Accordion，站内快速跳转使用 Command Palette。\n\n整体使用米白背景、深绿色强调色和黑色正文，视觉元素采用低饱和抽象图形、半透明网页面板和空间层次；不要使用家居产品、办公桌摆拍、商业图库人物或卡通插画。\n\n所有页面 Mobile-first，使用语义化 HTML、CSS Grid 和 Flexbox；交互组件支持键盘操作、\n```",
                "charCount": 11534,
                "children": []
              },
              {
                "id": "X9HwdbMZ3oowPgxOkZMcXYRMnkf",
                "title": "视觉词典-下篇：滚动动作提示加载视觉风格与高级效果",
                "level": 2,
                "parent": "Tf88dhkoroFFhjx919TcQ3FNnph",
                "order": 102,
                "type": "article",
                "content": "# 下篇：滚动动作、提示加载、视觉风格与高级效果\n\n## 第五章：滚动与动作 Scroll & Motion\n\n滚动与动作决定页面如何“活起来”。它回答的是：内容何时出现、用户滚动时会发生什么，以及页面怎样在不打断阅读的前提下建立节奏。\n\n### 滚动出现 Scroll Reveal\n\n元素在进入视口时逐渐出现，常见变化包括淡入、轻微上移或缩放。它的作用是建立阅读节奏，而不是让每个元素都表演一次。\n\n**适合：** 长页面、个人介绍、项目案例、数据区块、章节过渡。\n\n```Plain Text\n为 Punk 的个人网站添加 Scroll Reveal。\n标题、正文、项目卡片进入视口时淡入并向上移动 16px，动画时长控制在 400—600ms；\n同一组卡片使用轻微错峰，不要让整页所有元素同时动画；\n用户启用 prefers-reduced-motion 时取消位移动画，只保留即时显示或轻微淡入。\n```\n\n### 视差滚动 Parallax\n\n前景、中景和背景以不同速度移动，制造空间深度。效果越大越容易干扰阅读，因此适合用在局部视觉，而不是整页持续晃动。\n\n**适合：** Hero、品牌故事、作品封面、沉浸式章节、视觉型个人网站。\n\n```Plain Text\n为 Punk 的首页 Hero 添加轻量 Parallax。\n背景抽象山形移动速度最慢，中层半透明网页面板使用中等速度，前景标题保持接近正常滚动速度；\n移动距离控制在较小范围，禁止大幅缩放和快速位移；\n移动端降低效果，reduced motion 模式下完全关闭视差。\n```\n\n### 阅读进度条 Scroll Progress Indicator\n\n根据页面滚动位置显示阅读进度，常见形式是顶部细线、侧边刻度或圆形百分比。它告诉用户还剩多少内容。\n\n**适合：** 推特长文落地页、博客、案例研究、教程、文档。\n\n```Plain Text\n在 Punk 的长篇文章页顶部添加 Scroll Progress Indicator。\n使用 3px 深绿色进度线，从左向右反映当前阅读百分比；\n导航栏保持 Sticky，进度条位于导航底部；不要遮挡内容，并使用 requestAnimationFrame 或 CSS Scroll-driven Animation 实现平滑更新。\n```\n\n### 滚动吸附 Scroll Snap\n\n用户滚动后，内容会自动停在预设位置，像翻页一样对齐到某一张卡片或某一个完整章节。\n\n**适合：** 横向作品集、全屏章节、移动端卡片浏览、产品故事。\n\n```Plain Text\n为 Punk 的精选作品区添加 CSS Scroll Snap。\n横向容器使用 scroll-snap-type: x mandatory，每个项目卡片使用 scroll-snap-align: center；\n允许触摸滑动和触控板滚动，保留自然惯性；\n不要劫持整个页面滚动，桌面端同时提供上一项和下一项按钮。\n```\n\n### 横向滚动 Horizontal Scroll\n\n内容沿水平方向浏览，可以显示一排项目、时间线或视觉画廊。它应当有明确的方向提示，否则用户容易不知道还能继续滑动。\n\n**适合：** 项目画廊、时间线、客户 Logo、移动端作品浏览、横向叙事。\n\n```Plain Text\n为 Punk 的项目档案创建 Horizontal Scroll。\n桌面端展示 3.5 张卡片，让下一张卡片露出一部分作为继续浏览提示；\n支持触控板和触摸滑动，并提供左右箭头；\n卡片保持键盘可聚焦，手机端使用自然横向滚动。\n```\n\n### 无限滚动 Infinite Scroll\n\n用户接近列表底部时自动加载下一批内容，不需要手动翻页。它适合连续消费内容，但不适合需要精确定位和返回某一页的任务。\n\n**适合：** 动态内容流、灵感墙、AI 图片库、社交列表、探索页。\n\n```Plain Text\n为 Punk 的 AI 灵感流实现 Infinite Scroll。\n每次加载 12 个项目，在列表底部设置 sentinel，并使用 IntersectionObserver 在 sentinel 接近视口时请求下一页；\n加载期间显示 Skeleton；加载失败时显示 Retry 按钮；\n保存滚动位置，避免返回页面时丢失当前位置。\n```\n\n### 跑马灯 Marquee\n\n文字、Logo 或标签持续横向移动，形成动态信息带。现代网页通常使用 CSS 动画实现，而不是旧式 marquee 标签。\n\n**适合：** 客户 Logo、技能列表、活动信息、品牌口号、作品标签。\n\n```Plain Text\n在 Punk 首页的 Hero 下方添加一个循环 Marquee，内容为 Design、Frontend、AI Prototyping、Writing、Creative Tools；\n两组内容无缝衔接，移动速度缓慢；鼠标悬停时暂停；\n内容必须在动画关闭时仍可阅读，reduced motion 模式下改为普通换行标签列表。\n```\n\n### 悬停微交互 Hover Micro-interaction\n\n鼠标经过按钮、链接或卡片时发生细小变化，例如上移、边框加深、箭头移动或图片轻微放大。微交互用于确认“这个东西可以点”。\n\n**适合：** 项目卡片、按钮、链接、导航项、图片画廊。\n\n```Plain Text\n为 Punk 的项目卡片添加 Hover Micro-interaction。\n鼠标进入时卡片上移 4px，边框由浅灰变为深绿色，封面图轻微放大到 1.03，右下角箭头向右移动 4px；\n动画使用 180—240ms ease-out；\n键盘 focus-visible 状态提供同等清晰反馈，不要只依赖 hover。\n```\n\n### 错峰动画 Staggered Animation\n\n同一组元素不是同时出现，而是按很短的间隔依次进入。它能强化顺序和节奏，但间隔过长会让页面显得迟钝。\n\n**适合：** 卡片网格、菜单项、数据列表、Logo 墙、功能模块。\n\n```Plain Text\n为 Punk 的四张能力卡片添加 Staggered Entrance。\n第一张进入视口后开始动画，其余卡片每隔 70ms 依次淡入并上移 12px；总等待时间不要超过 300ms；\n重复滚动时不要反复播放；reduced motion 模式下让所有卡片直接显示。\n```\n\n### 滚动驱动动画 Scroll-driven Animation\n\n动画进度由滚动位置决定，而不是由固定时间决定。例如滚动到章节中段时，进度线正好走到一半。\n\n**适合：** 进度图、产品拆解、数字叙事、背景变化、章节动画。\n\n```Plain Text\n在 Punk 的项目案例页使用 Scroll-driven Animation。\n滚动经过 Process 章节时，左侧进度线随章节阅读进度增长，右侧三个原型面板依次从低透明度变为完全可见；\n优先使用 CSS animation-timeline 和 view()，为不支持的浏览器提供 IntersectionObserver 降级方案，并尊重 reduced motion。\n```\n\n## 第六章：提示与加载 Feedback & Loading\n\n提示与加载决定用户等待时看到什么、出错时怎么办、操作完成后如何确认。它回答的是：系统现在处于什么状态，以及用户下一步应该做什么。\n\n### 骨架屏 Skeleton Screen\n\n真实内容加载前，先显示与最终布局相似的灰色占位结构。它不能让网络变快，但能减少页面突然跳动和空白等待感。\n\n**适合：** 项目卡片、文章列表、Dashboard、详情页、图片画廊。\n\n```Plain Text\n为 Punk 的项目列表设计 Skeleton Screen。\n骨架结构必须与最终卡片尺寸一致，包含封面占位、标题线、两行文字和标签占位；\n使用低对比度灰绿色，不要显示虚假文字；\n内容加载完成后使用短暂淡入替换，避免布局位移。\n```\n\n### 懒加载 Lazy Loading\n\n首屏之外的图片、视频或模块在接近视口时才加载，减少初始页面需要下载的资源。\n\n**适合：** 长页面、图片库、作品集、嵌入视频、文章推荐区。\n\n```Plain Text\n为 Punk 的作品集实现 Lazy Loading。\n首屏 Hero 图片正常加载，不要设置 lazy；\n首屏以下的 img 和 iframe 使用 loading=\"lazy\"；为图片预先设置 width、height 或 aspect-ratio，避免布局跳动；\n重要项目封面提供合适的 srcset 和 sizes，不要把所有资源都延迟加载。\n```\n\n### 加载转圈 Loading Spinner\n\n用循环旋转图标表示系统正在处理，但不说明还需要多久。它只适合等待时间短、进度不可预测的任务。\n\n**适合：** 短请求、局部刷新、按钮处理、图片生成准备阶段。\n\n```Plain Text\nPunk 网站提交短请求时显示 Loading Spinner。\nSpinner 只出现在正在更新的局部区域，不要遮罩整个页面；\n同时显示“正在加载项目”文字；\n超过 8 秒后追加更明确的等待说明和取消入口；\n动画在 reduced motion 模式下改为静态状态图标。\n```\n\n### 进度条 Progress Bar\n\n显示任务已经完成多少，适合能够计算进度的上传、生成或多步骤任务。确定型进度条比不断转圈更能建立预期。\n\n**适合：** 文件上传、AI 生成、导出、数据同步、安装流程。\n\n```Plain Text\n为 Punk 的 AI 图片导出任务添加 Determinate Progress Bar。显示 0—100% 进度、当前阶段名称和取消按钮；\n进度条只向前移动，不要伪造倒退；\n完成后切换为 Success State，失败后保留当前进度并显示 Retry；使用 role=\"progressbar\" 提供可访问状态。\n```\n\n### 加载按钮 Loading Button\n\n用户点击提交后，按钮进入处理中状态，通常禁用重复点击，并把原文字替换为加载图标和状态说明。\n\n**适合：** 保存、发布、登录、生成、上传、表单提交。\n\n```Plain Text\nPunk 的联系表单点击 Send Message 后，把按钮切换为 Loading Button：禁用重复提交，文字改为“Sending…”并显示小型 Spinner；\n保持按钮宽度不变，避免界面跳动；\n请求成功后显示“Sent”，失败后恢复可点击状态并显示错误原因。\n```\n\n### 空状态 Empty State\n\n列表或页面没有内容时的正式界面，而不是一片空白。好的空状态会解释为什么为空，并给出下一步行动。\n\n**适合：** 新用户后台、搜索无结果、收藏夹、项目列表、通知中心。\n\n```Plain Text\n为 Punk 的新项目页面设计 Empty State。\n中心显示一个简洁抽象图形、标题“还没有项目”、一句说明和“创建第一个项目”按钮；\n如果是筛选导致无结果，改为“没有匹配的项目”，并提供清除筛选按钮；不要使用消极或责备用户的文案。\n```\n\n### 错误状态 Error State\n\n任务失败后明确告诉用户发生了什么、哪些内容受到影响，以及是否需要重新操作。错误状态不应只有红色或一个错误代码。\n\n**适合：** 表单失败、加载失败、权限问题、断网、404 与 500 页面。\n\n```Plain Text\n为 Punk 的项目加载失败设计 Error State。\n显示清晰标题“项目暂时无法加载”、简短原因、Retry 按钮和返回项目列表链接；保留已经加载的其他内容，不要清空整个页面；\n错误信息使用图标、文字和颜色共同表达，并通过 role=\"alert\" 或合适的 live region 通知辅助技术。\n```\n\n### 重试状态 Retry State\n\n错误发生后提供重新执行操作的入口，并在重试过程中显示新的加载状态。它是错误恢复流程，而不仅是一颗按钮。\n\n**适合：** 网络请求、图片上传、AI 生成、同步任务、列表加载。\n\n```Plain Text\nPunk 的图片上传失败后显示 Retry State。\n保留失败文件的缩略图和文件名，标出“上传失败”，提供 Retry 和 Remove 两个操作；\n点击 Retry 后只重新上传该文件，并切换为进度状态；\n成功后替换为完成状态，不要要求用户重新选择所有文件。\n```\n\n### 乐观更新 Optimistic UI\n\n用户操作后，界面先假设操作会成功并立即更新，再在后台发送请求。失败时需要撤销变化并说明原因。\n\n**适合：** 点赞、收藏、简单状态切换、排序、轻量编辑。\n\n```Plain Text\nPunk 的项目收藏按钮使用 Optimistic UI。\n点击后立刻把图标切换为已收藏并更新计数，同时后台发送请求；\n请求失败时恢复原状态，显示非阻塞错误提示并提供重试；\n不要把支付、删除账号等不可逆或高风险操作做成乐观更新。\n```\n\n### 行内验证 Inline Validation\n\n用户输入时或离开字段后，在输入框附近显示具体错误，而不是提交后只在页面顶部说“表单有问题”。\n\n**适合：** 注册、联系表单、支付、设置、搜索条件。\n\n```Plain Text\n为 Punk 的 Contact Form 添加 Inline Validation。\n邮箱字段在 blur 后检查格式，错误信息显示在输入框下方并说明如何修正；输入正确后显示简洁确认状态；\n不要在用户输入第一个字符时立刻报错；提交失败时把焦点移动到第一个错误字段，并在顶部提供错误摘要。\n```\n\n## 第七章：视觉风格 Visual Styles\n\n视觉风格决定页面给人的第一印象。它回答的是：页面看起来克制还是张扬、像杂志还是像工具、是轻盈通透还是厚重直接。风格必须服务内容，而不是把所有流行效果堆在一起。\n\n### 极简主义 Minimalism\n\n减少非必要颜色、装饰和组件，通过留白、字体层级和少量重点内容建立秩序。极简不等于什么都没有，而是每个元素都有理由存在。\n\n**适合：** 个人主页、设计师作品集、产品介绍、写作网站、高端品牌。\n\n```Plain Text\n为 Punk 设计一个 Minimalist Portfolio。\n使用米白背景、黑色正文和单一深绿色强调色，限制字体、圆角和阴影种类；首页只保留姓名、身份、精选项目和联系入口；\n通过大留白和清晰排版建立层级，不要加入多余渐变、发光效果或装饰图标。\n```\n\n### 编辑杂志风 Editorial Design\n\n借鉴杂志和出版物的排版方式，强调大标题、图文比例、栏目节奏、页码和引语。\n\n**适合：** 个人品牌、文章站、摄影集、案例研究、文化内容。\n\n```Plain Text\n为 Punk 的 Journal 设计 Editorial Layout。\n使用超大文章标题、窄正文栏、跨栏图片、章节编号、首字下沉和 pull quote；正文保持舒适行长和行高；\n不要把每段内容都放进卡片，让页面更接近现代独立杂志。\n```\n\n### 瑞士风 Swiss Style\n\n强调网格、无衬线字体、客观排版、清晰对齐和有限颜色。它通常看起来理性、精确、系统化。\n\n**适合：** 设计工作室、建筑网站、作品目录、品牌系统、活动海报页。\n\n```Plain Text\n为 Punk 的作品索引使用 Swiss Style。\n采用严格的 12 列网格、左对齐无衬线字体、明显编号和细分隔线；\n颜色仅使用米白、黑和深绿色；\n项目信息按年份、类别和角色对齐排列，避免装饰性手写字体与复杂阴影。\n```\n\n### 玻璃拟态 Glassmorphism\n\n使用半透明面板、背景模糊、细边框和层叠关系，营造玻璃悬浮感。玻璃面板必须有足够对比度，不能让文字融进背景。\n\n**适合：** AI 产品、科技首页、数据面板、空间化 Hero、控制中心。\n\n```Plain Text\n为 Punk 的 AI 工具首页添加克制的 Glassmorphism。\n深绿色抽象背景上叠加两到三层半透明面板，使用 backdrop-filter: blur(16px)、低透明白色背景和细亮边框；\n正文区域保持高对比度，不要让所有卡片都透明，也不要使用过度霓虹发光。\n```\n\n### 新野兽派 Neo-brutalism\n\n使用粗边框、高对比配色、直接排版和明显阴影，保留原始感，但比早期网页野兽派更系统、更适合产品界面。\n\n**适合：** 创作者网站、实验产品、活动页、年轻品牌、独立工具。\n\n```Plain Text\n为 Punk 的实验项目页使用 Neo-brutalist Style。\n采用粗黑边框、硬阴影、大字号标题和深绿色重点按钮；\n组件保持清晰网格与可读性\n```\n\n### 深色模式 Dark Mode\n\n使用深色背景与浅色文字，降低暗环境中的强光感。它不是简单把黑白反转，而是要重新调整对比度、阴影、边框和图片。\n\n**适合：** 开发者工具、创作后台、媒体产品、夜间阅读、AI 应用。\n\n```Plain Text\n为 Punk 网站实现完整 Dark Mode。使用 prefers-color-scheme 读取系统偏好，并提供手动切换和本地保存；\n深色背景避免纯黑，正文使用柔和浅灰，深绿色调整为更亮的可见色；表单、滚动条和原生控件同步 color-scheme；\n检查两种模式下的对比度和图片表现。\n```\n\n### 单色与双色 Monochrome / Duotone\n\n用一种主色或两种颜色控制整个视觉系统，通过明度、面积和材质变化建立层次。\n\n**适合：** 品牌主页、摄影网站、作品目录、专题页、极简产品。\n\n```Plain Text\n为 Punk 的个人网站使用 Monochrome + Duotone 视觉系统。\n全站以米白、黑和深绿色构成，项目图片转换为低饱和绿色双色调，\n鼠标悬停后恢复少量原色；保证文字、边框和按钮层级清楚，不要让所有元素使用相同深浅。\n```\n\n### 网格渐变 Gradient Mesh\n\n多个柔和色块在页面中交融，形成具有空间感的抽象背景。它比普通线性渐变更自然，但容易抢走正文注意力。\n\n**适合：** Hero 背景、AI 产品、活动页、抽象个人品牌、登录页。\n\n```Plain Text\n为 Punk 首页 Hero 创建低饱和 Gradient Mesh 背景。\n使用米白、灰绿和深绿色的柔和色团，边缘模糊并缓慢漂移；\n文字区域保持相对平静，确保标题对比度；动画幅度很小，移动端使用静态背景，reduced motion 模式下关闭漂移动画。\n```\n\n### 颗粒与噪点 Grain / Noise Texture\n\n在纯色或渐变上叠加细小颗粒，减少数字画面的塑料感，增加印刷、胶片或纸张质感。\n\n**适合：** 编辑设计、品牌网站、抽象背景、海报式 Hero、作品封面。\n\n```Plain Text\n在 Punk 网站的米白背景和深绿色 Hero 上添加非常轻的 Grain Texture。\n噪点透明度保持低，使用可重复的小型纹理或 CSS/SVG filter，不影响文字清晰度；不要给表单和正文区域增加明显颗粒；\n移动端控制纹理资源大小，避免使用超大背景图片。\n```\n\n### 新拟态 Neumorphism / Soft UI\n\n通过同色系的亮暗阴影，让按钮和面板像从背景中凸起或凹下。它视觉柔和，但边界和可访问性容易不足。\n\n**适合：** 小型控制组件、播放器、实验界面、展示型仪表盘。\n\n```Plain Text\n为 Punk 的实验性音乐控制器使用局部 Neumorphism。\n仅对播放、音量和模式按钮使用同色亮暗阴影，保留清晰文字、图标和 focus outline；\n主要导航、表单与长文本不要使用新拟态；按下状态需要通过阴影、位置和颜色共同表达。\n```\n\n## 第八章：高级效果与体验 Advanced Effects & Quality\n\n高级效果不等于更复杂。真正成熟的网页会同时考虑表现力、可访问性、兼容性和性能。它回答的是：哪些效果值得做，以及怎样避免效果反过来伤害体验。\n\n### 自定义光标 Custom Cursor\n\n用自定义圆点、文字或预览替代或补充系统光标，常用于展示当前可执行动作，例如 View、Drag 或 Open。\n\n**适合：** 创意作品集、图片画廊、实验网站、拖拽区域。\n\n```Plain Text\n为 Punk 的桌面作品画廊添加 Custom Cursor。\n默认显示小型绿色圆点，悬停项目图片时扩展并显示“View”，进入横向画廊时显示“Drag”；\n保留原生光标作为可用后备，触屏设备不启用；不要让自定义光标产生明显延迟，也不要遮挡表单与正文。\n```\n\n### 磁吸按钮 Magnetic Button\n\n鼠标靠近按钮时，按钮或内部文字轻微朝光标方向移动，形成被吸引的感觉。\n\n**适合：** 主要 CTA、作品入口、联系按钮、创意首页。\n\n```Plain Text\n为 Punk 首页的 View Work 按钮添加轻量 Magnetic Effect。\n只有当光标距离按钮较近时，按钮内容最多偏移 6px，鼠标离开后快速回到原位；按钮本身不能逃离点击区域；\n触屏和 reduced motion 模式下关闭磁吸，只保留普通 hover 状态。\n```\n\n### 三维倾斜卡片 3D Tilt Card\n\n卡片根据光标位置轻微旋转，并改变内部层次或高光，形成具有深度的立体反馈。\n\n**适合：** 精选项目、产品卡片、收藏卡、视觉作品、实验性主页。\n\n```Plain Text\n为 Punk 的 Featured Project 卡片添加 3D Tilt。\n光标移动时 rotateX 和 rotateY 最大不超过 5deg，封面、文字和高光使用很小的 Z 轴层次；鼠标离开后平滑归位；\n移动端和 reduced motion 模式关闭倾斜，卡片点击区域保持稳定。\n```\n\n### 聚光灯悬停 Spotlight Hover\n\n光标经过大卡片或网格时，局部出现柔和光斑，突出当前区域并弱化周围内容。\n\n**适合：** Dashboard、深色界面、功能网格、项目卡片、定价表。\n\n```Plain Text\n在 Punk 的深色功能网格上添加 Spotlight Hover。\n使用鼠标位置控制径向渐变，光斑范围只覆盖当前卡片附近，亮度克制；\n焦点进入卡片时提供静态高亮替代；不要使用持续追踪的强烈发光，也不要降低文字对比度。\n```\n\n### 图片与文字蒙版 Image / Text Mask\n\n让图片或动态纹理只显示在文字、圆形或自定义形状内部，制造强烈但可控的视觉焦点。\n\n**适合：** Hero 大标题、项目封面、章节数字、品牌标语。\n\n```Plain Text\n为 Punk 首页标题“MAKE IDEAS VISIBLE”添加 Text Mask，低饱和抽象动画只显示在文字内部；\n在不支持 background-clip: text 的环境中回退为深绿色实心文字；\n标题必须保持可选择、可读和语义化，不要把重要文字只做成图片。\n```\n\n### 裁切揭示 Clip-path Reveal\n\n元素通过圆形、矩形或多边形裁切区域逐渐展开，像幕布被打开一样展示图片或页面。\n\n**适合：** 项目切换、图片入场、章节过渡、按钮预览、全屏菜单。\n\n```Plain Text\n为 Punk 的项目封面添加 Clip-path Reveal。\n图片进入视口时从 inset(0 100% 0 0) 过渡到完整显示，持续 500ms；\n动画只播放一次；为不支持或 reduced motion 用户直接显示完整图片；不要同时叠加大幅位移和缩放。\n```\n\n### WebGL / Three.js Hero\n\n使用 GPU 渲染实时 3D、粒子、材质或交互场景，可以创造普通 CSS 难以实现的空间视觉。\n\n**适合：** 科技产品、AI 品牌、实验作品集、数据艺术、交互叙事。\n\n```Plain Text\n为 Punk 的首页制作一个轻量 Three.js Hero。\n场景包含一个低多边形抽象球体和三层半透明界面平面，跟随鼠标产生非常轻微视差；限制几何体数量、纹理尺寸和像素比；\n页面隐藏时暂停渲染；移动端使用简化场景，低性能或 WebGL 不可用时显示静态海报图。\n```\n\n### 视图过渡 View Transitions\n\n页面或界面状态切换时，让旧内容与新内容平滑衔接，例如项目卡片自然放大为详情页封面。\n\n**适合：** 项目列表到详情页、SPA 状态切换、多页网站导航、图片画廊。\n\n```Plain Text\nPunk 的项目卡片点击后使用 View Transition 进入详情页。\n卡片封面与详情页 Hero 共享 view-transition-name，让图片从卡片位置自然扩展；过渡控制在 300—450ms；浏览器不支持时正常导航；\n不要让过渡影响焦点、阅读位置或返回按钮行为，并在 reduced motion 下跳过动画。\n```\n\n### 减少动态 Reduced Motion\n\n当用户系统开启“减少动态效果”时，网站降低或移除非必要位移、缩放、视差和自动播放，保留功能与信息反馈。\n\n**适合：** 所有包含动画、滚动效果、视差或 3D 的网页。\n\n```Plain Text\n为 Punk 网站完整支持 prefers-reduced-motion: reduce。\n关闭 Parallax、磁吸按钮、3D Tilt、自动 Marquee 和大范围页面过渡；\nScroll Reveal 改为直接显示或短淡入；Carousel 停止自动播放；所有功能仍可操作，不能因为关闭动画而隐藏内容或丢失状态反馈。\n```\n\n### 性能预算 Performance Budget\n\n在开发前为脚本、图片、字体、请求数量和关键性能指标设定上限，避免视觉效果无限增加导致网站越来越慢。\n\n**适合：** 图片型作品集、动画网站、AI 产品、营销页、WebGL 项目。\n\n```Plain Text\n为 Punk 的个人网站制定 Performance Budget：\n移动端首屏 JavaScript 尽量控制在 170KB gzip 以内，首屏关键图片使用现代格式并严格压缩，WebGL 场景延迟到需要时加载，字体不超过两个家族和必要字重；\n在 CI 中运行 Lighthouse 或等价检查，超过预算时提示优化，不要为了动画牺牲核心内容加载。\n```\n\n## 一段可以直接复制的完整提示词\n\n```Plain Text\n请为 Punk 设计并实现一个响应式个人作品网站的体验增强版本。\n\n注意：Punk 是人物姓名和网站署名，不是朋克文化或朋克视觉风格。不要自动使用皮衣、莫霍克发型、涂鸦、铆钉或反叛海报元素。\n\n【滚动与动作】\n首页和项目案例使用轻量 Scroll Reveal，元素进入视口时淡入并向上移动 16px。\n精选项目区使用 Horizontal Scroll 与 CSS Scroll Snap。\n长篇文章顶部显示 Scroll Progress Indicator。\nAI 灵感流使用 Infinite Scroll，并通过 IntersectionObserver 在接近底部时加载下一批内容。\n技能标签使用缓慢 Marquee，但 reduced motion 模式下改为静态标签。\n卡片 hover 只使用轻微上移、边框变化和箭头移动。\n所有滚动动画都必须支持 prefers-reduced-motion。\n\n【提示与加载】\n项目列表加载前显示与最终布局一致的 Skeleton Screen。\n首屏以下图片和 iframe 使用 Lazy Loading，并预设尺寸避免布局跳动。\n短任务使用局部 Spinner，可计算进度的任务使用 Progress Bar。\n提交按钮进入 Loading Button 状态，防止重复提交。\n项目为空时显示 Empty State，并提供创建项目按钮。\n加载失败时显示 Error State 和 Retry 操作。\n收藏等低风险操作可以使用 Optimistic UI。\n表单使用 Inline Validation，并通过合适的 live region 通知状态变化。\n\n【视觉风格】\n整体采用 Minimalism 与 Editorial Design 的组合。\n米白背景、黑色正文、深绿色强调，严格控制颜色数量。\n使用清晰网格、大标题、编号、跨栏图片和充足留白。\nHero 可以局部使用克制 Glassmorphism 和低饱和 Gradient Mesh。\n背景可以加入极轻的 Grain Texture。\n不要把所有元素都做成透明玻璃卡片，也不要使用家居产品摆拍。\n\n【高级效果】\n桌面端作品画廊可以使用 Custom Cursor，但触屏设备保持原生交互。\n主要 CTA 可以使用轻量 Magnetic Button。\n精选项目卡片可以使用最大 5deg 的 3D Tilt。\n图片进入视口时可以使用一次性的 Clip-path Reveal。\n首页允许使用轻量 Three.js 抽象场景，但必须提供静态回退图。\n项目卡片到详情页使用 View Transitions，并为不支持浏览器正常降级。\n完整支持 prefers-reduced-motion。\n制定性能预算，限制脚本、字体、图片和 WebGL 资源，不要为了视觉效果牺牲首屏加载和可访问性。\n\n【技术要求】\n使用语义化 HTML、现代 CSS 和少量必要 JavaScript。\n优先使用 CSS Scroll Snap、CSS Scroll-driven Animations、IntersectionObserver、原生 lazy loading 和 View Transition API。\n所有交互支持键盘操作、清晰焦点状态和屏幕阅读器。\n动画不能隐藏重要内容，也不能成为完成任务的必要条件。\n```",
                "charCount": 12640,
                "children": []
              }
            ]
          },
          {
            "id": "JYzQdxC4Kod913xJYjecdfA6nOf",
            "title": "Vibe Coding网页动效词典",
            "level": 1,
            "parent": "WfeadBZxToyhZxxYMWzcaBGYnLc",
            "order": 2,
            "type": "group",
            "content": "# Vibe Coding 网页动效词典",
            "charCount": 20,
            "children": [
              {
                "id": "J67Gdb8enobAHMxGpsuc5h0ynZg",
                "title": "动效词典-上篇：准确描述页面交互",
                "level": 2,
                "parent": "JYzQdxC4Kod913xJYjecdfA6nOf",
                "order": 201,
                "type": "article",
                "content": "# 一、先认识 UI、UX 和 Vibe coding\n\n## UI：用户界面\n\nUI 是 User Interface 的缩写，中文叫“用户界面”。按钮、卡片、导航栏、输入框、弹窗、图标、颜色、字体和页面布局，都属于 UI。\n\n## UX：用户体验\n\nUX 是 User Experience 的缩写，中文叫“用户体验”。它关注页面用起来是否顺畅：用户能不能看出哪里可点，操作后有没有反馈，键盘和手机能不能正常使用，动画会不会干扰阅读或引起眩晕。\n\nUI 更接近“页面长什么样”，UX 更接近“页面用起来怎么样”。网页动效同时影响两者：它能改变画面，也能解释操作结果。\n\n## Vibe coding：用自然语言描述网页\n\nVibe coding 是用自然语言描述页面、行为和功能，让 AI 生成、修改并调试代码。描述越具体，AI 越容易做出你脑中的画面。\n\n“有科技感”只是一种感受。“深色背景、标题按行显现、卡片依次进入、按钮悬停时出现磁吸反馈”才包含可以执行的动作。\n\n# 二、网页动效的四层结构\n\n看到一个网页效果，可以沿着四层往下拆：\n\n- **技术工具：** 用什么实现，例如 CSS、Motion、GSAP、Three.js、Lottie、Rive。\n- **触发方式：** 什么动作让动画开始，例如 Hover、Scroll、Pointer、Gesture、Route。\n- **动效类型：** 页面具体怎么动，例如淡入（Fade）、交错出现（Stagger）、视差滚动（Parallax）、磁吸光标（Magnetic cursor）。\n- **UX 规则：** 动效怎样帮助用户，例如 Feedback、Affordance、Focus、Reduced motion。\n\n四层各自回答一个问题。Motion 是实现工具，鼠标悬停（Hover）是触发方式，磁吸按钮（Magnetic button）是动效类型，减少动效（Reduced motion）是使用边界。把它们混在一起，AI 很容易选错实现方式或漏掉移动端处理。\n\n这套词典会按四层顺序往下讲。上篇先讲工具、触发方式和第三层的基础部分；滚动、空间、鼠标跟随、组件反馈与页面转场会在后续继续补齐。等第三层的常用动效讲完，最后再进入 UX 规则。\n\n# 三、第一层：技术工具——用什么实现\n\n工具决定代码怎样完成效果。先记住下面六种常见分工：\n\n```Plain Text\n普通按钮、卡片和文字动画：CSS\nReact 组件动画：Motion\n复杂时间线和滚动叙事：GSAP\n网页 3D 场景：Three.js\n播放做好的矢量动画：Lottie\n有多个互动状态的角色：Rive\n```\n\n如果你不知道当前项目用了什么，直接告诉 AI：\n\n> 先检查当前项目的技术栈，优先复用已有方案。简单动效优先使用 CSS，不要为了一个淡入或悬停效果额外安装大型动画库。\n\n工具名称的作用是帮 AI 选实现路径。描述动效时，仍然要告诉它由什么触发、画面怎样变化。\n\n# 四、第二层：触发方式——什么时候开始\n\n触发方式决定动画什么时候开始。同一种淡入（Fade），可以在页面打开时播放，也可以在内容滚入视口、鼠标悬停或状态变化时播放。\n\n网页里常见的触发方式包括鼠标悬停、键盘焦点、点击或轻触、指针移动、页面滚动、拖拽手势、页面切换、状态变化和定时播放。下面从最常见的鼠标悬停开始，逐个讲清楚它们分别在什么情况下使用。\n\n## 鼠标悬停（Hover）\n\nHover 指光标停在一个元素上方。它只说明**什么时候触发**，悬停之后是变色、抬升、显示图片还是产生磁吸，需要继续写明。\n\n常见的 Hover 触发写法：\n\n- **进入悬停（Hover enter）：** 光标刚进入元素时开始动画。\n- **离开悬停（Hover leave）：** 光标移出后反向播放或恢复原位。\n- **持续悬停（Hover state）：** 光标留在元素上方时保持另一种状态。\n- **悬停意图（Hover intent）：** 光标停留片刻后才打开菜单，减少误触。\n- **父级悬停（Group hover / Parent hover）：** 鼠标放在整张卡片上，内部标题、图片和箭头一起响应。\n- **临近触发（Proximity hover）：** 光标还没进入元素，只要靠近一定范围就开始轻微响应。\n\nHover 经常和这些效果组合：\n\n- **悬停显现（Hover reveal）：** 显示说明、按钮、遮罩或第二张图片。\n- **悬停抬升（Hover lift）：** 卡片轻微上移，同时改变阴影。\n- **悬停替换（Hover swap）：** 图片、文字或图标切换成另一种内容。\n- **悬停下划线（Hover underline）：** 链接下划线从一侧展开。\n- **悬停倾斜（Hover tilt）：** 卡片根据光标位置产生轻微立体倾斜。\n- **磁吸悬停（Magnetic hover）：** 按钮或文字向光标方向靠近，移开后回位。\n\n提示词例子：\n\n```Plain Text\n鼠标进入整张作品卡片时触发悬停（Hover）：卡片轻微抬升，封面显示半透明遮罩，标题和箭头一起显现。鼠标移开后沿原路径恢复；键盘聚焦时提供同样反馈，触屏设备改为点击展开。\n```\n\n## 键盘焦点（Focus）\n\nFocus 指用户用键盘 Tab 键移动到按钮、链接或输入框。它和 Hover 都能表示“当前正在关注这个元素”，但 Focus 服务于键盘操作，也可能在点击输入框后出现。\n\n常见写法包括：\n\n- **焦点（Focus）：** 元素获得操作焦点。\n- **可见焦点（Focus-visible）：** 主要在键盘操作时显示焦点环，避免鼠标点击后到处出现轮廓。\n- **内部焦点（Focus-within）：** 表单或搜索框中的子元素获得焦点时，整个容器一起高亮。\n\n提示词例子：\n\n```Plain Text\n为所有按钮、链接和输入框补充清楚的键盘焦点（Focus-visible）状态。焦点反馈与悬停状态保持同一套颜色语言，但使用可见焦点环，不能只靠轻微位移表示。\n```\n\n## 点击、轻触与按住（Click / Tap / Press）\n\nClick 是鼠标点击，Tap 是触屏轻触，Press 或 Active 是按钮正在被按住的瞬间。它们经常被混写，结果是 AI 只做了点击后的动作，漏掉按下反馈和再次点击后的状态。\n\n常见类型：\n\n- **单击或轻触（Click / Tap）：** 执行一次操作或打开内容。\n- **按下状态（Press / Active）：** 按住时按钮轻微收缩，松开后执行操作。\n- **开关切换（Toggle）：** 第一次点击打开，第二次点击关闭。\n- **双击（Double click）：** 连续点击两次后触发，网页里应少量使用。\n- **长按（Long press）：** 持续按住后打开菜单或进入特殊状态，主要用于触屏。\n\n提示词例子：\n\n```Plain Text\n按钮被按下时显示短促的按压反馈（Press），松开后执行操作；筛选按钮使用开关切换（Toggle），再次点击恢复默认状态。触屏使用轻触（Tap），不要依赖双击完成主要操作。\n```\n\n## 指针位置、移动与距离（Pointer）\n\nPointer 是鼠标、触控笔等指针设备的统一叫法。它可以读取光标的位置、移动方向、速度和与元素之间的距离，因此比普通 Hover 更适合鼠标跟随、视线跟随和互动背景。\n\n常见类型：\n\n- **指针移动（Pointer move）：** 光标移动时持续更新动画。\n- **位置映射（Pointer position）：** 把光标横纵坐标映射到倾斜角度、光照或渐变中心。\n- **距离感应（Pointer proximity）：** 越靠近元素，效果越明显。\n- **移动方向（Pointer direction）：** 根据光标从哪一侧进入，决定图片或文字的进入方向。\n- **移动速度（Pointer velocity）：** 光标移动越快，拖尾、拉伸或惯性越明显。\n\n提示词例子：\n\n```Plain Text\n\n卡片内部光晕跟随指针位置（Pointer position）移动，靠近中心时更明显，离开卡片后平滑回到默认位置。限制效果范围，不能让卡片文字跟着晃动；触屏设备关闭指针跟随。\n```\n\n## 进入视口（In view / Scroll-triggered）\n\n进入视口指页面滚动到某个位置后，元素出现在屏幕可见区域，此时播放一次动画。它适合标题、卡片、数据和章节内容入场。\n\n描述时还可以补充：\n\n- **进入视口（Enter viewport）：** 元素进入可见区域时开始。\n- **离开视口（Leave viewport）：** 元素滚出屏幕后触发离场或复位。\n- **播放一次（Once）：** 第一次看到时播放，往回滚动不重复。\n- **重复播放（Replay）：** 每次重新进入视口都播放。\n- **滚动方向（Scroll direction）：** 向下和向上滚动时使用不同状态。\n- **触发位置（Trigger point）：** 元素刚露出、进入一部分或接近屏幕中央时开始。\n\n提示词例子：\n\n```Plain Text\n\n当功能卡片进入视口（In view）后触发入场动画，每张卡片只播放一次。不要等到卡片完全进入屏幕才开始；用户向上滚动返回时保持最终状态，不重复闪烁。\n```\n\n## 跟随滚动进度（Scroll-linked）\n\n跟随滚动进度指动画和页面滚动直接绑定。用户滚动一部分，动画也只完成相应部分；用户往回滚，动画同步倒放。\n\n常见搭配：\n\n- **滚动驱动（Scroll-driven）：** 使用滚动位置控制动画进度。\n- **进度同步（Scrub）：** 动画紧跟滚动，也可以加入少量跟随延迟。\n- **固定内容（Pin）：** 某个区块暂时固定，旁边内容继续变化。\n- **滚动进度（Scroll progress）：** 用进度条、章节编号或图形变化显示阅读位置。\n\n这里要分清：进入视口（Scroll-triggered）像按下播放键，触发后动画自己播完；跟随滚动（Scroll-linked）像拖动视频进度条，滚到哪里就播放到哪里。\n\n提示词例子：\n\n```Plain Text\n产品拆解区使用跟随滚动进度（Scroll-linked）：页面向下滚动时，产品图按照滚动进度逐步展开；向上滚动时同步倒放。该区块暂时固定（Pin），滚动结束后自然释放。\n```\n\n## 拖拽、滑动与缩放手势（Gesture）\n\nGesture 指用户直接操纵元素。它比“点击后播放一段动画”更接近真实物体，元素需要跟手移动，并在松开后吸附、回弹或继续滑行。\n\n常见类型：\n\n- **开始拖拽（Drag start）：** 按住元素，进入可拖动状态。\n- **拖拽中（Drag move）：** 元素跟随手指或鼠标移动。\n- **结束拖拽（Drag end）：** 松开后吸附到目标位置或回到原位。\n- **快速滑动（Swipe）：** 根据滑动方向切换卡片、图片或页面。\n- **双指缩放（Pinch）：** 两指靠近或分开，控制图片和画布缩放。\n- **旋转手势（Rotate）：** 两指旋转对象，多见于图片和设计工具。\n\n交给 AI：\n\n```Plain Text\n图片卡片支持拖拽手势（Drag）：拖拽时跟随指针，松开后吸附到最近位置；快速向左滑动（Swipe）时切换到下一张。设置明确边界，避免与页面纵向滚动冲突。\n```\n\n## 页面加载与路由切换（Load / Route）\n\n页面首次打开、组件挂载和页面切换也能触发动画。这类触发决定首屏怎样进入，以及离开旧页面、进入新页面时如何衔接。\n\n常见类型：\n\n- **页面加载（Page load）：** 首次打开页面时播放。\n- **组件挂载（On mount）：** 某个组件被加入页面时播放。\n- **进入页面（Route enter）：** 新页面出现时触发。\n- **离开页面（Route exit）：** 旧页面关闭前触发。\n- **转场完成（Transition complete）：** 页面切换结束后，再播放内部内容。\n- **数据就绪（Data ready）：** 数据加载完成后，从骨架屏切换到真实内容。\n\n提示词例子：\n\n```Plain Text\n进入新页面（Route enter）时先完成页面容器的淡入，再播放标题和卡片入场；离开页面（Route exit）时快速收起。用户连续切换页面时取消尚未完成的动画，不能阻塞导航。\n```\n\n## 组件状态变化（State change）\n\n组件从一种状态变成另一种状态，也会触发动效。它常用于解释“刚才的操作带来了什么变化”，比纯装饰动画更重要。\n\n常见状态：\n\n- 展开与收起（Expand / Collapse）\n- 选中与取消（Select / Deselect）\n- 加载、成功与失败（Loading / Success / Error）\n- 开启与关闭（On / Off）\n- 内容更新（Content update）\n- 数值变化（Value change）\n\n提示词例子：\n\n```Plain Text\n提交表单后，根据状态变化（State change）切换反馈：加载时按钮显示处理中，成功后变成完成状态，失败时显示错误提示。各状态平滑衔接，错误信息不能只靠颜色区分。\n```\n\n## 延时、自动播放与空闲（Timer / Idle）\n\n有些动画不等待用户操作，而是在经过一段时间、页面空闲或上一段动画结束后自动开始。轮播、提示消失、演示动画和循环背景常用这种触发。\n\n常见类型：\n\n- **延时开始（Delay）：** 等待片刻后播放。\n- **自动播放（Autoplay）：** 页面就绪后自动开始。\n- **定时切换（Interval）：** 每隔一段时间更新内容。\n- **空闲触发（Idle）：** 用户一段时间没有操作后播放提示或环境动画。\n- **循环播放（Loop）：** 动画完成后重新开始。\n\n自动播放不要抢走用户的控制权。用户开始操作、切换标签页或开启减少动效后，持续动画应该暂停或简化。\n\n提示词例子：\n\n```Plain Text\n展示区在页面就绪后自动播放（Autoplay），用户悬停、拖拽或切换到其他标签页时暂停。循环播放（Loop）之间保留自然停顿；开启减少动效后停止循环，显示静态最终状态。\n```\n\n描述触发方式时，可以沿着这条顺序检查：\n\n```Plain Text\n谁触发\n→ 在什么条件下开始\n→ 触发后使用什么动效\n→ 结束或离开后怎样恢复\n→ 键盘和触屏怎样替代\n```\n\n# 五、第三层：动效类型（第一部分）——页面具体怎么动\n\n接下来是词典的主体。每个词条都会说明画面表现、常见变体、适用位置，并附上一句可以直接交给 AI 的描述。\n\n## A. 控制动画手感的五个词\n\n这一组词不决定元素往哪里移动，它们控制动画的速度、等待时间、先后顺序和回弹感。相同的 Fade 动画，换一套 Duration 和 Easing，给人的感觉会完全不同。\n\n## Easing：缓动\n\nEasing 决定动画怎样加速和减速。完全匀速的物体看起来像被机器拖动；加入缓动后，启动和停下会更自然。\n\n常见类型：\n\n- **Linear：匀速。** 适合进度条、持续旋转和跑马灯。\n- **Ease-in：慢慢加速。** 常用于元素离开画面。\n- **Ease-out：开始较快，结束时慢下来。** 按钮、菜单和内容进入时很常用。\n- **Ease-in-out：两头慢，中间快。** 适合来回移动和状态切换。\n- **Cubic-bezier：自定义速度曲线。** 用来调出更具体的品牌手感。\n\n**适合：** 几乎所有移动、缩放和显隐动画。刚开始可以先选减速缓动（Ease-out），页面通常会比匀速自然。\n\n提示词例子：\n\n```Plain Text\n页面内容进入时使用柔和的减速缓动（ease-out），开始响应要及时，结束时慢慢停稳。持续旋转和进度动画保持匀速（linear），不要让所有动画使用同一种缓动。\n```\n\n## Duration：时长\n\nDuration 是一次动画从开始到结束持续多久。按钮和图标需要迅速反馈，弹窗和卡片可以稍慢，大图揭示和页面转场还能再柔和一点。\n\n时长先记住三档：\n\n- **短促：** 按钮、图标、开关、按下反馈。\n- **适中：** 卡片进入、菜单展开、弹窗出现。\n- **偏慢：** 大图揭示、品牌首屏、页面转场。\n\n**适合：** 所有动画。页面里应该有统一的快慢关系，避免一个按钮很快，旁边另一个按钮慢吞吞。\n\n提示词例子：\n\n```Plain Text\n请为页面建立统一的动画时长：按钮和图标短促，卡片与菜单适中，主视觉揭示稍慢。先使用常见网页参数，保证连续操作时不会让用户等待。\n```\n\n## Delay：延迟\n\nDelay 指动画触发后先等待一会儿，再开始播放。它经常用来建立阅读顺序，例如标题先出现，说明文字稍后出现，按钮最后出现。\n\n常见用法：\n\n- 标题出现后，正文稍晚开始。\n- 弹窗背景先变暗，弹窗内容随后出现。\n- 图片加载完成后，文字再显现。\n- 页面转场结束后，再播放新页面内容。\n\n**适合：** 少量元素之间的先后关系。等待太久会让用户误以为页面卡住，因此按钮点击、加载和错误反馈不要随意增加延迟。\n\n提示词例子：\n\n```Plain Text\n首屏按照阅读顺序进入：主标题先出现，说明文字经过短暂延迟（Delay）后出现，按钮最后进入。延迟只用于建立层级，不能让用户明显感觉在等待。\n```\n\n## Stagger：交错出现\n\nStagger 指一组相似元素依次开始动画，中文常叫“交错出现”或“错峰动画”。Delay 通常控制一个元素等待多久，Stagger 负责给列表中的每个元素自动错开一点时间。\n\n常见类型：\n\n- 卡片从左到右依次出现。\n- 列表从上到下依次出现。\n- 导航菜单逐项展开。\n- 标题按行、按词或按字符出现。\n- 数据柱按照顺序增长。\n\n常见英文写法：\n\n```Plain Text\n交错显现：staggered reveal\n子元素交错：stagger children\n依次入场：sequential entrance\n级联动画：cascade animation\n```\n\n**适合：** 卡片列表、菜单、照片墙、数据面板、步骤流程和文字标题。整组要像连续动作，间隔太大会变成排队等候。\n\n提示词例子：\n\n```Plain Text\n让六张卡片交错出现（Stagger），按照从左到右、从上到下的阅读顺序依次进入。相邻卡片只保留很短的间隔，整组动画连贯、轻快。\n```\n\n## Spring：弹簧动画\n\nSpring 模拟物体的惯性和回弹。它常用于拖拽回位、按钮按下、弹窗出现和卡片吸附，画面会比普通缓动更有重量。\n\n常见手感：\n\n- **少量回弹：** 越过终点一点，很快停稳。\n- **偏硬：** 响应快，适合按钮和开关。\n- **偏软：** 移动柔和，适合卡片和拖拽回位。\n- **果冻感：** 来回弹动明显，只适合少量趣味页面。\n\n专业参数包括 Stiffness、Damping、Mass 和 Initial velocity。描述时只要说明“少量回弹”“快速停稳”“不要果冻感”，让 AI 负责选择参数。\n\n**适合：** 拖拽、吸附、弹窗、开关、按钮和带重量感的组件。长正文和大面积背景不需要到处弹。\n\n提示词例子：\n\n```Plain Text\n弹窗出现时使用弹簧动画（Spring），保留一点重量感和很小的回弹，随后快速停稳。不要产生夸张的果冻效果。\n```\n\n## B. 内容进入和离开的八个词\n\n内容入场通常由透明度、位置、大小、模糊和遮罩组成。一个元素可以同时淡入并轻微上移，但每个区块最好只有一个主动作。\n\n## Fade in / Fade out：淡入与淡出\n\nFade 通过透明度变化让元素出现或消失。Fade in 是从看不见变成可见，Fade out 是从可见慢慢消失。\n\n常见类型：\n\n- 页面内容淡入。\n- 弹窗背景淡入。\n- 提示气泡淡入淡出。\n- 图片切换时旧图淡出。\n- Toast 提示停留后淡出。\n\n**适合：** 页面加载、弹窗、菜单、图片、提示和状态切换。它很稳妥，但整个网站只使用 Fade 会缺少层次。\n\n提示词例子：\n\n```Plain Text\n页面内容使用柔和的淡入（Fade in）。标题先出现，正文随后淡入；关闭弹窗时使用更快的淡出（Fade out）。避免整页所有元素同时显现。\n```\n\n## Crossfade：交叉淡化\n\nCrossfade 指旧内容淡出的同时，新内容淡入。两个画面会短暂重叠，因此切换过程比“旧内容先消失，新内容再出现”更连贯。\n\n常见类型：\n\n- 两张图片交叉淡化。\n- 标签页内容切换。\n- 产品配色预览切换。\n- 背景图或背景颜色渐变切换。\n- 音乐封面和播放信息更新。\n\n**适合：** 两个位置相同、内容不同的状态。新旧内容尺寸差异很大时，还要配合布局动画，避免容器突然跳动。\n\n提示词例子：\n\n```Plain Text\n切换标签页时使用交叉淡化（Crossfade）：旧内容淡出的同时，新内容在相同位置淡入。保持容器高度稳定，快速切换时取消上一段未完成动画。\n```\n\n## Slide in / Slide out：滑入与滑出\n\nSlide 指元素从上、下、左、右某个方向进入或离开。方向会传达空间关系：右侧抽屉从右边进入，底部操作面板从下方升起。\n\n常见类型：\n\n- **Slide up：** 从下方进入。\n- **Slide down：** 从上方展开。\n- **Slide from left：** 从左侧进入。\n- **Slide from right：** 从右侧进入。\n- **Drawer slide：** 抽屉菜单滑入。\n\n**适合：** 菜单、侧边栏、底部面板、轮播、章节标题和步骤切换。位移方向要和组件所在位置一致。\n\n提示词例子：\n\n```Plain Text\n移动端菜单从右侧滑入（Slide in），关闭时沿原方向滑出（Slide out）；章节标题从下方轻微滑入。保持位移克制，让用户看得出方向即可。\n```\n\n## Scale in / Scale out：缩放进入与离开\n\nScale 通过大小变化表现元素出现、强调或关闭。Scale in 从较小尺寸回到正常大小，Scale out 则逐渐缩小离开。\n\n常见类型：\n\n- 弹窗从小到正常尺寸。\n- 按钮按下时轻微缩小。\n- 图片从缩略图放大。\n- 成功图标弹出。\n- 菜单从触发点展开。\n\n**适合：** 弹窗、图片预览、按钮、菜单和成功提示。长段文字频繁缩放会影响阅读稳定性。\n\n交给 AI：\n\n```Plain Text\n弹窗使用缩放进入（Scale in）配合淡入，从较小尺寸自然回到正常大小；关闭时快速缩小并淡出。按钮按下只保留轻微缩放反馈。\n```\n\n## Blur reveal：模糊显现\n\nBlur reveal 指元素先处于模糊状态，再逐渐恢复清晰，通常还会配合淡入和少量移动。\n\n常见类型：\n\n- 标题从模糊变清晰。\n- 图片加载完成后去除模糊。\n- 多行文字依次聚焦。\n- 背景从虚化状态恢复清楚。\n- 页面切换时旧内容逐渐失焦。\n\n**适合：** 大标题、摄影作品、产品主视觉和少量重点内容。整页文字都使用模糊会增加渲染压力，也会拖慢阅读。\n\n交给 AI：\n\n```Plain Text\n首屏标题使用模糊显现（Blur reveal），从轻微模糊逐渐变清晰，同时淡入并小幅上移。只用于主标题和重点图片，正文保持稳定清晰。\n```\n\n## Clip-path reveal：裁剪揭示\n\nClip-path reveal 通过改变一个裁剪区域，让内容从某个方向或形状中逐步露出来。效果像打开一扇窗，窗外的图片一直存在，只是可见范围慢慢扩大。\n\n常见类型：\n\n- 从左到右展开。\n- 从下到上露出。\n- 从中央向两侧打开。\n- 圆形区域向外扩张。\n- 多边形裁剪逐渐变成完整矩形。\n\n**适合：** 产品图片、作品集、品牌首屏、章节封面和重点标题。普通信息卡片大量使用会显得太重。\n\n交给 AI：\n\n```Plain Text\n主视觉图片使用裁剪揭示（Clip-path reveal），从左向右平滑展开。图片本身保持稳定，只改变可见区域；效果干净，不叠加旋转和夸张缩放。\n```\n\n## Mask reveal：蒙版显现\n\nMask reveal 通过蒙版的透明区域控制内容哪里可见。它和 Clip-path 都能揭示内容，Mask 还能使用渐变、纹理和柔和边缘，画面更像光线扫过、墨迹扩散或渐变擦出。\n\n常见类型：\n\n- 渐变蒙版从一侧扫过。\n- 光线扫过后露出文字。\n- 墨迹或笔刷形状揭示图片。\n- 噪点逐渐消散。\n- 柔边圆形区域向外扩散。\n\n**适合：** 品牌视觉、海报式网页、摄影、艺术作品集和产品主视觉。需要清楚几何边界时优先用 Clip-path。\n\n交给 AI：\n\n```Plain Text\n图片使用蒙版显现（Mask reveal），通过柔和渐变蒙版从中央向外显现。边缘保持自然，不要出现生硬矩形；只用于主视觉区域。\n```\n\n## Wipe transition：擦除转场\n\nWipe transition 指一个色块、遮罩或画面沿某个方向扫过，把旧内容盖住并带出新内容。它强调方向感和切换动作。\n\n常见类型：\n\n- 从左向右擦过。\n- 从上向下覆盖。\n- 两个色块从两侧合拢。\n- 对角线扫过。\n- 圆形区域扩张覆盖全屏。\n\n**适合：** 页面切换、作品集项目、大图轮播、品牌章节和视频式叙事。功能型页面频繁使用会让切换显得很重。\n\n交给 AI：\n\n```Plain Text\n章节切换时使用擦除转场（Wipe transition）：一个纯色遮罩从左向右扫过，覆盖旧内容后带出新内容。动作清楚、节奏利落，用户快速导航时允许跳过。\n```\n\n## C. 文字怎么出现的三个基础词\n\n文字动效首先要保证阅读。标题可以有表现力，正文应该尽快稳定下来。字数越多，越要减少逐字动画。\n\n## Text reveal：文字显现\n\nText reveal 是文字进入动画的总称。它可以按行、按词、按字符处理，也可以结合裁剪、淡入、模糊和位移。\n\n常见类型：\n\n- Line reveal：按行显现。\n- Word reveal：按词显现。\n- Character reveal：按字符显现。\n- Masked text reveal：文字从裁剪窗口中出现。\n- Blur text reveal：文字从模糊变清晰。\n\n**适合：** 首屏标题、章节标题、宣传语和少量重点文字。提示词最好继续说明按行、按词还是按字符。\n\n交给 AI：\n\n```Plain Text\n主标题使用文字显现（Text reveal）。按照每一行分别处理，文字从自己的裁剪容器中向上显现，并带轻微淡入；正文只使用普通淡入。\n```\n\n## Line reveal：按行显现\n\nLine reveal 把标题或段落拆成多行，每一行分别进入。它保留了完整语句，比逐字动画更容易阅读。\n\n常见类型：\n\n- 多行标题从下向上依次出现。\n- 每行从裁剪窗口中升起。\n- 当前行清晰，下一行稍后显现。\n- 多行文字轻微交错淡入。\n\n**适合：** 两到五行的大标题、引言、章节标题和品牌文案。正文很多时，只给开头几行使用。\n\n交给 AI：\n\n```Plain Text\n主标题使用按行显现（Line reveal）。每行从下方轻微进入，按照阅读顺序依次出现；保持句子完整，不要拆成单个字符。\n```\n\n## Word reveal：按词显现\n\nWord reveal 把一句话拆成多个词，每个词依次或分组出现。它比按行更有节奏，又比逐字符更容易读。\n\n常见类型：\n\n- 每个词依次淡入。\n- 关键词先出现，其他词随后补齐。\n- 每个词从下方轻微进入。\n- 词语从模糊逐渐变清晰。\n\n中文没有天然空格，AI 通常需要根据语义切词。如果切分不合理，可以直接告诉它按短语分组。\n\n**适合：** 简短标题、口号、数据结论和重点句。长段落不要按词播放。\n\n交给 AI：\n\n```Plain Text\n标题使用按词显现（Word reveal），按照中文语义拆成几个短语，再依次显现。关键词可以稍微强调，整句要快速完成，不能影响阅读。\n```\n\n# 第三层还没有讲完\n\n上篇先收住最常用的触发方式，以及缓动、交错、淡入、滑入和基础文字显现。接下来还有视差滚动、横向滚动、滚动叙事、磁吸按钮、鼠标跟随、卡片倾斜、光标聚光灯、布局过渡和页面转场。\n\n下一篇从第 17 个词继续。等这些常用动效类型全部讲清楚，再进入第四层 UX 规则，并把四层组合成可以直接交给 AI 的完整提示词。",
                "charCount": 12111,
                "children": []
              },
              {
                "id": "F9L9dpijZo7vAixsjGycxJ68ngc",
                "title": "动效词典-中篇：视差滚动磁吸按钮与鼠标跟随",
                "level": 2,
                "parent": "JYzQdxC4Kod913xJYjecdfA6nOf",
                "order": 202,
                "type": "article",
                "content": "这一篇继续第三层，从第 17 个词讲到第 36 个词。先补齐四种文字效果，再讲滚动与空间，最后进入鼠标和指针互动。\n\n```Plain Text\n进阶文字：按字符显现、打字机、乱码解码、文字变形\n滚动与空间：视差、横向滚动、滚动缩放、固定式滚动叙事、图片序列\n鼠标与指针：磁吸按钮、倾斜卡片、光标跟随、聚光灯、眼睛跟随\n```\n\n# 一、进阶文字动效\n\n上篇的按行显现和按词显现适合大多数标题。下面四种效果存在感更强，更适合短词、状态和少量视觉重点。整段正文都使用它们，读者会一直等动画播完。\n\n## Character reveal：按字符显现\n\nCharacter reveal 把文字拆成单个字符分别动画。它的视觉节奏最明显，也最容易让用户等待。\n\n常见类型：\n\n- 字符依次淡入。\n- 字符从不同高度落入。\n- 字符轻微旋转后归位。\n- 字符从模糊恢复清晰。\n- 鼠标经过时字符依次响应。\n\n**适合：** 很短的英文单词、Logo、数字和四到八个字的标题。中文长句、正文和按钮文字通常不需要逐字动画。\n\n```Plain Text\n只让主标题中的四个关键词使用按字符显现（Character reveal），字符依次淡入并轻微上移。其他文字保持整行出现，整段动画快速完成。\n```\n\n## Typewriter：打字机效果\n\nTypewriter 模拟文字被逐个输入的过程，通常会带一个闪烁光标。它强调“内容正在生成”或“有人正在输入”。\n\n常见类型：\n\n- 命令行逐字输入。\n- AI 回答正在生成。\n- 搜索框自动输入示例。\n- 多个短句循环打出并删除。\n- 输入完成后光标继续闪烁。\n\n**适合：** 命令行、聊天、搜索示例、AI 产品和短标题。正文介绍不适合让用户等着逐字打完。\n\n```Plain Text\n在命令行演示区使用打字机效果（Typewriter），逐字输入一条短命令，并显示闪烁光标。文字完成后立即保持可见，不要循环删除重打。\n```\n\n## Scramble text：乱码解码\n\nScramble text 会先显示随机字符，再逐渐替换成正确文字，看起来像系统正在解密或加载数据。\n\n常见类型：\n\n- 随机英文字符逐渐组成标题。\n- 数字快速跳动后停在最终结果。\n- 鼠标悬停时文字短暂乱码。\n- 页面进入时关键词完成解码。\n- 状态从 Processing 变成 Complete。\n\n**适合：** 科技感标题、系统状态、数据页面、游戏界面和少量互动彩蛋。中文乱码容易难看，可以只让英文或数字部分变化。\n\n```Plain Text\n让英文标题使用乱码解码（Scramble text）：先出现短暂的随机字符，再迅速收敛为正确标题。只播放一次，中文正文保持稳定。\n```\n\n## Text morphing：文字变形\n\nText morphing 指一个词平滑变化成另一个词。变化过程可以使用字符替换、模糊交叉、宽度调整或形状变形。\n\n常见类型：\n\n- 一个职业名称轮换成另一个。\n- 产品状态从 Loading 变化为 Ready。\n- 数字和单位平滑更新。\n- 同一位置的关键词循环替换。\n- SVG 字形从一个形状变成另一个。\n\n**适合：** 短词、状态、数字、轮换关键词和品牌实验页面。新旧文字长度差异很大时，要让容器宽度平滑变化，避免旁边内容跳动。\n\n```Plain Text\n标题中的关键词使用文字变形（Text morphing），在三个短词之间依次变化。切换时使用轻微模糊和交叉淡化，容器宽度平滑过渡，用户悬停后暂停循环。\n```\n\n# 二、滚动与空间动效\n\n滚动动效最容易混淆，因为同一个滚轮动作可以承担两件事：滚到某处再播放，或者让动画进度一直跟着滚动位置。下面的词条都在描述画面怎么变化，提示词中仍然要补一句由滚动触发还是跟随滚动。\n\n## Parallax scrolling：视差滚动\n\n视差滚动让前景、中景和背景以不同速度移动。人的眼睛会把速度差理解成距离差，于是平面的网页看起来有了前后深度。\n\n常见类型：\n\n- 背景移动得慢，正文正常滚动。\n- 前景装饰移动得快，背景移动得慢。\n- 图片内部景物轻微移动，图片外框保持不变。\n- 某一层向相反方向移动，制造更明显的空间感。\n- 鼠标移动时产生小范围视差，不依赖页面滚动。\n\n**适合：** 品牌首页、产品介绍、作品集和带大图的故事页面。正文阅读页只需要很轻的速度差，大幅反向移动容易让人眩晕。\n\n```Plain Text\n首屏使用轻微视差滚动（Parallax scrolling）。背景插图移动最慢，中间装饰稍快，前景标题保持正常滚动，让三层产生清楚但克制的前后深度。手机端减弱位移。\n```\n\n## Multi-layer parallax：多层视差\n\n多层视差是视差滚动的扩展版本。页面会把画面拆成三层或更多层，每一层拥有不同方向、速度和移动范围，像在橱窗中前后摆放了多块透明玻璃。\n\n常见类型：\n\n- 天空、山体、人物和前景植物分层移动。\n- 背景网格、中间产品和前景文字分层移动。\n- 多张透明图片叠成具有景深的场景。\n- 不同层在横向与纵向同时产生轻微位移。\n\n**适合：** 视觉叙事、游戏宣传、电影网站、3D 产品页和氛围型首页。层数越多，越要减少每层的移动幅度，否则画面会散掉。\n\n```Plain Text\n把首屏插图拆成背景、中景和前景三层，使用多层视差（Multi-layer parallax）。滚动时三层保持不同速度，前景变化最明显，背景最轻。各层始终对齐成一个完整画面，不要漂散。\n```\n\n## Horizontal scroll：横向滚动\n\n横向滚动让内容沿左右方向移动。网页常把用户的纵向滚轮转换成横向浏览，用来展示一排作品、时间轴或连续章节。\n\n常见类型：\n\n- 作品卡片从右向左经过视口。\n- 产品功能按照横向章节依次展开。\n- 一条时间轴随滚动向右推进。\n- 图片画廊保持一行横向浏览。\n- 桌面端横向叙事，手机端改回纵向列表。\n\n**适合：** 作品集、品牌故事、产品功能、时间轴和图片画廊。手机上的左右滑动可能与系统返回手势冲突，移动端通常需要单独简化。\n\n```Plain Text\n这一段使用横向滚动（Horizontal scroll）。用户继续向下滚动时，四张作品卡片从右向左依次经过视口；进入和离开横向区域时保持自然衔接，手机端恢复为普通纵向列表。\n```\n\n## Scroll zoom：滚动缩放\n\n滚动缩放把滚动进度映射到画面大小。用户继续滚动时，图片、文字或 3D 物体逐渐靠近，也可以从局部慢慢退回全景。\n\n常见类型：\n\n- 首屏图片从小卡片扩展成全屏。\n- 产品从远处逐渐靠近镜头。\n- 地图从全局缩放到一个城市。\n- 一张照片放大后进入照片内部的下一段内容。\n- 滚回上方时按原路径缩小。\n\n**适合：** 产品亮相、章节转场、地图故事、摄影作品和 3D 展示。文字跟着大幅缩放时容易模糊，通常让图片或主物体承担缩放。\n\n```Plain Text\n滚动进入产品章节时使用滚动缩放（Scroll zoom）。产品图片从画面中央的小尺寸逐渐放大到接近全屏，缩放进度跟随滚动；标题保持清晰稳定，继续滚动后自然进入详情内容。\n```\n\n## Sticky scrollytelling：固定式滚动叙事\n\n固定式滚动叙事会暂时把一个区域留在视口中，用户继续滚动时，只替换其中的图片、数据或说明。常见画面是左侧文字继续换章节，右侧产品图保持固定并同步变化。\n\n常见类型：\n\n- 左侧步骤依次高亮，右侧界面同步切换。\n- 产品固定在中央，零件随章节逐个出现。\n- 一张地图保持不动，地点和路线持续更新。\n- 长图保持固定，旁边的解释逐段推进。\n- 背景固定，前景章节依次覆盖或离开。\n\n**适合：** 产品拆解、案例讲解、数据故事、教程步骤和品牌叙事。固定时间太长会让用户误以为页面卡住，需要保留清楚的章节变化。\n\n```Plain Text\n功能介绍使用固定式滚动叙事（Sticky scrollytelling）。右侧产品界面暂时固定，左侧三个功能说明随滚动依次进入并高亮；每换一段，右侧只更新对应区域。最后一段结束后恢复正常滚动。\n```\n\n## Image sequence：图片序列滚动\n\n图片序列滚动会准备一组连续画面，再根据滚动位置切换当前帧。它像一段由用户滚轮控制前进和后退的视频。\n\n常见类型：\n\n- 产品随着滚动完成一圈旋转。\n- 设备外壳逐步拆开，露出内部结构。\n- 一组照片从白天变化到夜晚。\n- 插画角色随滚动完成一段动作。\n- 滚动向上时按相反顺序倒放。\n\n**适合：** 汽车、手机、硬件、服装、产品拆解和强视觉故事。连续图片较多时要提前加载，并为加载失败准备一张静态主图。\n\n```Plain Text\n产品展示使用图片序列滚动（Image sequence）。滚动时按照顺序切换连续产品帧，让设备完成平滑旋转；向上滚动时反向播放。图片未加载完成前显示静态主图，手机端减少帧数。\n```\n\n## Scroll snap：滚动吸附\n\n滚动吸附会在用户停止滚动后，把页面自动对齐到最近的章节或卡片。画面不会停在两个区块中间，阅读位置更明确。\n\n常见类型：\n\n- 每次滚动对齐到一个全屏章节。\n- 横向卡片自动吸附到容器中央。\n- 图片轮播停在完整图片上。\n- 手机端功能页一次显示一个步骤。\n- 只在靠近目标时轻微吸附，保留自由滚动感。\n\n**适合：** 全屏故事、横向画廊、功能轮播和短章节页面。正文很长时不适合强制整屏吸附，否则用户很难停在想读的位置。\n\n```Plain Text\n横向案例区使用滚动吸附（Scroll snap）。用户停止滑动后，让最近的卡片自然对齐到容器中央；吸附不要突然跳动，正文页面仍保持自由滚动。\n```\n\n## Progress indicator：滚动进度提示\n\n滚动进度提示把用户当前的位置显示出来。它可以是一条线、一个数字、一组章节圆点，也可以是侧边目录中的当前章节高亮。\n\n常见类型：\n\n- 页面顶部的阅读进度条。\n- 章节编号从 1 逐步更新到 5。\n- 侧边目录跟随滚动高亮。\n- 圆环随着阅读进度逐渐填满。\n- 横向时间轴标出当前位置。\n\n**适合：** 长文、教程、产品故事、多步骤表单和章节式页面。它提供的是位置反馈，视觉上要比正文安静，不能抢走阅读注意力。\n\n```Plain Text\n长文顶部增加滚动进度提示（Progress indicator）。进度条随着阅读位置平滑增长，章节切换时同步高亮侧边目录。样式保持细、轻、克制，不遮挡标题和正文。\n```\n\n# 三、鼠标与指针动效\n\n这一组动效会读取光标的位置、方向或距离。它们很适合桌面端的产品首页和作品集，但手机没有持续悬停，也没有一直存在的鼠标坐标。提示词里要同时交代触屏设备怎样简化。\n\n## Magnetic button：磁吸按钮\n\n磁吸按钮会在光标靠近时轻微向光标移动，看起来像按钮与鼠标之间存在吸引力。光标离开后，按钮回到原位。\n\n常见类型：\n\n- 整个按钮向光标方向靠近。\n- 按钮保持不动，内部文字轻微偏移。\n- 圆形图标靠近光标并扩大感应范围。\n- 按钮边缘产生柔和形变。\n- 离开时带少量弹性回到中心。\n\n**适合：** 首要行动按钮、作品集入口和少量重点链接。每个按钮都磁吸会让界面显得不稳定，一页保留一两个重点即可。\n\n```Plain Text\n主按钮使用磁吸效果（Magnetic button）。光标靠近时，按钮和文字轻微向光标方向移动；移开后柔和回到原位。只应用在主按钮，触屏设备保持普通点击反馈。\n```\n\n## Tilt card：立体倾斜卡片\n\n立体倾斜卡片会根据光标在卡片中的位置，向不同方向轻微旋转。卡片的高光和阴影同步变化，就会产生一层可感知的厚度。\n\n常见类型：\n\n- 卡片跟随光标向四周倾斜。\n- 卡片表面高光跟随光标移动。\n- 图片与文字产生轻微前后分层。\n- 悬停时卡片抬起并增加透视。\n- 光标离开后平稳回正。\n\n**适合：** 作品卡片、产品卡片、游戏道具和视觉型首页。文字很多的卡片不宜大幅倾斜，阅读时页面需要保持稳定。\n\n```Plain Text\n作品卡片使用轻微立体倾斜（Tilt card）。卡片根据光标位置向对应方向小幅旋转，表面高光同步移动；文字层保持清晰，光标移开后平稳回正，手机端关闭倾斜。\n```\n\n## Cursor follower：自定义光标跟随\n\n自定义光标跟随会用圆点、圆环、图标或短文字替代或陪伴系统光标。跟随元素通常会稍微落后于真实指针，形成柔和的追随感。\n\n常见类型：\n\n- 小圆点紧跟指针，大圆环延迟跟随。\n- 进入图片后显示“查看”。\n- 进入视频后变成播放图标。\n- 进入可拖拽区域后显示“拖动”。\n- 光标经过链接时改变大小和颜色。\n\n**适合：** 作品集、图片画廊、品牌首页和需要强化操作提示的区域。系统光标仍要保持可定位，不能因为自定义效果变得迟钝或消失。\n\n```Plain Text\n桌面端增加自定义光标跟随（Cursor follower）。小圆点准确跟随系统光标，外层圆环稍微延迟；进入作品图片时显示“查看”，离开后恢复。输入框和手机端使用系统默认光标。\n```\n\n## Cursor spotlight：光标聚光灯\n\n光标聚光灯会让一块亮区跟随鼠标移动。亮区可以照亮深色背景，也可以在浅色页面中揭示隐藏纹理、网格或第二层内容。\n\n常见类型：\n\n- 圆形光晕跟随光标。\n- 渐变中心随着指针改变位置。\n- 光标经过时显示背景中的隐藏文字。\n- 聚光区域内的卡片边框变亮。\n- 一束柔和光线照向当前内容。\n\n**适合：** 深色产品页、创意作品集、科技首页和局部探索区域。正文区域不适合持续追光，亮度变化会干扰阅读。\n\n```Plain Text\n首屏背景增加光标聚光灯（Cursor spotlight）。一块柔和圆形亮区跟随光标，经过网格时让局部纹理变清楚；光晕移动保持平滑，不改变正文亮度，手机端显示固定的静态光区。\n```\n\n## Mouse-following eyes：鼠标跟随眼睛\n\n鼠标跟随眼睛会让角色的瞳孔朝光标方向移动。眼白保持不动，瞳孔只在眼睛内部的小范围内移动，于是角色看起来一直在观察用户。\n\n常见类型：\n\n- 两只瞳孔同时跟随光标。\n- 多个角色分别看向同一个位置。\n- 光标离开页面后瞳孔回到中央。\n- 点击时角色眨眼或改变表情。\n- 手机端保持静态，或短暂看向触摸位置。\n\n**适合：** 吉祥物、登录页、404 页面、儿童产品和有角色 IP 的品牌页面。瞳孔必须限制在眼白内部，移动范围过大会像眼睛坏掉。\n\n```Plain Text\n让角色瞳孔使用鼠标跟随眼睛（Mouse-following eyes）。瞳孔根据光标方向在眼白内部小幅移动，始终不能越过眼睛边缘；光标离开页面后回到中央，手机端保持静态。\n```\n\n## Cursor trail：光标拖尾\n\n光标拖尾会在鼠标经过的位置留下短暂痕迹。痕迹可能是圆点、线条、图形、文字或图片残影，并在片刻后消失。\n\n常见类型：\n\n- 一串逐渐缩小的圆点。\n- 柔和的连续线条。\n- 光标移动时依次出现小图片。\n- 快速移动时产生文字或图标残影。\n- 粒子从路径上散开并消失。\n\n**适合：** 活动页、作品集、音乐网站、互动艺术和少量彩蛋。按钮和正文附近要保持清爽，拖尾太密会遮挡点击目标。\n\n```Plain Text\n在首屏空白区域加入克制的光标拖尾（Cursor trail）。鼠标移动时留下少量圆点，圆点逐渐缩小并淡出；经过正文、按钮和输入框时暂停拖尾，手机端关闭。\n```\n\n## Pointer-reactive background：指针响应背景\n\n指针响应背景会让背景中的渐变、网格、粒子或图形根据鼠标位置发生变化。它的范围通常比光标聚光灯更大，整个首屏都可能产生轻微响应。\n\n常见类型：\n\n- 渐变中心跟随光标缓慢移动。\n- 网格在光标附近轻微弯曲。\n- 粒子靠近光标时避让或聚集。\n- 背景图片按指针方向产生小幅位移。\n- 多层图形根据距离产生不同响应。\n\n**适合：** 产品首页、创意工具、AI 网站、数据可视化和互动作品集。背景响应要慢于光标，不能让整个页面像贴在鼠标上。\n\n```Plain Text\n首屏使用指针响应背景（Pointer-reactive background）。背景网格在光标附近轻微弯曲，远处保持稳定；响应带一点延迟，光标停止后缓慢恢复。正文和按钮不能发生位移，手机端使用静态背景。\n```\n\n## 3D object follow：3D 物体跟随\n\n3D 物体跟随会让网页中的立体模型根据鼠标位置旋转、偏移或改变观察角度。它常由 Three.js 之类的 3D 工具实现，但效果名称描述的是画面行为，工具名称只决定怎样完成。\n\n常见类型：\n\n- 产品模型朝光标方向轻微旋转。\n- 3D 角色的头部跟随指针转动。\n- 相机根据光标位置绕物体小幅移动。\n- 模型的灯光方向随指针变化。\n- 光标离开后物体缓慢回到正面。\n\n**适合：** 硬件、汽车、鞋服、3D 角色、游戏和科技产品首页。模型加载较慢时需要静态图片作为替代，手机端可以改成自动缓慢旋转。\n\n```Plain Text\n首屏产品模型使用 3D 物体跟随（3D object follow）。光标在页面中移动时，模型只做小幅旋转并保持主体正面可见；光标离开后缓慢回正。加载前显示静态产品图，手机端改为轻微自动旋转。\n```\n\n# 四、把“触发方式”和“动效类型”组合起来\n\n写提示词时，先说由什么触发，再说画面怎样变化。下面几句已经可以覆盖这一篇的大多数效果：\n\n```Plain Text\n用户滚动页面时，背景和前景使用轻微视差滚动，前景移动更明显，手机端减弱位移。\n\n作品卡片进入视口后依次显现；鼠标悬停时轻微立体倾斜，移开后平稳回正。\n\n光标靠近主按钮时触发磁吸效果，按钮向光标轻微靠近；触屏设备改用普通按下反馈。\n\n用户继续向下滚动时，产品图片按照连续帧播放；向上滚动时按相反顺序返回。\n```\n\n一条完整描述至少要交代四件事：**操作对象、触发方式、动效名称、结束或替代状态。**先把这四项说清，再让 AI 采用项目里已有的工具实现。",
                "charCount": 7588,
                "children": []
              },
              {
                "id": "P2DVdywHQoHUMoxrIgfcTsCAnNd",
                "title": "动效词典-下篇：组件反馈布局过渡与页面转场",
                "level": 2,
                "parent": "JYzQdxC4Kod913xJYjecdfA6nOf",
                "order": 203,
                "type": "article",
                "content": "你已经会让内容淡入、让卡片交错出现，也知道视差滚动、磁吸按钮和鼠标跟随该怎么说。可一到产品页面，新的问题又来了：弹窗突然蹦出来，菜单展开像页面坏了一下，加载时整块内容凭空消失，切到详情页以后用户不知道自己去了哪里。\n\n这套词典仍然按照四层结构来组织：\n\n```Plain Text\n第一层：技术工具——用什么实现\n第二层：触发方式——什么时候开始\n第三层：动效类型——画面具体怎么动\n第四层：UX 规则——怎样动才好用\n```\n\n# 一、组件打开、关闭与切换\n\n组件动效经常由点击触发，但“点击”无法告诉 AI 菜单该从哪里出现、背景要不要变暗、关闭时怎样返回。下面七个词，覆盖导航、弹窗、标签页和消息提示中最常见的状态变化。\n\n## Accordion：折叠展开\n\n折叠展开用于隐藏和显示一段内容。点击标题后，内容区域沿垂直方向打开；再次点击时收起，并让下面的内容平稳让位。\n\n常见类型：\n\n- 问答列表向下展开答案。\n- 设置面板展开更多选项。\n- 侧边栏展开二级目录。\n- “查看详情”打开一段补充内容。\n- 加号在展开后变成减号。\n\n**适合：** 常见问题、设置项、目录和需要节省空间的长列表。收起后要保留清楚的标题，用户才能再次找到它。\n\n```Plain Text\n问答列表使用折叠展开（Accordion）。点击问题后，答案从标题下方向下展开，下面的内容平稳下移；再次点击时按原路径收起。展开项保持高亮，加号同步变成减号。\n```\n\n## Dropdown / Tooltip / Popover：锚定浮层\n\n这几个名字都指依附在某个触发点附近的浮层。Tooltip 是短提示，通常由悬停或键盘聚焦触发；Popover 可以放按钮等可操作内容；Dropdown 是一组选项；Mega menu 则是导航栏展开的大型多列菜单。它们出现和关闭时，都要让用户看出浮层属于哪个触发点。\n\n常见类型：\n\n- 点击头像后展开账号菜单。\n- 悬停导航项后显示多列菜单。\n- 选择框向下打开选项列表。\n- 图标旁边出现一条短提示。\n- 点击按钮后打开带操作项的小浮层。\n- 空间不足时改为向上展开。\n\n**适合：** 导航、账号操作、筛选器、图标说明和选择框。浮层要从触发点附近出现，关闭时也回到同一位置；重要操作不能只放在悬停才会出现的 Tooltip 里。\n\n```Plain Text\n导航使用下拉菜单（Dropdown）。鼠标悬停或键盘聚焦产品入口时，菜单从导航项下方展开并轻微淡入；指针移出菜单区域后平稳关闭。普通图标说明使用短提示（Tooltip），带操作按钮的浮层使用 Popover。手机端改为点击展开。\n```\n\n## Modal / Dialog transition：弹窗过渡\n\nModal 和 Dialog 都指覆盖在当前页面上方的弹窗。出现时通常先让背景变暗，再让弹窗淡入、放大或从下方进入；关闭时沿相反方向离开。\n\n常见类型：\n\n- 确认弹窗在画面中央轻微放大。\n- 登录弹窗从触发按钮附近出现。\n- 图片预览从缩略图扩展到中央。\n- 警告弹窗快速出现并保持稳定。\n- 手机端弹窗从底部进入。\n\n**适合：** 确认操作、登录、图片预览、重要提醒和短表单。弹窗打开后，背景内容不能继续抢注意力。\n\n```Plain Text\n点击“删除”后打开确认弹窗（Modal）。背景遮罩先轻微变暗，弹窗随后在中央淡入并小幅放大；关闭时按相反顺序退出。弹窗打开期间锁定背景滚动，并把键盘焦点放进弹窗。\n```\n\n## Drawer / Bottom sheet：抽屉与底部面板\n\nDrawer 是从页面边缘滑出的抽屉，Bottom sheet 是从屏幕底部升起的面板。它们适合承载比弹窗更多的内容，同时保留用户对原页面的方位感。\n\n常见类型：\n\n- 购物车从右侧滑入。\n- 手机导航从左侧打开。\n- 筛选条件从页面边缘进入。\n- 分享选项从手机底部升起。\n- 向下拖动关闭底部面板。\n\n**适合：** 导航、购物车、筛选器、详情面板和移动端操作。抽屉从哪一侧进入，就从哪一侧离开，不要换方向。\n\n```Plain Text\n点击购物车后打开右侧抽屉（Drawer）。抽屉从右侧滑入，背景同时出现轻微遮罩；关闭时向右退回。手机端让抽屉接近全屏，并支持向下滑动关闭。\n```\n\n## Tab transition：标签页切换\n\n标签页切换发生在同一块区域内部。用户点击另一个标签后，选中指示器先移动到新标签，下面的内容再切换，让操作与结果连成一次动作。\n\n常见类型：\n\n- 下划线滑到新的标签。\n- 胶囊背景在标签之间移动。\n- 内容交叉淡化。\n- 新内容按左右方向滑入。\n- 数据加载完成后再切换内容。\n\n**适合：** 价格周期、商品详情、设置页面和数据面板。标签很多时不要让内容大幅飞来飞去，短距离移动或交叉淡化已经足够。\n\n```Plain Text\n标签页切换使用平滑过渡（Tab transition）。点击新标签后，选中指示器先滑到对应位置，内容区域再交叉淡化；容器高度平稳调整，避免下面的页面突然跳动。\n```\n\n## Carousel / Slider transition：轮播与滑块切换\n\nCarousel 和 Slider 都用于在固定区域里切换多张图片或卡片。常见动作是左右滑动、交叉淡化，或者让当前卡片缩小后退到旁边。\n\n常见类型：\n\n- 图片左右滑动切换。\n- 两张图片交叉淡化。\n- 中央卡片放大，两侧卡片缩小。\n- 拖拽后吸附到最近一张。\n- 自动播放，用户操作后暂停。\n\n**适合：** 商品图、案例、评价、作品和短步骤介绍。轮播里要有上一张、下一张和当前位置，不能只靠自动播放。\n\n```Plain Text\n案例区使用轮播切换（Carousel）。用户点击箭头或横向拖拽时，当前卡片向左离开，下一张从右侧进入并吸附到中央；显示当前位置，用户操作后暂停自动播放。\n```\n\n## Toast / Snackbar：轻提示消息\n\nToast 或 Snackbar 是短暂出现的操作反馈，常见于“保存成功”“已复制”“网络断开”。它不会像弹窗一样中断任务，显示片刻后会自动离开。\n\n常见类型：\n\n- 从页面顶部或底部滑入。\n- 在角落淡入并停留。\n- 多条消息依次堆叠。\n- 带一个撤销按钮。\n- 错误消息保持更久，等待用户处理。\n\n**适合：** 保存、复制、加入购物车、网络状态和不需要立刻回答的提示。关键错误不能只闪一下就消失，要给用户继续处理的入口。\n\n```Plain Text\n复制链接后显示轻提示（Toast）。提示从页面底部轻微上移并淡入，显示“已复制”，停留片刻后淡出；连续操作时更新同一条提示，不要让多条消息遮住页面。\n```\n\n# 二、数字、加载与结果反馈\n\n这一组动效出现在用户等待结果的时候。它们要告诉用户系统正在做什么、已经完成到哪里、最终成功还是失败。只放一个旋转图标，往往回答不了这些问题。\n\n## Animated counter / Odometer：数字计数与翻牌\n\n数字计数让数值从旧结果平滑变化到新结果。Odometer 指像里程表一样逐位翻动数字，常用于关键数据和统计结果。\n\n常见类型：\n\n- 数字从零增长到最终值。\n- 旧数值平滑更新到新数值。\n- 每一位数字上下翻动。\n- 百分比与进度条同步增长。\n- 金额变化时短暂标出增减方向。\n\n**适合：** 数据概览、销售额、里程、完成率和关键成绩。数字必须停在准确结果上，动画不能让用户误读数值。\n\n```Plain Text\n数据卡片进入视口后播放数字计数（Animated counter）。数字从旧值平滑增长到最终结果，只播放一次；千位分隔符和单位始终保持稳定，动画结束后显示准确数值。\n```\n\n## Skeleton loading：骨架屏加载\n\n骨架屏先用灰色占位块展示页面大致结构，真实内容加载完成后再替换进去。用户能提前看到标题、图片和列表会出现在哪里，页面也不容易突然跳动。\n\n常见类型：\n\n- 卡片标题与正文使用灰色条占位。\n- 图片位置显示固定比例的色块。\n- 列表先显示多行相同骨架。\n- 占位块缓慢明暗呼吸。\n- 一道柔和高光从骨架表面经过。\n\n**适合：** 信息流、商品列表、个人主页和结构已经确定的异步内容。等待时间很短时直接显示内容，没必要让骨架闪一下。\n\n```Plain Text\n内容加载时显示骨架屏（Skeleton loading）。骨架块保持与真实卡片相同的尺寸和布局，并使用轻微的明暗呼吸；数据到达后平滑替换为真实内容，页面位置不能跳动。\n```\n\n## Loading indicator：加载指示与进度\n\n加载指示分成两类。系统不知道何时完成时，用旋转图标、跳动圆点或循环进度条，只表达“还在工作”；系统知道已经完成多少时，用百分比、进度条或步骤编号显示真实进度。\n\n常见类型：\n\n- 按钮内部出现小型旋转图标。\n- 三个圆点依次跳动，表示正在生成。\n- 文件上传显示完成百分比。\n- 圆形进度环逐渐填满。\n- 批量任务显示已完成数量。\n\n**适合：** 提交、搜索、生成、上传、下载和导出。等待变长以后，要补充状态文字和取消入口；能够计算进度时，就不要一直让用户看着圆圈旋转。\n\n```Plain Text\n提交后显示加载指示（Loading indicator）。无法估算进度时，在按钮内显示旋转图标并禁止重复点击；能够计算进度时，改为显示真实百分比和进度条。任务完成后进入成功或失败状态。\n```\n\n## Success / Error feedback：成功与错误反馈\n\n成功和错误动效负责确认结果。成功常用勾选、颜色变化和轻微放大；错误常用边框变色、提示文字或一次短促抖动。\n\n常见类型：\n\n- 对勾沿路径绘制出来。\n- 按钮从加载状态变成成功状态。\n- 输入框错误时短促左右抖动。\n- 错误字段出现说明文字。\n- 操作完成后内容更新并高亮一次。\n\n**适合：** 表单提交、付款、保存、上传和关键操作。颜色只能辅助表达，成功与错误还要有图标或文字说明。\n\n```Plain Text\n提交完成后显示结果反馈（Success / Error feedback）。成功时让按钮变为对勾并显示“已保存”；失败时让对应输入框短促抖动一次，并在下方显示具体错误原因和修正方法。\n```\n\n## Icon morphing：图标形变\n\n图标形变让一个图标平滑变成另一个图标，常用来表示同一按钮的状态已经改变。汉堡菜单变成关闭叉号、播放变成暂停，都是这一类。\n\n常见类型：\n\n- 三条菜单线变成关闭叉号。\n- 加号变成减号。\n- 播放三角形变成暂停双线。\n- 收藏空心图标变成实心。\n- 箭头旋转表示展开与收起。\n\n**适合：** 同一个按钮承担两种相反状态时。图标变化以后，按钮的位置和点击范围要保持稳定。\n\n```Plain Text\n菜单按钮使用图标形变（Icon morphing）。导航关闭时显示三条横线，打开后平滑变成关闭叉号；两种状态共用同一个按钮位置，键盘用户也能读取当前展开状态。\n```\n\n# 三、布局变化与页面转场\n\n组件内部的动效解决局部状态，下面三个词负责更大的空间变化：卡片重新排序、一个元素跨页面延续，以及整张页面进入和退出。它们的共同任务，是让用户看懂“旧位置怎样变成新位置”。\n\n## Layout animation：布局过渡\n\n布局过渡用于元素增删、排序或尺寸变化。旧位置与新位置之间会出现连续移动，周围内容也会一起让位，不会瞬间跳到结果。\n\n常见类型：\n\n- 筛选后卡片重新排列。\n- 删除一项后，下面的列表向上补位。\n- 拖拽卡片时其他卡片自动让出位置。\n- 展开卡片后周围布局平稳调整。\n- 网格在不同列数之间重新排布。\n\n前端资料中常见的 **FLIP animation**，就是实现布局过渡的一种思路。零基础写提示词时直接描述“从旧位置平滑移动到新位置”已经够用。\n\n```Plain Text\n筛选结果使用布局过渡（Layout animation）。卡片从旧位置平滑移动到新位置，隐藏项淡出，剩余卡片自然补位；不要让整个列表闪烁或重新从头入场。\n```\n\n## Shared element transition：共享元素转场\n\n共享元素转场会让两个界面中的同一个元素保持连续。比如点击商品卡片后，卡片里的图片一边放大、一边移动到详情页主图的位置，用户能看到自己点的东西去了哪里。\n\n常见类型：\n\n- 卡片图片扩展为详情页主图。\n- 头像移动到个人主页顶部。\n- 小播放器扩展成完整播放页。\n- 缩略图放大为全屏预览。\n- 列表中的标题移动到详情页标题栏。\n\n**适合：** 列表到详情、图库预览、音乐播放和具有明确主物体的页面。两端没有同一个可识别元素时，普通页面转场更清楚。\n\n```Plain Text\n从作品卡片进入详情页时使用共享元素转场（Shared element transition）。卡片中的主图连续放大并移动到详情页顶部，标题跟随到新位置；返回列表时按原路径恢复到原卡片。\n```\n\n## Page transition：页面转场\n\n页面转场描述旧页面怎样离开、新页面怎样进入。它发生在路由切换或章节跳转时，范围比组件动效更大。\n\n常见类型：\n\n- 旧页面淡出，新页面淡入。\n- 新页面从右侧进入，表示继续前进。\n- 返回时沿相反方向退出。\n- 一块色幕扫过画面完成切换。\n- 页面先轻微缩小，再进入下一个空间。\n\n**适合：** 作品集、品牌网站、应用页面和章节式故事。普通内容网站使用短促淡化就够了，复杂转场会让每次点击都变慢。\n\n```Plain Text\n路由切换使用页面转场（Page transition）。进入下一层页面时，新页面从右侧轻微滑入并淡入；返回时沿相反方向退出。转场期间保留加载反馈，并避免整页长时间空白。\n```\n\n# 四、第四层：UX 规则——怎样动才好用\n\n到这里，第三层的常用词已经讲完。第四层不再增加视觉花样，它负责约束前面所有动效：用户能不能看懂、能不能继续操作、在手机和键盘上能不能完成同一件事。\n\n## Feedback：反馈\n\n反馈是用户做出操作后，界面立即告诉他“我收到了”。悬停变色、按钮按下、出现加载、保存成功和错误说明，都属于反馈。\n\n检查一个操作时，可以顺着这条线看：\n\n- 操作前：用户看得出哪里能点。\n- 操作时：按钮有按下或加载状态。\n- 操作后：页面明确显示成功或失败。\n- 失败后：用户知道怎样修正或重试。\n\n```Plain Text\n给所有可操作组件补齐反馈（Feedback）。悬停、键盘聚焦和按下时要有清楚的状态变化；异步操作显示加载，完成后显示成功或错误结果，并提供下一步操作。\n```\n\n## Affordance：操作暗示\n\nAffordance 常翻译为“可供性”，对零基础读者更好记的说法是**操作暗示**。按钮的形状告诉用户可以点击，下划线告诉用户这是一条链接，拖拽把手告诉用户这里能移动。\n\n常见操作暗示：\n\n- 按钮拥有清楚的边界和文字。\n- 链接使用下划线、颜色或箭头。\n- 可拖拽区域显示把手或抓取光标。\n- 可展开项带箭头、加号或状态文字。\n- 输入框拥有标签、边框和键盘焦点样式。\n\n动效要强化这些信号。一个看起来像普通文字的按钮，即使悬停后很炫，用户也可能根本不会把鼠标移过去。\n\n```Plain Text\n强化组件的操作暗示（Affordance）。可点击按钮要有清楚边界，可展开区域显示方向箭头，可拖拽卡片显示把手；动效只用于确认这些已有信号，不要把关键操作隐藏到悬停之后。\n```\n\n## Focus：焦点与注意力\n\nFocus 在网页里有两层含义：视觉上把注意力引向当前任务，操作上让键盘焦点落在正确位置。弹窗打开后背景变暗属于前者，键盘光标进入弹窗属于后者。\n\n常见要求：\n\n- 主操作比次要操作更醒目。\n- 弹窗打开后，注意力留在弹窗内。\n- 键盘聚焦状态清楚可见。\n- 关闭弹窗后，焦点回到原按钮。\n- 动画结束后，用户知道下一步看哪里。\n\n```Plain Text\n使用焦点与注意力规则（Focus）。弹窗打开时弱化背景，把键盘焦点移动到弹窗中的第一个操作；关闭后把焦点还给原按钮。所有可操作元素都保留清楚的键盘聚焦样式。\n```\n\n## Reduced motion：减少动态\n\n有些用户会在系统中开启“减少动态”，因为大幅缩放、视差和持续跟随可能引起眩晕。网页可以读取这项偏好，为他们换成更安静的版本。\n\n需要优先减弱的效果：\n\n- 大幅视差和滚动缩放。\n- 长距离飞入飞出。\n- 自动循环和持续旋转。\n- 光标拖尾、背景追随和强烈闪烁。\n- 无法暂停的图片序列与自动轮播。\n\n减少动态以后，状态变化仍然要看得懂。可以保留短促淡化、颜色变化、进度和成功提示，让功能继续正常工作。\n\n```Plain Text\n支持减少动态（Reduced motion）。检测到用户开启减少动态后，关闭视差、滚动缩放、光标拖尾和自动循环，把大幅位移改为短促淡入淡出；保留加载、成功和错误等必要反馈。\n```\n\n## Input modality support：鼠标、触屏与键盘适配\n\nInput modality 指用户通过鼠标、触屏还是键盘操作页面。网页不能把关键功能只交给鼠标悬停：手机没有持续悬停，键盘用户也不会移动鼠标，所以同一个功能要为不同输入方式准备入口。\n\n常见替代关系：\n\n- 鼠标悬停，对应键盘聚焦。\n- 桌面端悬停展开，手机端点击展开。\n- 拖拽排序，同时提供上移和下移按钮。\n- 光标跟随效果，触屏端改为静态。\n- 左右滑动，同时保留上一项和下一项按钮。\n\n```Plain Text\n完善不同输入方式适配（Input modality support）。所有悬停功能都提供键盘聚焦状态，手机端改为点击；拖拽和滑动之外保留可见按钮。装饰性的指针跟随在触屏设备上关闭。\n```\n\n# 五、最后把四层写进一句提示词\n\n现在再看一条完整的 Vibe coding 动效描述：\n\n```Plain Text\n使用项目现有的动画工具实现商品详情交互。\n\n用户点击商品卡片时，用共享元素转场把卡片主图连续放大到详情页；返回时按原路径恢复。加入购物车后，按钮先显示短暂加载，再变成成功对勾，同时从页面底部出现“已加入购物车”的轻提示。\n\n弹窗和抽屉打开后要锁定背景滚动，并正确移动键盘焦点。手机端把悬停操作改为点击；用户开启减少动态时，取消大幅位移和缩放，改用短促淡入淡出。\n```\n\n这段话里，四层已经齐了：\n\n- **技术工具：** 使用项目现有方案，不随意增加依赖。\n- **触发方式：** 点击卡片、加入购物车、返回页面。\n- **动效类型：** 共享元素转场、加载、成功反馈、轻提示。\n- **UX 规则：** 焦点、触屏替代、减少动态。\n\n# 六、把喜欢的网页变成自己的动效素材库\n\n三篇动效词典到这里就结束了。这 56 个词不用一次背完，它们更像一套观察网页的坐标。以后遇到喜欢的页面，先亲手操作一遍：移动鼠标、点击按钮、滚动页面、打开菜单，再留意画面怎么回应你。\n\n观察时按四层往下拆：\n\n1. **触发方式：** 是悬停、点击、滚动、拖拽，还是页面加载后自动开始？\n2. **动效类型：** 是淡入、交错出现、视差滚动、磁吸、布局过渡，还是共享元素转场？\n3. **结束状态：** 鼠标移开以后怎样恢复？返回上一页时是否按原路径回去？加载完成以后显示什么？\n4. **UX 规则：** 操作有没有反馈？用户看得出哪里能点吗？手机和键盘能完成同样的任务吗？减少动态以后还能看懂吗？\n\n看到一个好动效，就截张图或录一小段屏幕，把它记成下面这几行：\n\n```Plain Text\n网页或页面：【在哪里看到】\n操作对象：【按钮、卡片、标题、图片……】\n触发方式：【悬停、点击、滚动……】\n动效类型：【磁吸、视差、共享元素转场……】\n结束状态：【移开后回正、完成后显示对勾……】\nUX 处理：【手机替代、键盘焦点、减少动态……】\n我想用在：【自己网站的哪个位置】\n```\n\n比如你收藏了一张会跟随鼠标倾斜的作品卡片，发给AI帮你分析触发方式、动效类型、如何互动的。\n\n然后把它放到自己的网站里，只试一个局部。确认文字仍然好读、按钮仍然好点、手机上没有问题，再决定是否保留。这样的记录积累十几条以后，你会慢慢形成自己的动效素材库，也会知道哪些效果适合自己的内容。\n\n下一次再向 AI 描述网页，你说的就不会只有“高级一点”“丝滑一点”。你能说清楚谁触发、什么东西动、怎样结束、需要照顾哪些用户，AI 才能把你脑子里的感觉做出来。\n\n**先从收藏夹里最喜欢的一张网页开始：操作一遍，拆一个动效，记下一条，再放进自己的网站。**",
                "charCount": 8607,
                "children": []
              }
            ]
          },
          {
            "id": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
            "title": "Vibe Coding前端交互效果术语手册",
            "level": 1,
            "parent": "WfeadBZxToyhZxxYMWzcaBGYnLc",
            "order": 3,
            "type": "article",
            "content": "# Vibe Coding 前端交互效果术语手册\n\n> 从“说不清效果”到直接让 AI 实现：覆盖 10 大分类、100 个交互维度，并提供可直接复制的实现话术与验收要点。\n\n## 使用说明\n\n- 按产品场景查找对应术语，将“给 AI 的描述话术”复制进提示词。\n- 根据品牌调性调整时长、位移、颜色和缓动参数。\n- 实现后使用第十部分的验收标准检查状态、边界、无障碍与性能。\n\n## 分类目录\n\n1. 第一部分：视觉与 Motion\n2. 第二部分：基础组件交互\n3. 第三部分：复杂 Web App\n4. 第四部分：专业生产力工具\n5. 第五部分：Dashboard / Data\n6. 第六部分：移动端与多设备\n7. 第七部分：AI Native / Agent / Vibe Coding\n8. 第八部分：异常、边界与工程状态\n9. 第九部分：Accessibility / Performance\n10. 第十部分：Prompt 与交互验收",
            "charCount": 425,
            "children": [
              {
                "id": "C0uId6Qluos9AKxH2KDcX0ywnWb",
                "title": "第一部分：视觉与Motion",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 301,
                "type": "article",
                "content": "# 第一部分：视觉与 Motion\n\n### 第一章 页面进入与基础动效\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__hADY1O}}\n\n### 第二章 Scroll 滚动交互\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__LDO5xZ}}\n\n### 第三章 Hover 悬停反馈\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__HKfYPZ}}\n\n### 第四章 Cursor 鼠标指针交互\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__PBoSdN}}\n\n### 第五章 Button 按钮交互\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__xHYDQP}}\n\n### 第十三章 Card 卡片交互\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__OAu8kD}}\n\n### 第十四章 List 列表交互\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__KTlCgh}}\n\n### 第四十五章 Motion System 动效系统\n\n最后这一章不要只列动画，而是告诉用户 怎么控制 AI 做出来的动画质量。\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__hchVzq}}\n\n### 第九十九章 Interaction Token / 交互 Token\n\n建议把它做成设计系统部分。\n\n{{SHEET|YQK6sS1kGhrUoHtDbN2cam0yn1b__1VlP4Y}}",
                "charCount": 707,
                "children": []
              },
              {
                "id": "IeKKdwel4oBBWLxeN9Sc7Pz1ngb",
                "title": "第二部分：基础组件交互",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 302,
                "type": "article",
                "content": "# 第二部分：基础组件交互\n\n### 第六章 Component State 组件状态\n\n这是 Vibe Coding 最容易被忽略的一章。\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__8X4jQT}}\n\n### 第七章 Navigation 导航\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__oa5Mj8}}\n\n### 第八章 Form 表单交互\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__fRTIH6}}\n\n### 第十一章 Modal 与浮层\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__k4uqj2}}\n\n### 第十二章 Toast 与反馈提示\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__9viQ6D}}\n\n### 第十五章 Table 表格交互\n\n这一章非常重要。\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__lDiBOP}}\n\n### 第十六章 Pagination 分页\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__nkz6gc}}\n\n### 第六十四章 Stepper / 步骤流程\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__1RpS5q}}\n\n### 第六十五章 Wizard / 向导式交互\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__hG78Dl}}\n\n### 第六十六章 Progressive Disclosure / 渐进式披露\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__8yLArn}}\n\n### 第六十七章 Toggle / Checkbox / Radio 选择控件\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__LRNout}}\n\n### 第六十八章 Segmented Control / 视图切换\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__1qWOmp}}\n\n### 第六十九章 Workspace Tabs / 工作区标签\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__OdgskQ}}\n\n### 第八十一章 Overlay / 浮层定位系统\n\n这个很值得补，因为 AI 经常把 Popover、Tooltip 做出屏幕。\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__4YoQ8z}}\n\n### 第八十二章 Layer / Z-index 层级系统\n\n{{SHEET|XFdqsvg10h8JRGtPjxVca5XknGe__3yjr19}}",
                "charCount": 1220,
                "children": []
              },
              {
                "id": "Vsoydm9HiotgxoxMj3QclBmPnMd",
                "title": "第三部分：复杂Web App",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 303,
                "type": "article",
                "content": "# 第三部分：复杂 Web App\n\n### 第九章 Search 搜索交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__5cY9zk}}\n\n### 第十章 Filter 筛选交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__jmui8K}}\n\n### 第十七章 Drag & Drop 拖拽\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__KgLd5M}}\n\n### 第十八章 Resize 调整尺寸\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__ciLigi}}\n\n### 第二十二章 File Upload 文件上传\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__asn2Vt}}\n\n### 第二十三章 File Manager 文件管理\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__y4gBkp}}\n\n### 第四十七章 Tree 树形结构交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__UPrRK3}}\n\n### 第四十八章 Selection 选择系统\n\n这是专业工具类产品非常重要的一层。\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__MlxOUW}}\n\n### 第四十九章 Split View / 多面板工作区\n\n非常适合 Coding、AI Workspace、数据产品。\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__R26Nx0}}\n\n### 第五十章 Command / 操作命令系统\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__Yid611}}\n\n### 第五十一章 Date / Time 时间交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__5hrPzf}}\n\n### 第五十二章 Notification 通知系统\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__I4QKXR}}\n\n### 第五十三章 Settings 设置中心\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__N2PDWE}}\n\n### 第五十四章 Import / Export 数据进出\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__2RsfYA}}\n\n### 第五十七章 Browser / PWA 系统级交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__9f7l9A}}\n\n### 第七十章 History / 页面历史状态\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__uGFiGp}}\n\n### 第七十一章 Breadcrumb 高级路径交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__KaZBr8}}\n\n### 第七十二章 Data Density / 信息密度控制\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__TBkVqB}}\n\n### 第七十三章 Bulk Operations / 批量操作\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__Gitx6v}}\n\n### 第七十六章 Approval / 审批与确认流程\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__mNFRdq}}\n\n### 第七十七章 Compare / 比较模式\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__7LGA55}}\n\n### 第七十八章 Versioning / 版本管理\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__0LlR3t}}\n\n### 第七十九章 Comment / 评论批注\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__6ElQ96}}\n\n### 第八十三章 Input Method / 多输入方式\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__TXtz5M}}\n\n### 第八十四章 Clipboard / 剪贴板交互\n\n{{SHEET|TGWcsZ42AhguMvtChE6cisEunQg__oqN7lX}}",
                "charCount": 1936,
                "children": []
              },
              {
                "id": "CokIdW9aGoKPwWxUUyxcH6Tincc",
                "title": "第四部分：专业生产力工具",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 304,
                "type": "article",
                "content": "# 第四部分：专业生产力工具\n\n### 第二十四章 Editor 编辑器交互\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__lvoIUM}}\n\n### 第二十五章 Keyboard 键盘交互\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__HQ8SCs}}\n\n### 第二十六章 Undo / Redo\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__iVeZSF}}\n\n### 第三十五章 Collaboration 实时协作\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__p4C0Cx}}\n\n### 第三十六章 Canvas 无限画布\n\n这是 AI Workflow / Agent Builder 的重要部分。\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__B4dxTg}}\n\n### 第三十七章 Workflow Node 节点交互\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__EZPJht}}\n\n### 第五十五章 Terminal / Console 终端交互\n\n非常适合 Vibe Coding。\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__8jmSQK}}\n\n### 第五十六章 Log / Activity 操作记录\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__a1S6VU}}\n\n### 第八十章 Presence / 多人状态强化\n\n{{SHEET|RhIws7bNlhmUeCtwswacpRlWnng__4GbX25}}",
                "charCount": 744,
                "children": []
              },
              {
                "id": "VeB0dpWdiorTFnxX6vpcqRq0nfh",
                "title": "第五部分：Dashboard/Data",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 305,
                "type": "article",
                "content": "# 第五部分：Dashboard / Data\n\n### 第三十二章 Dashboard 数据看板\n\n{{SHEET|LfeKsVMTUh5JXBtr5ANcHORHnXg__3kgfnP}}\n\n### 第三十三章 Chart 图表交互\n\n{{SHEET|LfeKsVMTUh5JXBtr5ANcHORHnXg__wMmT0V}}\n\n### 第三十四章 Realtime 实时数据\n\n{{SHEET|LfeKsVMTUh5JXBtr5ANcHORHnXg__BySAcr}}\n\n### 第五十八章 Map / 地图类交互\n\n如果手册追求“维度广”，地图也应该存在。\n\n{{SHEET|LfeKsVMTUh5JXBtr5ANcHORHnXg__KFVygC}}",
                "charCount": 329,
                "children": []
              },
              {
                "id": "Q7XcdV9zaoHzhzxBKsocgqgVnYg",
                "title": "第六部分：移动端与多设备",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 306,
                "type": "article",
                "content": "# 第六部分：移动端与多设备\n\n### 第二十七章 Onboarding 新手引导\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__iAR9Gk}}\n\n### 第二十八章 Responsive 响应式交互\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__61uVxZ}}\n\n### 第二十九章 Mobile 手势\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__t9pawy}}\n\n### 第三十章 Carousel 轮播\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__wEZbBe}}\n\n### 第三十一章 Media 媒体交互\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__bOO4vi}}\n\n### 第九十五章 Responsive Container / 容器级响应式\n\n比单纯 Breakpoint 更现代。\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__cEIW5C}}\n\n### 第九十六章 Viewport / 可视区域行为\n\n{{SHEET|YpV7sHctfhHL5htdjh9c0JWunAg__X9Vs0S}}",
                "charCount": 554,
                "children": []
              },
              {
                "id": "U3h2diUr9ohxFrxwhNlcMaWznSc",
                "title": "第七部分：AI Native/Agent/Vibe Coding",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 307,
                "type": "article",
                "content": "# 第七部分：AI Native / Agent / Vibe Coding\n\n### 第三十八章 AI Chat 聊天交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__NlcEdq}}\n\n### 第三十九章 AI Prompt 输入交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__e9M8Hx}}\n\n### 第四十章 Agent 执行状态\n\n这是你这本手册非常值得重点做的一章。\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__9DaruD}}\n\n### 第四十一章 Agent Timeline 执行过程\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__QRntjj}}\n\n### 第四十二章 Vibe Coding / AI Coding 专属\n\n这是整份手册最有辨识度的部分。\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__tFey8f}}\n\n### 第七十四章 Queue / 队列任务\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__w0LFYd}}\n\n### 第七十五章 Background Task / 后台任务\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__GcS2aK}}\n\n### 第八十五章 AI Generation / 内容生成状态\n\n比普通 Loading 更细。\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__Xpj95y}}\n\n### 第八十六章 Streaming Content / 流式内容交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__kkgtW4}}\n\n### 第八十七章 AI Artifact / AI 产物交互\n\n非常适合 Vibe Coding。\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__XzzjOw}}\n\n### 第八十八章 AI Context / 上下文交互\n\n这是现在 AI 产品很重要但普通 UI 手册基本没有的。\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__f3YeMJ}}\n\n### 第八十九章 AI Source / 引用来源交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__MqaURW}}\n\n### 第九十章 AI Tool Call / 工具调用交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__c099vX}}\n\n### 第九十一章 AI Branch / 分支对话\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__qhJTE2}}\n\n### 第九十二章 AI Memory / 记忆交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__dRasKL}}\n\n### 第九十三章 AI Model / 模型选择交互\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__XTl8qs}}\n\n### 第九十四章 AI Human-in-the-loop / 人机协同\n\n{{SHEET|ReYis3LQMhsGhZtAh8yc3MQQnde__CEyYlD}}",
                "charCount": 1459,
                "children": []
              },
              {
                "id": "WdT1do26MoblbLxKkNYcms6Hnyg",
                "title": "第八部分：异常边界与工程状态",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 308,
                "type": "article",
                "content": "# 第八部分：异常、边界与工程状态\n\n### 第十九章 Loading 加载状态\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__ucph3X}}\n\n### 第二十章 Empty 空状态\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__q2vVoV}}\n\n### 第二十一章 Error 异常状态\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__V4yVs5}}\n\n### 第四十三章 权限与账户状态\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__G7ZhIG}}\n\n### 第四十六章 性能感知交互\n\n实际排版时可以把这一章并入「性能规范」，如果你坚持 45 章，也可以和上一章合并。\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__RCjoJp}}\n\n建议再增加一页：Vibe Coding 给 AI 描述交互的万能公式\n\n这一页非常值得单独放。\n\n一个完整交互 Prompt 应包含 9 个元素\n\n\\*\\*触发方式\n\n对象\n\n初始状态\n\n变化方式\n\n动画参数\n\n结束状态\n\n边界条件\n\n移动端行为\n\n性能限制\\*\\*\n\n例如不要写：\n\n卡片 Hover 高级一点。\n\n应该写：\n\n鼠标悬停卡片时，卡片整体向上移动 4px，图片在容器内部从 scale 1 平滑放大到 1.04，边框切换为低透明度主题色，阴影轻微增强。动画持续 220ms，使用 ease-out。鼠标离开后恢复默认状态。图片容器使用 overflow hidden，动画只使用 transform、opacity 和 box-shadow，不改变 Layout。Touch 设备关闭 Hover 位移效果。\n\n交互时间速查表\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__N7pAL4}}\n\n动效幅度速查表\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__a35JQ4}}\n\nVibe Coding 最常见的错误描述\n\n不要：\n\n做高级一点\n\n动起来\n\n加点科技感\n\n做得丝滑一点\n\n做一个酷炫 Hover\n\n页面丰富一些\n\n像苹果官网\n\n动画多一点\n\n改成：\n\n卡片进入视口后从 translateY(16px)、opacity 0 过渡到当前位置和 opacity 1，duration 420ms，ease-out。列表项目使用 stagger，每项间隔 60ms，只执行一次。prefers-reduced-motion 开启时取消位移动画，仅保留淡入。\n\n这样 Coding Agent 才能真正稳定复现。\n\n这套完整整理下来，已经覆盖了 约 45 个维度、300+ 个前端交互/状态术语，并且不局限于传统网站，而是加入了 AI Chat、Agent、Workflow、Canvas、Vibe Coding IDE、代码 Diff、实时预览、编辑器、数据后台、文件系统 等现在更常用的产品形态。\n\n如果按照你最开始那张参考图去排，建议最终做成大约 40～60 页，每页一个小主题，每页控制在 5～8 个术语，会比把很多词硬塞到一页里更易读。\n\n增加\n\n可以，再往下扩。前面 46 个维度偏「通用前端 + AI 产品 + Vibe Coding」，这一轮建议继续补 复杂业务组件、系统级交互、Browser/PWA、地图、时间、树结构、终端、通知、国际化、安全状态，这样才更像真正的「前端交互百科」。\n\n### 第五十九章 Security / 隐私反馈交互\n\n不是后端安全实现，而是前端如何把安全状态表达清楚。\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__Vww3Aq}}\n\n### 第六十一章 Multi-state 复杂状态机\n\n这个维度我建议一定加，因为它最能体现 Vibe Coding 和普通做页面的区别。\n\n很多 AI 写出来的 Demo 首页很好看，一到复杂状态就开始出问题。\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__sUgelR}}\n\n可以直接给 AI：\n\n请将当前流程按照显式状态机实现：idle、loading、success、error 四种状态互斥。不要分别使用多个 Boolean 控制。error 状态保留用户已填写内容，并支持 retry 后重新进入 loading。请求期间禁止重复提交。\n\n这个描述非常实用。\n\n### 第六十二章 Boundary / 边界条件\n\n甚至可以单独做一章叫：\n\n「AI 最容易忘记的边界交互」\n\n{{SHEET|RvrTsAkgZhfQGCt9EKScSoHLnvc__44gPHy}}\n\n这一章对于 Vibe Coding 甚至比很多动画更有价值。",
                "charCount": 2033,
                "children": []
              },
              {
                "id": "Q0qbdDKNXoxfKoxXrILctlXknac",
                "title": "第九部分：Accessibility/Performance",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 309,
                "type": "article",
                "content": "# 第九部分：Accessibility / Performance\n\n### 第四十四章 Accessibility 无障碍\n\n{{SHEET|ODIzsk9TKhXLHpt38CgcpACanvb__YYbymD}}\n\n### 第六十章 Internationalization 国际化交互\n\n这也是 AI Vibe Coding 很容易漏掉的一个专业维度。\n\n{{SHEET|ODIzsk9TKhXLHpt38CgcpACanvb__3R3bb2}}\n\n### 第九十七章 Accessibility Advanced / 高级无障碍\n\n{{SHEET|ODIzsk9TKhXLHpt38CgcpACanvb__qya4MD}}\n\n### 第九十八章 Motion Accessibility / 动效无障碍\n\n{{SHEET|ODIzsk9TKhXLHpt38CgcpACanvb__SDd0QQ}}",
                "charCount": 404,
                "children": []
              },
              {
                "id": "YckadLgxZohojJxHNJ9cMlGrnvb",
                "title": "第十部分：Prompt与交互验收",
                "level": 2,
                "parent": "VlQKdaXzvokZchxYuwOcJ7vAnGc",
                "order": 310,
                "type": "article",
                "content": "# 第十部分：Prompt 与交互验收\n\n### 第六十三章 AI Prompt 里的「交互验收标准」\n\n再加这一维度后，手册就从“词典”变成真正的工作工具了。\n\n例如不要只告诉 AI：\n\n做一个 Drawer。\n\n还要追加：\n\nDrawer 验收标准：\n\n打开后背景不可滚动\n\nEsc 可以关闭\n\n点击遮罩可以关闭\n\nDrawer 内点击不会关闭\n\n打开后焦点进入 Drawer\n\nTab 不应跳到背景元素\n\n关闭后焦点恢复触发按钮\n\n手机端宽度为屏幕 90%\n\n动画约 300ms\n\nprefers-reduced-motion 下取消位移动画\n\n因此我建议最终不要停在 45 章\n\nA. Motion 动效\n\n页面进入、Scroll、Hover、Cursor、Button、Motion System……\n\nB. Component 组件\n\nForm、Navigation、Modal、Card、List、Table、Pagination……\n\nC. Productivity 工具产品\n\nTree、Drag、Resize、Editor、Keyboard、Command、Split View……\n\nD. Data 数据产品\n\nDashboard、Chart、Filter、Search、Realtime、Logs……\n\nE. AI Native\n\nAI Chat、Prompt、Agent State、Agent Timeline、Workflow、Canvas、AI Coding……\n\nF. System 系统能力\n\nPermission、Notification、Settings、Import/Export、PWA、Offline……\n\nG. Advanced UX\n\nAccessibility、Responsive、Mobile Gesture、Internationalization、Security……\n\nH. Engineering UX\n\nState Machine、Boundary Case、Performance、Error、交互验收标准。\n\n### 第一百章 Interaction QA / 前端交互验收\n\n最后甚至可以增加一个真正「Vibe Coding 验收清单」。\n\n{{SHEET|BphosWQcahGGsXttcyec8aJDnhg__McLC2S}}",
                "charCount": 1002,
                "children": []
              }
            ]
          }
        ]
      }
    },
    {
      "id": "projects",
      "name": "Vibe coding 项目实战",
      "subtitle": "从 0 到 1 教程、AI 编程工具与 19 个完整产品项目实战",
      "tree": {
        "id": "N8FbdadlpoNDnWxPwnycdwkbnKh",
        "title": "Vibe coding项目实战",
        "level": 0,
        "parent": null,
        "order": 0,
        "type": "group",
        "content": "",
        "charCount": 0,
        "children": [
          {
            "id": "BJZ5dSTjQoJjTAxF6MucxbDGnzb",
            "title": "第一章：VibeCoding从0到1教程",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 1,
            "type": "article",
            "content": "# 什么是VibeCoding\n\n> VibeCoding是一种AI编程节奏，**用自然语言表达目标，让模型先给出可运行结果，再根据运行反馈快速迭代。**\n\n{{CALLOUT|💾}}\n\nVibeCoding把注意力从逐行输入转向逐轮验收，对话像生产线，语言是输入，代码输出是产物，运行结果是回流信号。**VibeCoding让第一版更快出现，也让上下文依赖更强。**\n\n{{/CALLOUT}}\n\nVibeCoding从0到1如果把聊天记录当底座，AI编程会被迫重投喂维持一致性，修复会被迫重生成碰运气，代码黑盒会更早出现。\n\n# VibeCoding从0到1怎么做:一条最小可交付路线\n\n**VibeCoding从0到1最稳的路线，是把0到1拆成四段节奏，每一段都有清晰产物。**\n\n> 第一段节奏是让VibeCoding在边界内跑起来。\n\n**边界内的意思是模块职责先定、依赖方向先定、入口层职责先定。AI编程在边界内生成，VibeCoding的代码输出更一致，后续修改更可预测。**\n\n> 第二段节奏是把一次性代码输出变成可复用资产。\n\n**重复出现的能力优先抽成模块，扩展点优先明确，复用方式优先结构化。VibeCoding在可复用资产上迭代，重生成更难变成复制分裂。**\n\n> 第三段节奏是进入交付场景，版本、升级、定制开始并行。\n\n**主干持续升级，扩展承载差异，升级不污染定制。VibeCoding的交付速度才不会换来版本分裂。**\n\n> 第四段节奏是治理默认化。\n\n边界规则、契约规则、变更规则成为默认前提，测试与回归覆盖关键链路，发布与回滚可用。VibeCoding的AI编程速度才会变成长期速度。\n\n### 注意点一:语义口径漂移会让VibeCoding写出两套系统\n\nVibeCoding从0到1最常见的失败是语义口径漂移。\n\n语义口径漂移会让AI编程在不同轮次写出两套口径：同一字段含义不一致，同一状态解释不一致，同一权限口径在不同入口位置不一致。VibeCoding的代码输出看起来都能跑，合在一起会越来越难维护。\n\n当同一字段在不同接口里含义不一致，当同一状态在不同流程里解释不同，VibeCoding的语义口径已经漂移。\n\n低代码语义锚点能把口径先固定下来。对象、字段关系、流程节点、权限口径成为稳定参照，AI编程不必靠堆上下文猜语义，VibeCoding的口径更难漂移。\n\n### 注意点二:边界写薄会让VibeCoding越改越乱\n\nVibeCoding从0到1第二个高频失败是边界写薄。\n\n边界写薄通常从就近修改开始：入口层塞业务判断、权限校验散落、公共逻辑复制、异常处理口径不一。隐式依赖多了以后，小改动会触发连锁反应。VibeCoding越快，连锁反应越早出现。\n\n当一个小改动频繁触发连锁报错，团队开始回避核心路径，边界写薄已经发生。\n\n边界要先确定，生成才有约束。模块职责、依赖方向、接口契约先稳定，AI编程才不容易把边界写薄。VibeCoding在边界内生成，修改更像在固定位置做增量。\n\n### 注意点三:重生成惯性会把0到1变成Token黑洞\n\nVibeCoding从0到1第三个高频失败是重生成惯性。\n\n重生成惯性来自反馈不证据化。反馈如果只是“又不行”“还是报错”“再改改”，AI编程无法定位最小修改点，就会扩大改动范围。改动范围一扩大，差异就扩散，回归范围更难圈定，VibeCoding更容易继续重生成。\n\n当修一个小问题需要反复重生成多轮，并且每轮差异越来越大，VibeCoding已经进入重生成循环。\n\n证据化反馈能把VibeCoding从重生成循环拉回最小修改点。错误栈、请求响应、最小复现、期望结果、复验方式齐全时，AI编程更容易收敛改动范围，VibeCoding更少重生成。\n\n### 注意点四:审查疲劳会让VibeCoding的质量保障失效\n\nVibeCoding从0到1第四个高频失败是审查疲劳。\n\nVibeCoding让代码输出密集，变更更频繁，如果没有统一规则，审查会变成体力活。变更一大、解释一长、影响面不清，审查就会默认放行。默认放行会把差异带入主干，让后续每次VibeCoding迭代都更难。\n\n当代码合并请求越来越大，评审越来越像走流程，审查疲劳已经出现。\n\n审查需要抓手。抓手来自边界规则、契约规则、变更规则。审查重点从逐行阅读转为核对边界与契约，并要求影响面与回归范围说明。VibeCoding在规则盯输出的前提下推进，质量更难被速度击穿。\n\n### 把0到1做稳:五个可照抄的工作法\n\nVibeCoding从0到1做稳的关键不在写更长提示词，而在让每轮迭代更短、更准、更可控。\n\n{{CALLOUT|👍}}\n\n**第一条工作法是任务卡先出现。**\n任务卡包含目标、输入输出样例、完成标准、失败边界。任务卡越清晰，AI编程越少猜测，VibeCoding越少重投喂。\n\n{{/CALLOUT}}\n\n{{CALLOUT|👍}}\n\n**第二条工作法是契约先出现。**\nSchema、OpenAPI、数据约束、错误口径、权限校验位置先固定，VibeCoding的代码输出更一致，AI编程更少猜测，重生成更少。\n\n{{/CALLOUT}}\n\n**第三条工作法是小步增量成为默认。**\n\n每轮只改一个验收点，改完立刻复验。VibeCoding的差异更可控，回归范围更容易圈定。\n\n第四条工作法是证据化反馈成为输入。\n\n错误栈、请求响应、最小复现齐全，要求最小修改范围并给出复验方式。VibeCoding更容易命中最小修改点，AI编程更少重生成。\n\n第五条工作法是变更可追溯成为资产。\n\n依据是什么、改了什么、影响面是什么、回归范围是什么需要能被回看。可追溯一旦形成默认，上下文恢复更快，重投喂更短。\n\nVibeCoding从0到1真正省心的做法，是把语义与尺度做成默认前提。\n\n当低代码语义锚点稳定，结构边界与契约一致稳定，治理默认稳定，VibeCoding就不必靠堆聊天记录续命。AI编程的速度会更容易变成长期速度。\n\n### FAQ\n\n1)VibeCoding从0到1怎么做？先让VibeCoding在边界内跑起来，再沉淀可复用资产，最后进入治理默认。\n\n2)VibeCoding从0到1最该先定什么？先定对象口径与契约，再定边界与变更规则。\n\n3)VibeCoding从0到1最常见的坑是什么？语义口径漂移、边界写薄、重生成惯性、审查疲劳。\n\n4)AI编程在0到1为什么容易写出两套口径？口径未固定时只能靠上下文补常识。\n\n5)低代码语义锚点对VibeCoding有什么用？低代码语义锚点固定对象口径，减少猜测与重投喂。\n\n6)VibeCoding为什么会越改越乱？边界写薄与隐式依赖叠加，小改动触发连锁反应。\n\n7)边界写薄的信号是什么？入口层变厚、公共逻辑复制、权限校验散落。\n\n8)如何避免VibeCoding重生成循环？证据化反馈+最小修改点+小步增量。\n\n9)Token黑洞怎么出现？重投喂变长、重生成变频、差异扩散变大。\n\n10)任务卡怎么写才适合VibeCoding？目标、样例、完成标准、失败边界必须清晰。\n\n11)契约先定具体指什么？Schema、OpenAPI、错误口径、权限校验位置先固定。\n\n12)为什么契约能减少重生成？契约稳定减少猜测，修复更集中。\n\n13)为什么证据化反馈能节流？证据化反馈能命中最小修改点，减少整段重写。\n\n14)可追溯变更记录什么？依据、改动、影响面、回归范围。\n\n15)可追溯为什么能减少重投喂？不必复述背景，只需指向变更记录。\n\n16)审查疲劳怎么避免？规则盯输出，审查核对边界与契约。\n\n17)审查抓手是什么？边界规则、契约规则、变更规则。\n\n18)VibeCoding从0到1要不要过度设计？不需要过度设计，但需要边界与契约先稳定。\n\n19)低代码会限制AI编程灵活性吗？低代码统一口径减少猜测，VibeCoding迭代更稳。\n\n20)为什么升级不污染定制重要？避免复制分裂，升级才能常态化。\n\n21)敏捷交付与0到1有什么关系？差异组织清晰，升级路径更稳定。\n\n22)0到1阶段什么时候需要喂更多上下文？口径未定、边界未稳、契约未固定时。\n\n23)如何让提示词变短？低代码语义锚点先稳定，提示词只描述增量差异。\n\n24)个人开发者适合VibeCoding从0到1吗？适合，但同样需要低代码语义锚点与可追溯变更。\n\n25)团队采用VibeCoding从0到1最怕什么？默认放行与复制分裂会快速制造黑盒。\n\n26)一句话总结0到1注意点？先立语义锚点与工程尺度，再让AI编程提速。",
            "charCount": 3559,
            "children": []
          },
          {
            "id": "DDIDdfZcjoC0anxZIejcKOYenne",
            "title": "第二章：学会 AI 编程工具",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 2,
            "type": "article",
            "content": "# 第二章：学会 AI 编程工具\n\n{{CALLOUT|💾}}\n\n🎯本章学习目标\n本地开发环境搭建IDE 与 AI IDE高效开发技巧\n前面我们在 z.ai 上体验了 AI 编程，但网页版有很多限制—— **不能随时保存** 、 **不好管理文件** 、也 **没法做复杂项目** 。这一章就是帮你把开发环境搬到自己的电脑上，让你能 **真正独立做东西** 。\n我们会先搞清楚 **IDE 和 AI IDE 到底有什么区别** ，为什么后者能让你 **效率翻倍** ；然后 **手把手教你** 用 Trae 在本地做一个贪吃蛇游戏，走完从安装到运行的 **完整流程** ；最后还会分享一些和 AI 对话的 **实用技巧** ，让你少走弯路。\n\n{{/CALLOUT}}\n\n学完这一章，你将会 **掌握和程序员相似的开发流程** 。\n\n💡 进阶提示\n\n如果你有一定的编程基础，想要提前使用更强大的工具，可以结合参考 [现代 CLI Coding 工具](https://datawhalechina.github.io/easy-vibe/zh-cn/stage-2/backend/modern-cli/) 使用命令行方式进行开发。\n\n## 写代码需要什么环境和工具\n\n### 1.1 思维转变：遇到问题，先问 AI\n\n在开始介绍各种环境和工具之前，首先提示你需要 **转变你的思维习惯** 。\n\n> 在传统的编程学习中，如果你要安装 Python、配置 Conda、或者解决 npm 安装失败的问题，你通常会打开搜索引擎，找到一篇教程，然后按照步骤一步步操作。如果中间报错了，你可能需要再搜报错信息，反复尝试。\n\n错！❌\n\n在 AI 时代，特别是在使用 AI IDE 时，请记住一个核心原则： **任何操作，都可以先问一遍 AI，甚至让它直接帮你做。**\n\n- **不知道怎么安装环境？** 直接在侧边栏问 AI：“我想写 Python，帮我检查一下有没有安装 Python，如果没有请帮我安装。”\n- **网络卡住了？** 如果安装依赖包时一直转圈或报错，直接把错误丢给 AI：“下载失败了，是不是网络问题？能不能帮我换个国内的镜像源？”\n- **命令记不住？** 不需要死记硬背 Git 命令或 Conda 命令，直接告诉 AI：“帮我创建一个新的虚拟环境，名字叫 demo。”\n\n### 1.2 为什么需要环境和工具\n\n从\"试着写几行代码\"到\"做可长期维护的项目\"，对环境和工具的要求完全不同。\n\n理论上用系统自带的记事本也能写代码，但问题很快会出现：\n\n{{CALLOUT|💾}}\n\n- **代码全是黑色文字** ，关键字、字符串、注释混在一起，很难一眼看出结构\n- **没有智能提示** ，每个单词都要完整手敲，拼错一个字母就要反复检查\n- **文件多了就乱套** ，十几个文件来回切换，经常找不到要改的那一行在哪\n- **出错只能猜** ，程序崩了不知道哪里出问题，只能一行行打印日志试错\n\n{{/CALLOUT}}\n\n因此，你需要一款 IDE（集成开发环境）。它会把代码用不同颜色显示、输入时自动提示、文件按项目整理、还能一步步追踪错误，让开发更高效、更少出错。\n\n## 什么是 IDE，为什么需要 IDE\n\n预习提示\n\n如果你还不熟悉 IDE 是什么、各个界面元素有什么作用，建议先阅读 [IDE 简介](https://datawhalechina.github.io/easy-vibe/zh-cn/appendix/2-development-tools/ide-basics.html) 进行预习，了解 IDE 的基本概念和常见功能。\n\n在早期编程时代，我们只需要简单文本编辑器和语言处理器即可。但随着项目复杂度增加，开发者迫切需要一种能高效管理文件、支持语法高亮和调试的工具，于是集成开发环境（IDE）应运而生。\n\n你可以把 IDE 理解成专门用来“编辑、管理、运行和调试”代码的程序。早期的 IDE 外观非常“原始”，几乎完全通过键盘操作。\n\n终端界面（Terminal） 图片来源：\n\n知名且功能成熟的“内置 IDE”如 `Vim` ，常用于服务器远程操作。\n\n为了更高效，我们需要支持鼠标操作的现代 IDE，通常包含：\n\n> - **源代码编辑器** ：语法高亮、自动补全。\n> - **构建与运行工具** ：内置编译器/解释器。\n> - **调试器** ：断点调试、变量查看。\n\n现代 IDE 往往还内置 Git 等工具。最流行的是微软的 [**Visual Studio Code (VS Code)**](https://code.visualstudio.com/) ，它轻量且可扩展。虽然也有 JetBrains 全家桶等专业 IDE，但 VS Code 对初学者最友好。\n\n**VS Code 的核心理念是“一切皆插件”。它通过插件机制支持各种语言，安装 Python 插件就是 Python IDE，安装 C++ 插件就是 C++ IDE。不装插件时，它只是个高级文本编辑器。**\n\n甚至可以用来编辑 Markdown 文档。\n\n总之，IDE 是一套帮助开发者高效写代码和运行程序的工具集。\n\n更具体的详细内容解释，请查看 [附录中的 虚拟 IDE 可视化 IDE 原理部分](https://datawhalechina.github.io/easy-vibe/zh-cn/appendix/2-development-tools/ide-basics.html) 。\n\n## AI IDE 和普通 IDE 有什么不同\n\n普通 IDE（比如原版 VS Code）本质上是一套“工具箱”：\n\n 可以打开项目、写代码、运行和调试，也能装插件，但前提是你需要自己知道要做什么、怎么做：\n\n{{CALLOUT|💾}}\n\n- 报错时，自己读提示、自己查哪一行有问题；\n- 想加新页面或新接口，自己找对应文件、自己写代码；\n- 想配置环境或打包，自己查文档、按步骤操作。\n\n{{/CALLOUT}}\n\n但在 AI IDE 里，你可以直接使用大语言模型帮助你进行编码和修改文件：\n\n- 直接说“做一个登录页”，它先生成基础代码结构；\n- 把报错信息和相关代码丢给它，让它先分析原因并给出修改建议；\n- 在你确认后，让它自动新建文件、批量改代码，处理跨文件的体力活。\n\n例如，你可以选中一段代码，让它“重构一下”或“加注释”；也可以在侧栏里问“这个项目是怎么设计的？”，通过 `@文件名` 或 `@整个项目` 指定参考范围，用一句话自动完成新建文件、写代码和运行的繁琐操作。\n\n在最新版 VS Code 中，已经内置了一个大语言模型助手。你可以直接针对整个代码仓库、某个文件，甚至某个函数与模型对话。你也可以像之前在 Web 端使用自动写代码工具一样，将需求以提示词的形式发给内置的编码 Agent，让它自动帮你实现所需功能、创建文件、修改代码、配置环境等。\n\n你可以下载安装 VS Code，在点击右上角的侧边栏入口，打开 AI 功能区域，体验这些能力。\n\n不过，VS Code 并不是 AI 能力最强的 IDE。对于需要大量 AI 辅助编码的场景，我们往往希望使用“更聪明、效率更高”的工具——好的 AI IDE 能显著节省写代码和改 Bug 的时间。下面我们会介绍几款目前比较流行的 AI IDE，你可以根据个人喜好选择任意一款 AI IDE 使用。\n\n由于 VS Code 是开源的（任何人都可以下载源码并自行编译），目前市面上绝大多数 AI IDE 都是在 VS Code 基础上二次开发而来。所以你不必担心要“学习很多种 IDE”—— **只要你熟悉了 VS Code 的基本用法** ，迁移到这些 AI IDE 并不需要重新学习。\n\n一般而言，对于不同 AI IDE 之间的差异，主要集中在四个方面：价格；可使用的模型种类（部分高级模型在某些地区可能受限）；Agent 的能力（在协助写代码时的智能程度和执行能力）；以及运行速度与性能。你可以根据实际测试效果进行选用，适合自己的才是最好的。\n\n> 典型的 AI IDE 一般具备以下核心能力：\n>\n> - 智能代码生成与补全：在传统 IDE 中，我们通常是输入几个字符来补全变量名或函数名；在现代 AI IDE 中，你可以写几行伪代码或者简单说明需求，让 IDE 自动补全完整的逻辑，甚至根据指令直接生成一大段甚至整块代码。\n> - 代码理解与问答：IDE 能够理解并回答关于某段代码、某个文件，甚至整个工程目录结构的问题。\n> - 代码重构与优化：IDE 可以根据你的意图，重写或优化指定代码片段的实现逻辑。\n> - 自动生成测试：IDE 可以自动生成针对不同函数和模块的测试代码，方便你进行有针对性的测试。\n> - Agent 式任务执行：智能 Agent 可以自动生成、打包、安装、运行和修改代码，在很多任务上可以部分替代初级软件工程师的工作。\n\nAntigravity\n\n### Antigravity\n\nAntigravity 是 Google 在 2025 年 11 月与 Gemini 3 一同发布的全新 AI IDE，采用\"Agent-First\"（智能体优先）开发模式。与传统 AI 辅助编码不同，Antigravity 让 AI 代理成为\"主动执行者\"，可直接操作编辑器、终端、浏览器等工具，承担更多\"执行\"\"策划\"\"验证\"的工作。开发者只需提出高层意图，代理便会自动拆分任务、制定计划、执行代码、运行测试、生成成果。它支持多模型切换，包括 Gemini 3 Pro、Claude Sonnet 4.5 等，目前以公开预览形式提供，支持 Windows、macOS、Linux 全平台。\n\nTrae\n\n### Trae\n\nTrae 是字节跳动推出的一款 AI 编程助手，支持 100 多种编程语言，并能集成到主流 IDE 中。它的功能包括：用自然语言生成代码、自动调试、把设计稿转换为 React/Vue 组件等。在 2025 年 8 月的更新之后，Trae 新增了智能依赖导入、重命名建议、任务清单管理等功能；SOLO 模式也开始支持后端代码生成和技术架构文档编辑。\n\nCursor\n\n### Cursor\n\nCursor 是 Anysphere 开发的一款 AI 代码编辑器，基于 VS Code 定制，重点优化了大规模代码仓库和多文件协同的场景。它支持 GPT-4o、Claude 3.7 等模型；2025 年推出的 Claude Max 模式可以处理数百万行代码级别的项目。专业版取消了请求次数限制，非常适合复杂的企业级项目。\n\n目前，Cursor 可以说是“带前端界面的 AI IDE”中综合体验最好的一款之一，用户数量庞大，功能迭代频率也很高。它最大的缺点是价格较高——专业版大约需要每月 20 美元。\n\nQoder\n\n### Qoder\n\nQoder 是阿里巴巴推出的一款强调“透明协作”和“增强上下文工程能力”的 AI IDE。它通过 Action Flow 支持把任务拆解成多个步骤，并实时跟踪 AI 的执行过程；还支持多模型动态路由和任务状态机管理，非常适合在中大型项目中做架构治理和对遗留系统进行“反向工程”分析。\n\nCodeBuddy\n\n### CodeBuddy\n\nCodeBuddy 是腾讯云推出的一款 AI 编程工具，强调对中文指令的支持以及企业级合规能力。它提供代码补全、批量代码审查和多模型切换等功能；其中的 Craft 智能体可以实现多文件代码生成和 API 集成。企业版支持私有化部署，并通过了三级等保认证，适合金融、医疗等对数据安全要求较高的行业。\n\nVS Code + Cline\n\n### VS Code + Cline\n\nCline 是 VS Code（Visual Studio Code）的一款 AI 编程 Agent 插件，可以通过配置不同的 API 端点来灵活切换所使用的大模型。Cline 支持多模态输入、MCP 工具扩展以及成本监控，所有操作都需要用户确认后才会执行。它非常适合用于快速验证想法，或与现有开发流程集成。基础功能是免费的，企业版则支持在私有环境中部署模型。\n\nKiro\n\n### Kiro\n\nKiro 是 AWS（亚马逊云科技）推出的 AI 编程 IDE，深度集成 Amazon Bedrock 和 AWS 云服务生态。它支持 Claude、Nova 等多种大模型，特别适合需要与 AWS 云服务紧密集成的开发场景。Kiro 提供了智能代码生成、自动化测试、以及与 AWS 资源（如 Lambda、S3、DynamoDB）的无缝对接能力，对于云原生应用开发具有独特优势。\n\n> **备注** ：如果你想使用 Anthropic Claude 相关的模型，需要使用 Cursor、Kiro 或 Antigravity 作为 IDE 才行。这些 IDE 与 Anthropic 有官方合作或深度集成，能够提供更稳定、更完整的 Claude 模型体验。\n\n## 实战：用 AI IDE 在本地生成贪吃蛇游戏\n\n前面讲的主要是\"概念\"和\"差异\"。这一小节，我们通过一次完整的实战，把抽象概念落到具体操作上： **新建一个空文件夹 → 用 AI IDE 打开 → 在侧边栏聊天，让它用 React 帮你从零生成一个贪吃蛇游戏。** 这里以上面介绍的 Trae 为例，首先需要安装和简单理解什么是 Trae。\n\n💡 小提示：从网页到本地的无缝衔接\n\n如果你之前已经在 z.ai 或其他网页端 AI 编程平台上开发过项目，可以直接将代码下载到本地，然后用 AI IDE 打开继续开发。这样既能保留之前的成果，又能享受本地 IDE 更强大的 AI 辅助能力。\n\n操作步骤很简单：\n\n1. 在 z.ai 等平台点击下载按钮，将项目保存到本地\n2. 解压后用 Trae/Cursor 等 AI IDE 打开该文件夹\n3. 在侧边栏继续与 AI 对话，迭代优化你的项目\n\n### 4.1 准备工作：安装并了解 Trae\n\n#### 4.1.1 什么是 Trae\n\n{{CALLOUT|💾}}\n\nTrae 的全称可以理解为 “The Real AI Engineer”，是一款由字节跳动开发的自适应 AI 集成开发环境（IDE）。它是在流行的 VS Code 基础之上构建的，这意味着，如果你之前已经习惯了 VS Code，那么在使用 Trae 时，无论是界面布局还是基础操作都会感到非常熟悉、舒适。\nTrae 的核心目标是成为开发者的“智能编程伙伴”。通过深度集成 AI 能力，它可以自动处理大量重复性工作，为你提供更直观、更高效的开发体验。它并不仅仅是一个“代码补全工具”，而是希望贯穿整个开发工作流，从创建项目、编写代码、调试、测试到部署都提供帮助。\n\n{{/CALLOUT}}\n\n#### 4.1.2 安装 Trae\n\nTrae 分为国际版和中国版。国际版需要能够访问海外网络，但可以使用 GPT-5 等最新的海外模型；中国版则主要支持国内最新的大模型，例如 GLM、Qwen、Kimi 等。\n\n国际版下载地址： [https://www.trae.ai/](https://www.trae.ai/) 中国版下载地址： [https://www.trae.cn/](https://www.trae.cn/)\n\n##### Trae 定价与使用方式\n\n💡 版本选择提示（零基础推荐 CN 版）\n\n- **零基础入门强烈推荐下载中国版（CN 版，trae.cn）** ，目前使用体验更好，且基础功能免费，无需海外网络\n- 如果你需要使用 GPT-5 等海外模型，且网络条件允许，可以选择国际版\n- 如果已有第三方模型的 API Key，接入第三方模型可以灵活控制成本\n\n> 💡 **目前推荐使用 OpenRouter 免费模型进行测试**\n>\n> 截至教程编写时间（2026-02-12），目前仍可免费试用 StepFun 的模型。具体可以参考下面 4.2 章节部分的模型接入方式，接入 `stepfun/step-3.5-flash:free` 。\n\n关于 Trae 的费用和使用方式，有以下几个选项可供选择：\n\n- **国内版 CN 版（强烈推荐）** ：基础使用免费，目前整体使用效果优于国际版，非常适合零基础入门。由于用户较多可能偶尔需要排队等待。\n- **国际版** ：订阅价格大约为每月 3 美元左右，可以访问 GPT-5 等海外模型，但需要能够访问海外网络。\n- **第三方模型接入** ：如果你已经有国内大模型的 Token API（如 DeepSeek、通义千问、Kimi 等），可以通过 Trae 的第三方模型配置功能将这些 API 接入使用。各大云服务厂商（如阿里云、腾讯云、百度云等）通常提供 Coding Plan 订阅计划，购买后可以以更优惠的价格使用其大模型 API。这样你可以自由选择自己喜欢的模型，同时控制使用成本。\n\n建议初学者从国内 CN 版免费版开始体验（下载地址： [https://www.trae.cn/](https://www.trae.cn/) ），目前 CN 版的使用效果更好且完全免费。如果遇到排队问题或需要更稳定的服务，可以考虑接入第三方模型并购买对应云厂商的 Coding Plan 计划。\n\n#### 4.1.3 Trae 界面简介\n\n从界面形态上看，Trae 与我们日常使用的 VS Code 高度相似：同样是左侧资源管理器、中间编辑区、右侧扩展面板的经典三栏布局。\n\n右侧的侧边栏就是 Copilot 交互窗口，也可以理解为 Agent 窗口。如果你暂时看不到它，可以点击 Trae 右上角的侧边栏图标将其打开。\n\n打开侧边栏之后，你会看到一个 `Builder` 选项，这就是 Agent 模式。简单理解，它相当于 z.ai 的“本地版”，可以帮你操作本机环境，安装运行环境、打开网页等。\n\n点击 “Builder” 后，你会看到 “Chat” 模式和 “Builder with MCP” 模式：\n\n- **Chat 模式** ：主要用于和当前文件夹里的代码对话，或者当作普通聊天模型来使用。（你可以通过左上角的 “File” 菜单打开一个文件夹，在这个文件夹中进行编辑操作。在这种情况下，Builder 创建或修改的文件都只会发生在这个文件夹内部。）\n- **Builder with MCP 模式** ：为 Agent 提供了更多可用工具（例如把语言模型和其他软件联通起来、查询天气等）。你可以简单理解为：MCP 能让语言模型更方便地调用各种外部工具。\n\n在下面的区域，你还会看到模型选择选项，点击即可修改当前使用的大模型。在中国版中，你可以选择使用 Kimi k2 或 GLM 等国内模型；如果你使用的是国际版 Trae，还可以选择 ChatGPT 或 Claude 等海外模型。不过，由于国内大模型发展非常快，Kimi、Qwen、GLM 等在很多任务上的实际体验已经接近 Claude 3.5 或 3.7，对日常开发来说已经完全够用，这里不强制要求使用国际版或者国内版进行操作。\n\n**需要注意的是，这里不推荐使用 Auto 模式（自动选择模型），如果是国际版，我们推荐使用 Gemini 或者 GPT 模型， 如果是国内版，我们推荐你尝试 Kimi k2 或 Minimax、GLM 等国内模型，** 不同模型有不同的使用场景，没有教条式的一定谁比谁好在哪，你可以在不同任务遇到困难无法解决时换一个模型，通过多次测试得到属于自己的最佳实验结果。\n\n以上就是对 Trae 的一个简单介绍。接下来，我们可以回顾一下之前在 z.ai 中做过的操作，并尝试在 Trae 中做同样的事情。\n\n### 4.2 第一步：新建空文件夹并用 AI IDE 打开\n\n在正式动手之前，我们首先需要准备一个干净的项目工作目录。 以本小节示例为例，可以在本地新建一个名为 snake-game-react 的空文件夹。\n\n随后，打开已安装好的 AI IDE，在启动界面选择打开文件夹或Open Folder，将该空文件夹作为项目根目录导入；也可以直接将文件夹拖入 IDE 窗口完成打开。此时，左侧资源管理器中不会出现任何代码文件，表示我们正从一个完全空白的项目状态开始。\n\n📚 可选：接入云服务厂商的 API 或 Coding Plan\n\n本节将介绍如何接入云服务厂商的 API 或 Coding Plan，以获得更稳定、更频繁的模型调用。结尾部分会给出 Trae 中接入的截图。\n\n**什么是 Coding Plan**\n\nCoding Plan 是各大云服务厂商推出的订阅计划，购买后你可以在一定时期内 **无限制或高频次地使用** 该厂商的大模型 API。相比于按 Token 计费的方式，Coding Plan 更像是\"包月套餐\"——你付一笔固定的费用，就能放心大胆地一直用，不用担心每次调用都要计费。\n\n**为什么需要购买 Coding Plan**\n\n你可能会问：既然可以直接使用 API 调用大模型，为什么还要购买 Coding Plan 呢？主要有以下原因： **可以一直用** ：Coding Plan 最核心的优势就是你可以随时、频繁地调用大模型，不用担心用多了费用爆炸，也不需要频繁看计费表\n\n**推荐的国内云服务 Coding Plan**\n\n以下是国内主流云服务厂商提供的 Coding Plan 推荐选项：\n\n- 智谱 AI（BigModel Plan）： [https://bigmodel.cn/glm-coding](https://bigmodel.cn/glm-coding)\n- 火山引擎（字节云 AI Plan）： [https://www.volcengine.com/activity/codingplan](https://www.volcengine.com/activity/codingplan)\n\n> 💡 **也可以直接接入大模型 API** 除了 Coding Plan，你也可以直接通过 Add Model 接入各大模型的 API。你可以参考下文接入 OpenRouter StepFun 免费 API 的方式，将 API 接入 Trae 进行使用。经测试可满足基本的编程需求。 如果需要充值，建议先充值 10 元感受一下能用多久，比如 DeepSeek 等性价比较高的模型\n\n**如何接入 Coding Plan**\n\n接入 Coding Plan 的步骤非常简单，只需几分钟即可完成：\n\n1. 访问你选择的云服务厂商官网（如智谱 AI： [https://bigmodel.cn/glm-coding](https://bigmodel.cn/glm-coding) ，火山引擎： [https://www.volcengine.com/activity/codingplan）](https://www.volcengine.com/activity/codingplan%EF%BC%89)\n2. 注册账号并登录\n3. 找到 \"定价\" 或 \"Coding Plan\" 页面\n4. 选择适合你的套餐并完成支付\n5. 支付成功后，你会获得一个 API Key 或 Plan ID\n\n🎯 自定义模型推荐\n\n在 Trae 中接入自定义模型时，我们 **默认推荐使用 OpenRouter 方案** 。OpenRouter 提供了统一的 API 接口，可以方便地接入多种大语言模型。\n\n**截至 2026 年 2 月 12 日，你还可以使用 StepFun 的免费 API：**\n\n- **`stepfun/step-3.5-flash:free`** ：StepFun（阶跃星辰）提供的免费模型，同样支持在 Trae 中直接接入使用。\n\n**其它免费模型：**\n\n- **`openrouter/free`** ：这是一个默认使用免费 LLM API 的模型选项，可以直接在 Trae 的 Custom Model 接入中使用（直接写进模型 ID 即可），无需付费即可体验 AI 编程功能。\n\n这些免费选项非常适合初学者体验，在正式投入生产环境前，可以先通过这些免费方案熟悉 AI IDE 的工作流程。\n\n**可选：接入大模型调用 API（以 DeepSeek 为例）**\n\n1. 访问 DeepSeek 平台： [https://platform.deepseek.com/usage](https://platform.deepseek.com/usage)\n2. 注册账号并登录\n3. 在充值页面购买 10 元的 Token 包\n4. 充值成功后，在 API Keys 页面创建并复制 API Key\n5. 在 Trae 中点击 **\"Add Model\"** ，找到 DeepSeek，选择对应模型，输入 API Key 即可使用\n\n通过下列界面，你可以成功添加（注意看选择模型的选项后【一定要滑动到最底部】，下面有一个“自定义模型“，点击后才可以输入模型 ID，此时可以输入上述推荐的模型 ID 如 `stepfun/step-3.5-flash:free` 直接写入即可，同时点击下方的获取 Key 前往官网获得对应的 API Key 写入即可正常使用。）\n\n### 4.3 第二步：在侧边栏聊天，让 AI 用 React 设计贪吃蛇游戏\n\n接下来，打开 AI 聊天侧边栏：一般是按 `Ctrl+L` 或点击右侧聊天图标。然后在聊天里输入一个足够清晰的提示：\n\n> 请你用 React 架构实现贪吃蛇游戏，包含键盘控制、吃到食物变长加分、撞墙或撞到自己时显示“游戏结束”并支持重新开始。实现后帮我启动这个项目。如果遇到没安装的程序环境就自动安装没安装的环境。\n\n在这个过程中，你需要意识到 AI 不只是聊天模型，它能够帮助你操作本机环境：创建文件、安装依赖、执行启动命令等。你可以直接用自然语言描述想要达成的目标，由 AI 来决定具体执行哪些命令、如何组织代码。\n\n如果执行过程中遇到问题，AI 会在对话里展示报错和处理方案，你可以继续通过对话让它调整，而不必自己记住所有命令细节。\n\n⚠️ 需要注意\n\n例如下图所示， **有时候 AI Agent 会在执行的过程中暂停，这是因为它需要等待你输入一些信息进行交互** ，比如输入创建的名字，或者回车确认指令执行。或者点击指令进行执行。一般情况我们直接回车即可，如果你不确定这步需要做什么，你可以截图当前界面询问大模型应该如何操作。\n\n如图所示，这里我们需要点击 Run 进行确认：\n\n如图所示，这里我们只需要输入 y 即可确认：\n\n如图所示，这里我们正在创建模板，但不知道如何操作，我们可以截图该部分对大模型进行询问：\n\nAI Agent 在执行过程中暂停的还有一部分原因是因为此时启动了一个“服务”，我们的贪吃蛇本身属于一种“服务”，如果你看到如下命令的网址，则表示 Agent 帮我们执行了一个本地的电脑服务，我们可以访问对应的网址访问我们的贪吃蛇，由于服务需要持续启动，这里会陷入暂停。我们只需要点击 `Skip` 按钮即可。\n\n在这个过程中，如果你遇到一些术语和看不懂的内容，不用担心，你可以查阅附录中的“计算机术语解释”部分，或者直接向 AI 咨询，或者及时提问！\n\n如果你在过程中遇到不符预期的现象，例如贪吃蛇撞墙后不会结束游戏，贪吃蛇点击开始后不会移动，这时你只需要把现象描述给侧边栏 Agent 即可。如果遇到报错问题，记得截图或者复制错误到侧边栏 Agent，如果多次仍然不能解决问题，请你尝试更换模型操作。\n\n稍作片刻，我们即可得到类似 z.ai 一样的结果：\n\n我们可以点击右下角的打勾进行确定代码的变更，也可以点击 `Cancel` 按钮取消变更。或者点击 2 files need review 的地方展开查看变动后的代码。\n\n这里还值得注意的是，由于修改代码并不一定正确，我们还需要知道所有的 IDE 的 Agent 都支持代码回退，例如，假设我这里不小心做了个错误的修改操作，或者这次操作的结果让你感到不满意，在修改结束后我们可以返回输入框的部分，点击 Revert 按钮将操作回退到修改前的状态，你可以修改输入的文字进行再一次操作：\n\n### 4.4 第三步（可选）：向 AI 追问代码实现细节\n\n当贪吃蛇游戏已经可以正常运行时，如果你对前端或 React 还不熟，可以继续在同一个聊天窗口里，请 AI 用尽量口语化的方式帮你导览代码。你不需要切换工具，也不必刻意去翻文档，只要围绕当前项目持续发问即可。\n\n一个比较实用的做法是，让 AI 先整体讲一遍“游戏是怎么动起来的”，再拆到具体细节。比如你可以直接提问：\n\n> “请从上到下讲一遍，这个贪吃蛇游戏每一步是怎么动起来的？尽量少用专业术语。”\n\n然后再顺着它的回答继续追问关键点，例如：\n\n> “蛇在屏幕上的每一节身体，是用什么数据结构来记的？能打个比方吗？”\n>  “你是怎么控制‘隔一段时间动一下’的？这在代码里是哪一段？”\n>  “蛇吃到食物时，你做了哪几步操作？在哪一段逻辑里判断吃到了？”\n>  “撞墙和撞到自己，分别是在哪些代码里判断出来的？”\n\n如果你看到某个文件（比如 `SnakeGame.tsx` ）但完全不知道它在干什么，也可以直接请 AI 分块说明：\n\n> “请把 `SnakeGame.tsx` 按功能分几块讲一下：每一块大概负责什么，用通俗一点的说法。”\n\n在这一轮对话中，你可以把不懂的词一律当成追问入口，比如：\n\n> “你刚才说的‘状态’具体指什么？能用一个生活中的例子解释吗？”\n>  “你说的‘定时器’在这里主要是干嘛的？如果把它去掉，会发生什么？”\n\n通过这种方式，你的目标不是一下子记住所有概念，而是先搞清三件事：这款游戏里有哪些核心数据（蛇、食物、分数、游戏状态等），这些数据在什么时机会发生变化（移动、吃到食物、游戏结束等），以及每一种变化对应的是哪一小段代码。只要这三点理顺了，你就基本可以看懂这份代码的主干逻辑。\n\n### 4.5 第四步：让 AI 把画面变好看一点\n\n这里先提醒一件对小白很重要的事情：不要只对 AI 说一句“我要把这个画面变好看”。这种说法对人类设计师都太模糊，更别说对模型了——“好看”是什么风格、哪些地方需要调整、是排版问题还是配色问题，AI 都无法从你这一句里读出来。为了让 AI 真正做出接近你心里预期的效果，你需要学会把“我想要好看”这种模糊目标拆成一串具体、可执行的小要求。\n\n比如，很多人一开始会这样说：\n\n> “我要把这个画面变好看一点。”\n\n例如，你可以先给出一组整体需求：\n\n> “请帮我把游戏界面整体美化一下：\n>\n> - 游戏区域居中显示，不要贴在左上角；\n> - 换成较浅的背景色，让蛇和食物更醒目；\n> - 把分数放大，放在明显的位置；\n> - 以蓝色为主色调，美化一下整体配色和按钮。”\n\n如果你希望在“游戏结束”时有更清晰的反馈，可以进一步补充：\n\n> “当游戏结束时，请在画面中央显示‘游戏结束’，下面有一个‘重新开始’按钮，可以重置游戏。”\n\nAI 会根据你的描述，直接修改 React 组件和样式。保存后刷新浏览器，你就能看到新的界面。如果效果和你想象的还有差距，可以继续做小步调整，例如：\n\n> “分数再大一点，颜色更醒目一些。”\n>  “游戏区域再紧凑一点，四周预留一点留白。”\n>  “重新开始按钮改成蓝色圆角风格，放在提示下方居中。”\n\n在这个阶段，如果某次修改导致报错，也不需要自己硬查。直接把错误信息复制到聊天窗口，或者配合一段简要描述，比如“这是我刚才美化界面后出现的错误”，让 AI 在当前项目上下文里帮你定位和修复。这样你就可以在“不断对话、不断刷新”的循环中，把一个能跑的 Demo 逐步打磨成界面清晰、交互顺畅的小型成品。\n\n### 4.6 （可选）参考 z.ai 架构修改贪吃蛇结果\n\n对于 vibe coding 小白来说，最难的事情反而是不知道什么才算是“最佳实践“，不知道怎么样的架构才是最适合的；因为不知道计算机基础，所以没办法很好的引导 AI，解决这个难题的方法是”直接参考“；还记得我们之前说过的 z.ai 中可以查看代码吗？其实对应 README（项目中用于介绍功能和技术架构的部分）中已经给出了一个最佳架构参考：\n\n我们想要让本地的结果尽量符合 z.ai 的结果，我们可以复制这个 README 的全部内容，粘贴到 Trae 的侧边栏中，让他根据 README 的架构，修改本地的代码。\n\n最后我们能得到与 z.ai 高度相似的页面设计风格：\n\n## 界面上每个按钮是干什么的\n\n在上述操作中，我们已经快速跑通了最小程序生成闭环，但我们仍然对 IDE 不能说得上熟悉。为了彻底熟悉这个之后与我们长期相处的工具。我们会在这一节中对 IDE 的每个细节环节进行深入解释，首先从界面开始，不同 AI IDE 的界面略有差异，但大部分都延续了 [VS Code 的布局](https://code.visualstudio.com/docs/getstarted/getting-started) 。\n\n其中每个部分的具体作用为：\n\n- **Title Bar（标题栏）** ：显示文件名和窗口控制按钮。\n- **Activity Bar（活动栏）** ：切换文件、搜索等功能视图。\n- **Side Bar（侧边栏）** ：展示文件列表等具体内容。\n- **Editor Groups（编辑区）** ：编写代码的核心区域。\n- **Breadcrumbs（路径导航）** ：显示文件路径，支持跳转。\n- **Minimap（代码缩略图）** ：快速预览和定位代码。\n- **Panel（底部面板）** ：包含终端和输出窗口。\n- **Status Bar（状态栏）** ：显示当前环境状态。\n\n更具体的详细内容解释，请查看 [附录中的 虚拟 IDE 可视化 IDE 原理部分](https://datawhalechina.github.io/easy-vibe/zh-cn/appendix/2-development-tools/ide-basics.html) 。\n\n## 怎么跟 AI 说话才有效\n\n随着 AI 能力越来越强，我们已经可以把很多“让程序员写代码”的工作交给 AI 来完成。\n\n 但是，在实际使用中你会发现：同样是用同一个 AI，有的人几句话就能要到能跑起来的小项目，有的人聊了半天，结果却完全不是自己想要的，其差别往往不在于“谁更聪明”，而在于——你跟 AI 说话的方式，是不是足够具体、足够有步骤。\n\n 本节我们从几个常见场景出发，介绍一些适合完全小白的提问方式，帮助你更稳定地让 AI 给出可用的结果。\n\n### 6.1 说清楚你的需求：从“模糊想法”到“具体说明”\n\n很多人第一次用 AI 时，习惯只说一句非常笼统的话，比如：\n\n> “帮我做个网页。”\n>  “帮我写个小程序。”\n\n在这种情况下，AI 只能自己“脑补”你想要什么，于是它会随便给你一个看上去挺完整的东西，但往往和你真正想做的差很多。\n\n 要让 AI 更听得懂你的意思，需要把“脑子里的想法”拆开，用几句话一步步说清楚。\n\n可以从这几个方面来补充：\n\n1. **告诉它，你拿这个东西来干嘛**\n 比如，不要只说“个人网站”，而是说：\n\n   - “我想做一个只包含一页内容的个人简介网页，用来发给招聘的人看。”\n2. **告诉它，大概需要哪几块内容**\n 不用说专业词，只要描述你希望页面上出现什么，比如：\n\n   - “页面要有三个部分：最上面是名字和一句自我介绍，中间列出几条工作经历，最下面放邮箱和微信号。”\n3. **告诉它，你的水平和限制**\n 让 AI 按照小白能接受的方式来做，比如：\n\n   - “我完全不会写代码，请只用最简单的写法，让我可以直接复制到一个文件里，在浏览器里打开。”\n4. **告诉它，你希望怎么拿到结果**\n 例如：\n\n   - “请给我一份可以直接保存为 `index.html` 并在浏览器里打开的完整代码。”\n\n综合起来，可以让你对 AI 这样说：\n\n> “我完全不会写代码，想做一个只包含一页内容的个人简介网页，用来发给招聘的人看。\n>  页面需要三个部分：上面一行是名字和一句自我介绍，中间是几条工作经历，下面是邮箱和微信号。\n\n当你把这些信息说清楚之后，AI 就能更接近你真正的需求，而不是随便给你一个“看起来很厉害但用不上的东西”。\n\n### 6.2 用对节奏：先“能跑起来”，再一点点变复杂\n\n对完全小白来说，最常见的坑是：一上来就想做一个“非常完整”“功能很多”的东西。\n\n 比如：\n\n> “帮我做一个像淘宝那样的网站。”\n>  “帮我做一个可以注册、登录、下单的系统。”\n\n结果往往是：AI 给你一大团代码，你复制之后不是打不开，就是到处报错；你也看不懂哪里出了问题，最后只能放弃。\n\n更适合的做法，是 **主动控制节奏** ，让 AI 跟着你一步一步来，而不是一次性把所有东西都砸给你。可以按下面这个顺序提要求：\n\n1. **第一步：先要一个“最小的例子”**\n 只检查一件事：能不能在浏览器里看到东西。\n 例如：\n\n> 1. “请先给我一个最简单的示例，只要在浏览器里能看到一行‘这是我的主页’就行。\n>  再一步步告诉我：文件名该叫什么，应该怎么保存，怎么打开。”\n\n1. **第二步：在这个基础上，慢慢把内容加完整**\n 当你确认“确实能看到那一行字”之后，再说：\n\n> 1. “在刚才的基础上，帮我增加一个‘工作经历’区域，把完整代码重新发给我。不要只发改动的部分。”\n\n1. **第三步：结构差不多之后，再考虑好不好看**\n 例如：\n\n> 1. “现在页面已经能正常显示内容了。接下来请帮我稍微美化一下：整体居中，标题大一点，用一个比较舒服的字体。请给出更新后的完整代码。”\n\n每加一步，你都先运行一次，确认真的有变化，再让 AI 往下加。这样就算哪一步出问题，你也可以很快回到“上一版还正常”的状态，而不用完全推倒重来。\n\n### 6.3 善用截图和复制：不会说就“把画面扔给 AI”\n\n很多完全小白遇到的难点，不在于“不会改代码”，而是在于 **不知道怎么把问题说出来** 。\n 比如：\n\n- 浏览器里突然弹出一大堆英文报错，你完全看不懂。\n- 网页的排版和你想的不一样，但你也不知道该用什么词来形容。\n\n在这些情况下，不需要硬挤专业术语，最简单的方式就是—— **把你看到的东西原样丢给 AI** 。\n\n可以这样做：\n\n1. **复制报错文字**\n 当你看到一串红色错误消息时，可以直接复制出来，然后说：\n\n> 1. “这是我运行后出现的完整错误信息。我看不懂这些英文，请先用普通人能听懂的话解释一下，这大概是什么意思。\n>  然后告诉我，我现在最简单应该怎么改。”\n\n1. **给 AI 看截图** 如果你觉得\"这个页面看着就是不对\"，但又不会描述，可以：\n\n   - 截一张当前页面的图；\n\n     - 把你正在用的那份代码，一整段复制给 AI；\n     - 然后说明：\n\n     > - \"这是现在页面的样子，这是我现在的完整代码。 我原本希望它是三列排版，现在变成一列了。请你帮我看一下原因，并给我一份改好后的完整代码。\"\n     >  💡 关于截图功能的补充说明\n     >  需要注意的是， **并非所有 AI 模型都支持\"看图片\"** 。这涉及到两个不同的概念：\n   - **纯文本大模型（LLM）** ：只能处理文字输入，无法识别图片内容。如果你给它发截图，它要么拒绝处理，要么无法正确理解图片中的信息。\n   - **多模态模型** ：能够同时处理文字、图片等多种类型的输入，可以\"看懂\"你发的截图，并根据图片内容给出建议。\n   **常见模型的能力参考** （以 Trae 中可选的模型为例）：\n    | 模型 | 是否支持图片输入 |\n    | --- | --- |\n    | Doubao-Seed 系列 | ✅ 支持 |\n    | GLM-4.7 / 4.6 | ❌ 不支持 |\n    | MiniMax-M2.7 / M2.5 | ❌ 不支持 |\n    | DeepSeek-V3.1 | ❌ 不支持 |\n    | Kimi-K2.5 | ✅ 支持 |\n    | Kimi-K2-0905 | ❌ 不支持 |\n    | Qwen-3-Coder | ❌ 不支持 |\n    | Gemini 系列 | ✅ 支持 |\n    | GPT 系列 | ✅ 支持 |\n   **使用建议** ：如果你想通过截图让 AI 帮你排查界面问题，请先确认你使用的模型支持图像输入。如果不支持，你可以改用文字描述问题，或者将错误信息复制粘贴给 AI。\n2. **遇到喜欢的网页，想做个类似的**\n 不需要说“这个布局叫什么”，直接：\n\n   - 截图或复制那页的主要标题、段落；\n\n     - 再说：\n\n     > - “我想做一个结构和这个差不多的页面，不需要一模一样。\n     >  请帮我用简单一点的代码，搭一个类似的框架出来，然后我再自己把文字换成我的。”\n\n简单来说：你负责“把看到的东西搬给 AI”，再用最朴素的话说“我希望它变成什么样”；剩下的“翻译成代码、解释名词、找问题”，交给 AI 来做。\n\n### 6.4 当 AI 生成的代码不工作时：一套通用应对方法\n\n在实际练习中，你一定会遇到这种情况：\n\n AI 很认真地给了你一段代码，你也老老实实地复制进去了，但结果要么是浏览器一片空白，要么完全不是它说的那个效果。\n\n 这并不代表你“学不会”，也不代表 AI 完全错了，而是你们之间还缺少几轮“来回确认”。\n\n当代码“不工作”时，可以按下面这套固定流程来跟 AI 说：\n\n1. **先把“你做了什么 + 现在什么样”说清楚**\n 避免只说“打不开”“不行”。可以这样描述：\n\n> 1. 打开之后，页面是完全空白的，没有显示你说的那句欢迎文字。 我打开了 xxxx 页面，其中没有刚才我说的部分啊，这不能用\n\n1. **把你现在的完整代码发给 AI**\n 很多时候问题出在：复制少了一行、或者上一次和这一次的内容混在一起了。\n 你可以说：\n\n> 1. “下面是我现在这个文件里的全部代码。\n>  请你对比一下有没有哪里少了、写错了，或者顺序不对。\n>  请直接给我一份修正后的完整代码，不要只发一小段。”\n\n1. **如果有错误提示，一并给出**\n 比如浏览器右上角弹出的错误，或者底部的一些红字。你可以：\n\n   - 把错误文字复制出来；\n\n     - 或者截一张图；\n     - 然后说：\n\n     > - “这是我看到的错误提示。我完全看不懂，请先用简单的方式说明这大概是什么问题，再告诉我现在最需要改哪几行。”\n2. **要求对方用“小白模式”一步一步讲**\n 你可以直接把自己的情况说清楚，让它别省略中间步骤：\n\n> 1. “我完全不会写代码，请你一步一步告诉我：\n>  第 1 步要改哪一行，\n>  第 2 步要怎么保存，\n>  第 3 步要怎么重新打开或者刷新页面。\n>  每一步都请用完整的句子写出来。”\n\n1. **最后，请它帮你做“应该看到什么”的对照**\n 例如：\n\n> 1. 请先说一下，按照你改好的代码，正常情况下我打开网页应该看到什么内容。\n\n只要你按照这套流程来和 AI 交互，大部分“代码不工作”的情况，都可以在几轮来回中解决掉。\n\n 同时，你也会逐渐熟悉常见的问题类型，下次再遇到类似情况就能直接解决。\n\n## 小结与下一步\n\n这一章里，你完成了一次从“能在网页里玩一个 AI 生成的贪吃蛇”，到“能在本地用 AI IDE 自己搭出一个小游戏”的升级。你大致搞清了三件事：写代码为什么离不开一个像 VS Code 这样的 IDE；在这个基础上，再加上 AI（Trae、Cursor 等）之后，IDE 不再只是工具箱，而是多了一个能听懂自然语言、帮你新建文件、装环境、改代码的“实习工程师”；以及 IDE 界面上每一块区域（左侧文件、底部终端、中间编辑区、右侧 AI 面板）分别管什么，用起来就不再一头雾水。\n\n更重要的是，你已经实际跑通了一次完整流程：在本地新建空文件夹 → 用 AI IDE 打开 → 在侧边栏对话里描述需求 → 让 AI 生成项目并启动开发服务器 → 出现问题时，把“现象 + 全部代码 + 报错截图”一起丢给 AI，请它用“小白模式”一步步修。这个过程中，你也练习了如何写更有效的提示词：说清目标、内容结构和自己的水平，控制好节奏，从“先能跑起来”到“再变好看、变好玩”。\n\n下一章，我们会把重点从“会用工具”转向“做一个真正有人愿意用的原型”：从用户视角出发，设计规则、交互和反馈，然后再让 AI 帮你把这些想法落成产品雏形。\n\n## 📚 作业：用本地 AI IDE 做一个更复杂的游戏\n\n你已经用本地 AI IDE 做过一个贪吃蛇。现在请你再挑战一个更复杂一点的小游戏，完整走一遍“描述需求 → 生成项目 → 本地运行 → 调试迭代”的流程。\n\n1. **选择一个比贪吃蛇更复杂的游戏**\n\n   - 可以是“俄罗斯方块”“打地鼠”“扫雷”“2048”“飞机大战”之类\n\n     - 或者你自己想象的一个简单原创游戏\n2. **必须用本地 AI IDE 来完成整个过程**\n\n   - 新建一个空文件夹，用 AI IDE 打开\n\n     - 在侧边栏聊天里描述清楚你的游戏需求\n     - 让 AI 负责创建文件、搭建项目结构和实现主要逻辑\n     - 在本地启动开发服务器，确保游戏可以正常运行\n3. **有基本的“可玩性”和反馈**\n\n   - 至少包含开始、进行中、结束三种状态\n\n     - 玩家有明确的操作方式（键盘或鼠标）\n     - 屏幕上有清晰的得分或进度反馈\n4. **至少进行 2 轮以上的迭代**\n\n   - 第一轮让 AI 做出“能玩”的版本\n\n     - 第二轮以后，逐步提出具体改进（样式、难度、交互优化等）\n\n## 附录\n\n附录导航\n\n这里是“随查随用”的补充资料：遇到术语看不懂、界面找不到入口时再回来。\n\n**附录一：常见计算机术语速查表**\n 看到不懂的计算机名词时，来这里快速查含义，推荐通读一遍。\n\n[**附录二：Visual Studio Code 菜单栏解析**](https://datawhalechina.github.io/easy-vibe/zh-cn/appendix/2-development-tools/ide-basics.html)\n 不知道 AI IDE 的界面有什么用的时候，拿以下内容和 AI 对话进行查阅，或者直接查看。\n\n支持：按 Ctrl/⌘+F 搜索关键词；遇到新词可复制报错让 AI 用“小白模式”解释。\n\n## 附录一：常见计算机术语速查表\n\n🗺️ 术语地图：你将在这里遇到...\n\n🖥️ **工具界面**\n IDE / 终端 / 面板\n\n🌐 **网络服务**\n URL / 端口 / 本地\n\n⚙️ **前后端**\n API / JSON / 接口\n\n📝 **代码基础**\n 变量 / 函数 / 组件\n\n🐞 **调试查错**\n Bug / 断点 / 日志\n\n📂 **项目管理**\n Git / 仓库 / 提交\n\n🤖 **AI 工具**\n Agent / 模型 / Key\n\n🛠️ **浏览器**\n DevTools / 控制台\n\n这一部分不需要刻意背诵，更重要的是先在脑子里建立一个印象。\n\n## 一、和“工具界面”有关的词\n\n### IDE、编辑器、终端\n\n**IDE（集成开发环境）**\n 可以把 IDE 想象成“程序员的工作台”：\n\n- 一边是写字的桌面（编辑器），\n- 一边有电源插座和按钮（运行、调试），\n- 抽屉里有各种小工具（搜索、版本管理）。\n VS Code、Trae、Cursor 都属于 IDE 或基于 IDE 改的工具。\n\n**代码编辑器（Editor）**\n 更像是“高级记事本”，只负责：\n\n- 让你打字写代码；\n- 用颜色区分不同内容（语法高亮）；\n- 给你自动补全。\n IDE 里那块写代码的区域，就是代码编辑器。\n\n**终端 / 命令行（Terminal / 命令行窗口）**\n 一个黑底白字的窗口，你在里面 **输入命令** 让电脑干活：\n\n- 比如： `npm run dev` 表示“帮我启动开发服务器”；\n- `python main.py` 表示“运行这个 Python 文件”。\n 可以把它想象成：“你给电脑发一条条短信命令，它用文字回复执行结果”。\n\n### IDE 中几个常见区域\n\n**活动栏（Activity Bar）**\n 最左边一排竖着的小图标，像“功能选项卡”：\n\n- 点文件图标 → 左边显示文件列表；\n- 点放大镜图标 → 左边变成搜索；\n- 点 Git 图标 → 左边显示版本管理。\n\n**侧边栏（Side Bar）**\n 活动栏右边那一大块区域，专门显示当前模式下的内容：\n\n- 文件模式：展示项目里的文件和文件夹；\n- 搜索模式：展示搜索结果列表；\n- 源代码管理模式：展示有哪些文件被改动。\n\n**编辑区（Editor）**\n 中间最大的区域，就是你打开文件后实际看到和修改内容的地方；\n 上方的标签页（Tab）是“当前打开了哪些文件”。\n\n**底部面板（Panel）**\n 一般在最下方，常见几种：\n\n- Terminal（终端）：输入命令跑项目；\n- Problems（问题）：列出出错的文件和行号；\n- Output（输出）：一些工具打印出来的运行信息；\n- Debug Console（调试控制台）：调试时的输出。\n\n**状态栏（Status Bar）**\n 最下面那条细细的栏：\n\n- 显示当前文件是什么语言（JS、HTML、Python 等）；\n- 显示缩进是“2 个空格”还是“4 个空格”；\n- 显示有没有错误、当前 Git 分支是什么。\n 可以把它当作“当前编辑环境的一张小体检单”。\n\n## 二、和“网页 / 网络 / 服务”有关的词\n\n### URL、http、端口、本地服务\n\n**URL（网址）**\n 就是浏览器地址栏那一串东西，比如：\n\n- `https://www.trae.cn/`\n- `http://localhost:3000/`\n 它就像“互联网世界里某个房间的完整地址”。\n\n**HTTP / HTTPS**\n 在 URL 开头看到的 `http://` 或 `https://` ：\n\n- HTTP：普通传输方式；\n- HTTPS：多了一层加密，更安全。\n 你可以先记成：“写网页地址时，通常以 `http` 或 `https` 开头”。\n\n**端口（Port）**\n 可以把一台电脑想象成一栋大楼，端口就是 **每个房间的门牌号** ：\n\n- `:3000` 表示 3000 号房间；\n- 同一台电脑上，可以同时开多个服务，各占一个端口。\n`http://localhost:3000` 就是“访问我自己电脑上 3000 号房间里跑着的那个服务”。\n\n**本地（Local / localhost）**\n 指的就是你自己的电脑。\n\n- `localhost` 可以理解为“这台机器自己”。\n 当你访问 `http://localhost:3000` ，其实是在跟自己电脑上运行的程序打交道，而不是上网访问别人家的服务器。\n\n**服务（Service / Server）**\n “服务”就是一个 **一直在后台运行、随时听你指令** 的程序：\n\n- 网页服务：浏览器访问一个地址时，它返回网页内容；\n- 游戏服务：负责管理对局、存档、排行榜等。\n 在终端里执行 `npm run dev` 启动项目，本质上就是“在本地开了一个网页服务”。\n\n## 三、和“前端 / 后端 / 数据”有关的词\n\n### 前端、后端\n\n**前端（Frontend）**\n 用户 **看得见、点得到** 的部分：\n\n- 网页上的按钮、文字、图片、动画；\n- React / Vue 写出来的页面。\n 负责展示界面和响应用户操作（点击、输入、拖拽等）。\n\n**后端（Backend）**\n 用户 **看不见** 、在服务器上跑的那部分：\n\n- 存和读数据（用户信息、订单、分数等）；\n- 执行业务规则（登录验证、权限判断）。\n 你可以把前端比作“店面和店员”，后端比作“仓库和账本系统”。\n\n### 接口、请求、响应、JSON\n\n**接口 / API**\n 前端和后端事先约定好的一套“问问题 + 回答案”的规则。\n\n- 前端说：“我用这个地址、这个格式来问你”；\n- 后端说：“我用这个格式把结果回给你”。\n\n**请求（Request）**\n 前端发给后端的一次“提问”：\n\n- 请求去哪（URL）；\n- 用什么方式（GET、POST 等）；\n- 带了什么参数（比如用户 ID）。\n\n**响应（Response）**\n 后端给前端的“答复”：\n\n- 状态码（200 成功，404 找不到，500 服务器出错）；\n- 实际数据（多半是 JSON）。\n\n**JSON**\n 一种用 **很像 JavaScript 代码的写法** 来表示数据的格式，比如：\n\n```JSON\n{\n  \"name\": \"Alice\",\n  \"score\": 120\n}\n```\n\n可以理解成“机器版的键值对记事本”，前后端经常用它来交换数据。\n\n## 四、和“写代码本身”有关的词\n\n### 变量、标识符、状态\n\n**变量（Variable）**\n “给一块数据贴上的标签”。\n\n- 例如把分数这件事记作 `score` ；\n- 以后用 `score` 这个名字，就能读写这块数据：\n\n```JavaScript\nlet score = 0\nscore = score + 10\n```\n\n**标识符（Identifier）**\n “你自己起的各种名字”的统称：\n\n- 变量名： `score`\n- 函数名： `moveSnake`\n- 组件名： `SnakeGame`\n 就像给文件夹起名“照片”“工作”“账单”，方便在代码里区分不同“东西”。\n\n**状态（State）**\n 程序当前的“关键情况记录”：\n\n- 游戏是不是已经结束；\n- 蛇现在在第几格；\n- 当前分数是多少。\n 在 React 里，一般会这么理解： **状态一改，界面就要跟着更新** 。\n\n### 函数、组件、模块\n\n**函数（Function）**\n 把一件“可以反复做的事”打包起来，起个名字：\n\n```JavaScript\nfunction sayHello(name) {\n  console.log('Hello, ' + name)\n}\n```\n\n以后只要写 `sayHello('Bob')` ，就等于把里面那几行再次执行一遍。\n\n**组件（Component）**\n 前端里的“可以重复用的一块小界面 + 小逻辑”：\n\n- 一个按钮可以是组件；\n- 一个顶部导航可以是组件；\n- 整个游戏区域也可以是一个组件。\n 组件之间可以拼装，就像搭乐高。\n\n**模块（Module）**\n “一组相关代码组成的文件”：\n\n- `snakeLogic.ts` 专门放和“蛇怎么动”相关的代码；\n- `score.ts` 专门放算分数的代码。\n 模块之间可以互相“导入 / 导出”，像不同抽屉里的工具。\n\n### 语法、编程语言、框架\n\n**语法（Syntax）**\n 某门编程语言的“语法规则”和“标点习惯”：\n\n- 字符串要加引号；\n- 每条语句末尾要不要写分号；\n- 代码块要用 `{}` 包起来。\n 写错语法，编译器 / 解释器会直接报“语法错误”。\n\n**编程语言（Programming Language）**\n 和计算机沟通的一整套规则和词汇，比如：\n\n- JavaScript、Python、Java、C++、Go……\n 不同语言适合做的事情、写法和工具生态不同。\n\n**框架（Framework）**\n 别人帮你“先搭好骨架”的一大套代码和套路：\n\n- 前端：React、Vue（帮你处理界面更新、状态管理等）；\n- 后端：Django、Spring Boot 等。\n 你等于是在“现成的骨架上填内容”，比从头造轮子轻松很多。\n\n## 五、和“调试 / 查错”有关的词\n\n### Bug、报错、日志 / console.log\n\n**Bug**\n 程序表现和你想的不一样，就是 bug：\n\n- 本来应该出现按钮，结果没有；\n- 本来应该加 10 分，结果多加了一堆；\n- 页面一打开就白屏。\n\n**报错信息（Error Message）**\n 程序崩了之后，屏幕上 / 终端里那段“看起来很吓人”的英文。\n 虽然难看，但通常会告诉你：\n\n- 大致是哪里错了；\n- 哪个文件、第几行附近需要检查。\n 你可以直接复制它，丢给 AI 让它翻译和分析。\n\n**日志（Log）**\n 程序在运行过程中自己“说的话”。\n 最常见的就是前端里的：\n\n```JavaScript\nconsole.log('当前分数', score)\n```\n\n你可以把它理解成： **在关键步骤主动报个数，方便你确认程序是不是按你想的在走** 。\n\n> **console.log 是什么？**\n>\n> - `console` 可以理解为“调试用的小黑板”；\n> - `.log` 是“在小黑板上写一行字”；\n> - 浏览器按 F12 打开开发者工具里的 Console 面板，就能看到这些输出。\n\n### 调试、断点、单步执行、快照\n\n**调试（Debug / 调试程序）**\n 当程序出问题时，不是上来就乱改，而是：\n\n- 让程序在某一行停一下（断点）；\n- 看一看当前每个变量的值；\n- 一步一步往下走，观察“从哪里开始不对劲”。\n\n**断点（Breakpoint）**\n 可以把断点想成“在这行插了一个暂停按钮”：\n\n- 程序平时是一路往下跑；\n- 跑到你插断点的那一行，会暂时停住，等你检查。\n\n**单步执行（Step）**\n 从断点停下来之后，你可以选择：\n\n- 一行一行往下执行（step over）；\n- 进入某个函数内部详细看（step into）。\n 就像看一段舞蹈分解动作一样，而不是直接看快放视频。\n\n**快照（Snapshot）——简化理解**\n 这里的“快照”可以理解为：\n\n> **在某个时间点，把“当前状态”拍一张照片，方便以后对比。**\n>  在实际工具里，“快照”可能指：\n\n- 一次提交时刻项目的完整状态；\n- 调试时某个时间点内存 / 变量的整体情况。\n 你先记住这个比喻就够用： **快照 ≈ 某一刻状态的留影** 。\n\n## 六、和“项目管理”有关的词\n\n### 项目、工作区、文件夹\n\n**项目（Project）**\n 为实现一个应用而放在同一个文件夹里的：\n\n- 源代码文件\n- 配置文件\n- 素材（图片、音频等）\n\n**工作区（Workspace）**\n VS Code / Trae 用来描述“当前这一次打开了一组什么东西”的概念：\n\n- 打开一个文件夹 → 一个简单工作区；\n- 有时也会把多个文件夹合并成一个多项目工作区。\n\n### Git、仓库、提交（Commit）\n\n**Git（版本控制工具）**\n 可以理解成项目的“时光机”：\n\n- 每次改完一批内容，可以“拍一张版本合照”；\n- 以后需要时，可以回到某个历史状态。\n\n**仓库（Repository / Repo）**\n 开启 Git 之后，那个带“版本记录”的项目文件夹，就叫“仓库”。\n\n**提交（Commit）**\n 每次你觉得“这波改动算一个阶段性成果”，就可以：\n\n- 写一条说明（比如： `Add score panel` ）；\n- 把当前全部修改打包成一个版本；\n- Git 会把这一刻的状态存下来。\n 这一次动作就叫“做了一次 commit”。\n\n## 七、和“AI 开发工具”有关的词\n\n### AI IDE、Agent、SOLO 模式\n\n**AI IDE**\n 在普通 IDE 的基础上，多了一层“能听懂人话、能自己动手”的 AI：\n\n- 你说“做个贪吃蛇”，它能帮你搭项目、写代码；\n- 你把报错截图给它，它能先解释再尝试修复；\n- 它能跨多个文件一起改，而不仅仅是一行一行补全。\n\n**Agent（智能体）**\n 可以把 Agent 想象成一个 **长期待命的 AI 小工程师** ：\n\n- 会读你的项目结构；\n- 会拆解任务（先装依赖、再生成代码、再跑项目）；\n- 跑出错之后，会根据错误信息自己调整方案。\n\n**SOLO 模式（以 Trae 为例）**\n 表示：\n\n> 你只需要把“终点”说清楚，\n>  它自己规划“路线”，\n>  在本地一步步执行，\n>  中途才在关键节点问你要不要继续。\n\n### 模型、密钥（API Key）\n\n**模型（Model，这里特指大语言模型）**\n 这个词可以简单理解为“背后那一大坨 AI 大脑”：\n\n- 比如 GPT、Claude、Kimi、GLM 等；\n- 不同模型在“理解中文”“写代码”“推理”上水平不一样；\n- AI IDE 里通常可以在下拉菜单里换不同模型使用。\n\n**密钥 / API Key**\n 你可以把 API Key 理解为 **一个很长的“高级密码 + 身份证号”** ，\n 它的作用只有一个：\n\n> 告诉别人的服务器：“我是哪个用户，请允许我使用你们的 AI 服务，并帮我记账。”\n\n几个要点：\n\n- 这串东西通常是一长串随机字母数字；\n- 不能发到公开的地方（仓库、截图、群聊），别人拿到就可以冒用你的账号；\n- 在工具里填 API Key，就等于“把钥匙插进锁里”，之后工具就能帮你调用对应的 AI 服务。\n\n## 八、和“浏览器 / 开发者工具”有关的词\n\n**Chrome（谷歌浏览器）**\n 现在前端开发最常用的浏览器之一：\n\n- 打开网页快；\n- 自带比较强的“开发者工具”，方便查问题。\n\n**刷新（Refresh / Reload）**\n 重新加载当前网页：\n\n- 修改前端代码后，如果没有自动刷新工具，手动按刷新才能看到效果。\n\n**开发者工具（DevTools）**\n 浏览器里专门给开发者用的一组工具面板：\n\n- 查看网页结构（Elements）；\n- 查看样式（Styles）；\n- 查错误和日志（Console）；\n- 查网络请求（Network）。\n 在 Chrome 里通常按 `F12` 或 `Ctrl+Shift+I` 打开。\n\n**Console（控制台）**\n 开发者工具里的一个标签页，专门展示：\n\n- 你写的 `console.log(...)` 输出；\n- 运行过程中发生的错误（红字）。\n 你可以当它是“程序的聊天框”：\n- 程序有话要说，就写在这里；\n- 你调试时最常看的就是这一块。\n\n如果后面你在学习过程中又遇到新的词，也可以按这个风格让 AI 协助你补充全部内容：\n\n- 先写一句“它是干嘛的”；\n- 再写一句“可以把它想象成什么”；\n- 最后给一个特别简单的小例子。\n 这样你的“个人术语表”会越长越实用，逐渐能够更好的与计算机进行沟通。",
            "charCount": 26372,
            "children": []
          },
          {
            "id": "AlwZdts9toZgcgxdMnbc44aKnhe",
            "title": "Vibecoding一个产品项目--全流程",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 3,
            "type": "article",
            "content": "### MVP 演进过程\n\n{{CALLOUT|▫️}}\n\n**阶段 1: API 版(最小 MVP)**\n核心问题: 获取微信公众号文章\nMVP 功能:\n- 输入: 微信文章 URL\n- 输出: 文章内容(JSON)\n- 就这一个功能\n为什么这是 MVP?\n- 解决了核心问题(获取文章)\n- 能跑通,能验证\n- 其他功能都可以后面加\n\n{{/CALLOUT}}\n\n---\n\n{{CALLOUT|▫️}}\n\n**阶段 2: RSS 版**\n核心问题: 订阅公众号更新\n新增功能:\n- 把 API 拓展成 RSS 订阅\n- 自动更新\n- 生成 RSS feed\n做完立即开源 → 验证需求\n\n{{/CALLOUT}}\n\n---\n\n{{CALLOUT|▫️}}\n\n**阶段 3: SaaS 版(非 MVP)**\n用户反馈: 开源版需要自己部署,太麻烦\nSaaS 功能(非 MVP):\n- 用户注册登录\n- 订阅管理\n- 付费系统\n- 统计看板\n为什么不是 MVP?\n- 这些是\"体验优化\",不是\"核心功能\"\n- 开源版已经能解决核心问题\n- SaaS 是为了降低使用门槛\n\n{{/CALLOUT}}\n\n---\n\n症状:\n\n- 想法越来越多\n- 功能越加越复杂\n- 迟迟做不完\n\n解决:\n\n- 列出所有想要的功能\n- 标出\"核心\"和\"非核心\"\n- 砍掉所有非核心\n- 留到下个版本再做\n\n---\n\n## 实战技巧\n\n### 技巧 1: 用\"没有 XX 能用吗\"测试\n\n{{COLUMNS}}\n\n{{COL|0.446457}}\n\n\"没有用户登录,能用吗?\"\n- ✅ 能 → 不是 MVP\n- ❌ 不能 → 是 MVP\n\n{{/COL}}\n\n{{COL|0.553543}}\n\nRSS 示例:\n- 没有文章获取功能 → ❌ 不能用 → MVP\n- 没有统计看板 → ✅ 能用 → 非 MVP\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n---\n\n### 技巧 2: 2 周时间盒\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n规则:\n- MVP 必须在 2 周内做完\n- 做不完就砍功能\n- 强制你聚焦核心\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n为什么 2 周?\n- 太短(1 周)→ 做不出东西\n- 太长(1 月+)→ 容易加功能\n- 2 周刚好,逼你做取舍\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n---\n\n### 技巧 3: 先做开源版(降低成本)\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n策略:\n1. MVP 做成开源版\n2. 功能极简,核心完整\n3. 上线看反馈\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n好处:\n- 降低试错成本\n- 快速验证需求\n- 开源引流\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n---\n\n### 新手推荐组合\n\n最简单(适合第一个项目):\n\n```Plain Text\n后端: Python + FastAPI前端: HTML + JavaScript(不用框架)数据库: SQLite(不需要安装)\n```\n\n进阶组合(第二、三个项目):\n\n```Plain Text\n后端: Python + FastAPI前端: Vue 3 + Element Plus数据库: PostgreSQL + Redis\n```\n\n---\n\n### 如何选择?\n\n问自己 3 个问题:\n\n1. 我有什么基础?\n\n   - 有 Python 基础 → 用 Python\n   - 有 JavaScript 基础 → 用 Node.js\n   - 什么都不会 → 推荐 Python(最好学)\n2. 项目需要什么功能?\n\n   - 爬虫/数据处理 → Python\n   - 实时通信 → Node.js\n   - 高并发 → Go(不推荐新手)\n3. 性能要求高吗?\n\n   - 用户 < 1 万 → Python 够用\n   - 用户 > 10 万 → 考虑 Go\n   - 但大多数个人项目到不了 10 万\n\n---\n\n## 核心原则\n\n> 选技术栈 = 选工具,够用就行\n\n1. 熟悉 > 先进\n\n   - 你熟悉的 > 别人说好的\n2. 生态 > 性能\n\n   - 库多 > 跑得快\n   - 能快速开发 > 极致性能\n3. 够用 > 完美\n\n   - 能解决问题 > 技术先进\n   - Python 够用就别换\n4. 可以换\n\n   - 技术栈不是终身的\n   - 做大了再优化\n\n记住: AI 会写代码,你只需要做选择。选你熟悉的,选生态好的,选够用的。\n\n# 技术决策\n\n---\n\n## 我的技术决策方式\n\n1. 和 AI 讨论\n2. 用验证过的方案\n3. 不折腾\n\n不是\"最优方案\",是\"最快能跑通的方案\"。\n\n---\n\n## 我的固定方案\n\n### 一套架构打天下\n\n后端: Python + FastAPI\n\n前端: Vue 3 + Element Plus\n\n数据库: PostgreSQL + Redis\n\n为什么固定这套?\n\n- 已经验证过,能跑通\n- 熟悉,开发快\n- 性能够用\n\n几乎所有项目都用这套:\n\n- wechat-rss: Python + Vue 3 + PostgreSQL\n- ainewsrss: Python + Vue 3 + PostgreSQL\n- VoiceType: Python + Vue 3 + PostgreSQL\n\n即使二开的项目是 Node.js + TypeScript,我也会改成 Python + Vue。\n\n---\n\n## 真实案例: wechat-rss 项目\n\n### 技术决策过程\n\n后端: 为什么选 Python + FastAPI?\n\n1. 个人喜好\n\n   - 我喜欢 Python\n   - 写起来舒服\n2. 之前的项目经验\n\n   - 用过,知道能跑通\n   - 不需要踩新坑\n3. 和 AI 讨论过\n\n   - 问 AI: \"做 RSS 服务用什么技术?\"\n   - AI 推荐 Python,正好我也熟悉\n\n没有考虑其他方案:\n\n- Node.js? 不熟悉,不考虑\n- Go? 学习成本高,不值得\n\n---\n\n前端: 为什么选 Vue 3?\n\n1. 偶然的选择\n\n   - 需要框架,AI 生成快\n   - Vue 3 比较新,就用了\n2. React 的问题\n\n   - 之前 React 出过安全漏洞\n   - 就换成 Vue 了\n3. 够用\n\n   - Vue 3 能做的,React 也能做\n   - 选哪个都行,就选了 Vue\n\n注: Vue 3 可能也有漏洞,但我不知道,用着没问题就行\n\n---\n\n数据库: 为什么选 PostgreSQL?\n\n1. 目前比较火\n\n   - 社区活跃\n   - 文档多\n2. 性能好\n\n   - 支持高并发\n   - 功能强大\n3. 之前用过 MySQL\n\n   - 后来改成 PostgreSQL\n   - 现在就一直用这个\n\nRedis:\n\n- 做缓存\n- 提升性能\n- 成熟方案\n\n---\n\n## 真实案例: ainewsrss 项目\n\n### 为什么直接复用技术栈?\n\n理由很简单:\n\n1. 开发效率更高\n\n   - wechat-rss 已经跑通了\n   - 直接复用代码\n   - 改一下核心逻辑就行\n2. 核心逻辑类似\n\n   - 都是抓取信息\n   - 都是生成 feed\n   - 只是信息源不同\n3. 不需要重新决策\n\n   - 技术栈已验证\n   - 不需要踩新坑\n   - 专注在业务逻辑\n\n结果:\n\n- 开发速度很快\n- 2 周做出来\n- 如果换技术栈可能要 1 个月\n\n---\n\n## 真实案例: VoiceType 项目\n\n### 同样的技术栈\n\n后端: Python + FastAPI\n\n前端: Vue 3\n\n数据库: PostgreSQL\n\n为什么还是这套?\n\n- 习惯了\n- 能快速开发\n- 不想折腾\n\n即使是完全不同的项目类型(语音输入),也用这套架构。\n\n---\n\n## 我的决策原则\n\n### 原则 1: 用验证过的方案\n\n不尝试新技术:\n\n- ❌ \"听说 Rust 很火,试试 Rust\"\n- ✅ \"Python 验证过,继续用 Python\"\n\n为什么?\n\n- 新技术有坑\n- 学习成本高\n- 浪费时间\n\n什么时候换?\n\n- 现有方案真的不行了\n- 比如性能瓶颈(但大多数项目到不了)\n\n---\n\n### 原则 2: 优先开发速度\n\n性能不是首要考虑:\n\n我的逻辑:\n\n```Plain Text\n用户量 < 1 万 → Python 够用用户量 1 万 - 10 万 → Python 还能扛用户量 > 10 万 → 考虑优化(但大多数项目到不了)\n```\n\n现实情况:\n\n- 我的项目用户量最多几千\n- Python 完全够用\n- 不需要 Go 的极致性能\n\n优先级:\n\n```Plain Text\n开发速度 > 性能能快速做出来 > 跑得快\n```\n\n---\n\n### 原则 3: 和 AI 讨论\n\n我的决策流程:\n\n1. 有想法 → 和 AI 讨论\n2. AI 建议 → 评估是否符合我的习惯\n3. 选方案 → 优先选我熟悉的\n\n示例对话:\n\n我: \"做 RSS 服务,用什么技术栈?\"\n\nAI: \"推荐 Python + FastAPI,或者 Node.js + Express\"\n\n我: \"我熟悉 Python,就用 Python\"\n\n没有复杂的对比和分析,直接选熟悉的。\n\n---\n\n### 原则 4: 不折腾\n\n什么叫不折腾?\n\n❌ 折腾的做法:\n\n- \"这个项目用 Python,下个项目试试 Go\"\n- \"Vue 用腻了,换 React 试试\"\n- \"听说 Svelte 很好,学一下\"\n\n✅ 不折腾的做法:\n\n- \"Python 能跑,就一直用\"\n- \"Vue 够用,不换\"\n- \"一套架构打天下\"\n\n为什么不折腾?\n\n- 学习新技术浪费时间\n- 每个技术都有坑\n- 做产品不是学技术\n\n---\n\n## 二开项目的技术决策\n\n### 原项目是其他技术栈怎么办?\n\n我的做法: 改成我熟悉的\n\n示例:\n\n- 原项目: Node.js + TypeScript\n- 我改成: Python + Vue 3\n\n为什么?\n\n1. 我不熟悉 Node.js\n\n   - 看代码很慢\n   - 改代码容易出错\n2. 改成 Python 更快\n\n   - 理解逻辑后重写\n   - 用熟悉的技术实现\n   - 开发速度更快\n3. 后期维护容易\n\n   - 我能看懂\n   - 出问题能修\n\n---\n\n### 什么时候保留原技术栈?\n\n只有一种情况:\n\n- 原项目代码质量很高\n- 我能看懂\n- 改动很小\n\n但大多数情况,我会改成 Python + Vue。\n\n---\n\n## 二开项目的技术决策\n\n### 新手怎么做技术决策?\n\n我的建议:\n\n1. 第一个项目: 跟着教程走\n\n   - 教程用什么,你就用什么\n   - 先跑通,建立信心\n2. 第二个项目: 复用第一个\n\n   - 技术栈不变\n   - 只改业务逻辑\n3. 第三个项目: 还是复用\n\n   - 继续用同一套\n   - 形成自己的\"固定方案\"\n4. 后续项目: 一套打天下\n\n   - 不换技术栈\n   - 专注做产品\n\n---\n\n### 什么时候换技术栈?\n\n只有这些情况:\n\n1. 性能真的不行了(高并发场景)\n\n   - 用户量超过 10 万\n   - 响应很慢,影响体验\n   - 优化后还是不行\n\n我的实际例子:\n\n> 如果有纯 API 项目,对性能和高并发有要求,我会考虑从 Python 升级到 Go。\n>\n> 为什么换 Go?\n>\n> - Go 的并发性能比 Python 强太多\n> - 适合高并发 API 服务\n> - 但只在真正需要的时候才换\n\n1. 做完全不同类型的项目\n\n跨平台客户端:\n\n> 如果需要做客户端(桌面应用),且要跨平台(Windows/Mac/Linux),我会考虑用 Tauri 实现。\n>\n> Tauri 的特点:\n>\n> - 基于 Rust(性能好)\n> - 前端用 Web 技术(Vue/React)\n> - 打包体积小\n> - 可以跨平台\n\n其他场景:\n\n- 移动端 App → Flutter/React Native\n- 游戏 → Unity/Godot\n- Web 项目 → 还是 Python + Vue\n\n1. 团队要求\n\n   - 公司规定技术栈\n   - 没办法,只能学\n\n但大多数个人 Web 项目,不需要换。\n\n---\n\n## 常见问题\n\n### Q: 一直用同一套技术,会不会落后?\n\nA: 不会,因为:\n\n- Python 不会过时\n- Vue 3 是新的\n- PostgreSQL 很成熟\n\n而且:\n\n- 做产品不是学技术\n- 用熟悉的才能快速开发\n- 新技术可以等成熟了再学\n\n---\n\n### Q: 不尝试新技术,怎么提升?\n\nA: 提升的重点不在技术\n\n更重要的提升:\n\n- 产品思维(发现需求)\n- 架构设计(项目结构)\n- 问题解决(调试能力)\n- 商业化(赚钱能力)\n\n技术栈只是工具,会用就行。\n\n---\n\n### Q: 原项目技术栈很好,为什么要改?\n\nA: 因为我不熟悉\n\n真实情况:\n\n- 用不熟悉的技术,开发慢 3 倍\n- 出问题不会修\n- 改成熟悉的,虽然花点时间,但后面快\n\n结论: 用熟悉的技术,总体效率更高。\n\n---\n\n## 核心原则\n\n> 技术决策 = 选熟悉的,能快速开发的\n\n1. 熟悉 > 先进\n\n   - 你会用 > 别人说好\n2. 快速 > 完美\n\n   - 能快速做出来 > 性能极致\n3. 验证过 > 新技术\n\n   - 跑通过的方案 > 新出的技术\n4. 一套打天下\n\n   - 不折腾\n   - 专注做产品\n\n记住: 大多数个人项目,用户量到不了需要换技术栈的程度。用熟悉的,快速做出来,比什么都重要。\n\n# 环境搭建\n\n---\n\n## 这一节要解决什么?\n\n核心问题: 小白被\"环境搭建\"吓到,不敢开始\n\n这一节告诉你:\n\n1. 环境搭建就是装 3 个软件,不难\n2. 出错了让 AI 帮你,1 分钟解决\n3. 装好了就能开始做项目\n\n---\n\n## 装什么?\n\n3 个工具:\n\n- Python 3.11+ - [https://www.python.org/](https://www.python.org/)\n- Node.js 18+ - [https://nodejs.org/](https://nodejs.org/)\n- Cursor - [https://cursor.com/home/](https://cursor.com/home/)\n\n---\n\n## 详细安装步骤\n\n### Python 安装\n\nWindows:\n\n1. 下载 Python 3.11 安装包\n2. 双击运行\n3. 重要: 勾选\"Add Python to PATH\"\n4. 点击\"Install Now\"\n5. 完成\n\n验证:\n\n```Plain Text\npython --version\n```\n\n显示版本号就成功了\n\n---\n\nMac:\n\n```Plain Text\n# 推荐用 Homebrew 安装brew install python@3.11\n```\n\nLinux:\n\n```Plain Text\nsudo apt updatesudo apt install python3.11\n```\n\n---\n\n### Node.js 安装\n\n所有系统:\n\n1. 下载 LTS 版本(长期支持版)\n2. 一路默认安装\n3. 完成\n\n验证:\n\n```Plain Text\nnode --versionnpm --version\n```\n\n都显示版本号就成功\n\n---\n\n### Cursor 安装\n\n1. 下载安装包\n2. 安装\n3. 第一次打开会要求登录(可以用 GitHub 账号)\n4. 完成\n\n如果没有 Cursor:\n\n- 可以用 VSCode + AI 插件(通义灵码/GitHub Copilot)\n- 但推荐 Cursor,效率更高\n\n---\n\n## 虚拟环境(重要!)\n\n### 什么是虚拟环境?\n\n问题: 不同项目可能需要不同版本的包\n\n示例:\n\n- 项目 A 需要 requests 2.28\n- 项目 B 需要 requests 2.31\n- 怎么办?\n\n解决: 每个项目用独立的虚拟环境\n\n---\n\n### 怎么用?\n\n创建虚拟环境:\n\n```Plain Text\n# 在项目文件夹下python -m venv venv\n```\n\n激活虚拟环境:\n\n```Plain Text\n# Windowsvenv\\Scripts\\activate# Mac/Linux  source venv/bin/activate\n```\n\n激活后:\n\n- 命令行前面会显示 `(venv)`\n- 这时候装的包只在这个项目里有效\n\n退出虚拟环境:\n\n```Plain Text\ndeactivate\n```\n\n---\n\n### 实战建议\n\n每个新项目:\n\n1. 创建项目文件夹\n2. 创建虚拟环境\n3. 激活虚拟环境\n4. 安装依赖\n\n标准流程:\n\n```Plain Text\nmkdir my-projectcd my-projectpython -m venv venvvenv\\Scripts\\activate  # Windowspip install fastapi uvicorn\n```\n\n不懂? 让 AI 帮你:\n\n```Plain Text\n我要开始一个新的 Python 项目,怎么创建和使用虚拟环境?一步步告诉我。\n```\n\n---\n\n## 常见问题和解决\n\n### 问题 1: Python 找不到命令\n\n症状:\n\n```Plain Text\npython'python' 不是内部或外部命令\n```\n\n原因: 没配置环境变量\n\n解决方法 1(推荐):\n\n- 重新安装 Python\n- 勾选\"Add Python to PATH\"\n\n解决方法 2:\n\n- 问 AI: \"Python 找不到命令,Windows 系统,怎么配置环境变量?\"\n- AI 会给详细步骤\n\n---\n\n### 问题 2: pip 安装包失败\n\n症状:\n\n```Plain Text\npip install requestsERROR: Could not find a version...\n```\n\n常见原因:\n\n1. 网络问题(连不上 PyPI)\n2. 包名错了\n3. Python 版本太低\n\n解决:\n\n```Plain Text\n我在安装 requests 时报错:[复制完整错误]我的 Python 版本是 [版本号]帮我解决。\n```\n\n国内加速(可选):\n\n```Plain Text\n# 使用清华镜像源pip install -i https://pypi.tuna.tsinghua.edu.cn/simple requests\n```\n\n---\n\n### 问题 3: 依赖版本冲突\n\n症状:\n\n```Plain Text\nERROR: package-a 2.0 requires numpy==1.20ERROR: package-b 3.0 requires numpy==1.25\n```\n\n解决:\n\n1. 用虚拟环境(最佳方案)\n2. 让 AI 找兼容版本\n3. 或者升级/降级某个包\n\n问 AI:\n\n```Plain Text\n我的依赖包冲突了:[复制完整错误]requirements.txt 内容:[复制文件内容]帮我解决。\n```\n\n---\n\n### 问题 4: Node.js 包安装慢\n\n症状: `npm install` 很慢,或者失败\n\n解决: 换国内源\n\n```Plain Text\n# 使用淘宝镜像npm config set registry https://registry.npmmirror.com\n```\n\n或者用 pnpm(更快):\n\n```Plain Text\nnpm install -g pnpmpnpm install  # 代替 npm install\n```\n\n---\n\n### 问题 5: 权限问题\n\n症状(Mac/Linux):\n\n```Plain Text\npip install xxxPermission denied\n```\n\n解决:\n\n```Plain Text\n# 不要用 sudo# 应该用虚拟环境python -m venv venvsource venv/bin/activatepip install xxx\n```\n\n---\n\n## 我的第一次成功\n\n项目: 微信语音转文字(付费)\n\n背景:\n\n- 客户需求: 把微信语音转成文字\n- 我不会语音识别\n- 但知道 AI 能帮我\n\n开发过程:\n\n我问 AI(通义灵码):\n\n```Plain Text\n用 Python 实现微信语音转文字功能。输入: 微信语音文件输出: 文字内容给出完整代码和说明。\n```\n\nAI 给了:\n\n- 完整的 Python 代码\n- 调用语音识别 API 的方法\n- 如何处理微信的语音格式\n\n我:\n\n1. 复制代码,保存为 `voice_to_text.py`\n2. 运行 `python voice_to_text.py`\n3. 报错了\n4. 把错误发给 AI: \"报错了: [完整错误信息]\"\n5. AI 帮我改\n6. 再运行,成功了!\n\n结果:\n\n- 功能跑通\n- 交付给客户\n- 收到钱\n\n---\n\n### 这个经历告诉我什么?\n\n3 个关键认知:\n\n1. 不懂也能做\n\n   - 我不懂语音识别\n   - 但 AI 懂\n   - 我负责提需求,AI 负责实现\n2. 免费 AI 也够用\n\n   - 当时用的通义灵码(免费)\n   - 不是 Claude Sonnet 4.6(最强)\n   - 工具不是瓶颈\n3. 能挣钱才是硬道理\n\n   - 做出来的东西有价值\n   - 客户愿意付钱\n   - 技术不重要,解决问题才重要\n\n---\n\n## 给新手的行动指南\n\n### 今天就做(时间预算)\n\n上午(1-2 小时):\n\n1. 装 Python(30 分钟)\n2. 装 Node.js(20 分钟)\n3. 装 Cursor(10 分钟)\n4. 验证安装成功(10 分钟)\n\n下午(30 分钟):\n\n1. 创建第一个 Python 文件\n2. 写 `print(\"Hello World\")`\n3. 运行,看到输出\n\n晚上(1 小时):\n\n1. 做第一个有用的东西:\n\nPython 网页抓取示例:\n\n```Plain Text\nimport requestsurl = \"https://example.com\"response = requests.get(url)print(response.text)\n```\n\n1. 或者跟着教程做第一个项目\n\n一天搞定,不要拖。\n\n---\n\n### 遇到问题的标准流程\n\n步骤:\n\n1. 复制完整错误信息 (不要只复制一部分)\n2. 问 AI:\n\n```Plain Text\n我在[做什么]时遇到错误:[完整错误信息]我的系统: [Windows/Mac/Linux]我的 Python 版本: [版本号]帮我解决。\n```\n\n1. 按 AI 的方案操作\n2. 还不行? 再问 AI,提供更多信息\n\n大部分问题 1-2 轮就能解决。\n\n---\n\n## 核心原则\n\n> 环境是起点,不是终点\n\n1. 快速搞定 - 1-2 小时,不要拖\n2. 遇到问题问 AI - 不要自己死磕\n3. 装好就开始做 - 不要纠结配置\n4. 能跑就行 - 不追求完美\n\n记住: 很多人卡在环境搭建就放弃了。不要做这种人,快速搞定,开始做项目。\n\n# 架构设计\n\n### 直接和 AI 讨论，不画图、不写文档\n\n为什么？\n\n画图慢，还要学工具。文档写了也不一定看。直接和 AI 聊，更快，AI 还能给建议。\n\n怎么讨论？\n\n我做 AI News RSS 时是这样的:\n\n```Plain Text\n我: \"我想做新闻聚合，爬新闻→AI分析→生成RSS。我会Python，不太会前端。需要前端吗？\"AI: \"建议要前端，因为需要展示新闻列表、用户配置订阅。\"我: \"那用什么？我不太会\"AI: \"Vue + Element Plus，学习曲线平缓，有现成组件，文档齐全，我能帮你写\"我: \"好。数据库呢？\"AI: \"MVP 阶段 SQLite，不需要额外部署，够用，后期能轻松迁移到 PostgreSQL\"我: \"部署呢？\"AI: \"单台VPS，Docker部署，前后端都在一台机器，成本低\"我: \"就这个方案\"\n```\n\n{{CALLOUT|▫️}}\n\n**最后定下来的架构:**\n- 前后端分离\n- 前端: Vue 3 + Element Plus\n- 后端: FastAPI\n- 数据库: SQLite\n- 部署: 单服务器 Docker\n\n{{/CALLOUT}}\n\n---\n\n### Python + Vue\n\n- 前端: Vue 3 + Element Plus\n- 后端: Python + FastAPI\n- 数据库: 根据阶段选\n\n{{CALLOUT|▫️}}\n\n**为什么固定这套？**\n- 熟悉了，开发快\n- AI 对这些技术支持好\n- 生态成熟，搜得到答案\n- 部署方便\n\n{{/CALLOUT}}\n\n### 数据库怎么选\n\n开源项目 → SQLite\n\n- 单文件数据库，部署简单\n- 不需要额外服务\n- 小项目够用\n\nSaaS 产品 → PostgreSQL + Redis\n\n- PostgreSQL: 多用户并发\n- Redis: 缓存，提升性能\n\nAI News RSS 就是这么演进的: MVP 用 SQLite 快速上线，SaaS 版本改成 PostgreSQL + Redis。\n\n### 前后端分离 vs 单体\n\n前后端分离:\n\n```Plain Text\n浏览器 ← → 前端(Vue) ← → 后端(FastAPI) ← → 数据库\n```\n\n前端和后端是两个独立项目。\n\n单体:\n\n```Plain Text\n浏览器 ← → 后端(FastAPI) ← → 数据库             ↓         返回HTML页面\n```\n\n后端直接返回页面。\n\n我的选择: 大部分项目用前后端分离。\n\n为什么？前端能独立开发部署，后端能被多个前端复用（Web/App），职责清晰。\n\n什么时候用单体？特别简单的工具，比如一个表单，不需要复杂交互，快速验证想法。\n\n### 简单够用原则\n\nMVP 阶段:\n\n- 架构越简单越好\n- 单服务器部署\n- 不过度设计\n\n成熟后再优化:\n\n- 用户量大了，考虑分布式\n- 性能不够了，加缓存\n- 需要扩展了，做微服务\n\n大部分个人项目，永远用不到复杂架构。\n\n---\n\n## 真实案例: AI News RSS 怎么演进的\n\n### MVP 阶段\n\n技术栈:\n\n- 前端: Vue 3\n- 后端: FastAPI\n- 数据库: SQLite\n- 部署: 单台VPS，Docker\n\n为什么这么设计？\n\n- 快速上线验证需求\n- 成本低，一台VPS搞定\n- 够用就行\n\n前后端分离是为了方便后续扩展。SQLite 简单够用。单服务器成本低。\n\n### SaaS 版本\n\n什么时候改的？\n\nMVP 上线运行2个月后，用户开始增长，SQLite 扛不住了。\n\n改了什么？\n\n- SQLite → PostgreSQL（多用户并发）\n- 加了 Redis（新闻缓存，减少重复爬取）\n- 其他不变\n\n为什么只改这些？\n\n用户量还不大，单服务器够用。前后端不需要改。代码改动最小。\n\n教训:\n\n架构不是一开始就设计好的，是根据实际需求演进的。够用就行，不提前优化。\n\n---\n\n## 和 AI 讨论架构\n\n### 讨论模板\n\n```Plain Text\n你: \"我要做[项目名]，功能是[核心功能]。我会[技术栈]，不太会[技术栈]。约束条件:1. 个人开发2. MVP阶段3. 预算有限4. 要快速上线帮我设计架构，给2-3个方案，说明优劣。\"\n```\n\nAI 会给你几个方案、优劣对比、技术栈建议。\n\n你要做的: 对比方案，结合实际情况选择，确认细节。\n\n### 讨论前准备清单\n\n- [ ] 明确核心功能（3-5个）\n\n- [ ] 确定技术栈偏好（你会什么）\n\n- [ ] 确定约束条件（预算、时间、人力）\n\n- [ ] 确定项目阶段（MVP/正式产品）\n\n### 讨论时确认\n\n- [ ] 前后端如何组织？\n\n- [ ] 数据库用什么？\n\n- [ ] 缓存需要吗？\n\n- [ ] 部署方案是什么？\n\n- [ ] 成本如何？\n\n### AI 的局限\n\nAI 可以:\n\n- 提供多种架构方案\n- 对比不同方案的优劣\n- 解释技术术语\n- 根据你的约束调整方案\n\nAI 不能:\n\n- 替你做决策（它不知道你的实际情况）\n- 保证架构一定适合你\n- 预测未来的需求\n\n你要做的: 基于 AI 的建议，结合实际情况，做最终决策。\n\n---\n\n## 常见架构问题\n\n### 问题1: 一开始就设计完美架构\n\nMVP 阶段就规划微服务、考虑百万用户量、部署用 K8s。\n\n后果: 架构很复杂，开发周期长，等不到上线就放弃了。\n\n正确做法: MVP 用最简单的架构，先验证需求可行，需要时再优化。\n\n### 问题2: 盲目模仿大厂架构\n\n看到某大厂用微服务，我也要用。学到分布式，就想用上。不考虑自己的实际情况。\n\n后果: 架构过度复杂，维护困难，个人根本搞不定。\n\n记住: 大厂架构解决的是大厂的问题，你的问题和他们不一样。\n\n### 问题3: 频繁重构架构\n\n学到新技术就想重构，看到更好的方案就换，架构一直在改，功能做不完。\n\n后果: 永远在重构，项目做不完。\n\n正确做法: 架构够用就行，除非有明确的痛点，否则不重构。功能优先于架构。\n\n---\n\n# 实用架构模板\n\n### 模板1: 标准 Web 应用（推荐）\n\n适合: 大部分个人项目（新闻聚合、博客系统、管理后台）\n\n架构:\n\n```Plain Text\n前端(Vue) ← → 后端(FastAPI) ← → 数据库(SQLite/PostgreSQL)\n```\n\n技术栈:\n\n- 前端: Vue 3 + Element Plus\n- 后端: Python + FastAPI\n- 数据库: SQLite(MVP) / PostgreSQL(SaaS)\n- 部署: 单台VPS，Docker Compose\n\n### 模板2: 纯后端工具\n\n适合: 不需要界面的工具（爬虫、数据处理、API 服务）\n\n架构:\n\n```Plain Text\nAPI/CLI ← → 后端服务 ← → 数据库\n```\n\n技术栈:\n\n- 后端: Python + FastAPI\n- 数据库: SQLite\n\n### 模板3: 简单单页应用\n\n适合: 特别简单的项目（聊天界面、工具网站）\n\n架构:\n\n```Plain Text\n前端(Vue) ← → 第三方API（不需要自己的后端）\n```\n\n技术栈:\n\n- 前端: Vue 3\n- API: 直接调用第三方（如 OpenAI API）\n\n注意: API key 要后端保护，不能暴露在前端。\n\n---\n\n## 核心要点\n\n1. 架构是演进出来的，不是设计出来的\nMVP 简单架构 → 根据需求优化 → 成熟架构\n2. 跟着需求和技术栈走\n不需要从零设计，有固定套路\n3. 和 AI 讨论，不画图\n讨论更快，AI 能给建议\n4. 够用就行，不过度设计\n大部分个人项目，简单架构就够了\n\n架构是为了解决问题，不是为了炫技。简单、够用、能快速上线，就是好架构。\n\n# 部署上线完整指南\n\n---\n\n## 部署是什么？为什么要学？\n\n你在本地电脑写好了代码，能跑了。\n\n但是只有你自己能用。\n\n部署就是：把代码放到服务器上，让别人通过网址访问。\n\n### 小白最大的困惑\n\n小白最大的问题不是技术，而是根本不知道这些概念是什么：\n\n- localhost 是什么？\n- 域名和 IP 有什么关系？\n- HTTP 和 HTTPS 有什么区别？\n- 怎么让代码从\"只能本地跑\"变成\"别人能访问\"？\n\n这些背景知识的缺失，是部署最大的障碍。\n\n---\n\n## 背景知识科普\n\n### localhost、IP、域名的关系\n\n类比：你家的地址\n\n- localhost = \"我家\"（只有你自己知道）\n- IP 地址 = \"北京市朝阳区XX路XX号\"（精确地址，但难记）\n- 域名 = \"王府井\"（好记的名字，指向同一个地方）\n\n对应到网站：\n\n- localhost（127.0.0.1） = 你的电脑\n\n  - 只有你能访问\n  - 别人访问不了\n- 服务器 IP = 47.93.123.45（示例）\n\n  - 任何人都能访问\n  - 但很难记\n- 域名 = example.com\n\n  - 好记\n  - 指向服务器 IP\n\n怎么让别人访问？\n\n```Plain Text\n你的电脑（localhost） → 代码上传 → 服务器（IP）                                    ↓                            买域名，指向这个 IP                                    ↓                        别人访问 example.com，就能看到你的网站\n```\n\n---\n\n### HTTP 和 HTTPS 的区别\n\nHTTP = 不安全的传输\n\n- 数据明文传输\n- 容易被窃听\n- 浏览器会警告\"不安全\"\n\nHTTPS = 安全的传输\n\n- 数据加密\n- 需要 SSL 证书\n- 浏览器显示\"安全\"\n\n为什么要用 HTTPS？\n\n- 浏览器不会警告\n- 某些功能必须 HTTPS（比如调用摄像头、地理位置）\n- 看起来更专业\n\n怎么获得 HTTPS？\n\n后面会讲，用 Cloudflare 可以免费获得。\n\n---\n\n## 我的部署方案\n\n### 为什么不用传统方式？\n\n传统部署要在服务器上敲很多命令，配置很复杂，出错了很难调试。\n\n对小白来说，太难了。\n\n### 我用的方案：1Panel\n\n1Panel 是什么？\n\n一个可视化的 Linux 服务器管理面板。\n\n为什么选它？\n\n对小白非常友好：\n\n- 有直观的可视化界面\n- 不用敲终端命令\n- 一台服务器可以部署多个网站\n- 点几下就能部署\n\n---\n\n### 1Panel 和 Docker 的关系\n\n你可能会在 1Panel 界面看到\"Docker\"、\"容器\"这些词。\n\nDocker 是什么？\n\n简单理解：Docker 就是把项目和环境打包在一起的工具。\n\n类比快递：\n\n- 你做了蛋糕（你的项目）\n- 用保温箱装好（Docker 容器）\n- 保温箱里有温度控制（运行环境）\n- 快递到任何地方，打开就能吃（部署到服务器，启动就能跑）\n\n1Panel 本质上用 Docker 把前后端分别跑起来。\n\n但你不需要懂 Docker 命令，1Panel 帮你可视化操作了。\n\n你需要学 Docker 吗？\n\n不需要。 就像用微信不需要懂网络协议。\n\n但要知道一点：\n\n如果遇到问题问 AI，提到\"我用 1Panel 部署的，1Panel 是基于 Docker\"，AI 能给更准确的建议。\n\n---\n\n### 我的完整方案\n\n服务器 + 部署 + 域名管理：\n\n```Plain Text\n海外服务器（绕开备案）    ↓装 1Panel（可视化部署）    ↓买域名    ↓域名托管在 Cloudflare（免费 HTTPS + CDN）    ↓1Panel 部署项目    ↓Cloudflare 添加 DNS 记录    ↓完成！\n```\n\n---\n\n## 为什么选海外服务器？\n\n### 国内服务器的麻烦\n\n需要域名备案：\n\n- 提交各种资料\n- 等几周审核\n- 非常麻烦\n\n### 海外服务器\n\n优点：\n\n- 不需要备案\n- 买了就能用\n- 便宜\n\n缺点：\n\n- 访问速度稍慢（但用 Cloudflare CDN 可以缓解）\n\n推荐：\n\n国外厂商：\n\n- Vultr\n- DigitalOcean\n- Linode\n\n国内大厂的海外节点：\n\n- 阿里云海外服务器（新加坡、香港等）\n- 腾讯云海外服务器\n- 优点：管理界面是中文，支付方便\n\n配置：2核2G 就够用，每月 \\$5-10。\n\n---\n\n## 为什么用 Cloudflare？\n\n### Cloudflare 是什么？\n\n全球最大的 CDN 和域名管理服务商。\n\n### 为什么用它？\n\n我在解决 HTTPS 问题时研究到 Cloudflare，发现太方便了：\n\n功能：\n\n- 免费 SSL 证书（自动 HTTPS）\n- 免费 CDN（加速访问）\n- 免费防 DDoS\n- 域名 DNS 管理\n\n---\n\n## 完整部署流程\n\n### 第1步：买服务器\n\n配置选择：\n\n- 配置：2核2G 够用\n- 系统：Ubuntu 22.04\n- 位置：新加坡/香港/日本（国内访问快）\n\n拿到服务器后，记下 IP 地址。\n\n---\n\n### 第2步：放行防火墙/安全组\n\n这一步很重要，容易忘！\n\n什么是安全组/防火墙？\n\n服务器的保护机制，默认拦截所有外部访问。你要手动开放端口，才能让别人访问你的网站。\n\n怎么放行？\n\n阿里云/腾讯云：\n\n1. 控制台 → 找到你的服务器\n2. 安全组 → 配置规则\n3. 添加规则：\n\n   - 端口：80（HTTP）\n   - 端口：443（HTTPS）\n   - 端口：1Panel 的管理端口（安装时会显示，比如 12345）\n4. 来源：0.0.0.0/0（允许所有人访问）\n\n不放行的话，网站部署好了也访问不了。\n\n---\n\n### 第3步：安装 1Panel\n\n方式1：用控制台的终端（推荐）\n\n阿里云/腾讯云的控制台都有\"远程连接\"或\"登录\"按钮，点一下就能打开终端。\n\n方式2：用 SSH 工具\n\n如果要用 SSH（比如用 Vultr），参考：\n\nSSH 是什么？ 就是远程连接到服务器。\n\n怎么登录？\n\n- Windows：用 PuTTY 或 PowerShell\n- Mac/Linux：用终端，输入 `ssh root@你的服务器IP`\n\n不会？问 AI：\"怎么 SSH 登录 Linux 服务器？我的 IP 是 XXX，用 Windows/Mac\"\n\n安装 1Panel：\n\n终端打开后，去 1Panel 官网（1panel.cn）复制安装命令，粘贴到终端运行。\n\n安装完会显示：\n\n- 访问地址：`http://你的IP:12345`\n- 账号密码\n\n浏览器打开访问地址，登录 1Panel。\n\n---\n\n### 第4步：买域名\n\n推荐： Namecheap / GoDaddy / 阿里云\n\n买哪里的都行，海外服务器不限制域名来源。\n\n便宜的域名：\n\n- `.com`: \\$10-15/年\n- `.xyz`: \\$1-2/年（第一年）\n- `.top`: \\$3-5/年\n\n---\n\n### 第5步：域名托管到 Cloudflare\n\n为什么托管？\n\n域名商自带的 DNS 功能弱，Cloudflare 免费提供 HTTPS + CDN。\n\n什么是名称服务器？\n\n简单理解：名称服务器就是告诉全世界\"你的域名在哪里管理\"。\n\n改成 Cloudflare 的名称服务器，就是把域名管理权交给 Cloudflare。\n\n步骤：\n\n1. 注册 Cloudflare 账号（cloudflare.com）\n2. 添加站点，输入你的域名\n3. 选择免费计划\n4. Cloudflare 给你2个名称服务器（类似 `ns1.cloudflare.com`）\n5. 去域名商后台，找到\"名称服务器\"或\"DNS 设置\"，改成 Cloudflare 给的\n6. 等几分钟到几小时生效\n\nCloudflare 会发邮件通知\"已激活\"。\n\n---\n\n### 第6步：1Panel 部署项目\n\n前端（静态站）：\n\n什么是静态站？ 就是 Vue/React 构建后的 HTML/CSS/JS 文件。\n\n1. 本地运行 `npm run build`（构建命令），生成 `dist/` 文件夹\n2. 把 `dist/` 压缩成 `dist.zip`\n3. 1Panel → 网站 → 创建网站 → 静态网站\n4. 上传 zip，设置域名\n5. 1Panel 自动配置好\n\n后端（反向代理）：\n\n什么是反向代理？ 简单说：后端服务跑在服务器内部（比如端口 8000），1Panel 帮你把外部访问转发到这个端口。\n\n1. 把后端代码上传到服务器（用 1Panel 文件管理，或 SFTP 工具）\n2. 1Panel 启动后端服务（服务会跑在某个端口，比如 8000）\n3. 1Panel → 网站 → 创建网站 → 反向代理\n4. 代理地址填 `http://localhost:8000`，域名填 `api.example.com`\n\n不懂端口？ 可以理解为：服务器内部有很多\"门牌号\"，8000 就是其中一个。\n\n反向代理怎么具体配置？\n\n1Panel 界面里要填的内容，不清楚就问 AI：\"1Panel 反向代理怎么配置？我的后端跑在 8000 端口\"\n\nAI 会告诉你每个选项填什么。\n\n---\n\n### 第7步：Cloudflare 添加 DNS 记录\n\n让域名指向你的服务器。\n\nCloudflare 控制台 → DNS → 添加记录：\n\n- 类型：A\n- 名称：@ （代表根域名）\n- IPv4 地址：你的服务器 IP\n- 代理状态：已代理（橙色云朵）\n\n如果有后端，再加一条：\n\n- 名称：api\n- 指向同一个 IP\n\n等几分钟 DNS 生效。\n\n---\n\n### 第8步：配置 HTTPS\n\nCloudflare 自动提供免费 SSL 证书。\n\nCloudflare 控制台 → SSL/TLS → 选择\"完全（严格）\"\n\nCloudflare 自动颁发证书，你的网站就是 HTTPS 了。\n\n访问 `https://example.com`，看到小锁图标就成功了。\n\n---\n\n## 小白容易搞错什么？\n\n### 以为 localhost 别人也能访问\n\n本地 `localhost:3000` 能打开，就以为别人也能访问。\n\n不行。 localhost 只有你自己能访问，部署后要用域名或 IP。\n\n### 域名解析没配置\n\n1Panel 部署好了，访问域名打不开。\n\n原因:\n\n- 忘了在 Cloudflare 添加 DNS 记录\n- DNS 还没生效（要等几分钟）\n- 或者服务器防火墙没放行端口 80/443\n\n排查：\n\n1. 用 `ping example.com` 检查是否指向你的服务器 IP\n2. 检查 Cloudflare DNS 记录是否添加\n3. 检查服务器安全组是否放行了 80 和 443 端口\n\n### HTTPS 打不开\n\n`http://example.com` 能打开，`https://example.com` 打不开。\n\n原因: Cloudflare SSL 模式没设置。改成\"完全\"。\n\n---\n\n## 核心要点\n\n背景知识最重要\n\nlocalhost、IP、域名、HTTP/HTTPS 的关系一定要搞清楚。\n\n海外服务器绕开备案\n\n国内服务器要备案，等几周，太麻烦。海外服务器买了就能用。\n\n1Panel + Cloudflare\n\n1Panel 可视化部署，Cloudflare 免费 HTTPS + CDN。对小白最友好的组合。\n\n先用 IP 测试，再加域名\n\n部署好先用 IP 访问测试，能访问了再配置域名。\n\nDNS 生效要等\n\n域名配置完不是立刻生效，要等几分钟到几小时。\n\n部署很琐碎，但可复制\n\n第一次跑通上述流程要花时间，但后面就是重复操作了。",
            "charCount": 18448,
            "children": []
          },
          {
            "id": "Z2Q3dh233oUDbsxNinHcFXEZnZc",
            "title": "项目：Vibe coding出一个网站",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 4,
            "type": "article",
            "content": "# 项目：Vibe coding出一个网站\n\n## **先上成品预览图：**(个人信息截图做了模糊处理\\~)\n\n## **1. 设计过程和思路**\n\n#### 第1步，整理网站框架和内容。\n\n```Markdown\n# 个人作品集&简历网站设计需求\n## 网站风格：\n## 网站主要色系：\n## 网站首页左侧顶部Logo：\n## Logo彩蛋（交互）设计：\n## 顶部右侧菜单内容从左往右依次为：\n## 菜单名称格式：\n## 网站首页内容：\n### Logo区域下方：\n### 中间区域：\n### 履历 / Career：\n### 作品(Works)板块：\n#### 板块整体风格：\n### 具体每个板块的布局排版设计思路如下：\n#### 亚马逊Listing板块：\n#### 文案创意板块：\n#### 摄影作品板块：\n#### AI创作板块：\n#### Vibe Coding板块：\n#### 联系页面板块：\n##### 联系按钮功能（交互）设计：\n```\n\n#### 第2步，找UI参考图\n\n这是当时保存的一个首页截图：\n\n第1个问题：CSP策略阻塞音频文件加载\n\n在删了换换了删前前后后改了十几版的html文件和json文件（内容主要是CSP策略）后，一天过去了，我人都快懵了，饭也没心思做了，门也没兴趣出了，一整天就在跟AI battle，有几次差点没忍住骂它（苦笑脸.jpg）。\n然后Vemeo的坑， 就放在这里说吧，文件上传到Vemeo后，用直链在浏览器是可以直接播放的，没有任何问题，但是在网站上引用后，就是无法播放，一直显示为 “内容被Blocked”，改了几次都没找到原因，后来干脆换成Youtube了（一次成功）。\n最后，就当我以为找到解决方案以后，AI让我到Vercel里去Redploy（重新部署）一下，相当于清除缓存吧，然后又遇到第3个坑。\n#第2个问题：Vercel的Redploy次数限制\n在点击Redploy被拒绝后，看到Vercel的部署列表那一排排更新，我陷入了无限的恐慌和焦灼。原来更新还有次数限制，原来我已经修修改改了这么多遍，原本写好的“花了半天，我用Vibe Coding打造了一个个人网站”标题，现在看起来就像个笑话。既然没法重新部署了，修改也没思路了，抱着“明天早上起来重新部署以后就会成功吧”的美好幻想，下午去公园散心了。\n#第3个问题：网站修崩溃了\n第二天早上起来，以为把之前的更新重新Redploy一下，就一切OK了。但打开网站后，那看起来跟僵尸一样冰冷的音频播放按钮，让我彻底死心。接下来就是狂躁模式，也不管积分还剩多少了，反正就是对着AI “质问-修改-复制粘贴-质问” 这样一个循环（没错，这时候我对AI的态度已经从德高望重的老师变成了不懂事的小孩）。直到下午，再又更新了5-6个版本后，网站终于崩溃了。一打开所有样式都不见了，只剩几个黑不溜秋的看不懂的符号，要么就是媒体资源无法加载的机器人写的一样的系统提示文本，直接吓的我心一慌。问了AI几轮，都没办法改好。到最后只能靠最近的一个备份的index.html版本，重新恢复了所有样式。所以，**一定要备份！一定要备份！一定要备份！**\n#最后如何成功的\n被前面的音频无法加载问题，卡了两天。最后怎么解决的呢——彻底放弃Vercel，直接用Cloudflare Pages部署。今天早上7点左右起来，洗漱完又折腾了一会，这会没有那么“钻牛角尖”了。而是以更平静的心情，一点点修改，一点点整理思路，一点点问AI。最后，在思路逐渐清晰以后，用Cloudflare Pages部署域名，把音频也是存在Cloudflare R2里面，然后域名指向Cloudflare pages，最后成功实现所有音频正常播放！！网站终于做好了！！那种感觉，就好像通宵打了一夜的游戏终于通关了一样，巨大的成就感里带一点微弱的空虚感。突然感觉自己有点像个网瘾少年（苦笑.jpg）。\n不说了，我先去做饭了，做完饭再来写（开心脸.jpg）...\n最后，总结一下这次痛并快乐的网站上线经历吧：\n1. 部署网站的方法有很多，不要死盯着一种，不然容易陷入钻牛角尖的恶性循环2. 对于网站报错而言，Console是个好东西，复制里面的错误报告发AI，能精准定位问题。3. 不要让多个不同AI去修改你的原文件，最好集中在同一个AI上面进行对话和修改4. 网站媒体资源，如音频、视频记得上传前压缩，文件越小，加载越快。5. 重要文件一定要备份，最好每个版本备份一次。\n用到的一些工具：\n1. jpg图片压缩成webp格式工具：sqoosh2. 音频压缩工具：FFmpeg, 超级推荐，批量压缩音频，操作简单，容易上手3. 网站部署工具：Cloudflare4. 域名是去年在namecheap上买的。5. 最后是用到的一些AI：Claude, Gemini, Chatgpt, Minimax.\nClaude Opus-4.5是主力，然后Gemini是中途遇到问题咨询，Minimax是改了几次版本的代码。Chatgpt只用了一次，也是最关键的一次，成功帮我解开了迷雾，最后实现网站成功上线。AI模型其实大差不差， 我感觉关键还是在与指令和对话过程，我这次是太着急了（火象星座没办法），加上完全没有经验，所以绕了很多弯（也耗费了很多积分...滴血中...），好在，最终成功上线了，也算是积累经验",
            "charCount": 2424,
            "children": []
          },
          {
            "id": "FNFgdrXOio7wzTxi7fucnsiJn1b",
            "title": "案例1：15分钟构建RESTful API",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 5,
            "type": "article",
            "content": "# 案例 1：15 分钟构建 RESTful API\n\n### 第 1 步：需求分析（2 分钟）\n\n```Markdown\n\"我需要构建一个任务管理 API，要求：\n1. 基于 FastAPI\n2. 支持任务的增删改查（CRUD）\n3. JWT 用户认证\n4. 接口限流（每分钟 60 次）\n5. 自动生成 API 文档\n6. 使用 SQLite 数据库\n7. Pydantic 数据验证\"\n```\n\n### 第 2 步：生成项目结构（3 分钟）\n\n```Python\ntask_api/\n├── main.py              # FastAPI 主应用\n├── models.py            # Pydantic 模型\n├── database.py          # 数据库配置\n├── auth.py              # JWT 认证\n├── rate_limit.py        # 接口限流\n├── requirements.txt     # 依赖包\n└── tests/              # 测试文件\n    └── test_api.py\n```\n\n### 第 3 步：核心代码实现（8 分钟）\n\n#### main.py - FastAPI 主应用\n\n```Python\nfrom fastapi import FastAPI, Depends, HTTPException, status\nfrom fastapi.security import OAuth2PasswordBearer\nfrom typing import List, Optional\nimport sqlite3\nfrom datetime import datetime, timedelta\n\nfrom models import TaskCreate, TaskResponse, UserLogin, Token\nfrom database import get_db, init_db\nfrom auth import create_access_token, verify_token\nfrom rate_limit import rate_limiter\n\napp = FastAPI(\n    title=\"Task Management API\",\n    description=\"A simple task management API with JWT auth\",\n    version=\"1.0.0\"\n)\n\n# 初始化数据库\n@app.on_event(\"startup\")\nasync def startup():\n    init_db()\n\n# OAuth2 认证\noauth2_scheme = OAuth2PasswordBearer(tokenUrl=\"login\")\n\n# 依赖注入：获取当前用户\nasync def get_current_user(token: str = Depends(oauth2_scheme)):\n    credentials_exception = HTTPException(\n        status_code=status.HTTP_401_UNAUTHORIZED,\n        detail=\"Could not validate credentials\",\n        headers={\"WWW-Authenticate\": \"Bearer\"},\n    )\n    payload = verify_token(token)\n    if payload is None:\n        raise credentials_exception\n    return payload\n\n# API 路由\n@app.post(\"/register\", response_model=dict)\nasync def register(user: UserLogin, db=Depends(get_db)):\n    \"\"\"用户注册\"\"\"\n    cursor = db.cursor()\n    try:\n        cursor.execute(\n            \"INSERT INTO users (username, password) VALUES (?, ?)\",\n            (user.username, user.password)  # 实际应使用哈希密码\n        )\n        db.commit()\n        return {\"message\": \"User created successfully\"}\n    except sqlite3.IntegrityError:\n        raise HTTPException(status_code=400, detail=\"Username already exists\")\n\n@app.post(\"/login\", response_model=Token)\nasync def login(user: UserLogin, db=Depends(get_db)):\n    \"\"\"用户登录\"\"\"\n    cursor = db.cursor()\n    cursor.execute(\n        \"SELECT id FROM users WHERE username=? AND password=?\",\n        (user.username, user.password)\n    )\n    result = cursor.fetchone()\n    if not result:\n        raise HTTPException(\n            status_code=status.HTTP_401_UNAUTHORIZED,\n            detail=\"Incorrect username or password\"\n        )\n\n    access_token = create_access_token(data={\"sub\": user.username})\n    return {\"access_token\": access_token, \"token_type\": \"bearer\"}\n\n@app.post(\"/tasks\", response_model=TaskResponse)\n@rate_limiter(max_calls=60, period=60)  # 每分钟 60 次\nasync def create_task(\n    task: TaskCreate,\n    current_user: dict = Depends(get_current_user),\n    db=Depends(get_db)\n):\n    \"\"\"创建任务\"\"\"\n    cursor = db.cursor()\n    cursor.execute(\n        \"\"\"INSERT INTO tasks (title, description, status, priority, created_at)\n           VALUES (?, ?, ?, ?, ?)\"\"\",\n        (task.title, task.description, task.status, task.priority, datetime.now())\n    )\n    db.commit()\n    task_id = cursor.lastrowid\n\n    return TaskResponse(\n        id=task_id,\n        title=task.title,\n        description=task.description,\n        status=task.status,\n        priority=task.priority,\n        created_at=datetime.now()\n    )\n\n@app.get(\"/tasks\", response_model=List[TaskResponse])\n@rate_limiter(max_calls=60, period=60)\nasync def get_tasks(\n    status: Optional[str] = None,\n    current_user: dict = Depends(get_current_user),\n    db=Depends(get_db)\n):\n    \"\"\"获取任务列表\"\"\"\n    cursor = db.cursor()\n    if status:\n        cursor.execute(\n            \"SELECT * FROM tasks WHERE status=? ORDER BY created_at DESC\",\n            (status,)\n        )\n    else:\n        cursor.execute(\"SELECT * FROM tasks ORDER BY created_at DESC\")\n\n    rows = cursor.fetchall()\n    return [\n        TaskResponse(\n            id=row[0], title=row[1], description=row[2],\n            status=row[3], priority=row[4], created_at=row[5]\n        )\n        for row in rows\n    ]\n\n@app.get(\"/tasks/{task_id}\", response_model=TaskResponse)\n@rate_limiter(max_calls=60, period=60)\nasync def get_task(\n    task_id: int,\n    current_user: dict = Depends(get_current_user),\n    db=Depends(get_db)\n):\n    \"\"\"获取单个任务\"\"\"\n    cursor = db.cursor()\n    cursor.execute(\"SELECT * FROM tasks WHERE id=?\", (task_id,))\n    row = cursor.fetchone()\n    if not row:\n        raise HTTPException(status_code=404, detail=\"Task not found\")\n\n    return TaskResponse(\n        id=row[0], title=row[1], description=row[2],\n        status=row[3], priority=row[4], created_at=row[5]\n    )\n\n@app.put(\"/tasks/{task_id}\", response_model=TaskResponse)\n@rate_limiter(max_calls=60, period=60)\nasync def update_task(\n    task_id: int,\n    task: TaskCreate,\n    current_user: dict = Depends(get_current_user),\n    db=Depends(get_db)\n):\n    \"\"\"更新任务\"\"\"\n    cursor = db.cursor()\n    cursor.execute(\n        \"\"\"UPDATE tasks SET title=?, description=?, status=?, priority=?\n           WHERE id=?\"\"\",\n        (task.title, task.description, task.status, task.priority, task_id)\n    )\n    db.commit()\n\n    return TaskResponse(\n        id=task_id, title=task.title, description=task.description,\n        status=task.status, priority=task.priority, created_at=datetime.now()\n    )\n\n@app.delete(\"/tasks/{task_id}\")\n@rate_limiter(max_calls=60, period=60)\nasync def delete_task(\n    task_id: int,\n    current_user: dict = Depends(get_current_user),\n    db=Depends(get_db)\n):\n    \"\"\"删除任务\"\"\"\n    cursor = db.cursor()\n    cursor.execute(\"DELETE FROM tasks WHERE id=?\", (task_id,))\n    db.commit()\n    return {\"message\": \"Task deleted successfully\"}\n\nif __name__ == \"__main__\":\n    import uvicorn\n    uvicorn.run(app, host=\"0.0.0.0\", port=8000)\n```\n\n#### models.py - Pydantic 数据模型\n\n```Python\nfrom pydantic import BaseModel, Field\nfrom typing import Optional\nfrom datetime import datetime\nfrom enum import Enum\n\nclass TaskStatus(str, Enum):\n    TODO = \"todo\"\n    IN_PROGRESS = \"in_progress\"\n    DONE = \"done\"\n\nclass TaskPriority(str, Enum):\n    LOW = \"low\"\n    MEDIUM = \"medium\"\n    HIGH = \"high\"\n\nclass TaskBase(BaseModel):\n    title: str = Field(..., min_length=1, max_length=200)\n    description: Optional[str] = None\n    status: TaskStatus = TaskStatus.TODO\n    priority: TaskPriority = TaskPriority.MEDIUM\n\nclass TaskCreate(TaskBase):\n    pass\n\nclass TaskResponse(TaskBase):\n    id: int\n    created_at: datetime\n\n    class Config:\n        from_attributes = True\n\nclass UserLogin(BaseModel):\n    username: str = Field(..., min_length=3, max_length=50)\n    password: str = Field(..., min_length=6)\n\nclass Token(BaseModel):\n    access_token: str\n    token_type: str\n```\n\n#### database.py - 数据库配置\n\n```Python\nimport sqlite3\nfrom contextlib import contextmanager\n\nDATABASE_URL = \"tasks.db\"\n\n@contextmanager\ndef get_db():\n    conn = sqlite3.connect(DATABASE_URL)\n    conn.row_factory = sqlite3.Row\n    try:\n        yield conn\n    finally:\n        conn.close()\n\ndef init_db():\n    \"\"\"初始化数据库表\"\"\"\n    conn = sqlite3.connect(DATABASE_URL)\n    cursor = conn.cursor()\n\n    # 用户表\n    cursor.execute(\"\"\"\n        CREATE TABLE IF NOT EXISTS users (\n            id INTEGER PRIMARY KEY AUTOINCREMENT,\n            username TEXT UNIQUE NOT NULL,\n            password TEXT NOT NULL,\n            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n        )\n    \"\"\")\n\n    # 任务表\n    cursor.execute(\"\"\"\n        CREATE TABLE IF NOT EXISTS tasks (\n            id INTEGER PRIMARY KEY AUTOINCREMENT,\n            title TEXT NOT NULL,\n            description TEXT,\n            status TEXT DEFAULT 'todo',\n            priority TEXT DEFAULT 'medium',\n            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n        )\n    \"\"\")\n\n    conn.commit()\n    conn.close()\n```\n\n#### auth.py - JWT 认证\n\n```Python\nfrom datetime import datetime, timedelta\nfrom typing import Optional\nfrom jose import JWTError, jwt\n\nSECRET_KEY = \"your-secret-key-here\"  # 实际应从环境变量读取\nALGORITHM = \"HS256\"\nACCESS_TOKEN_EXPIRE_MINUTES = 30\n\ndef create_access_token(data: dict, expires_delta: Optional[timedelta] = None):\n    \"\"\"创建 JWT Token\"\"\"\n    to_encode = data.copy()\n    if expires_delta:\n        expire = datetime.utcnow() + expires_delta\n    else:\n        expire = datetime.utcnow() + timedelta(minutes=15)\n\n    to_encode.update({\"exp\": expire})\n    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)\n    return encoded_jwt\n\ndef verify_token(token: str):\n    \"\"\"验证 JWT Token\"\"\"\n    try:\n        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])\n        return payload\n    except JWTError:\n        return None\n```\n\n#### rate_limit.py - 接口限流\n\n```Python\nfrom fastapi import Request, HTTPException\nfrom datetime import datetime, timedelta\nfrom collections import defaultdict\nimport time\n\n# 简单的内存限流器\nclass RateLimiter:\n    def __init__(self):\n        self.requests = defaultdict(list)\n\n    def __call__(self, max_calls: int, period: int):\n        def decorator(request: Request):\n            client_id = request.client.host\n            now = time.time()\n\n            # 清理过期记录\n            self.requests[client_id] = [\n                timestamp for timestamp in self.requests[client_id]\n                if now - timestamp < period\n            ]\n\n            # 检查是否超限\n            if len(self.requests[client_id]) >= max_calls:\n                raise HTTPException(\n                    status_code=429,\n                    detail=f\"Rate limit exceeded: {max_calls} requests per {period} seconds\"\n                )\n\n            self.requests[client_id].append(now)\n            return True\n\n        return decorator\n\nrate_limiter = RateLimiter()\n```\n\n#### requirements.txt - 依赖包\n\n```Python\nfastapi==0.109.0\nuvicorn[standard]==0.27.0\npydantic==2.5.3\npython-jose[cryptography]==3.3.0\npython-multipart==0.0.6\n```\n\n### 第 4 步：运行测试（2 分钟）\n\n```Python\n# 安装依赖\npip install -r requirements.txt\n\n# 启动 API 服务器\npython main.py\n\n# 访问自动生成的文档\nopen http://localhost:8000/docs\n```\n\n### 🎉 成果展示\n\n访问 `http://localhost:8000/docs`，你会看到：\n\n- • ✅ **自动生成的 Swagger UI 文档**\n- • ✅ **完整的 CRUD 接口**\n- • ✅ **JWT 认证保护**\n- • ✅ **接口限流功能**\n- • ✅ **数据验证和错误处理**\n\n### 💡 Codex 使用技巧\n\n1. 1. **分步生成**：不要一次性让 Codex 生成所有代码，分步进行更可控\n2. 2. **明确需求**：详细描述你的需求，包括框架、功能、性能要求\n3. 3. **逐步优化**：先让 Codex 生成基础版本，再逐步添加高级功能\n4. 4. **代码审查**：即使 AI 生成的代码也需要人工审查和测试",
            "charCount": 10410,
            "children": []
          },
          {
            "id": "BDTEdytP6oUtNzxKJ5dc5f8Intf",
            "title": "案例2：自动化测试脚本生成",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 6,
            "type": "article",
            "content": "# 案例 2：自动化测试脚本生成\n\n### 待测试代码示例\n\n```Python\n# auth_service.py\nclass AuthService:\n    def __init__(self, db):\n        self.db = db\n    def register(self, username, password, email):\n        \"\"\"注册新用户\"\"\"\n        if len(username) < 3:\n            raise ValueError(\"Username too short\")\n        if len(password) < 6:\n            raise ValueError(\"Password too weak\")\n        if self.db.user_exists(username):\n            raise ValueError(\"Username already exists\")\n\n        user = self.db.create_user(username, password, email)\n        return user\n\n    def login(self, username, password):\n        \"\"\"用户登录\"\"\"\n        user = self.db.get_user(username)\n        if not user:\n            raise ValueError(\"User not found\")\n        if not self.verify_password(password, user.password_hash):\n            raise ValueError(\"Invalid password\")\n\n        return self.generate_token(user)\n\n    def verify_password(self, password, hash):\n        \"\"\"验证密码\"\"\"\n        # 简化示例\n        return password == hash\n\n    def generate_token(self, user):\n        \"\"\"生成认证 Token\"\"\"\n        return f\"token_{user.id}_{user.username}\"\n```\n\n### 生成测试\n\n```Python\ncodex \"为 auth_service.py 生成完整的单元测试：\n1. 使用 pytest 框架\n2. 覆盖所有分支（正常流程、异常处理、边界条件）\n3. 使用 mock 模拟数据库操作\n4. 测试覆盖率目标：90%+\n5. 包含测试文档说明\"\n```\n\n### 生成的测试代码\n\n```Python\n# test_auth_service.py\nimport pytest\nfrom unittest.mock import Mock, MagicMock\nfrom auth_service import AuthService\n\nclass TestAuthService:\n    \"\"\"AuthService 测试套件\"\"\"\n\n    @pytest.fixture\n    def mock_db(self):\n        \"\"\"模拟数据库\"\"\"\n        db = Mock()\n        db.user_exists = Mock(return_value=False)\n        db.create_user = Mock()\n        db.get_user = Mock()\n        return db\n\n    @pytest.fixture\n    def auth_service(self, mock_db):\n        \"\"\"创建 AuthService 实例\"\"\"\n        return AuthService(mock_db)\n\n    # ===== 注册功能测试 =====\n\n    def test_register_success(self, auth_service, mock_db):\n        \"\"\"测试：成功注册用户\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_user.id = 1\n        mock_user.username = \"testuser\"\n        mock_db.create_user.return_value = mock_user\n\n        # Act\n        result = auth_service.register(\"testuser\", \"password123\", \"test@example.com\")\n\n        # Assert\n        assert result == mock_user\n        mock_db.create_user.assert_called_once_with(\"testuser\", \"password123\", \"test@example.com\")\n\n    def test_register_username_too_short(self, auth_service):\n        \"\"\"测试：用户名过短\"\"\"\n        with pytest.raises(ValueError, match=\"Username too short\"):\n            auth_service.register(\"ab\", \"password123\", \"test@example.com\")\n\n    def test_register_password_too_weak(self, auth_service):\n        \"\"\"测试：密码太弱\"\"\"\n        with pytest.raises(ValueError, match=\"Password too weak\"):\n            auth_service.register(\"testuser\", \"12345\", \"test@example.com\")\n\n    def test_register_username_exists(self, auth_service, mock_db):\n        \"\"\"测试：用户名已存在\"\"\"\n        # Arrange\n        mock_db.user_exists.return_value = True\n\n        # Act & Assert\n        with pytest.raises(ValueError, match=\"Username already exists\"):\n            auth_service.register(\"testuser\", \"password123\", \"test@example.com\")\n\n    def test_register_minimum_valid_username(self, auth_service, mock_db):\n        \"\"\"测试：最小有效用户名（边界条件）\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_db.create_user.return_value = mock_user\n\n        # Act\n        result = auth_service.register(\"abc\", \"password123\", \"test@example.com\")\n\n        # Assert\n        assert result is not None\n        mock_db.create_user.assert_called_once()\n\n    def test_register_minimum_valid_password(self, auth_service, mock_db):\n        \"\"\"测试：最小有效密码（边界条件）\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_db.create_user.return_value = mock_user\n\n        # Act\n        result = auth_service.register(\"testuser\", \"123456\", \"test@example.com\")\n\n        # Assert\n        assert result is not None\n\n    # ===== 登录功能测试 =====\n\n    def test_login_success(self, auth_service, mock_db):\n        \"\"\"测试：成功登录\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_user.id = 1\n        mock_user.username = \"testuser\"\n        mock_user.password_hash = \"password123\"\n        mock_db.get_user.return_value = mock_user\n\n        # Act\n        token = auth_service.login(\"testuser\", \"password123\")\n\n        # Assert\n        assert token == \"token_1_testuser\"\n\n    def test_login_user_not_found(self, auth_service, mock_db):\n        \"\"\"测试：用户不存在\"\"\"\n        # Arrange\n        mock_db.get_user.return_value = None\n\n        # Act & Assert\n        with pytest.raises(ValueError, match=\"User not found\"):\n            auth_service.login(\"nonexistent\", \"password123\")\n\n    def test_login_invalid_password(self, auth_service, mock_db):\n        \"\"\"测试：密码错误\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_user.password_hash = \"correctpassword\"\n        mock_db.get_user.return_value = mock_user\n\n        # Act & Assert\n        with pytest.raises(ValueError, match=\"Invalid password\"):\n            auth_service.login(\"testuser\", \"wrongpassword\")\n\n    # ===== 密码验证测试 =====\n\n    def test_verify_password_correct(self, auth_service):\n        \"\"\"测试：密码验证成功\"\"\"\n        result = auth_service.verify_password(\"password123\", \"password123\")\n        assert result is True\n\n    def test_verify_password_incorrect(self, auth_service):\n        \"\"\"测试：密码验证失败\"\"\"\n        result = auth_service.verify_password(\"password123\", \"wrongpassword\")\n        assert result is False\n\n    # ===== Token 生成测试 =====\n\n    def test_generate_token(self, auth_service):\n        \"\"\"测试：生成 Token\"\"\"\n        # Arrange\n        mock_user = Mock()\n        mock_user.id = 42\n        mock_user.username = \"testuser\"\n\n        # Act\n        token = auth_service.generate_token(mock_user)\n\n        # Assert\n        assert token == \"token_42_testuser\"\n\n    # ===== 集成测试 =====\n\n    def test_register_and_login_flow(self, auth_service, mock_db):\n        \"\"\"测试：注册后登录的完整流程\"\"\"\n        # Arrange - 注册\n        mock_user = Mock()\n        mock_user.id = 1\n        mock_user.username = \"newuser\"\n        mock_user.password_hash = \"password123\"\n        mock_db.create_user.return_value = mock_user\n        mock_db.get_user.return_value = mock_user\n        mock_db.user_exists.return_value = False\n\n        # Act - 注册\n        auth_service.register(\"newuser\", \"password123\", \"new@example.com\")\n\n        # Act - 登录\n        token = auth_service.login(\"newuser\", \"password123\")\n\n        # Assert\n        assert token == \"token_1_newuser\"\n```\n\n### 测试配置文件\n\n```Python\n# pytest.ini\n[pytest]\ntestpaths = tests\npython_files = test_*.py\npython_classes = Test*\npython_functions = test_*\naddopts =\n    -v\n    --strict-markers\n    --cov=auth_service\n    --cov-report=html\n    --cov-report=term-missing\n    --cov-fail-under=90\n```\n\n### 运行测试\n\n```Python\n# 安装依赖\npip install pytest pytest-cov pytest-mock\n\n# 运行测试\npytest tests/ -v\n\n# 查看覆盖率报告\nopen htmlcov/index.html\n```\n\n### 测试覆盖率结果\n\n```Python\nName                 Stmts   Miss  Cover   Missing\n--------------------------------------------------\nauth_service.py         28      2    93%   23-24\n--------------------------------------------------\nTOTAL                   28      2    93%\n\nRequired coverage 90% - Actual coverage 93% ✅\n```\n\n### 💡 测试生成技巧\n\n1. 1. **指定测试框架**：明确告诉 Codex 使用 pytest、unittest 等\n2. 2. **定义覆盖率目标**：要求 Codex 生成覆盖所有分支的测试\n3. 3. **要求边界测试**：让 Codex 生成边界条件和异常情况测试\n4. 4. **使用 fixture**：让 Codex 使用 pytest fixture 提高代码复用\n5. 5. **添加测试文档**：每个测试函数都添加清晰的文档说明",
            "charCount": 7382,
            "children": []
          },
          {
            "id": "YpkSdOtZZolOgSx1t6zcIdrqnje",
            "title": "用Codex搭建你的第一个可运行项目-Codex宠物",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 7,
            "type": "article",
            "content": "# 用 Codex 搭建你的第一个可运行项目-Codex 宠物\n\n这篇文章，就用最近比较火的 **pet skill**，手把手演示如何用 Codex 创建一只自己的桌面宠物。\n\n---\n\n## 一、为什么选 pet skill？\n\n目标明确：做一只 Codex 宠物。\n\n> 流程完整：安装 skill、写需求、生成文件、启用宠物。\n>\n> 结果直观：宠物能直接显示在屏幕角落。\n>\n> 门槛较低：适合第一次体验 Codex 的完整工作流。\n\n所以，虽然不是大型项目，但完全可以算作一个“可运行的小项目”。\n\n---\n\n## 二、先唤醒内置宠物\n\n首先确认你使用的是 🔗[**Codex 桌面端 App**](https://chatgpt.com/codex/get-started/)，不是纯CLI或其他IDE。\n\n在输入框输入：\n\n```Plain Text\n/pet  或者中文 /宠物\n```\n\n屏幕角落就会出现宠物。\n\n再输入一次：\n\n```Plain Text\n/pet  或者中文 /宠物\n```\n\n宠物就会收起。\n\n也可以在这里开启：\n\n```Plain Text\nSettings -> Appearance -> Pets\n设置  -> 外观  -> 宠物\n```\n\n或者用快捷键：\n\n```Plain Text\nCmd + K / Ctrl + K\n```\n\n打开命令面板，搜索 **Wake Pet（宠物）** 或 **Tuck Away Pet**。\n\n---\n\n## 三、安装 hatch-pet skill\n\n想要自定义宠物，需要安装 `hatch-pet` skill。\n\n在 Codex 中输入：\n\n```Plain Text\n$skill-installer hatch-pet\n```\n\n安装完成后，通过命令面板执行：\n\n```Plain Text\nForce Reload Skills\n```\n\n重新加载 skills。\n\n---\n\n## 四、写一个清楚的宠物提示词\n\n准备工作完成后，就可以正式让 Codex 帮我们创建宠物了。\n\n这里的关键不是“随便写一句可爱宠物”，而是尽量把宠物的**形象、风格、颜色和动作状态**说清楚。因为提示词越具体，Codex 生成出来的结果通常越稳定，也越接近你想要的效果。\n\n小编这次用的是一只像素风小机器人，大家也可以直接照着这个模板改：\n\n```Plain Text\n帮我创建一只 Codex 电子宠物。\n\n宠物名称：Dora\n宠物类型：蓝色小猫\n视觉风格：极简、清晰，适合桌面角落悬浮\n性格设定：认真、嘴硬、爱挑 bug，但关键时刻很靠谱\n主要颜色：蓝色 + 白色 + 少量橙色提示灯\n标志元素：头顶小天线，胸口有一个代码符号\n\n动作状态：\n1. idle：安静待机，轻微眨眼\n2. working：快速敲代码\n3. thinking：歪头思考，头顶冒出小问号\n4. waiting：等待用户输入\n5. done：开心跳一下\n6. failed：有点沮丧，但不要太夸张\n\n要求：\n无背景、无文字、无复杂场景。\n轮廓清楚，缩小后依然能看清主要特征。\n颜色控制在 2-4 种，不要加入水印、logo 或额外漂浮特效。\n```\n\n如果你不想完全靠文字描述，也可以直接上传一张参考图，让 Codex 按照图片风格继续创作。比如先用 GPT Image、Nano Banana*()*，或者其他生图工具生成一个角色，再让 Codex 把它改造成适合桌面悬浮的电子宠物。\n\n这里有几个小建议：\n\n- • **不要只写“可爱”**，最好把宠物类型、性格和风格一起写清楚。\n- • **不要加文字**，因为宠物显示区域很小，文字缩小后基本看不清。\n- • **动作状态要有明显区别**，比如待机、工作、思考、完成，最好一眼就能分辨。\n- • **颜色不要太多**，控制在 2 到 4 种最稳，太复杂容易显得乱。\n\n简单来说，写提示词时要把它当成一个“小角色设定”。你描述得越具体，生成出来的宠物就越像你想要的样子。\n\n## 五、让 Codex 执行生成\n\n这里选择第二种开始生成：\n\n把提示词发给 Codex 后，它会根据 hatch-pet skill 开始生成宠物，你只需要按照提示等待和一步一步来。\n\n这个过程不只是生成一张图片，而是会围绕不同状态生成素材，并整理成 Codex 可以识别的宠物文件。\n\n完成后，Codex 会告诉你文件保存在哪里，以及如何启用。\n\n最后用了58分钟。\n\n提醒一下，要提前打开完全审批权限，不然不会安装到默认文件夹，如果没打开，打开后再执行一次\n\n重新尝试安装到默认的 C:\\Users\\你的用户名.codex\\pets\\bowbit\n\n即可。\n\n重启后后打开：\n\n```Plain Text\nSettings -> Appearance -> Pets\n设置  -> 外观  -> 宠物\n```\n\n找到刚刚生成的自定义宠物，选择它。\n\n再输入：\n\n```Plain Text\n/pet  或者中文 /宠物\n```\n\n如果屏幕角落出现了你自己的宠物，就说明这个小项目跑通了。\n\n---\n\n## 五、懒人方案：第三方宠物图库\n\n如果不想自己动手生成，也可以去第三方图库 **Petdex*()*** 挑现成的 Codex 宠物。\n\n链接：https://petdex.crafter.run/zh\n\nPetdex 收录了 1900 多个开源动画宠物，支持浏览、预览状态，并用一条命令安装。\n\n感兴趣的可以自行安装。\n\n示例：\n\n```Plain Text\nnpx petdex install doraemon\n```\n\n适合不想折腾提示词、只想快速体验 Codex 电子宠物的用户。\n\n不过它是第三方社区图库，很多宠物属于用户提交的同人作品，自己体验可以，商用或公开使用建议注意版权问题。",
            "charCount": 2449,
            "children": []
          },
          {
            "id": "DvcPdkJDEoJhlnxmAWTc3JrJngc",
            "title": "Codex Subagents实战：从零开发一个浏览器小游戏",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 8,
            "type": "article",
            "content": "# Codex Subagents 实战：从零开发一个浏览器小游戏\n\n## PLAN.md：先把游戏\"写清楚\"，再让 AI 动手\n\n在项目根目录创建 `PLAN.md`，把游戏的核心逻辑、控制方式、胜负条件全部写进去。下面是一个完整的示例：\n\n```Plain Text\n# 太空射击游戏 PLAN.md\n\n## 玩家目标\n消灭所有敌机，保护飞船血量不归零。\n\n## 主循环\n敌机从屏幕顶部持续刷新，玩家飞船在底部横向移动射击。\n击落敌机得分，敌机子弹打中玩家扣血。每隔30秒增加一波更快的敌机。\n\n## 输入控制\n- 键盘：方向键移动，空格键射击\n- 触屏：左右滑动移动，点击射击\n\n## 胜负条件\n- 胜：通过5关，每关消灭规定数量敌机\n- 败：血量归零\n\n## 难度递进\n关卡越高，敌机速度越快、子弹越密、血量上限略增\n\n## 视觉风格\n像素风，深色太空背景，霓虹色飞船和敌机\n\n## 技术栈\nNext.js + Phaser.js，纯前端，部署到 Vercel\n\n## 里程碑顺序\n1. 基础场景：背景 + 玩家飞船移动\n2. 射击和碰撞检测\n3. 敌机生成和 AI 移动\n4. 血量/得分/关卡 UI\n5. 视觉资产替换（精灵图）\n6. 音效\n7. 发布\n```\n\n**PLAN.md 写得越具体，AI 生成的第一版越接近你想要的结果，后期迭代次数越少。** 不用追求文学性，把玩法逻辑说清楚就够了。\n\n### AGENTS.md：告诉各个 agent 怎么工作\n\n`AGENTS.md` 放在项目根目录，定义技术栈、开发规范和工具使用方式。它是所有 agent 的共同行动准则：\n\n```Plain Text\n# 太空射击游戏\n\n2D 横版射击游戏，Phaser.js 渲染，Next.js 托管。\n\n## Skills\n- $imagegen：生成游戏视觉资产（精灵图、背景、UI）\n- $playwright-interactive：在真实浏览器里运行游戏并截图验证\n- $openai-docs：获取最新 OpenAI API 文档\n\n## 开发规范\n- 每完成一个里程碑，用 build 命令验证能跑通\n- 参考 PLAN.md 决定下一步要做什么\n- 用 $playwright-interactive 在真实浏览器里测试每一个新功能，截图记录效果\n- 用 $imagegen 生成所有精灵图和背景，每次生成后把 prompt 存到 .prompts/ 文件夹，方便复用\n- 工作日志记录到 .logs/ 目录\n```\n\n两个文件准备好之后，就可以启动了。\n\n---\n\n## 启动游戏\n\n用下面这个 starter prompt 发出指令，让各 agent 并行开始工作：\n\n```Plain Text\n使用 $playwright-interactive 和 $imagegen 按照 PLAN.md 开发这个游戏。\n\n分工如下：\n1. 先用 explorer 读取 PLAN.md，输出第一个里程碑的具体任务清单\n2. 同时用 $imagegen 生成第一批视觉资产：\n\n- 玩家飞船精灵图（像素风，霓虹蓝）\n- 3种敌机精灵图（像素风，红/橙/紫）\n- 深色星空背景\n   把每张图的生成 prompt 存到 .prompts/ 文件夹\n3. worker 实现里程碑1：基础场景搭建 + 玩家移动\n4. 里程碑1完成后，用 $playwright-interactive 在浏览器里跑一遍，截图确认效果\n5. 把工作记录写到 .logs/milestone-1.md\n\n完成后告诉我里程碑1的状态和截图。\n```\n\n**不要一口气让 AI 把所有7个里程碑一次开发完。** 按里程碑推进，每个里程碑看一下效果，确认没问题再继续下一个，出问题也好定位。\n\n> 小贴士：启动前确认以下工具已准备好——\n>\n> • `$imagegen`、`$playwright-interactive`、`$openai-docs` 是 OpenAI 官方提供的 Skill，需要在 `AGENTS.md` 里声明启用后 Codex 才会加载，不会自动可用。\n>\n> • `explorer` 是 Codex 内置的只读 agent，开箱即用，无需任何配置，专门负责读取和分析代码，不做修改。\n\n---\n\n## 迭代的方法\n\n开发过程不是一次就完美的。下面是三种最常用的迭代方式。\n\n1. **用截图反馈**\n\n拿到截图之后，直接描述你看到的问题：\n\n```Plain Text\n这是当前效果截图：[截图]\n敌机移动太快了，难度太高。\n飞船精灵图太小，看起来不显眼。\n请调整这两点，再截图给我看。\n```\n\n截图是最直接的反馈载体，比文字描述\"感觉哪里不对\"要精确得多。\n\n1. **视觉风格调整**\n\n```Plain Text\n背景太暗，看不清飞船。\n用 $imagegen 重新生成背景，要求：深蓝星空，加一些星云效果，亮度提高20%。\n把新 prompt 更新到 .prompts/background.md。\n```\n\n每次调整视觉资产，都让 agent 同步更新 `.prompts/` 里的记录，原因在下一节说明。\n\n1. **加新功能**\n\n```Plain Text\n在第3关加一个 Boss 敌机：\n- 体积是普通敌机的3倍\n- 有独立血条 UI\n- 被击中时有闪烁效果\n先更新 PLAN.md，再实现，用 Playwright 验证。\n```\n\n加新功能时，先让 agent 更新 `PLAN.md`，再开始实现。这样设计文档和代码始终保持同步。\n\n---\n\n## 一个实用技巧\n\n**把图片生成的 prompt 存起来。**\n\n用 `$imagegen` 生成资产时，一定要让 agent 把 prompt 存到 `.prompts/` 文件夹。原因很直接：游戏迭代时需要追加新资产，如果 prompt 丢了，新图和旧图风格对不上——飞船是像素风，新加的 Boss 变成写实风，画面会很割裂。\n\n> 小贴士：`.prompts/` 文件夹可以按资产类型组织，比如 `.prompts/ships.md`、`.prompts/backgrounds.md`，方便后期统一风格检查。\n\n有了存档的 prompt，重新生成或微调时只需要在原 prompt 上加一两个修饰词，而不是从头描述。",
            "charCount": 2660,
            "children": []
          },
          {
            "id": "KbcKdib1aoho0Gxgh6gcNw1ynYc",
            "title": "从零开发AI漫剧生成平台",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 9,
            "type": "article",
            "content": "# 从零开发AI漫剧生成平台\n\n本次演示， 从 0 开发一个 AI 漫剧生成平台\n\n以下是给到 AI 的提示词\n\n```Python\n做一个 AI 漫剧生成平台， 这是我大概的技术选型：\n使用 nextjs全栈开发， 数据库使用 sqlite 快速完成集成\n请你帮我完成技术选型， 生成一个文档我 check 一下\n```\n\n## 安装 Skills\n\n## 开启agent team模式\n\n我们根据 AI 的交互提示， 根据自己的需要选择，中途遇到需要修改的地方，直接在终端给他说就行\n\n### AI开发\n\n我们直接@刚刚生成的文件， 让 AI 帮我们开发\n\nAI 会帮我们生成一个很完整的执行计划\n\n这里 AI 会自动对他刚刚生成的 plan 进行 review。有不合理的地方，他会自己进行二次修改。\n\n修改完成后， 我们可以开始执行开发了， 这里我预留了一个模型可以在界面上配置的需求没做， 后面演示如何在已有项目上做功能迭代。\n\n加载`superpowers:subagent-driven-development`开始开发\n\n他会安装计划去完整整个项目的初始化和功能开发，过程中遇到我们需要确定的，就直接点就行。\n\n项目结构开发完成后， 他自动开始往我们的项目里面补功能， 比如，队列处理和数据库的集成\n\n前端页面开发\n\n使用 `superpowers skill` 开发有一个好处， 他每一次开发完一个功能会 commit 一次，这样即使 ai 把代码改坏了，我们也可以方便点回退\n\n这个过程我们只需要等待。全程用了将近 45 分钟， 初版系统就开发完成了\n\n### 运行测试\n\n启动就遇到个错误，不要慌， 修复他就好了\n\n修复方案也很简单，截图发送\n\n修复成功后，页面正常了\n\n发现 UI 非常的丑。接下来优化 UI 设计， 引入一个新的`skill`, 输入如下指令\n\n```Python\nUI 比较丑， 请你使用 ui-ux-pro-max 重新设计各个环节的 UI和交互逻辑， 补齐一下切换语言的地方\n```\n\n这一步也可以在最开始的指令中加入\n\n经过 3 轮优化， 改完后的样子\n\n## 项目迭代\n\n### 设置页开发\n\n上面说到， 模型配置现在是通过环境变量进行配置的。 我们要改成用户自己配置自己的 key。 c， 还是 字节 seedance api 和 google 的视频 API，图像生成模型也支持 openai 协议和 gemini 协议 用户可以添加多个模型供应商。 在生成剧本调用模型的地方，可以自己选择配置的模型。 这里我给的提示词是\n\n```Python\n现在我们对模型配置进行改造， 有一个设置页面， 点击进入配置模型，文本模型支持 openai 协议， gemini 协议， 图像模型支持 openai 协议， gemini 协议。 视频模型支持字节 seedance 协议个 google 协议。用户可以配置多个模型供应商，默认通过 /model/list api 获取模型， 获取失败的时候，用户可以自己填写 model_id, 将 key 保存在本地. 在使用模型的时候， 用户可以选择自己的勾选的模型。 请你计划整个开发流程，完成开发，界面的风格需要和现在的保持一致\n```\n\n模型对话功能补齐\n\n发现流程有一些问题， 我们来做一些调整\n\nAI 经过理解生成的执行计划\n\n图片生成 api 有问题\n\n分镜页面需要一个子流程, 流程逻辑是分镜描述生成必须-- 首尾帧生成(可跳过, 需要结合分镜描述和人物三维图生成) -- 视频生成（根据首尾帧图片 + 场景描述）生成视频, 每一个分镜都有单独生成的控制, 然后最上方都需要配置批量生成\n\nAI 优化后的页面\n\n优化一些细节\n\n### 功能迭代\n\n用户隔离\n\n模型拦截\n\nVeo 模型接入\n\n### 完整的系统截图",
            "charCount": 1693,
            "children": []
          },
          {
            "id": "IUzJdHvrvoGw5cxC5hTc1yJ6nSb",
            "title": "DeepDiagram AI智能AI可视化平台",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 10,
            "type": "article",
            "content": "# DeepDiagram AI，智能 AI 可视化平台\n\n### 🔀 流程图智能体 (Flowchart Agent)\n\n- 核心驱动: `React Flow`\n- 能力: 创建业务流程图，具有智能自动布局和自定义节点样式\n- 应用场景: 业务流程、逻辑流程、分步骤操作\n- 工作流: 交互式画布，支持拖拽编辑和高质量图像导出\n\n### 📊 数据图表智能体 (Data Chart Agent)\n\n> - 核心驱动: `Apache ECharts 6.0`\n> - 能力: 使用柱状图、折线图、饼图、仪表盘等多种图表可视化数据，配有现代动画效果\n> - 应用场景: 数据可视化、仪表盘、趋势分析\n> - 工作流: 分析数据或描述，生成丰富的交互式 ECharts 配置\n\n### ✏️ Draw.io 智能体\n\n> - 能力: 生成专业级云架构和网络拓扑图\n> - 应用场景: 云基础设施、系统架构、技术蓝图\n> - 工作流: 高级画布，具有自动居中和侧边栏隐藏功能，提供专注的绘图体验\n\n### 🧜 Mermaid 智能体\n\n> - 能力: 生成文本驱动的图表，包括序列图、甘特图、时间线、状态图、类图和 ER 图\n> - 应用场景: 技术文档、软件设计、项目规划\n> - 工作流: 原生交互式画布，支持自适应缩放、缩放/平移控制和高分辨率 SVG/PNG 导出\n\n### 🎨 信息图智能体 (Infographic Agent)\n\n- 能力: 使用声明式 DSL 语法创建专业的数字信息图、数据海报和视觉摘要\n- 应用场景: 数据叙事、视觉总结、创意演示\n- 工作流: 两阶段智能流水线：\n\n  > 1. 模板选择: LLM 分析用户意图，从 50+ 模板中选择最优模板（chart、compare、hierarchy、list、relation、sequence）\n  > 2. 代码生成: 基于模板特定的 Prompt 和语法规则生成精确的 DSL 代码\n\n## 🏗 系统架构\n\nDeepDiagram AI 使用 React 19 + FastAPI 架构，由 LangGraph 进行编排。每个专业智能体直接输出包含 XML 风格的 `<design_concept>` 和 `<code>` 标签的结构化内容，通过 SSE（服务器推送事件） 流式传输到前端，实现实时预览体验。\n\n### 前置条件\n\n- Python: 3.10+（推荐 3.13）\n- Node.js: v20+\n- Docker & Docker Compose: 推荐用于生产环境\n- API 密钥: OpenAI 兼容 API（OpenAI、DeepSeek 或自定义提供商）\n\n### 方案 1: 开发环境\n\n#### 后端设置\n\n```Python\ncd backend\nuv sync                # 通过 uv 安装依赖\nbash start_backend.sh  # 运行数据库迁移 + 启动 FastAPI 服务器\n```\n\n后端运行在 `http://localhost:8000`\n\n#### 前端设置\n\n```Python\ncd frontend\nnpm install\nnpm run dev\n```\n\n前端运行在 `http://localhost:5173`\n\n### 方案 2: Docker 部署（推荐）\n\n#### 配置\n\n在项目根目录创建 `.env` 文件：\n\n```Bash\n# LLM 配置\nOPENAI_API_KEY=sk-your-openai-key\nOPENAI_BASE_URL=https://api.openai.com/v1\nMODEL_ID=claude-sonnet-3.7\n\n# 备选: DeepSeek\nDEEPSEEK_API_KEY=sk-your-deepseek-key\nDEEPSEEK_BASE_URL=https://api.deepseek.com\n\n# 数据库（Docker Compose 自动配置）\nDATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/deepdiagram\n\n# 可选: 思维过程详细程度（concise/normal/verbose）\nTHINKING_VERBOSITY=normal\n```\n\n#### 启动\n\ndocker-compose up -d\n\n服务：\n\n- 前端: http://localhost（Nginx 80 端口）\n- 后端 API: [http://localhost/api](http://localhost/api%EF%BC%88Nginx)[（Nginx](http://localhost/api%EF%BC%88Nginx) 代理）\n- 数据库: PostgreSQL 5432 端口（内部）\n\n#### 验证部署\n\n```Python\ndocker-compose ps               # 检查运行中的服务\ndocker-compose logs -f backend  # 查看后端日志\n```\n\n### 方案 3: 自定义 LLM 提供商\n\nDeepDiagram 支持任何 OpenAI 兼容的 API 端点。通过 `.env` 配置：\n\n```Python\nOPENAI_BASE_URL=https://your-custom-endpoint.com/v1\nOPENAI_API_KEY=your-api-key\nMODEL_ID=your-model-name\n```\n\n或在 UI 中交互式配置：\n\n1. 点击右上角的设置图标\n2. 添加新的模型配置，包括名称、Base URL、Model ID 和 API Key\n3. 从下拉菜单中选择您的自定义模型",
            "charCount": 2458,
            "children": []
          },
          {
            "id": "OigbdrzIloAW17xCUGXcLiCIn2g",
            "title": "基于Next.js的AI助手应用",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 11,
            "type": "article",
            "content": "# 基于 Next.js 的 AI 助手应用\n\n### 项目结构\n\n```SQL\nsrc/\n  app/\n    page.tsx                    -- 主页面（对话界面）\n    api/\n      chat/                     -- AI 对话 API\n      db/                       -- 数据库 CRUD API\n        conversations/          -- 对话增删改查\n        settings/               -- 设置读写\n      settings/                 -- 环境变量配置 API\n      skills/                   -- Skill 列表/详情\n      skills-execute/           -- Skill 脚本执行\n      files-write/              -- 文件写入\n  components/                   -- UI 组件\n  providers/\n    AppProvider.tsx              -- 全局状态管理（Context + DB 持久化）\n  lib/\n    db/                         -- 数据库抽象层\n    skills-reader.ts            -- Skill 目录读取\n    skill-parser.ts             -- SKILL.md 解析\n    skill-executor.ts           -- 脚本执行器\n  types/\n    index.ts                    -- TypeScript 类型定义\n  hooks/                        -- React Hooks\n```\n\n### 使用预构建镜像\n\n```JavaScript\ndocker pull twwch/next-chat-skills:latest\n\ndocker run -d -p 3000:3000 \\\n  -e OPENAI_API_KEY=your-api-key \\\n  -e OPENAI_BASE_URL=https://api.openai.com/v1 \\\n  -e OPENAI_MODEL=gpt-4o \\\n  -e STORAGE_TYPE=sqlite \\\n  -v chat-skills-data:/app/data \\\n  -v ~/.claude/skills:/home/nextjs/.claude/skills:ro \\\n  twwch/next-chat-skills:latest\n```\n\n## 项目运行Demo\n\n### 安装依赖\n\n```Python\nnpm install\n```\n\n### 配置环境变量\n\n复制 `.env.local.example` 或手动创建 `.env.local`：\n\n```Shell\n# AI 模型配置\nOPENAI_API_KEY=your-api-key\nOPENAI_BASE_URL=https://api.openai.com/v1\nOPENAI_MODEL=gpt-4o\nSKILLS_DIR=~/.claude/skills\n\n# 存储配置：'sqlite' 或 'postgresql'\nSTORAGE_TYPE=sqlite\n\n# SQLite（STORAGE_TYPE=sqlite 时生效）\nSQLITE_PATH=./data/chat-skills.db\n\n# PostgreSQL（STORAGE_TYPE=postgresql 时生效）\n# DATABASE_URL=postgresql://user:password@localhost:5432/chatskills\n```\n\n### 启动开发服务器\n\n```Python\nnpm run dev\n```\n\n## 数据存储\n\n应用通过抽象的 `StorageProvider` 接口支持两种数据库后端，通过 `STORAGE_TYPE` 环境变量切换：\n\n### SQLite（默认）\n\n- 零配置，开箱即用\n- 数据存储在 `./data/chat-skills.db`（可通过 `SQLITE_PATH` 自定义路径）\n- 数据库文件已在 `.gitignore` 中排除，不会上传到 GitHub\n- 适合本地开发和单机部署\n\n### PostgreSQL\n\n- 需要设置 `STORAGE_TYPE=postgresql` 和 `DATABASE_URL`\n- 适合多实例部署和生产环境\n- 示例连接字符串：`postgresql://user:password@``localhost:5432/chatskills`\n\n### 存储架构\n\n```Python\nsrc/lib/db/\n  storage.ts          -- StorageProvider 抽象接口\n  schema-sqlite.ts    -- SQLite 表结构定义 (Drizzle)\n  schema-pg.ts        -- PostgreSQL 表结构定义 (Drizzle)\n  sqlite-storage.ts   -- SQLite 实现\n  pg-storage.ts       -- PostgreSQL 实现\n  index.ts            -- 工厂函数，根据 STORAGE_TYPE 选择后端\n```\n\n应用启动时自动创建所需的数据库表，无需手动执行迁移。\n\n## 项目结构\n\n```SQL\nsrc/\n  app/\n    page.tsx                    -- 主页面（对话界面）\n    api/\n      chat/                     -- AI 对话 API\n      db/                       -- 数据库 CRUD API\n        conversations/          -- 对话增删改查\n        settings/               -- 设置读写\n      settings/                 -- 环境变量配置 API\n      skills/                   -- Skill 列表/详情\n      skills-execute/           -- Skill 脚本执行\n      files-write/              -- 文件写入\n  components/                   -- UI 组件\n  providers/\n    AppProvider.tsx              -- 全局状态管理（Context + DB 持久化）\n  lib/\n    db/                         -- 数据库抽象层\n    skills-reader.ts            -- Skill 目录读取\n    skill-parser.ts             -- SKILL.md 解析\n    skill-executor.ts           -- 脚本执行器\n  types/\n    index.ts                    -- TypeScript 类型定义\n  hooks/                        -- React Hooks\n```\n\n## Docker 部署\n\n镜像内置 Node.js 20 + Python 3 运行环境，支持 Skills 脚本执行。\n\n### 使用预构建镜像\n\n```JavaScript\ndocker pull twwch/next-chat-skills:latest\n\ndocker run -d -p 3000:3000 \\\n  -e OPENAI_API_KEY=your-api-key \\\n  -e OPENAI_BASE_URL=https://api.openai.com/v1 \\\n  -e OPENAI_MODEL=gpt-4o \\\n  -e STORAGE_TYPE=sqlite \\\n  -v chat-skills-data:/app/data \\\n  -v ~/.claude/skills:/home/nextjs/.claude/skills:ro \\\n  twwch/next-chat-skills:latest\n```\n\n### 使用 PostgreSQL\n\n```Python\ndocker run -d -p 3000:3000 \\\n  -e OPENAI_API_KEY=your-api-key \\\n  -e STORAGE_TYPE=postgresql \\\n  -e DATABASE_URL=postgresql://user:pass@host:5432/chatskills \\\n  -v ~/.claude/skills:/home/nextjs/.claude/skills:ro \\\n  twwch/next-chat-skills:latest\n```\n\n### 本地构建\n\n```Python\ndocker build -t next-chat-skills .\ndocker run -d -p 3000:3000 -e OPENAI_API_KEY=your-key next-chat-skills\n```\n\n### CI/CD\n\n项目配置了 GitHub Actions，推送到 `main` 分支或打 `v*` tag 时自动构建并推送到 DockerHub。\n\n需要在 GitHub repo Settings → Secrets 中配置：\n\n- `DOCKERHUB_USERNAME`\n- `DOCKERHUB_TOKEN`\n\n## 可用脚本\n\n```Python\nnpm run dev       # 启动开发服务器\nnpm run build     # 构建生产版本\nnpm run start     # 启动生产服务器\nnpm run lint      # 代码检查\n```",
            "charCount": 4430,
            "children": []
          },
          {
            "id": "XMjNdYULLoXvSOxJOO0c673NnJT",
            "title": "从零搭建一套完整的进销存系统",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 12,
            "type": "article",
            "content": "一套完整进销存系统，部署在云服务器上，浏览器打开就能用：\n\n---\n\n## 明确业务场景\n\n{{CALLOUT|🫡}}\n\n**不是上来就让 AI 写代码，而是先把业务想清楚：**\n> - 单店使用（但预留多店扩展）\n> - 客户约2000家（下游美发门店为主）\n> - 商品200个SKU，覆盖染发/烫发/洗发水/护理/工具\n> - 赊账非常重要，很多客户月结\n> - 需要打印送货单\n> - 价格体系：进价 + 零售价 + 会员价\n\n{{/CALLOUT}}\n\n## 写了一份 CLAUDE.md 项目规范\n\n{{CALLOUT|🫡}}\n\n里面包含：\n> 完整的项目目录结构16 张数据库表的设计要点API 规范（统一响应格式、分页、认证）\n>\n> 前端规范（用什么组件库、什么状态管理）\n>\n> **不要做的事情**（不做员工考勤、不做在线支付对接、不用 Redux）\n\n{{/CALLOUT}}\n\n---\n\n## 第二阶段：搭服务器（约0.5小时）\n\n> 是的，TA有后端服务和数据库😄\n\n我租了一台腾讯云轻量应用服务器（4核4G，Ubuntu 24.04，这个是之前养虾买的，新用户优惠 79 元/年），配置了：Docker + Docker ComposePostgreSQL 15 数据库Redis 7 缓存Nginx 反向代理自动备份脚本（每天凌晨3点自动备份数据库）这个过程也是边问 AI 边操作。AI 给我的是分段的命令，我一段一段粘贴执行，遇到问题就把报错信息贴回去让它帮我排查。遇到了不少坑：坑1：Docker 官方源被墙安装 Docker 时，curl -fsSL https://get.docker.com | sh 直接超时，报错 Connection reset by peer。AI 马上给了替代方案：apt install docker.io。坑2：Docker Hub*()* 拉不了镜像启动服务时 Nginx 镜像拉不下来，报错 request canceled while waiting for connection。需要配置国内镜像加速器，加了几个镜像源后顺利拉取。坑3：SSH 连不上服务器腾讯云轻量服务器默认只允许密钥登录，用密码怎么都连不上（Permission denied）。折腾了好一阵，最后用了 WebShell（腾讯云控制台自带的在线终端）完成所有操作，后来才在 WebShell 里手动开启了密码登录。这些坑如果是有经验的开发者可能5分钟就解决了，但对我这种 Linux 命令都忘光了的人来说，每个都要摸索一阵。**好在 AI 的排查能力很强**——贴上报错信息，它基本都能给出正确的解决方案，甚至会给你 A/B/C 三个方案让你选。\n\n---\n\n## 第三阶段：分阶段开发（约6.5小时）\n\n这是核心阶段。我把整个开发拆成了**10 个阶段**，每个阶段一个 Prompt：\n\n> 这个阶段干的最多的是 选y/n\n\n> 阶段1：项目初始化 + 数据库16张表 + 登录认证\n>\n> 阶段2：商品管理 + 分类树 + 供应商管理\n>\n> 阶段3：入库 + 出库 + 库存（含批次管理）\n>\n> 阶段4：会员 + 开卡 + 充值 + 赊账\n>\n> 阶段5：收银台 POS（最核心的页面）\n>\n> 阶段6：收银记录 + 订单管理 + 退款\n>\n> 阶段7：Dashboard*()* + 6种报表\n>\n> 阶段8：打印 + 系统设置 + 操作日志阶段9：自动化测试阶段10：端到端验收\n\n## 关键策略一：分阶段确认\n\n一开始我想让 AI 一口气全写完，但和 AI 讨论后决定改成**每个阶段完成后暂停**——我启动前后端在浏览器里看效果，不满意就具体描述让它改，确认 OK 再进入下一阶段。每个阶段的 Prompt 末尾都会加一句：\n\n> 完成后告诉我实现了哪些页面和功能，等我确认后再进入下一阶段。不要自行开始下一阶段。\n\n这样每个环节我都在把控，不会偏离预期太远。比如阶段1完成后我发现三个问题：出入库管理被拆成了三个独立菜单，我想要合并成一个父菜单收银台点击后跳出新标签页，我要的是当前窗口切换全屏布局充值页面太简陋，缺少快捷金额按钮和最近查询记录反馈越具体效果越好：❌ 不好的反馈：\"充值页面不好看，改一下\"✅ 好的反馈：\"充值页面需要：1. 顶部搜索栏（手机号/卡号/姓名）2. 快捷金额按钮行：¥100/¥200/¥500/¥1000/¥2000/¥50003. 赠送规则显示（如\"充500送50\"）4. 下方最近查询记录列表（时间+手机号+姓名+[去充值]按钮）\"\n\n## 关键策略二：每个模块自测再交给我验收\n\n从阶段3开始，我在每个 Prompt 末尾加了详细的**自测要求**——让 Claude Code 写完代码后自己跑一遍完整测试，全部通过了再告诉我。自测包含 5 个层面：① TypeScript 编译检查Bash\n\n-\n-\n\n```Plain Text\ncd packages/server && npx tsc --noEmit后端cd packages/web && npx tsc --noEmit     # 前端\n```\n\n确保没有类型错误。② 后端启动测试确保服务能正常启动、数据库能连接、表能自动创建。③ API 接口测试（用 curl）比如阶段3（库存管理）的自测，AI 需要自己执行：登录获取 token创建入库单 → 确认入库检查库存是否增加检查批次是否创建检查库存流水是否记录如果某个接口返回错误，AI 自己修复代码后重新测试。④ 前端页面加载检查启动前端，确认每个页面都能正常打开、没有控制台报错。⑤ 完整业务流程验证比如阶段5（收银台）的自测流程：选商品 → 选会员 → 结账 → 多种支付方式 → 检查库存减少 → 检查会员消费增加要求 AI 把自测结果整理成清单：自测1 TypeScript编译：✅自测2 后端启动：✅自测3 创建入库单：✅自测4 确认入库：✅自测5 库存检查：✅ (100件)自测6 批次检查：✅ (1个批次)自测7 前端页面：✅自测8 完整流程：✅**任何自测项失败，AI 自行修复后重新测试，全部通过才告诉我。**这大大减少了我的排查时间——等它告诉我完成了，我看到的就是一个基本能跑的模块。\n\n## 关键策略三：验收标准前置\n\n开发之前我就创建了一份 ACCEPTANCE.md 验收标准文件，列出了每个页面的关键检查点。这样我验收的时候不会遗漏，也可以把这份清单共享给帮我测试的朋友。429 限流开发过程中遇到了好几次 API 限流（429 错误），这是因为 Claude Code 短时间内发了太多请求。它会自动重试，等 1-3 分钟一般就恢复了。如果持续失败，就等 5 分钟，然后输入\"继续刚才的工作\"。\n\n---\n\n## 第四阶段：部署上线（约1小时）\n\n开发完成后，要把系统部署到服务器上让别人也能访问。流程是：Mac 上构建前端和后端（pnpm build）打包成 tar.gz 压缩文件通过腾讯云 WebShell 上传到服务器解压、安装依赖、配置环境变量用 PM2 启动后端（进程管理器，崩溃自动重启、开机自启）配置 Nginx 反向代理浏览器打开服务器 IP 就能用了这里又踩了几个坑：坑1：前端文件没解压到正确目录Nginx Docker 容器挂载的路径和我实际解压的路径不一致，导致显示的还是之前配置服务器时的占位页面（\"等待前端应用部署\"）。检查了 docker-compose.yml 的挂载配置才发现问题。坑2：后端连不上数据库PM2 启动后端后一直报 Unable to connect to the database。最开始以为是密码不对，但用 psql 命令直连数据库是通的。排查了好一会儿，最终发现错误信息里有一句关键的话：client password must be a string。深入检查发现是后端代码里写死了读取 ../../.env.development 这个相对路径，但在服务器上这个路径指向了一个不存在的位置，导致密码读出来是 undefined。在正确的位置创建了环境变量文件后，后端顺利启动 🎉\n\n---\n\n# 10个小时的时间分配\n\n{{SHEET|UFpRsIJIehmeMWtxU9zcXGmSnog__WWJxcL}}\n\n没错，**我真正动手（脑）的时间大概只有1小时**。剩下的9个小时，是 Claude Code 在写代码、装依赖、跑测试、修 bug。我做的事情主要是：复制粘贴 Prompt、看浏览器效果、描述修改意见、粘贴报错信息。\n\n---\n\n# 一些真实感受\n\n## Vibe Coding 真的能做出东西吗？\n\n能。但有前提条件：**你必须能把需求说清楚**。AI 不会读心，你描述得越模糊，做出来的东西偏差越大。**你需要有耐心**。不是一次就能搞定的，需要反复沟通、看效果、提修改、再验证。**你需要愿意学一点点基础知识**。比如终端怎么用、什么是前端后端、服务器怎么登录。不需要精通，但要知道基本概念。\n\n## AI 做得好的环节\n\n**写业务代码**：给它明确的需求，它写出来的代码质量还不错，16张数据库表、十几个 API 模块、十几个前端页面，基本一次成型**排查报错**：贴上错误信息，它基本都能定位原因并给出修复方案**自测自修**：让它写完后自己测试，发现问题自己修，这个循环非常高效**生成标准化内容**：数据库表结构、API 接口、Docker 配置、Nginx 配置、备份脚本，又快又好\n\n## 还需要人来做的环节\n\n**需求决策**：赊账要不要月结？折扣怎么算？批次管理要不要？这些业务决策 AI 会问你，但不会替你做**UI 审美**：AI 做出来的页面\"能用\"，但不一定符合你的审美预期，需要你提具体修改意见（我这个需求就1-2个人凑合用就行）**部署运维**：服务器配置、端口开放、防火墙、文件路径，这些环境差异大，AI 给的方案不一定一次就对，需要来回调试**安全意识**：推代码到 GitHub 之前要检查有没有密码、IP 泄露，AI 不会主动提醒你\n\n# 花了多少钱？\n\n腾讯云轻量服务器：79 元/年（新用户优惠，4核4G，日常够用）Claude Pro 订阅：这个代码量和过程大概是100左右吧域名（可选）：约 ¥55/年总计：**首年不到 300 块**\n\n---\n\n# 对 Vibe Coding 的冷思考\n\n写到这里，可能会给人一种错觉：AI 什么都能干，很多人要失业了。但实际做完这个项目，我反而对**专业开发者**多了一份敬畏。做个 demo 和做个产品，完全是两回事。我这个系统，作为一个 demo 或者小范围使用的工具，已经够用了。但如果要真正商业化运营——哪怕只是卖给几十个客户收费使用——我能想到的问题就一大堆：**稳定性**：后端崩溃了 PM2 能自动重启，但数据一致性呢？两个人同时操作同一个库存会不会出问题？高并发下数据库扛得住吗？**安全性**：SQL 注入防住了吗？XSS 呢？用户权限真的隔离了吗？密码加密强度够不够？**数据安全**：备份脚本跑着，但恢复流程测过吗？数据丢了能不能恢复到指定时间点？**可维护性**：代码是 AI 写的，我自己看不懂——出了 bug 谁来修？AI 能修，但它需要完整的上下文，复杂的问题它也会犯错**合规性**：存了客户手机号和消费记录，隐私保护做了吗？**升级迭代**：客户提了新需求，在现有架构上改容易吗？会不会改一个功能破坏另一个？**客服支持**：客户用着用着遇到问题了，谁来响应？这些问题，每一个都需要**专业的人**花大量时间去思考和解决。这不是写几个 Prompt 就能搞定的。所以我目前觉得：\n\n> **Vibe Coding 非常适合做 MVP / demo / 内部工具 / 个人项目。** 快速验证想法，成本极低，效率极高。\n>\n> **但如果要商业化交付，别人吃饭的本事还是要心存敬畏。** 代码能跑和代码能卖，中间隔着的不只是技术，还有稳定性、安全性、可持续性——而这些恰恰需要更多\"人工\"来保障。\n\nAI 降低了从 0 到 1 的门槛，但从 1 到 100 的路上，专业团队的价值不降反升。\n\n> 当然以目前的速度，可能这个过程也会很快就都能有解法。\n\n---\n\n# 给想尝试的人几条建议\n\n## 从需求出发，不从技术出发\n\n不要一上来就想\"我要用 React 还是 Vue\"，先想清楚你到底要做什么、解决什么问题、有哪些核心功能。技术选型可以让 AI 帮你决定。\n\n## 写好项目规范文件\n\n花半小时写一份详细的 CLAUDE.md，包含业务背景、功能清单、数据结构、**不要做什么**。这份文件的质量直接决定了 AI 输出的质量。\n\n## 分阶段推进，每步确认\n\n千万不要想一次搞定所有功能。拆成小阶段，做完一个看一个，确认没问题再继续。返工成本远大于多确认几次的成本。Claude有auto code模式，也有agent，可以大大减少人的参与，但作为初学者，这个步骤有助于边做边学边理解。\n\n## 让 AI 自测\n\n每个阶段完成后，要求 AI 自己跑编译检查、接口测试、完整流程验证。失败了自己修，全通过了再给你看。这能省掉你大量排查时间。\n\n## 遇到报错不要慌\n\n把报错信息原封不动贴给 AI，80% 的情况它都能帮你解决。剩下 20% 可能需要把更多上下文信息给它（比如日志、配置文件内容）。",
            "charCount": 5584,
            "children": []
          },
          {
            "id": "UpQwdPnkoo9riox1hNLcV5ewnqf",
            "title": "订餐系统产品设计与前端实现",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 13,
            "type": "article",
            "content": "这是一个**从 0 到 1 的完整产品实战**：围绕一套面向午餐场景的在线订餐系统，走完了竞品研究、产品方案、PRD、交付评审、原型输入、前端开发直到上线部署的全过程。下面 7 篇子文档按真实推进顺序组织，建议依次阅读。\n\n{{CALLOUT|▫️}}\n**最终产物已上线**，可直接体验完整下单链路：{{LINK|在线演示|https://food.19547452220.xyz/}}\n{{/CALLOUT}}\n\n## 推荐阅读顺序\n\n1. **竞品分析与体验研究**——先看清市场上同类点餐产品怎么做、目标用户是谁、核心功能模块有哪些。\n2. **产品方案**——定业务流程、页面结构、角色与功能边界。\n3. **订餐系统 PRD**——把方案落成可交付的需求文档，含下单与取消退款等核心流程。\n4. **开发前评审与交付清单**——开发前的评审项与验收口径，避免边做边返工。\n5. **原型生成输入稿**——把产品文档转成可直接喂给原型生成工具的结构化说明。\n6. **制作说明**——开发过程中的实现要点与工程记录。\n7. **产品设计与前端实现**——最终在线部署版本、用到的可复用 Skill 与项目产出物清单。\n\n## 这条链路覆盖的能力\n\n- 需求与竞品：目标用户、功能模块、体验研究结论；\n- 产品与流程：业务主流程、取消退款分支、页面与状态；\n- 原型与设计：从文档到可生成设计稿的输入稿；\n- 前端与部署：页面实现、在线部署与可访问的演示环境。\n\n可以把它当成一个可套用的模板：**先研究、再方案、再 PRD、评审后才进入原型与开发**，每一步都有可继续传递给下一环节的文档。\n",
            "charCount": 237,
            "children": [
              {
                "id": "GM2jd2PlGo27Z0x4WshctePgnv1",
                "title": "订餐系统-开发前评审与交付清单",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1401,
                "type": "article",
                "content": "# 开发前评审与交付清单\n\n## 文档说明\n\n{{CALLOUT|👍}}\n\n- 文档日期：2026-04-17\n- 适用阶段：需求评审完成后，研发启动前\n- 目标：把“可以讨论”收敛为“可以开发”\n\n{{/CALLOUT}}\n\n## 评审会清单\n\n### 2.1 需求对齐会\n\n- 参与角色：产品、业务方、运营\n- 目标：确认项目背景、目标、非目标\n- 产出：需求口径统一\n\n### 2.2 方案评审会\n\n- 参与角色：产品、设计、研发、测试、运营\n- 目标：确认流程、功能范围、页面方案、业务规则\n- 产出：方案评审结论\n\n### 2.3 技术评审会\n\n- 参与角色：产品、后端、前端、测试、技术负责人\n- 目标：确认技术实现范围、接口边界、状态机设计、支付退款方案\n- 产出：技术实现拆解和排期依据\n\n### 2.4 数据与财务规则评审会\n\n- 参与角色：产品、运营、财务、后端\n- 目标：确认导出口径、补贴口径、退款口径、对账口径\n- 产出：数据口径锁定\n\n### 2.5 上线前启动会\n\n- 参与角色：产品、研发、测试、运营\n- 目标：确认版本范围、验收标准、测试策略\n- 产出：启动清单和里程碑\n\n## 锁范围、锁规则、锁验收\n\n### 4.1 锁范围\n\n#### 一期范围\n\n1. 午餐餐次\n2. 员工端下单支付闭环\n3. 商家端接单出餐闭环\n4. 取消退款闭环\n5. 后台查询导出闭环\n\n#### 一期不做\n\n1. 会员体系\n2. 优惠券中心\n3. 骑手调度\n4. 多餐次复杂排班\n5. 发票与税务复杂流程\n\n### 4.2 锁规则\n\n1. 截单时间后不可下单\n2. 支付成功后扣减库存\n3. 待支付超时自动关闭\n4. 商家拒单自动退款\n5. 已出餐默认不可线上取消\n6. 导出按日期、餐次、商家、状态筛选\n\n### 4.3 锁验收\n\n1. 主流程可跑通\n2. 异常流程有提示且不死链\n3. 状态流转与规则一致\n4. 导出字段与财务口径一致\n\n## 研发可直接启动的交付清单\n\n### 6.1 产品交付\n\n1. 产品方案文档\n2. PRD 文档\n3. 业务流程图\n4. 状态流转说明\n5. 页面清单\n6. 原型草图或低保真说明\n\n### 6.2 设计交付\n\n1. 页面线框图\n2. 核心状态页\n3. 异常提示文案\n4. 交互说明\n\n### 6.3 研发交付前置\n\n1. 接口清单\n2. 数据表初稿\n3. 状态机定义\n4. 支付退款联调方案\n5. 导出文件字段定义\n\n### 6.4 测试交付前置\n\n1. 验收标准\n2. 核心测试场景\n3. 异常测试场景\n4. 联调清单\n\n## 建议的启动顺序\n\n1. 先锁业务规则，再出高保真，不要反过来。\n2. 先确定订单状态机、库存规则、取消退款规则，再拆接口。\n3. 先做 P0 主流程联调，再补后台体验优化。\n\n## 附：研发启动准入标准\n\n- PRD 已评审\n- 范围已锁定\n- 关键规则已签字确认\n- 验收口径已明确\n- 支付和退款方案已明确\n- 导出口径已明确",
                "charCount": 1261,
                "children": []
              },
              {
                "id": "Y1lIdaAHYoPTfvxu1Uscdz1Pnr8",
                "title": "订餐系统-竞品分析与体验研究",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1402,
                "type": "article",
                "content": "# 竞品分析与体验研究\n\n## 文档说明\n\n{{CALLOUT|▫️}}\n\n- 分析日期：2026-04-17\n- 分析模式：多品对比，深度分析\n- 我方产品：订餐系统一期\n- 默认场景：企业内部员工午餐订餐系统\n- 目的：为产品方案、业务规则和 PRD 提供前置输入\n\n{{/CALLOUT}}\n\n## 分析范围与假设\n\n### 2.1 竞品名单\n\n{{CALLOUT|▫️}}\n\n1. 美团外卖\n2. 饿了么\n3. 美餐\n4. 客如云\n\n{{/CALLOUT}}\n\n### 2.2 为什么选这 4 个\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__vu8WMY}}\n\n### 2.3 关键假设\n\n1. 我方一期不做开放平台，不做骑手调度，不做复杂会员营销。\n2. 我方一期聚焦工作日午餐，不扩展早餐、晚餐、夜宵和多城市复杂履约。\n3. 我方一期支持员工下单支付、商家接单出餐、取消退款、后台订单查看与导出。\n\n## 行业与场景判断\n\n### 3.1 行业现状\n\n餐饮行业整体规模大，数字化已从“前台点餐”扩展到“订单状态、库存、支付、履约、售后、对账”的完整闭环。公开资料显示，大众外卖平台已把 C 端链路优化到极致，而企业团餐和餐饮 SaaS 正在把这种能力迁移到更计划化、更规则化的场景。\n\n### 3.2 本项目与大众外卖的区别\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__pFtETO}}\n\n### 3.3 本项目的核心判断\n\n- 下单体验应借鉴外卖平台。\n- 业务规则应借鉴企业团餐。\n- 门店/商家操作效率应借鉴餐饮 SaaS。\n\n## 竞品概览\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__U5eV0z}}\n\n## 分竞品分析\n\n### 5.1 美团外卖\n\n### 产品定位\n\n面向大众用户的高频即时餐饮消费平台，重点解决“快速找餐、快速下单、快速履约”。\n\n### 目标用户\n\n- C 端用户\n- 餐饮商家\n- 配送体系\n\n### 核心功能模块\n\n1. 首页/频道页\n2. 商家列表与筛选\n3. 菜单与商品详情\n4. 购物车\n5. 提交订单与在线支付\n6. 配送进度追踪\n7. 订单列表与订单详情\n8. 售后、取消、退款\n\n### 下单主流程\n\n用户进入首页后，以“找商家/找菜”为入口，快速完成选品、加购、结算、支付。\n\n### 支付流程\n\n支付是下单主链路中的硬步骤，支付后系统强依赖订单状态同步和配送进度展示。\n\n### 订单管理流程\n\n订单从“待支付/已支付”进入商家确认，再进入备餐、配送、完成，并通过订单详情页向用户持续反馈状态。\n\n### 退款/取消逻辑\n\n公开 FAQ 可见，美团将取消与退款做成标准化售后问题，并明确退款原路退回、不同支付方式到账时效不同。\n\n### 商家/后台处理流程\n\n商家侧核心是接单、备餐、出餐、配送协同和异常处理；平台侧重点是状态同步和消费者通知。\n\n### 值得借鉴的体验点\n\n1. 购物车浮层和结算路径极短。\n2. 状态透明，用户能持续知道订单“现在在哪一步”。\n3. 常见售后场景入口清晰。\n\n### 不建议照搬的点\n\n1. 红包、补贴、会员、满减等大促玩法。\n2. 多层平台生态和骑手调度链路。\n3. 先找商家再选菜的路径不适合企业固定餐次订餐。\n\n### 5.2 饿了么\n\n### 产品定位\n\n同样是平台型即时外卖产品，但从开放平台资料可以看到其状态建模和商家处理机制较成熟。\n\n### 目标用户\n\n- C 端用户\n- 商家\n- 配送组织\n\n### 核心功能模块\n\n1. 商品与菜单浏览\n2. 购物车\n3. 下单与支付\n4. 商家接单/拒单\n5. 配送状态同步\n6. 退款/退单处理\n\n### 下单主流程\n\n以高效率的选餐、加购、结算、支付为核心，支付后通过标准消息机制驱动后续流程。\n\n### 支付流程\n\n支付成功后进入订单处理流，系统与商家、配送状态有较强的同步关系。\n\n### 订单管理流程\n\n开放文档可见其状态机覆盖新订单、配送、完成和退单等多个阶段，适合借鉴系统状态流转。\n\n### 退款/取消逻辑\n\n强调售后流程的标准化和状态回传，适合作为我方退款状态机设计参考。\n\n### 商家/后台处理流程\n\n商家端通过标准消息处理新订单、确认、拒单和异常；后台则承接状态同步与售后回传。\n\n### 值得借鉴的体验点\n\n1. 状态模型完整。\n2. 异常状态可配置、可回传。\n3. 商家处理与系统消息机制清晰。\n\n### 不建议照搬的点\n\n1. 直接复制复杂状态码体系给普通员工用户。\n2. 一期把系统做成开放平台式的集成产品。\n\n### 5.3 美餐\n\n### 产品定位\n\n企业餐饮消费与管理平台，是四个竞品中与我方场景最接近的参考对象。\n\n### 目标用户\n\n- 企业员工\n- 行政/HR/福利管理者\n- 餐饮供应商\n\n### 核心功能模块\n\n1. 企业订餐\n2. 餐补/福利管理\n3. 配送/自取/智能取餐\n4. 菜单与供应管理\n5. 后台管理与对账\n\n### 下单主流程\n\n更接近“选餐次 -> 选菜 -> 下单 -> 支付/补贴抵扣 -> 备餐 -> 取餐/配送 -> 完成”。\n\n### 支付流程\n\n支付不只是个人支付，还可能叠加企业补贴、预算控制和账单结算。\n\n### 订单管理流程\n\n订单管理更强调餐次维度、企业维度和对账维度，而不仅是消费者个人视角。\n\n### 退款/取消逻辑\n\n虽然公开页面没有完全展开，但从企业场景可推断其取消退款会与截单时间、备餐状态和企业结算规则强关联。\n\n### 商家/后台处理流程\n\n后台重点不在流量，而在供应组织、订单汇总、预算控制、导出与对账。\n\n### 值得借鉴的体验点\n\n1. 以企业用餐场景组织产品能力。\n2. 支持多种取餐方式。\n3. 企业管理视角完整，适合沉淀业务规则。\n\n### 不建议照搬的点\n\n1. 一期就引入过重的企业组织、硬件柜机和供应链能力。\n2. 直接对标大客户级复杂配置能力。\n\n### 5.4 客如云\n\n### 产品定位\n\n餐饮门店数字化 SaaS，强调门店经营效率和轻量数字化点餐能力。\n\n### 目标用户\n\n- 顾客\n- 餐饮商家/门店\n\n### 核心功能模块\n\n1. 菜单管理\n2. 扫码/自助点餐\n3. 购物车与收银支付\n4. 订单管理\n5. 门店经营管理\n\n### 下单主流程\n\n更像“小程序点餐”：进入页面 -> 选品 -> 购物车 -> 结算 -> 支付 -> 门店处理 -> 取餐。\n\n### 支付流程\n\n支付与收银紧密耦合，重在效率和门店确认。\n\n### 订单管理流程\n\n门店端围绕新订单、制作、完成构建高效操作路径。\n\n### 退款/取消逻辑\n\n可支持，但不是其对外最突出的差异化卖点。\n\n### 商家/后台处理流程\n\n重门店效率、商品管理和经营管理。\n\n### 值得借鉴的体验点\n\n1. 菜单页信息架构清晰。\n2. 商家/门店操作路径简洁。\n3. 适合参考小程序式前台体验。\n\n### 不建议照搬的点\n\n1. 堂食桌台和门店经营逻辑。\n2. 过重的会员营销体系。\n\n## 关键流程对比\n\n### 6.1 下单主流程对比\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__llDtpk}}\n\n### 6.2 退款/取消逻辑对比\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__bUw48J}}\n\n### 6.3 商家/后台处理流程对比\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__sitkiV}}\n\n## 体验研究结论\n\n### 7.1 值得借鉴的体验点\n\n1. 首页明确展示“当前可订餐次”和“距离截单剩余时间”。\n2. 菜品卡片直接展示价格、库存、售罄状态和快捷加购。\n3. 购物车始终悬浮展示数量、金额和去结算按钮。\n4. 提交订单页提前暴露关键规则：\n\n   - 取餐方式\n   - 截单时间\n   - 取消规则\n   - 支付超时规则\n5. 订单详情页使用时间线展示状态流转。\n6. 对异常场景给出明确下一步动作，而不是只报错。\n\n### 7.2 不建议照搬的点\n\n1. 外卖平台复杂促销体系。\n2. 过重的即时物流能力。\n3. 为多城市开放市场设计的庞大后台。\n4. 堂食桌台、排队、叫号等门店能力。\n\n## 对订餐系统一期产品方案的启发与建议\n\n### 8.1 一期产品定位建议\n\n把产品定位为“企业内部员工午餐订餐系统”，而不是“企业版外卖平台”。\n\n### 8.2 一期必须做的能力\n\n{{SHEET|ELTusqZ5qhfFrPtoOCmcKWy0nAf__KXUpci}}\n\n### 8.3 一期明确不做\n\n1. 多商家开放入驻平台\n2. 复杂营销中心\n3. 骑手调度\n4. 大而全会员系统\n5. 发票、税务、供应链结算全量能力",
                "charCount": 3700,
                "children": []
              },
              {
                "id": "HLPjdgYGhoyJyzxb9QvcbfLqn2e",
                "title": "订餐系统PRD",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1403,
                "type": "article",
                "content": "# 订餐系统 PRD\n\n## 文档信息\n\n{{SHEET|FZB3sfjqHhTBIItrBKmcbB0SnEe__W0y2gO}}\n\n## 项目背景\n\n企业内部午餐订餐目前常依赖微信群接龙、Excel、表单或人工汇总，导致订餐效率低、规则不透明、商家备餐依据不稳定、对账困难。随着员工对线上订餐体验的要求提升，以及企业对订餐规范化、成本可控、数据可追踪的诉求增加，需要建设一套面向企业内部场景的订餐系统。\n\n本项目一期默认以“企业内部员工午餐订餐系统”为场景，目标是形成从菜单展示、员工下单支付、商家接单出餐、取消退款到后台查询导出的业务闭环。\n\n## 项目目标\n\n### 3.1 业务目标\n\n1. 提升企业午餐订餐效率，替代人工汇总。\n2. 提升商家备餐准确率，降低漏单错单。\n3. 建立统一取消退款规则，降低沟通成本。\n4. 形成后台订单数据，支持运营和财务对账。\n\n### 3.2 用户目标\n\n1. 员工能在 2 分钟内完成一次午餐订餐。\n2. 员工可随时查看订单状态。\n3. 商家可在一个页面完成接单与出餐。\n4. 管理员可按日期、餐次、商家导出订单。\n\n### 3.3 非目标\n\n1. 不做骑手调度。\n2. 不做营销中心。\n3. 不做积分和会员体系。\n4. 不做复杂发票税务能力。\n\n## 用户角色\n\n{{SHEET|FZB3sfjqHhTBIItrBKmcbB0SnEe__j02ESc}}\n\n## 使用场景\n\n### 场景 1：员工正常订餐\n\n{{CALLOUT|▫️}}\n\n- 员工在午餐截单前进入系统\n- 选择菜品加入购物车\n- 提交订单并支付\n- 在订单详情查看状态\n- 到点取餐或等待配送\n\n{{/CALLOUT}}\n\n### 场景 2：商家处理午餐订单\n\n- 商家在截单后查看午餐订单汇总\n- 接单并备餐\n- 标记已出餐\n- 完成配送或待自取\n\n### 场景 3：用户取消订单\n\n- 员工在允许取消时间内发起取消\n- 系统判断是否自动取消\n- 符合条件则自动退款\n\n### 场景 4：后台导出订单\n\n- 运营或财务选择日期、餐次、商家\n- 导出订单明细\n- 用于对账或统计\n\n## 功能范围\n\n### 6.1 用户端功能范围\n\n1. 首页/菜单页\n2. 菜品详情页\n3. 购物车\n4. 提交订单\n5. 在线支付\n6. 支付结果页\n7. 订单列表\n8. 订单详情\n9. 取消订单\n10. 退款状态查看\n\n### 6.2 商家/后台端功能范围\n\n1. 餐次配置\n2. 菜单与库存配置\n3. 新订单处理\n4. 接单/拒单\n5. 备餐/出餐\n6. 退款处理\n7. 订单查询\n8. 订单导出\n\n### 6.3 系统支撑范围\n\n1. 订单状态机\n2. 库存锁定与扣减\n3. 支付回调\n4. 退款回调\n5. 消息通知\n6. 导出任务\n\n## 功能详细说明\n\n### 7.1 员工端\n\n### 7.1.1 首页/菜单页\n\n#### 功能概述\n\n展示当前可订餐次、午餐菜单、截单时间、菜品库存和快捷加购入口。\n\n#### 前置条件\n\n- 用户已登录\n- 当天午餐餐次已配置\n\n#### 规则\n\n- 默认展示最近可订餐次\n- 售罄菜品展示“已售罄”，不可加购\n- 超过截单时间后，页面展示“本餐次已截止”\n\n#### 验收点\n\n1. 能正确展示当前餐次和截单时间\n2. 售罄菜品不可加购\n3. 加购后购物车数量实时刷新\n\n### 7.1.2 菜品详情页\n\n#### 功能概述\n\n展示菜品图文、规格、价格、库存和加入购物车入口。\n\n#### 验收点\n\n1. 可选择规格和数量\n2. 库存不足时不可提交\n\n### 7.1.3 购物车\n\n#### 功能概述\n\n展示用户已选菜品、数量、总价、补贴抵扣和去结算入口。\n\n#### 规则\n\n- 购物车按餐次隔离\n- 修改数量时实时校验库存\n\n#### 验收点\n\n1. 正确汇总商品和金额\n2. 删除商品后金额即时更新\n3. 空购物车不可进入结算\n\n### 7.1.4 提交订单\n\n#### 功能概述\n\n确认履约方式、取餐点、联系人、备注、补贴抵扣和应付金额。\n\n#### 规则\n\n- 一个订单只允许选择一个履约方式\n- 提交前再次校验餐次、库存、截单时间\n\n#### 验收点\n\n1. 可以正确提交待支付订单\n2. 超时或库存不足时阻止提交\n\n### 7.1.5 支付与支付结果\n\n#### 功能概述\n\n完成支付并展示成功/失败结果。\n\n#### 规则\n\n- 待支付订单保留 15 分钟\n- 超时自动关闭\n\n#### 验收点\n\n1. 支付成功后订单进入“已支付待接单”\n2. 支付失败后支持重新支付\n3. 超时未支付自动关闭\n\n### 7.1.6 订单列表与订单详情\n\n#### 功能概述\n\n提供订单查询、状态追踪、取消申请和退款状态查看。\n\n#### 验收点\n\n1. 列表支持按状态筛选\n2. 详情页展示时间线和金额明细\n3. 在规则允许时可发起取消\n\n### 7.2 商家端\n\n### 7.2.1 新订单处理\n\n#### 功能概述\n\n查看指定餐次的新订单并进行接单或拒单。\n\n#### 验收点\n\n1. 新订单按时间倒序展示\n2. 支持单笔接单、拒单\n\n### 7.2.2 备餐/出餐\n\n#### 功能概述\n\n商家将已接单订单更新为备餐中、已出餐、配送中或待自取。\n\n#### 验收点\n\n1. 商家可手动更新订单状态\n2. 状态更新后员工端实时可见\n\n### 7.2.3 退款处理\n\n#### 功能概述\n\n查看退款申请并处理。\n\n#### 验收点\n\n1. 待处理退款有明确列表\n2. 处理结果回写员工端\n\n### 7.3 管理后台\n\n### 7.3.1 餐次配置\n\n#### 功能概述\n\n配置午餐餐次的开始时间、截单时间和取餐时间窗。\n\n#### 验收点\n\n1. 支持新增、编辑、停用餐次\n2. 配置生效后前台实时使用\n\n### 7.3.2 菜单与库存配置\n\n#### 功能概述\n\n配置商家、菜品、价格、库存、售卖餐次。\n\n#### 验收点\n\n1. 可按餐次配置菜品\n2. 可设置库存和上下架状态\n\n### 7.3.3 订单查询与导出\n\n#### 功能概述\n\n按日期、餐次、商家、状态筛选订单并导出。\n\n#### 验收点\n\n1. 支持多条件查询\n2. 导出文件字段齐全\n\n## 业务流程\n\n### 8.1 正常流程\n\n{{MERMAID|flowchart LR\n  A[\"首页查看午餐菜单\"] --> B[\"选择菜品\"] --> C[\"加入购物车\"] --> D[\"提交订单\"] --> E[\"支付成功\"] --> F[\"商家接单\"] --> G[\"备餐 / 出餐\"] --> H[\"配送中或待自取\"] --> I[\"订单完成\"]}}\n\n### 8.2 取消退款流程\n\n{{MERMAID|flowchart TD\n  S[\"用户发起取消\"] --> D{\"当前状态\"}\n  D -->|待支付| A1[\"直接关闭订单\"]\n  D -->|已支付待接单| A2[\"自动取消并退款\"]\n  A2 --> R[\"退款完成\"]\n  D -->|已出餐| A3[\"默认不允许线上取消\"]\n  D -->|已接单备餐中| A4[\"进入审核\"]\n  A4 --> Q{\"商家同意？\"}\n  Q -->|是| R\n  Q -->|否| A5[\"取消失败并提示\"]}}\n\n## 关键业务规则\n\n{{SHEET|FZB3sfjqHhTBIItrBKmcbB0SnEe__EsqXPY}}\n\n## 页面说明\n\n{{SHEET|FZB3sfjqHhTBIItrBKmcbB0SnEe__oY5C33}}\n\n## 异常处理\n\n{{SHEET|FZB3sfjqHhTBIItrBKmcbB0SnEe__SUc8Sa}}\n\n## 数据指标建议\n\n1. UV、下单转化率\n2. 支付转化率\n3. 餐次维度订单量\n4. 菜品销量排行\n5. 商家接单率\n6. 履约完成率\n7. 退款率\n8. 超时未支付率\n\n## 验收标准\n\n### 13.1 主流程验收\n\n1. 员工可完成完整下单支付流程。\n2. 商家可完成接单、出餐、完成流程。\n3. 后台可配置餐次和菜单。\n4. 订单可查询、可导出。\n\n### 13.2 规则验收\n\n1. 超过截单时间不可下单。\n2. 售罄菜品不可加购。\n3. 支付超时自动关闭。\n4. 商家拒单自动退款。\n5. 已出餐订单不可直接线上取消。\n\n### 13.3 异常验收\n\n1. 库存不足有明确提示。\n2. 支付失败可重新支付。\n3. 退款失败有人工兜底。\n\n## 版本规划\n\n### V1.0\n\n- 午餐餐次\n- 菜单、购物车、下单、支付\n- 商家接单与出餐\n- 取消退款\n- 后台查询导出\n\n### V1.1\n\n- 简版企业补贴\n- 历史复购\n- 商家汇总视图优化\n\n### V2.0\n\n- 多餐次\n- 取餐码\n- 取餐柜对接\n- 智能推荐\n\n## 风险与待确认事项\n\n1. 企业补贴是否纳入一期\n2. 支付渠道选型\n3. 配送模式是否仅支持固定点位\n4. 退款审核权限归属\n5. 是否允许商家超时未接单自动取消",
                "charCount": 3777,
                "children": []
              },
              {
                "id": "MizCdWvaGoIJIRx46QncDhspncf",
                "title": "订餐系统产品方案",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1404,
                "type": "article",
                "content": "# 订餐系统产品方案\n\n## 文档说明\n\n{{CALLOUT|▫️}}\n\n- 文档日期：2026-04-17\n- 产品名称：订餐系统\n- 默认场景：企业内部员工午餐订餐系统\n- 使用对象：产品、研发、设计、测试、运营、商家对接人员\n- 目标：输出适合进入开发阶段的产品前置方案\n\n{{/CALLOUT}}\n\n## 接需求\n\n### 2.1 原始需求\n\n做一个订餐系统，支持员工按餐次订餐、平台展示菜单、用户下单支付、商家接单出餐、支持取消和退款、后台查看订单和导出数据。\n\n### 2.2 需求翻译\n\n原始需求不能直接进入研发，需要先转成可落地的业务问题：\n\n{{CALLOUT|▫️}}\n\n1. 谁来订餐\n2. 订哪一餐\n3. 菜单由谁维护\n4. 什么时候截单\n5. 库存怎么扣\n6. 商家怎么接单和出餐\n7. 什么情况下允许取消\n8. 退款如何处理\n9. 后台要看什么数据\n\n{{/CALLOUT}}\n\n### 2.3 需求边界\n\n一期仅覆盖“企业内部午餐订餐闭环”，不扩展到：\n\n- 即时骑手调度\n- 多城市开放平台\n- 大规模营销体系\n- 复杂供应链结算\n\n## 背景和目标确认\n\n### 3.1 这个系统解决什么问题\n\n当前企业内部午餐订餐常见问题包括：\n\n1. 订餐入口分散，靠群接龙、表单或人工统计，效率低。\n2. 菜单、库存、餐次和截单规则不透明，员工体验差。\n3. 商家备餐依据不稳定，容易出现漏单、错单、超卖。\n4. 取消退款没有统一规则，扯皮成本高。\n5. 后台缺乏订单汇总和导出能力，财务与运营对账困难。\n\n### 3.2 目标用户\n\n- 主用户：企业员工\n- 次用户：商家/食堂档口\n- 管理用户：运营、管理员、财务\n\n### 3.3 业务场景\n\n工作日上午，企业员工在 10:30 前完成当天午餐订餐。系统按餐次展示菜单，员工选餐并支付；商家在截单后汇总订单备餐，按配置进行配送或自取；若发生取消、售罄、拒单等异常，系统按规则处理并同步状态；后台可查看订单和导出数据。\n\n### 3.4 一期目标\n\n1. 建立员工端下单支付闭环。\n2. 建立商家端接单出餐闭环。\n3. 建立取消退款闭环。\n4. 建立后台订单查询与导出闭环。\n\n### 3.5 成功指标\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__704XjE}}\n\n### 3.6 非目标范围\n\n1. 优惠券中心\n2. 会员体系\n3. 骑手调度\n4. 多企业租户隔离的复杂配置\n5. 复杂发票税务能力\n\n## 业务调研\n\n### 4.1 核心角色识别\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__xGJsr4}}\n\n### 4.2 业务现状判断\n\n企业内部午餐订餐更像“计划型消费系统”，业务核心不是流量，而是规则与履约：\n\n- 有明确餐次\n- 有统一截单时间\n- 订单总量可预估\n- 补贴和对账比营销更重要\n\n## 用户需求梳理\n\n### 5.1 用户画像\n\n#### 画像 A：普通员工\n\n- 年龄：22-40\n- 使用频次：工作日 1 次/天\n- 关注点：快、清楚、别出错\n- 成功标准：2 分钟内完成订餐\n\n#### 画像 B：商家操作员\n\n- 使用频次：工作日高频\n- 关注点：接单清晰、汇总明确、少退款纠纷\n- 成功标准：截单后快速看到汇总备餐结果\n\n#### 画像 C：运营/管理员\n\n- 使用频次：每日\n- 关注点：配置简单、规则稳定、数据可查\n- 成功标准：无需人工汇总大量订单\n\n### 5.2 需求清单\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__K5RRGp}}\n\n### 5.3 用户想要 vs 业务必须\n\n#### 用户想要\n\n1. 菜品图文好看\n2. 常点菜推荐\n3. 历史一键复购\n4. 支付更顺滑\n\n#### 业务必须\n\n1. 餐次与截单规则\n2. 库存与售罄\n3. 订单状态流转\n4. 商家接单与出餐\n5. 取消退款\n6. 后台导出\n\n## 业务流程设计\n\n### 6.1 核心业务流程\n\n{{MERMAID|flowchart LR\n  A[\"进入首页\"] --> B[\"选择午餐餐次\"] --> C[\"浏览菜单\"] --> D2[\"选择菜品和规格\"] --> E[\"加入购物车\"] --> F[\"提交订单\"] --> G[\"支付\"] --> P{\"支付成功？\"}\n  P -->|否| X[\"支付失败\"]\n  P -->|是| H[\"商家接单\"] --> I[\"备餐 / 出餐\"] --> W{\"履约方式\"}\n  W -->|配送| J[\"配送中\"] --> K[\"完成订单\"]\n  W -->|自取| L[\"待自取\"] --> K}}\n\n### 6.2 异常流程\n\n{{MERMAID|flowchart TD\n  S[\"提交订单\"] --> D{\"校验是否异常\"}\n  D -->|库存不足| E1[\"提示库存不足并刷新库存\"]\n  D -->|菜品售罄| E2[\"标记售罄并阻止下单\"]\n  D -->|超过截单时间| E3[\"禁止下单并提示下个餐次\"]\n  D -->|支付失败| E4[\"保留订单待支付\"]\n  D -->|商家拒单| E5[\"订单关闭并发起退款\"]\n  D -->|用户取消| E6[\"按节点判断是否允许取消\"]\n  D -->|退款失败| E7[\"进入人工处理队列\"]}}\n\n### 6.3 业务说明\n\n1. 浏览菜单：默认进入“今日午餐”菜单。\n2. 选择菜品：支持菜品规格、数量调整。\n3. 加入购物车：实时校验库存和购买限制。\n4. 提交订单：锁定价格、餐次、履约方式和联系人。\n5. 支付：在线支付，支持企业补贴抵扣。\n6. 商家接单：在规定时间内处理。\n7. 出餐/配送：按履约方式进入不同状态。\n8. 完成订单：配送签收或自取核销即完成。\n9. 取消订单：受截单、接单、出餐状态约束。\n10. 退款流程：自动退款优先，失败则转人工。\n\n## 功能拆解与优先级\n\n### 7.1 用户端\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__OZbd96}}\n\n### 7.2 商家/后台端\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__5NKtb6}}\n\n### 7.3 系统支撑端\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__MUiYf4}}\n\n### 7.4 MVP 范围\n\n#### 一期必须做\n\n1. 员工端：菜单、购物车、下单、支付、订单查询、取消退款\n2. 商家端：接单、出餐、退款处理\n3. 后台端：餐次、菜单、库存、订单查询导出\n4. 系统：状态机、支付回调、退款回调、消息通知\n\n#### 可以延后做\n\n1. 历史复购\n2. 简版补贴\n3. 经营看板\n4. 取餐码\n\n#### 不做\n\n1. 积分商城\n2. 优惠券中心\n3. 会员等级\n4. 配送调度平台\n\n## 关键业务规则\n\n### 8.1 餐次规则\n\n- 一期默认仅支持午餐餐次。\n- 餐次字段包含：餐次名称、开始售卖时间、截单时间、取餐时间窗口。\n\n### 8.2 截单规则\n\n- 超过截单时间不可下单、不可修改。\n- 首页和提交订单页必须展示截单时间。\n\n### 8.3 库存扣减规则\n\n- 提交订单成功并支付成功后扣减实际库存。\n- 待支付订单仅做短时库存锁定。\n\n### 8.4 售罄规则\n\n- 库存小于等于 0 时自动售罄。\n- 售罄菜品不可加购，不允许通过缓存页继续下单。\n\n### 8.5 购物车规则\n\n- 购物车按餐次隔离。\n- 切换到不同餐次时清空或提示切换。\n\n### 8.6 下单规则\n\n- 一个订单只能属于一个餐次。\n- 同一商家、同一餐次优先合单，不做跨商家复杂合单。\n\n### 8.7 支付超时规则\n\n- 待支付订单保留 15 分钟。\n- 超时未支付自动关闭并释放库存锁定。\n\n### 8.8 取消订单规则\n\n- 截单前且商家未接单：用户可直接取消。\n- 截单后但商家未出餐：进入申请取消，由系统/商家处理。\n- 已出餐：默认不可取消，特殊情况人工处理。\n\n### 8.9 退款规则\n\n- 未接单取消：自动原路退款。\n- 商家拒单：自动原路退款。\n- 已支付未完成的异常订单：按规则退款。\n\n### 8.10 配送规则\n\n- 一期支持“配送到取餐点”和“到店自取”两种履约方式。\n- 配送范围和配送费一期可做固定配置。\n\n### 8.11 优惠/补贴规则\n\n- 一期仅支持简版企业补贴：按用户或按餐次设置固定抵扣额度。\n- 补贴不可提现，不可跨餐次复用。\n\n### 8.12 订单状态流转规则\n\n待支付 -> 已支付待接单 -> 已接单备餐中 -> 待取餐/配送中 -> 已完成\n\n待支付 -> 已关闭\n\n已支付待接单 -> 已拒单 -> 退款中 -> 已退款\n\n已支付待接单/已接单备餐中 -> 取消中 -> 已取消 -> 退款中 -> 已退款\n\n## 产品方案与页面设计\n\n### 9.1 信息架构\n\n{{MERMAID|flowchart TD\n  R[\"订餐系统\"] --> A[\"员工端\"]\n  R --> B[\"商家端\"]\n  R --> C[\"管理后台\"]\n  A --> A1[\"首页 / 菜单\"]\n  A --> A2[\"菜品详情\"]\n  A --> A3[\"购物车\"]\n  A --> A4[\"提交订单\"]\n  A --> A5[\"支付结果\"]\n  A --> A6[\"订单列表\"]\n  A --> A7[\"订单详情\"]\n  B --> B1[\"新订单\"]\n  B --> B2[\"备餐管理\"]\n  B --> B3[\"退款处理\"]\n  B --> B4[\"菜单库存\"]\n  C --> C1[\"餐次配置\"]\n  C --> C2[\"菜单配置\"]\n  C --> C3[\"订单查询\"]}}\n\n### 9.2 页面清单\n\n{{SHEET|CIYZs3FJmheRDbtFyyfcG8b7nen__vOVW3L}}\n\n### 9.3 核心页面说明\n\n#### 首页/菜单页\n\n- 顶部展示今日午餐、截单倒计时\n- 分类展示菜品\n- 菜品卡片展示价格、库存、售罄状态\n- 底部固定购物车入口\n\n#### 菜品详情页\n\n- 菜品图、描述、规格、价格\n- 购买数量选择\n- 加入购物车\n\n#### 购物车页\n\n- 展示所选菜品、数量、总价、补贴抵扣\n- 展示关键规则：仅限午餐、支付超时、取消说明\n\n#### 提交订单页\n\n- 取餐方式\n- 取餐点/配送点\n- 联系人信息\n- 备注\n- 应付金额与补贴抵扣\n\n#### 支付结果页\n\n- 成功：显示订单号、订单状态入口\n- 失败：显示失败原因、重新支付入口\n\n#### 订单列表页\n\n- 按状态筛选：待支付、待接单、备餐中、待取餐、已完成、已取消\n\n#### 订单详情页\n\n- 时间线\n- 菜品明细\n- 金额明细\n- 取消/退款入口\n\n#### 商家后台核心页\n\n- 默认进入“新订单”\n- 顶部按餐次筛选\n- 支持批量接单、批量打印或导出\n\n### 9.4 低保真原型建议\n\n1. 首页采用“两段式”结构：\n\n   - 顶部餐次和截单时间\n   - 下方菜单列表\n2. 购物车和提交订单页优先信息密度，不追求复杂视觉。\n3. 订单详情页采用时间线布局，强化状态透明。\n4. 商家端优先表格式布局，减少跳转。\n\n## 评审前需锁定事项\n\n1. 一期是否只做午餐\n2. 是否支持补贴\n3. 配送与自取是否并行支持\n4. 截单后的取消权限归谁\n5. 商家拒单是否自动退款\n6. 财务导出口径按订单维度还是按餐次维度",
                "charCount": 4857,
                "children": []
              },
              {
                "id": "IlG9dtVZ2oLgQqxvFqMc35M7n7b",
                "title": "订餐系统原型生成输入稿",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1405,
                "type": "article",
                "content": "# 订餐系统原型生成输入稿\n\n## 文档定位\n\n本文档用于给原型设计师、AI 原型生成工具、交互设计工具或低/高保真原型平台直接作为输入稿使用。\n\n目标不是再次复述 PRD，而是把现有所有资料中的业务范围、页面结构、页面元素、状态、规则、异常、交互逻辑、默认文案、端形态要求统一整理成一份可直接驱动原型产出的详细说明。\n\n{{CALLOUT|▫️}}\n\n**请严格基于以下设定生成原型：**\n1. 一期产品定位为“企业内部员工午餐订餐系统”。\n2. 除管理后台外，其余端全部按移动端设计。\n3. 员工端为移动端。\n4. 商家端为移动端。\n5. 管理后台为 PC 端。\n6. 一期聚焦工作日午餐订餐闭环，不做外卖平台化运营。\n7. 一期不做营销中心、会员体系、骑手调度、复杂发票税务、复杂供应链能力。\n\n{{/CALLOUT}}\n\n## 原型生成总要求\n\n### 2.1 端与设备要求\n\n#### 员工端\n\n{{CALLOUT|▫️}}\n\n- 端类型：移动端\n- 推荐画板尺寸：390 x 844 或 375 x 812\n- 使用场景：员工在工作日 10:30 前快速完成点餐、下单、支付、查看订单、取消/退款\n- 设计目标：2 分钟内完成一次订餐\n\n{{/CALLOUT}}\n\n#### 商家端\n\n{{CALLOUT|▫️}}\n\n- 端类型：移动端\n- 推荐画板尺寸：390 x 844 或 375 x 812\n- 使用场景：商家在截单后快速查看订单、接单、拒单、备餐、出餐、处理退款\n- 设计目标：减少跳转，尽量在少量页面内完成核心操作\n\n{{/CALLOUT}}\n\n#### 管理后台\n\n- 端类型：PC 端\n- 推荐画板宽度：1440 及以上\n- 使用场景：运营、管理员、财务进行餐次配置、菜单库存配置、订单查询导出、补贴配置、异常与退款查看\n- 设计目标：查询、配置、筛选、导出效率优先\n\n### 2.2 原型表现原则\n\n1. 先强调业务规则清晰，再强调视觉装饰。\n2. 首页必须直观展示“当前餐次”和“截单时间”。\n3. 状态透明要强，用户要始终知道订单当前处于哪一步。\n4. 异常不能只报错，必须给出下一步动作。\n5. 商家端以高效率处理订单为核心，尽量减少层级跳转。\n6. 后台以表格、筛选、抽屉、弹窗、配置表单为主。\n7. 页面文案尽量直接，不使用营销型表达。\n\n### 2.3 输出方式要求\n\n如果用 AI 原型工具生成，请输出：\n\n1. 三端完整信息架构。\n2. 每个页面的线框原型。\n3. 每个页面的默认态、空态、加载态、异常态。\n4. 关键弹窗、抽屉、浮层。\n5. 关键主流程与异常流程连线。\n6. 关键按钮可用/禁用逻辑。\n7. 关键状态切换页面。\n\n## 产品范围与默认业务设定\n\n### 3.1 一期范围\n\n1. 午餐餐次管理。\n2. 员工端菜单浏览、加购、下单、支付、查单、取消退款。\n3. 商家端接单、拒单、备餐、出餐、退款处理。\n4. 管理后台餐次配置、菜单与库存配置、订单查询导出。\n5. 系统状态机、库存锁定与扣减、支付回调、退款回调、消息通知。\n\n### 3.2 一期不做\n\n1. 骑手调度。\n2. 复杂营销活动。\n3. 红包、满减、复杂促销。\n4. 积分体系与会员等级。\n5. 多城市开放平台。\n6. 堂食桌台、排队叫号。\n7. 复杂硬件柜机与供应链体系。\n\n### 3.3 原型默认采用的业务假设\n\n由于现有文档中有少量待确认项，为保证原型可直接生成，原型中默认按以下方式落地：\n\n1. 一期默认只做午餐，不展示早餐、晚餐、夜宵。\n2. 支持两种履约方式：\n\n   - 配送到固定取餐点\n   - 到店自取\n3. 补贴能力做成“可开关显示”的原型结构：\n\n   - 开启补贴时，员工端结算页展示补贴抵扣\n   - 关闭补贴时，该区域隐藏或显示“当前餐次无补贴”\n4. 商家超时未接单的自动处理先不强行落地为自动取消，但后台要预留规则说明或配置位。\n5. 退款优先原路退回，退款失败进入人工处理。\n6. 员工身份采用“企业内部已登录用户”前提，原型中保留简版身份页或自动登录态，不做复杂注册流程。\n\n## 用户角色与目标\n\n### 4.1 员工\n\n- 角色说明：企业内部订餐用户\n- 核心目标：快速找到当餐可订菜品并完成支付\n- 核心诉求：快、清楚、别出错、能看到订单状态\n\n### 4.2 商家操作员\n\n- 角色说明：食堂档口或商家出餐人员\n- 核心目标：快速查看新订单并高效备餐\n- 核心诉求：接单清晰、汇总明确、少退款纠纷、少切换页面\n\n### 4.3 运营\n\n- 角色说明：系统日常运营人员\n- 核心目标：管理餐次、菜单、库存，保障订餐流程正常运行\n- 核心诉求：配置简单、数据可查、异常可追踪\n\n### 4.4 管理员\n\n- 角色说明：规则负责人\n- 核心目标：控制系统规则、商家范围、补贴规则、状态口径\n- 核心诉求：规则可配置、操作可审计\n\n### 4.5 财务\n\n- 角色说明：对账与导出使用者\n- 核心目标：查看支付、退款、补贴、订单口径一致的数据\n- 核心诉求：导出稳定、筛选准确、字段完整\n\n## 三端信息架构\n\n### 5.1 员工端移动端信息架构\n\n1. 启动/身份识别\n2. 首页/菜单页\n3. 菜品详情页\n4. 购物车浮层或购物车页\n5. 提交订单页\n6. 支付页\n7. 支付结果页\n8. 订单列表页\n9. 订单详情页\n10. 取消订单弹窗\n11. 取消申请结果弹窗\n12. 退款状态展示区\n\n推荐底部导航：\n\n1. 点餐\n2. 订单\n\n### 5.2 商家端移动端信息架构\n\n1. 启动/登录页\n2. 工作台/新订单页\n3. 订单详情页\n4. 备餐管理页\n5. 当餐订单汇总页\n6. 菜单库存页\n7. 退款处理页\n\n推荐底部导航：\n\n1. 订单\n2. 菜单库存\n3. 售后\n\n### 5.3 管理后台 PC 端信息架构\n\n1. 登录页\n2. 后台首页/工作台\n3. 餐次配置页\n4. 商家管理页\n5. 菜单与菜品配置页\n6. 库存配置页\n7. 订单查询页\n8. 订单详情抽屉\n9. 订单导出页或导出弹窗\n10. 退款/异常处理查看页\n11. 补贴配置页\n12. 系统规则说明或规则配置页\n\n后台左侧导航建议：\n\n1. 工作台\n2. 餐次管理\n3. 商家管理\n4. 菜单管理\n5. 库存管理\n6. 订单中心\n7. 退款与异常\n8. 补贴配置\n9. 系统规则\n\n## 全局业务规则\n\n### 6.1 餐次规则\n\n1. 一期仅支持午餐餐次。\n2. 餐次至少包含以下字段：\n\n   - 餐次名称\n   - 售卖开始时间\n   - 截单时间\n   - 取餐时间窗口\n   - 履约方式可选项\n   - 状态（启用/停用）\n3. 首页默认展示最近可订的午餐餐次。\n4. 超过截单时间后，该餐次不可下单。\n\n### 6.2 菜单与库存规则\n\n1. 菜品按餐次配置。\n2. 菜品至少包含：\n\n   - 菜品名称\n   - 图片\n   - 分类\n   - 规格\n   - 售价\n   - 库存\n   - 上下架状态\n   - 适用餐次\n   - 商家归属\n3. 库存小于等于 0 自动售罄。\n4. 售罄商品不可加购，不可继续提交订单。\n5. 用户在购物车、提交订单页再次校验库存。\n\n### 6.3 购物车规则\n\n1. 购物车按餐次隔离。\n2. 一个订单只能属于一个餐次。\n3. 优先同一商家、同一餐次成单，不做跨商家复杂合单。\n4. 切换不同餐次时，若购物车已有内容，需要弹窗提示：\n\n   - 清空当前购物车并切换\n   - 取消切换\n\n### 6.4 支付规则\n\n1. 提交订单后生成待支付订单。\n2. 待支付订单保留 15 分钟。\n3. 超时未支付自动关闭订单，并释放库存锁定。\n4. 支付成功后订单进入“已支付待接单”。\n5. 支付失败后订单保留为待支付，支持再次支付。\n\n### 6.5 库存锁定与扣减规则\n\n1. 提交订单时锁定库存。\n2. 支付成功后扣减实际库存。\n3. 支付超时关闭或主动放弃支付时释放锁定库存。\n\n### 6.6 取消与退款规则\n\n1. 待支付状态：\n\n   - 用户可直接取消\n   - 订单关闭\n   - 无退款，因未支付\n2. 已支付待接单状态：\n\n   - 用户可直接发起取消\n   - 系统自动取消并原路退款\n3. 已接单备餐中状态：\n\n   - 用户发起取消申请\n   - 由系统/商家处理\n4. 已出餐状态：\n\n   - 默认不可线上取消\n   - 提示联系管理员或线下处理\n5. 商家拒单时：\n\n   - 订单变为已拒单\n   - 自动发起原路退款\n6. 退款失败时：\n\n   - 状态显示退款处理中\n   - 进入人工处理队列\n\n### 6.7 履约规则\n\n1. 一期支持两种履约方式：\n\n   - 配送到取餐点\n   - 到店自取\n2. 一个订单只允许选择一种履约方式。\n3. 履约方式影响订单后续状态文案和详情页展示字段。\n\n### 6.8 补贴规则\n\n1. 一期支持简版企业补贴。\n2. 补贴可以按用户或按餐次设置固定抵扣额度。\n3. 补贴不可提现，不可跨餐次复用。\n4. 原型中要体现：\n\n   - 有补贴\n   - 无补贴\n   - 补贴额度不足\n5. 金额展示顺序：\n\n   - 商品总额\n   - 配送费（如有）\n   - 补贴抵扣\n   - 实付金额\n\n### 6.9 订单状态机\n\n员工可见状态建议统一为以下文案：\n\n1. 待支付\n2. 已支付待接单\n3. 已接单备餐中\n4. 待自取\n5. 配送中\n6. 已完成\n7. 已关闭\n8. 已拒单\n9. 取消中\n10. 已取消\n11. 退款中\n12. 已退款\n\n状态流转逻辑：\n\n1. 待支付 -> 已支付待接单\n2. 待支付 -> 已关闭\n3. 已支付待接单 -> 已接单备餐中\n4. 已支付待接单 -> 已拒单 -> 退款中 -> 已退款\n5. 已支付待接单 -> 取消中 -> 已取消 -> 退款中 -> 已退款\n6. 已接单备餐中 -> 待自取\n7. 已接单备餐中 -> 配送中\n8. 待自取 -> 已完成\n9. 配送中 -> 已完成\n10. 已接单备餐中 -> 取消中 -> 已取消 -> 退款中 -> 已退款\n\n### 6.10 消息与提示规则\n\n至少需要在原型中体现以下消息场景：\n\n1. 截单前提醒\n2. 支付成功提醒\n3. 商家已接单提醒\n4. 已出餐/待取餐提醒\n5. 商家拒单提醒\n6. 取消成功提醒\n7. 退款成功提醒\n8. 退款处理中提醒\n\n## 员工端移动端原型详细输入\n\n## 7.1 员工端整体导航与结构\n\n员工端采用移动端双 Tab 结构：\n\n1. `点餐`\n2. `订单`\n\n页面风格方向：\n\n1. 简洁、规则透明、操作直接。\n2. 顶部重点展示餐次和截单倒计时。\n3. 底部固定购物车入口或 CTA。\n4. 订单详情以时间线结构表现状态。\n\n---\n\n## 7.2 页面 A1：启动/身份识别页\n\n### 页面目标\n\n确认当前用户已进入企业订餐系统。\n\n### 页面内容\n\n1. 品牌标题：企业订餐系统\n2. 副标题：工作日午餐订餐\n3. 用户信息区：\n\n   - 姓名\n   - 部门\n   - 手机号后四位\n4. 主按钮：\n\n   - 进入点餐\n\n### 交互逻辑\n\n1. 若已完成企业登录，默认直接进入首页，可只保留启动态原型。\n2. 若身份异常，显示提示：\n\n   - 未识别到员工身份，请联系管理员\n\n### 页面状态\n\n1. 默认态\n2. 自动登录跳转态\n3. 身份异常态\n\n---\n\n## 7.3 页面 A2：首页/菜单页\n\n### 页面目标\n\n让员工快速看到当前可订午餐、剩余时间、可选菜品，并完成加购。\n\n### 页面结构\n\n1. 顶部导航栏\n\n   - 页面标题：今日午餐\n   - 右侧入口：规则说明/帮助\n2. 餐次信息卡\n\n   - 餐次名称\n   - 今日日期\n   - 售卖时间\n   - 截单倒计时\n   - 取餐时间窗口\n   - 当前支持的履约方式标签\n3. 分类切换区\n\n   - 主食\n   - 套餐\n   - 饮品\n   - 小食\n   - 其他\n4. 菜品列表区\n\n   - 菜品图片\n   - 菜品名称\n   - 简短描述\n   - 规格摘要\n   - 售价\n   - 原价位预留位（如未来需要）\n   - 库存状态\n   - 已售罄标识\n   - 快捷加号按钮\n5. 底部固定购物车栏\n\n   - 已选件数\n   - 当前金额\n   - 去结算按钮\n\n### 菜品卡片必须包含的元素\n\n1. 菜品图\n2. 菜品名称\n3. 标签区：\n\n   - 热门\n   - 推荐\n   - 今日新品\n   - 仅展示占位，不做复杂算法逻辑\n4. 价格\n5. 规格摘要，例如：\n\n   - 大份/小份\n   - 标准餐/加饭\n6. 库存状态：\n\n   - 充足\n   - 库存紧张\n   - 已售罄\n7. 操作区：\n\n   - 查看详情\n   - 快捷加购\n\n### 页面状态\n\n1. 默认可订态\n2. 截单前临近态：\n\n   - 顶部倒计时强调\n3. 已截单态：\n\n   - 页面显示“本餐次已截止”\n   - 所有加购按钮禁用\n4. 菜品售罄态：\n\n   - 卡片置灰\n   - 显示“已售罄”\n5. 空菜单态：\n\n   - 提示“当前餐次暂无可售菜品”\n6. 加载态\n7. 加购成功轻提示态\n\n### 关键交互逻辑\n\n1. 点击菜品卡片进入菜品详情页。\n2. 点击加号直接加入默认规格，若菜品存在多规格，则弹出规格选择浮层。\n3. 若库存不足，则提示：\n\n   - 库存不足，请重新选择\n4. 若已过截单时间，则提示：\n\n   - 本餐次已截止，请查看下一餐次\n5. 购物车有商品时，底部固定栏持续显示。\n\n### 关键文案建议\n\n1. 距离截单还有 `xx 分 xx 秒`\n2. 本餐次支持 `配送到取餐点 / 到店自取`\n3. 已售罄\n4. 库存紧张\n5. 去结算\n\n---\n\n## 7.4 页面 A3：菜品详情页\n\n### 页面目标\n\n展示菜品完整信息，并完成规格和数量选择。\n\n### 页面结构\n\n1. 顶部返回栏\n2. 大图 Banner\n3. 菜品基础信息区\n\n   - 菜品名称\n   - 月售占位或推荐标签占位\n   - 菜品描述\n4. 价格与规格区\n\n   - 不同规格选项\n   - 不同规格价格\n5. 数量选择器\n\n   - 减号\n   - 数量\n   - 加号\n6. 库存与规则区\n\n   - 当前库存\n   - 是否可订\n   - 截单提醒\n7. 底部操作栏\n\n   - 加入购物车\n   - 立即结算（可选）\n\n### 页面状态\n\n1. 默认态\n2. 多规格态\n3. 库存不足态\n4. 已售罄态\n5. 已截单态\n\n### 关键交互逻辑\n\n1. 必须先选择规格，后选择数量。\n2. 数量增加时实时校验库存。\n3. 无库存时按钮禁用。\n4. 已截单时底部主按钮置灰，并显示：\n\n   - 当前餐次已截止下单\n\n---\n\n## 7.5 页面 A4：购物车浮层/购物车页\n\n### 页面目标\n\n集中展示已选商品、金额汇总、规则说明，并引导进入提交订单。\n\n### 页面结构\n\n1. 页面标题：购物车\n2. 餐次信息区\n\n   - 当前餐次名称\n   - 截单时间\n3. 商品列表区\n\n   - 菜品名称\n   - 规格\n   - 单价\n   - 数量调节器\n   - 小计\n   - 删除按钮\n4. 优惠/补贴区\n\n   - 企业补贴\n   - 说明文案\n5. 规则说明区\n\n   - 仅限当前午餐餐次\n   - 待支付保留 15 分钟\n   - 取消规则简述\n6. 底部结算栏\n\n   - 商品总额\n   - 补贴抵扣\n   - 实付金额\n   - 去结算按钮\n\n### 页面状态\n\n1. 默认态\n2. 空购物车态\n3. 菜品售罄后回流态\n4. 库存变更态\n5. 无补贴态\n6. 有补贴态\n\n### 关键交互逻辑\n\n1. 修改数量时即时刷新金额。\n2. 若菜品已售罄：\n\n   - 该商品标红提示\n   - 不允许继续结算\n3. 若库存不足：\n\n   - 自动回退到最大可购数量或提示用户调整\n4. 空购物车时：\n\n   - 去结算按钮置灰\n   - 提示“还没有选择菜品”\n\n---\n\n## 7.6 页面 A5：提交订单页\n\n### 页面目标\n\n确认履约方式、取餐点、联系人、备注、金额明细，并提交订单。\n\n### 页面结构\n\n1. 页面标题：提交订单\n2. 餐次确认区\n\n   - 今日午餐\n   - 截单时间\n   - 取餐时间窗口\n3. 履约方式选择区\n\n   - 配送到取餐点\n   - 到店自取\n4. 取餐信息区\n\n   - 若选择配送到取餐点，展示取餐点选择器\n   - 若选择到店自取，展示自取门店/档口信息\n5. 联系人信息区\n\n   - 联系人姓名\n   - 联系电话\n6. 备注区\n\n   - 输入框\n   - 字数限制提示\n7. 商品明细折叠区\n\n   - 菜品\n   - 规格\n   - 数量\n   - 小计\n8. 费用明细区\n\n   - 商品总额\n   - 配送费\n   - 补贴抵扣\n   - 实付金额\n9. 规则提示区\n\n   - 支付超时 15 分钟自动取消\n   - 取消规则说明\n10. 底部主操作栏\n\n- 应付金额\n- 提交订单\n\n### 页面状态\n\n1. 默认态\n2. 配送到取餐点态\n3. 到店自取态\n4. 有补贴态\n5. 无补贴态\n6. 库存校验失败态\n7. 截单失效态\n\n### 提交前必须校验\n\n1. 餐次是否仍可下单。\n2. 商品是否仍有库存。\n3. 所选履约方式是否可用。\n4. 联系人信息是否完整。\n5. 金额是否重新计算成功。\n\n### 异常提示\n\n1. 本餐次已截止，请返回首页查看可订餐次\n2. 部分商品库存已变化，请重新确认订单\n3. 请先选择取餐方式\n4. 请补充联系人信息\n\n---\n\n## 7.7 页面 A6：支付页\n\n### 页面目标\n\n承接订单支付流程。\n\n### 页面结构\n\n1. 页面标题：订单支付\n2. 订单号\n3. 倒计时\n4. 应付金额\n5. 支付方式列表\n\n   - 企业支付渠道占位\n   - 微信支付占位\n   - 支付宝占位\n6. 底部主按钮：\n\n   - 确认支付\n\n### 页面状态\n\n1. 默认待支付态\n2. 支付处理中态\n3. 支付失败返回态\n4. 支付超时态\n\n### 交互逻辑\n\n1. 倒计时结束后，订单自动关闭。\n2. 支付处理中不可重复点击。\n3. 支付失败可返回重新选择支付方式。\n\n---\n\n## 7.8 页面 A7：支付结果页\n\n### 页面目标\n\n清楚反馈支付成功或失败，并给出下一步动作。\n\n### 页面结构\n\n#### 成功态\n\n1. 成功图标\n2. 文案：支付成功\n3. 订单号\n4. 当前状态：已支付待接单\n5. 按钮：\n\n   - 查看订单\n   - 返回首页\n\n#### 失败态\n\n1. 失败图标\n2. 文案：支付失败\n3. 失败原因\n4. 按钮：\n\n   - 重新支付\n   - 返回订单\n\n### 页面状态\n\n1. 支付成功态\n2. 支付失败态\n3. 订单已超时关闭态\n\n---\n\n## 7.9 页面 A8：订单列表页\n\n### 页面目标\n\n让员工快速查看所有订单，并按状态筛选。\n\n### 页面结构\n\n1. 页面标题：我的订单\n2. 顶部筛选 Tabs\n\n   - 全部\n   - 待支付\n   - 待接单\n   - 备餐中\n   - 待取餐\n   - 配送中\n   - 已完成\n   - 已取消\n   - 退款中\n3. 订单卡片列表\n\n   - 商家名称\n   - 餐次名称\n   - 订单状态\n   - 菜品摘要\n   - 金额\n   - 下单时间\n   - 主动作按钮\n\n### 订单卡片主动作规则\n\n1. 待支付：\n\n   - 继续支付\n   - 取消订单\n2. 已支付待接单：\n\n   - 查看详情\n   - 申请取消\n3. 已接单备餐中：\n\n   - 查看详情\n   - 申请取消\n4. 待自取/配送中：\n\n   - 查看详情\n5. 已完成：\n\n   - 查看详情\n   - 再来一单（预留位，可先灰化）\n6. 已取消/已退款：\n\n   - 查看详情\n\n### 页面状态\n\n1. 默认列表态\n2. 空列表态\n3. 搜索/筛选后空结果态\n4. 加载态\n\n---\n\n## 7.10 页面 A9：订单详情页\n\n### 页面目标\n\n完整展示订单状态、时间线、商品与金额明细、取消退款入口。\n\n### 页面结构\n\n1. 顶部状态区\n\n   - 当前状态标题\n   - 状态说明文案\n2. 时间线区\n\n   - 下单成功\n   - 支付成功\n   - 商家接单\n   - 备餐中\n   - 待自取/配送中\n   - 已完成\n   - 若发生取消/退款，显示退款时间线\n3. 订单基础信息区\n\n   - 订单号\n   - 餐次名称\n   - 商家名称\n   - 下单时间\n4. 商品明细区\n\n   - 菜品名称\n   - 规格\n   - 数量\n   - 单价\n   - 小计\n5. 履约信息区\n\n   - 履约方式\n   - 取餐点/自取地址\n   - 取餐时间窗口\n   - 联系人\n   - 联系电话\n   - 备注\n6. 金额明细区\n\n   - 商品总额\n   - 配送费\n   - 补贴抵扣\n   - 实付金额\n7. 底部操作区\n\n   - 继续支付\n   - 取消订单\n   - 申请取消\n   - 查看退款进度\n\n### 页面状态\n\n1. 待支付详情态\n2. 已支付待接单态\n3. 已接单备餐中态\n4. 待自取态\n5. 配送中态\n6. 已完成态\n7. 已拒单态\n8. 取消中态\n9. 已取消态\n10. 退款中态\n11. 已退款态\n\n### 关键交互逻辑\n\n1. 页面必须根据状态动态变化主操作按钮。\n2. 如果允许取消，则展示取消入口。\n3. 如果不允许取消，则展示不可取消说明。\n4. 如果处于退款中，则展示退款说明：\n\n   - 预计原路退回\n   - 到账时间以支付渠道为准\n\n---\n\n## 7.11 页面 A10：取消订单弹窗/申请取消弹窗\n\n### 弹窗目标\n\n让用户在关键节点明确知道取消后果。\n\n### 弹窗内容\n\n1. 标题：\n\n   - 确认取消订单？\n   - 或 申请取消订单？\n2. 正文说明根据状态变化：\n\n   - 待支付：取消后订单将关闭\n   - 已支付待接单：取消后将自动退款\n   - 备餐中：将提交给商家审核\n3. 二次确认按钮：\n\n   - 确认取消\n   - 暂不取消\n\n### 结果反馈\n\n1. 取消成功\n2. 申请已提交\n3. 当前订单暂不可取消\n\n## 商家端移动端原型详细输入\n\n## 8.1 商家端设计原则\n\n1. 以订单处理效率优先。\n2. 尽量减少页面层级。\n3. 支持按餐次、状态快速筛选。\n4. 强调“新订单”“待处理退款”“当餐汇总”。\n5. 列表页可直接执行关键动作。\n\n---\n\n## 8.2 页面 B1：登录/门店确认页\n\n### 页面目标\n\n确认当前商家身份与门店信息。\n\n### 页面结构\n\n1. 系统标题：商家订餐工作台\n2. 商家名称\n3. 门店/档口名称\n4. 联系方式\n5. 主按钮：进入工作台\n\n### 页面状态\n\n1. 默认态\n2. 权限异常态\n3. 门店停用态\n\n---\n\n## 8.3 页面 B2：工作台/新订单页\n\n### 页面目标\n\n集中处理新订单、接单、拒单。\n\n### 页面结构\n\n1. 顶部商家信息区\n\n   - 商家名称\n   - 今日餐次\n   - 截单时间\n2. 快捷统计卡\n\n   - 新订单数\n   - 备餐中订单数\n   - 待处理退款数\n3. 顶部筛选区\n\n   - 餐次筛选\n   - 状态筛选\n   - 时间筛选\n4. 新订单列表\n\n   - 订单号\n   - 下单时间\n   - 菜品摘要\n   - 数量\n   - 金额\n   - 履约方式\n   - 取餐时间\n   - 操作按钮：接单、拒单、查看详情\n5. 底部或顶部快捷入口\n\n   - 当餐汇总\n   - 菜单库存\n   - 退款处理\n\n### 页面状态\n\n1. 有新订单态\n2. 无新订单态\n3. 截单后高峰态\n4. 网络异常态\n\n### 关键交互逻辑\n\n1. 接单后订单进入“备餐中”。\n2. 拒单需二次确认，并填写拒单原因。\n3. 拒单后系统自动触发退款。\n4. 列表支持按时间倒序。\n5. 需要预留批量接单能力原型。\n\n---\n\n## 8.4 页面 B3：订单详情页\n\n### 页面目标\n\n查看单笔订单完整信息并执行状态更新。\n\n### 页面结构\n\n1. 顶部状态区\n\n   - 当前状态\n   - 订单号\n2. 用户信息区\n\n   - 用户姓名\n   - 联系方式\n   - 部门信息占位\n3. 商品明细区\n\n   - 菜品\n   - 规格\n   - 数量\n   - 备注\n4. 履约信息区\n\n   - 履约方式\n   - 取餐点或自取点\n   - 目标取餐时间\n5. 金额信息区\n\n   - 商品总额\n   - 补贴抵扣\n   - 实付金额\n6. 订单时间线\n7. 底部操作区\n\n   - 接单\n   - 拒单\n   - 标记备餐中\n   - 标记已出餐\n   - 标记配送中\n   - 标记待自取\n   - 标记已完成\n\n### 页面状态\n\n1. 新订单待处理态\n2. 已接单备餐中态\n3. 待自取态\n4. 配送中态\n5. 已完成态\n6. 已取消/退款中态\n\n### 关键交互逻辑\n\n1. 页面主按钮随状态变化。\n2. 不允许跳过状态直接完成。\n3. 如果订单处于取消中或退款中，应在顶部高亮提示。\n\n---\n\n## 8.5 页面 B4：备餐管理页\n\n### 页面目标\n\n让商家集中处理已接单订单，快速推进到出餐状态。\n\n### 页面结构\n\n1. 顶部 Tab\n\n   - 待接单\n   - 备餐中\n   - 待自取\n   - 配送中\n   - 已完成\n2. 列表区\n\n   - 订单号\n   - 菜品摘要\n   - 数量\n   - 取餐时间\n   - 状态\n   - 快捷操作按钮\n\n### 页面状态\n\n1. 备餐中列表态\n2. 待自取列表态\n3. 配送中列表态\n4. 空态\n\n### 快捷操作\n\n1. 标记备餐中\n2. 标记已出餐\n3. 标记待自取\n4. 标记配送中\n5. 标记已完成\n\n---\n\n## 8.6 页面 B5：当餐订单汇总页\n\n### 页面目标\n\n帮助商家在截单后快速查看当餐备餐总量。\n\n### 页面结构\n\n1. 顶部筛选：\n\n   - 今日午餐\n   - 履约方式\n2. 汇总卡片\n\n   - 订单总数\n   - 菜品总数\n   - 待处理数\n3. 菜品汇总表\n\n   - 菜品名称\n   - 规格\n   - 总份数\n4. 订单汇总列表\n\n   - 用户\n   - 菜品摘要\n   - 履约方式\n   - 取餐点\n\n### 页面状态\n\n1. 默认汇总态\n2. 无订单态\n\n---\n\n## 8.7 页面 B6：菜单库存页\n\n### 页面目标\n\n让商家快速查看并调整当餐菜品库存与上下架状态。\n\n### 页面结构\n\n1. 顶部餐次筛选\n2. 分类筛选\n3. 菜品列表\n\n   - 菜品名称\n   - 规格\n   - 当前库存\n   - 销量\n   - 状态\n   - 操作按钮：修改库存、上架、下架\n\n### 页面状态\n\n1. 默认态\n2. 售罄集中态\n3. 下架态\n\n### 关键交互\n\n1. 修改库存使用底部抽屉或弹层。\n2. 库存为 0 时自动显示售罄。\n\n---\n\n## 8.8 页面 B7：退款处理页\n\n### 页面目标\n\n集中查看和处理退款申请。\n\n### 页面结构\n\n1. 顶部状态筛选\n\n   - 待处理\n   - 处理中\n   - 已完成\n2. 退款列表\n\n   - 订单号\n   - 用户\n   - 金额\n   - 申请原因\n   - 当前订单状态\n   - 申请时间\n   - 操作按钮：同意、拒绝、查看详情\n3. 详情弹窗\n\n   - 订单信息\n   - 退款原因\n   - 系统建议动作\n   - 处理备注\n\n### 页面状态\n\n1. 待处理退款态\n2. 无退款态\n3. 退款处理中态\n4. 退款失败人工跟进态\n\n### 关键逻辑\n\n1. 同意退款后，状态进入退款中。\n2. 拒绝退款需填写原因。\n3. 退款结果需同步回员工端。\n\n## 管理后台 PC 端原型详细输入\n\n## 9.1 后台整体布局要求\n\n1. 左侧导航 + 顶部全局栏 + 主内容区。\n2. 主内容区以表格、筛选栏、表单、抽屉、弹窗、分页为主。\n3. 关键页面都要有筛选、重置、查询、导出。\n4. 所有配置页要有保存成功提示。\n5. 关键操作需有二次确认弹窗。\n\n---\n\n## 9.2 页面 C1：后台登录页\n\n### 页面结构\n\n1. 系统名称：订餐系统管理后台\n2. 账号输入框\n3. 密码输入框\n4. 登录按钮\n5. 权限说明占位\n\n### 页面状态\n\n1. 默认态\n2. 登录失败态\n3. 无权限态\n\n---\n\n## 9.3 页面 C2：后台首页/工作台\n\n### 页面目标\n\n为运营、管理员、财务提供系统概览。\n\n### 页面结构\n\n1. 数据概览卡\n\n   - 今日订单数\n   - 待处理退款数\n   - 已支付金额\n   - 已退款金额\n2. 今日餐次状态卡\n\n   - 今日午餐是否启用\n   - 截单时间\n   - 当前可订状态\n3. 快捷入口\n\n   - 配置餐次\n   - 配置菜单\n   - 查看订单\n   - 导出数据\n4. 异常提醒区\n\n   - 商家未接单订单\n   - 退款失败订单\n   - 库存异常菜品\n\n### 页面状态\n\n1. 默认态\n2. 无数据态\n3. 异常高亮态\n\n---\n\n## 9.4 页面 C3：餐次配置页\n\n### 页面目标\n\n配置午餐餐次。\n\n### 页面结构\n\n1. 页面标题：餐次管理\n2. 顶部按钮：\n\n   - 新增餐次\n3. 表格字段\n\n   - 餐次名称\n   - 售卖开始时间\n   - 截单时间\n   - 取餐时间窗口\n   - 支持履约方式\n   - 状态\n   - 操作\n4. 新增/编辑弹窗字段\n\n   - 餐次名称\n   - 生效日期\n   - 售卖开始时间\n   - 截单时间\n   - 取餐开始时间\n   - 取餐结束时间\n   - 履约方式多选\n   - 状态开关\n\n### 页面状态\n\n1. 列表默认态\n2. 无餐次态\n3. 新增弹窗态\n4. 编辑弹窗态\n\n### 关键校验\n\n1. 售卖开始时间 < 截单时间 < 取餐时间窗口结束时间\n2. 至少选择一种履约方式\n\n---\n\n## 9.5 页面 C4：商家管理页\n\n### 页面目标\n\n管理可参与订餐的商家/档口。\n\n### 页面结构\n\n1. 筛选区\n\n   - 商家名称\n   - 状态\n2. 表格字段\n\n   - 商家名称\n   - 档口/门店名称\n   - 联系人\n   - 联系电话\n   - 支持履约方式\n   - 状态\n   - 操作\n3. 新增/编辑商家弹窗\n\n   - 商家名称\n   - 门店名称\n   - 联系人\n   - 联系电话\n   - 地址\n   - 支持履约方式\n   - 状态\n\n### 页面状态\n\n1. 默认态\n2. 无商家态\n3. 新增弹窗态\n4. 停用商家态\n\n---\n\n## 9.6 页面 C5：菜单与菜品配置页\n\n### 页面目标\n\n配置菜品、分类、规格、价格、适用餐次和商家归属。\n\n### 页面结构\n\n1. 顶部筛选区\n\n   - 商家\n   - 餐次\n   - 分类\n   - 状态\n2. 表格字段\n\n   - 菜品名称\n   - 分类\n   - 商家\n   - 规格摘要\n   - 价格\n   - 适用餐次\n   - 上下架状态\n   - 库存\n   - 操作\n3. 新增/编辑菜品抽屉\n\n   - 菜品图片\n   - 菜品名称\n   - 分类\n   - 描述\n   - 规格配置\n   - 售价\n   - 默认库存\n   - 适用商家\n   - 适用餐次\n   - 上下架状态\n\n### 页面状态\n\n1. 默认列表态\n2. 新增菜品态\n3. 编辑菜品态\n4. 下架态\n\n---\n\n## 9.7 页面 C6：库存配置页\n\n### 页面目标\n\n查看并维护不同餐次下的库存。\n\n### 页面结构\n\n1. 筛选区\n\n   - 日期\n   - 餐次\n   - 商家\n   - 分类\n2. 表格字段\n\n   - 菜品名称\n   - 规格\n   - 当前库存\n   - 锁定库存\n   - 已售数量\n   - 状态\n   - 操作\n3. 操作项\n\n   - 调整库存\n   - 批量上架\n   - 批量下架\n\n### 页面状态\n\n1. 默认态\n2. 库存预警态\n3. 售罄态\n\n---\n\n## 9.8 页面 C7：订单查询页\n\n### 页面目标\n\n支持运营、管理员、财务查询订单。\n\n### 页面结构\n\n1. 高级筛选区\n\n   - 日期范围\n   - 餐次\n   - 商家\n   - 用户姓名/手机号\n   - 订单状态\n   - 履约方式\n   - 是否退款\n2. 操作按钮\n\n   - 查询\n   - 重置\n   - 导出\n3. 表格字段\n\n   - 订单号\n   - 用户\n   - 部门\n   - 商家\n   - 餐次\n   - 菜品摘要\n   - 订单金额\n   - 补贴金额\n   - 实付金额\n   - 订单状态\n   - 退款状态\n   - 履约方式\n   - 下单时间\n   - 支付时间\n   - 完成时间\n   - 操作\n\n### 页面状态\n\n1. 默认查询态\n2. 空结果态\n3. 加载态\n\n### 关键交互\n\n1. 点击订单号打开订单详情抽屉。\n2. 可按日期、餐次、商家、状态筛选。\n3. 导出保留当前筛选条件。\n\n---\n\n## 9.9 页面 C8：订单详情抽屉\n\n### 页面目标\n\n在不离开订单列表的情况下查看订单完整信息。\n\n### 抽屉结构\n\n1. 订单基础信息\n2. 用户信息\n3. 商品明细\n4. 履约信息\n5. 金额信息\n6. 状态时间线\n7. 退款信息\n8. 操作日志\n\n### 适用人群\n\n1. 运营\n2. 管理员\n3. 财务\n\n---\n\n## 9.10 页面 C9：导出弹窗/导出页\n\n### 页面目标\n\n导出订单用于对账和统计。\n\n### 页面结构\n\n1. 当前筛选条件确认区\n2. 导出字段勾选区\n3. 导出格式选择\n\n   - Excel\n   - CSV\n4. 导出按钮\n\n### 默认导出字段建议\n\n1. 订单号\n2. 下单日期\n3. 餐次\n4. 用户姓名\n5. 部门\n6. 商家\n7. 菜品明细\n8. 商品总额\n9. 补贴金额\n10. 实付金额\n11. 支付状态\n12. 退款状态\n13. 履约方式\n14. 订单状态\n15. 完成时间\n\n---\n\n## 9.11 页面 C10：退款与异常查看页\n\n### 页面目标\n\n集中查看退款、失败退款、异常订单。\n\n### 页面结构\n\n1. 顶部 Tabs\n\n   - 退款申请\n   - 退款处理中\n   - 退款失败\n   - 异常订单\n2. 列表字段\n\n   - 订单号\n   - 用户\n   - 商家\n   - 金额\n   - 申请原因\n   - 当前状态\n   - 处理人\n   - 更新时间\n   - 操作\n\n### 页面状态\n\n1. 默认态\n2. 异常高亮态\n3. 无数据态\n\n---\n\n## 9.12 页面 C11：补贴配置页\n\n### 页面目标\n\n配置企业补贴规则。\n\n### 页面结构\n\n1. 补贴总开关\n2. 配置方式选择\n\n   - 按餐次配置\n   - 按用户配置\n3. 配置表格\n\n   - 适用对象\n   - 补贴金额\n   - 生效时间\n   - 状态\n4. 操作按钮\n\n   - 新增\n   - 编辑\n   - 停用\n\n### 页面状态\n\n1. 补贴开启态\n2. 补贴关闭态\n3. 无配置态\n\n---\n\n## 9.13 页面 C12：系统规则说明/规则配置页\n\n### 页面目标\n\n沉淀核心业务规则，方便评审和后台查看。\n\n### 页面内容建议\n\n1. 截单规则\n2. 支付超时规则\n3. 取消规则\n4. 退款规则\n5. 履约规则\n6. 商家接单规则\n7. 导出口径说明\n\n## 关键异常场景原型要求\n\n以下异常必须单独出状态页、弹窗或明显态，不可只在备注中略过：\n\n1. 菜品售罄\n2. 库存不足\n3. 超过截单时间\n4. 支付失败\n5. 支付超时关闭\n6. 商家拒单\n7. 用户取消失败\n8. 退款处理中\n9. 退款失败转人工\n10. 商家端无权限处理订单\n11. 后台导出为空\n12. 后台导出成功\n\n## 页面间关键流程要求\n\n### 11.1 员工正常下单流程\n\n1. 首页查看今日午餐\n2. 选择菜品和规格\n3. 加入购物车\n4. 进入购物车\n5. 提交订单\n6. 支付\n7. 支付成功\n8. 查看订单详情\n9. 商家接单\n10. 备餐中\n11. 待自取/配送中\n12. 已完成\n\n### 11.2 员工取消退款流程\n\n1. 订单详情点击取消\n2. 弹出取消说明\n3. 系统判断当前订单状态\n4. 可自动取消则直接取消并退款\n5. 需审核则进入取消中\n6. 最终显示已取消/已退款或取消失败\n\n### 11.3 商家处理流程\n\n1. 商家进入工作台\n2. 查看新订单\n3. 接单或拒单\n4. 已接单订单进入备餐\n5. 标记已出餐\n6. 根据履约方式进入待自取或配送中\n7. 标记完成\n\n### 11.4 后台运营流程\n\n1. 配置餐次\n2. 配置商家和菜单\n3. 配置库存\n4. 查看订单\n5. 导出数据\n6. 查看退款和异常\n\n## 原型文案建议\n\n### 12.1 员工端关键文案\n\n1. 今日午餐\n2. 距离截单还有 25 分钟\n3. 本餐次已截止\n4. 库存不足，请重新选择\n5. 菜品已售罄\n6. 订单已提交，请尽快完成支付\n7. 支付成功，商家将尽快处理\n8. 商家暂无法接单，已为你发起退款\n9. 当前订单暂不可取消\n10. 退款处理中，请稍后查看到账结果\n\n### 12.2 商家端关键文案\n\n1. 今日新订单\n2. 请尽快处理，避免影响备餐\n3. 确认接单后将进入备餐流程\n4. 拒单后系统将自动发起退款\n5. 当前订单正在退款处理中\n\n### 12.3 后台关键文案\n\n1. 餐次配置已保存\n2. 菜单配置已更新\n3. 库存调整成功\n4. 导出任务已创建\n5. 当前筛选条件下暂无订单\n6. 当前存在退款失败订单，请及时处理\n\n## 不允许在原型中出现的内容\n\n1. 红包、满减、会员等级、积分商城。\n2. 骑手地图与即时配送调度。\n3. 多城市、多租户复杂平台配置。\n4. 堂食桌号、排队叫号、桌台管理。\n5. 与企业内部午餐场景无关的营销中心。\n\n## 最终给原型工具的直接指令模板\n\n可将以下内容直接作为 AI 原型工具输入：\n\n> 请为“企业内部员工午餐订餐系统”生成完整产品原型。系统包含三个端：员工端移动端、商家端移动端、管理后台 PC 端。除后台外，其他端全部按移动端设计。\n> 一期范围仅覆盖午餐餐次，需完整体现菜单浏览、菜品详情、购物车、提交订单、支付、支付结果、订单列表、订单详情、取消退款；商家端需体现新订单处理、接单拒单、备餐出餐、当餐汇总、菜单库存、退款处理；后台需体现餐次配置、商家管理、菜单与库存配置、订单查询、订单详情、导出、退款异常查看、补贴配置。\n> 原型必须体现订单状态机、退款状态机、库存校验、截单规则、支付超时规则、补贴开关、两种履约方式（配送到取餐点/到店自取）、异常状态和关键弹窗。\n> 员工端重点突出“当前餐次”“截单倒计时”“状态透明”；商家端重点突出“快速处理订单”；后台重点突出“筛选、配置、导出效率”。\n> 请输出每个页面的默认态、空态、异常态、关键弹窗，并用连线展示主流程和异常流程。不要加入会员、营销、骑手调度、复杂发票税务、堂食桌台等非一期内容。\n\n## 这份输入稿对应的资料来源范围\n\n本文档综合整理自以下已有文档内容，并对少量待确认项做了“可生成原型”的默认处理：\n\n1. `订餐系统PRD.md`\n2. `订餐系统产品方案.md`\n3. `开发前评审与交付清单.md`\n4. `竞品分析与体验研究.md`\n5. `订餐系统-资料` 下的原始资料、摘要资料与合并资料\n\n如进入下一步高保真设计，建议基于本文档继续补：\n\n1. 页面级交互说明\n2. 组件级状态说明\n3. 字段字典\n4. 接口清单\n5. 状态机图",
                "charCount": 16923,
                "children": []
              },
              {
                "id": "T7vSd86AJo4SctxSA2qcyM1en1b",
                "title": "订餐系统制作说明",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1406,
                "type": "article",
                "content": "## 文档目标\n\n本文档用于指导 `FoodOrderingSystem` 前端项目的系统制作与落地实施，目标是在不接后端、全部使用 mock 数据的前提下，基于现有产品方案、PRD、原型输入稿、竞品分析和 Figma 原型，输出一份可直接指导研发实施的详细制作说明。\n\n{{CALLOUT|▫️}}\n\n本文档聚焦：\n1. 明确一期开发范围与不做范围\n2. 将产品文档转成前端可执行的系统结构\n3. 规划三端页面、路由、状态管理、mock 服务和测试方案\n4. 建立“页面实现”与“业务规则实现”的对应关系\n5. 为后续接真实后端预留清晰替换边界\n\n{{/CALLOUT}}\n\n---\n\n## 资料来源\n\n本说明基于以下资料整理：\n\n1. `订餐系统产品方案`\n2. `订餐系统PRD`\n3. `订餐系统原型生成输入稿`\n4. `竞品分析与体验研究`\n5. `开发前评审与交付清单`\n6. `FoodOrderingSystem` 当前前端工程\n7. Figma 原型：\n\n{{EMBED|Figma 设计稿|https://www.figma.com/embed?embed_host=share&url=https://www.figma.com/design/T5vsidEnFbbAPMnFPYI7nj/2422903748-s-team-library?node-id=0-1&p=f&t=z2wWDu7kXGS8eyYK-0}}\n\n---\n\n## Figma MCP 查看记录\n\n本次已通过 Figma MCP 查看该原型根节点元数据，确认这是一个包含多端原型画板的设计文件，已在根节点中识别到以下明确页面：\n\n1. 员工端 - 首页/菜单页\n2. 员工端 - 菜品详情页\n3. 员工端 - 订单详情页\n4. 商家端 - 退款处理页\n\n从已返回的元数据结构可进一步确认：\n\n1. 员工端页面采用移动端尺寸，包含顶部导航、主体内容区、底部固定操作区\n2. 员工端订单详情页包含明显的订单进度时间线、履约信息卡片、订单商品明细区\n3. 商家端退款处理页包含统计卡片、退款申请列表、处理动作按钮和底部导航\n4. 原型命名方式与本地《订餐系统原型生成输入稿》中的三端架构高度一致\n\n本次继续尝试使用 Figma MCP 获取截图和更多节点时，触发了 Figma Starter 额度限制，因此未能继续提取更多节点截图和设计上下文。基于这个限制，本文档中的页面明细以：\n\n1. Figma 已确认的根节点页面命名\n2. 本地《订餐系统原型生成输入稿》的完整页面说明\n3. 本地 PRD 和产品方案中的业务规则\n\n作为综合依据。\n\n结论是：当前文档体系已经足够支持前端先按一期范围落地，无需等待更多设计上下文才能开始系统制作。\n\n---\n\n## 一期系统定位\n\n一期产品定位为：\n\n企业内部员工午餐订餐系统\n\n不是面向开放市场的外卖平台，也不是复杂餐饮 SaaS 平台。因此系统设计必须围绕以下业务特征展开：\n\n1. 明确餐次\n2. 明确截单时间\n3. 明确库存与售罄规则\n4. 明确订单状态流转\n5. 明确取消与退款规则\n6. 明确后台查询与导出能力\n\n系统核心价值不是“流量转化”，而是“规则稳定、履约透明、操作高效、数据可核对”。\n\n---\n\n## 一期范围与不做范围\n\n### 5.1 一期必须覆盖\n\n1. 午餐单餐次\n2. 员工端下单支付闭环\n3. 商家端接单出餐闭环\n4. 取消退款闭环\n5. 后台查询导出闭环\n6. mock 状态机、库存锁定与释放、支付结果模拟、退款结果模拟\n\n### 5.2 一期暂不做\n\n1. 优惠券中心\n2. 会员等级与积分体系\n3. 骑手调度\n4. 多城市开放平台\n5. 多餐次复杂排班\n6. 发票税务复杂流程\n7. 堂食、排队、桌台、叫号能力\n8. 复杂营销体系\n\n### 5.3 一期建议按“可扩展但不外显”的方式预留\n\n1. 多餐次能力\n2. 企业补贴开关\n3. 多履约方式扩展\n4. 商家超时未接单自动处理规则\n5. 导出字段扩展\n\n---\n\n## 当前前端工程现状\n\n`FoodOrderingSystem` 当前是一个基于 Vue 3 的初始化模板工程，技术基础如下：\n\n1. Vue 3\n2. TypeScript\n3. Vite\n4. Vue Router\n5. Pinia\n6. Vitest\n7. Playwright\n\n当前项目状态判断：\n\n1. 路由仍是默认 `Home` / `About` 模板结构\n2. 组件、页面、store 尚未业务化\n3. 没有 mock 数据层\n4. 没有订单、菜单、餐次、退款等领域模型\n\n这意味着项目适合直接从“系统级脚手架”开始建设，而不是在现有业务代码上增量改造。\n\n---\n\n## 系统制作总原则\n\n### 7.1 原则一：先做业务规则中心，再做页面\n\n这个项目的复杂点不在页面数量，而在业务状态控制。如果先堆页面再补规则，会导致三端状态不一致、按钮权限混乱、取消退款逻辑分叉。\n\n### 7.2 原则二：三端同仓、按路由分区\n\n建议在一个前端仓库内完成员工端、商家端、后台端，不拆三个独立项目。这样可以：\n\n1. 共用订单模型和状态机\n2. 共用 mock 数据与 mock 服务\n3. 共用金额计算、状态判断、权限判断逻辑\n4. 减少重复开发\n\n### 7.3 原则三：页面不能直接改业务状态\n\n页面只触发动作，例如：\n\n1. `createOrder`\n2. `payOrder`\n3. `acceptOrder`\n4. `rejectOrder`\n5. `requestCancel`\n6. `approveRefund`\n\n真正的状态变更必须走统一的领域服务和状态机。\n\n### 7.4 原则四：mock 不是静态 JSON，而是“假后端”\n\n不能只靠一堆静态数组渲染页面。必须模拟：\n\n1. 查询\n2. 创建订单\n3. 支付结果\n4. 超时关闭\n5. 商家接单/拒单\n6. 退款流转\n7. 导出结果\n\n### 7.5 原则五：先打通 P0 主流程，再做体验优化\n\n优先级顺序：\n\n1. 员工下单支付\n2. 商家接单出餐\n3. 员工查单取消退款\n4. 后台查询导出\n5. 异常态补齐\n6. 视觉优化和交互动效\n\n---\n\n## 目标系统架构\n\n建议采用以下逻辑结构：\n\n```Plain Text\nUI 页面层\n  -> 路由层\n    -> 页面容器 / 布局层\n      -> Store 层\n        -> 领域服务层\n          -> 规则引擎 / 状态机\n            -> Mock API 层\n              -> Mock Database\n```\n\n### 8.1 页面层职责\n\n负责：\n\n1. 展示数据\n2. 收集用户输入\n3. 调用动作\n4. 展示校验结果、空态、异常态\n\n不负责：\n\n1. 自行决定订单状态跳转\n2. 直接改写订单核心字段\n3. 在多个页面各自复制业务规则\n\n### 8.2 Store 层职责\n\n负责：\n\n1. 当前用户与角色信息\n2. 当前餐次信息\n3. 当前购物车\n4. 订单列表与详情缓存\n5. 商家工作台数据\n6. 后台筛选条件与表格数据\n\n### 8.3 领域服务层职责\n\n负责：\n\n1. 下单校验\n2. 金额计算\n3. 库存锁定\n4. 状态流转控制\n5. 取消退款可行性判断\n6. 导出数据结构生成\n\n### 8.4 Mock API 层职责\n\n负责模拟：\n\n1. 延迟\n2. 成功/失败结果\n3. 查询条件\n4. 列表分页\n5. 状态变更\n6. 导出行为\n\n---\n\n## 建议目录结构\n\n建议在 `FoodOrderingSystem/src` 下按以下方式组织：\n\n```Plain Text\nsrc/\n  app/\n    router/\n    guards/\n    providers/\n  layouts/\n    employee/\n    merchant/\n    admin/\n  pages/\n    employee/\n    merchant/\n    admin/\n  components/\n    common/\n    employee/\n    merchant/\n    admin/\n  modules/\n    meal-session/\n    menu/\n    cart/\n    order/\n    payment/\n    refund/\n    subsidy/\n    export/\n  stores/\n    app/\n    employee/\n    merchant/\n    admin/\n  mock/\n    db/\n    services/\n    scenarios/\n    timers/\n  types/\n  utils/\n  constants/\n  styles/\n```\n\n### 9.1 各目录说明\n\n`layouts/` 用于承载三端不同布局。\n\n`pages/` 按端拆分页面容器，不把所有业务页面混在一起。\n\n`components/` 只放可复用组件，不把页面专属片段硬塞进通用组件目录。\n\n`modules/` 放领域逻辑，是整个系统的核心。\n\n`mock/` 放 fake backend，不建议把 mock 数据散落在页面文件里。\n\n`types/` 集中定义订单、菜品、餐次、退款、导出等 TS 类型。\n\n---\n\n## 三端路由规划\n\n建议采用以下一级路由：\n\n```Plain Text\n/\n/employee/*\n/merchant/*\n/admin/*\n```\n\n### 10.1 员工端路由\n\n```Plain Text\n/employee\n/employee/menu\n/employee/dish/:dishId\n/employee/cart\n/employee/checkout\n/employee/payment/:orderId\n/employee/payment-result/:orderId\n/employee/orders\n/employee/orders/:orderId\n```\n\n### 10.2 商家端路由\n\n```Plain Text\n/merchant\n/merchant/orders/new\n/merchant/orders/preparing\n/merchant/orders/:orderId\n/merchant/summary/current\n/merchant/menu-stock\n/merchant/refunds\n```\n\n### 10.3 管理后台路由\n\n```Plain Text\n/admin\n/admin/dashboard\n/admin/sessions\n/admin/merchants\n/admin/menu\n/admin/stock\n/admin/orders\n/admin/orders/:orderId\n/admin/export\n/admin/refunds\n/admin/subsidies\n/admin/rules\n```\n\n---\n\n## 三端页面制作清单\n\n## 11.1 员工端页面\n\n### A1 启动/身份识别页\n\n目标：\n\n1. 进入系统\n2. 展示企业内部已登录身份\n3. 作为 mock 用户切换入口\n\n必须有：\n\n1. 用户名/部门/手机号简要展示\n2. 今日午餐入口\n3. 进入点餐按钮\n\nmock 要点：\n\n1. 支持快速切换不同员工身份\n2. 支持有补贴/无补贴两类用户\n\n### A2 首页/菜单页\n\n目标：\n\n1. 展示当前可订餐次\n2. 展示截单时间与倒计时\n3. 浏览菜单并快速加购\n\n必须有：\n\n1. 顶部餐次卡片\n2. 截单倒计时\n3. 菜品分类切换\n4. 菜品卡片\n5. 售罄态\n6. 底部购物车浮层\n7. 点餐/订单双 Tab\n\n关键交互：\n\n1. 点击菜品进入详情\n2. 点击加号直接加购\n3. 售罄菜品不可加购\n4. 超过截单显示“本餐次已截止”\n\n### A3 菜品详情页\n\n目标：\n\n1. 展示图文信息\n2. 选择规格和数量\n3. 加入购物车\n\n必须有：\n\n1. 菜品图片\n2. 名称、简介、价格\n3. 规格选择\n4. 数量步进器\n5. 已售罄状态\n6. 底部加入购物车按钮\n\n关键交互：\n\n1. 库存不足时不可提交\n2. 规格切换时价格联动\n\n### A4 购物车浮层/购物车页\n\n目标：\n\n1. 汇总已选商品\n2. 修改数量\n3. 进入结算\n\n必须有：\n\n1. 商品列表\n2. 数量编辑\n3. 商品总额\n4. 配送费\n5. 补贴抵扣\n6. 实付金额\n7. 结算按钮\n\n关键交互：\n\n1. 空购物车不可结算\n2. 数量变更实时校验库存\n3. 跨餐次切换弹窗提示\n\n### A5 提交订单页\n\n目标：\n\n1. 确认履约方式\n2. 确认取餐点/自取信息\n3. 生成待支付订单\n\n必须有：\n\n1. 履约方式选择\n2. 取餐点选择\n3. 联系人信息\n4. 备注输入\n5. 金额明细\n6. 截单时间提示\n7. 取消规则提示\n8. 提交订单按钮\n\n提交前校验：\n\n1. 当前时间是否已截单\n2. 库存是否仍可满足\n3. 餐次是否有效\n4. 履约方式是否已选\n5. 购物车是否为空\n\n### A6 支付页\n\n目标：\n\n1. 展示待支付订单\n2. 模拟支付成功或失败\n3. 展示剩余支付时间\n\n必须有：\n\n1. 订单金额\n2. 倒计时\n3. 支付方式展示\n4. 立即支付按钮\n5. 放弃支付按钮\n\nmock 要点：\n\n1. 支持强制返回成功\n2. 支持强制返回失败\n3. 支持倒计时结束自动关闭\n\n### A7 支付结果页\n\n目标：\n\n1. 展示支付成功/失败反馈\n2. 给出下一步动作\n\n成功态动作：\n\n1. 查看订单\n2. 返回继续点餐\n\n失败态动作：\n\n1. 重新支付\n2. 返回订单\n\n### A8 订单列表页\n\n目标：\n\n1. 按状态查看历史订单\n2. 快速进入订单详情\n\n必须有：\n\n1. 状态筛选 Tab\n2. 订单卡片\n3. 状态文案\n4. 金额、时间、履约方式\n\n状态建议：\n\n1. 待支付\n2. 已支付待接单\n3. 已接单备餐中\n4. 待自取\n5. 配送中\n6. 已完成\n7. 已关闭\n8. 已拒单\n9. 取消中\n10. 已取消\n11. 退款中\n12. 已退款\n\n### A9 订单详情页\n\n目标：\n\n1. 展示订单时间线\n2. 展示履约和金额明细\n3. 允许按规则发起取消\n\n必须有：\n\n1. 订单状态头部\n2. 横向或纵向时间线\n3. 履约信息卡片\n4. 菜品明细\n5. 金额明细\n6. 订单基础信息\n7. 取消/申请取消按钮\n\n### A10 取消订单弹窗/结果弹窗\n\n目标：\n\n1. 告知当前订单是否可取消\n2. 给出取消结果\n\n需要覆盖：\n\n1. 待支付直接取消\n2. 已支付待接单自动取消退款\n3. 已接单备餐中进入申请取消\n4. 已出餐不可线上取消\n\n---\n\n## 11.2 商家端页面\n\n### B1 登录/门店确认页\n\n目标：\n\n1. 选择当前操作商家\n2. 进入工作台\n\n必须有：\n\n1. 商家名称\n2. 当前餐次信息\n3. 进入工作台按钮\n\n### B2 工作台/新订单页\n\n目标：\n\n1. 查看新订单\n2. 接单或拒单\n\n必须有：\n\n1. 今日待处理订单数\n2. 新订单列表\n3. 接单按钮\n4. 拒单按钮\n5. 快速筛选\n\n关键交互：\n\n1. 订单按时间倒序\n2. 接单后进入备餐序列\n3. 拒单后自动进入退款流\n\n### B3 订单详情页\n\n目标：\n\n1. 查看单笔订单完整信息\n2. 执行接单、拒单、更新状态\n\n必须有：\n\n1. 用户信息\n2. 商品明细\n3. 金额信息\n4. 备注\n5. 取餐方式\n6. 订单动作区\n\n### B4 备餐管理页\n\n目标：\n\n1. 批量管理已接单订单\n2. 将订单更新为备餐中、待自取、配送中、已完成\n\n必须有：\n\n1. 状态分组\n2. 批量操作\n3. 快捷更新按钮\n\n### B5 当餐订单汇总页\n\n目标：\n\n1. 按当餐汇总菜品与订单\n2. 辅助备餐\n\n必须有：\n\n1. 当餐总订单数\n2. 菜品汇总\n3. 规格汇总\n4. 自取/配送分类\n\n### B6 菜单库存页\n\n目标：\n\n1. 查看当前餐次菜品库存\n2. 快速上下架和调整库存\n\n必须有：\n\n1. 菜品列表\n2. 当前库存\n3. 上下架状态\n4. 快捷编辑入口\n\n### B7 退款处理页\n\n目标：\n\n1. 查看退款申请\n2. 同意或拒绝退款\n\n必须有：\n\n1. 待处理数量统计\n2. 退款申请卡片\n3. 原因说明\n4. 同意/拒绝按钮\n\n---\n\n## 11.3 管理后台页面\n\n### C1 登录页\n\n目标：\n\n1. 模拟管理员身份登录\n\n### C2 工作台\n\n目标：\n\n1. 查看系统总览数据\n2. 快速进入配置和订单中心\n\n必须有：\n\n1. 今日订单数\n2. 支付成功率\n3. 待退款数\n4. 导出快捷入口\n\n### C3 餐次配置页\n\n目标：\n\n1. 管理午餐餐次配置\n\n必须有字段：\n\n1. 餐次名称\n2. 售卖开始时间\n3. 截单时间\n4. 取餐时间窗\n5. 履约方式可选项\n6. 状态\n\n### C4 商家管理页\n\n目标：\n\n1. 管理商家信息和启停用状态\n\n### C5 菜单与菜品配置页\n\n目标：\n\n1. 按商家和餐次配置菜品\n\n必须有字段：\n\n1. 菜品名称\n2. 图片\n3. 分类\n4. 规格\n5. 售价\n6. 适用餐次\n7. 上下架状态\n\n### C6 库存配置页\n\n目标：\n\n1. 调整库存和售罄状态\n\n### C7 订单查询页\n\n目标：\n\n1. 按多个维度筛选订单\n2. 支持导出\n\n筛选条件至少包括：\n\n1. 日期\n2. 餐次\n3. 商家\n4. 订单状态\n5. 履约方式\n\n### C8 订单详情抽屉\n\n目标：\n\n1. 查看单笔订单全量数据\n\n### C9 导出页/导出弹窗\n\n目标：\n\n1. 配置导出范围\n2. 生成 mock 导出文件\n\n### C10 退款与异常查看页\n\n目标：\n\n1. 查看退款中、退款失败、取消异常等数据\n\n### C11 补贴配置页\n\n目标：\n\n1. 作为一期可开关能力预留配置位\n\n### C12 系统规则说明/规则配置页\n\n目标：\n\n1. 集中展示系统规则\n2. 让运营和管理员理解状态流转口径\n\n---\n\n## 核心业务规则落地说明\n\n## 12.1 餐次规则\n\n规则：\n\n1. 一期仅午餐\n2. 首页默认展示最近可订餐次\n3. 超过截单不可下单\n\n前端落地：\n\n1. 首页顶部必须展示当前餐次和截单时间\n2. 提交订单页必须再次校验餐次状态\n3. 超时后按钮禁用并展示明确提示\n\n## 12.2 菜单与库存规则\n\n规则：\n\n1. 菜品按餐次配置\n2. 库存小于等于 0 自动售罄\n3. 购物车与提交页再次校验库存\n\n前端落地：\n\n1. 菜品卡片展示库存和售罄文案\n2. 菜品详情页步进器受库存上限控制\n3. 提交订单前调用统一库存校验\n\n## 12.3 购物车规则\n\n规则：\n\n1. 购物车按餐次隔离\n2. 一个订单只属于一个餐次\n3. 切换餐次要提示清空购物车\n\n前端落地：\n\n1. 当前购物车必须带 `mealSessionId`\n2. 切换餐次触发确认弹窗\n3. 页面不能混入多个餐次商品\n\n## 12.4 支付规则\n\n规则：\n\n1. 提交订单生成待支付订单\n2. 待支付保留 15 分钟\n3. 超时自动关闭\n4. 支付成功变为已支付待接单\n5. 支付失败允许再次支付\n\n前端落地：\n\n1. 支付页显示倒计时\n2. 倒计时结束后订单自动更新为已关闭\n3. 支付结果页支持重试\n\n## 12.5 库存锁定与扣减规则\n\n规则：\n\n1. 提交订单时锁定库存\n2. 支付成功后扣减实际库存\n3. 超时或放弃支付释放锁定库存\n\n前端 mock 落地：\n\n1. `createOrder` 时写入锁定库存\n2. `payOrderSuccess` 时转为实际扣减\n3. `closeUnpaidOrder` 时释放锁定量\n\n## 12.6 取消与退款规则\n\n规则：\n\n1. 待支付：直接取消，无退款\n2. 已支付待接单：可直接取消并退款\n3. 已接单备餐中：发起取消申请\n4. 已出餐：默认不可线上取消\n5. 商家拒单：自动退款\n6. 退款失败：进入人工处理\n\n前端落地：\n\n1. 订单详情页按钮必须按当前状态动态展示\n2. 页面不能出现超出规则范围的动作按钮\n3. 退款状态需独立展示\n\n## 12.7 履约规则\n\n规则：\n\n1. 支持配送到取餐点\n2. 支持到店自取\n3. 一个订单只能选一种履约方式\n\n前端落地：\n\n1. 提交订单页使用单选结构\n2. 订单详情按履约方式显示不同字段\n\n## 12.8 补贴规则\n\n规则：\n\n1. 一期支持简版固定补贴\n2. 可按用户或按餐次配置\n3. 不可提现，不可跨餐次复用\n\n前端落地：\n\n1. 金额区展示商品总额、配送费、补贴、实付\n2. 无补贴时保留空状态文案\n3. 金额计算必须集中处理\n\n---\n\n## 订单状态机设计\n\n建议订单状态拆为两层：\n\n1. 面向用户展示的统一状态\n2. 内部驱动状态字段\n\n### 13.1 用户展示状态\n\n1. 待支付\n2. 已支付待接单\n3. 已接单备餐中\n4. 待自取\n5. 配送中\n6. 已完成\n7. 已关闭\n8. 已拒单\n9. 取消中\n10. 已取消\n11. 退款中\n12. 已退款\n\n### 13.2 推荐内部状态字段\n\n```Plain Text\npaymentStatus: unpaid | paid | refunding | refunded\nmerchantStatus: pending_accept | accepted | rejected | preparing | ready_pickup | delivering | completed\ncancelStatus: none | requested | cancelled\norderStatus: open | closed | active | finished | aftersale\n```\n\n### 13.3 核心流转\n\n```Plain Text\n待支付 -> 已支付待接单\n待支付 -> 已关闭\n已支付待接单 -> 已接单备餐中\n已支付待接单 -> 已拒单 -> 退款中 -> 已退款\n已支付待接单 -> 取消中 -> 已取消 -> 退款中 -> 已退款\n已接单备餐中 -> 待自取\n已接单备餐中 -> 配送中\n待自取 -> 已完成\n配送中 -> 已完成\n已接单备餐中 -> 取消中 -> 已取消 -> 退款中 -> 已退款\n```\n\n### 13.4 状态机实现要求\n\n1. 任何状态变更必须经过统一函数\n2. 每次变更必须写入时间线\n3. 每次变更必须校验来源状态是否合法\n4. 页面按钮权限由状态机派生，不手写分支散落到页面中\n\n---\n\n## 核心数据模型建议\n\n## 14.1 用户\n\n建议字段：\n\n1. `id`\n2. `name`\n3. `department`\n4. `mobile`\n5. `role`\n6. `subsidyProfileId`\n\n## 14.2 商家\n\n建议字段：\n\n1. `id`\n2. `name`\n3. `status`\n4. `contactName`\n5. `contactPhone`\n6. `pickupModeSupported`\n\n## 14.3 餐次\n\n建议字段：\n\n1. `id`\n2. `name`\n3. `saleStartTime`\n4. `cutoffTime`\n5. `pickupWindowStart`\n6. `pickupWindowEnd`\n7. `fulfillmentModes`\n8. `status`\n\n## 14.4 菜品\n\n建议字段：\n\n1. `id`\n2. `merchantId`\n3. `categoryId`\n4. `name`\n5. `description`\n6. `image`\n7. `price`\n8. `stock`\n9. `soldOut`\n10. `status`\n11. `mealSessionIds`\n12. `specs`\n\n## 14.5 购物车\n\n建议字段：\n\n1. `userId`\n2. `mealSessionId`\n3. `merchantId`\n4. `items`\n5. `subtotalAmount`\n6. `deliveryFee`\n7. `subsidyAmount`\n8. `payableAmount`\n\n## 14.6 订单\n\n建议字段：\n\n1. `id`\n2. `orderNo`\n3. `userId`\n4. `merchantId`\n5. `mealSessionId`\n6. `fulfillmentMode`\n7. `pickupPointId`\n8. `contactName`\n9. `contactMobile`\n10. `remark`\n11. `items`\n12. `amountDetail`\n13. `displayStatus`\n14. `paymentStatus`\n15. `merchantStatus`\n16. `cancelStatus`\n17. `refundStatus`\n18. `timeline`\n19. `availableActions`\n20. `createdAt`\n21. `payExpireAt`\n22. `paidAt`\n23. `completedAt`\n\n## 14.7 退款记录\n\n建议字段：\n\n1. `id`\n2. `orderId`\n3. `reason`\n4. `refundAmount`\n5. `status`\n6. `requestedBy`\n7. `requestedAt`\n8. `handledBy`\n9. `handledAt`\n10. `resultRemark`\n\n---\n\n## Mock 系统设计\n\n## 15.1 Mock 数据库\n\n建议最少准备以下数据集：\n\n1. 用户数据\n2. 商家数据\n3. 餐次数据\n4. 菜品分类数据\n5. 菜品数据\n6. 购物车数据\n7. 订单数据\n8. 退款记录数据\n9. 补贴规则数据\n10. 取餐点数据\n11. 导出任务数据\n\n## 15.2 Mock 服务清单\n\n建议抽象以下服务：\n\n1. `authMockService`\n2. `mealSessionMockService`\n3. `menuMockService`\n4. `cartMockService`\n5. `orderMockService`\n6. `paymentMockService`\n7. `merchantMockService`\n8. `refundMockService`\n9. `adminMockService`\n10. `exportMockService`\n\n## 15.3 关键 mock 接口\n\n### 员工端\n\n1. 获取当前用户\n2. 获取当前可订餐次\n3. 获取菜单列表\n4. 获取菜品详情\n5. 更新购物车\n6. 创建订单\n7. 发起支付\n8. 查询订单列表\n9. 查询订单详情\n10. 发起取消\n\n### 商家端\n\n1. 获取新订单列表\n2. 接单\n3. 拒单\n4. 更新备餐状态\n5. 获取菜单库存\n6. 获取退款申请\n7. 处理退款\n\n### 后台\n\n1. 获取工作台数据\n2. 获取餐次配置列表\n3. 保存餐次配置\n4. 获取菜单配置\n5. 保存菜品配置\n6. 获取库存配置\n7. 查询订单\n8. 获取订单详情\n9. 导出订单\n10. 获取退款异常数据\n11. 保存补贴规则\n\n## 15.4 Mock 场景集\n\n必须预置以下场景：\n\n1. 正常下单并支付成功\n2. 支付失败后重试成功\n3. 支付超时自动关闭\n4. 库存不足阻止提交\n5. 菜品售罄不可加购\n6. 截单后不可下单\n7. 商家拒单自动退款\n8. 已接单备餐中发起取消申请\n9. 已出餐不可线上取消\n10. 退款失败进入人工处理中\n\n---\n\n## Store 设计建议\n\n建议最少拆分以下 store：\n\n1. `useAppStore`\n2. `useEmployeeStore`\n3. `useCartStore`\n4. `useOrderStore`\n5. `useMerchantStore`\n6. `useAdminStore`\n7. `useRuleStore`\n\n### 16.1 useAppStore\n\n负责：\n\n1. 当前登录用户\n2. 当前角色\n3. 全局加载状态\n4. 全局消息提示\n\n### 16.2 useEmployeeStore\n\n负责：\n\n1. 当前餐次\n2. 菜单分类和菜品列表\n3. 页面筛选条件\n\n### 16.3 useCartStore\n\n负责：\n\n1. 购物车项目\n2. 金额汇总\n3. 餐次隔离\n\n### 16.4 useOrderStore\n\n负责：\n\n1. 订单列表\n2. 订单详情\n3. 支付倒计时\n4. 取消和退款动作\n\n### 16.5 useMerchantStore\n\n负责：\n\n1. 新订单列表\n2. 备餐列表\n3. 菜单库存\n4. 退款处理列表\n\n### 16.6 useAdminStore\n\n负责：\n\n1. 配置数据\n2. 查询条件\n3. 表格数据\n4. 导出任务状态\n\n---\n\n## 组件设计建议\n\n建议先沉淀一批跨端通用组件与业务组件。\n\n## 17.1 通用组件\n\n1. 页面头部\n2. 空状态\n3. 加载骨架\n4. 状态标签\n5. 倒计时组件\n6. 金额展示组件\n7. 分段筛选组件\n8. 弹窗组件\n9. 抽屉组件\n10. 确认操作组件\n\n## 17.2 员工端业务组件\n\n1. 餐次信息卡\n2. 菜品卡片\n3. 购物车浮条\n4. 金额明细卡\n5. 订单时间线\n6. 履约信息卡\n\n## 17.3 商家端业务组件\n\n1. 新订单卡片\n2. 订单状态操作条\n3. 当餐汇总卡\n4. 退款申请卡\n\n## 17.4 后台业务组件\n\n1. 筛选表单\n2. 配置表格\n3. 订单详情抽屉\n4. 导出弹窗\n5. 规则说明卡片\n\n---\n\n## 视觉与交互方向\n\n基于竞品分析和当前原型输入稿，一期不建议做成“外卖平台式重营销视觉”，建议整体方向如下：\n\n1. 信息优先\n2. 规则透明\n3. 状态清晰\n4. 低干扰\n5. 快速操作\n\n### 18.1 员工端\n\n建议重点突出：\n\n1. 当前餐次\n2. 截单倒计时\n3. 菜品图文和价格\n4. 购物车入口\n5. 状态反馈\n\n### 18.2 商家端\n\n建议重点突出：\n\n1. 待处理订单数\n2. 当前餐次\n3. 快捷动作按钮\n4. 列表卡片密度\n\n### 18.3 后台\n\n建议重点突出：\n\n1. 查询效率\n2. 配置效率\n3. 表格可读性\n4. 筛选和导出路径短\n\n---\n\n## 开发顺序建议\n\n建议按以下四阶段推进。\n\n## 19.1 阶段一：系统骨架\n\n完成内容：\n\n1. 路由改造\n2. 三端布局\n3. 类型定义\n4. mock 数据库初始化\n5. 状态机初版\n6. 基础 store\n\n目标：\n\n让项目从模板工程变成可承载业务的系统骨架。\n\n## 19.2 阶段二：员工端主流程\n\n完成内容：\n\n1. 首页/菜单页\n2. 菜品详情页\n3. 购物车\n4. 提交订单\n5. 支付\n6. 支付结果\n7. 订单列表\n8. 订单详情\n\n目标：\n\n打通“浏览菜单 -> 下单 -> 支付 -> 查单”的闭环。\n\n## 19.3 阶段三：商家端与后台闭环\n\n完成内容：\n\n1. 商家工作台\n2. 接单/拒单\n3. 备餐管理\n4. 菜单库存\n5. 退款处理\n6. 后台工作台\n7. 餐次配置\n8. 菜单与库存配置\n9. 订单查询\n10. 导出\n\n目标：\n\n打通“商家履约 + 后台运营”的闭环。\n\n## 19.4 阶段四：异常态与验收补齐\n\n完成内容：\n\n1. 库存不足\n2. 售罄\n3. 支付失败\n4. 支付超时\n5. 商家拒单\n6. 取消失败\n7. 退款失败\n8. 导出空结果\n\n目标：\n\n让系统满足 PRD 中主流程、规则、异常三类验收要求。\n\n---\n\n## 测试与验收规划\n\n## 20.1 单元测试重点\n\n1. 金额计算\n2. 补贴抵扣\n3. 状态机流转\n4. 取消退款规则判断\n5. 截单判断\n6. 库存锁定与释放逻辑\n\n## 20.2 集成测试重点\n\n1. 加购后购物车金额联动\n2. 提交订单前校验\n3. 支付倒计时关闭订单\n4. 订单详情时间线渲染\n5. 商家接单后员工端状态更新\n\n## 20.3 E2E 重点\n\n1. 员工完成一次正常订餐\n2. 员工支付失败后重试成功\n3. 员工待支付超时关闭\n4. 商家接单并更新为完成\n5. 商家拒单触发自动退款\n6. 员工申请取消进入审核\n7. 后台按筛选条件查询并导出\n\n---\n\n## 开发前必须锁定的事项\n\n虽然 mock 项目可以先做，但以下事项最好先在文档层锁定：\n\n1. 一期是否严格只做午餐\n2. 补贴是否在默认场景中打开\n3. 配送与自取是否同时展示\n4. 商家超时未接单的默认 mock 策略\n5. 导出字段清单\n6. 员工身份来源和 mock 登录方案\n\n如果这些事项未锁定，最容易返工的页面是：\n\n1. 提交订单页\n2. 订单详情页\n3. 商家工作台\n4. 后台订单查询页\n5. 补贴配置页\n\n---\n\n## 对 `FoodOrderingSystem` 的实施建议结论\n\n结论如下：\n\n1. 当前工程适合直接改造成三端同仓的业务系统\n2. 一期可以完全不依赖后端，以 mock 服务方式跑通完整业务流程\n3. 真正的研发重点是“状态机 + 规则中心 + mock 服务层”，不是先堆页面\n4. Figma 原型已确认与本地原型输入稿方向一致，可作为页面结构和布局参考\n5. 在 Figma MCP 额度恢复前，页面细节可以优先按照本地《订餐系统原型生成输入稿》执行\n\n推荐下一步产出顺序：\n\n1. 先输出《前端模块拆解清单》\n2. 再输出《Mock 接口与数据结构设计》\n3. 最后开始实际代码搭建\n\n---\n\n## 附：推荐的最小可交付版本\n\n如果要尽快做出一个可演示版本，建议最小版本只做以下内容：\n\n### 员工端\n\n1. 首页/菜单页\n2. 菜品详情页\n3. 购物车\n4. 提交订单页\n5. 支付页\n6. 订单列表\n7. 订单详情\n\n### 商家端\n\n1. 新订单页\n2. 订单详情页\n3. 备餐管理页\n4. 退款处理页\n\n### 后台\n\n1. 餐次配置页\n2. 菜单与库存配置页\n3. 订单查询页\n4. 导出弹窗\n\n### 系统层\n\n1. 订单状态机\n2. 支付超时\n3. 库存锁定\n4. 商家拒单自动退款\n5. 取消申请流程\n\n这个版本已经足够支撑产品演示、课堂展示、流程验证和前端开发训练。",
                "charCount": 14615,
                "children": []
              },
              {
                "id": "FwtFda0L1oseSdxWyJJcEsADnqc",
                "title": "订餐系统产品设计与前端实现",
                "level": 2,
                "parent": "UpQwdPnkoo9riox1hNLcV5ewnqf",
                "order": 1407,
                "type": "article",
                "content": "### 先看效果\n\n经过产品设计、原型生成和前端开发后，项目最终完成在线部署，形成可访问的订餐系统。\n\n##### **👉在线访问地址**\n\n{{LINK|在线演示|https://food.19547452220.xyz/}}\n\n## 使用到的 Skill\n\n在产品设计与文档产出过程中使用了来自 `Fokkyp/claude-skills` 项目的 skill 能力支持，用于辅助完成竞品分析、PRD 生成、产品方案整理以及原型输入稿组织等工作。\n\n# Skills\n\n一个用于存放可复用 Skills 的仓库。每个 skill 都是独立目录，入口文件为 `SKILL.md`，可按场景直接复用或继续扩展。\n\n### 方式一：安装到个人技能目录\n\n安装后可在所有项目中使用：\n\n```Bash\ngit clone https://github.com/Fokkyp/claude-skills.git\nmkdir -p ~/.claude/skills\ncp -R claude-skills/prd-generator ~/.claude/skills/\ncp -R claude-skills/competitive-analysis ~/.claude/skills/\n```\n\n### 方式二：安装到项目目录\n\n仅在当前项目生效：\n\n```Bash\ngit clone https://github.com/Fokkyp/claude-skills.git\nmkdir -p .claude/skills\ncp -R claude-skills/prd-generator .claude/skills/\ncp -R claude-skills/competitive-analysis .claude/skills/\n```\n\n## Included Skills\n\n### `prd-generator`\n\n功能：\n\n- 通过问答逐步收集产品背景、目标用户、功能需求和非功能需求\n- 生成 PRD 大纲、完整 PRD 文档和 Mermaid 流程图\n- 支持竞品研究、模块 review 和内容优化\n\n使用示例：\n\n```Plain Text\n帮我创建一份PRD，产品是一个 AI 会议纪要助手\n帮我完善用户痛点这个模块，目标用户是产品经理\n基于收集的信息，生成完整的 PRD 文档\n```\n\n### `competitive-analysis`\n\n适用于竞品分析、竞品调研和多产品对比。\n\n{{CALLOUT|▫️}}\n\n功能：\n- 支持单品拆解与多品对比两种模式\n- 先确认分析范围，再进行信息收集与报告撰写\n- 支持快速分析和深度分析，并结合常见分析框架输出结构化报告\n\n{{/CALLOUT}}\n\n{{CALLOUT|▫️}}\n\n使用注意事项：\n- 建议使用上下文长度 `1M` 以上的模型，例如 `Claude Opus 4.6 [1M]`\n- 在 `GPT-5.4 xhigh` 的测试中，任务结束时通常只剩约 `25%` 上下文\n- 如果是复杂分析、竞品较多或资料较长，较小上下文模型可能无法完整跑完流程\n- 遇到上下文不足时，建议缩小分析范围、减少竞品数量，或拆成多轮执行\n\n{{/CALLOUT}}\n\n使用示例：\n\n```Plain Text\n帮我分析一下 Notion AI\n对比 Cursor、GitHub Copilot 和 Windsurf，做一份竞品分析\n分析我们和竞品的差距，重点看 AI 功能和商业模式\n```\n\n## How to Use\n\n1. 选择对应的 skill 目录。\n2. 阅读其中的 `SKILL.md`，了解触发条件、工作流和输出要求。\n3. 在 Claude 中直接用自然语言描述任务，或使用 `/skill-name` 直接调用。\n\n如果某个 skill 包含额外资料，例如 `references/`，这些文件用于补充分析框架、图表规范或采集流程。\n\n例如：\n\n```Plain Text\n/prd-generator\n/competitive-analysis\n```\n\n## Repository Structure\n\n```Plain Text\n.\n├── README.md\n├── AGENTS.md\n├── prd-generator/\n│   └── SKILL.md\n└── competitive-analysis/\n    ├── SKILL.md\n    └── references/\n```\n\n{{CALLOUT|▫️}}\n\n**本项目中重点使用或参考的 skill 能力包括：**\n- `competitive-analysis`：用于辅助梳理竞品范围、对比维度、体验研究结论和产品启发。\n- `prd-generator`：用于辅助组织产品背景、目标用户、功能范围、业务流程、页面说明、验收标准等 PRD 内容。\n- 产品文档与原型输入整理相关能力：用于将产品方案进一步转化为可输入到原型生成工具的结构化说明。\n\n{{/CALLOUT}}\n\n这些 skill 帮助项目在早期阶段更快形成结构清晰、逻辑完整、可继续传递给设计和开发环节的文档材料。\n\n## 项目产出物\n\n本项目完整产出了从产品到开发的多类材料。\n\n### 产品设计相关内容\n\n位于 `文档产出/` 目录，主要包括：\n\n- `竞品分析与体验研究.md`\n- `订餐系统产品方案.md`\n- `订餐系统PRD.md`\n- `开发前评审与交付清单.md`\n- `订餐系统系统制作说明.md`\n\n这些文档用于说明项目背景、用户角色、核心流程、功能范围、业务规则、页面结构、交付标准和开发边界。\n\n### 原型生成输入稿\n\n核心文件：\n\n- `文档产出/订餐系统原型生成输入稿.md`\n\n该文档承接 PRD 和产品方案，用于向 Stitch 输入更明确的页面、组件、状态和交互要求，是从产品文档走向设计图的重要中间产物。\n\n### Stitch 生成的设计图/原型图\n\n相关文件位于：\n\n- `原型图/`\n\n该目录保存了 Stitch 生成的原型页面、截图和页面代码，为后续前端界面还原提供参考。\n\n### 前端开发代码\n\n前端工程位于：\n\n- `FoodOrderingSystem/`\n\n主要包含：\n\n- Vue 3 前端项目代码。\n- 页面组件与布局。\n- 路由配置。\n- 状态管理。\n- Mock 数据和业务服务。\n- 构建与测试相关配置。\n\n### 最终在线项目\n\n项目已完成部署，可通过以下地址访问：\n\n{{LINK|在线演示|https://food.19547452220.xyz/}}\n\n## 项目目录结构\n\n```Plain Text\n.\n├── FoodOrderingSystem/          # 前端工程代码\n├── 原型图/                       # Stitch 生成的设计图、截图与原型代码\n├── 文档产出/                     # 产品设计、PRD、竞品分析、原型输入稿等文档\n├── 订餐系统-资料/                # 项目资料\n└── README.md                    # 项目说明文档\n```\n\n## 在线体验\n\n项目在线访问地址：\n\n{{LINK|在线演示|https://food.19547452220.xyz/}}",
                "charCount": 3216,
                "children": []
              }
            ]
          },
          {
            "id": "V0mmdFj8ko7VGnxSHzOc6YiZnC5",
            "title": "VibeCoding页面丑怎么解决",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 14,
            "type": "group",
            "content": "# VibeCoding页面丑怎么解决",
            "charCount": 19,
            "children": [
              {
                "id": "QLEFdB73Rofk38xuTIMcDZrXn8N",
                "title": "页面太丑？2个小技巧+3个网站做出高级感界面",
                "level": 2,
                "parent": "V0mmdFj8ko7VGnxSHzOc6YiZnC5",
                "order": 1501,
                "type": "article",
                "content": "话不多说，直接开始！\n\n#  一、提升页面高级感的小技巧\n\n## 截图\n\n先让它做一个APP界面。\n\n它给到你的界面是这样的，不是很好看。\n\n然后打开下面推荐的网站godly找一个你喜欢的界面风格，比如下图\n\n刷刷刷的就生成出来了，看看效果很不错！\n\n看下前后对比，好看多了！\n\n## 2.提取提示词\n\n你想从一开始就固定好设计风格，再进行开发，那你就可以把你喜欢的风格图，发给AI，让它提取提示词。我这里就用上面生成出来的UI图来做参考，比如：\n\n然后它中英文的提示词都给你整了，比如整体氛围、色彩搭配、图形与线条等。\n\n那我们试试用这个提示词来做一个读书APP。\n\n这时候就会做出风格差不多的界面了！\n\n# 二、审美培养\n\n除了上面两个提升页面高级感的小技巧，我们平时还需要提升审美，下面就推荐三个网站，大家有空就去看看。\n\n## 1.godly\n\n链接：http://godly.website/如果你追求的是那种让人眼前一亮、很有创意感的视觉效果，那一定要去看下这个网站。这里的风格通常比较大胆、前卫，非常适合那种艺术人文感比较强的产品。\n\n我平时在用Vibe Coding工具做产品的时候，如果觉得视觉太死板了，就会去这里找灵感。我会把我喜欢的那些交互动效录屏下来，然后让AI去学习和模仿这种感觉。有时候，一个好玩的交互小细节，就能让整个产品的气质完全不一样。\n\n## mobbin\n\n链接：https://mobbin.com/很多朋友在做页面的时候，大框架没问题，但一遇到具体的小页面就卡住了。比如搜索页该长什么样？设置页怎么排版才不乱？弹窗提示该怎么写？\n\n这个网站就是专门解决这些细节问题的。它支持按照不同的行业和UI元素进行筛选。如果你刚好有一个页面不知道该怎么画，直接去这里搜索对应的关键词，看看别人是怎么处理这些细节的。它非常接地气，能帮你把那些不起眼的角落也做得非常专业。\n\n## pageflows\n\n链接：https://pageflows.com/这个网站它收录了全球很多一线热门产品的完整UI设计页面。它最厉害的地方在于，它不只是给你看几张静态的图片，而是有非常详细的屏幕录像。\n\n比如你想看一些顶尖公司是怎么做用户注册流程的，或者他们的交互逻辑是怎么设计的。\n\n在这个网站里，你可以看到像Airbnb这些优秀产品的每一个操作细节。我们可以直接观察人家的按钮放在哪，间距是多少，页面跳转的时候是什么感觉。向最优秀的产品学习，是提升审美最快的捷径。\n\n其实在AI时代，我们作为设计分享者或者开发者，最核心的竞争力正在发生变化。你会发现，会不会画图已经变得没那么重要了，重要的是你有没有一套自己的审美判断力。AI就像是一面镜子，你喂给它什么水平的设计，它就会回馈给你什么水平的页面。学会选出好的设计，本身就是一种很了不起的能力。我们不必因为自己不是专业美院出身而感到焦虑。在这个工具触手可及的时代，只要我们保持好奇心，多去看好的东西，多去尝试把好的审美应用到自己的作品里，每个人都能做出既好用又好看的产品。愿我们在AI的浪潮里，都能找到属于自己的那份创造力，一起做出更有温度、更有质感的设计。",
                "charCount": 1311,
                "children": []
              },
              {
                "id": "Q7CcdNLAdow82OxFoZZclnFInGg",
                "title": "Vibe coding做的网站太难看怎么办",
                "level": 2,
                "parent": "V0mmdFj8ko7VGnxSHzOc6YiZnC5",
                "order": 1502,
                "type": "article",
                "content": "用 Codex 做了半天 Vibe coding，网站跑起来了，功能也对了，但打开一看——白底的底、渐变紫色的主题、整整齐齐的卡片式布局。一眼就知道这是 AI 做的（如下图所示）。\n\n两种比较实用的方法，可以让做出来的网站提升几个档次。\n\n不需要你懂设计，更不需要你会写代码，至少就可以做出领先于同行 80% 水准的网页出来。\n\n# 方法一：给 Codex 加一段设计风格系统提示词\n\n在做 Vibe coding 之前，先输入一段系统级的提示词。\n\n> **字体排版：** 选用独特且富有表现力的字体，避免使用 Inter、Roboto、Arial。将展示性字体与精致的正文字体搭配使用。\n>\n> **色彩与主题：** 通过 CSS 变量构建统一的美学风格，采用主色调搭配鲜明点缀色，避免在白色背景上使用紫色渐变。\n>\n> **动态效果：** 添加错落有致的入场动画、滚动触发的呈现效果，以及带来惊喜的悬停交互状态，优先采用纯 CSS 实现方案。\n>\n> **空间构成：** 运用不对称布局、元素叠压、对角线流向，搭配充裕的留白或精心控制的密集排版。\n>\n> **背景设计：** 通过渐变网格、噪点纹理、几何图案、颗粒叠加层营造氛围感——避免使用纯白色背景。\n\n这段提示词的作用就是覆盖掉 Codex code 的默认设计，从而让它有基本的美感。当然这个方式测下来，也只能让原本 50 分的设计，差不多做到 60 分，就是看上去过得去，但是远达不到比较有质感或者比较让人眼前一亮。\n\n# 方法二：直接用设计提示词网站，复制风格\n\n如果你想更稳定，更可以做出更好质感的 Vibe coding 作品出来，那我更推荐你直接用提示词网站。这类提示网站的逻辑也很简单：他们汇总市面上各种好看的设计，将这些设计做成固定的提示词。你只需要在 Vibe coding 之前，先去这些网站上选择一个你觉得比较好看的设计风格。然后在 Vibe coding 的时候，输入这些提示词，就可以做出比较好看且有质感的设计了。这样就算你完全不懂设计，也至少能达到 80 分左右的设计水平。下面的几个我常用到的都超级简单，复制粘贴即可。\n\n## 重点推荐第一个：designprompts.dev\n\n这个网站提供了大约 30 种常规的设计风格。\n\n设计覆盖了目前主流的网站审美，从极简主义到赛博朋克、从新拟态到新粗野设计。你完全不需要懂这些专业名词，只需要找一个你觉得还挺不错的设计风格，把它的 Prompt 复制粘贴下来就好了。\n\n## 另一个网站是：https://www.uiprompt.site/\n\n它同样提供 70 多种常规的设计风格。但怎么说呢，有些风格好看，有些风格看起来也很一般，这个主要取决于你个人的审美。\n\n使用方法也同样很简单，找到喜欢的风格后，把它的提示词复制下来。在你做网站的时候，告诉 Codex 就行了\n\n## 同类型 https://www.uiprompt.dev/\n\n这个网站也提供了 20 多种常规的设计风格，可供你快速地选择和粘贴 Prompt。它比较贴心的是，还提供了移动端的设计，供你参考。\n\n## 同类型 https://Codexkit.github.io/frontend-design-pro-demo/\n\n这个网站给到的提示词中，有几个网站的交互效果做的蛮不错的。如果你对交互要求比较高，可以参考下这个网站给到的示范。使用方法也同样是复制和粘贴 prompt 即可。\n\n# 两个方法结合用，效果最好\n\n我自己现在的用法是这样的：**第一步用方法一——把设计美学系统提示词加进 Codex Code**，相当于给它设定一个基本的审美底线，排除掉最「AI 味」的那些默认选择。**第二步用方法二——从上面给到的提示词网站里挑一个具体的风格**，那些网站加起来都上百个风格了，可以从中挑选一个自己喜欢的风格，给 Codex 一个明确的参考方向。两个方法叠加下来，出来的效果会稳定很多。",
                "charCount": 1654,
                "children": []
              },
              {
                "id": "H29WdzIZaofnWBxdaomcDeRnnqg",
                "title": "为什么一眼看出AI味？8个VibeCoding参考库",
                "level": 2,
                "parent": "V0mmdFj8ko7VGnxSHzOc6YiZnC5",
                "order": 1503,
                "type": "article",
                "content": "# 01\n\n**PART**\n\n**先给脑子填点画面，再动手**\n\nFIND INSPIRATION · 找灵感\n\n对着空白页面直接让 AI 发挥，大概率翻车。我一般先去 **CodePen** 逛一圈——全球前端玩家的实验性作品都堆在这，各种 CSS 动效、SVG 小把戏、Canvas 交互，想要的效果十有八九能找到影子。\n\n地址：https://codepen.io/\n\n它给的不是现成答案，而是“原来这样也行”的启发。看到一个效果，不需要弄懂底层原理，能描述出“这种感觉”就够了，转头告诉 AI，它就能顺着方向把代码写出来。不注册也能看代码，免费。\n\n# 02\n\n**PART**\n\n**基础组件别自己造轮子**\n\nPICK COMPONENTS · 挑组件\n\n方向有了，具体到按钮、卡片、表单这些基础件，直接挑现成的更快。这里有两个常被搞混、但适用场景完全不同的选择。\n\n **Uiverse**\n\n纯开源组件市场，6000多个社区贡献组件，按钮、开关、加载动画这些常见元素都能找到，实时预览、直接复制，支持导出 React、Vue、Svelte 等多种格式，还能拖进 Figma。优点是选择多、门槛低，缺点是风格比较杂，不同组件拼在一起可能有点违和。\n\n地址：https://uiverse.io/\n\n **DaisyUI**\n\n完全不同的思路——不是组件市场，而是给 Tailwind CSS 封装了一整套语义化类名和统一主题系统。如果项目本身是 Tailwind 技术栈，用它拼出来的东西天然风格统一，不会有“东拼西凑”的感觉，内置几十种主题，一行代码切换整站风格。\n\n地址：https://daisyui.com/\n\n**Uiverse**\n\n选择多、随便挑\n\nvs\n\n**DaisyUI**\n\n整站风格统一\n\n一句话区分：想要选择多、随便挑，用 Uiverse；想要整站风格统一，用 DaisyUI。两者不是竞品，是两种拼法。\n\n# 03\n\n**PART**\n\n**整页拼装，按赶工场景挑**\n\nASSEMBLE PAGE · 拼页面\n\n组件之上，真正拉开效率差距的是整块页面怎么拼。三个网站，对应三种不同的赶工场景。\n\n **Shadcn Blocks**\n\n适用场景：React + Tailwind 技术栈，想做正经产品。特点：1700+区块、17套完整模板，专业设计团队打磨，风格统一，免费部分够日常用，全解锁单套 79 美元。\n\n地址：https://www.shadcnblocks.com/\n\n **Float UI**\n\n适用场景：创业项目赶工期，先出个能看的 demo。特点：首页、Hero 区、定价页等 SaaS 常用板块齐全，风格简洁现代，免费，不引入多余依赖。\n\n地址：https://floatui.com/\n\n **Aceternity UI**\n\n适用场景：营销页 / 落地页，追求第一眼惊艳。特点：悬浮特效、动态卡片、渐变背景、视差滚动，基于 Tailwind + Framer Motion，免费额度有限。\n\n地址：https://ui.aceternity.com/\n\n**优先级排法很简单：**先看技术栈对不对，再看时间紧不紧，最后看要不要靠视觉冲击力取胜。\n\n# 04\n\n**PART**\n\n**动效才是拉开差距的最后一公里**\n\nADD MOTION · 调动效\n\n页面结构对了之后，静态和动态之间的差距，才是普通页面和高级页面的分水岭。\n\n **React Bits**\n\n110 多个基于 React + Framer Motion 的动画组件，文本动画、悬浮交互、弹性菜单这些常见需求基本覆盖，每个组件带完整 TypeScript 类型，改几个参数就能用，开源免费。它解决的是“有没有动效”的问题。\n\n地址：https://reactbits.dev/\n\n **Anime.js**\n\n压缩后只有 9kb，却能把动画曲线控制得很精准。常见用法：先让 AI 生成基础结构，加一句“这里要弹性回弹”，生成完再用 Anime.js 精调参数，出来的效果才有专业感。官方文档写得很细，示例都能在线预览。\n\n地址：https://animejs.com/\n\n两者不冲突，很多时候是一起用的。\n\n**速查表**\n\n8 个网站一图速记\n\n- 脑子里没画面 → **CodePen**https://codepen.io/\n- 项目是 Tailwind 技术栈 → **DaisyUI**https://daisyui.com/\n- 想要海量组件随便挑 → **Uiverse**https://uiverse.io/\n- React + Tailwind 做正经产品 → **Shadcn Blocks**https://www.shadcnblocks.com/\n- 赶时间出 MVP → **Float UI**https://floatui.com/\n- 做营销页追求视觉冲击 → **Aceternity UI**https://ui.aceternity.com/\n- React 项目加动效 → **React Bits**https://reactbits.dev/\n- 精细控制动画节奏 → **Anime.js**https://animejs.com/\n\n**工具从头到尾没变，变的是脑子里这本“参照词典”的厚度——跟 AI 沟通时，才说得清自己要什么。**",
                "charCount": 2266,
                "children": []
              }
            ]
          },
          {
            "id": "R2lcdy0beoQrAPx1ym9cNsnPnlg",
            "title": "AI Agent搭建：从零开始vibecoding你的第一个Agent",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 15,
            "type": "article",
            "content": "# AI Agent 搭建：从零开始 vibecoding 你的第一个Agent（附完整代码）\n\n市面上的 Agent 教程，要么太浅、要么太碎。真正能让你从\"我想做一个Agent\"到\"我做出了一个能用的 Agent\"的完整路径，几乎找不到。\n\n文章很长，先给个导航。文中**大写加粗**的都是小标题，一共 8 个，每个配一张图，方便你直接跳着看：\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n1. Agent 是怎么工作的\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n1. 给 Agent 加记忆\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n1. 五种工作流模式\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n1. 让 Agent 跑起来\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n1. 构建你的第一个 Agent\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n1. 多 Agent 协作\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n{{COLUMNS}}\n\n{{COL|0.500000}}\n\n1. 怎么用好工具\n\n{{/COL}}\n\n{{COL|0.500000}}\n\n1. 收尾\n\n{{/COL}}\n\n{{/COLUMNS}}\n\n---\n\n## Agent 是怎么工作的\n\n{{MERMAID|flowchart TD\n  U[\"1. 用户输入\"] --> T[\"2. LLM 思考\"]\n  T --> D{\"3. LLM 决策：回复或调用工具\"}\n  D -->|直接回复| R[\"回复用户\"]\n  D -->|需要工具| E[\"4. 执行工具：搜索 / 计算器 / API 调用\"]\n  E --> G[\"获取结果\"]\n  G --> F[\"5. 结果回传给 LLM\"]\n  F --> T}}\n\n先搞清楚底层逻辑，不然你根本不知道为什么要用 Agent，以及什么时候该用 Agent。\n\n所有 Agent 的核心循环都是一样的：\n\n**用户输入 → LLM 思考 → LLM 决定（回复还是调用工具）→ 如果调用工具：执行，把结果传回 → 重复**\n\nLLM 是\"大脑\"，负责推理。工具是\"手\"，负责执行具体动作（计算器、网页搜索、文件读写）。记忆是\"笔记本\"，记录已经发生的事情。不管你用 LangGraph、CrewAI、Anthropic 的 SDK 还是 OpenAI 的 Agents SDK，框架只是在这个循环上包了一层抽象，本质没变。\n\n### 增强版 LLM\n\n普通 LLM 输入文本、输出文本。增强版 LLM 加了三个能力：\n\n- **工具（Tools）：**模型可以调用的函数，计算器、数据库、API、文件操作等。Anthropic 通过 input_schema 暴露工具，OpenAI 用 function 对象包装参数。\n- **检索（Retrieval）：**从外部来源拉取相关信息，搜索引擎、文档、向量数据库。\n- **记忆（Memory）：**通过消息历史或持久化存储，在多次交互中保留信息。\n\n### 工作流 vs. 真正的 Agent\n\n选型的时候搞清楚这个区别很重要。工作流是确定性的，你的代码控制执行流程，同样的输入永远走同一条路，适合步骤固定、定义明确的任务，成本也低。Agent 是动态的，LLM 自己决定下一步，可以反复调用工具，适合开放式任务，但成本更高。\n\n正确的做法是：**先用简单的工作流试试，看能不能满足需求，再考虑升级成完全自主的 Agent。**\n\n---\n\n## 五种工作流模式\n\n大部分问题其实根本不需要 Agent 就能解决。这五个模式是 Anthropic 文档记录、被业界广泛采用的常见方案，每个都依赖增强版 LLM。\n\n### 模式一：Prompt Chaining（链式提示）\n\n把任务拆成顺序执行的步骤，每个 LLM 调用处理前一个的输出。在步骤之间加程序化的\"门卫\"来验证质量。\n\n**适用场景：** 任务能干净地分解成固定子任务。用速度换精度，让每个 LLM 调用更简单。\n\n**例子：** 生成营销文案再翻译。写大纲、验证覆盖了关键主题、再写完整文档。\n\n### 模式二：Routing（路由）\n\n对输入进行分类，然后分发给专门的处理器。每个处理器有自己的优化 prompt。\n\n**适用场景：** 不同类别的输入需要完全不同的处理方式。客服工单分类是经典例子。\n\n### 模式三：Parallelisation（并行化）\n\n同时跑多个 LLM 调用。Sectioning 把任务拆成独立的子任务并行处理；Voting 跑同一个任务多次，聚合结果获得更高置信度。\n\n**适用场景：** 子任务相互独立（sectioning），或者需要对关键决策达成共识（voting）。\n\n### 模式四：Orchestrator-Workers（编排器-工作者）\n\n一个中心 LLM（编排器）动态拆分任务，分发给 worker LLM。和并行化不同，子任务不是预定义的，编排器在运行时决定。\n\n**适用场景：** 复杂任务，无法提前预知结构。跨多文件生成代码、研究任务、写报告。\n\n### 模式五：Evaluator-Optimiser（评估器-优化器）\n\n一个 LLM 生成输出，另一个评估并给出反馈。如果评估不通过，反馈循环回去。反复直到满足质量标准。\n\n**适用场景：** 有明确评估标准，迭代优化能带来可衡量价值的场景。翻译、代码生成、写作任务。\n\n---\n\n## 构建你的第一个 Agent\n\n这部分是文章的核心——怎么把\"我想要一个 Agent 帮我做 XYZ\"变成真实可用的东西。\n\n最简单的心法就五步：\n\n1. 把工作写下来\n2. 决定它需要什么工具\n3. 告诉模型怎么表现\n4. 用 5 个真实例子测试\n5. 只有失败了才加复杂度\n\n你不需要同时掌握五个框架才能搭 Agent。对普通人来说，最好的起点就两个：\n\n- **Anthropic：**如果你想要一个能操作文件、跑 shell 命令、做网页搜索、coding 能力强的\"能干的操作员\"\n- **OpenAI：**如果你想要一个开发体验干净、有托管工具、handoffs、guardrails、能快速上生产的 SDK\n\n这份指南主要讲这两个。\n\n### 最简心智模型\n\n构建 Agent 之前，先回答这四个问题：\n\n1. **要达成什么结果？Agent 实际要产出什么？**\n\n例子：\n\n- \"研究一个主题并写摘要\"\n- \"读我的笔记并转成卡片\"\n- \"看支持工单并正确路由\"\n- \"对比产品并给我最佳选项\"\n- \"审核内容并用自己的风格重写\"\n\n1. **它需要什么信息？** 需要网页搜索、文件、数据库、表格、CRM，还是只要用户的消息？\n2. **它可以执行什么操作？** 只能回答？只能搜索？可以改文件？可以发邮件？可以写代码？可以调用你自己的函数？\n3. **它必须遵守什么规则？** 语气、格式、约束、安全规则、遇到不确定怎么办、\"好\"的标准是什么。\n\n能清楚回答这四个问题，通常一天内就能搭出第一版 Agent。\n\n### 用 AI 帮你设计 Agent\n\n正式动手之前，先用 Claude 或 ChatGPT 帮你定义清晰。\n\n粘贴类似这样的内容：\n\n```Plain Text\nI want to build an AI agent.\n\nMy goal:\n[描述你想要它做什么]\n\nThe user will ask things like:\n[加5个真实例子]\n\nThe agent should have access to:\n[网页搜索 / 文件 / 计算器 / 自定义 API / 其他]\n\nIt must always:\n[列出不可妥协的规则]\n\nIt must never:\n[列出边界]\n\nPlease turn this into:\n1. A clear agent spec\n2. A system prompt\n3. A tool list\n4. A first version roadmap\n5. 10 test cases\n```\n\n这一个 prompt 就能把新手的模糊想法变成可执行的计划。\n\n### Agent 设计公式\n\n每次设计都用这个结构：\n\n**Agent = 角色 + 目标 + 工具 + 规则 + 输出格式**\n\n例子：\n\n- **角色：**加密项目研究助手\n- **目标：**查找准确信息并清晰总结\n- **工具：**网页搜索、文件搜索、计算器\n- **规则：**引用来源、不猜测、标注不确定性\n- **输出格式：**总结、风险、机会、最终判断\n\n这就是大多数有用 Agent 的基础。\n\n### 五种入门 Agent 类型\n\n新手别一上来就搞多 Agent 集群。先从这五个里挑一个：\n\n1. **研究 Agent**\n\n适用场景：想让 Agent 收集信息并总结。\n\n例子：\n\n- \"研究脚踝扭伤最好的康复训练\"\n- \"找某个加密协议的最新动态\"\n- \"对比三款笔记本电脑\"\n\n需要的工具：网页搜索、如果用自己的文档还要文件搜索、清晰的输出格式。\n\n1. **内容 Agent**\n\n适用场景：想让 Agent 写、改写、总结或转换内容。\n\n例子：\n\n- \"把我的笔记转成通讯\"\n- \"用我的品牌语气重写\"\n- \"总结这个会议记录\"\n\n需要的工具：通常只要一个强的 system prompt，可选加文件访问、加你的风格示例。\n\n1. **工作流 Agent**\n\n适用场景：想让 Agent 执行可重复的业务流程。\n\n例子：\n\n- \"分类支持工单\"\n- \"把线索路由到正确分类\"\n- \"检查表单提交并生成回复草稿\"\n\n需要的工具：清晰的分类规则、有些场景还要自定义工具或 API 调用。\n\n1. **个人知识 Agent**\n\n适用场景：想让 Agent 用你自己的文档回答问题。\n\n例子：\n\n- \"只用我的 PDF 回答\"\n- \"搜我的笔记并解释这个主题\"\n- \"找出所有提到这个客户的 reference\"\n\n需要的工具：文件搜索或 RAG、清晰的指令让 Agent 严格基于提供的材料。\n\n1. **操作 Agent**\n\n适用场景：想让 Agent 在某个环境中执行操作。\n\n例子：\n\n- \"读这些文件并编辑\"\n- \"搜网页、收集发现、保存报告\"\n- \"跑 shell 命令并帮我 debug\"\n\n需要的工具：工具、权限、强的安全边界。\n\n### Anthropic：构建第一个 Agent 的最简路径\n\nAnthropic 的 Agent 工具链在你需要模型使用工具、在某个环境中操作时特别顺手。Claude Code 2025 年 2 月上线，后来改名叫 Claude Agent SDK，2026 年 3 月 GitHub 最新 release 是 v0.1.50。\n\n**选 Anthropic 的场景：**\n\n优先选它如果你的 Agent 需要：\n\n- 读、写、编辑文件\n- 用 shell 命令\n- 搜索网页\n- 用 MCP 工具\n- 做 coding 和技术活\n- 像个能干的助手一样一步步操作\n\n**用 Anthropic 真正在做的事：**\n\n入门级来说，你就做了三件事：\n\n1. 给 Claude 一个任务\n2. 给 Claude 工具\n3. 让 Claude 循环执行直到完成\n\n没了。\n\n**入门例子：研究总结 Agent**\n\n假设你想要：\n\n> \"一个能研究主题并给我写出干净报告的 Agent\"\n\n设计计划：\n\n- **角色：**高级研究助手\n- **目标：**查找准确信息并清晰总结\n- **工具：**网页搜索，可选加文件访问\n- **规则：**引用来源，说不确定的地方，保持简洁\n- **输出：**要点总结 + 关键发现 + 风险或不确定性 + 最终结论\n\n这就是你的 system prompt：\n\n```Plain Text\nSYSTEM_PROMPT = '''\nYou are a careful research assistant.\n\nYour job is to help the user research topics accurately.\nUse tools when needed.\nDo not guess.\nIf information is uncertain or incomplete, say so clearly.\nAlways produce:\n1. Summary\n2. Key findings\n3. Risks or uncertainty\n4. Final conclusion\n'''\n```\n\n然后用户可以问：\n\n- \"研究最新的 AI Agent SDK\"\n- \"对比 Anthropic 和 OpenAI 哪个适合新手搭 Agent\"\n- \"找三个强来源并总结\"\n\n这已经是一个可用的 Agent 了。\n\n### OpenAI：构建第一个 Agent 的最简路径\n\nOpenAI 2025 年 3 月 11 日发布了 Agents SDK，配合 Responses API，内置了网页搜索、文件搜索、电脑操作等工具。Python 包 openai-agents 2026 年 3 月版本是 0.13.1。\n\n**选 OpenAI 的场景：**\n\n优先选它如果你的需求是：\n\n- 一个非常干净的 Agent API\n- 简单的自定义函数工具\n- 内置托管工具\n- specialist Agent 之间的 handoffs\n- guardrails 和 tracing\n- 从原型到生产的平滑路径\n\n**用 OpenAI 真正在做的事：**\n\n入门级来说，你就做了四件事：\n\n1. 创建一个 Agent\n2. 给他指令\n3. 需要的话加工具\n4. 用真实用户请求跑起来\n\n没了。\n\n**入门例子：支持分类 Agent**\n\n假设你的目标是：\n\n> \"读收到的支持请求，判断是billing、technical还是sales\"\n\n设计：\n\n- **角色：**支持分类助手\n- **目标：**正确分类请求\n- **工具：**不用，后续可能加 CRM 工具\n- **规则：**只选一个分类，简短解释原因\n- **输出：**分类 + 原因\n\n代码：\n\n```Plain Text\nfrom agents import Agent, Runner\n\nagent = Agent(\n    name=\"Support Triage Agent\",\n    instructions=\"\"\"\nYou classify customer requests.\nChoose exactly one category:\n- billing\n- technical\n- sales\n\nReply with:\n1. Category\n2. One sentence explaining why\n\"\"\",\n)\n\nresult = Runner.run_sync(agent, \"I was charged twice for my subscription this month.\")\nprint(result.final_output)\n```\n\n这已经是一个有用的 Agent 了。\n\n**入门例子：加一个自定义工具**\n\n假设你想要：\n\n> \"在需要的时候帮用户计算值\"\n\n```Plain Text\nfrom agents import Agent, Runner, function_tool\n\n@function_tool\ndef calculate(expression: str) -> str:\n    import math\n    allowed = {k: v for k, v in math.__dict__.items() if not k.startswith(\"__\")}\n    return str(eval(expression, {\"__builtins__\": {}}, allowed))\n\nagent = Agent(\n    name=\"Math Helper\",\n    instructions=\"Help the user solve maths problems. Use the calculator tool when needed.\",\n    tools=[calculate],\n)\n\nresult = Runner.run_sync(agent, \"What is compound growth on 10000 at 5 percent for 8 years?\")\nprint(result.final_output)\n```\n\n现在这个 Agent 不只是在聊天了，它在通过工具执行动作。\n\n**入门例子：用托管工具**\n\nOpenAI Agents SDK 也支持托管工具（网页搜索、文件搜索、代码解释器），新手可以理解成 SDK 文档里的\"预建能力\"，直接 attach 到 Agent 上，不用从头写。\n\n这意味着你可以搭这样的 Agent：\n\n- \"搜这个主题的网页并总结\"\n- \"搜我的文件并从中回答\"\n- \"跑代码分析这个数据\"\n\n### 定制 Agent 的检查清单\n\n新手常犯的错误是：搭了个通用助手，而不是**具体的** Agent。\n\n1. **把工作做窄**\n\n❌ 不好：\"帮我处理业务的事\"\n\n✅ 好：\n\n- \"把销售通话总结成行动要点\"\n- \"把线索分成热、温、冷\"\n- \"研究加密项目并输出风险、催化剂、最终判断\"\n\n1. **定义输出格式**\n\n❌ 不好：\"给我一个答案\"\n\n✅ 好：\n\n- \"返回：总结、证据、风险、下一步\"\n- \"返回 JSON：category、confidence、explanation\"\n- \"返回 bullet list，五个标题以下\"\n\n1. **给例子**\n\n想要特定语气、结构、分类质量的话，例子很有用。\n\n告诉模型：\n\n- \"这是三个好输出的例子\"\n- \"这是五个请求分类的例子\"\n- \"用这个精确的风格写\"\n\n**4.只在需要的时候加工具**\n\n任务只是改写笔记就别加网页搜索。答案应该只来自 prompt 就别加文件访问。每个额外工具都会增加复杂度。\n\n1. **用真实 prompt 测试，不要用理想的测试**\n\n用真实用户会输入的那种混乱 prompt 测试。\n\n不要只测试：\n\n- \"请分类这个技术问题\"\n\n也要测试：\n\n- \"my account is broken and i keep getting charged what do i do\"\n\n这才是你真正能看到 Agent 实际表现的地方。\n\n### 你的构建路径\n\n**Step 1：**写一句话描述 Agent 例子：\"我想要一个 Agent，把我的粗糙笔记整理成干净的周报。\"\n\n**Step 2：**问 Claude 或 ChatGPT 帮你转成：\n\n- Agent spec\n- System prompt\n- Tool list\n- 10 个测试 prompt\n\n**Step 3：**搭最小可运行版本 不要多 Agent。不要复杂记忆。除非必要，不要上 RAG。\n\n**Step 4：**用 10 个真实例子测试\n\n**Step 5：**一次改进一件事\n\n- prompt\n- 输出结构\n- 例子\n- 工具\n- 记忆\n- 检索\n\n这个顺序很重要，别搞混。\n\n**不要犯这个错：**\n\n最大的错误是试图搭一个\"万能超级 Agent\"。\n\n不要一上来就：\n\n- 网页搜索\n- 文件搜索\n- 数据库访问\n- 记忆\n- 多 Agent handoffs\n- 复杂 guardrails\n- 自定义 dashboard\n- 20 个工具\n\n从这些开始：\n\n- 一个任务\n- 一个 Agent\n- 一个清晰的 prompt\n- 最多一两个工具\n- 五到十个真实测试用例\n\n不把自己搞复杂，这才是正确的路。\n\n---\n\n## 怎么用好工具\n\n大多数人都把这件事搞复杂了。\n\n你只需要理解一件事：\n\n> **工具就等于：\"AI 自己做不到的事\"**\n\n例子：\n\n- 算数字\n- 搜网页\n- 读文件\n- 发邮件\n- 查数据库\n\n**Step 1：先问自己\"这需要工具吗？\"**\n\n加任何东西之前，先问：\n\n- 模型能单靠推理回答这个问题吗？\n- 还是需要现实世界的数据或动作？\n\n**不需要工具的例子：**\n\n- \"改写这封邮件\"\n- \"总结这段文字\"\n- \"解释这个概念\"\n\n**需要工具的例子：**\n\n- \"现在天气怎么样？\"\n- \"搜最新新闻\"\n- \"算复利\"\n- \"从我的表格拉数据\"\n\n👉 **规则：需要外部数据或动作 → 用工具；不需要 → 别加**\n\n**Step 2：用 AI 帮你设计工具**\n\n```Plain Text\nI am building an AI agent.\n\nMy goal:\n[描述目标]\n\nHere is what I think the agent needs to do:\n[列出动作]\n\nWhich of these require tools?\nWhat tools should I create?\nKeep them simple and minimal.\n\nReturn:\n1. Tool list\n2. Tool descriptions\n3. Inputs required for each tool\n```\n\n这能帮你省很多时间。\n\n**Step 3：保持简单 stupid**\n\n❌ 差的工具：\n\n```Plain Text\nmanage_files(action, file, destination, overwrite, format, permissions)\n```\n\n✅ 好的工具：\n\n```Plain Text\nread_file(path)\nwrite_file(path, content)\ndelete_file(path)\n```\n\n👉 **规则：一个工具 = 一个明确的任务**\n\n**Step 4：告诉 Agent 什么时候用工具**\n\n这是大多数人失败的地方。\n\n❌ 不好：\"计算器工具\"\n\n✅ 好：\"当需要数学的时候用这个工具。不允许猜测计算结果。\"\n\n**Step 5：让 Agent 失败，然后修**\n\n用真实测试跑：\n\n- \"2^16 是多少\"\n- \"算一下 10 年 7% 增长\"\n\n如果：\n\n- 不使用工具 → 修描述\n- 用得不对 → 修输入\n- 产生幻觉 → 规则定严格点\n\n---\n\n## 给 Agent 加记忆\n\n这件事也被严重过度复杂化了。\n\n你只需要理解两件事：\n\n> **记忆就两种**\n\n1. **短时记忆（对话）**\n\n就是：\"到目前为止说了什么\"\n\n你用默认配置就已经有了。\n\n1. **长时记忆（外部知识）**\n\n就是：\"Agent 以后可以查的东西\"\n\n例子：\n\n- 你的笔记\n- PDF\n- 文档\n- 数据库\n\n**什么时候真正需要记忆？**\n\n问自己：\n\n- Agent 需要跨消息记住事情吗？→ 是 → 短时记忆\n- 需要用外部文档吗？ → 是 → 长时记忆\n- 否则 → 大概率不需要\n\n**Step 1：用 AI 帮你决定要不要加记忆**\n\n```Plain Text\nI am building an AI agent.\n\nMy goal:\n[目标]\n\nDoes this agent need:\n1. Conversation memory?\n2. External knowledge (RAG)?\n\nIf yes, explain why.\nIf no, explain why not.\n\nKeep it simple.\n```\n\n**Step 2：你有三个选项**\n\n**选项 A：不用记忆（先从这里开始）**\n\n- 大多数入门者的最佳选择\n- 70% 的场景够用\n\n**选项 B：对话记忆**\n\n- 大多数 SDK 已经处理好了\n- 只要别 reset 消息就行\n\n**选项 C：基于文件的记忆（简单 RAG）**\n\n- 上传文档\n- 用文件搜索工具\n\n**Step 3：不要用力过猛**\n\n大错：\n\n- 上向量数据库\n- 上 embeddings\n- 上复杂 pipeline\n\n在甚至不知道是否需要之前就上这些。\n\n👉 **规则：如果 Agent 不用记忆就能工作 → 别加**\n\n---\n\n## 让 Agent 跑起来\n\n这是 Agent 做得好不好、能不能用的关键。很多 Agent 做得很烂就是因为：\n\n- prompt 写得差\n- 不测试\n- 期望不现实\n\n**Step 1：用 AI 生成测试用例**\n\n```Plain Text\nI built an AI agent with this goal:\n[目标]\n\nCreate 15 realistic user inputs:\n- messy\n- vague\n- real-world style\n\nAlso include:\n- edge cases\n- confusing inputs\n- bad inputs\n```\n\n**Step 2：像真实用户那样测试**\n\n不要测：\n\n> \"请分类这个billing请求\"\n\n要测：\n\n> \"why tf did i get charged again\"\n\n**Step 3：一次只修一件事**\n\n失败的时候问：\n\n- prompt 不清楚？\n- 输出格式模糊？\n- 缺工具？\n- 缺规则？\n\n**Step 4：用 AI debug 你的 Agent**\n\n```Plain Text\nHere is my agent:\n\nHere is what I asked:\n[input]\n\nHere is the output:\n[output]\n\nWhat went wrong?\nHow do I fix it?\nBe specific.\n```\n\n**Step 5：不要过早搞复杂**\n\n在以下条件满足之前，**不要**加：\n\n- 多个 Agent\n- 复杂工作流\n- 自动化 pipeline\n\n直到：**你的简单版本能稳定工作**\n\n---\n\n## 多 Agent 协作\n\n这件事很容易让你彻底跑偏。\n\n有人觉得：\"多 Agent = 更强\"\n\n错。\n\n**永远从一个 Agent 开始。**\n\n只有在以下情况才加更多：\n\n- 任务明显可拆分\n- 一个 Agent 扛不住\n- 角色差异很大\n\n### 需要多 Agent 的三种情况\n\n1. **不同技能**\n\n例子：\n\n- 研究 Agent\n- 写作 Agent\n\n1. **清晰 pipeline**\n\n例子：\n\n- 输入 → 分析 → 写作 → 输出\n\n1. **不同权限**\n\n例子：\n\n- 一个 Agent 可以读数据\n- 一个 Agent 可以执行动作\n\n### 用 AI 帮你决定要不要多 Agent\n\n```Plain Text\nI built an AI agent.\n\nHere is its job:\n[描述]\n\nShould this be:\n1. A single agent\n2. Multiple agents\n\nIf multiple:\n- what roles?\n- why?\n\nKeep it simple.\n```",
            "charCount": 11497,
            "children": []
          },
          {
            "id": "TXDEdi60QogcaHxXQVIcD0uznJh",
            "title": "JD岗位面试模拟Agent",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 16,
            "type": "article",
            "content": "# JD 岗位面试模拟Agent\n\n### 预设面试官（6 种）\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__VElw1P}}\n\n### InterviewerConfig 数据结构\n\n```Go\ninterface InterviewerConfig {\n  type: string                  // 类型标识\n  name: string                  // 面试官名称\n  title: string                 // 职位头衔\n  avatar: string                // 头像标识（匹配预设头像组件）\n  bio: string                   // 简介\n  style: string                 // 提问风格描述\n  focusAreas: string[]          // 重点考察方向\n  systemPrompt: string          // AI system prompt 模板\n  personality: string           // 性格特征（影响语气语调）\n}\n```\n\n## 面试流程\n\n### 完整流程\n\n```Plain Text\n准备阶段 → 逐轮面试 → 生成报告 → 查看/导出\n```\n\n### 准备阶段\n\n1. 进入面试模拟页面（`/[locale]/interview`）\n2. 输入/粘贴 JD（必填，上限 5000 字）\n3. 可选关联简历（从已有列表选择）\n4. 勾选面试官组合，拖拽调整顺序\n5. 点击\"开始面试\"\n\n### 单轮面试流程\n\n1. 展示当前面试官角色卡片（2-3 秒展示后进入对话）\n2. 面试官开场白（自我介绍 + 说明本轮重点）\n3. 问答循环：\n\n   > - 面试官提问 → 用户回答 → AI 判断追问/换题\n   > - AI 自适应控制：回答到位换题，不充分追问，上限 10 题\n4. 面试官本轮总结（简短点评）\n5. 自动切换下一轮\n\n### 用户控制\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__lsjwxy}}\n\n### 面试界面布局\n\n- 顶部：进度条（面试官头像序列，当前高亮）+ 问题进度（如 3/10）\n- 中间：对话区域（面试官消息左侧带头像，用户消息右侧）\n- 底部：输入框 + 操作按钮栏（跳过、请求提示、标记、结束本轮、暂停）\n\n## 评分报告系统\n\n### 5.1 报告总览\n\n- 综合评分（0-100），评分等级（优秀 90+ / 良好 75-89 / 合格 60-74 / 需提升 <60）\n- 一句话总评\n- 面试基本信息（岗位、日期、轮次数、总问题数）\n\n### 5.2 能力雷达图\n\n6-8 个维度，根据面试官类型动态确定：\n\n- 通用：沟通表达、逻辑思维、抗压能力\n- HR 面：求职动机、文化匹配\n- 技术面：技术深度、代码能力\n- 场景面：系统设计、方案权衡\n- 行为面：团队协作、领导力\n- 项目深挖：项目理解、技术决策\n- Leader 面：技术视野、业务理解\n\n使用 recharts 绘制。\n\n### 5.3 逐轮评估\n\n- 每个面试官一个折叠面板\n- 本轮评分 + 面试官点评\n- 逐题分析：问题原文、回答摘要、评分（1-5 星）、亮点、不足、参考答案思路\n- \"需要复习\"标记高亮，\"使用了提示\"标注\n\n### 5.4 改进建议\n\n- 按优先级排列（高/中/低）\n- 每条：问题描述、具体建议、推荐学习资源（文章、书籍、课程方向）\n\n### 5.5 历史对比（2 次以上记录时）\n\n- 折线图：综合评分趋势\n- 雷达图叠加：本次 vs 上次 / vs 历史最佳\n- 维度变化标注（↑ 提升 / ↓ 下降 / → 持平）\n\n### 5.6 导出\n\n- PDF：完整报告含图表\n- Markdown：结构化文本\n\n## 路由与页面结构\n\n### 6.1 新增路由\n\n```Bash\n/[locale]/interview                  — 面试大厅（历史列表 + 新建入口）\n/[locale]/interview/new              — 新建面试（JD、简历、面试官选择）\n/[locale]/interview/[id]             — 面试进行中（对话界面）\n/[locale]/interview/[id]/report      — 面试报告\n```\n\n### 6.2 导航集成\n\n- navbar 新增\"面试模拟\"导航项\n- dashboard 增加面试模拟快捷入口卡片\n\n### 6.3 与现有系统关系\n\n- 共享 `[locale]/layout.tsx`（i18n、auth、theme provider）\n- 共享 navbar / footer 组件\n- AI 设置复用 `settings-store`\n\n## API 路由\n\n### 7.1 面试会话 CRUD\n\n```Bash\nPOST   /api/interview                    — 创建面试会话\nGET    /api/interview                    — 获取用户面试列表\nGET    /api/interview/[id]               — 获取会话详情\nPUT    /api/interview/[id]               — 更新状态（暂停/恢复）\nDELETE /api/interview/[id]               — 删除面试记录\n```\n\n### 7.2 面试交互\n\n```Bash\nPOST   /api/interview/[id]/chat          — 面试对话（流式）\nPOST   /api/interview/[id]/control       — 控制指令（跳过、请求提示、结束本轮）\nPOST   /api/interview/[id]/mark          — 标记消息（需要复习）\n```\n\n### 7.3 报告\n\n```Bash\nPOST   /api/interview/[id]/report        — 生成面试报告\nGET    /api/interview/[id]/report        — 获取报告\nGET    /api/interview/[id]/report/export  — 导出（PDF/Markdown）\n```\n\n### 7.4 历史统计\n\n```Python\nGET    /api/interview/history/stats       — 历史统计（趋势对比数据）\n```\n\n### 7.5 AI 交互核心逻辑\n\nSystem prompt 构建：\n\n```JavaScript\nfunction buildInterviewPrompt(round: InterviewRound, session: InterviewSession) {\n  return `\n    你是 ${round.interviewerConfig.name}，${round.interviewerConfig.title}。\n    ${round.interviewerConfig.bio}\n\n    提问风格：${round.interviewerConfig.style}\n    性格特征：${round.interviewerConfig.personality}\n    考察维度：${round.interviewerConfig.focusAreas.join('、')}\n\n    岗位 JD：${session.jobDescription}\n    ${session.resumeId ? `候选人简历：${resumeContent}` : ''}\n\n    规则：\n    1. 每次只问一个问题\n    2. 根据回答质量决定是否追问（不充分则追问，到位则换题）\n    3. 本轮最多提 ${round.maxQuestions} 个问题\n    4. 当你认为本轮考察充分或达到上限时，输出 [ROUND_COMPLETE] 标记\n    5. 保持角色一致性，语气符合 personality 设定\n  `\n}\n```\n\n流式响应： 使用 `streamText()` + `toUIMessageStreamResponse()`，复用 `src/lib/ai/provider.ts`。\n\n控制指令： 通过注入 system message 实现（跳过→提下一题，提示→给思路，结束→输出小结）。\n\n报告生成： 使用 `generateObject()` + Zod schema，收集所有轮次对话一次性生成结构化报告。\n\n## 前端状态管理\n\n### 8.1 interview-store（Zustand）\n\n```TypeScript\ninterface InterviewStore {\n  // 会话状态\n  currentSession: InterviewSession | null\n  currentRound: InterviewRound | null\n  rounds: InterviewRound[]\n\n  // 面试进行状态\n  status: 'preparing' | 'in_progress' | 'paused' | 'completed'\n  questionIndex: number\n\n  // 消息标记\n  markedMessages: Set<string>   // \"需要复习\"\n  hintedQuestions: Set<string>  // 使用了提示\n  skippedQuestions: Set<string> // 已跳过\n\n  // Actions\n  createSession(data: CreateInterviewInput): Promise<string>\n  loadSession(id: string): Promise<void>\n  startInterview(): void\n  pauseInterview(): Promise<void>\n  resumeInterview(): Promise<void>\n  advanceToNextRound(): void\n  skipCurrentRound(): void\n  markMessage(messageId: string): void\n  unmarkMessage(messageId: string): void\n  requestHint(): Promise<void>\n  skipQuestion(): Promise<void>\n\n  // 报告\n  report: InterviewReport | null\n  generateReport(): Promise<void>\n}\n```\n\n### 8.2 组件树\n\n```Python\ninterview/\n├── InterviewLobby              — 面试大厅\n│   ├── InterviewCard           — 面试记录卡片\n│   └── InterviewFilters        — 筛选/排序\n├── InterviewSetup              — 新建面试\n│   ├── JDInput                 — JD 输入区域\n│   ├── ResumeSelector          — 关联简历选择器\n│   └── InterviewerPicker       — 面试官勾选 + 拖拽排序\n│       ├── InterviewerCard     — 角色卡片\n│       └── CustomInterviewerDialog — 自定义面试官表单\n├── InterviewRoom               — 面试进行中\n│   ├── ProgressBar             — 顶部进度条\n│   ├── InterviewerBanner       — 当前面试官信息\n│   ├── MessageList             — 对话消息列表\n│   │   ├── InterviewerMessage  — 面试官消息（左，带头像）\n│   │   └── CandidateMessage    — 用户消息（右）\n│   ├── MessageInput            — 输入框\n│   └── ControlBar              — 操作按钮栏\n├── RoundTransition             — 轮次切换过渡动画\n└── InterviewReport             — 面试报告\n    ├── ReportOverview          — 总览（评分、等级、总评）\n    ├── RadarChart              — 能力雷达图\n    ├── RoundEvaluation         — 逐轮评估（折叠面板）\n    │   └── QuestionReview      — 逐题分析\n    ├── ImprovementPlan         — 改进建议\n    ├── HistoryComparison       — 历史对比\n    └── ExportButtons           — 导出按钮\n```\n\n## 数据模型\n\n### 2.1 interview_sessions（面试会话）\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__SWhRs1}}\n\n### 2.2 interview_rounds（面试轮次）\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__NWHLNk}}\n\n### 2.3 interview_messages（面试消息）\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__PttqP0}}\n\n### 2.4 interview_reports（面试报告）\n\n{{SHEET|IRIJspgWkhlVsytdzqqce9QMndb__Gcqx27}}",
            "charCount": 6142,
            "children": []
          },
          {
            "id": "AScWdslK4ouTjOxw8FNc7sUWnUg",
            "title": "合同审核-ContractAuditAgent",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 17,
            "type": "article",
            "content": "这是一个把“合同审核”这件专业工作拆成**多 Agent 流水线**的实战项目：一份合同从输入到产出风险报告，由 6 个 Agent 顺序协作完成，而不是让一个大模型一次性给出结论。适合用来理解“为什么复杂业务要拆成多个职责单一的 Agent”。\n\n## 它解决什么问题\n\n单靠一次大模型问答审合同，容易出现条款遗漏、风险标准不统一、结论不可复现的问题。流水线方案把任务拆成可独立验证的阶段，每个 Agent 只负责一件事，既方便定位问题，也能在没有大模型 API 时用本地规则兜底运行。\n\n## 六个 Agent 怎么协作\n\n{{MERMAID|flowchart TD\n  A[\"合同输入（文本 / 文件）\"] --> B[\"Document Agent<br/>结构解析：OCR、章节拆分、条款结构化\"]\n  B --> C[\"Clause Agent<br/>条款拆解：类型 / 实体 / 上下文关系\"]\n  C --> D[\"Risk Agent<br/>风险判断：行业规则、企业规则、风险等级\"]\n  C --> E[\"Benchmark Agent<br/>标准对比：标准模板、历史合同、行业常见条款\"]\n  D --> F[\"Report Agent<br/>输出报告：风险清单、解释、修改建议\"]\n  E --> F}}\n\n- **Document Agent**：结构解析，负责 OCR、章节拆分、条款结构化。\n- **Clause Agent**：把文本拆成一条条条款，并识别类型、实体和上下文关系。\n- **Risk Agent**：对照行业规则和企业规则判断风险等级。\n- **Benchmark Agent**：与标准模板、历史合同、行业常见条款做对比。\n- **Report Agent**：汇总成带风险清单、解释和修改建议的报告。\n\n## 核心特性\n\n- **规则引擎 + LLM 双模式**：没有配置 API Key 时自动使用本地规则模式，零配置即可跑通；配置 Key 后切换为 LLM 增强模式，风险结果会标注来自 `rule` / `model` / `hybrid`。\n- **编辑距离模糊匹配**：keyword 类规则默认用 Levenshtein 编辑距离识别关键词变体，例如用“甲方所在地法院”也能匹配到“甲方所在地人民法院”，不依赖模型也能工作。\n- **多格式输入**：支持 `.txt` / `.pdf` / `.docx` / `.doc`，自动提取正文与表格。\n- **规则可扩展**：在 YAML 文件里新增一条规则即可扩展检测能力，无需改代码。\n- **按合同类型加载规则**：采购、服务、租赁等不同合同可加载各自的专用规则与标准模板。\n\n## 复现要点\n\n1. 克隆仓库后先在无 Key 状态下用规则模式跑通一份示例合同，确认解析与规则命中链路。\n2. 再配置 LLM API Key，对比同一合同在规则模式与增强模式下报告的差异。\n3. 想扩展能力时，优先在 YAML 规则文件中新增条款，而不是改动 Agent 主流程。\n\n## 适合学什么\n\n- 如何把一个复杂业务拆成职责单一、可串联的 Agent 流水线；\n- “规则 + 模型”混合判断的落地方式，以及如何标注结论来源；\n- 用可编辑的规则文件而不是硬编码来沉淀业务知识。\n\n仓库地址：{{LINK|ContractAuditAgent|https://github.com/liuhuanyong/ContractAuditAgent}}\n",
            "charCount": 451,
            "children": []
          },
          {
            "id": "Kg4odASrBoqZKfxqD5cc9Ejjnod",
            "title": "智能校园课程与职业规划顾问-OntologyAutoGeneration",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 18,
            "type": "article",
            "content": "这一篇收录了两个前后衔接的**知识图谱 / 本体（Ontology）方向**实战项目：一个是面向学生的课程与职业规划问答 Demo，另一个是从异构数据源自动生成本体的流水线。合在一起，可以看到“本体从哪来、本体建好后怎么用”的完整链路。\n\n## 项目一：智能校园课程与职业规划顾问\n\n一个本体驱动的简单 Demo，基于知识图谱为学生提供选课建议、职业规划和技能缺口分析，并把每一步推理路径完整可视化出来。项目为纯 Python 实现、零第三方依赖（前端仅通过 CDN 引入 vis-network 画图）。\n\n**三层架构（自底向上、单向依赖）：**\n\n| 层级 | 模块 | 职责 |\n| --- | --- | --- |\n| Layer 1 | `ontology.py` / `knowledge_base.py` | 本体定义（TBox）+ 实例数据（ABox）+ 知识图谱底座 |\n| Layer 2 | `rules.py` | 业务推理规则、JSON 落盘、正向链式推理引擎 |\n| Layer 3 | `advisor.py` / `main.py` / `server.py` | 自然语言问答路由、动作入口、Web 服务 |\n\n底层知识图谱不感知上层规则，规则不感知上层问答路由，层与层之间只通过明确接口耦合——这是这套代码最值得借鉴的工程结构。它定义了课程、技能、职业等 7 类实体及关系，规则引擎据此做选课与技能缺口推理，并在前端把推理路径画出来。\n\n仓库地址：{{LINK|OntologyDrivenSmartCampusAdvisor|https://github.com/liuhuanyong/OntologyDrivenSmartCampusAdvisor}}\n\n## 项目二：本体自动生成流水线\n\n上面的 Demo 需要先有人建好本体；这个项目解决的就是“怎么自动生成本体”——从关系库 DDL、文本文档、对话日志等异构数据源出发，经过五个阶段产出结构化 Ontology JSON。\n\n{{MERMAID|flowchart TD\n  SRC[\"数据源：DDL / Text / Query\"] --> S1[\"Stage 1 数据准备<br/>质量评分 → DDL 补全 → ID Mapping → 文档解析 → 空值过滤\"]\n  S1 --> S2[\"Stage 2 概念抽取<br/>RDB 路径抽取 + 文本路径抽取 → 四步概念合并 → 粒度决策\"]\n  S2 --> S3[\"Stage 3 概念层次构建<br/>Hearst Pattern + LLM 归纳 → 关系类型区分 → 环检测消环\"]\n  S3 --> S4[\"Stage 4 关系 / 属性构建<br/>三元组抽取 → 属性 vs 关系决策 → 外键过滤 → M:N 再化 → 归一化\"]\n  S4 --> S5[\"Stage 5 公理 / 规则层<br/>domain / range 推断 → LLM 公理生成 → NL2SWRL → 风险分级 → 一致性检查\"]\n  S5 --> OUT[\"Ontology JSON 输出\"]}}\n\n- **Stage 1 数据准备**：质量评分、DDL 补全、ID Mapping、文档解析、空值过滤。\n- **Stage 2 概念抽取**：RDB 路径与文本路径抽取，四步概念合并与粒度决策。\n- **Stage 3 概念层次构建**：Hearst 句式 + LLM 归纳，区分关系类型并做环检测消环。\n- **Stage 4 关系 / 属性构建**：三元组抽取，区分属性与关系，处理外键与多对多关系并归一化。\n- **Stage 5 公理 / 规则层**：推断 domain / range，生成公理与 NL2SWRL 规则，做风险分级与一致性检查。\n\n仓库地址：{{LINK|OntologyAutoGeneration|https://github.com/liuhuanyong/OntologyAutoGeneration}}\n\n## 适合学什么\n\n- 知识图谱项目里 TBox / ABox 的分层思路，以及“数据—规则—问答”如何解耦；\n- 把自然语言能力（LLM 归纳、NL2SWRL）嵌入一条确定性流水线，而不是让模型端到端拍脑袋；\n- 推理路径可视化对“可解释问答”类产品的价值。\n",
            "charCount": 778,
            "children": []
          },
          {
            "id": "SkhDdqAAvoJaTHx0dDkcNfSVnBg",
            "title": "性格测试-DISCPersonalityTesting",
            "level": 1,
            "parent": "N8FbdadlpoNDnWxPwnycdwkbnKh",
            "order": 19,
            "type": "article",
            "content": "一个**纯前端单页**的 DISC 性格测试应用：不需要服务器、不需要安装依赖，浏览器直接打开 `disc-test.html` 就能跑。适合作为“用 Vibe Coding 做一个完整交互式小产品”的参考。\n\n## 它做了什么\n\n基于 William Moulton Marston 的 DISC 行为理论，通过 24 组情境选择题，量化 D（支配）/ I（影响）/ S（稳定）/ C（遵从）四个维度并生成报告。\n\n- **三屏流程**：欢迎页 → 24 题测试 → 结果报告。\n- **强制选择**：每组给 4 个描述词，分别选 1 个“最符合”和 1 个“最不符合”。\n- **M-L 评分**：原始分 = Most 次数 − Least 次数，再归一化到 0–100。\n- **类型判定**：最高分维度为主类型；当最高分与次高分差距小于 12 分时，若两维相邻（DI / IS / SC / DC）判为组合型，若落在对角线（D-S / I-C）则判为“内在张力型”，以主型为准并额外给出张力提示。\n- **可视化与报告**：用 ECharts 画雷达图与分数条，并输出分维度的深度文字报告。\n\n## 文件结构\n\n```text\ndisc-test/\n├── disc-test.html        # 主页面（HTML + CSS）\n├── assets/\n│   ├── app.js            # 题目数据、评分引擎、分析文案\n│   └── charts.js         # ECharts 雷达图渲染\n└── _shared/\n    ├── js/echarts.min.js\n    └── fonts/            # Outfit 字体\n```\n\n## 适合学什么\n\n- 纯前端如何组织“题目数据 → 评分引擎 → 结果视图”的状态流转；\n- 强制选择题（Most / Least）的计分与归一化实现；\n- 用 ECharts 雷达图把抽象分数讲清楚。\n\n仓库地址：{{LINK|DISCPersonalityTesting|https://github.com/liuhuanyong/DISCPersonalityTesting}}\n\n## 附：开源项目声称验证（OSS Claim Verify）\n\n同一作者还有一个定位完全不同的项目——一个用于**开源项目技术尽调 / “技术打假”**的 Agent Skill。当需要核验某个开源项目宣传是否属实、源码实现与声称是否一致、或要出量化评测报告时使用。\n\n它的出发点是一个成本结构判断：**“声称成本约等于零，验证成本远大于零”**，因此加速的关键不是把每一步做快一点，而是改变验证成本的结构：\n\n1. **流程标准化**：按固定 pipeline 执行，不每次即兴发挥；\n2. **声称结构化**：把散文式吹捧提取成可逐条核验的清单；\n3. **分析聚焦化**：根据声称定向定位关键代码，而不是通读全部源码；\n4. **报告模板化**：结论按统一模板填充，降低出报告成本。\n\n它本身是一个带 `SKILL.md` 的可复用 Skill，和上面的 DISC 测试没有功能关联，放在这里作为“Agent Skill 如何沉淀一套方法论”的例子。\n\n仓库地址：{{LINK|OSSClaimVerify|https://github.com/liuhuanyong/OSSClaimVerify}}\n",
            "charCount": 331,
            "children": []
          }
        ]
      }
    }
  ],
  "tables": {
    "BphosWQcahGGsXttcyec8aJDnhg__McLC2S": {
      "headers": [
        "验收维度",
        "AI 应检查什么"
      ],
      "rows": [
        [
          "Default",
          "页面默认状态是否正确"
        ],
        [
          "Hover",
          "PC Hover 是否有反馈"
        ],
        [
          "Focus",
          "键盘 Focus 是否可见"
        ],
        [
          "Pressed",
          "点击是否有即时反馈"
        ],
        [
          "Disabled",
          "禁用元素是否真的无法操作"
        ],
        [
          "Loading",
          "异步过程是否有状态"
        ],
        [
          "Success",
          "成功是否反馈"
        ],
        [
          "Error",
          "失败是否有原因和恢复方式"
        ],
        [
          "Empty",
          "空数据是否合理"
        ],
        [
          "Mobile",
          "手机是否存在 Hover 依赖"
        ],
        [
          "Keyboard",
          "是否支持 Tab / Enter / Esc"
        ],
        [
          "Overflow",
          "超长内容是否溢出"
        ],
        [
          "Slow Network",
          "慢网是否出现空白"
        ],
        [
          "Double Click",
          "是否会重复提交"
        ],
        [
          "Resize",
          "浏览器缩放是否错位"
        ],
        [
          "Back",
          "浏览器返回是否丢状态"
        ],
        [
          "Refresh",
          "刷新后关键状态是否需要恢复"
        ],
        [
          "Accessibility",
          "Reduced Motion / Focus 是否实现"
        ],
        [
          "Performance",
          "动画是否导致 Layout Shift"
        ],
        [
          "Boundary",
          "0 / 1 / 1000 条数据是否都合理"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__5NKtb6": {
      "headers": [
        "功能",
        "优先级",
        "说明"
      ],
      "rows": [
        [
          "菜单管理",
          "P0",
          "菜品上架、下架、价格、库存"
        ],
        [
          "订单列表",
          "P0",
          "查看新订单和历史订单"
        ],
        [
          "接单/拒单",
          "P0",
          "商家处理订单"
        ],
        [
          "出餐/完成",
          "P0",
          "更新订单状态"
        ],
        [
          "退款处理",
          "P0",
          "同意退款/查看状态"
        ],
        [
          "餐次配置",
          "P0",
          "配置午餐时段与截单时间"
        ],
        [
          "导出数据",
          "P0",
          "订单导出"
        ],
        [
          "补贴配置",
          "P1",
          "配置补贴规则"
        ],
        [
          "报表看板",
          "P1",
          "汇总经营数据"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__704XjE": {
      "headers": [
        "指标",
        "定义",
        "一期建议目标"
      ],
      "rows": [
        [
          "下单成功率",
          "提交订单后成功支付占比",
          ">= 90%"
        ],
        [
          "支付成功率",
          "发起支付后支付成功占比",
          ">= 95%"
        ],
        [
          "商家接单率",
          "支付成功订单被接单占比",
          ">= 98%"
        ],
        [
          "退款闭环时效",
          "从发起退款到完成退款",
          "T+1 内完成"
        ],
        [
          "午餐订单履约完成率",
          "已支付订单完成履约占比",
          ">= 97%"
        ],
        [
          "导出可用率",
          "后台导出成功占比",
          ">= 99%"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__K5RRGp": {
      "headers": [
        "需求项",
        "角色",
        "类型",
        "说明"
      ],
      "rows": [
        [
          "快速看到今日午餐菜单",
          "员工",
          "用户想要",
          "缩短决策时间"
        ],
        [
          "明确截止时间",
          "员工",
          "业务必须",
          "避免超时纠纷"
        ],
        [
          "购物车汇总和金额清楚",
          "员工",
          "用户想要",
          "提升下单效率"
        ],
        [
          "支付成功后有明确状态",
          "员工",
          "业务必须",
          "降低不确定性"
        ],
        [
          "商家可接单/拒单",
          "商家",
          "业务必须",
          "保证履约闭环"
        ],
        [
          "可查看当餐汇总单",
          "商家",
          "业务必须",
          "便于备餐"
        ],
        [
          "菜单和库存可配置",
          "运营",
          "业务必须",
          "系统可运行基础"
        ],
        [
          "订单可按日期/餐次导出",
          "运营/财务",
          "业务必须",
          "对账基础"
        ],
        [
          "企业补贴",
          "企业/员工",
          "用户想要 + 业务加分",
          "一期做简版"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__MUiYf4": {
      "headers": [
        "功能",
        "优先级",
        "说明"
      ],
      "rows": [
        [
          "订单状态机",
          "P0",
          "主流程基础"
        ],
        [
          "库存扣减服务",
          "P0",
          "保证库存准确"
        ],
        [
          "支付回调处理",
          "P0",
          "保证支付一致性"
        ],
        [
          "退款回调处理",
          "P0",
          "保证售后闭环"
        ],
        [
          "消息通知",
          "P0",
          "支付、接单、取消、退款"
        ],
        [
          "导出任务",
          "P0",
          "大数据量导出"
        ],
        [
          "审计日志",
          "P1",
          "后台操作可追溯"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__OZbd96": {
      "headers": [
        "功能",
        "优先级",
        "说明"
      ],
      "rows": [
        [
          "登录/身份识别",
          "P0",
          "员工进入系统"
        ],
        [
          "首页/餐次菜单页",
          "P0",
          "展示餐次、菜单、截单时间"
        ],
        [
          "菜品详情",
          "P0",
          "规格、价格、库存"
        ],
        [
          "购物车",
          "P0",
          "汇总金额、数量、规则提示"
        ],
        [
          "提交订单",
          "P0",
          "地址/取餐点、补贴、备注"
        ],
        [
          "在线支付",
          "P0",
          "下单支付"
        ],
        [
          "支付结果页",
          "P0",
          "成功/失败反馈"
        ],
        [
          "订单列表/详情",
          "P0",
          "状态追踪、取消、售后"
        ],
        [
          "历史复购",
          "P1",
          "体验增强"
        ],
        [
          "常点推荐",
          "P2",
          "非一期必需"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__vOVW3L": {
      "headers": [
        "端",
        "页面",
        "优先级"
      ],
      "rows": [
        [
          "员工端",
          "首页/菜单页",
          "P0"
        ],
        [
          "员工端",
          "菜品详情页",
          "P0"
        ],
        [
          "员工端",
          "购物车页",
          "P0"
        ],
        [
          "员工端",
          "提交订单页",
          "P0"
        ],
        [
          "员工端",
          "支付结果页",
          "P0"
        ],
        [
          "员工端",
          "订单列表页",
          "P0"
        ],
        [
          "员工端",
          "订单详情页",
          "P0"
        ],
        [
          "商家端",
          "新订单页",
          "P0"
        ],
        [
          "商家端",
          "备餐/出餐页",
          "P0"
        ],
        [
          "商家端",
          "菜单库存页",
          "P0"
        ],
        [
          "商家端",
          "退款处理页",
          "P0"
        ],
        [
          "后台",
          "餐次配置页",
          "P0"
        ],
        [
          "后台",
          "菜单配置页",
          "P0"
        ],
        [
          "后台",
          "订单查询/导出页",
          "P0"
        ]
      ]
    },
    "CIYZs3FJmheRDbtFyyfcG8b7nen__xGJsr4": {
      "headers": [
        "角色",
        "目标",
        "核心痛点",
        "核心诉求"
      ],
      "rows": [
        [
          "员工",
          "快速订到午餐",
          "入口分散、规则不清、状态不可见",
          "快速、透明、可追踪"
        ],
        [
          "商家",
          "稳定接单、准时出餐",
          "订单汇总混乱、退改单多",
          "汇总清晰、操作高效"
        ],
        [
          "运营",
          "保证流程顺畅",
          "菜单与库存配置复杂",
          "有配置能力、有看板"
        ],
        [
          "管理员",
          "控制规则与范围",
          "缺少标准规则",
          "可配置、可审计"
        ],
        [
          "财务",
          "对账结算",
          "数据分散、口径不一",
          "可导出、可核对"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__KXUpci": {
      "headers": [
        "优先级",
        "建议",
        "理由"
      ],
      "rows": [
        [
          "P0",
          "餐次管理、截单规则、计划型下单",
          "这是企业场景的本质差异"
        ],
        [
          "P0",
          "员工端下单支付闭环",
          "是用户可感知的主价值"
        ],
        [
          "P0",
          "商家接单、出餐、退款处理",
          "没有商家闭环就无法真实落地"
        ],
        [
          "P0",
          "后台订单查询、导出、菜品库存配置",
          "是运营和财务使用前提"
        ],
        [
          "P1",
          "企业补贴/优惠简版",
          "企业场景的关键竞争力"
        ],
        [
          "P1",
          "自取/配送方式配置",
          "兼容不同企业园区模式"
        ],
        [
          "P2",
          "取餐码、取餐柜、推荐算法",
          "更适合二期增强体验"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__U5eV0z": {
      "headers": [
        "维度",
        "美团外卖",
        "饿了么",
        "美餐",
        "客如云"
      ],
      "rows": [
        [
          "产品定位",
          "大众即时外卖平台",
          "大众即时外卖平台",
          "企业餐饮消费与管理平台",
          "餐饮门店数字化 SaaS"
        ],
        [
          "目标用户",
          "个人消费者",
          "个人消费者",
          "企业员工、企业管理者",
          "顾客、餐饮门店"
        ],
        [
          "核心价值",
          "供给丰富、履约快、状态透明",
          "供给丰富、履约稳定、售后标准化",
          "企业订餐、餐补、取餐、管理",
          "点餐效率、门店经营效率"
        ],
        [
          "强项",
          "用户端体验、履约协同",
          "状态管理、商家消息机制",
          "企业场景适配、管理规则",
          "点餐流程、门店操作"
        ],
        [
          "与我方相关度",
          "中",
          "中",
          "高",
          "中高"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__bUw48J": {
      "headers": [
        "维度",
        "美团外卖",
        "饿了么",
        "美餐",
        "客如云",
        "我方建议"
      ],
      "rows": [
        [
          "取消入口",
          "标准化",
          "标准化",
          "与企业规则相关",
          "有但不突出",
          "订单详情直接可见"
        ],
        [
          "退款方式",
          "原路退回",
          "标准化状态回传",
          "受企业规则影响",
          "通常原路退回",
          "原路退回"
        ],
        [
          "关键判断点",
          "是否接单/配送",
          "订单状态",
          "截单时间/备餐状态",
          "门店处理状态",
          "截单、接单、出餐三个节点"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__llDtpk": {
      "headers": [
        "环节",
        "美团外卖",
        "饿了么",
        "美餐",
        "客如云",
        "对我方启发"
      ],
      "rows": [
        [
          "入口",
          "找商家/找菜",
          "找商家/找菜",
          "选餐次",
          "扫码/菜单页",
          "我方首页先选餐次"
        ],
        [
          "选品",
          "菜单+规格",
          "菜单+规格",
          "当餐菜单",
          "菜单+规格",
          "菜品规格可简化"
        ],
        [
          "加购",
          "强",
          "强",
          "中",
          "强",
          "购物车必做"
        ],
        [
          "结算",
          "强",
          "强",
          "强",
          "强",
          "结算页展示规则和费用"
        ],
        [
          "支付",
          "强",
          "强",
          "强",
          "强",
          "需支持补贴抵扣"
        ],
        [
          "履约",
          "配送",
          "配送",
          "配送/自取",
          "自取/堂食",
          "我方一期支持配送/自取"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__pFtETO": {
      "headers": [
        "维度",
        "大众外卖",
        "企业内部午餐订餐"
      ],
      "rows": [
        [
          "需求触发",
          "即时吃饭需求",
          "计划性、固定餐次需求"
        ],
        [
          "时间特征",
          "随时下单",
          "截单时间明确"
        ],
        [
          "履约方式",
          "骑手配送为主",
          "配送到点位或自取为主"
        ],
        [
          "支付",
          "纯个人支付",
          "个人支付 + 企业补贴"
        ],
        [
          "组织关系",
          "开放市场",
          "企业内部组织"
        ],
        [
          "后台重点",
          "商家生态与履约",
          "餐次、补贴、对账、导出"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__sitkiV": {
      "headers": [
        "环节",
        "平台型外卖",
        "企业团餐",
        "餐饮 SaaS",
        "我方建议"
      ],
      "rows": [
        [
          "接单",
          "强",
          "强",
          "强",
          "必做"
        ],
        [
          "备餐",
          "强",
          "强",
          "强",
          "必做"
        ],
        [
          "配送/自取",
          "强",
          "强",
          "中",
          "简版必做"
        ],
        [
          "退款处理",
          "强",
          "强",
          "中",
          "必做"
        ],
        [
          "数据导出",
          "中",
          "强",
          "强",
          "必做"
        ],
        [
          "补贴管理",
          "弱",
          "强",
          "弱",
          "一期简版"
        ]
      ]
    },
    "ELTusqZ5qhfFrPtoOCmcKWy0nAf__vu8WMY": {
      "headers": [
        "竞品",
        "类型",
        "选择原因"
      ],
      "rows": [
        [
          "美团外卖",
          "平台型外卖",
          "代表成熟的 C 端下单、支付、订单追踪体验"
        ],
        [
          "饿了么",
          "平台型外卖",
          "代表成熟的状态流转、商家处理与售后机制"
        ],
        [
          "美餐",
          "企业团餐/企业订餐",
          "与“企业内部午餐订餐”业务场景最接近"
        ],
        [
          "客如云",
          "小程序/门店点餐 SaaS",
          "代表轻量点餐、门店订单处理和小程序信息架构"
        ]
      ]
    },
    "FZB3sfjqHhTBIItrBKmcbB0SnEe__EsqXPY": {
      "headers": [
        "规则项",
        "规则说明"
      ],
      "rows": [
        [
          "餐次规则",
          "一期默认仅午餐，餐次包含售卖时间、截单时间、履约时间"
        ],
        [
          "截单规则",
          "超过截单时间不可下单"
        ],
        [
          "库存扣减",
          "支付成功后扣减，待支付仅锁定"
        ],
        [
          "售罄规则",
          "库存小于等于 0 自动售罄"
        ],
        [
          "购物车规则",
          "按餐次隔离"
        ],
        [
          "下单规则",
          "一个订单仅对应一个餐次"
        ],
        [
          "支付超时",
          "15 分钟未支付自动关闭"
        ],
        [
          "取消规则",
          "按待支付、待接单、备餐中、已出餐分段控制"
        ],
        [
          "退款规则",
          "优先原路退款"
        ],
        [
          "配送规则",
          "支持配送到点位或自取"
        ],
        [
          "补贴规则",
          "一期支持固定额度简版补贴"
        ],
        [
          "状态流转",
          "必须由系统统一控制，不允许前台随意跳转状态"
        ]
      ]
    },
    "FZB3sfjqHhTBIItrBKmcbB0SnEe__SUc8Sa": {
      "headers": [
        "异常情况",
        "触发条件",
        "处理方式",
        "用户提示"
      ],
      "rows": [
        [
          "库存不足",
          "提交订单时库存不够",
          "阻止下单并刷新库存",
          "库存不足，请重新选择"
        ],
        [
          "菜品售罄",
          "菜品库存为 0",
          "不允许加购",
          "菜品已售罄"
        ],
        [
          "超过截单时间",
          "当前时间晚于截单",
          "不允许下单",
          "本餐次已截止"
        ],
        [
          "支付失败",
          "支付渠道失败",
          "保留待支付订单",
          "支付失败，请重试"
        ],
        [
          "商家拒单",
          "商家拒绝订单",
          "自动退款",
          "商家暂无法接单，已为你退款"
        ],
        [
          "用户取消失败",
          "状态不允许取消",
          "拒绝取消",
          "当前订单暂不可取消"
        ],
        [
          "退款失败",
          "原路退款失败",
          "转人工处理",
          "退款处理中，请稍后查看"
        ]
      ]
    },
    "FZB3sfjqHhTBIItrBKmcbB0SnEe__W0y2gO": {
      "headers": [
        "版本号",
        "创建日期",
        "负责人",
        "状态"
      ],
      "rows": [
        [
          "V1.0",
          "2026/4/17",
          "产品方案草案",
          "待评审"
        ]
      ]
    },
    "FZB3sfjqHhTBIItrBKmcbB0SnEe__j02ESc": {
      "headers": [
        "角色",
        "描述",
        "关键权限"
      ],
      "rows": [
        [
          "员工",
          "企业内部订餐用户",
          "浏览菜单、下单支付、取消退款、查看订单"
        ],
        [
          "商家操作员",
          "出餐方",
          "查看订单、接单、拒单、出餐、处理退款"
        ],
        [
          "运营",
          "系统运营方",
          "配置餐次、菜单、库存、查看订单"
        ],
        [
          "管理员",
          "规则负责人",
          "配置系统规则、管理商家和补贴"
        ],
        [
          "财务",
          "对账人员",
          "查看订单数据、导出数据"
        ]
      ]
    },
    "FZB3sfjqHhTBIItrBKmcbB0SnEe__oY5C33": {
      "headers": [
        "页面",
        "关键元素",
        "关键动作"
      ],
      "rows": [
        [
          "首页/菜单页",
          "餐次、截单时间、菜品卡片、购物车入口",
          "选菜、加购"
        ],
        [
          "菜品详情页",
          "菜品信息、规格、数量",
          "加入购物车"
        ],
        [
          "购物车页",
          "菜品列表、金额、规则说明",
          "去结算"
        ],
        [
          "提交订单页",
          "履约方式、取餐点、备注、金额明细",
          "提交订单"
        ],
        [
          "支付结果页",
          "成功/失败信息",
          "查看订单/重新支付"
        ],
        [
          "订单列表页",
          "状态筛选、订单卡片",
          "查看详情"
        ],
        [
          "订单详情页",
          "时间线、金额、取消入口",
          "发起取消"
        ],
        [
          "商家新订单页",
          "订单列表、接单按钮",
          "接单/拒单"
        ],
        [
          "商家备餐页",
          "状态按钮",
          "更新状态"
        ],
        [
          "后台配置页",
          "表单、查询、导出",
          "保存配置、导出"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__Gcqx27": {
      "headers": [
        "字段",
        "类型",
        "说明"
      ],
      "rows": [
        [
          "id",
          "UUID (PK)",
          "主键"
        ],
        [
          "sessionId",
          "UUID (FK→interview_sessions, cascade, unique)",
          "1:1 关联会话"
        ],
        [
          "overallScore",
          "int",
          "综合评分 (0-100)"
        ],
        [
          "dimensionScores",
          "JSON",
          "能力雷达图数据"
        ],
        [
          "roundEvaluations",
          "JSON",
          "每轮逐题点评"
        ],
        [
          "overallFeedback",
          "text",
          "总体建议"
        ],
        [
          "improvementPlan",
          "JSON",
          "改进建议 + 推荐学习资源"
        ],
        [
          "createdAt",
          "timestamp",
          "创建时间"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__NWHLNk": {
      "headers": [
        "字段",
        "类型",
        "说明"
      ],
      "rows": [
        [
          "id",
          "UUID (PK)",
          "主键"
        ],
        [
          "sessionId",
          "UUID (FK→interview_sessions, cascade)",
          "所属会话"
        ],
        [
          "interviewerType",
          "string",
          "面试官类型标识"
        ],
        [
          "interviewerConfig",
          "JSON",
          "面试官角色配置（InterviewerConfig）"
        ],
        [
          "sortOrder",
          "int",
          "在会话中的顺序"
        ],
        [
          "status",
          "enum",
          "pending | in_progress | completed | skipped"
        ],
        [
          "questionCount",
          "int",
          "实际提问数"
        ],
        [
          "maxQuestions",
          "int (default 10)",
          "追问上限"
        ],
        [
          "summary",
          "JSON (nullable)",
          "本轮小结"
        ],
        [
          "createdAt",
          "timestamp",
          "创建时间"
        ],
        [
          "updatedAt",
          "timestamp",
          "更新时间"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__PttqP0": {
      "headers": [
        "字段",
        "类型",
        "说明"
      ],
      "rows": [
        [
          "id",
          "UUID (PK)",
          "主键"
        ],
        [
          "roundId",
          "UUID (FK→interview_rounds, cascade)",
          "所属轮次"
        ],
        [
          "role",
          "enum",
          "interviewer | candidate | system"
        ],
        [
          "content",
          "text",
          "消息内容"
        ],
        [
          "metadata",
          "JSON (nullable)",
          "扩展字段（标记、提示请求等）"
        ],
        [
          "createdAt",
          "timestamp",
          "创建时间"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__SWhRs1": {
      "headers": [
        "字段",
        "类型",
        "说明"
      ],
      "rows": [
        [
          "id",
          "UUID (PK)",
          "主键"
        ],
        [
          "userId",
          "UUID (FK→users)",
          "用户"
        ],
        [
          "resumeId",
          "UUID (FK→resumes, nullable)",
          "关联简历（可选）"
        ],
        [
          "jobDescription",
          "text",
          "JD 原文"
        ],
        [
          "jobTitle",
          "string",
          "岗位名称（从 JD 提取）"
        ],
        [
          "selectedInterviewers",
          "JSON",
          "用户选择的面试官类型列表及顺序"
        ],
        [
          "currentRound",
          "int",
          "当前进行到第几轮（从 0 开始）"
        ],
        [
          "status",
          "enum",
          "preparing | in_progress | paused | completed"
        ],
        [
          "createdAt",
          "timestamp",
          "创建时间"
        ],
        [
          "updatedAt",
          "timestamp",
          "更新时间"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__VElw1P": {
      "headers": [
        "类型标识",
        "名称",
        "职位",
        "风格",
        "考察维度"
      ],
      "rows": [
        [
          "hr",
          "李雯",
          "HR总监",
          "开放式提问，关注动机和匹配度",
          "求职动机、文化匹配、薪资期望、稳定性"
        ],
        [
          "technical",
          "张明",
          "技术专家",
          "由浅入深追问，考察深度",
          "技术原理、系统设计、代码能力、问题排查"
        ],
        [
          "scenario",
          "王强",
          "架构师",
          "给定场景，追问方案细节",
          "系统设计、方案权衡、技术选型、容量规划"
        ],
        [
          "behavioral",
          "刘芳",
          "HRBP",
          "STAR 法则引导",
          "团队协作、冲突处理、抗压能力、领导力"
        ],
        [
          "project_deep_dive",
          "陈刚",
          "技术Leader",
          "针对简历项目逐层追问",
          "项目贡献度、技术决策、难点攻克、复盘反思"
        ],
        [
          "leader",
          "赵总",
          "技术VP",
          "高层次提问，关注格局",
          "职业规划、技术视野、团队管理、业务理解"
        ]
      ]
    },
    "IRIJspgWkhlVsytdzqqce9QMndb__lsjwxy": {
      "headers": [
        "操作",
        "行为",
        "报告标注"
      ],
      "rows": [
        [
          "跳过问题",
          "AI 记录并提下一题",
          "标注\"已跳过\""
        ],
        [
          "暂停面试",
          "保存状态，可从 dashboard 恢复",
          "—"
        ],
        [
          "提前结束本轮",
          "跳到下一个面试官",
          "—"
        ],
        [
          "请求提示",
          "面试官给思路引导（非答案）",
          "标注\"使用了提示\""
        ],
        [
          "标记\"需要复习\"",
          "消息标记",
          "报告中高亮"
        ]
      ]
    },
    "LfeKsVMTUh5JXBtr5ANcHORHnXg__3kgfnP": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "KPI Card",
          "指标卡片",
          "展示主指标、变化幅度和趋势。",
          "Dashboard"
        ],
        [
          "Animated Counter",
          "数字增长",
          "首次加载从 0 平滑增长至目标值。",
          "KPI"
        ],
        [
          "Date Range",
          "时间范围",
          "支持今天、7 天、30 天和自定义。",
          "分析"
        ],
        [
          "Global Filter",
          "全局筛选",
          "页面全部图表共享筛选条件。",
          "BI"
        ],
        [
          "Drill Down",
          "下钻",
          "点击数据继续查看下一层级。",
          "BI"
        ],
        [
          "Cross Filter",
          "图表联动",
          "点击图表一项后过滤其他图表。",
          "分析"
        ],
        [
          "Refresh Data",
          "数据刷新",
          "支持手动或自动刷新并显示更新时间。",
          "监控"
        ],
        [
          "Comparison",
          "数据对比",
          "支持同比、环比或两个时间区间比较。",
          "数据"
        ]
      ]
    },
    "LfeKsVMTUh5JXBtr5ANcHORHnXg__BySAcr": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Live Update",
          "实时更新",
          "新数据到达后局部更新，不刷新整页。",
          "Dashboard"
        ],
        [
          "New Item Indicator",
          "新内容提醒",
          "用户浏览历史内容时，新数据先显示“3 条新消息”。",
          "Feed"
        ],
        [
          "Connection State",
          "连接状态",
          "展示 Connected / Reconnecting / Offline。",
          "SaaS"
        ],
        [
          "Auto Refresh",
          "自动刷新",
          "按设定周期获取新数据。",
          "监控"
        ],
        [
          "Pause Updates",
          "暂停更新",
          "用户查看历史数据时允许暂停实时更新。",
          "Log"
        ],
        [
          "Live Badge",
          "实时标识",
          "当前实时数据区域显示 Live。",
          "Dashboard"
        ]
      ]
    },
    "LfeKsVMTUh5JXBtr5ANcHORHnXg__KFVygC": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Map Pan",
          "地图平移",
          "鼠标拖动或触控手势移动地图。",
          "地图产品"
        ],
        [
          "Map Zoom",
          "地图缩放",
          "滚轮、双指或按钮调整地图级别。",
          "地图"
        ],
        [
          "Marker",
          "地图标记",
          "数据位置使用 Marker 显示。",
          "门店"
        ],
        [
          "Marker Cluster",
          "点位聚合",
          "地图缩小时将附近多个 Marker 聚合成数量气泡。",
          "大量地点"
        ],
        [
          "Marker Hover",
          "点位 Hover",
          "Hover Marker 时显示简要信息卡。",
          "地图"
        ],
        [
          "Info Window",
          "信息窗",
          "点击 Marker 后显示详情信息。",
          "地图"
        ],
        [
          "Draw Area",
          "绘制区域",
          "用户可在地图上绘制多边形选择范围。",
          "配送"
        ],
        [
          "Fit Bounds",
          "自动适配范围",
          "根据当前所有 Marker 自动调整地图中心和缩放级别。",
          "搜索"
        ],
        [
          "Current Location",
          "当前定位",
          "用户授权后显示当前位置。",
          "LBS"
        ]
      ]
    },
    "LfeKsVMTUh5JXBtr5ANcHORHnXg__wMmT0V": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Chart Tooltip",
          "图表提示",
          "Hover 数据点显示详细数据。",
          "BI"
        ],
        [
          "Crosshair",
          "十字线",
          "Hover 折线图显示垂直参考线。",
          "趋势"
        ],
        [
          "Legend Toggle",
          "图例切换",
          "点击图例隐藏或恢复系列。",
          "图表"
        ],
        [
          "Data Highlight",
          "数据突出",
          "Hover 一组数据时弱化其他系列。",
          "图表"
        ],
        [
          "Brush Zoom",
          "框选缩放",
          "拖动选择时间区域进行放大。",
          "数据"
        ],
        [
          "Reset Zoom",
          "恢复缩放",
          "Zoom 后提供 Reset。",
          "趋势"
        ],
        [
          "Linked Hover",
          "图表联动 Hover",
          "一个图表 Hover 时同步强调其他图表相同维度。",
          "Dashboard"
        ],
        [
          "Animated Update",
          "数据动画更新",
          "新数据到达后图表平滑过渡，而非整体重绘。",
          "实时系统"
        ]
      ]
    },
    "ODIzsk9TKhXLHpt38CgcpACanvb__3R3bb2": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Language Switch",
          "语言切换",
          "用户切换语言后保持当前页面和操作上下文。",
          "全球产品"
        ],
        [
          "RTL Layout",
          "从右到左",
          "阿拉伯语等语言自动切换 RTL 布局。",
          "国际产品"
        ],
        [
          "Locale Date",
          "日期本地化",
          "日期根据用户 Locale 自动格式化。",
          "SaaS"
        ],
        [
          "Locale Number",
          "数字格式",
          "千分位、小数点按 Locale 显示。",
          "数据产品"
        ],
        [
          "Currency Format",
          "货币格式",
          "金额根据地区正确展示货币符号和位置。",
          "电商"
        ],
        [
          "Text Expansion",
          "文本膨胀",
          "布局允许翻译文本比中文/英文长 30%～50%。",
          "全站"
        ],
        [
          "Dynamic Direction",
          "动态方向",
          "切换 RTL 语言时同步改变导航、箭头等方向。",
          "国际化"
        ],
        [
          "Timezone",
          "时区",
          "时间数据显示时明确处理用户所在时区。",
          "协作工具"
        ]
      ]
    },
    "ODIzsk9TKhXLHpt38CgcpACanvb__SDd0QQ": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Reduced Motion",
          "减少动画",
          "prefers-reduced-motion 下移除大幅位移。",
          "全站"
        ],
        [
          "No Essential Motion",
          "非必要动画",
          "重要信息不能只通过动画传递。",
          "UI"
        ],
        [
          "Pause Animation",
          "暂停动画",
          "长时间循环动画允许暂停。",
          "Marquee"
        ],
        [
          "Avoid Flash",
          "避免闪烁",
          "不创建快速高对比度闪烁效果。",
          "全站"
        ],
        [
          "Motion Substitute",
          "动效替代",
          "Reduced Motion 下将 Slide 改为简单 Fade。",
          "Modal"
        ],
        [
          "Disable Parallax",
          "禁用视差",
          "用户开启减少动画后移除 Parallax。",
          "官网"
        ]
      ]
    },
    "ODIzsk9TKhXLHpt38CgcpACanvb__YYbymD": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Focus Visible",
          "键盘焦点",
          "Tab 导航时必须显示清晰 Focus。",
          "全站"
        ],
        [
          "Keyboard Navigation",
          "键盘导航",
          "Menu、Tabs、Dialog 支持键盘操作。",
          "全站"
        ],
        [
          "Focus Trap",
          "焦点锁定",
          "Modal 打开后 Focus 只能在弹窗内部移动。",
          "Modal"
        ],
        [
          "Restore Focus",
          "焦点恢复",
          "Modal 关闭后 Focus 返回触发按钮。",
          "Modal"
        ],
        [
          "Escape Close",
          "Esc 关闭",
          "临时浮层支持 Escape。",
          "全站"
        ],
        [
          "ARIA Live",
          "状态播报",
          "Toast 和动态内容通过 aria-live 播报。",
          "Web App"
        ],
        [
          "Reduced Motion",
          "减少动画",
          "prefers-reduced-motion 时关闭复杂动画。",
          "全站"
        ],
        [
          "Contrast",
          "对比度",
          "文字与背景保持足够可读性。",
          "全站"
        ],
        [
          "Touch Target",
          "触控区域",
          "移动端点击目标保持约 44×44px。",
          "Mobile"
        ]
      ]
    },
    "ODIzsk9TKhXLHpt38CgcpACanvb__qya4MD": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Skip Link",
          "跳过导航",
          "页面开头提供 Skip to Content。",
          "网站"
        ],
        [
          "Screen Reader Label",
          "读屏标签",
          "图标按钮必须拥有可理解的 accessible name。",
          "全站"
        ],
        [
          "Live Region",
          "动态播报",
          "异步状态变化通过 aria-live 播报。",
          "AI"
        ],
        [
          "Semantic Heading",
          "标题层级",
          "Heading 保持合理 h1-h6 层级。",
          "Docs"
        ],
        [
          "Error Association",
          "错误关联",
          "表单错误与输入控件通过 aria-describedby 建立关系。",
          "Form"
        ],
        [
          "High Contrast",
          "高对比模式",
          "系统高对比模式下组件仍可辨认。",
          "Enterprise"
        ],
        [
          "Reduced Transparency",
          "降低透明度",
          "不依赖毛玻璃作为唯一视觉区分。",
          "UI"
        ],
        [
          "Zoom 200%",
          "页面放大",
          "浏览器 200% Zoom 时核心功能仍可使用。",
          "Accessibility"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__9DaruD": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Idle",
          "等待状态",
          "Agent 未开始任务时保持 Idle。",
          "Agent"
        ],
        [
          "Planning",
          "规划中",
          "开始执行前展示 Planning 状态。",
          "Agent"
        ],
        [
          "Running",
          "执行中",
          "当前 Task 标识 Running。",
          "Agent"
        ],
        [
          "Tool Calling",
          "工具调用",
          "显示正在调用的 Search、Browser、Code 等 Tool。",
          "Agent"
        ],
        [
          "Waiting",
          "等待中",
          "等待外部响应时明确显示 Waiting。",
          "Agent"
        ],
        [
          "Approval",
          "等待确认",
          "高风险动作执行前暂停并请求用户确认。",
          "Agent"
        ],
        [
          "Success",
          "执行成功",
          "完成节点展示 Check 状态。",
          "Agent"
        ],
        [
          "Failed",
          "执行失败",
          "失败节点显示错误原因和 Retry。",
          "Agent"
        ],
        [
          "Cancelled",
          "已取消",
          "用户主动终止后展示 Cancelled。",
          "Agent"
        ],
        [
          "Paused",
          "已暂停",
          "支持暂停长任务，并保留状态。",
          "Agent"
        ],
        [
          "Partial Success",
          "部分完成",
          "多任务中部分成功、部分失败时分别展示状态。",
          "Agent"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__CEyYlD": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Review Step",
          "人工审阅",
          "Agent 产出后暂停等待人工检查。",
          "企业 Agent"
        ],
        [
          "Approve Action",
          "批准执行",
          "用户确认后 Agent 才执行真实动作。",
          "自动化"
        ],
        [
          "Edit Before Apply",
          "应用前编辑",
          "AI 生成内容可人工修改后再应用。",
          "Coding"
        ],
        [
          "Suggest Only",
          "仅建议",
          "AI 只生成建议，不自动改变系统状态。",
          "SaaS"
        ],
        [
          "Apply All",
          "全部应用",
          "用户可一次接受所有修改。",
          "AI Coding"
        ],
        [
          "Apply Selected",
          "选择应用",
          "只接受部分 AI 修改。",
          "Diff"
        ],
        [
          "Reject All",
          "全部拒绝",
          "不改变原系统状态。",
          "Coding"
        ],
        [
          "Ask for Clarification",
          "请求补充",
          "Agent 信息不足时进入等待用户输入状态。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__GcS2aK": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Background Processing",
          "后台处理",
          "用户离开当前页面后任务继续执行。",
          "AI"
        ],
        [
          "Background Badge",
          "后台任务入口",
          "Header 显示正在进行的任务数量。",
          "SaaS"
        ],
        [
          "Task Center",
          "任务中心",
          "集中展示所有后台任务状态。",
          "AI Workspace"
        ],
        [
          "Completion Notification",
          "完成通知",
          "后台任务完成后通过站内 Toast 提醒。",
          "导出"
        ],
        [
          "Failed Background Task",
          "后台失败",
          "失败时通知用户并提供 Retry。",
          "数据处理"
        ],
        [
          "Resume Result",
          "返回结果",
          "用户再次进入时自动展示已完成产物。",
          "AI Coding"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__MqaURW": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Inline Citation",
          "行内引用",
          "回答中使用编号或来源标识引用证据。",
          "AI Search"
        ],
        [
          "Citation Hover",
          "引用悬停",
          "Hover Citation 后快速预览来源摘要。",
          "RAG"
        ],
        [
          "Citation Drawer",
          "来源抽屉",
          "点击引用后右侧打开完整来源内容。",
          "Research"
        ],
        [
          "Source Highlight",
          "原文高亮",
          "打开来源时定位并高亮支持当前回答的段落。",
          "AI Search"
        ],
        [
          "Multi-source Citation",
          "多来源",
          "一个事实可绑定多个来源。",
          "Research"
        ],
        [
          "Broken Source",
          "失效来源",
          "来源无法访问时明确标识。",
          "Search"
        ],
        [
          "Source Filter",
          "来源筛选",
          "可按网页、文件、数据库过滤来源。",
          "AI"
        ],
        [
          "Source Trust State",
          "来源类型提示",
          "区分用户文件、网页和系统数据。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__NlcEdq": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Streaming Response",
          "流式回复",
          "AI Token 实时追加，不等待完整结果。",
          "ChatGPT 类"
        ],
        [
          "Stop Generation",
          "停止生成",
          "AI 正在回答时发送按钮切换为 Stop。",
          "AI"
        ],
        [
          "Regenerate",
          "重新生成",
          "基于原 Prompt 再生成一次。",
          "Chat"
        ],
        [
          "Edit Prompt",
          "编辑问题",
          "支持编辑之前的用户消息并重新生成后续内容。",
          "AI"
        ],
        [
          "Retry Message",
          "消息重试",
          "单次请求失败时允许原位 Retry。",
          "Chat"
        ],
        [
          "Copy Response",
          "复制回答",
          "一键复制 AI 输出。",
          "AI"
        ],
        [
          "Reaction",
          "反馈",
          "支持赞、踩或反馈。",
          "AI"
        ],
        [
          "Follow-up",
          "追问建议",
          "回答结束后展示几个可选下一步问题。",
          "AI"
        ],
        [
          "Scroll to Bottom",
          "回到底部",
          "用户向上浏览后出现回到底部按钮。",
          "Chat"
        ],
        [
          "Unread Marker",
          "未读分割线",
          "有新消息时显示未读位置。",
          "Chat"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__QRntjj": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Step Timeline",
          "步骤时间线",
          "按顺序展示 Agent 执行步骤。",
          "Agent"
        ],
        [
          "Current Step",
          "当前步骤",
          "高亮当前正在运行的 Step。",
          "Agent"
        ],
        [
          "Completed Step",
          "已完成步骤",
          "完成 Step 使用 Check。",
          "Agent"
        ],
        [
          "Failed Step",
          "失败步骤",
          "失败 Step 展示错误并支持 Retry。",
          "Agent"
        ],
        [
          "Tool Call Card",
          "工具卡片",
          "每次工具调用单独显示名称、输入和状态。",
          "Agent"
        ],
        [
          "Collapsed Detail",
          "折叠详情",
          "默认隐藏复杂执行日志，用户可展开。",
          "AI"
        ],
        [
          "Duration",
          "耗时",
          "每个步骤可以显示实际耗时。",
          "Agent"
        ],
        [
          "Retry Step",
          "重试节点",
          "仅重新运行失败步骤而不是完整任务。",
          "Agent"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__XTl8qs": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Model Selector",
          "模型选择",
          "Prompt 区域提供当前模型入口。",
          "AI"
        ],
        [
          "Model Menu",
          "模型菜单",
          "展示不同模型及适用能力。",
          "AI Chat"
        ],
        [
          "Auto Model",
          "自动模型",
          "系统自动选择合适模型时明确显示 Auto。",
          "AI"
        ],
        [
          "Model Capability",
          "能力标签",
          "模型可标识 Coding、Vision、Reasoning 等能力。",
          "AI"
        ],
        [
          "Model Switching",
          "切换模型",
          "切换时保留当前 Prompt 和附件。",
          "Chat"
        ],
        [
          "Unsupported Feature",
          "能力不支持",
          "当前模型不支持功能时提前禁用并解释。",
          "AI"
        ],
        [
          "Model Loading",
          "模型加载",
          "切换后需要加载时显示状态。",
          "Local AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__Xpj95y": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Preparing",
          "准备",
          "开始调用模型前进行资源准备。",
          "AI"
        ],
        [
          "Generating",
          "生成中",
          "明确表示模型正在生成内容。",
          "AI"
        ],
        [
          "Streaming",
          "流式生成",
          "内容实时追加。",
          "Chat"
        ],
        [
          "Refining",
          "优化中",
          "初稿生成后继续进行格式或质量处理。",
          "AI 写作"
        ],
        [
          "Rendering",
          "渲染中",
          "生成结果完成但 Preview 还在构建。",
          "Vibe Coding"
        ],
        [
          "Post-processing",
          "后处理",
          "图片、文件等生成结束后进行压缩、解析。",
          "AI"
        ],
        [
          "Completed",
          "已完成",
          "输出完成后进入稳定 Result State。",
          "AI"
        ],
        [
          "Interrupted",
          "已中断",
          "用户 Stop 后保留已生成部分。",
          "Chat"
        ],
        [
          "Generation Failed",
          "生成失败",
          "明确失败原因，并允许 Retry。",
          "AI"
        ],
        [
          "Regeneration",
          "重新生成",
          "原结果保留，同时生成新版本。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__XzzjOw": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Artifact Panel",
          "产物面板",
          "AI 输出代码、网页、文档时在独立区域展示。",
          "AI Workspace"
        ],
        [
          "Live Artifact",
          "实时产物",
          "AI 生成期间 Preview 实时更新。",
          "Coding"
        ],
        [
          "Artifact Version",
          "产物版本",
          "每次 AI 修改生成新版本。",
          "AI"
        ],
        [
          "Open Artifact",
          "打开产物",
          "点击消息中的产物卡打开右侧工作区。",
          "Chat"
        ],
        [
          "Artifact Fullscreen",
          "全屏产物",
          "支持将 Preview 单独全屏。",
          "Vibe Coding"
        ],
        [
          "Artifact Download",
          "产物导出",
          "根据内容类型提供对应导出操作。",
          "AI"
        ],
        [
          "Artifact Fork",
          "创建副本",
          "基于现有产物创建新分支继续修改。",
          "Coding"
        ],
        [
          "Restore Artifact",
          "恢复版本",
          "从历史版本恢复产物。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__c099vX": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Tool Call",
          "工具调用",
          "Agent 调用工具时展示工具名称和状态。",
          "Agent"
        ],
        [
          "Tool Input",
          "工具输入",
          "可折叠展示传给工具的参数。",
          "Developer AI"
        ],
        [
          "Tool Output",
          "工具结果",
          "结果默认摘要，可展开查看详情。",
          "Agent"
        ],
        [
          "Running Tool",
          "工具执行中",
          "正在执行的 Tool 有明显 Running 状态。",
          "Agent"
        ],
        [
          "Tool Success",
          "工具成功",
          "完成后显示成功结果。",
          "AI"
        ],
        [
          "Tool Error",
          "工具失败",
          "单个工具失败时说明原因并提供 Retry。",
          "Agent"
        ],
        [
          "Tool Approval",
          "工具授权",
          "高风险工具执行前请求用户批准。",
          "Agent"
        ],
        [
          "Tool Cancel",
          "取消工具",
          "用户允许中止长时间工具调用。",
          "AI"
        ],
        [
          "Parallel Tool Calls",
          "并行调用",
          "多工具同时执行时分别显示进度。",
          "Agent"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__dRasKL": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Remember State",
          "记忆提示",
          "AI 保存长期信息时给予明确反馈。",
          "AI"
        ],
        [
          "Memory List",
          "记忆管理",
          "用户可以查看系统保存的长期信息。",
          "AI Settings"
        ],
        [
          "Delete Memory",
          "删除记忆",
          "用户可以单条删除记忆。",
          "AI"
        ],
        [
          "Memory Scope",
          "记忆范围",
          "区分当前对话、项目和长期记忆。",
          "Workspace"
        ],
        [
          "Temporary Chat",
          "临时对话",
          "临时模式不使用或保存长期记忆。",
          "AI"
        ],
        [
          "Memory Consent",
          "记忆确认",
          "特定敏感或重要信息保存前明确说明。",
          "AI"
        ],
        [
          "Memory Used Indicator",
          "使用提示",
          "必要时告诉用户当前回答使用了哪类记忆。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__e9M8Hx": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Auto Expand Textarea",
          "自动增高输入框",
          "输入内容增加时 Textarea 自动增高至最大高度。",
          "AI"
        ],
        [
          "Prompt Suggestions",
          "Prompt 建议",
          "空输入框下展示可点击示例 Prompt。",
          "AI 首页"
        ],
        [
          "Slash Command",
          "/ 命令",
          "输入 / 后显示工具和指令。",
          "AI Workspace"
        ],
        [
          "Mention",
          "@ 引用",
          "@ 后搜索文件、Agent 或数据源。",
          "AI"
        ],
        [
          "Attachment",
          "附件",
          "输入框支持添加图片、文档和文件。",
          "AI"
        ],
        [
          "Prompt History",
          "Prompt 历史",
          "支持快速恢复以前输入的 Prompt。",
          "AI"
        ],
        [
          "Voice Input",
          "语音输入",
          "点击麦克风进行语音转文字。",
          "AI"
        ],
        [
          "Model Selector",
          "模型选择",
          "输入区域提供模型切换入口。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__f3YeMJ": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Context Chip",
          "上下文标签",
          "已引用文件、网页或数据库以 Chip 展示。",
          "AI"
        ],
        [
          "Remove Context",
          "移除上下文",
          "用户可在提交前移除某个 Context。",
          "Chat"
        ],
        [
          "Context Preview",
          "上下文预览",
          "Hover / Click Context Chip 查看摘要。",
          "RAG"
        ],
        [
          "Context Loading",
          "上下文加载",
          "文件解析或索引期间展示独立状态。",
          "AI"
        ],
        [
          "Context Error",
          "上下文错误",
          "某文件不可读取时单独反馈。",
          "RAG"
        ],
        [
          "Context Limit",
          "上下文限制",
          "超过限制时明确告诉用户并提供减少内容的方法。",
          "LLM"
        ],
        [
          "Selected Context",
          "当前上下文",
          "明确展示本次回答实际使用的资源。",
          "AI Workspace"
        ],
        [
          "Context Scope",
          "上下文范围",
          "支持当前页面、项目、Workspace 等不同 Scope。",
          "AI"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__kkgtW4": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Token Streaming",
          "Token 流",
          "内容逐步追加，不重绘整个消息。",
          "LLM"
        ],
        [
          "Streaming Markdown",
          "Markdown 流",
          "Markdown 未闭合时避免页面结构闪烁。",
          "AI Chat"
        ],
        [
          "Streaming Code",
          "代码流",
          "Code Block 在生成过程中持续更新。",
          "Coding AI"
        ],
        [
          "Auto Follow",
          "自动跟随",
          "用户处于底部时自动跟随最新内容。",
          "Chat"
        ],
        [
          "Pause Follow",
          "停止跟随",
          "用户向上滚动后不要强制拉回底部。",
          "Chat"
        ],
        [
          "Streaming Cursor",
          "生成光标",
          "当前输出末尾显示轻量生成状态。",
          "AI"
        ],
        [
          "Partial Rendering",
          "部分渲染",
          "已收到内容立即显示，不等待整个响应。",
          "AI"
        ],
        [
          "Stream Error",
          "流中断",
          "流中途失败时保留已有文本，并显示 Continue / Retry。",
          "LLM"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__qhJTE2": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Branch Conversation",
          "对话分支",
          "从历史某条消息创建独立分支。",
          "AI Chat"
        ],
        [
          "Alternate Response",
          "备选回答",
          "同一个 Prompt 支持查看不同生成版本。",
          "AI"
        ],
        [
          "Branch Indicator",
          "分支标记",
          "明确当前位于哪个对话分支。",
          "Chat"
        ],
        [
          "Switch Branch",
          "切换分支",
          "用户可在多个结果之间切换。",
          "AI"
        ],
        [
          "Fork from Here",
          "从此处分叉",
          "不破坏当前对话继续尝试新方向。",
          "Chat"
        ],
        [
          "Merge Result",
          "合并结果",
          "用户可将不同分支的产物手动整合。",
          "AI Workspace"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__tFey8f": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Live Preview",
          "实时预览",
          "代码更新后右侧 Preview 自动显示最新页面。",
          "Vibe Coding"
        ],
        [
          "Hot Reload",
          "热更新",
          "修改组件后保持应用状态并局部更新。",
          "IDE"
        ],
        [
          "Build State",
          "构建状态",
          "明确显示 Building / Success / Failed。",
          "Coding Agent"
        ],
        [
          "Code Diff",
          "代码差异",
          "AI 修改后展示新增、删除和修改代码。",
          "AI Coding"
        ],
        [
          "Accept Change",
          "接受修改",
          "用户确认后将 Diff 应用到文件。",
          "Coding"
        ],
        [
          "Reject Change",
          "拒绝修改",
          "拒绝当前 Patch 并保持原代码。",
          "Coding"
        ],
        [
          "Apply Patch",
          "应用补丁",
          "将 AI 产生的变化统一应用到项目。",
          "Coding"
        ],
        [
          "Rollback",
          "回滚",
          "支持恢复到 AI 修改之前版本。",
          "Vibe Coding"
        ],
        [
          "File Changed",
          "文件变更标记",
          "被 AI 修改的文件显示状态点。",
          "IDE"
        ],
        [
          "Runtime Error Overlay",
          "运行错误覆盖层",
          "Preview 崩溃时直接展示错误详情。",
          "Coding"
        ],
        [
          "Build Log",
          "构建日志",
          "构建过程实时输出日志。",
          "IDE"
        ],
        [
          "Terminal Streaming",
          "终端流式输出",
          "Shell 输出实时追加。",
          "AI Coding"
        ],
        [
          "Preview Refresh",
          "预览刷新",
          "提供手动重新加载 Preview。",
          "Coding"
        ],
        [
          "Select Element",
          "选中页面元素",
          "点击 Preview 中组件后高亮并定位到源码。",
          "Vibe Coding"
        ],
        [
          "Prompt to Element",
          "针对组件提问",
          "选中元素后直接让 AI 修改该元素。",
          "AI Coding"
        ]
      ]
    },
    "ReYis3LQMhsGhZtAh8yc3MQQnde__w0LFYd": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Task Queue",
          "任务队列",
          "多个任务按顺序展示 Pending / Running / Done。",
          "AI 生成"
        ],
        [
          "Queue Position",
          "队列位置",
          "可展示当前任务前方剩余任务数。",
          "重任务"
        ],
        [
          "Pending",
          "待执行",
          "尚未开始的任务显示 Pending。",
          "Agent"
        ],
        [
          "Running",
          "执行中",
          "当前处理项突出显示。",
          "Batch"
        ],
        [
          "Pause Queue",
          "暂停队列",
          "允许用户停止启动后续任务。",
          "上传"
        ],
        [
          "Resume Queue",
          "恢复队列",
          "从暂停处继续处理。",
          "AI"
        ],
        [
          "Remove Pending",
          "删除待处理",
          "允许取消尚未开始的任务。",
          "Batch"
        ],
        [
          "Retry Failed",
          "重试失败",
          "只重试失败任务。",
          "Workflow"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__4GbX25": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Online",
          "在线",
          "当前成员实时在线。",
          "Workspace"
        ],
        [
          "Away",
          "离开",
          "长时间无操作后切换 Away。",
          "协作"
        ],
        [
          "Editing",
          "正在编辑",
          "明确显示某成员正在修改对象。",
          "Docs"
        ],
        [
          "Viewing",
          "正在查看",
          "与 Editing 区分，只表示浏览。",
          "SaaS"
        ],
        [
          "Locked by User",
          "他人锁定",
          "当前资源被另一用户独占编辑时禁止修改。",
          "企业系统"
        ],
        [
          "Following User",
          "跟随视角",
          "点击协作者头像后跟随其 Canvas 视角。",
          "Figma 类"
        ],
        [
          "Jump to User",
          "跳转成员",
          "快速定位到协作者当前位置。",
          "白板"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__8jmSQK": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Terminal Streaming",
          "流式输出",
          "命令执行日志实时逐行追加。",
          "Coding Agent"
        ],
        [
          "Auto Scroll",
          "自动跟随底部",
          "用户未主动向上浏览时，Terminal 自动跟随最新输出。",
          "IDE"
        ],
        [
          "Pause Auto Scroll",
          "暂停跟随",
          "用户向上滚动后停止自动拉回底部。",
          "Logs"
        ],
        [
          "Clear Terminal",
          "清空终端",
          "提供 Clear 按钮清除当前显示内容。",
          "IDE"
        ],
        [
          "Command History",
          "历史命令",
          "上下方向键恢复之前输入过的命令。",
          "Terminal"
        ],
        [
          "Error Highlight",
          "错误高亮",
          "Error、Warning 日志通过不同层级视觉区分。",
          "Build"
        ],
        [
          "Search Logs",
          "日志搜索",
          "支持在终端输出中搜索关键词。",
          "Debug"
        ],
        [
          "Copy Log",
          "日志复制",
          "支持复制当前选中的日志内容。",
          "AI Coding"
        ],
        [
          "Collapse Output",
          "折叠输出",
          "超长命令日志默认折叠，只显示摘要。",
          "Agent"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__B4dxTg": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Pan",
          "平移画布",
          "按住空白区域拖动整个 Canvas。",
          "Workflow"
        ],
        [
          "Zoom",
          "缩放",
          "鼠标滚轮或触控板缩放 Canvas。",
          "Workflow"
        ],
        [
          "Zoom to Fit",
          "适配全部",
          "点击按钮自动将所有节点居中显示。",
          "Canvas"
        ],
        [
          "Minimap",
          "小地图",
          "右下角显示整个工作区缩略图。",
          "Workflow"
        ],
        [
          "Grid",
          "网格",
          "Canvas 背景显示轻量网格辅助定位。",
          "Builder"
        ],
        [
          "Snap Grid",
          "网格吸附",
          "节点移动时自动吸附网格。",
          "Workflow"
        ],
        [
          "Multi Select",
          "框选",
          "拖出选区框选择多个节点。",
          "Canvas"
        ],
        [
          "Alignment Guide",
          "对齐线",
          "节点靠近同一位置时显示参考线。",
          "Builder"
        ],
        [
          "Auto Layout",
          "自动布局",
          "点击后自动整理节点层级和间距。",
          "Agent"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__EZPJht": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Node Drag",
          "节点拖动",
          "节点可自由移动并保存位置。",
          "Workflow"
        ],
        [
          "Port",
          "连接端口",
          "Node 边缘显示 Input / Output Port。",
          "Workflow"
        ],
        [
          "Edge Connect",
          "节点连线",
          "从 Output 拖到另一个 Input 创建连接。",
          "Agent"
        ],
        [
          "Edge Hover",
          "连线 Hover",
          "Hover Edge 时高亮并显示删除按钮。",
          "Workflow"
        ],
        [
          "Node Select",
          "节点选中",
          "点击节点后显示主题色 Outline。",
          "Builder"
        ],
        [
          "Node Collapse",
          "节点折叠",
          "支持将复杂节点收起。",
          "Workflow"
        ],
        [
          "Node Duplicate",
          "节点复制",
          "Cmd/Ctrl+D 快速复制。",
          "Builder"
        ],
        [
          "Node Delete",
          "节点删除",
          "Delete 后移除节点及相关 Edge。",
          "Workflow"
        ],
        [
          "Edge Animation",
          "执行流动画",
          "当前运行路径上的 Edge 显示流动动画。",
          "Agent"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__HQ8SCs": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Shortcut",
          "快捷键",
          "为高频操作提供键盘 Shortcut。",
          "工具软件"
        ],
        [
          "Cmd/Ctrl+K",
          "命令搜索",
          "快捷键打开 Command Palette。",
          "SaaS"
        ],
        [
          "Escape",
          "退出",
          "Esc 关闭 Modal、Popover 等临时层。",
          "全站"
        ],
        [
          "Enter",
          "确认",
          "Enter 执行当前主要操作。",
          "Form"
        ],
        [
          "Arrow Navigation",
          "方向键导航",
          "列表或菜单支持上下键切换。",
          "Menu"
        ],
        [
          "Shift Select",
          "连续多选",
          "Shift 点击选择连续范围。",
          "文件"
        ],
        [
          "Delete",
          "删除快捷键",
          "选中对象后 Delete 执行删除并确认。",
          "Canvas"
        ],
        [
          "Undo Shortcut",
          "撤销",
          "Cmd/Ctrl+Z 撤销操作。",
          "编辑器"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__a1S6VU": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Activity Feed",
          "操作动态",
          "按时间倒序展示成员操作。",
          "Workspace"
        ],
        [
          "Audit Log",
          "审计日志",
          "展示操作者、时间、操作对象和结果。",
          "企业 SaaS"
        ],
        [
          "Event Detail",
          "事件详情",
          "点击日志后展开完整输入、结果与上下文。",
          "Agent"
        ],
        [
          "Filter Log",
          "日志筛选",
          "按用户、事件类型、时间过滤日志。",
          "管理后台"
        ],
        [
          "Search Log",
          "日志搜索",
          "支持关键词检索操作记录。",
          "Admin"
        ],
        [
          "Load Older",
          "加载历史",
          "到达底部后加载更早数据。",
          "日志"
        ],
        [
          "Live Log",
          "实时日志",
          "新日志产生后实时追加。",
          "Monitoring"
        ],
        [
          "Download Log",
          "下载日志",
          "支持将日志导出用于排查问题。",
          "Developer Tool"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__iVeZSF": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Undo",
          "撤销",
          "保存用户最近操作并支持 Cmd/Ctrl+Z。",
          "编辑器"
        ],
        [
          "Redo",
          "重做",
          "使用 Cmd/Ctrl+Shift+Z 恢复操作。",
          "Editor"
        ],
        [
          "Undo Toast",
          "Toast 撤销",
          "删除后显示“已删除 / 撤销”。",
          "Gmail 类"
        ],
        [
          "Soft Delete",
          "软删除",
          "删除内容先进入回收站。",
          "文件"
        ],
        [
          "Restore",
          "恢复",
          "回收站中支持恢复项目。",
          "SaaS"
        ],
        [
          "Action History",
          "操作历史",
          "提供最近操作记录。",
          "Workspace"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__lvoIUM": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Slash Command",
          "/ 命令",
          "输入 / 后显示可搜索命令菜单。",
          "Notion"
        ],
        [
          "Bubble Menu",
          "浮动工具栏",
          "选中文字后在附近显示格式工具栏。",
          "编辑器"
        ],
        [
          "Block Editor",
          "块编辑",
          "内容由独立 Block 构成，可单独操作。",
          "Notion"
        ],
        [
          "Block Handle",
          "Block 把手",
          "Hover 左侧显示拖动 Handle。",
          "编辑器"
        ],
        [
          "Block Insert",
          "插入 Block",
          "Hover Block 间隙显示 + 按钮。",
          "文档"
        ],
        [
          "Block Duplicate",
          "复制 Block",
          "菜单支持 Duplicate。",
          "文档"
        ],
        [
          "Markdown Shortcut",
          "Markdown 快捷输入",
          "输入 #、-、``` 后自动转换格式。",
          "编辑器"
        ],
        [
          "Mention",
          "@ 提及",
          "输入 @ 后搜索用户或资源。",
          "文档"
        ],
        [
          "Inline Code",
          "行内代码",
          "选中文字切换为 Code 格式。",
          "Docs"
        ],
        [
          "Autosave",
          "自动保存",
          "编辑停止 800ms 后自动保存。",
          "Workspace"
        ]
      ]
    },
    "RhIws7bNlhmUeCtwswacpRlWnng__p4C0Cx": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Presence",
          "在线成员",
          "显示当前正在页面中的协作者头像。",
          "Docs"
        ],
        [
          "Live Cursor",
          "实时光标",
          "显示其他用户的光标位置和姓名。",
          "Figma 类"
        ],
        [
          "Selection Presence",
          "协作者选区",
          "其他人的当前选区显示对应标记。",
          "编辑器"
        ],
        [
          "Typing Presence",
          "正在输入",
          "显示其他用户正在编辑。",
          "文档"
        ],
        [
          "Conflict State",
          "编辑冲突",
          "同时修改时提供冲突处理。",
          "Docs"
        ],
        [
          "Sync State",
          "同步状态",
          "显示 Saving / Saved / Sync Failed。",
          "Workspace"
        ],
        [
          "Version History",
          "版本历史",
          "支持查看历史版本并恢复。",
          "Docs"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__44gPHy": {
      "headers": [
        "边界",
        "给 AI 的描述要求"
      ],
      "rows": [
        [
          "0 条数据",
          "展示 Empty State"
        ],
        [
          "1 条数据",
          "不产生不必要分页"
        ],
        [
          "超长标题",
          "单行省略或多行截断"
        ],
        [
          "超长文本",
          "展开/收起"
        ],
        [
          "超长文件名",
          "保留扩展名并截断中间部分"
        ],
        [
          "超大数字",
          "K / M 或本地化显示"
        ],
        [
          "超多 Tabs",
          "支持横向滚动或 More 菜单"
        ],
        [
          "超多筛选项",
          "支持搜索和折叠"
        ],
        [
          "超多表格列",
          "横向滚动 + Sticky Column"
        ],
        [
          "图片加载失败",
          "使用 Fallback"
        ],
        [
          "Avatar 加载失败",
          "使用名字首字母占位"
        ],
        [
          "接口返回空值",
          "不直接渲染 null / undefined"
        ],
        [
          "重复提交",
          "请求期间禁用操作"
        ],
        [
          "快速连续点击",
          "防止重复执行"
        ],
        [
          "网络慢",
          "Skeleton / 状态反馈"
        ],
        [
          "网络断开",
          "Offline 状态"
        ],
        [
          "用户刷新",
          "恢复必要页面状态"
        ],
        [
          "Browser Back",
          "保持上下文"
        ],
        [
          "手机键盘弹起",
          "输入区不要被遮挡"
        ],
        [
          "页面旋转",
          "布局重新计算"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__G7ZhIG": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Login Gate",
          "登录拦截",
          "未登录访问受保护页面时跳转登录。",
          "SaaS"
        ],
        [
          "Permission Gate",
          "权限拦截",
          "无权限时不显示敏感操作并说明原因。",
          "企业软件"
        ],
        [
          "Role Based UI",
          "角色界面",
          "根据 Admin / Member 等角色展示不同功能。",
          "B2B"
        ],
        [
          "Locked State",
          "锁定状态",
          "不可访问功能显示锁定状态。",
          "SaaS"
        ],
        [
          "Upgrade Prompt",
          "升级提醒",
          "高级功能点击后展示升级说明。",
          "SaaS"
        ],
        [
          "Session Expired",
          "登录过期",
          "Session 过期时提醒重新登录。",
          "Web"
        ],
        [
          "Read Only Mode",
          "只读模式",
          "无编辑权限时保留查看和复制。",
          "Docs"
        ],
        [
          "Owner Only",
          "仅所有者操作",
          "删除项目等操作仅 Owner 可见。",
          "Workspace"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__N7pAL4": {
      "headers": [
        "类型",
        "推荐时间"
      ],
      "rows": [
        [
          "Press / Click",
          "80～150ms"
        ],
        [
          "Hover",
          "150～250ms"
        ],
        [
          "Tooltip",
          "150～250ms"
        ],
        [
          "Dropdown",
          "180～280ms"
        ],
        [
          "Tab",
          "180～300ms"
        ],
        [
          "Modal",
          "250～350ms"
        ],
        [
          "Drawer",
          "280～400ms"
        ],
        [
          "Card Reveal",
          "300～500ms"
        ],
        [
          "Page Transition",
          "350～600ms"
        ],
        [
          "Hero Reveal",
          "500～800ms"
        ],
        [
          "Background Motion",
          "6～15s"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__RCjoJp": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Optimistic UI",
          "乐观更新",
          "用户操作后立即改变 UI，失败时再回滚。",
          "点赞"
        ],
        [
          "Prefetch",
          "预获取",
          "用户即将进入页面时提前请求资源。",
          "Navigation"
        ],
        [
          "Preload",
          "预加载",
          "首屏必要资源提前加载。",
          "Web"
        ],
        [
          "Lazy Loading",
          "延迟加载",
          "视口外图片和组件进入附近后再加载。",
          "长页面"
        ],
        [
          "Virtual Scroll",
          "虚拟滚动",
          "大列表只渲染视口附近数据。",
          "Log"
        ],
        [
          "Debounce",
          "防抖",
          "Search 停止输入 300ms 后请求。",
          "搜索"
        ],
        [
          "Throttle",
          "节流",
          "Scroll、MouseMove 事件限制执行频率。",
          "动效"
        ],
        [
          "GPU Animation",
          "GPU 动画",
          "动画优先使用 transform 和 opacity。",
          "全站"
        ],
        [
          "Prevent Layout Shift",
          "防布局跳动",
          "图片、异步内容提前预留尺寸。",
          "全站"
        ],
        [
          "Perceived Performance",
          "感知速度",
          "请求较慢时及时展示 Skeleton 和阶段反馈。",
          "SaaS"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__V4yVs5": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "404",
          "页面不存在",
          "展示返回首页和上一页入口。",
          "网站"
        ],
        [
          "403",
          "无权限",
          "明确说明当前账号没有权限。",
          "SaaS"
        ],
        [
          "500",
          "服务异常",
          "提供重新加载或反馈入口。",
          "Web App"
        ],
        [
          "Timeout",
          "请求超时",
          "请求超时后允许用户立即 Retry。",
          "AI"
        ],
        [
          "Network Error",
          "网络错误",
          "网络断开时保持已有内容并提示网络异常。",
          "SaaS"
        ],
        [
          "Partial Failure",
          "部分失败",
          "多任务中只标记失败项，不让整个页面失败。",
          "Agent"
        ],
        [
          "Retry",
          "重试",
          "失败组件原位显示 Retry。",
          "API"
        ],
        [
          "Fallback",
          "降级",
          "核心功能失败时显示可用的简化版本。",
          "Web"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__Vww3Aq": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Sensitive Mask",
          "敏感信息遮罩",
          "API Key、手机号等默认部分隐藏。",
          "Account"
        ],
        [
          "Reveal Secret",
          "查看敏感内容",
          "用户点击 Eye 后临时显示完整密钥。",
          "Developer"
        ],
        [
          "Copy Secret",
          "复制密钥",
          "允许复制但避免长时间将完整密钥显示在页面。",
          "API"
        ],
        [
          "Permission Confirmation",
          "权限确认",
          "请求摄像头、定位等权限前先解释用途。",
          "Web App"
        ],
        [
          "Destructive Warning",
          "危险提示",
          "不可恢复操作必须明确标红影响范围。",
          "删除"
        ],
        [
          "Session Warning",
          "会话即将过期",
          "登录即将过期时提前提示续期。",
          "SaaS"
        ],
        [
          "Device Session",
          "登录设备",
          "展示当前账号已登录设备并支持退出。",
          "Account"
        ],
        [
          "Privacy Mode",
          "隐私模式",
          "支持临时隐藏页面中的敏感信息。",
          "财务产品"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__a35JQ4": {
      "headers": [
        "效果",
        "建议范围"
      ],
      "rows": [
        [
          "Hover 上浮",
          "2～6px"
        ],
        [
          "Reveal 位移",
          "8～24px"
        ],
        [
          "Button Press",
          "scale 0.96～0.99"
        ],
        [
          "Image Zoom",
          "scale 1.02～1.08"
        ],
        [
          "Card Tilt",
          "2～8°"
        ],
        [
          "Blur Reveal",
          "2～8px"
        ],
        [
          "Spring Overshoot",
          "非常轻微"
        ],
        [
          "Border Glow",
          "低透明度"
        ],
        [
          "Stagger",
          "40～100ms / 项"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__q2vVoV": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "First Use Empty",
          "首次使用空状态",
          "无内容时告诉用户第一步做什么。",
          "SaaS"
        ],
        [
          "Search Empty",
          "搜索空状态",
          "无结果时建议调整关键词。",
          "Search"
        ],
        [
          "Filter Empty",
          "筛选空状态",
          "告知当前筛选条件没有结果并提供清除筛选。",
          "列表"
        ],
        [
          "Permission Empty",
          "权限空状态",
          "明确说明因权限无法查看内容。",
          "企业软件"
        ],
        [
          "Error Empty",
          "加载失败",
          "显示错误原因和重试按钮。",
          "网络"
        ],
        [
          "Completed Empty",
          "已全部完成",
          "无待办时显示完成状态。",
          "Todo"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__sUgelR": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "State Machine",
          "状态机",
          "不要用多个独立 Boolean 管理复杂组件，明确组件状态及合法转换。",
          "Web App"
        ],
        [
          "Idle → Loading",
          "启动加载",
          "操作触发后由 Idle 转为 Loading。",
          "API"
        ],
        [
          "Loading → Success",
          "成功转换",
          "请求成功后进入 Success 并更新内容。",
          "表单"
        ],
        [
          "Loading → Error",
          "失败转换",
          "请求失败后进入 Error，并提供 Retry。",
          "网络"
        ],
        [
          "Error → Retry",
          "错误重试",
          "Retry 后重新进入 Loading，而不是刷新整个页面。",
          "SaaS"
        ],
        [
          "Dirty State",
          "未保存状态",
          "用户修改内容后标记为 Dirty，保存成功后恢复 Clean。",
          "Editor"
        ],
        [
          "Locked State",
          "锁定状态",
          "某条件不满足时禁止进入下一状态。",
          "Workflow"
        ],
        [
          "Pending State",
          "等待确认",
          "操作已经发送但尚未最终确认。",
          "支付、审批"
        ],
        [
          "Conflict State",
          "状态冲突",
          "服务端状态发生变化时提示用户重新加载或合并。",
          "协作"
        ]
      ]
    },
    "RvrTsAkgZhfQGCt9EKScSoHLnvc__ucph3X": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Spinner",
          "加载旋转",
          "用于局部短时间请求。",
          "Button"
        ],
        [
          "Skeleton",
          "骨架屏",
          "Skeleton 与最终布局尺寸保持一致。",
          "Feed"
        ],
        [
          "Shimmer",
          "流光骨架",
          "Skeleton 上增加轻微 shimmer。",
          "卡片"
        ],
        [
          "Progress Bar",
          "进度条",
          "已知进度时显示真实百分比。",
          "上传"
        ],
        [
          "Indeterminate",
          "不确定进度",
          "无实际百分比时使用循环进度，不伪造数字。",
          "AI"
        ],
        [
          "Circular Progress",
          "环形进度",
          "使用 SVG 环展示进度。",
          "Dashboard"
        ],
        [
          "Step Progress",
          "步骤进度",
          "显示当前流程阶段。",
          "Agent"
        ],
        [
          "Delayed Loading",
          "延迟 Loading",
          "200ms 内完成的请求不立即显示 Spinner，减少闪烁。",
          "SaaS"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__0LlR3t": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Version History",
          "版本历史",
          "按时间展示内容历史版本。",
          "Docs"
        ],
        [
          "Auto Version",
          "自动版本",
          "重要保存点自动生成版本。",
          "Editor"
        ],
        [
          "Named Version",
          "命名版本",
          "用户手动给重要版本命名。",
          "Design"
        ],
        [
          "Restore Version",
          "恢复版本",
          "恢复前明确提示当前状态影响。",
          "文档"
        ],
        [
          "Compare Version",
          "对比版本",
          "支持两个历史版本 Diff。",
          "Coding"
        ],
        [
          "Current Version",
          "当前版本",
          "清晰标记正在查看的版本。",
          "Workspace"
        ],
        [
          "Version Author",
          "版本作者",
          "显示是谁创建了该版本。",
          "协作"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__2RsfYA": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Import File",
          "文件导入",
          "支持 CSV、JSON 等文件导入并先进行格式验证。",
          "SaaS"
        ],
        [
          "Import Preview",
          "导入预览",
          "真正导入前展示即将导入的数据。",
          "数据工具"
        ],
        [
          "Field Mapping",
          "字段映射",
          "用户指定文件字段与系统字段之间的映射关系。",
          "CRM"
        ],
        [
          "Import Progress",
          "导入进度",
          "大批量导入时显示处理数量和失败数量。",
          "企业工具"
        ],
        [
          "Partial Import",
          "部分成功",
          "部分数据失败时允许其余合法数据正常导入。",
          "数据系统"
        ],
        [
          "Export",
          "数据导出",
          "支持当前视图或完整数据导出。",
          "Dashboard"
        ],
        [
          "Export Progress",
          "导出进度",
          "大文件生成时显示后台处理状态。",
          "BI"
        ],
        [
          "Export Ready",
          "导出完成",
          "文件准备完成后明确提供下载入口。",
          "SaaS"
        ],
        [
          "Print View",
          "打印视图",
          "打印时隐藏无关导航并优化分页。",
          "报表"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__5cY9zk": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Instant Search",
          "即时搜索",
          "用户停止输入 300ms 后自动搜索。",
          "SaaS"
        ],
        [
          "Search Suggestion",
          "搜索建议",
          "输入时展示可能的查询关键词。",
          "搜索框"
        ],
        [
          "Recent Search",
          "最近搜索",
          "Focus 搜索框时展示历史查询。",
          "内容平台"
        ],
        [
          "Search Highlight",
          "关键词高亮",
          "搜索结果中强调匹配文本。",
          "文档"
        ],
        [
          "Faceted Search",
          "分面搜索",
          "支持多个条件组合筛选搜索结果。",
          "电商"
        ],
        [
          "Search Empty",
          "无搜索结果",
          "无结果时显示原因和调整建议。",
          "搜索"
        ],
        [
          "Search Loading",
          "搜索加载",
          "搜索过程中保持输入框可编辑并显示加载。",
          "AI 搜索"
        ],
        [
          "Keyboard Search",
          "键盘选择",
          "搜索候选项支持上下键和 Enter。",
          "Command Menu"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__5hrPzf": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Date Picker",
          "日期选择",
          "点击输入框打开 Calendar，并支持键盘选择日期。",
          "表单"
        ],
        [
          "Date Range Picker",
          "日期区间",
          "用户选择起始和结束日期，并高亮中间范围。",
          "Dashboard"
        ],
        [
          "Time Picker",
          "时间选择",
          "支持小时和分钟选择。",
          "预约"
        ],
        [
          "Date Preset",
          "快捷日期",
          "提供今天、昨天、近 7 天、近 30 天等快捷项。",
          "数据"
        ],
        [
          "Calendar View",
          "日历视图",
          "按月、周、日展示事件。",
          "排期"
        ],
        [
          "Timeline",
          "时间轴",
          "将事件按照时间顺序排列。",
          "项目"
        ],
        [
          "Event Drag",
          "拖动事件",
          "拖动 Calendar Event 改变日期或时间。",
          "日程"
        ],
        [
          "Event Resize",
          "调整时长",
          "拖动事件上下边缘修改开始或结束时间。",
          "Calendar"
        ],
        [
          "Current Time Indicator",
          "当前时间线",
          "日视图中显示实时当前位置线。",
          "日程"
        ],
        [
          "Relative Time",
          "相对时间",
          "近期内容显示“5分钟前”，较久内容显示完整日期。",
          "Feed"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__6ElQ96": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Inline Comment",
          "行内评论",
          "选中文字后添加评论。",
          "Docs"
        ],
        [
          "Anchored Comment",
          "锚点评论",
          "评论绑定到具体 UI 元素。",
          "Design"
        ],
        [
          "Comment Thread",
          "评论线程",
          "一条评论可继续回复形成讨论。",
          "协作"
        ],
        [
          "Resolve Comment",
          "解决评论",
          "问题处理后可标记 Resolve。",
          "Figma 类"
        ],
        [
          "Reopen Comment",
          "重新打开",
          "已解决讨论允许再次开启。",
          "Docs"
        ],
        [
          "Mention in Comment",
          "评论 @",
          "评论中支持 @成员。",
          "Workspace"
        ],
        [
          "Comment Count",
          "评论数",
          "对象旁显示未解决评论数量。",
          "Design"
        ],
        [
          "Comment Filter",
          "评论筛选",
          "支持查看全部、未解决、我的评论。",
          "协作"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__7LGA55": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Side-by-side Compare",
          "左右比较",
          "两个版本同时显示。",
          "AI Coding"
        ],
        [
          "Before / After",
          "前后对比",
          "使用拖动分割线查看修改前后。",
          "图片"
        ],
        [
          "Diff View",
          "差异视图",
          "新增、删除、修改分别标识。",
          "Code"
        ],
        [
          "Overlay Compare",
          "覆盖比较",
          "两个版本叠加，通过透明度切换比较。",
          "Design"
        ],
        [
          "Metric Comparison",
          "指标比较",
          "多组数据采用相同量纲展示。",
          "Dashboard"
        ],
        [
          "Version Compare",
          "版本比较",
          "用户选择任意两个版本查看差异。",
          "Docs"
        ],
        [
          "Compare Selection",
          "多对象比较",
          "用户选中 2～4 项进入比较模式。",
          "产品"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__9f7l9A": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Install PWA",
          "安装 Web App",
          "满足条件时提供安装为桌面应用的入口。",
          "Web App"
        ],
        [
          "Offline Cache",
          "离线缓存",
          "已访问的核心页面在断网时仍可打开。",
          "PWA"
        ],
        [
          "Update Available",
          "新版本提示",
          "Service Worker 检测到新版后提示刷新更新。",
          "PWA"
        ],
        [
          "Fullscreen API",
          "浏览器全屏",
          "用户主动触发后进入浏览器全屏。",
          "Dashboard"
        ],
        [
          "Clipboard",
          "剪贴板",
          "点击后复制内容并给予成功反馈。",
          "Coding"
        ],
        [
          "Share API",
          "系统分享",
          "移动设备优先调用原生分享面板。",
          "内容产品"
        ],
        [
          "File System Access",
          "本地文件访问",
          "用户授权后读写本地指定文件。",
          "编辑器"
        ],
        [
          "Browser Back Guard",
          "返回保护",
          "有未保存内容时阻止误退出并提醒。",
          "编辑器"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__Gitx6v": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Bulk Select",
          "批量选择",
          "选择多个项目后进入批量操作状态。",
          "文件"
        ],
        [
          "Bulk Action Bar",
          "批量工具条",
          "有选中项时显示浮动操作栏。",
          "Table"
        ],
        [
          "Select Current Page",
          "当前页全选",
          "Checkbox 只选择当前页记录。",
          "后台"
        ],
        [
          "Select All Results",
          "全结果选择",
          "允许进一步选择所有搜索结果。",
          "Gmail 类"
        ],
        [
          "Batch Delete",
          "批量删除",
          "删除前显示影响数量。",
          "CRM"
        ],
        [
          "Batch Edit",
          "批量编辑",
          "多个记录可统一修改某字段。",
          "Admin"
        ],
        [
          "Batch Retry",
          "批量重试",
          "失败任务可一次重新执行。",
          "Agent"
        ],
        [
          "Partial Batch Failure",
          "部分批量失败",
          "单独反馈失败项，不回滚所有成功操作。",
          "企业工具"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__I4QKXR": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Notification Badge",
          "未读角标",
          "有未读消息时铃铛右上角显示数量。",
          "SaaS"
        ],
        [
          "Notification Center",
          "通知中心",
          "点击铃铛打开通知列表。",
          "Workspace"
        ],
        [
          "Unread State",
          "未读状态",
          "未读通知使用明显但克制的背景区分。",
          "企业产品"
        ],
        [
          "Mark as Read",
          "标记已读",
          "点击通知后自动切换已读状态。",
          "消息"
        ],
        [
          "Mark All Read",
          "全部已读",
          "提供一键清除所有未读状态。",
          "SaaS"
        ],
        [
          "Notification Group",
          "通知分组",
          "将同类型或同项目通知合并展示。",
          "协作工具"
        ],
        [
          "Notification Preference",
          "通知偏好",
          "用户可控制邮件、站内、Push 等通知方式。",
          "Settings"
        ],
        [
          "Desktop Notification",
          "桌面通知",
          "获得授权后通过浏览器系统通知提醒用户。",
          "实时协作"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__KaZBr8": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Collapsed Breadcrumb",
          "折叠路径",
          "层级过深时中间路径折叠为 …。",
          "文件系统"
        ],
        [
          "Editable Breadcrumb",
          "可编辑路径",
          "点击路径后允许直接输入地址。",
          "IDE"
        ],
        [
          "Breadcrumb Dropdown",
          "路径下拉",
          "点击层级箭头展示同级页面。",
          "文件"
        ],
        [
          "Dynamic Breadcrumb",
          "动态路径",
          "路由变化时自动更新层级。",
          "SaaS"
        ],
        [
          "Breadcrumb Menu",
          "路径菜单",
          "每个路径节点支持快速操作。",
          "文件管理"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__KgLd5M": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Drag Handle",
          "拖动把手",
          "仅通过指定 Handle 执行拖动。",
          "列表"
        ],
        [
          "Drag Preview",
          "拖动预览",
          "拖动时显示半透明浮起副本。",
          "Kanban"
        ],
        [
          "Drop Zone",
          "放置区域",
          "可放置区域在 Drag Over 时高亮。",
          "上传"
        ],
        [
          "Placeholder",
          "占位符",
          "被拖动项目原位置显示占位区域。",
          "Sortable"
        ],
        [
          "Sortable",
          "拖动排序",
          "松手后保存新的顺序。",
          "Todo"
        ],
        [
          "Drag Between Lists",
          "跨列表拖动",
          "支持将卡片拖到另一栏目。",
          "Kanban"
        ],
        [
          "Snap",
          "自动吸附",
          "元素接近参考线时自动吸附。",
          "Canvas"
        ],
        [
          "Invalid Drop",
          "禁止放置",
          "无效位置显示禁止样式并不执行操作。",
          "Builder"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__MlxOUW": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Single Select",
          "单选",
          "点击对象后取消之前选择，仅保留当前对象。",
          "文件"
        ],
        [
          "Multi Select",
          "多选",
          "Cmd/Ctrl 点击添加或取消单个选中项。",
          "文件"
        ],
        [
          "Range Select",
          "范围选择",
          "Shift 点击选中两个项目之间的连续范围。",
          "表格"
        ],
        [
          "Marquee Select",
          "框选",
          "在空白区域拖动创建 Selection Box，选中范围内对象。",
          "Canvas"
        ],
        [
          "Select All",
          "全选",
          "Cmd/Ctrl+A 选中当前上下文全部对象。",
          "编辑器"
        ],
        [
          "Clear Selection",
          "清除选择",
          "点击空白区域或按 Esc 取消当前选中状态。",
          "Canvas"
        ],
        [
          "Invert Selection",
          "反向选择",
          "将当前未选元素变成选中，已选元素取消。",
          "文件管理"
        ],
        [
          "Selection Count",
          "选中数量",
          "多选后显示“已选择 X 项”。",
          "后台"
        ],
        [
          "Contextual Toolbar",
          "上下文工具栏",
          "选中对象后显示与当前选择相关的操作栏。",
          "Figma 类"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__N2PDWE": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Settings Section",
          "设置分组",
          "将 Account、Appearance、Notification 等按类别分组。",
          "SaaS"
        ],
        [
          "Instant Setting",
          "即时设置",
          "Toggle 改变后立即保存，无需单独 Save。",
          "设置"
        ],
        [
          "Save Settings",
          "保存设置",
          "多字段修改后统一点击 Save 提交。",
          "企业后台"
        ],
        [
          "Unsaved Changes",
          "未保存提醒",
          "有修改未保存时显示状态，并在离开页面前提醒。",
          "Settings"
        ],
        [
          "Reset Default",
          "恢复默认",
          "提供恢复系统默认值，并要求确认。",
          "个性化"
        ],
        [
          "Setting Search",
          "设置搜索",
          "用户可搜索某项设置名称并直接定位。",
          "IDE"
        ],
        [
          "Preview Setting",
          "设置预览",
          "修改主题、字号等设置时实时显示效果。",
          "外观设置"
        ],
        [
          "Dependency Setting",
          "依赖设置",
          "上级开关关闭时相关子设置自动禁用。",
          "权限"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__R26Nx0": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Split View",
          "分屏",
          "页面分为两个可独立操作的区域。",
          "IDE"
        ],
        [
          "Resizable Panel",
          "可调面板",
          "拖动中间 Divider 修改左右面板宽度。",
          "Coding"
        ],
        [
          "Collapsible Panel",
          "可折叠面板",
          "面板支持完全收起并从边缘重新打开。",
          "Workspace"
        ],
        [
          "Panel Tabs",
          "面板标签",
          "单个 Panel 内支持多个 Tab 内容。",
          "IDE"
        ],
        [
          "Panel Swap",
          "面板互换",
          "支持交换两个工作区的位置。",
          "专业工具"
        ],
        [
          "Maximize Panel",
          "最大化面板",
          "双击标题或点击按钮让当前面板临时占满工作区。",
          "Preview"
        ],
        [
          "Restore Layout",
          "恢复布局",
          "最大化或调整尺寸后支持恢复默认 Workspace。",
          "IDE"
        ],
        [
          "Persistent Layout",
          "布局记忆",
          "用户重新打开页面时恢复上次 Panel 尺寸和状态。",
          "SaaS"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__TBkVqB": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Comfortable Density",
          "舒适模式",
          "增加行高和间距，提高可读性。",
          "后台"
        ],
        [
          "Compact Density",
          "紧凑模式",
          "缩小行距以展示更多数据。",
          "Data Grid"
        ],
        [
          "Custom Density",
          "自定义密度",
          "用户自主设置表格行高。",
          "专业软件"
        ],
        [
          "Dense Toolbar",
          "紧凑工具栏",
          "高频工具在桌面端使用紧凑布局。",
          "IDE"
        ],
        [
          "Responsive Density",
          "响应式密度",
          "根据设备尺寸自动调整信息密度。",
          "SaaS"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__TXtz5M": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Mouse Input",
          "鼠标输入",
          "桌面端支持 Click、Hover、Drag。",
          "PC"
        ],
        [
          "Touch Input",
          "触屏输入",
          "Touch 设备使用 Tap / Swipe，不依赖 Hover。",
          "Mobile"
        ],
        [
          "Keyboard Input",
          "键盘输入",
          "高频功能支持完整键盘导航。",
          "SaaS"
        ],
        [
          "Stylus Input",
          "手写笔",
          "绘图类产品支持 Pen 输入。",
          "Canvas"
        ],
        [
          "Voice Input",
          "语音输入",
          "用户点击麦克风开始语音转文字。",
          "AI"
        ],
        [
          "Paste Input",
          "粘贴输入",
          "输入区正确处理大段文本和图片粘贴。",
          "Editor"
        ],
        [
          "IME Composition",
          "输入法组合",
          "中文拼音输入过程中不要提前触发搜索或快捷键。",
          "Search"
        ],
        [
          "Hardware Keyboard",
          "外接键盘",
          "移动设备连接键盘时同样支持 Shortcut。",
          "Tablet"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__UPrRK3": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "典型场景"
      ],
      "rows": [
        [
          "Tree Expand",
          "节点展开",
          "点击箭头展开当前节点的子级，保留其他节点状态。",
          "文件树"
        ],
        [
          "Tree Collapse",
          "节点收起",
          "点击已展开节点时收起子级，不改变其他层级。",
          "IDE"
        ],
        [
          "Recursive Tree",
          "无限层级树",
          "Tree 支持任意层级嵌套，并通过缩进体现父子关系。",
          "文件系统"
        ],
        [
          "Lazy Tree",
          "延迟加载子节点",
          "首次展开节点时再请求子节点数据。",
          "企业后台"
        ],
        [
          "Tree Select",
          "节点选择",
          "点击节点时高亮当前节点，展开和选中操作分离。",
          "权限配置"
        ],
        [
          "Tree Checkbox",
          "树形多选",
          "父节点与子节点 Checkbox 支持全选、未选和半选状态。",
          "权限"
        ],
        [
          "Tree Drag",
          "树节点拖动",
          "节点支持拖动到其他父节点，并显示插入位置。",
          "文件管理"
        ],
        [
          "Expand All",
          "全部展开",
          "一键展开当前层级下全部可展开节点。",
          "数据结构"
        ],
        [
          "Collapse All",
          "全部收起",
          "一键收起所有节点。",
          "IDE"
        ],
        [
          "Tree Search",
          "树内搜索",
          "搜索节点后自动展开命中项的祖先节点并高亮关键词。",
          "文件、组织架构"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__Yid611": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Command Palette",
          "命令面板",
          "Cmd/Ctrl+K 打开可搜索的全局操作菜单。",
          "AI 工具"
        ],
        [
          "Fuzzy Search",
          "模糊匹配",
          "Command 输入部分字符即可匹配相关命令。",
          "IDE"
        ],
        [
          "Recent Commands",
          "最近命令",
          "打开面板时优先展示近期执行过的操作。",
          "工具产品"
        ],
        [
          "Command Group",
          "命令分组",
          "按 Navigation、File、Edit 等类别组织命令。",
          "IDE"
        ],
        [
          "Shortcut Hint",
          "快捷键提示",
          "命令右侧显示对应快捷键。",
          "SaaS"
        ],
        [
          "Nested Command",
          "二级命令",
          "选择一级命令后进入下一层操作。",
          "Builder"
        ],
        [
          "Action Search",
          "搜索操作",
          "除搜索内容外，也允许直接搜索“创建项目”等操作。",
          "Workspace"
        ],
        [
          "Quick Actions",
          "快捷操作",
          "常用操作固定展示，无需进入完整菜单。",
          "Dashboard"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__asn2Vt": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Click Upload",
          "点击上传",
          "点击 Drop Zone 后打开系统文件选择器。",
          "AI 工具"
        ],
        [
          "Drag Upload",
          "拖拽上传",
          "文件拖入区域时高亮 Drop Zone。",
          "云盘"
        ],
        [
          "Upload Queue",
          "上传队列",
          "多文件按列表显示上传状态。",
          "文件系统"
        ],
        [
          "Upload Progress",
          "上传进度",
          "每个文件显示真实进度。",
          "云盘"
        ],
        [
          "Pause Upload",
          "暂停上传",
          "大文件支持暂停和继续。",
          "云盘"
        ],
        [
          "Cancel Upload",
          "取消上传",
          "用户可中断正在上传的文件。",
          "AI"
        ],
        [
          "Retry Upload",
          "上传重试",
          "单个失败文件可重新上传。",
          "文件"
        ],
        [
          "File Validation",
          "文件校验",
          "上传前验证类型、大小和数量。",
          "AI"
        ],
        [
          "Processing State",
          "文件处理中",
          "上传成功后单独展示解析、索引等状态。",
          "RAG"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__ciLigi": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Resize Handle",
          "调整把手",
          "元素边缘提供可拖动 Handle。",
          "编辑器"
        ],
        [
          "Horizontal Resize",
          "横向缩放",
          "拖动分隔线调整左右区域宽度。",
          "IDE"
        ],
        [
          "Vertical Resize",
          "纵向缩放",
          "拖动分隔线调整上下区域高度。",
          "Terminal"
        ],
        [
          "Min Size",
          "最小尺寸",
          "设置面板允许缩小的最小尺寸。",
          "Workspace"
        ],
        [
          "Max Size",
          "最大尺寸",
          "防止面板无限放大。",
          "Dashboard"
        ],
        [
          "Collapse Threshold",
          "收起阈值",
          "面板缩小至一定宽度后自动收起。",
          "Sidebar"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__jmui8K": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Filter Chip",
          "筛选标签",
          "已启用条件显示为 Chip，可直接点击 × 删除。",
          "商品"
        ],
        [
          "Multi Filter",
          "多条件筛选",
          "支持同时应用多个筛选条件。",
          "后台"
        ],
        [
          "Filter Drawer",
          "筛选抽屉",
          "移动端点击筛选后从底部或右侧打开面板。",
          "移动端"
        ],
        [
          "Clear Filters",
          "清空筛选",
          "存在筛选条件时提供一键清空。",
          "列表"
        ],
        [
          "Filter Count",
          "筛选数量",
          "筛选按钮旁显示当前启用条件数量。",
          "搜索"
        ],
        [
          "Live Filter",
          "即时筛选",
          "用户调整筛选项后结果立即刷新。",
          "Dashboard"
        ],
        [
          "Apply Filter",
          "确认筛选",
          "多个条件修改完成后点击 Apply 统一提交。",
          "电商"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__mNFRdq": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Approve",
          "批准",
          "明确显示批准操作及结果。",
          "企业 SaaS"
        ],
        [
          "Reject",
          "驳回",
          "驳回时要求填写原因。",
          "审批"
        ],
        [
          "Request Changes",
          "要求修改",
          "将流程返回指定成员修改。",
          "协作"
        ],
        [
          "Approval Pending",
          "待审批",
          "展示当前等待谁审批。",
          "工作流"
        ],
        [
          "Approval Timeline",
          "审批记录",
          "展示每一步处理人、时间和意见。",
          "企业软件"
        ],
        [
          "Multi-level Approval",
          "多级审批",
          "上一层批准后才能进入下一层。",
          "财务"
        ],
        [
          "Parallel Approval",
          "并行审批",
          "多名审批人可同时处理。",
          "企业"
        ],
        [
          "Human in the Loop",
          "人工确认",
          "Agent 高风险动作执行前暂停，等待人工授权。",
          "Agent"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__oqN7lX": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Copy",
          "复制",
          "点击复制后显示明确成功反馈。",
          "Code"
        ],
        [
          "Cut",
          "剪切",
          "从当前位置移除并写入 Clipboard。",
          "Editor"
        ],
        [
          "Paste",
          "粘贴",
          "正确处理文本、图片和结构化内容。",
          "Workspace"
        ],
        [
          "Paste as Plain Text",
          "纯文本粘贴",
          "提供去除原样式的粘贴方式。",
          "Docs"
        ],
        [
          "Copy Link",
          "复制链接",
          "一键复制当前对象 Deep Link。",
          "SaaS"
        ],
        [
          "Copy Code",
          "复制代码",
          "Code Block 右上角提供 Copy。",
          "AI"
        ],
        [
          "Multi-item Clipboard",
          "多项复制",
          "多选对象复制后保留整体结构。",
          "Canvas"
        ],
        [
          "Paste Position",
          "粘贴位置",
          "Canvas 粘贴对象出现在当前视口中心附近。",
          "Design"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__uGFiGp": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Back State Restore",
          "返回状态恢复",
          "浏览器返回时恢复筛选、分页和滚动位置。",
          "搜索"
        ],
        [
          "Scroll Restoration",
          "滚动恢复",
          "回到列表页时恢复离开前的阅读位置。",
          "Feed"
        ],
        [
          "Query State",
          "URL 状态",
          "搜索和筛选条件同步保存到 URL Query。",
          "Dashboard"
        ],
        [
          "Deep Link",
          "深链接",
          "指定页面状态可以通过 URL 直接访问。",
          "SaaS"
        ],
        [
          "Route Guard",
          "路由保护",
          "未满足条件时阻止页面跳转。",
          "编辑器"
        ],
        [
          "Unsaved Navigation Guard",
          "未保存拦截",
          "有未保存内容时离开页面需要确认。",
          "Form"
        ],
        [
          "Persistent View State",
          "视图记忆",
          "用户重新进入时恢复上次选择的 Tab/模式。",
          "Web App"
        ]
      ]
    },
    "TGWcsZ42AhguMvtChE6cisEunQg__y4gBkp": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Tree View",
          "树形结构",
          "文件夹通过树结构展开和收起。",
          "IDE"
        ],
        [
          "File Selection",
          "文件选中",
          "单击文件进入选中状态。",
          "云盘"
        ],
        [
          "Multi Select",
          "多选",
          "Cmd/Ctrl 和 Shift 支持多文件选择。",
          "文件"
        ],
        [
          "Rename",
          "重命名",
          "F2 或菜单进入 Inline Rename。",
          "IDE"
        ],
        [
          "Move",
          "移动",
          "拖拽文件到文件夹完成移动。",
          "云盘"
        ],
        [
          "File Preview",
          "文件预览",
          "点击文件后右侧显示预览。",
          "Workspace"
        ],
        [
          "Context Menu",
          "文件菜单",
          "右键文件打开复制、移动、删除等操作。",
          "IDE"
        ],
        [
          "Breadcrumb Path",
          "路径导航",
          "顶部显示当前文件夹路径。",
          "文件系统"
        ]
      ]
    },
    "UFpRsIJIehmeMWtxU9zcXGmSnog__WWJxcL": {
      "headers": [
        "阶段",
        "AI 工作时间",
        "我的投入"
      ],
      "rows": [
        [
          "需求分析 + CLAUDE.md",
          "-",
          "20分钟（回答问题、确认需求）"
        ],
        [
          "搭服务器",
          "1小时",
          "10分钟（粘贴命令、看输出）"
        ],
        [
          "开发10个阶段",
          "5小时",
          "15分钟（每阶段看效果、提修改意见，哦还有选yes or always yes，😄"
        ],
        [
          "部署上线",
          "1.5小时",
          "10分钟（打包上传、执行部署命令）"
        ],
        [
          "安全加固 + GitHub",
          "0.5小时",
          "5分钟"
        ],
        [
          "总计",
          "约9小时",
          "约1小时"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__1RpS5q": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "典型场景"
      ],
      "rows": [
        [
          "Horizontal Stepper",
          "横向步骤条",
          "顶部展示多个流程节点，当前步骤高亮，已完成步骤显示 Check。",
          "注册、创建流程"
        ],
        [
          "Vertical Stepper",
          "纵向步骤条",
          "使用纵向步骤结构展示复杂流程，每步支持展开详情。",
          "审批、Agent"
        ],
        [
          "Completed Step",
          "已完成",
          "已完成步骤使用完成状态，不允许与当前状态混淆。",
          "流程"
        ],
        [
          "Current Step",
          "当前步骤",
          "当前节点突出显示并展示对应内容。",
          "Wizard"
        ],
        [
          "Disabled Step",
          "不可进入",
          "未满足前置条件的步骤不可点击。",
          "表单"
        ],
        [
          "Optional Step",
          "可选步骤",
          "明确标识 Optional，用户允许跳过。",
          "设置"
        ],
        [
          "Step Validation",
          "步骤校验",
          "用户点击下一步时只校验当前 Step。",
          "多步骤表单"
        ],
        [
          "Step Back",
          "返回上一步",
          "返回后保留之前填写内容。",
          "注册"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__1qWOmp": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Segmented Control",
          "分段控件",
          "选中项背景滑块平滑移动。",
          "视图切换"
        ],
        [
          "Grid / List Switch",
          "网格列表切换",
          "在 Grid 和 List 两种展示模式间切换。",
          "文件"
        ],
        [
          "Preview / Code",
          "预览代码切换",
          "支持 Preview 与 Code 视图切换。",
          "Vibe Coding"
        ],
        [
          "Day / Week / Month",
          "时间视图",
          "日历不同粒度视图切换。",
          "Calendar"
        ],
        [
          "Metric Switch",
          "指标切换",
          "图表允许快速切换数据指标。",
          "Dashboard"
        ],
        [
          "Compact / Comfortable",
          "密度模式",
          "控制内容区域信息密度。",
          "SaaS"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__3yjr19": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Base Layer",
          "基础层",
          "页面正常内容。",
          "全站"
        ],
        [
          "Sticky Layer",
          "Sticky 层",
          "Header 等高于普通内容。",
          "Navigation"
        ],
        [
          "Dropdown Layer",
          "下拉层",
          "Dropdown 高于 Sticky 内容。",
          "Menu"
        ],
        [
          "Overlay Layer",
          "遮罩层",
          "Modal Backdrop 覆盖页面内容。",
          "Modal"
        ],
        [
          "Modal Layer",
          "弹窗层",
          "Modal 高于 Backdrop。",
          "Dialog"
        ],
        [
          "Toast Layer",
          "Toast 层",
          "Toast 保持在普通 Modal 上方或按系统规范统一管理。",
          "全站"
        ],
        [
          "Tooltip Layer",
          "Tooltip 层",
          "Tooltip 不应被普通卡片遮挡。",
          "UI"
        ],
        [
          "Layer Token",
          "层级 Token",
          "使用统一 z-index token，不随意写 99999。",
          "Design System"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__4YoQ8z": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Auto Placement",
          "自动方向",
          "优先向下显示，空间不足自动翻转。",
          "Popover"
        ],
        [
          "Collision Detection",
          "碰撞检测",
          "浮层不可超出 viewport。",
          "Menu"
        ],
        [
          "Flip",
          "自动翻转",
          "Bottom 空间不足切换 Top。",
          "Tooltip"
        ],
        [
          "Shift",
          "自动偏移",
          "靠近页面边缘时水平移动保持可见。",
          "Menu"
        ],
        [
          "Offset",
          "间距",
          "Trigger 与浮层保持固定 6～8px 距离。",
          "Popover"
        ],
        [
          "Portal",
          "Portal 渲染",
          "浮层渲染到顶层容器，避免 overflow 裁剪。",
          "UI System"
        ],
        [
          "Arrow Position",
          "箭头定位",
          "Tooltip Arrow 始终指向 Trigger。",
          "Tooltip"
        ],
        [
          "Nested Overlay",
          "嵌套浮层",
          "子 Popover 打开时不误关闭父级菜单。",
          "Complex Menu"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__8X4jQT": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Default",
          "默认态",
          "组件未发生任何操作时保持默认视觉状态。",
          "全部"
        ],
        [
          "Hover",
          "悬停态",
          "鼠标经过时提供轻微视觉反馈。",
          "PC"
        ],
        [
          "Active",
          "激活态",
          "当前正在使用或打开的项目使用强调样式。",
          "导航"
        ],
        [
          "Pressed",
          "按压态",
          "鼠标按下阶段表现为轻微下压。",
          "Button"
        ],
        [
          "Focus",
          "聚焦态",
          "键盘 Focus 时显示可见 focus ring。",
          "表单"
        ],
        [
          "Selected",
          "选中态",
          "被选择项使用主题色边框和勾选标识。",
          "卡片"
        ],
        [
          "Disabled",
          "禁用态",
          "降低透明度并禁止所有交互。",
          "表单"
        ],
        [
          "Read Only",
          "只读态",
          "内容允许复制但不可编辑。",
          "后台"
        ],
        [
          "Loading",
          "加载态",
          "数据尚未完成时进入 loading 状态。",
          "所有异步组件"
        ],
        [
          "Success",
          "成功态",
          "操作成功后展示明确完成反馈。",
          "提交"
        ],
        [
          "Error",
          "错误态",
          "操作失败时使用错误视觉并说明原因。",
          "表单"
        ],
        [
          "Warning",
          "警告态",
          "提醒风险但不阻止用户继续操作。",
          "设置"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__8yLArn": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Show More",
          "展开更多",
          "默认展示主要信息，点击后展开次要信息。",
          "设置"
        ],
        [
          "Advanced Settings",
          "高级设置",
          "默认隐藏低频高级配置。",
          "AI 工具"
        ],
        [
          "Disclosure",
          "披露控件",
          "点击标题后展开详细内容。",
          "Docs"
        ],
        [
          "Contextual Options",
          "上下文选项",
          "只有满足某个条件后才显示相关设置。",
          "表单"
        ],
        [
          "Inline Expand",
          "行内展开",
          "不跳页，在当前位置展开细节。",
          "后台"
        ],
        [
          "Details Panel",
          "详情面板",
          "点击对象后打开侧边详情面板。",
          "Dashboard"
        ],
        [
          "Learn More",
          "延伸说明",
          "核心页面只展示概要，详细解释放在辅助区域。",
          "产品"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__9viQ6D": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Toast",
          "短提示",
          "右上角展示 3 秒后自动关闭。",
          "保存"
        ],
        [
          "Snackbar",
          "带操作提示",
          "底部显示消息并支持“撤销”。",
          "删除"
        ],
        [
          "Alert",
          "警告提示",
          "页面中显示持续存在的状态信息。",
          "系统"
        ],
        [
          "Banner",
          "顶部通知",
          "页面顶部显示全局重要消息。",
          "SaaS"
        ],
        [
          "Inline Message",
          "局部提示",
          "直接在相关组件附近展示说明。",
          "Form"
        ],
        [
          "Success Message",
          "成功信息",
          "明确告诉用户操作已完成。",
          "提交"
        ],
        [
          "Error Message",
          "错误提示",
          "明确说明失败原因和下一步操作。",
          "请求"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__LRNout": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Toggle Switch",
          "开关",
          "用于立即改变开启/关闭状态。",
          "Settings"
        ],
        [
          "Checkbox",
          "多选框",
          "允许用户同时选择多个独立选项。",
          "表单"
        ],
        [
          "Radio Group",
          "单选组",
          "同组选项只能选择一个。",
          "设置"
        ],
        [
          "Indeterminate Checkbox",
          "半选",
          "父级部分子项选中时显示半选状态。",
          "Tree"
        ],
        [
          "Checkbox Card",
          "卡片式多选",
          "整张卡片可点击选择，并同步 Checkbox。",
          "套餐"
        ],
        [
          "Radio Card",
          "卡片式单选",
          "通过卡片表达互斥方案选择。",
          "定价"
        ],
        [
          "Toggle Group",
          "切换组",
          "多个紧密相关状态以按钮组形式切换。",
          "工具栏"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__OdgskQ": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Closable Tab",
          "可关闭标签",
          "每个 Tab 支持独立关闭。",
          "IDE"
        ],
        [
          "Dirty Tab",
          "未保存标记",
          "文件有未保存更改时 Tab 显示状态点。",
          "Editor"
        ],
        [
          "Pinned Tab",
          "固定标签",
          "高频页面可以 Pin，避免误关闭。",
          "Workspace"
        ],
        [
          "Tab Overflow",
          "Tab 溢出",
          "Tab 数量过多后出现滚动或 More Menu。",
          "IDE"
        ],
        [
          "Reorder Tabs",
          "标签拖动排序",
          "支持拖动调整 Tab 顺序。",
          "Browser 类"
        ],
        [
          "Reopen Closed Tab",
          "恢复关闭标签",
          "支持恢复最近关闭的工作区。",
          "IDE"
        ],
        [
          "Tab Preview",
          "临时标签",
          "单击文件临时打开，开始编辑后转为永久 Tab。",
          "VS Code 类"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__fRTIH6": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Focus Ring",
          "聚焦环",
          "输入框 Focus 时使用主题色边框和 focus ring。",
          "表单"
        ],
        [
          "Floating Label",
          "浮动标签",
          "Focus 或有值时 Label 缩小移动到顶部。",
          "登录"
        ],
        [
          "Inline Validation",
          "实时校验",
          "输入完成或 blur 后直接在输入框下显示错误。",
          "注册"
        ],
        [
          "Success Validation",
          "成功校验",
          "合法内容右侧显示绿色勾选。",
          "表单"
        ],
        [
          "Character Counter",
          "字数统计",
          "文本框右下角显示当前字符数/最大字符数。",
          "Prompt"
        ],
        [
          "Password Strength",
          "密码强度",
          "实时显示弱、中、强。",
          "注册"
        ],
        [
          "Autocomplete",
          "自动补全",
          "输入 2 个字符后展示匹配结果。",
          "搜索"
        ],
        [
          "Tag Input",
          "标签输入",
          "Enter 后输入内容转换为 Tag。",
          "分类"
        ],
        [
          "Inline Edit",
          "原地编辑",
          "点击文字切换 Input，Enter 保存，Esc 取消。",
          "表格"
        ],
        [
          "OTP Input",
          "验证码输入",
          "6 位验证码自动跳格，并支持完整粘贴。",
          "登录"
        ],
        [
          "Auto Save",
          "自动保存",
          "停止输入 800ms 后自动保存。",
          "编辑器"
        ],
        [
          "Multi-step Form",
          "分步表单",
          "长表单拆成多个步骤并显示完成进度。",
          "注册"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__hG78Dl": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Guided Wizard",
          "引导向导",
          "将复杂任务拆成连续步骤，每一步只展示当前所需信息。",
          "创建项目"
        ],
        [
          "Conditional Step",
          "条件步骤",
          "根据前一步选择动态决定后续步骤是否出现。",
          "配置"
        ],
        [
          "Skip Step",
          "跳过步骤",
          "非必要步骤允许 Skip。",
          "Onboarding"
        ],
        [
          "Resume Wizard",
          "恢复流程",
          "用户中途退出后再次进入恢复到最近步骤。",
          "企业软件"
        ],
        [
          "Summary Step",
          "最终确认",
          "提交前展示所有配置内容的摘要。",
          "发布"
        ],
        [
          "Edit Previous",
          "返回修改",
          "Summary 页面可直接跳回指定步骤编辑。",
          "表单"
        ],
        [
          "Completion State",
          "完成页面",
          "流程完成后明确展示结果和下一步行动。",
          "SaaS"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__k4uqj2": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Modal",
          "居中弹窗",
          "打开时增加背景遮罩，Modal scale 0.96 → 1。",
          "确认"
        ],
        [
          "Drawer",
          "侧边抽屉",
          "从右侧滑入并锁定背景滚动。",
          "编辑详情"
        ],
        [
          "Bottom Sheet",
          "底部弹层",
          "移动端面板从底部滑入。",
          "手机"
        ],
        [
          "Popover",
          "锚点浮层",
          "浮层定位到触发按钮附近并自动防止越界。",
          "菜单"
        ],
        [
          "Tooltip",
          "提示气泡",
          "Hover 300ms 后显示辅助说明。",
          "图标"
        ],
        [
          "Context Menu",
          "右键菜单",
          "右键后在光标位置打开操作菜单。",
          "文件"
        ],
        [
          "Confirm Dialog",
          "确认弹窗",
          "高风险操作必须二次确认。",
          "删除"
        ],
        [
          "Nested Dialog",
          "多级弹窗",
          "尽量避免多层 Modal，必须使用时正确处理 z-index 与 Focus。",
          "后台"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__lDiBOP": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Sticky Header",
          "固定表头",
          "表格滚动时 Header 保持顶部可见。",
          "后台"
        ],
        [
          "Sticky Column",
          "固定列",
          "横向滚动时第一列保持固定。",
          "数据表"
        ],
        [
          "Column Resize",
          "调整列宽",
          "用户拖动表头边界调整列宽。",
          "Excel 类"
        ],
        [
          "Column Reorder",
          "列排序",
          "拖动表头修改列顺序。",
          "Dashboard"
        ],
        [
          "Sort",
          "排序",
          "点击表头在升序、降序、默认间切换。",
          "数据"
        ],
        [
          "Multi Sort",
          "多列排序",
          "支持按多个字段组合排序。",
          "数据"
        ],
        [
          "Inline Cell Edit",
          "单元格编辑",
          "双击 Cell 后直接编辑内容。",
          "CRM"
        ],
        [
          "Row Selection",
          "行选择",
          "Checkbox 支持单选和批量选择。",
          "后台"
        ],
        [
          "Bulk Action Bar",
          "批量操作条",
          "选择数据后顶部显示批量操作区域。",
          "文件"
        ],
        [
          "Expandable Row",
          "行展开",
          "展开当前数据的详细信息。",
          "订单"
        ],
        [
          "Column Visibility",
          "列显隐",
          "用户可以选择隐藏或显示字段。",
          "SaaS"
        ],
        [
          "Density Switch",
          "密度调整",
          "支持舒适、标准、紧凑三种表格密度。",
          "后台"
        ],
        [
          "Virtual Table",
          "表格虚拟化",
          "大数据情况下使用虚拟滚动。",
          "数据系统"
        ],
        [
          "Frozen Columns",
          "冻结列",
          "指定列滚动时保持固定。",
          "BI"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__nkz6gc": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Number Pagination",
          "数字分页",
          "提供页码、上一页、下一页。",
          "后台"
        ],
        [
          "Simple Pagination",
          "简单分页",
          "只显示 Previous / Next。",
          "内容"
        ],
        [
          "Page Size",
          "每页数量",
          "用户可选择 10 / 20 / 50 条。",
          "表格"
        ],
        [
          "Jump to Page",
          "跳页",
          "支持输入页码直接跳转。",
          "大数据"
        ],
        [
          "Infinite Pagination",
          "无限分页",
          "滚到底部自动加载下一页。",
          "Feed"
        ],
        [
          "Cursor Pagination",
          "游标分页",
          "前端使用 cursor 加载下一批数据。",
          "API"
        ]
      ]
    },
    "XFdqsvg10h8JRGtPjxVca5XknGe__oa5Mj8": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Sticky Header",
          "固定导航",
          "Header 使用 sticky top 0，并在滚动后增加 blur。",
          "官网"
        ],
        [
          "Mega Menu",
          "大型菜单",
          "Hover 一级导航展开多列 Mega Menu。",
          "企业官网"
        ],
        [
          "Dropdown",
          "下拉菜单",
          "点击菜单后向下 6px 淡入 Dropdown。",
          "导航"
        ],
        [
          "Tabs",
          "标签页",
          "点击 Tab 后 Indicator 平滑移动到当前位置。",
          "产品页"
        ],
        [
          "Accordion",
          "折叠面板",
          "点击标题平滑展开内容并旋转箭头。",
          "FAQ"
        ],
        [
          "Breadcrumb",
          "面包屑",
          "显示页面层级并支持快速返回上级。",
          "后台"
        ],
        [
          "Sidebar",
          "侧栏",
          "使用固定侧边导航显示主要模块。",
          "SaaS"
        ],
        [
          "Sidebar Collapse",
          "侧栏折叠",
          "Sidebar 从 240px 缩小到 64px。",
          "后台"
        ],
        [
          "Drawer Navigation",
          "抽屉导航",
          "移动端菜单从左侧滑出并添加遮罩。",
          "手机"
        ],
        [
          "Bottom Navigation",
          "底部导航",
          "移动端固定 4～5 个一级入口。",
          "Web App"
        ],
        [
          "Active Indicator",
          "活动指示器",
          "当前菜单高亮背景平滑跟随切换。",
          "导航"
        ],
        [
          "Command Palette",
          "命令面板",
          "Cmd/Ctrl+K 打开全局命令搜索。",
          "工具软件"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__1VlP4Y": {
      "headers": [
        "Token",
        "作用",
        "推荐用途"
      ],
      "rows": [
        [
          "duration-fast",
          "100～150ms",
          "Press"
        ],
        [
          "duration-normal",
          "180～250ms",
          "Hover、Tabs"
        ],
        [
          "duration-medium",
          "280～400ms",
          "Drawer、Modal"
        ],
        [
          "duration-slow",
          "450～700ms",
          "页面 Reveal"
        ],
        [
          "easing-enter",
          "ease-out",
          "元素出现"
        ],
        [
          "easing-exit",
          "ease-in",
          "元素退出"
        ],
        [
          "easing-move",
          "ease-in-out",
          "位置移动"
        ],
        [
          "distance-xs",
          "2～4px",
          "Hover"
        ],
        [
          "distance-sm",
          "8px",
          "Dropdown"
        ],
        [
          "distance-md",
          "16～24px",
          "Reveal"
        ],
        [
          "scale-press",
          "0.97～0.99",
          "Button"
        ],
        [
          "scale-hover",
          "1.02～1.05",
          "图片、卡片"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__HKfYPZ": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Hover Lift",
          "悬停上浮",
          "Hover 时卡片 translateY(-4px)，阴影轻微增强。",
          "卡片"
        ],
        [
          "Image Zoom",
          "图片放大",
          "Hover 时图片在容器内放大至 1.05 倍，超出部分裁剪。",
          "图集"
        ],
        [
          "Underline Slide",
          "下划线展开",
          "Hover 链接时下划线从左向右展开。",
          "导航"
        ],
        [
          "Magnetic Button",
          "磁铁按钮",
          "鼠标靠近按钮后按钮最多向光标方向移动 8px。",
          "CTA"
        ],
        [
          "Tilt",
          "3D 倾斜",
          "根据鼠标位置控制 rotateX / rotateY，最大 6°。",
          "产品卡"
        ],
        [
          "Spotlight",
          "聚光灯",
          "Hover 时以鼠标坐标为中心显示 radial-gradient 光晕。",
          "AI 官网"
        ],
        [
          "Border Glow",
          "边框发光",
          "Hover 后增加主题色柔光边框。",
          "科技卡片"
        ],
        [
          "Icon Shift",
          "图标位移",
          "Hover 按钮时箭头向右移动 4px。",
          "CTA"
        ],
        [
          "Icon Rotate",
          "图标旋转",
          "Hover 时图标轻微旋转 10～15°。",
          "工具栏"
        ],
        [
          "Hover Preview",
          "悬停预览",
          "Hover 超过 300ms 后展示简要内容预览。",
          "文件、视频"
        ],
        [
          "Hover Action",
          "悬停操作栏",
          "卡片 Hover 后显示编辑、复制、删除按钮。",
          "后台"
        ],
        [
          "Cursor Follow",
          "光标跟随",
          "装饰元素缓动跟随鼠标，但不影响点击。",
          "创意网站"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__KTlCgh": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Row Hover",
          "行 Hover",
          "Hover 当前行时使用轻微背景色。",
          "表格"
        ],
        [
          "Expand Row",
          "展开行",
          "点击后在当前行下面展开详情。",
          "后台"
        ],
        [
          "Swipe Action",
          "左滑操作",
          "移动端左滑显示删除和归档。",
          "消息"
        ],
        [
          "Reorder",
          "重新排序",
          "拖动条目调整列表顺序。",
          "Todo"
        ],
        [
          "Bulk Select",
          "批量选择",
          "Checkbox 支持多项选择。",
          "文件"
        ],
        [
          "Load More",
          "加载更多",
          "列表尾部加载下一批数据。",
          "内容"
        ],
        [
          "Virtual List",
          "虚拟列表",
          "大数据列表只渲染 viewport 附近项目。",
          "日志"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__LDO5xZ": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "典型场景"
      ],
      "rows": [
        [
          "Smooth Scroll",
          "平滑滚动",
          "点击锚点导航时平滑滚动至目标区域，并考虑固定导航高度。",
          "官网"
        ],
        [
          "Anchor Scroll",
          "锚点定位",
          "点击目录项后滚动至对应标题，而不是瞬间跳转。",
          "文档"
        ],
        [
          "Scroll Progress",
          "阅读进度",
          "页面顶部显示 3px 阅读进度条，随滚动从左向右增长。",
          "长文"
        ],
        [
          "Scroll Reveal",
          "滚动显现",
          "元素进入 viewport 20% 后触发淡入上移动画。",
          "Landing Page"
        ],
        [
          "Scroll Snap",
          "滚动吸附",
          "每个 section 使用 scroll snap，松手后自动吸附最近页面。",
          "整屏官网"
        ],
        [
          "Horizontal Scroll",
          "横向滚动",
          "指定区域将纵向滚动转换为横向卡片移动。",
          "案例墙"
        ],
        [
          "Parallax",
          "视差",
          "背景滚动速度约为前景的 60%，形成轻微空间感。",
          "Hero"
        ],
        [
          "Sticky",
          "吸顶",
          "元素滚动至顶部后保持固定。",
          "导航"
        ],
        [
          "Sticky Section",
          "局部固定",
          "左侧介绍 sticky，右侧内容继续正常滚动。",
          "产品介绍"
        ],
        [
          "Hide on Scroll",
          "向下隐藏导航",
          "向下滚动时收起 Header，向上滚动立即恢复。",
          "手机网站"
        ],
        [
          "Shrink Header",
          "滚动缩小导航",
          "滚动超过 60px 后导航高度从 80px 缩小至 56px。",
          "官网"
        ],
        [
          "Infinite Scroll",
          "无限滚动",
          "距底部 300px 时自动加载下一页。",
          "Feed"
        ],
        [
          "Load More",
          "加载更多",
          "点击按钮追加下一批内容，不刷新已有数据。",
          "列表"
        ],
        [
          "Back to Top",
          "返回顶部",
          "滚动超过一屏后显示返回顶部按钮。",
          "文档"
        ],
        [
          "Scroll Spy",
          "滚动目录高亮",
          "根据当前阅读 section 自动高亮对应目录。",
          "Docs"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__OAu8kD": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Card Hover",
          "卡片悬停",
          "Hover 上浮 4px 并增强阴影。",
          "产品卡"
        ],
        [
          "Card Expand",
          "卡片展开",
          "点击卡片后在原位置扩展详情。",
          "Dashboard"
        ],
        [
          "Selectable Card",
          "可选卡片",
          "点击后展示 Selected 边框和勾选。",
          "套餐选择"
        ],
        [
          "Flip Card",
          "卡片翻转",
          "点击后以 Y 轴翻转显示背面。",
          "展示"
        ],
        [
          "Image Reveal",
          "图片揭示",
          "Hover 时图片遮罩逐渐打开。",
          "Portfolio"
        ],
        [
          "Card Action",
          "卡片操作",
          "Hover 显示更多操作按钮。",
          "文件"
        ],
        [
          "Card Link",
          "整卡可点击",
          "整个卡片均可进入详情，但内部按钮保持独立操作。",
          "内容列表"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__PBoSdN": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Custom Cursor",
          "自定义鼠标",
          "使用圆形自定义 Cursor，进入可点击元素时改变大小。",
          "Portfolio"
        ],
        [
          "Cursor Label",
          "光标文字",
          "Hover 图片时 Cursor 内显示 View / Drag 等文字。",
          "案例页"
        ],
        [
          "Cursor Scale",
          "光标缩放",
          "Hover 可交互元素时 Cursor 放大至 1.5 倍。",
          "官网"
        ],
        [
          "Cursor Blend",
          "反色光标",
          "Cursor 使用 mix-blend-mode 保证复杂背景可见。",
          "创意网站"
        ],
        [
          "Drag Cursor",
          "拖拽光标",
          "可拖动区域显示 grab，拖动时显示 grabbing。",
          "Carousel"
        ],
        [
          "Disabled Cursor",
          "禁用指针",
          "Disabled 元素使用 not-allowed cursor。",
          "表单"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__hADY1O": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术（可直接复制）",
        "典型场景"
      ],
      "rows": [
        [
          "淡入 Fade In",
          "元素逐渐出现",
          "元素出现时 opacity 从 0 过渡到 1，持续 300ms，使用 ease-out。",
          "标题、正文"
        ],
        [
          "淡出 Fade Out",
          "元素逐渐消失",
          "元素退出时 opacity 从 1 降到 0，动画完成后再隐藏元素。",
          "弹窗、提示"
        ],
        [
          "上滑进入 Slide Up",
          "从下方滑入",
          "元素从下方 20px 滑入当前位置，同时 opacity 从 0 变为 1。",
          "卡片、内容块"
        ],
        [
          "下滑进入 Slide Down",
          "从上方进入",
          "元素从上方 16px 向下进入，同时完成淡入。",
          "Dropdown、通知"
        ],
        [
          "左侧滑入 Slide Left",
          "从左侧进入",
          "元素从左侧 24px 滑入，持续 350ms。",
          "Sidebar"
        ],
        [
          "右侧滑入 Slide Right",
          "从右侧进入",
          "元素从右侧 24px 滑入，并逐渐显示。",
          "Drawer"
        ],
        [
          "缩放进入 Scale In",
          "从小到正常尺寸",
          "元素从 scale 0.95 放大到 1，并同步淡入。",
          "Modal"
        ],
        [
          "缩放退出 Scale Out",
          "缩小后消失",
          "元素关闭时缩小到 0.96，并降低透明度。",
          "Popover"
        ],
        [
          "Spring In",
          "弹簧式出现",
          "元素出现时加入轻微 spring overshoot，然后稳定到最终位置。",
          "CTA"
        ],
        [
          "Stagger Reveal",
          "多元素错峰出现",
          "列表子元素依次出现，每项延迟 50ms。",
          "卡片列表"
        ],
        [
          "Mask Reveal",
          "遮罩揭示",
          "使用 overflow hidden 或 mask 从下向上逐渐揭示内容。",
          "大标题"
        ],
        [
          "Page Transition",
          "页面转场",
          "路由切换时旧页面淡出，新页面淡入并上移 10px。",
          "SPA"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__hchVzq": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "使用建议"
      ],
      "rows": [
        [
          "Duration",
          "动画时间",
          "将 Hover transition 控制在 180～250ms。",
          "微交互"
        ],
        [
          "Delay",
          "延迟",
          "元素动画延迟 100ms 后开始。",
          "入场"
        ],
        [
          "Easing",
          "速度曲线",
          "使用 ease-out，避免 linear。",
          "常规"
        ],
        [
          "Ease In",
          "加速结束",
          "元素退出时可使用 ease-in。",
          "Exit"
        ],
        [
          "Ease Out",
          "减速进入",
          "元素进入时使用 ease-out。",
          "Enter"
        ],
        [
          "Ease In Out",
          "两端缓动",
          "位移较长时使用 ease-in-out。",
          "页面"
        ],
        [
          "Spring",
          "弹簧",
          "使用适度 damping，避免明显反复跳动。",
          "Drawer"
        ],
        [
          "Stagger",
          "错峰",
          "列表每项延迟 40～80ms。",
          "卡片"
        ],
        [
          "Distance",
          "位移距离",
          "普通 Reveal 控制在 8～24px。",
          "入场"
        ],
        [
          "Scale",
          "缩放",
          "常规交互只在 0.96～1.05 范围变化。",
          "Hover"
        ],
        [
          "Opacity",
          "透明度",
          "Enter 使用 0→1。",
          "淡入"
        ],
        [
          "Blur",
          "模糊",
          "Reveal 可使用 blur 4px→0。",
          "Hero"
        ],
        [
          "Rotation",
          "旋转",
          "普通 UI Rotate 控制在 2～8°。",
          "Tilt"
        ],
        [
          "Transform Origin",
          "变换原点",
          "Dropdown 从 top center 展开。",
          "Popover"
        ],
        [
          "Threshold",
          "触发阈值",
          "Scroll Reveal 在进入视口约 20% 后执行。",
          "Scroll"
        ],
        [
          "Sequence",
          "动画顺序",
          "标题→正文→按钮依次出现。",
          "Hero"
        ],
        [
          "Overlap",
          "动画重叠",
          "上一个动画完成 70% 时启动下一个。",
          "高级动效"
        ],
        [
          "Enter / Exit",
          "入场出场",
          "进入、退出使用独立 Motion 参数。",
          "Modal"
        ]
      ]
    },
    "YQK6sS1kGhrUoHtDbN2cam0yn1b__xHYDQP": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Press Feedback",
          "按压反馈",
          "pointer down 时 scale 到 0.97，松开恢复。",
          "按钮"
        ],
        [
          "Ripple",
          "点击涟漪",
          "点击位置产生圆形波纹并扩散淡出。",
          "Material UI"
        ],
        [
          "Loading Button",
          "加载按钮",
          "请求中显示 Spinner + 处理中，并禁止重复提交。",
          "提交"
        ],
        [
          "Success Button",
          "成功状态",
          "成功后按钮切换为勾选 + 已完成。",
          "保存"
        ],
        [
          "Error Button",
          "错误状态",
          "请求失败后按钮显示失败状态并允许重试。",
          "API 请求"
        ],
        [
          "Icon Morph",
          "图标变形",
          "Menu 图标点击后平滑变为 X。",
          "Navigation"
        ],
        [
          "Split Button",
          "分裂按钮",
          "主区域执行默认操作，右侧箭头打开附加菜单。",
          "后台"
        ],
        [
          "Hold to Confirm",
          "长按确认",
          "持续按住 1 秒后执行危险操作，并显示进度。",
          "删除"
        ],
        [
          "Copy Feedback",
          "复制反馈",
          "点击复制后图标变为勾选并显示“已复制”。",
          "API Key"
        ],
        [
          "Floating Action Button",
          "悬浮按钮",
          "页面右下角固定主要操作按钮。",
          "移动端"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__61uVxZ": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Breakpoint Layout",
          "断点布局",
          "Desktop、Tablet、Mobile 使用不同布局。",
          "全站"
        ],
        [
          "Sidebar → Drawer",
          "侧栏转抽屉",
          "小屏时 Sidebar 转换为 Drawer。",
          "SaaS"
        ],
        [
          "Table → Card",
          "表格转卡片",
          "手机端复杂表格转换为卡片列表。",
          "后台"
        ],
        [
          "Hover → Tap",
          "Hover 转点击",
          "Touch 设备不依赖 Hover，改为 Tap。",
          "Mobile"
        ],
        [
          "Responsive Navigation",
          "响应式导航",
          "小屏将一级导航折叠为 Menu。",
          "官网"
        ],
        [
          "Responsive Grid",
          "栅格变化",
          "Desktop 4 列、Tablet 2 列、Mobile 1 列。",
          "卡片"
        ],
        [
          "Adaptive Modal",
          "弹窗适配",
          "Desktop 使用 Modal，Mobile 使用 Bottom Sheet。",
          "Web App"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__X9Vs0S": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "100dvh",
          "动态视口高度",
          "移动端优先使用动态视口单位避免浏览器工具栏导致高度错误。",
          "Mobile"
        ],
        [
          "Keyboard Avoidance",
          "键盘避让",
          "手机键盘出现时输入区始终可见。",
          "Chat"
        ],
        [
          "Visual Viewport",
          "可视区域",
          "软键盘出现后基于实际可视高度调整布局。",
          "Mobile"
        ],
        [
          "Safe Area",
          "安全区",
          "固定按钮避开刘海和 Home Indicator。",
          "PWA"
        ],
        [
          "Orientation Change",
          "屏幕旋转",
          "横竖屏变化后重新计算布局。",
          "Tablet"
        ],
        [
          "Viewport Resize",
          "窗口变化",
          "Desktop 调整窗口大小时组件实时重排。",
          "SaaS"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__bOO4vi": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Lightbox",
          "图片灯箱",
          "点击图片进入大图预览并压暗背景。",
          "图库"
        ],
        [
          "Gallery",
          "图集",
          "支持左右切换多张图片。",
          "商品"
        ],
        [
          "Zoom",
          "图片缩放",
          "支持滚轮和按钮缩放。",
          "设计"
        ],
        [
          "Video Controls",
          "视频控制",
          "显示播放、音量、进度和全屏。",
          "视频"
        ],
        [
          "Scrubber",
          "拖动进度",
          "用户拖动时间轴预览内容。",
          "视频"
        ],
        [
          "Playback Speed",
          "播放速度",
          "支持 0.5x～2x。",
          "教程"
        ],
        [
          "Picture in Picture",
          "画中画",
          "视频支持 PiP。",
          "视频"
        ],
        [
          "Fullscreen",
          "全屏",
          "媒体可以进入全屏模式。",
          "播放器"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__cEIW5C": {
      "headers": [
        "术语",
        "效果说明",
        "给 AI 的描述话术",
        "场景"
      ],
      "rows": [
        [
          "Container Query",
          "容器查询",
          "组件根据父容器宽度改变布局，而非只根据 viewport。",
          "Design System"
        ],
        [
          "Adaptive Card",
          "自适应卡片",
          "宽容器横向布局，小容器改为纵向。",
          "Dashboard"
        ],
        [
          "Responsive Toolbar",
          "工具栏折叠",
          "空间不足时低优先级操作收入 More Menu。",
          "SaaS"
        ],
        [
          "Adaptive Sidebar",
          "自适应侧栏",
          "根据容器宽度切换完整/图标/隐藏三种状态。",
          "Workspace"
        ],
        [
          "Fluid Typography",
          "流式字体",
          "标题字号在合理范围随 viewport 平滑变化。",
          "Website"
        ],
        [
          "Content Reflow",
          "内容重排",
          "空间变化后组件重新排列而非简单压缩。",
          "Web App"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__iAR9Gk": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Product Tour",
          "产品导览",
          "首次进入时按步骤介绍核心功能。",
          "SaaS"
        ],
        [
          "Coach Mark",
          "功能提示",
          "在新功能附近显示一次性提示。",
          "Web App"
        ],
        [
          "Spotlight Guide",
          "聚光引导",
          "将当前介绍元素突出，背景压暗。",
          "新手流程"
        ],
        [
          "Checklist",
          "新手任务",
          "首页显示待完成的新手任务清单。",
          "SaaS"
        ],
        [
          "Progress Onboarding",
          "引导进度",
          "显示“已完成 3/5”。",
          "B2B"
        ],
        [
          "Skip Tour",
          "跳过引导",
          "所有引导都必须允许 Skip。",
          "全站"
        ],
        [
          "Restart Tour",
          "重看引导",
          "Help 中允许重新启动 Tour。",
          "SaaS"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__t9pawy": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Swipe",
          "滑动",
          "支持横向手势切换内容。",
          "Carousel"
        ],
        [
          "Pull to Refresh",
          "下拉刷新",
          "下拉超过阈值后松手执行刷新。",
          "Feed"
        ],
        [
          "Long Press",
          "长按",
          "长按 500ms 打开辅助操作。",
          "文件"
        ],
        [
          "Pinch Zoom",
          "双指缩放",
          "双指缩放图片或 Canvas。",
          "图片"
        ],
        [
          "Swipe Back",
          "侧滑返回",
          "从左侧边缘右滑返回上一页。",
          "Mobile"
        ],
        [
          "Drag Sheet",
          "拖动 Sheet",
          "Bottom Sheet 支持拖动改变高度。",
          "地图"
        ],
        [
          "Touch Feedback",
          "触控反馈",
          "Touch Down 时显示 Pressed 状态。",
          "按钮"
        ],
        [
          "Safe Area",
          "安全区",
          "底部固定区域考虑 safe-area-inset-bottom。",
          "iPhone"
        ]
      ]
    },
    "YpV7sHctfhHL5htdjh9c0JWunAg__wEZbBe": {
      "headers": [
        "术语",
        "效果说明",
        "AI 描述话术",
        "场景"
      ],
      "rows": [
        [
          "Basic Carousel",
          "基础轮播",
          "左右按钮平滑切换下一张。",
          "Banner"
        ],
        [
          "Swipe Carousel",
          "手势轮播",
          "支持触控拖动。",
          "Mobile"
        ],
        [
          "Auto Play",
          "自动播放",
          "每 5 秒切换，用户交互后暂停。",
          "官网"
        ],
        [
          "Infinite Loop",
          "无限循环",
          "首尾无缝循环。",
          "Logo"
        ],
        [
          "Pagination Dots",
          "指示点",
          "底部显示当前页位置。",
          "Banner"
        ],
        [
          "Peek Carousel",
          "露出下一张",
          "显示下一卡片一部分提示可滑动。",
          "产品"
        ],
        [
          "Center Mode",
          "中央卡片",
          "当前卡片居中并突出。",
          "案例"
        ]
      ]
    }
  }
};