import { test, expect } from '@playwright/test'

test('workshop and linked experiments load from a subpath', async ({ page }) => {
  await page.goto('./')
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
    './convolution.html',
  )
  const link = await page.getByRole('link', { name: '空间变换' }).getAttribute('href')
  await page.goto(link!)
  await expect(page.locator('h1')).toHaveText('用两个向量改变空间')
})
