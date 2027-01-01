# Tensorarium 张量馆

**交互式神经网络实验室** · An Interactive Neural Network Laboratory

> 看见神经网络，理解智能的构成
>
> See how neural networks work.

[官网 Tensorarium.com](https://tensorarium.com/)

Tensorarium 是一个可以动手探索神经网络内部计算的浏览器实验室。点击左上角的矩阵之眼回到首页 `#/`。试着把偏置改成 −0.50，切换到 ReLU，观察曲面上样本的输出降为 0。首页下方和顶部导航通向同样的四个板块。按 `Ctrl K` 或 `/` 搜索实验、关卡和工具。

| 入口               | 可以试什么                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ |
| 探索馆 `#/explore` | 按主题探索空间变换、神经元激活曲面、信号探针、卷积显微镜和单通道卷积。                     |
| 学习 `#/learn`     | 预测 ReLU 的输出，接着在两关练习中搭建、封装和复用全连接层。                               |
| 工作室 `#/studio`  | 调整网络结构和权重，在神经元与矩阵视图中定位同一项乘积。选择「自由搭建」打开空白积木画布。 |
| 工具箱 `#/tools`   | 检查张量形状、参数量、激活函数或卷积尺寸，复制计算表达式。                                 |

首页与探索馆的神经元激活曲面 `#/explore/neuron` 共用工作室第一隐藏层的第一个神经元。在主站各板块间切换会保留当前模型，刷新后恢复初始样本。主题与收藏保存在浏览器本地。

[积木工坊](block-lab/index.html) 和 [交互实验](interaction-lab/index.html) 沿用独立页面，有自己的实验状态和浅色界面。积木工坊的 `#build`、`#reuse` 和 `#free` 分别打开第一关、第二关和自由搭建。在工坊内切换关卡可以复用已封装的模块，刷新或直接打开第二关时可使用示例全连接层。

新增模块时，先看 [设计规范](DESIGN.md)。[站点目录](apps/web/src/site/catalog.ts) 管理导航、实验、关卡和工具入口，已预留研究室和作品馆，暂时隐藏这两个板块。[页面入口](apps/web/src/site/app.tsx) 管理路由和共享状态，[网络计算](apps/web/src/site/network.ts) 供首页和工作室使用。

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
