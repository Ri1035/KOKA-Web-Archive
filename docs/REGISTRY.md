# REGISTRY — 组件构建、校验与分发说明

本站把「收录的官方组件演示」视为一个可校验的内容注册表（registry），其事实来源是 `src/antd-source/manifest.json`。

## 1. 收录构建

- 入口：`scripts/sync-source.mjs`（可由 `npm run sync` / `sync:all` 触发）。
- 输入：`vendor/_antd-src/components/button/` 与上游 `LICENSE`。
- 处理：
  1. 重置并重建 `src/antd-source/`，拷贝中文文档、LICENSE 与全部 `demo/*.{tsx,md}`；
  2. 读取上游 commit 作为版本基准；
  3. 解析中文文档中的 `<code src="./demo/...">` 标签，得到顺序、标题、`version`、`debug`、`simplify`；
  4. 从各 demo 的 `.md` 提取中文说明；
  5. 对每个收录文件计算 sha256。
- 输出：`manifest.json` + 追加一行 `logs/sync.log`。

## 2. manifest 结构

```jsonc
{
  "source": { "repo", "docUrl", "path", "commit", "syncedAt", "license" },
  "stats":  { "demosTotal", "demosRendered", "demosDebug", "files" },
  "demos":  [ { "id", "file", "title", "version", "debug",
                "simplify", "rendered", "description" } ],
  "files":  { "<相对路径>": "<sha256>" }
}
```

v1.0 收录统计：演示 23（常规 16 / debug 6 / 语义示意 1），收录文件 47。以实际 manifest 为准。

## 3. 完整性校验

- `files` 中每个路径的 sha256 即该文件的指纹；同步重建后若内容变化，指纹随之改变。
- 来源 `commit` 标识所依据的上游版本，配合仓库地址与路径可复核原始内容。
- 规划中的 `npm run verify`：重新计算当前收录文件哈希并与 manifest 比对、检查演示数量自洽（见 TODO）。

## 4. 版本与来源策略

- 每次跟版在 CHANGELOG 记录「来源 commit 迁移：旧 → 新」与受影响演示。
- 不手工编辑 `src/antd-source/` 下的上游文件；任何本地适配都在 `.dumi/` 与站点代码中完成。
- 上游 MIT License 与版权归属必须随收录保留。

## 5. 分发

- 内容随站点一起打包为静态产物 `dist/`，演示以独立 chunk 懒加载，源码以 `?raw` 字符串内联。
- 分发渠道：GitHub 源码仓库 + Cloudflare Pages 静态托管（部署细节见 `DEPLOYMENT.md`）。
- 不向 npm 发布包，不提供 CDN 组件库；分发对象是「站点」而非「可安装组件」。
