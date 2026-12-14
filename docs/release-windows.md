# Windows 客户端发行与官网下载按钮

## 待办：Windows 1.1.10 的官网发布（2026-12-14，需要在 Mac 上完成）

Windows 1.1.10 已打包、打标签（`windows-v1.1.10`）并上传，两个安装包可以直链下载；**官网的下载按钮和自动更新源仍是 0.1.1**，所以用户还收不到。Windows 版本号从这一版起跟随 macOS（0.1.2 → 1.1.9）。

没能从 Windows 发布机完成的原因：

- 正式站现在是 `website/ops` 分支构建的（Pages 部署记录来自 `efe500c`、`2029d9a`、`1fbc002`），它覆盖了 `main` 之前发布的内容。线上因此回到 Mac 1.1.6、Windows 0.1.1：`Glance-1.1.7.dmg` 和 `Glance-1.1.8.dmg` 返回 404，appcast 只有 1.1.6。
- `main` 记录的是 Mac 1.1.8，发布脚本发现它和线上的 Mac 更新源不一致，拒绝发布。
- `website/ops` 的 `build.py` 用 Gatekeeper 校验 Mac 安装包，只能在 macOS 上运行。

在 Mac 上要做的（只改 Windows 的发行清单和安装页的快捷键文案，不动任何 Mac 文件）：

```sh
git fetch origin
git switch website/ops
git merge --ff-only origin/website/windows-1.1.10
# 然后按 website/ops 上 website/static/README.md 的方式构建并发布
```

发布后核对：`/download/windows` 跳转到 `Glance-1.1.10-win-x64-Setup.exe`，`/download/windows-zip` 跳转到 `Glance-1.1.10-win-x64.zip`，`/updates/windows.json` 的 `version` 是 `1.1.10`。已安装的 Windows 版会据此自动更新。

还需要有人决定的事：把 `website/ops` 和 `main` 合成一条发布线，并重新发布 Mac 1.1.8。在那之前，任何不含 `website/windows-1.1.10` 这个提交的 `website/ops` 发布都会让 Windows 回到 0.1.1。1.1.9 没有上过官网，`website/windows-1.1.9` 分支已被 `website/windows-1.1.10` 取代；`windows-v0.1.3` 的标签和安装包没有被任何地方引用。

完成后删除本节。

## 独立发布脚本

在 Windows x64 发布机的仓库根目录执行：

```powershell
git switch main
git pull --ff-only origin main
python clients/GlanceWin/deploy_windows.py
```

如果 `Directory.Build.props` 已准备了更高版本，默认使用该版本；否则递增已发布 Windows 版本的补丁号。可以传入版本，例如 `0.2.0`。中断后运行 `python clients/GlanceWin/deploy_windows.py --resume 0.2.0`，复用已打包的文件。输出的发行提交仅包含 Windows 项目版本和 `website/static/src/windows-release.json`。

发布机需要 Python 3.12+、.NET 10 SDK、.NET Framework 4.8 打包工具、Git for Windows（含 Bash）、Windows PowerShell、curl 和 Node.js 22+。首次配置时，运行 `npm install -g wrangler@4` 和 `wrangler login --scopes account:read user:read workers:write pages:write`，授权访问 Glance 的 R2 桶和 Pages 项目。Git 需要能推送发行标签和 `main`。脚本已内置 Glance 的 Cloudflare 账户 ID。

脚本在 Windows 上测试、打包，以 `windows-v<版本>` Git 标签锁定本次发行的文件哈希，再上传 Setup.exe 和便携 ZIP，回读并校验。网站预检通过后推送清单，自动发布官网，核对下载按钮和自动更新源。标签出现后用同一份包重试；不同内容需要新的版本号。

清单已推送、官网尚待发布时，在同步的 `main` 上运行 `python clients/GlanceWin/deploy_windows.py --resume <版本>`。脚本直接校验两个线上文件，继续发布官网。Windows 发布只复用正式站已公证的同一份 Mac DMG，并核对已上线的公证说明、哈希、签名更新源及各安装包的 Sparkle 签名。新 Mac 安装包仍由 macOS 发布流程校验。

## 1. 历史发行包示例

| 项目 | 值 |
|---|---|
| 版本 | Glance for Windows **0.1.0**（与 macOS 版本号独立，macOS 当前为 1.x） |
| 文件 | 安装程序 `Glance-0.1.0-win-x64-Setup.exe`（官网主按钮）；便携版 `Glance-0.1.0-win-x64.zip` |
| 本地路径 | `clients/GlanceWin/dist/`（`dist/` 被 Git 忽略，不要提交） |
| 线上地址 | `https://downloads.glancepreview.com/windows/<文件名>`（R2 桶 `glance-downloads`，`windows/` 前缀）；官网发行信息在 `website/static/src/windows-release.json` |
| Setup.exe | 97,475,072 bytes（**97.5 MB**），SHA-256 `757c5336224f1c0b76a5a0edc99141a1e8050a542d2d40ae2ffc7c2c22458c33` |
| zip | 94,660,837 bytes（**94.7 MB**），SHA-256 `c7b850c1ac1cc12355a930d3b7776089cbd4d2f508c57c32bfe18f165e590626` |
| 系统要求 | Windows 10 版本 2004（build 19041）或更新、Windows 11；仅 64 位 x64 |
| 运行时 | 自带 .NET，无需安装；网页 / PDF / Markdown 预览需要 Microsoft Edge WebView2 Runtime（Windows 11 自带） |
| 签名 | **未做代码签名**：首次运行会出现 SmartScreen「Windows 已保护你的电脑」 |
| 安装程序 | `Glance-<版本>-win-x64-Setup.exe`（自定义安装程序 `clients/GlanceWin/src/Glance.Setup`，界面按 Figma「Windows Installer / Install Progress」，基于系统自带的 .NET Framework 4.8，无需额外安装）：按用户安装到 `%LOCALAPPDATA%\Programs\Glance`，无需管理员；开始菜单 / 桌面快捷方式、可选随 Windows 启动、系统「应用」里可卸载（`uninstall.exe`）。更新时会先请正在运行的 Glance 退出，完成后重新打开；取消或失败会撤销全部更改，并说明原因和下一步。静默安装：`Setup.exe --silent`（退出码 0 成功 / 1 失败 / 2 Glance 未关闭）；日志在 `%TEMP%\Glance-Setup.log`。`package.ps1` 会同时产出 Setup.exe 和 zip，不再需要 Inno Setup。官网下载按钮应优先指向 Setup.exe，zip 作为便携版 |
| 更新 | 暂无自动更新（`PLAN.md` Phase 7） |

重新打包（会先跑单元测试，失败则不打包）：

```powershell
powershell -ExecutionPolicy Bypass -File clients\GlanceWin\package.ps1 -Version 0.1.1
Get-FileHash clients\GlanceWin\dist\Glance-0.1.1-win-x64.zip -Algorithm SHA256
(Get-Item clients\GlanceWin\dist\Glance-0.1.1-win-x64.zip).Length
```

每次换版本都要用新的文件名、大小和 SHA-256，不能沿用上表数值。

## 2. 发行包放在哪里（关键限制）

macOS 的 DMG 放在 `website/static/src/download/`，随 Cloudflare Pages 一起部署。**Windows zip 不能这样做**：Cloudflare Pages 单个文件上限为 25 MiB，94.7 MB 的 zip 会让部署失败。所以不要把 zip 放进 `src/download/`，也不要提交进 Git。

推荐方案：**Cloudflare R2**（与官网同一 Cloudflare 账户）。

1. 建桶（名称为建议值，需用户确认）：`wrangler r2 bucket create glance-downloads`
2. 在 Cloudflare 控制台 R2 → `glance-downloads` → Settings → Custom Domains 绑定 `downloads.glancepreview.com`（建议值，需用户确认；这一步要用户的账户权限）。
3. 上传，设置下载头：

   ```sh
   wrangler r2 object put glance-downloads/windows/Glance-0.1.0-win-x64.zip \
     --file clients/GlanceWin/dist/Glance-0.1.0-win-x64.zip --remote \
     --content-type application/zip \
     --content-disposition 'attachment; filename="Glance-0.1.0-win-x64.zip"'
   ```

4. 校验线上文件与本地一致（大小和 SHA-256 都要对上）：

   ```sh
   curl -sSfL https://downloads.glancepreview.com/windows/Glance-0.1.0-win-x64.zip -o /tmp/g.zip
   sha256sum /tmp/g.zip   # 必须等于上表 SHA-256
   ```

5. 旧版本文件保留不删，已缓存的页面和别人转发的链接才不会失效。

备选：GitHub Release 附件。仅当仓库 `AllanChen/TempIamges` 是公开仓库时可用；私有仓库的 Release 附件需要登录，访客下载会 404，不能用作官网下载地址。

Cloudflare 凭据只通过环境变量提供，不写进源码。

## 3. 官网源码改动（`website/static/`）

### 3.1 先确认设计

首页文案与结构来自官网 Figma（`src/homepage.json` 里的节点 id，例如 `15:2378` 是 `08 / Download`；设计上下文在 `design/website/GlanceUnslopFigmaPlugin/web-context.json`）。目前**没有** Windows 按钮的设计。动手前先向用户确认按钮位置和样式（例如：与「下载 Mac 版」并排的次级按钮），不要自行发明布局。

### 3.2 发行信息只写一处

新增 `src/windows-release.json`，构建时读取（zip 不在仓库里，所以大小和校验值不能像 DMG 那样现算）：

```json
{
  "version": "0.1.0",
  "url": "https://downloads.glancepreview.com/windows/Glance-0.1.0-win-x64.zip",
  "bytes": 94749478,
  "sha256": "35989dff89e81e6d6eb9bfad43fefe968bcb9227b10d9cc2075431aebf00c668",
  "minimumOs": "Windows 10 2004+ · x64"
}
```

在 `build.py` 中：

- 在 `VERSION` / `DMG`（约第 29–30 行）旁读取该文件，得到 `WIN_VERSION`、`WIN_URL`、`WIN_SIZE`（`f"{bytes / 1_000_000:.1f} MB"`，与 `dmg_facts()` 一致）、`WIN_SHA256`。
- 校验并在失败时 `SystemExit`：`url` 必须是 `https://` 且主机为确认过的下载域名；`sha256` 必须是 64 位十六进制；`bytes` 为正整数；文件名里的版本等于 `version`。
- 在模板替换表（约第 314–321 行，`{{DMG}}` 等所在处）加入 `{{WIN_VERSION}}`、`{{WIN_URL}}`、`{{WIN_SIZE}}`、`{{WIN_SHA256}}`。
- `_redirects`（约第 470 行）加一条稳定入口，按钮和对外分享都用它，换版本只改 JSON：
  `/download/windows {WIN_URL} 302`
- 不要改动 DMG、appcast、公证相关的检查。

### 3.3 首页按钮（`homepage.py` + `src/homepage.json`）

- `homepage.py` 的 `download(rows)`（约第 44–46 行）目前只输出 Mac 按钮。按确认的设计加一个 Windows 按钮，`href="/download/windows"`，并带上 `data-download-cta="home"`。
- 用到它的位置：首屏（约第 75 行 `home-actions`）和 `#download` 区块（约第 103 行）。`#download` 区块里的系统要求、大小、「已通过 Apple 公证」和 SHA-256 都是 Mac 专属。Windows 要有自己的一行：`Glance for Windows 0.1.0 · Windows 10 2004+ · x64 · 94.7 MB`，以及单独的 SHA-256。**不要**把「Apple 公证」用在 Windows 上；Windows 包未签名。
- `src/homepage.json` 为首页四种语言（zh / en / ja / de）各加文案键，例如 `Download for Windows` / `Windows system requirements`。建议文案：
  - zh：`下载 Windows 版`
  - en：`Download for Windows`
  - ja：`Windows 版を入手`
  - de：`Für Windows laden`

### 3.4 下载与安装页（`src/pages/30-install.html`）

该页目前全部是 macOS 内容（中英双语，`lang="zh"` / `lang="en"`）。增加一个 Windows 小节，包含下载按钮（`href="/download/windows"`，`data-download-cta="install"`，`data-app-version="{{WIN_VERSION}}"`）、`SHA-256: {{WIN_SHA256}}` 和下面的步骤。页首描述（第 1 行 `desc:`）同步加上 Windows。

中文：

1. 下载 `Glance-{{WIN_VERSION}}-win-x64.zip`（{{WIN_SIZE}}）。
2. 右键 zip →「全部解压缩」，把解压出的文件夹放到固定位置，例如 `C:\Users\你的用户名\AppData\Local\Programs\Glance`。开机启动会记住这个位置，之后不要移动它。
3. 打开文件夹，双击 `Glance.exe`。
4. 如果出现「Windows 已保护你的电脑」：点「更多信息」→「仍要运行」。Glance for Windows 目前还没有代码签名，可以用上方的 SHA-256 核对下载是否完整。
5. Glance 会出现在任务栏右下角的通知区域。选中任意路径、链接或文件名，按 `Ctrl+Shift+K` 预览；可在「偏好设置」中更改快捷键、开机启动和资源管理器右键菜单。
6. 网页、PDF 或 Markdown 无法显示时，按提示安装 Microsoft Edge WebView2 Runtime（Windows 11 已自带）。

卸载：在「偏好设置」关闭「随 Windows 启动」和资源管理器右键菜单 → 从通知区域图标退出 Glance → 删除程序文件夹。如需同时删除设置、历史和登录信息，再删除 `%APPDATA%\Glance` 和 `%LOCALAPPDATA%\Glance`。

English:

1. Download `Glance-{{WIN_VERSION}}-win-x64.zip` ({{WIN_SIZE}}).
2. Right-click the zip → Extract All, and put the folder somewhere permanent, for example `%LOCALAPPDATA%\Programs\Glance`. Start with Windows remembers this location, so don't move the folder later.
3. Open the folder and double-click `Glance.exe`.
4. If Windows shows "Windows protected your PC", click More info → Run anyway. Glance for Windows isn't code-signed yet; you can check the download with the SHA-256 above.
5. Glance appears in the notification area. Select any path, link or file name and press `Ctrl+Shift+K` to preview it. Change the hotkey, startup and File Explorer menu in Preferences.
6. If web pages, PDFs or Markdown don't show, install the Microsoft Edge WebView2 Runtime when Glance asks (Windows 11 already has it).

Uninstall: in Preferences, turn off Start with Windows and the File Explorer menu → quit Glance from its notification-area icon → delete the folder. To also remove settings, history and sign-in, delete `%APPDATA%\Glance` and `%LOCALAPPDATA%\Glance`.

### 3.5 其他需要同步的位置

- **结构化数据**（`build.py` 约第 230–236 行 `SoftwareApplication`）：`operatingSystem` / `downloadUrl` 目前只描述 Mac。可加第二个 `SoftwareApplication`，或改成多平台写法；不要把 Mac 的 `softwareVersion` 套在 Windows 上。
- **SEO 定位**：页面描述和 `DESCRIPTIONS` 仍写作「Mac 图片和视频查看器」。是否改成跨平台措辞是产品决定，先问用户，不要顺手改。
- **可选的平台识别**：可在 `site.js` 中按 `navigator.userAgentData?.platform` 或 UA 含 `Windows` 时把 Windows 按钮设为主按钮。两个按钮在无 JavaScript 时都必须可见可用。
- **统计**：`site.js` 把带 `data-download-cta` 的点击记为 `cta_click / download`，Windows 按钮会自动计入，但与 Mac 不分开。要分平台统计，需要服务端 `server/GlanceService/src/launch-analytics.ts` 的 `targets` 集合加新值，这属于服务端改动，需用户另行要求。
- **测试**：`test_site.py` 中补充检查：首页和安装页含 `/download/windows`、Windows 版本号和 SHA-256；`_redirects` 含 `/download/windows`；`windows-release.json` 缺字段或格式错时构建失败。

## 4. 检查与发布

按 `website/static/README.md` 运行全部检查：

```sh
python3 website/static/build.py
python3 -m unittest discover -s website/static -p 'test_*.py'
node --check website/static/src/assets/site.js
node --check website/static/functions/_middleware.js
node --test website/static/test_middleware.cjs website/static/test_presentation.cjs website/static/test_analytics.cjs
git diff --check
```

注意 `build.py` 还要求 macOS DMG 存在且已公证（见该 README），在缺 DMG 的工作区会直接失败。这与 Windows 改动无关，不要为了通过构建而删掉或绕过这些检查。

只有用户明确要求部署时才执行 `wrangler pages deploy`（命令见官网 README）。部署后核对：

- 首页 `/`、`/en/`、`/ja/`、`/de/` 和 `/install/`、`/en/install/` 都有 Windows 按钮；
- `https://glancepreview.com/download/windows` 302 到 R2 上的 zip，下载文件的 SHA-256 与页面一致；
- Mac 下载、校验值、appcast 均未受影响。

## 5. 每次发布新 Windows 版本

1. `clients\GlanceWin\package.ps1 -Version X.Y.Z`，记录大小与 SHA-256。
2. 上传到 R2 的 `windows/Glance-X.Y.Z-win-x64.zip`，下载回来核对 SHA-256。
3. 更新 `website/static/src/windows-release.json`，运行检查；用户要求时再部署官网。
   部署后 `build.py` 同时生成 `https://glancepreview.com/updates/windows.json`（版本、Setup.exe 地址、bytes、SHA-256，`no-cache`）。0.1.2 起，已安装的 Glance 每次启动都会检查这个地址；发现新版本就自动下载，核对大小和 SHA-256，然后运行 `Setup.exe --silent` 静默更新并重新打开（对齐 macOS 1.1.6）。便携版和开发构建不会自动更新。**所以必须先上传 Setup.exe 并核对，再部署官网**，否则客户端会下载失败。
4. 在本文顶部追加一条发行记录（日期、版本、bytes、SHA-256、R2 路径），格式参照 [`release-macos.md`](release-macos.md)。

## 发行记录

### 2026-12-02 Glance for Windows 0.1.0 上传 R2（官网待部署）

`clients/GlanceWin/package.ps1 -Version 0.1.0` 重新打包（含 Peek 不再回退到上一次选中内容的修复），204 项单元测试通过。上传到 R2 `glance-downloads/windows/`，并从 `downloads.glancepreview.com` 下载核对：

- `Glance-0.1.0-win-x64-Setup.exe`：97,475,072 bytes，SHA-256 `757c5336224f1c0b76a5a0edc99141a1e8050a542d2d40ae2ffc7c2c22458c33`
- `Glance-0.1.0-win-x64.zip`：94,660,837 bytes，SHA-256 `c7b850c1ac1cc12355a930d3b7776089cbd4d2f508c57c32bfe18f165e590626`

`website/static/src/windows-release.json` 已写入上述数值。官网部署在 Mac 上进行（`build.py` 需要已公证的 DMG）。下方 11-21 记录中的 zip 已被本次替换，未上传过。

### 2026-11-21 Glance for Windows 0.1.0 打包完成（尚未上线）

`clients/GlanceWin/package.ps1` 生成 `Glance-0.1.0-win-x64.zip`，94,749,478 bytes，SHA-256 `35989dff89e81e6d6eb9bfad43fefe968bcb9227b10d9cc2075431aebf00c668`。179 项单元测试通过。自包含 x64、未签名、无安装程序。源码在分支 `feat/windows-client`（提交 `17ba0e1` 及之后）。尚未上传 R2、未改官网、未部署。
