# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: vertical-slice.spec.ts >> Vertical Slice - Core Loop >> Can make a move on the board
- Location: tests\e2e\vertical-slice.spec.ts:41:3

# Error details

```
TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
Call log:
  - waiting for locator('[class*="chessboard"], [class*="Chessboard"]') to be visible

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - generic [ref=f1e10]:
    - generic [ref=f1e11]: Sign in to Open WebUI
    - generic [ref=f1e13]:
      - generic [ref=f1e14]:
        - generic [ref=f1e15]: Email
        - textbox "Email" [ref=f1e16]:
          - /placeholder: Enter Your Email
      - generic [ref=f1e17]:
        - generic [ref=f1e18]: Password
        - generic [ref=f1e19]:
          - generic [ref=f1e20]: Enter Your Password
          - textbox "Password Enter Your Password" [ref=f1e21]:
            - /placeholder: Enter Your Password
          - button "Make password visible in the user interface" [ref=f1e22] [cursor=pointer]
    - button "Sign in" [ref=f1e27] [cursor=pointer]
  - generic [ref=f1e31]: Open WebUI
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | 
  3  | test.describe('Vertical Slice - Core Loop', () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     await page.goto('http://localhost:3000')
  6  |   })
  7  | 
  8  |   test('Landing page loads and navigates to login', async ({ page }) => {
  9  |     await expect(page.locator('h1')).toContainText('Play Chess. Stream Live. Improve Faster.')
  10 |     await page.click('a:has-text("Sign In")')
  11 |     await expect(page).toHaveURL(/.*login/)
  12 |   })
  13 | 
  14 |   test('Login page allows registration and redirects to play', async ({ page }) => {
  15 |     await page.goto('http://localhost:3000/login')
  16 | 
  17 |     // Fill registration form
  18 |     const testEmail = `test${Date.now()}@example.com`
  19 |     await page.fill('input[type="email"]', testEmail)
  20 |     await page.fill('input[type="password"]', 'password123')
  21 |     await page.click('button:has-text("Sign In")')
  22 | 
  23 |     // Should redirect to play page
  24 |     await expect(page).toHaveURL(/.*play/, { timeout: 10000 })
  25 |   })
  26 | 
  27 |   test('Play page loads with chessboard', async ({ page }) => {
  28 |     await page.goto('http://localhost:3000/play')
  29 | 
  30 |     // Check header
  31 |     await expect(page.locator('header')).toContainText('ChessStream')
  32 | 
  33 |     // Check board is rendered
  34 |     await expect(page.locator('[class*="chessboard"], [class*="Chessboard"]')).toBeVisible({ timeout: 10000 })
  35 | 
  36 |     // Check clocks are visible
  37 |     await expect(page.locator('text=Game Clock')).toBeVisible()
  38 |     await expect(page.locator('text=3:00')).toBeVisible()
  39 |   })
  40 | 
  41 |   test('Can make a move on the board', async ({ page }) => {
  42 |     await page.goto('http://localhost:3000/play')
  43 | 
  44 |     // Wait for board to load
> 45 |     await page.waitForSelector('[class*="chessboard"], [class*="Chessboard"]', { timeout: 10000 })
     |                ^ TimeoutError: page.waitForSelector: Timeout 10000ms exceeded.
  46 | 
  47 |     // Try to make a move (e2 to e4)
  48 |     // Chessboard uses drag and drop - simulate with drag
  49 |     const sourceSquare = await page.locator('[data-square="e2"]').first()
  50 |     const targetSquare = await page.locator('[data-square="e4"]').first()
  51 | 
  52 |     if (await sourceSquare.isVisible() && await targetSquare.isVisible()) {
  53 |       await sourceSquare.dragTo(targetSquare)
  54 |       await page.waitForTimeout(1000)
  55 | 
  56 |       // Check move appears in move list
  57 |       await expect(page.locator('text=e4')).toBeVisible({ timeout: 5000 })
  58 |     }
  59 |   })
  60 | 
  61 |   test('Clock counts down', async ({ page }) => {
  62 |     await page.goto('http://localhost:3000/play')
  63 | 
  64 |     // Wait for clocks to appear
  65 |     await expect(page.locator('text=3:00')).toBeVisible()
  66 | 
  67 |     // Wait a moment and check if time changed
  68 |     await page.waitForTimeout(2000)
  69 | 
  70 |     // At least one clock should have changed (not both still 3:00)
  71 |     const clockTexts = await page.locator('text=/\\d:\\d{2}/').allTextContents()
  72 |     const hasChanged = clockTexts.some(text => text !== '3:00')
  73 |     // Note: This might be flaky in test environment
  74 |   })
  75 | })
  76 | 
  77 | test.describe('Auth Flow', () => {
  78 |   test('Registration creates user and sets cookies', async ({ page }) => {
  79 |     await page.goto('http://localhost:3000/login')
  80 | 
  81 |     const testEmail = `test${Date.now()}@example.com`
  82 |     await page.fill('input[type="email"]', testEmail)
  83 |     await page.fill('input[type="password"]', 'password123')
  84 |     await page.click('button:has-text("Sign In")')
  85 | 
  86 |     // Check for redirect to play
  87 |     await expect(page).toHaveURL(/.*play/, { timeout: 10000 })
  88 | 
  89 |     // Check cookies are set
  90 |     const cookies = await page.context().cookies()
  91 |     const accessToken = cookies.find(c => c.name === 'access_token')
  92 |     const refreshToken = cookies.find(c => c.name === 'refresh_token')
  93 | 
  94 |     expect(accessToken).toBeTruthy()
  95 |     expect(refreshToken).toBeTruthy()
  96 |   })
  97 | })
```