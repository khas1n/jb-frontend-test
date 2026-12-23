import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const SCREEN = { width: 390, height: 745 }
const BROWSER_BAR = 80
/** Measured on an iPhone: what the keyboard and its row of buttons leave of the page. */
const HEIGHT_ABOVE_KEYBOARD = 356
const FIGMA = { screen: { width: 390, height: 844 }, fieldBottom: 483 }

/** Makes 100svh smaller than the screen, as on a phone whose browser bar has moved away. */
async function hideBrowserBar(page: Page) {
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setSmallViewportHeightDifferenceOverride', { difference: BROWSER_BAR })
}

async function getBottom(locator: Locator) {
  return locator.evaluate((element) => Math.round(element.getBoundingClientRect().bottom))
}

test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'Only phones have a browser bar that hides and a keyboard on the screen.')
  test.use({ viewport: SCREEN })

  test('fills the home page to the bottom after the browser bar hides', async ({ page }) => {
    await page.goto('/')
    await hideBrowserBar(page)
    await expect(page.getByRole('list', { name: 'Industry opinions' })).toHaveAttribute('data-speaking')

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect.poll(() => getBottom(page.getByRole('main'))).toBe(SCREEN.height)
    // Not 1, because the browser rounds the size of a scaled button.
    await expect(page.getByRole('link', { name: 'Get a reality check' })).toBeInViewport({ ratio: 0.99 })
  })

  test('fills the walkthrough to the bottom after the browser bar hides', async ({ page }) => {
    await page.goto('/walkthrough')
    await hideBrowserBar(page)
    await expect.poll(() => getBottom(page.getByRole('main'))).toBe(SCREEN.height)
  })

  test('puts the field where the design has it', async ({ page }) => {
    await page.setViewportSize(FIGMA.screen)
    await page.goto('/form')
    expect(await getBottom(page.getByRole('textbox', { name: 'First name' }))).toBe(FIGMA.fieldBottom)
  })

  test('has the first field ready to type in after a tap on "Get started"', async ({ page }) => {
    await page.goto('/walkthrough')
    await page.getByRole('button', { name: 'Continue' }).tap()
    await expect(page.getByRole('status')).toContainText('Step 2 of 3.')
    await page.getByRole('button', { name: 'Continue' }).tap()
    await page.getByRole('link', { name: 'Get started' }).tap()

    await expect(page.getByRole('textbox', { name: 'First name' })).toBeFocused()
  })

  test('never asks the phone to scroll to a field', async ({ page }) => {
    await page.addInitScript(() => {
      const focus = HTMLElement.prototype.focus
      HTMLElement.prototype.focus = function (options) {
        if (this instanceof HTMLInputElement && !options?.preventScroll) document.body.dataset.scrolled = this.name
        focus.call(this, options)
      }
    })
    await page.goto('/form')
    await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
    await page.keyboard.press('Enter')

    await expect(page.getByRole('textbox', { name: 'Email address' })).toBeFocused()
    await expect(page.locator('body')).not.toHaveAttribute('data-scrolled')
  })

  test('has room for the keyboard under the question, the field and its error', async ({ page }) => {
    await page.goto('/form')
    await hideBrowserBar(page)

    const firstName = page.getByRole('textbox', { name: 'First name' })
    await expect.poll(() => getBottom(firstName)).toBeLessThanOrEqual(HEIGHT_ABOVE_KEYBOARD)

    await firstName.press('Enter')
    expect(await getBottom(page.getByText('Enter your first name.'))).toBeLessThanOrEqual(HEIGHT_ABOVE_KEYBOARD)

    await firstName.fill('Ada')
    await firstName.press('Enter')
    const email = page.getByRole('textbox', { name: 'Email address' })
    await expect(email).toBeFocused()
    expect(await getBottom(email)).toBeLessThanOrEqual(HEIGHT_ABOVE_KEYBOARD)
    await expect(page.getByRole('heading')).toBeInViewport({ ratio: 1 })
  })
})
