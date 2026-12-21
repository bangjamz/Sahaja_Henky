import { test, expect } from '@playwright/test'

test('jawaban dan tanda pulih setelah menutup tab saat luring', async ({ context, page }) => {
  const url = 'http://localhost:5173/ruang.html'
  const instrument = {
    phase: 'pretest',
    version: '1.2',
    scope: 'rekaan',
    device_key: Buffer.alloc(32, 7).toString('base64'),
    items: [
      ['A01', 'Contoh pertama', ['Pagi', 'Siang']],
      ['A02', 'Contoh kedua', ['Satu', 'Dua']],
    ],
  }
  await context.route('**/api/siswa/instrumen', (route) => route.fulfill({ json: instrument }))
  await context.route('**/api/siswa/draf', (route) =>
    route.fulfill({ json: { revision: route.request().postDataJSON().revision } }),
  )
  await page.goto(url)
  await page.getByRole('button', { name: /Mulai/ }).click()
  await context.setOffline(true)
  await page.getByText('Pagi', { exact: true }).click()
  await page.getByRole('button', { name: /Lanjut/ }).click()
  await page.getByText('Dua', { exact: true }).click()
  await page.getByRole('button', { name: /Tandai/ }).click()
  await expect(page.getByRole('status')).toContainText('Tersimpan di perangkat')
  const draft = await page.evaluate(() => localStorage.getItem('sahaja.draft.rekaan'))
  expect(draft).toBeTruthy()
  expect(draft).not.toContain('answers')
  await page.close()
  await context.setOffline(false)
  const reopened = await context.newPage()
  const upload = reopened.waitForRequest('**/api/siswa/draf')
  await reopened.goto(url)
  await expect(reopened.getByText('Contoh kedua')).toBeVisible()
  await expect(reopened.getByRole('button', { name: 'Dua' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(reopened.getByRole('button', { name: /Ditandai/ })).toBeVisible()
  expect((await upload).postDataJSON()).toMatchObject({ pos: 1, marks: [1], answers: [1, 2] })
  await expect(reopened.getByRole('status')).toContainText('tersimpan di server')
})
