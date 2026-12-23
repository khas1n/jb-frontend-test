import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

async function expectNoAccessibilityProblems(page: Page) {
  // Wait for the entrances, because axe reads the contrast of half-faded text.
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState === 'finished' || animation.playState === 'idle'),
  )
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([])
}

test('goes from the home page to the result with only the keyboard', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Get a reality check' }).press('Enter')

  await expect(page).toHaveURL('/walkthrough')
  await page.getByRole('button', { name: 'Continue' }).press('Enter')
  await expect(page.getByRole('status')).toContainText('Step 2 of 3.')
  await page.getByRole('button', { name: 'Continue' }).press('Enter')
  await expect(page.getByRole('link', { name: 'Get started' })).toBeFocused()
  await page.keyboard.press('Enter')

  await expect(page.getByRole('textbox', { name: 'First name' })).toBeFocused()
  await page.keyboard.type('Ada')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('textbox', { name: 'Email address' })).toBeFocused()
  await page.keyboard.type('ada@example.com')
  await page.keyboard.press('Enter')

  await expect(page).toHaveURL('/result')
  await expect(page.getByRole('heading', { name: /Thanks, Ada!/ })).toBeVisible()
  await expect(page.getByText('ada@example.com')).toBeVisible()
})

test('goes back at once when the visitor changes their mind during a page change', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Get a reality check' }).click()
  await page.waitForFunction(() => location.pathname === '/walkthrough' && document.activeViewTransition)

  const backButton = { x: 43, y: 43 }
  await page.mouse.click(backButton.x, backButton.y)
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Get a reality check' })).toBeVisible()
})

test('moves the focus to the new page, so one Tab reaches its main action', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Get a reality check' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'How it works' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()

  await page.getByRole('button', { name: 'Start over' }).press('Enter')
  await expect(page.getByRole('heading', { name: /Compare your thoughts/ })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Get a reality check' })).toBeFocused()
})

test('runs the main action with Enter when nothing has the focus', async ({ page }) => {
  await page.goto('/walkthrough')
  await expect(page.locator('[data-ready=true]')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('Step 2 of 3.')

  await page.goto('/form')
  await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
  await page.getByRole('heading').click() // beside the field, so it loses the focus
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Email address' })).toBeFocused()
})

test('lets a mouse or finger press everything on the home page', async ({ page }) => {
  await page.goto('/')
  // A click fails when something else covers the middle of the control.
  await page.getByRole('button', { name: 'Replay animation' }).click()
  await page.getByRole('link', { name: 'Get a reality check' }).click()
  await expect(page).toHaveURL('/walkthrough')
})

test('explains what is wrong with an answer and clears the message once it is fixed', async ({ page }) => {
  await page.goto('/form')
  const firstName = page.getByRole('textbox', { name: 'First name' })
  const submit = page.getByRole('button', { name: 'Continue' })

  await submit.click()
  await expect(firstName).toHaveAccessibleDescription('Enter your first name.')
  await expect(firstName).toBeFocused()

  await firstName.fill('Ada')
  await expect(firstName).toHaveAccessibleDescription('')
  await expect(firstName).not.toHaveAttribute('aria-invalid', 'true')
  await submit.click()

  const email = page.getByRole('textbox', { name: 'Email address' })
  await email.fill('ada@example')
  await submit.click()
  await expect(email).toHaveAccessibleDescription('Enter a valid email, like name@example.com.')
  await expect(email).toHaveAttribute('aria-invalid', 'true')
})

test('still gets to the result when someone keeps typing while the answers are sent', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
  await page.keyboard.press('Enter')
  const email = page.getByRole('textbox', { name: 'Email address' })
  await email.fill('ada@example.com')
  await email.press('Enter')
  await email.fill('ada@')
  await email.fill('ada@example.org')

  await expect(page).toHaveURL('/result')
  await expect(page.getByText('ada@example.com')).toBeVisible()
})

test('keeps both answers when going back from an unfinished email', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
  await page.keyboard.press('Enter')
  await page.getByRole('textbox', { name: 'Email address' }).fill('ada@')

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.getByRole('textbox', { name: 'First name' })).toHaveValue('Ada')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Email address' })).toHaveValue('ada@')
})

test('goes one question at a time with the back and forward buttons of the browser', async ({ page }) => {
  const firstName = page.getByRole('textbox', { name: 'First name' })
  const email = page.getByRole('textbox', { name: 'Email address' })
  await page.goto('/form')
  await firstName.fill('Ada')
  await firstName.press('Enter')
  await expect(page).toHaveURL('/form?step=email')
  await email.fill('ada@')

  await page.goBack()
  await expect(firstName).toHaveValue('Ada')
  await firstName.fill('Grace')
  await page.goForward()
  await expect(email).toHaveValue('ada@')

  await email.fill('ada@example.com')
  await email.press('Enter')
  await expect(page.getByRole('heading', { name: /Thanks, Grace!/ })).toBeVisible()
  await page.goBack()
  await expect(email).toHaveValue('ada@example.com')
})

test('starts at the first question when the second is opened without a name', async ({ page }) => {
  await page.goto('/form?step=email')
  await expect(page).toHaveURL('/form')
  await expect(page.getByRole('textbox', { name: 'First name' })).toBeVisible()
})

test('goes back instead of to the result when someone leaves while the answers are sent', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
  await page.keyboard.press('Enter')
  await page.getByRole('textbox', { name: 'Email address' }).fill('ada@example.com')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('Sending')
  await page.goBack()
  await expect(page.getByRole('textbox', { name: 'First name' })).toBeVisible()
  await page.waitForTimeout(1500) // longer than the sending takes
  await expect(page).toHaveURL('/form')
})

test('sends a visitor without answers from the result to the form', async ({ page }) => {
  await page.goto('/result')
  await expect(page).toHaveURL('/form')
})

for (const path of ['/', '/walkthrough', '/form', '/nothing-here']) {
  test(`has no accessibility problems that axe can find on ${path}`, async ({ page }) => {
    await page.goto(path)
    await expectNoAccessibilityProblems(page)
  })
}

test('has no accessibility problems that axe can find on an error and on the result', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('textbox').press('Enter')
  await expectNoAccessibilityProblems(page)

  await page.getByRole('textbox').fill('Ada')
  await page.keyboard.press('Enter')
  await page.getByRole('textbox', { name: 'Email address' }).fill('ada@example.com')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/result')
  await expectNoAccessibilityProblems(page)
})

test('gets to the result without the animations for someone who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/walkthrough')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('link', { name: 'Get started' }).click()
  await page.getByRole('textbox', { name: 'First name' }).fill('Ada')
  await page.keyboard.press('Enter')
  await page.getByRole('textbox', { name: 'Email address' }).fill('ada@example.com')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: /Thanks, Ada!/ })).toBeVisible()
})
