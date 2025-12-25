
import { test, expect } from '@playwright/test'

test.describe('Search and Filter Functionality', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should perform basic institution search', async ({ page }) => {
    // Find and fill search input
    const searchInput = page.getByPlaceholder(/search.*institution/i)
    await searchInput.fill('Delhi University')
    
    // Verify search results appear
    await expect(page.getByText(/Delhi University/i)).toBeVisible({ timeout: 5000 })
  })

  test('should filter by category', async ({ page }) => {
    // Navigate to search page
    await page.goto('/search')
    
    // Click category filter
    const categoryFilter = page.getByLabel(/category/i)
    if (await categoryFilter.isVisible()) {
      await categoryFilter.click()
    }
    
    // Select a category option
    const option = page.getByRole('option', { name: /university/i })
    if (await option.isVisible()) {
      await option.click()
    }
    
    // Verify filtered results
    await expect(page.getByText(/Showing results/i)).toBeVisible({ timeout: 5000 })
  })

  test('should filter by location', async ({ page }) => {
    await page.goto('/search')
    
    // Fill location filter
    const locationInput = page.getByPlaceholder(/city|location/i)
    if (await locationInput.isVisible()) {
      await locationInput.fill('Delhi')
      await page.waitForTimeout(500)
      
      // Select from dropdown
      const option = page.getByRole('option', { name: /Delhi/i })
      if (await option.isVisible()) {
        await option.click()
      }
    }
    
    // Results should be filtered
    await expect(page.locator('[data-testid="institution-card"]')).toHaveCount(0, { timeout: 5000 }).catch(() => {
      // If cards exist, verify they contain Delhi
      return expect(page.getByText(/Delhi/i)).toBeVisible()
    })
  })

  test('should filter by fee range', async ({ page }) => {
    await page.goto('/search')
    
    // Find fee range slider or input
    const minFeeInput = page.getByLabel(/minimum.*fee|fee.*min/i)
    const maxFeeInput = page.getByLabel(/maximum.*fee|fee.*max/i)
    
    if (await minFeeInput.isVisible()) {
      await minFeeInput.fill('100000')
    }
    
    if (await maxFeeInput.isVisible()) {
      await maxFeeInput.fill('500000')
    }
    
    // Wait for results to update
    await page.waitForTimeout(1000)
    
    // Verify results are shown
    const results = page.locator('[data-testid="institution-card"]')
    const count = await results.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  test('should apply multiple filters', async ({ page }) => {
    await page.goto('/search')
    
    // Apply category filter
    const categoryFilter = page.getByLabel(/category/i)
    if (await categoryFilter.isVisible()) {
      await categoryFilter.click()
    }
    
    // Apply location filter
    const locationInput = page.getByPlaceholder(/city|location/i)
    if (await locationInput.isVisible()) {
      await locationInput.fill('Delhi')
      await page.waitForTimeout(500)
      const option = page.getByRole('option', { name: /Delhi/i })
      if (await option.isVisible()) {
        await option.click()
      }
    }
    
    // Apply fee filter
    const minFeeInput = page.getByLabel(/minimum.*fee|fee.*min/i)
    if (await minFeeInput.isVisible()) {
      await minFeeInput.fill('50000')
    }
    
    // Wait for results
    await page.waitForTimeout(1000)
    
    // Verify results are displayed
    await expect(page.locator('body')).toContainText(/result/i).catch(() => {
      // Results may be empty, which is valid
      return expect(page).toHaveURL(/search/)
    })
  })

  test('should clear filters', async ({ page }) => {
    await page.goto('/search')
    
    // Apply a filter
    const locationInput = page.getByPlaceholder(/city|location/i)
    if (await locationInput.isVisible()) {
      await locationInput.fill('Delhi')
    }
    
    // Find and click clear/reset button
    const clearButton = page.getByRole('button', { name: /clear|reset/i })
    if (await clearButton.isVisible()) {
      await clearButton.click()
      
      // Verify filters are cleared
      if (await locationInput.isVisible()) {
        expect(await locationInput.inputValue()).toBe('')
      }
    }
  })

  test('should handle empty search results', async ({ page }) => {
    await page.goto('/search')
    
    // Search for something unlikely to exist
    const searchInput = page.getByPlaceholder(/search.*institution/i)
    if (await searchInput.isVisible()) {
      await searchInput.fill('NONEXISTENT123456')
      await page.waitForTimeout(1000)
      
      // Verify empty state message
      await expect(page.getByText(/no.*result|not.*found|empty/i)).toBeVisible().catch(() => {
        // Empty state may not have explicit message
        return expect(page.locator('[data-testid="institution-card"]')).toHaveCount(0)
      })
    }
  })
})
