import { test, expect, type Page } from '@playwright/test'

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('the home page introduces 张量馆 and keeps the experiment in focus', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('./')
  await expect(page).toHaveTitle('Tensorarium 张量馆 · 交互式神经网络实验室')
  await expect(page.locator('meta[name=description]')).toHaveAttribute(
    'content',
    /Tensorarium 张量馆是一个交互式神经网络实验室/,
  )
  await expect(page.locator('.intro .eyebrow')).toHaveText('看见神经网络，理解智能的构成')
  await expect(page.locator('.signature strong')).toHaveText('Tensorarium 张量馆')
  await expect(page.locator('.signature span')).toHaveText('交互式神经网络实验室')
  const home = page.getByRole('link', { name: 'Tensorarium 张量馆 首页' })
  const logo = home.locator('svg')
  await expect(logo).toHaveAttribute('aria-hidden', 'true')
  await expect(logo).toHaveCSS('color', 'rgb(16, 22, 43)')
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  await expect(logo).toHaveCSS('color', 'rgb(232, 238, 255)')
  await expect(home).toHaveCSS('gap', '8px')
  await fits(page)
})

test('the welcome sample is the first neuron, including after edits and navigation', async ({
  page,
}) => {
  await page.goto('./')
  const result = page.locator('.surface-values output')
  await expect(result).toHaveText('Tanh(0.20) ≈ 0.1974')
  const slider = page.getByRole('slider', { name: '偏置 b滑块' })
  await slider.press('ArrowLeft')
  await expect(result).toHaveText('Tanh(0.15) ≈ 0.1489')
  const bias = page.getByRole('spinbutton', { name: '偏置 b' })
  await bias.fill('-0.50')
  await bias.press('Enter')
  await page.getByRole('button', { name: 'ReLU', exact: true }).click()
  await expect(result).toHaveText('ReLU(−0.30) = 0')
  await page.getByRole('button', { name: '查看计算' }).click()
  await expect(page.locator('.derivation')).toContainText('−0.3000')
  await page.locator('.surface canvas').press('ArrowRight')
  await page.getByRole('button', { name: '恢复视角' }).click()
  await fits(page)
  await page.getByRole('link', { name: '进入工作室' }).click()
  await expect(page.locator('.formula')).toContainText('z ≈ −0.3000')
  await expect(page.locator('.unit-result output')).toHaveText('0.0000')
  await expect(bias).toHaveValue('-0.50')
  await expect(page.locator('.output-node').first()).toBeInViewport()
  await page.getByRole('button', { name: '增大第 1 层神经元' }).click()
  await page.getByRole('button', { name: '减小第 2 层神经元' }).click()
  await page.getByRole('button', { name: '矩阵', exact: true }).click()
  await expect(page.locator('.block > button')).toHaveText([
    'W1 · 5 × 2',
    'W2 · 4 × 5',
    'W3 · 2 × 4',
  ])
  await page.getByRole('button', { name: /第 1 层第 1 行第 2 列/ }).click()
  await page.getByRole('button', { name: '神经元', exact: true }).click()
  await expect(page.locator('.source')).toHaveText('−0.50')
  await page.getByRole('spinbutton', { name: '权重' }).fill('0')
  await expect(page.locator('.wires path[stroke-dasharray]').first()).toBeAttached()
  await expect(page.locator('.unit-result output')).toHaveText('0.1000')
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  await page.getByRole('link', { name: 'Tensorarium 张量馆 首页' }).click()
  await expect(result).toHaveText('ReLU(0.10) ≈ 0.1000')
  await expect(page.locator('.site')).toHaveAttribute('data-theme', 'dark')
  await page.goBack()
  await page.getByRole('button', { name: '撤销' }).click()
  await expect(page.locator('.unit-result output')).toHaveText('0.0000')
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await page.getByRole('button', { name: '单步' }).click()
  await expect(page.locator('.status')).toContainText('第 1 / 3 层')
  await fits(page)
})

test('tool search, shapes, errors, settings and bookmarks', async ({ page }) => {
  await page.goto('./')
  await page.keyboard.press('Control+k')
  const query = page.getByRole('textbox', { name: '搜索关键词' })
  await query.fill('reshape')
  await query.press('Enter')
  const output = page.locator('.tool output:visible')
  await expect(output).toContainText('24 个元素')
  await page.locator('.tool select:visible').selectOption('reshape')
  await page.getByRole('spinbutton', { name: '目标行数' }).fill('5')
  await expect(page.getByRole('alert')).toContainText('无法平均分成 5 行')
  await page.getByRole('button', { name: '增大目标行数' }).click()
  await expect(page.locator('.snippet code:visible')).toHaveText('x.reshape(6, -1)')
  await page.locator('.tool-heading').getByRole('button', { name: '收藏张量形状计算器' }).click()
  const choose = page.getByRole('button', { name: '选择工具' })
  if (await choose.isVisible()) await choose.tap()
  await page.getByRole('link', { name: '卷积输出尺寸' }).click()
  await expect(output).toHaveText('输出尺寸为 4 × 4')
  await page.getByRole('spinbutton', { name: '输入边长' }).fill('1')
  await page.getByRole('spinbutton', { name: '填充' }).fill('0')
  await expect(page.getByRole('alert')).toContainText('小于卷积核边长')
  await page.goBack()
  await expect(page.locator('.snippet code:visible')).toHaveText('x.reshape(6, -1)')
  await page.reload()
  await expect(page.locator('.tool-heading [aria-pressed]')).toHaveAttribute('aria-pressed', 'true')
  await fits(page)
})

test('tablet navigation, contacts and return from an independent experiment', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('./')
  await expect(page.getByRole('link', { name: 'GitHub 仓库' })).toHaveAttribute(
    'href',
    'https://github.com/chensiray/Tensorarium',
  )
  await expect(page.getByRole('link', { name: /反馈邮箱/ })).toHaveAttribute(
    'href',
    'mailto:hello@tensorarium.com',
  )
  for (const name of ['工作室', '工具箱', '学习', '探索馆']) {
    await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name }).click()
    await expect(page.locator('nav [aria-current=page]')).toHaveText(name)
    await expect(page).toHaveTitle(/\| Tensorarium 张量馆$/)
    await fits(page)
  }
  await page.getByRole('link', { name: /矩阵与空间变换/ }).click()
  await expect(page.locator('h1')).toHaveText('用两个向量改变空间')
  await expect(page).toHaveTitle('用两个向量改变空间 · 探索馆 | Tensorarium 张量馆')
  await page.getByRole('link', { name: 'Tensorarium 张量馆 首页' }).click()
  await expect(page.locator('h1')).toContainText('一个神经元')
})

test('home and search lead to four sections and keep experiments out of the toolbox', async ({
  page,
}) => {
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: '主导航' })
  const sections = ['探索馆', '学习', '工作室', '工具箱']
  await expect(nav.getByRole('link')).toHaveText(sections)
  await expect(page.locator('.destinations h2')).toHaveText(sections)
  await page
    .locator('.destinations')
    .getByRole('link', { name: /探索馆/ })
    .click()
  await expect(page.locator('.topics h2')).toHaveCount(3)
  await expect(page.locator('.experiment')).toHaveCount(5)
  await page.getByRole('button', { name: '收藏神经元激活曲面' }).click()
  await page.getByRole('button', { name: '我的收藏' }).click()
  await expect(page.locator('.experiment h3')).toHaveText(['神经元激活曲面'])
  await nav.getByRole('link', { name: '工具箱' }).click()
  await expect(page.locator('.tools-index a')).toHaveText([
    '张量形状计算器',
    '全连接层参数量',
    '激活函数对比',
    '卷积输出尺寸',
  ])
  await page.keyboard.press('Control+k')
  const search = page.getByRole('textbox', { name: '搜索关键词' })
  await search.fill('神经元激活曲面')
  await search.press('Enter')
  await expect(page).toHaveURL(/#\/explore\/neuron$/)
  await expect(nav.locator('[aria-current=page]')).toHaveText('探索馆')
  await expect(page.locator('.surface-values output')).toBeVisible()
  await expect(page.locator('.destinations')).toHaveCount(0)
  await fits(page)
})

test('the second lesson works on its own, and the studio opens a clean workspace', async ({
  page,
}) => {
  await page.goto('./#/learn')
  await page.getByRole('button', { name: '[2, 0]', exact: true }).click()
  await expect(page.locator('.prediction [role=status]')).toContainText('预测正确')
  await page.getByRole('link', { name: /进入第二关/ }).click()
  await expect(page.locator('h1')).toHaveText('连续使用两次同一个模块')
  await expect(page).toHaveTitle('封装与复用 · 学习 | Tensorarium 张量馆')
  const nav = page.getByRole('navigation', { name: '主导航' })
  await expect(nav.locator('[aria-current=page]')).toHaveText('学习')
  const example = page.locator('[data-tool="4"]')
  await expect(example).toContainText('示例全连接层')
  await expect(example).toBeInViewport({ ratio: 1 })
  await example.click()
  await example.click()
  await expect(page.locator('#score')).toHaveText('4 / 4 组一致')
  await fits(page)
  await nav.getByRole('link', { name: '工作室' }).click()
  await page.getByRole('link', { name: '自由搭建', exact: true }).click()
  await expect(nav.locator('[aria-current=page]')).toHaveText('工作室')
  await expect(page).toHaveTitle('自由搭建 · 工作室 | Tensorarium 张量馆')
  await expect(page.locator('#levels')).toBeHidden()
  await expect(page.locator('#checks .columns span')).toHaveText(['选择样本', '输入 x', '输出 y'])
  await fits(page)
  await page.locator('#studio-return').click()
  await expect(page.locator('.formula')).toBeVisible()
})
