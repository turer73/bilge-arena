import { test, expect } from '@playwright/test'

// Haftalık e-postadaki kapatma bağlantısının tarayıcı yolu. CI'da service-role
// anahtarı olmadığı için geçersiz imza kullanılır: veritabanına hiç gidilmez,
// ama form gönderimi gerçek CSP, CSRF ve yönlendirmeden geçer.
const FORGED = `00000000-0000-4000-8000-000000000001.${'A'.repeat(43)}`

test('kapatma sayfası girişsiz açılır ve form gönderimi sayfaya döner', async ({ page }) => {
  await page.goto(`/e-posta-tercihi?t=${FORGED}`)
  const heading = page.getByRole('heading', { name: 'Bu bağlantı geçerli değil' })
  await expect(heading).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

  const posted = page.waitForResponse((response) => response.url().endsWith('/api/email/unsubscribe'))
  await page.evaluate((token) => {
    const form = document.createElement('form')
    form.method = 'post'
    form.action = '/api/email/unsubscribe'
    for (const [name, value] of [['t', token], ['secim', 'kapat']]) {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = name
      input.value = value
      form.append(input)
    }
    document.body.append(form)
    form.submit()
  }, FORGED)

  expect((await posted).status()).toBe(303)
  await expect(page).toHaveURL(/\/e-posta-tercihi$/)
  await expect(heading).toBeVisible()
})
