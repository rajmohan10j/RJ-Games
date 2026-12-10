import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000')
  })

  test('Landing page has no critical accessibility violations', async ({ page }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    const criticalViolations = accessibilityScanResults.violations.filter(v => v.impact === 'critical')
    const seriousViolations = accessibilityScanResults.violations.filter(v => v.impact === 'serious')

    expect(criticalViolations).toHaveLength(0)
    expect(seriousViolations).toHaveLength(0)
  })

  test('Play page has no critical accessibility violations', async ({ page }) => {
    await page.goto('http://localhost:3000/play')
    await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    const criticalViolations = accessibilityScanResults.violations.filter(v => v.impact === 'critical')
    expect(criticalViolations).toHaveLength(0)
  })

  test('Watch page has no critical accessibility violations', async ({ page }) => {
    await page.goto('http://localhost:3000/watch')

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()

    const criticalViolations = accessibilityScanResults.violations.filter(v => v.impact === 'critical')
    expect(criticalViolations).toHaveLength(0)
  })

  test('Login page has proper form labels and ARIA', async ({ page }) => {
    await page.goto('http://localhost:3000/login')

    // Check email input has label
    const emailInput = page.locator('input[type="email"]')
    await expect(emailInput).toHaveAttribute('id')
    const emailLabel = page.locator('label[for="' + (await emailInput.getAttribute('id')) + '"]')
    await expect(emailLabel).toBeVisible()

    // Check password input has label
    const passwordInput = page.locator('input[type="password"]')
    await expect(passwordInput).toHaveAttribute('id')
    const passwordLabel = page.locator('label[for="' + (await passwordInput.getAttribute('id')) + '"]')
    await expect(passwordLabel).toBeVisible()

    // Check submit button has accessible name
    const submitButton = page.locator('button[type="submit"]')
    await expect(submitButton).toHaveText('Sign In')
  })

  test('Color contrast meets WCAG AA on all pages', async ({ page }) => {
    const pages = ['/', '/login', '/play', '/watch', '/stream', '/profile']

    for (const url of pages) {
      await page.goto(`http://localhost:3000${url}`)
      if (url === '/play') {
        await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })
      }

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2aa'])
        .include('html')
        .analyze()

      const contrastViolations = accessibilityScanResults.violations.filter(
        v => v.id === 'color-contrast'
      )

      expect(contrastViolations).toHaveLength(0)
    }
  })

  test('Keyboard navigation works on all interactive elements', async ({ page }) => {
    await page.goto('http://localhost:3000')

    // Tab through all focusable elements
    const focusableElements = await page.locator(
      'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ).all()

    for (const element of focusableElements) {
      await element.focus()
      const isFocused = await element.evaluate(el => el === document.activeElement)
      expect(isFocused).toBeTruthy()
    }
  })

  test('Focus indicators are visible', async ({ page }) => {
    await page.goto('http://localhost:3000/play')
    await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })

    // Check focus styles on interactive elements
    const buttons = page.locator('button')
    const count = await buttons.count()

    for (let i = 0; i < Math.min(count, 5); i++) {
      const button = buttons.nth(i)
      await button.focus()
      const focusStyles = await button.evaluate(el => {
        const styles = window.getComputedStyle(el)
        return {
          outline: styles.outline,
          outlineOffset: styles.outlineOffset,
          boxShadow: styles.boxShadow,
        }
      })

      // Should have visible focus indicator (outline, box-shadow, or outline-offset)
      const hasFocusIndicator =
        buttonStyles.outline !== 'none' ||
        buttonStyles.boxShadow !== 'none' ||
        buttonStyles.outlineOffset !== '0px'

      expect(hasFocusIndicator).toBeTruthy()
    }
  })

  test('ARIA landmarks present', async ({ page }) => {
    await page.goto('http://localhost:3000/play')
    await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })

    // Check for main landmark
    const main = page.locator('main')
    await expect(main).toHaveAttribute('role', 'main')

    // Check for navigation landmark
    const nav = page.locator('nav')
    await expect(nav).toHaveAttribute('role', 'navigation')

    // Check for header landmark
    const header = page.locator('header')
    await expect(header).toHaveAttribute('role', 'banner')
  })

  test('Images have alt text', async ({ page }) => {
    await page.goto('http://localhost:3000')

    const images = await page.locator('img').all()
    for (const img of images) {
      const alt = await img.getAttribute('alt')
      // Decorative images can have empty alt, but should have it
      expect(alt).not.toBeNull()
    }
  })

  test('Form inputs have proper ARIA attributes', async ({ page }) => {
    await page.goto('http://localhost:3000/login')

    const emailInput = page.locator('input[type="email"]')
    const passwordInput = page.locator('input[type="password"]')

    // Check autocomplete attributes
    await expect(emailInput).toHaveAttribute('autocomplete', 'email')
    await expect(passwordInput).toHaveAttribute('autocomplete', 'current-password')

    // Check required attributes
    await expect(emailInput).toHaveAttribute('required')
    await expect(passwordInput).toHaveAttribute('required')
  })

  test('Skip link works', async ({ page }) => {
    await page.goto('http://localhost:3000/play')
    await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })

    // Check for skip link
    const skipLink = page.locator('a[href="#main-content"]')
    await expect(skipLink).toBeVisible()

    // Click skip link and verify focus moves to main
    await skipLink.focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(100)

    const main = page.locator('main')
    const isFocused = await main.evaluate(el => el === document.activeElement)
    expect(isFocused).toBeTruthy()
  })
})