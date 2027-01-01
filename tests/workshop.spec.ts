import { test, expect } from '@playwright/test'

test('a module packed in lesson one stays available in lesson two', async ({ page }) => {
  await page.goto('./#/learn')
  await page.getByRole('link', { name: /开始第一关/ }).click()
  await page.locator('[data-tool="2"]').click()
  await page.locator('#test').click()
  await page.locator('#msg button').click()
  await page.locator('#name').fill('我的第一层')
  await page.locator('#pack .primary').click()
  await page.locator('#levels button').nth(1).click()
  await expect(page).toHaveURL(/#reuse$/)
  const layer = page.locator('[data-tool="4"]')
  await expect(layer).toContainText('我的第一层')
  await layer.click()
  await layer.click()
  await expect(page.locator('#score')).toHaveText('4 / 4 组一致')
  await page.goBack()
  await expect(page.locator('h1')).toHaveText('搭出一个全连接层')
  await expect(layer).toContainText('我的第一层')
})

test('workshop and linked experiments load from a subpath', async ({ page }) => {
  await page.goto('./block-lab/')
  await expect(page.locator('h1')).toHaveText('搭出一个全连接层')
  await page.locator('[data-tool="2"]').click()
  await expect(page.locator('#score')).toHaveText('4 / 4 组一致')
  await page.locator('#neurons').click()
  await page.locator('#addLayer').click()
  await page.locator('#blocks').click()
  await expect(page.locator('[data-jump="0"]')).toContainText('4 × 2')
  await page.locator('#browse').click()
  await expect(page.getByRole('link', { name: '单通道卷积' })).toHaveAttribute(
    'href',
    '../convolution.html',
  )
  const link = await page.getByRole('link', { name: '空间变换' }).getAttribute('href')
  await page.goto(new URL(link!, page.url()).href)
  await expect(page.locator('h1')).toHaveText('用两个向量改变空间')
})
