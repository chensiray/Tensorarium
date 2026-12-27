# 0001 · 平台技术选型

状态为已采纳。产品背景见 [项目目标](../../PROJECT_GOALS.md)。

## 四项决策

1. **混合计算**。用 TypeScript 和 Float32Array 编写可解释的小型教学算子，保留输入、权重、输出之间的对应关系。需要更大规模训练时评估 TensorFlow.js，导入外部模型时评估 ONNX Runtime Web。只推理的后端无需实现训练或逐元素追踪。暂不自研完整自动微分框架。
2. **浏览器优先**。核心实验免登录、本地计算，静态站点即可运行。模型训练可以离线用 PyTorch 完成。只有模型规模、性能或协作需求证明有必要时才引入远程服务。
3. **先做深 CNN**。以手写数字为首个完整实验，通过卷积、局部解释、通道干预检验架构。待第二个实验出现后再抽取重复的界面和实验接口。
4. **分阶段扩大范围**。近期交付高质量教学体验，中期成为可搭建、训练和分析的实验平台，长期向外部开发者开放稳定的计算、可视化和实验接口。

## 工具与引入时机

| 范围       | 选择                                             | 理由与边界                                               |
| ---------- | ------------------------------------------------ | -------------------------------------------------------- |
| Phase 0    | pnpm Workspace、TypeScript、React、Vite          | 共享类型，独立验证计算包，构建静态站点                   |
| Phase 0    | Tailwind CSS、CSS 变量、Canvas、SVG              | 分别负责布局、设计令牌、像素和矢量图形                   |
| Phase 0    | Web Worker、Vitest、Playwright、ESLint、Prettier | 隔离计算，验证数值与交互，统一质量检查                   |
| Phase 0    | GitHub Actions、GitHub Pages                     | 持续集成和可选的静态预览                                 |
| CNN        | KaTeX、D3、Motion                                | 公式、比例尺和过渡动画按需引入                           |
| Studio     | React Flow、Zustand、Radix UI 或 shadcn/ui       | 编辑画布、跨面板选择与复杂控件，避免把大张量放进 UI 状态 |
| 保存与共享 | IndexedDB、Dexie                                 | 本地实验与快照，导出前校验版本                           |
| 高级实验   | Three.js、React Three Fiber                      | 仅用于空间关系确实有教学价值的视图                       |

新增后端前先测量负载、内存与交互延迟，并用相同输入对照参考结果。若需改变以上决策，在此目录记录替代方案、实测依据与迁移影响。

参考 [TensorFlow.js 训练](https://www.tensorflow.org/js/guide/train_models)、[ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/)、[React Flow 自定义节点](https://reactflow.dev/learn/customization/custom-nodes)。
