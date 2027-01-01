import type { IconId } from './ui'
export const github = 'https://github.com/chensiray/Tensorarium'
export const mail = 'hello@tensorarium.com'
// Activate a section only when its page and content are ready.
const sections = [
  { id: 'explore', title: '探索馆', description: '动手观察网络如何计算', live: true },
  { id: 'learn', title: '学习', description: '从第一层网络开始闯关', live: true },
  { id: 'studio', title: '工作室', description: '自由搭建和调试模型', live: true },
  { id: 'tools', title: '工具箱', description: '计算形状、参数与输出', live: true },
  { id: 'research', title: '研究室', description: '对比模型和实验结果', live: false },
  { id: 'gallery', title: '作品馆', description: '分享和复现作品', live: false },
] as const
export const navigation = sections.filter((section) => section.live)
export type Area = (typeof navigation)[number]['id']
export type Page = 'home' | Area
export const href = (page: Page) => (page === 'home' ? '#/' : '#/' + page)
export type Entry = {
  id: string
  title: string
  description: string
  icon: IconId
  keywords: string
  url: string
}
export const tools = [
  {
    id: 'shape',
    title: '张量形状计算器',
    description: '合并、交换或重新指定维度。',
    icon: 'cube',
    keywords: 'reshape flatten tensor 转置 形变',
  },
  {
    id: 'params',
    title: '全连接层参数量',
    description: '计算两层网络的权重与偏置数量。',
    icon: 'network',
    keywords: '参数 linear dense mlp',
  },
  {
    id: 'activation',
    title: '激活函数对比',
    description: '比较同一输入下三种函数的输出。',
    icon: 'graph',
    keywords: 'relu tanh sigmoid activation',
  },
  {
    id: 'size',
    title: '卷积输出尺寸',
    description: '用步幅和填充推算输出边长。',
    icon: 'matrix',
    keywords: 'conv2d cnn kernel 卷积核',
  },
] as const
export type ToolId = (typeof tools)[number]['id']
export const toolEntries: Entry[] = tools.map((t) => ({ ...t, url: '#/tools/' + t.id }))
export const topics = [
  {
    id: 'space',
    title: '数学与张量',
    items: [
      {
        id: 'space',
        title: '矩阵与空间变换',
        description: '拖动基向量，观察网格如何旋转和拉伸。',
        icon: 'plane',
        keywords: 'linear 矩阵 线性代数',
        url: './interaction-lab/index.html#space',
      },
    ],
  },
  {
    id: 'probe',
    title: '神经元与网络',
    items: [
      {
        id: 'neuron',
        title: '神经元激活曲面',
        description: '改变偏置，追踪一个样本的输出。',
        icon: 'graph',
        keywords: 'tanh relu sigmoid 单个神经元',
        url: '#/explore/neuron',
      },
      {
        id: 'probe',
        title: '神经信号探针',
        description: '在不同节点接入探针，比较信号波形。',
        icon: 'wave',
        keywords: '激活 示波器',
        url: './interaction-lab/index.html#probe',
      },
    ],
  },
  {
    id: 'conv',
    title: '计算机视觉 · 卷积',
    items: [
      {
        id: 'conv',
        title: '卷积显微镜',
        description: '选中一个像素，回看窗口里的九次乘加。',
        icon: 'conv',
        keywords: 'cnn conv2d 图像 卷积核',
        url: './interaction-lab/index.html#conv',
      },
      {
        id: 'filter',
        title: '单通道卷积',
        description: '用不同的卷积核检测图像中的边缘。',
        icon: 'conv',
        keywords: 'cnn conv2d kernel',
        url: './convolution.html',
      },
    ],
  },
] satisfies { id: string; title: string; items: Entry[] }[]
const workshop = './block-lab/index.html'
export const lessons: Entry[] = [
  {
    id: 'build',
    title: '搭出一个全连接层',
    description: '在矩阵乘法和加偏置之后接入 ReLU，检查四组样本，再把这一层封装起来。',
    icon: 'layers',
    keywords: '积木工坊 第一关 闯关 全连接 relu',
    url: workshop + '#build',
  },
  {
    id: 'reuse',
    title: '封装与复用',
    description: '把同一个模块串联两次，观察两个副本如何独立计算。',
    icon: 'cube',
    keywords: '积木工坊 第二关 闯关 模块',
    url: workshop + '#reuse',
  },
]
export const freeBuild: Entry = {
  id: 'free',
  title: '自由搭建',
  description: '从空白画布开始，连接算子并封装模块。',
  icon: 'layers',
  keywords: '积木工坊 画布 网络 模块',
  url: workshop + '#free',
}
const contents: Record<Area, Entry[]> = {
  explore: topics.flatMap((topic) =>
    topic.items.map((item) => ({ ...item, keywords: topic.title + ' ' + item.keywords })),
  ),
  learn: lessons,
  studio: [
    {
      id: 'studio',
      title: '网络工作室',
      description: '增减隐藏层和神经元，沿着连线检查每一项权重。',
      icon: 'network',
      keywords: 'mlp 神经网络 前向传播',
      url: href('studio'),
    },
    freeBuild,
  ],
  tools: toolEntries,
}
export const catalogue = navigation.flatMap((section) =>
  contents[section.id].map((item) => ({
    ...item,
    section: section.title,
    keywords: section.title + ' ' + item.keywords,
  })),
)
export function matches(entry: Entry, query: string) {
  const text = [entry.title, entry.description, entry.keywords].join(' ').toLowerCase()
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((q) => text.includes(q))
}
