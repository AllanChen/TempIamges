# Glance 官网

正式站点：<https://glancepreview.com/>。Cloudflare Pages 项目：`glance`，生产分支：`main`。

## 发布

在发布 Mac 上从仓库根目录运行。默认检查当前 Git 提交，临时目录会在结束时清理。正式发布使用与远端 `main` 一致的提交。

```sh
website/static/deploy.sh --check
website/static/deploy.sh --publish
```

需要 Python 3.12+、Node、Xcode 命令行工具。正式发布还需 Wrangler 以及环境中的 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN`。可以用 `PYTHON`、`NODE`、`WRANGLER` 指定工具的绝对路径。

发布新 macOS 版本时，在同一提交中更新 `build.py` 的版本和日期、下载重定向、签名的 `src/updates/appcast.xml` 与对应的 `.dmg.sha256`。把已公证的安装包放在 `clients/macos/dist/updates/`，也可以通过 `GLANCE_RELEASE_DIR` 指定本机发行目录。只更新网站内容时，脚本会从官网下载已有安装包并核对仓库记录的 SHA-256。Windows 下载与更新清单来自 `src/windows-release.json`。

脚本从公开 API 刷新 Widget 与价格快照，构建多语言页面、文章、sitemap 和两个平台的更新源，运行网站测试。使用 `--publish` 时会核对 Cloudflare 项目、部署 Pages 并回读正式域名验证文件。编辑好的文章随源码发布。

## 页面与语言

- 编辑 `src/pages/*.html`，文件首行声明路径、中文名、英文名和可选 `noindex`。
- 同一源文件中的 `lang="zh"` / `lang="en"` 内容在构建时拆分，原路径提供中文，`/en/` 下提供英文。
- 首页文案来自 `src/homepage.json`，由 `homepage.py` 生成中、英、日、德四个版本；其他页面继续提供中英文。日、德首页的子页面链接指向英文版。
- 首页原生窗口结构位于 `src/artwork/`；当前 Figma 上下文保存在 `design/website/GlanceUnslopFigmaPlugin/web-context.json`。`prepare_figma_assets.cjs` 是构建素材的辅助工具，不是浏览器运行时。
- 四段宣传视频及本地化封面在 `src/assets/video/widgets/`。对比演示另有 Sumi/Washi 和桌面/移动版本。浏览器按主题、尺寸和视口选择视频；减少动态效果时由用户手动播放。
- `theme-init.js` 在样式加载前读取 `glance.theme`；没有手动选择时跟随系统。`presentation.js` 管理页头主题按钮、移动菜单和演示播放。
- 首页入口 `/` 由 `functions/_middleware.js` 按 Cloudflare `request.cf.country`（访客 IP 所属地区）自动选择语言：CN/HK/MO/TW → 中文，JP → 日语，DE/AT/CH/LI → 德语，其余及未知地区 → English。不调用外部 IP 服务，也不保存原始 IP。
- 页头手动选择语言后，通过 `glance.language` Cookie 记住一年，优先于 IP 判断；已有 `/en/`、`/ja/`、`/de/` 地址及其他页面路径不会被自动重定向。搜索引擎爬虫保留原始入口，自动判断使用不缓存的 302，防止地区结果串到其他访客。
- `shizuka.css` 提供 Sumi/Washi 配色，`fonts.css` 使用本地字体子集。Unslop 方向及工具署名：Damir Sokolovsky，CC BY 4.0。
- 当前支持邮箱为 `support@glancepreview.com`，在共享页脚保留。外部 X 链接仍由 `SUPPORT_X_URL` 配置。
- `localize.py` 会转换内部页面链接，选择对应语言媒体，并保留脚本内容。
- `build.py` 的 `DESCRIPTIONS` 保存各页的中英文描述；首页 title 也在生成器内。
- 可索引页面生成 self-canonical 和双向 hreflang。语言切换使用真实链接，不依赖本地存储或浏览器语言。
- 支付返回页与 404 不生成语言副本，不进入 sitemap；支付返回页允许抓取但使用 `noindex`。
- Pages 的 `.pages.dev` 预览域名通过中间件响应头设置 `noindex`，正式域名保持可索引。
- 同一路径出现多个源文件时构建失败，防止页面和索引规则被覆盖。
- 不统一刷新 sitemap 的 `lastmod`；目前省略该可选字段。
