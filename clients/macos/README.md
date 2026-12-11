# macOS 客户端

- [Glance](Glance/README.md)：生产源码、资源、Xcode 工程；内部相对结构保持不变。
- [scripts](scripts/)：签名、打包、图标与非 UI 检查工具。
- [prototypes](prototypes/)：历史系统能力实验，部分脚本会操作 UI，不属于默认测试流程。
- [legacy](legacy/)：早期 ImageHoverPreview 工程残留。
- [App 页面与 Figma 设计](../../design/app/README.md) · [服务端](../../server/README.md)

从仓库根目录运行 `./macos.sh` 构建并启动 Glance Dev，或用 `./run` 打开已有开发包。默认启动只重启当前仓库的开发版。

正式版的默认 Peek 快捷键为 **⌃⇧K**，偏好设置可自定义。开发版的应用标识为 `com.glance.app.dev`，菜单栏显示 **DEV**，默认 Peek 快捷键为 **⌃⌥K**。首次启用 Peek 时在系统设置中为 **Glance Dev** 单独授权。偏好设置、登录状态和本地历史独立，开发日志位于 `~/Library/Application Support/Glance Dev/app.log`。开发版可以手动检查官网版本。支付页面的“返回 Glance”链接归正式版处理，开发版的付款窗口会自行查询订单状态。

开发包位于 `clients/macos/Glance Dev.app`。运行 `./macos.sh --release` 会构建正式版，验证签名后替换本机的 `/Applications/Glance.app`；如果正式版原先正在运行，会重新打开。官网发布另用 `clients/macos/scripts/deploy-release.sh`。正式打包使用 `clients/macos/Glance.app`，DMG 位于 `clients/macos/dist/`；均不提交 Git。代理不运行构建或 UI 验证。安装说明见 [docs/installation.md](../../docs/installation.md)。
