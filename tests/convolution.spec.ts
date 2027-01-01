import { test, expect } from '@playwright/test'
test('worker computes the selected window and language preserves the experiment', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('./convolution.html')
  await expect(page).toHaveTitle(/\| Tensorarium 张量馆$/)
  await expect(page.getByRole('link', { name: 'Tensorarium 张量馆 首页' })).toBeVisible()
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://tensorarium.com/convolution',
  )
  const value = page.locator('output')
  await expect(value).toHaveText('2')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('experiment.png'), fullPage: true })
  const window = page.locator('.window')
  const initial = await window.boundingBox()
  const canvas = await page.locator('canvas').boundingBox()
  expect(Math.abs(initial!.width - (canvas!.width * 3) / 7)).toBeLessThan(1)
  expect(Math.abs(initial!.x - canvas!.x - canvas!.width / 7)).toBeLessThan(1)
  expect(Math.abs(initial!.y - canvas!.y - (3 * canvas!.height) / 7)).toBeLessThan(1)
  await page.getByRole('button', { name: /输出位置 \[0, 0\]/ }).click()
  await expect(value).toHaveText('1')
  expect((await window.boundingBox())!.x).toBeLessThan(initial!.x)
  await page.getByRole('button', { name: '水平边缘' }).click()
  await expect(value).toHaveText('0')
  await page.getByRole('button', { name: '下一格' }).press('Enter')
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('How does convolution detect edges? | Tensorarium')
  await expect(page.getByRole('link', { name: 'Tensorarium home' })).toHaveText('Tensorarium')
  await expect(page.locator('meta[name=description]')).toHaveAttribute(
    'content',
    /An Interactive Neural Network Laboratory\. See how neural networks work\./,
  )
  await expect(page.getByRole('button', { name: 'Horizontal edges' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('heading', { name: 'Output cell [0, 1]' })).toBeVisible()
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.getByRole('button', { name: 'Vertical edges' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(value).toHaveText('2')
  await page.getByRole('button', { name: '中文' }).click()
  await expect(page).toHaveTitle(/\| Tensorarium 张量馆$/)
  await expect(page.getByRole('link', { name: 'Tensorarium 张量馆 首页' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(errors).toEqual([])
})
