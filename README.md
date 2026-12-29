# Tensorarium

[官网 Tensorarium.com](https://tensorarium.com/)

一个可以动手探索神经网络内部计算的浏览器实验室。第一版以积木工坊为首页。拖放算子、封装模块，或切换到神经网络视图调整隐藏层，观察权重矩阵和样本输出如何变化。实验状态保留在当前页面，刷新后重置。

实验目录还提供卷积、空间变换和信号探针。可直接打开 [积木工坊](block-lab/index.html) 和 [交互实验](interaction-lab/index.html) 的离线版本。

[项目目标](PROJECT_GOALS.md) · [技术选型](docs/decisions/0001-platform.md) · [系统架构](docs/architecture.md) · [开发路线](docs/roadmap.md)

## 本地运行

使用 Node.js 24 和 pnpm 11.25.0，在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端中的本地地址。正式应用通过 HTTP 加载 Worker。另有可直接打开的 [早期 HTML 原型](prototypes/Tensorarium.html)，保留模型透视、训练沙盒和神经画室。

## 质量检查

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e
```

- `pnpm check` 依次执行格式检查、ESLint、TypeScript、Vitest 和生产构建。使用 `pnpm format` 格式化代码。
- `pnpm test:e2e` 使用最新的构建产物，在 127.0.0.1 的 4178 端口启动临时服务，模拟项目子路径。若使用系统 Chrome，可在 PowerShell 执行 `$env:PLAYWRIGHT_CHANNEL='chrome'` 后运行测试，跳过 Chromium 安装。
- `pnpm preview` 在本地预览 `apps/web/dist`。修改源码后先执行 `pnpm build`。

## 工作区

| 目录            | 用途                                      |
| --------------- | ----------------------------------------- |
| apps/web        | React 界面、双语文案、Worker 和 Vite 构建 |
| packages/core   | 张量、模型描述、推理接口和消息类型        |
| packages/engine | 教学计算与数值测试                        |
| tests           | 桌面和移动端浏览器测试                    |

## 预览与部署

[GitHub Actions](.github/workflows/verify.yml) 在拉取请求、main 推送或手动触发时检查工程，并上传 web-preview 静态产物。下载并解压后用静态 HTTP 服务打开。

官网 `https://tensorarium.com/` 使用 Cloudflare Pages。将 Pages 项目连接至 `chensiray/Tensorarium`，生产分支选择 `main`，根目录保持仓库根目录。使用 `.node-version` 指定的 Node.js，在构建环境设置 `PNPM_VERSION=11.25.0`，构建命令为 `pnpm build`，输出目录为 `apps/web/dist`。在 Pages 项目中绑定自定义域名 `tensorarium.com`。启用自动部署后，每次推送到 `main` 都会触发生产构建。

GitHub Pages 是独立的备用部署选项。使用 Cloudflare Pages 时，保持 Actions 仓库变量 `ENABLE_PAGES` 未设置或为 `false`。

[MIT License](LICENSE)
