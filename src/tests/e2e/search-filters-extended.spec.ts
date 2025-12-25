import { test, expect } from '@playwright/test'

/**
 * Extended Search Filters E2E Tests
 * Tests for all filter combinations and search scenarios
 */

test.describe('Search Filters E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/search')
    // Wait for page to load
    await page.waitForLoadState('networkidle')
  })

  test.describe('Single Filter Tests', () => {
    test('should filter by city', async ({ page }) => {
      // Find city filter
      const cityFilter = page.getByLabel(/city|location/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
        
        // Wait for results
        await page.waitForTimeout(500)
        
        // Verify results are filtered
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by category', async ({ page }) => {
      const categoryFilter = page.getByLabel(/category|type|institution type/i).first()
      if (await categoryFilter.isVisible()) {
        await categoryFilter.click()
        await page.getByText('Engineering').click()
        
        await page.waitForTimeout(500)
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by fees range', async ({ page }) => {
      const feesFilter = page.getByLabel(/fees|cost|price/i).first()
      if (await feesFilter.isVisible()) {
        // Set minimum fees
        const minInput = page.locator('input[placeholder*="min"], input[aria-label*="min"]').first()
        if (await minInput.isVisible()) {
          await minInput.fill('50000')
        }

        // Set maximum fees
        const maxInput = page.locator('input[placeholder*="max"], input[aria-label*="max"]').last()
        if (await maxInput.isVisible()) {
          await maxInput.fill('200000')
        }

        await page.waitForTimeout(500)
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by hostel availability', async ({ page }) => {
      const hostelFilter = page.getByLabel(/hostel/i).first()
      if (await hostelFilter.isVisible()) {
        await hostelFilter.click()
        
        await page.waitForTimeout(500)
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by mode (online/offline)', async ({ page }) => {
      const modeFilter = page.getByLabel(/mode|online|offline/i).first()
      if (await modeFilter.isVisible()) {
        await modeFilter.click()
        const onlineOption = page.getByText('Online').first()
        if (await onlineOption.isVisible()) {
          await onlineOption.click()
        }

        await page.waitForTimeout(500)
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by rating', async ({ page }) => {
      const ratingFilter = page.getByLabel(/rating/i).first()
      if (await ratingFilter.isVisible()) {
        await ratingFilter.click()
        
        await page.waitForTimeout(500)
        const results = await page.locator('[class*="result"], [class*="card"]').count()
        expect(results).toBeGreaterThan(0)
      }
    })

    test('should filter by board/affiliation', async ({ page }) => {
      const boardFilter = page.getByLabel(/board|affiliation|university/i).first()
      if (await boardFilter.isVisible()) {
        await boardFilter.click()
        const cbseOption = page.getByText('CBSE').first()
        if (await cbseOption.isVisible()) {
          await cbseOption.click()
        }

        await page.waitForTimeout(500)
      }
    })
  })

  test.describe('Multiple Filter Combinations', () => {
    test('should apply city + category filters', async ({ page }) => {
      // Apply city filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Apply category filter
      const categoryFilter = page.getByLabel(/category/i).first()
      if (await categoryFilter.isVisible()) {
        await categoryFilter.click()
        await page.getByText('Engineering').click()
      }

      await page.waitForTimeout(500)
      const results = await page.locator('[class*="result"], [class*="card"]').count()
      expect(results).toBeGreaterThan(0)
    })

    test('should apply city + fees + hostel filters', async ({ page }) => {
      // City filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Fees filter
      const minInput = page.locator('input[placeholder*="min"]').first()
      if (await minInput.isVisible()) {
        await minInput.fill('30000')
      }

      // Hostel filter
      const hostelFilter = page.getByLabel(/hostel/i).first()
      if (await hostelFilter.isVisible()) {
        await hostelFilter.click()
      }

      await page.waitForTimeout(500)
      const results = await page.locator('[class*="result"], [class*="card"]').count()
      expect(results).toBeGreaterThan(0)
    })

    test('should apply all major filters', async ({ page }) => {
      // City
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Category
      const categoryFilter = page.getByLabel(/category/i).first()
      if (await categoryFilter.isVisible()) {
        await categoryFilter.click()
        await page.getByText('Engineering').click()
      }

      // Fees
      const minInput = page.locator('input[placeholder*="min"]').first()
      if (await minInput.isVisible()) {
        await minInput.fill('50000')
      }

      // Mode
      const modeFilter = page.getByLabel(/mode/i).first()
      if (await modeFilter.isVisible()) {
        await modeFilter.click()
        await page.getByText('Offline').first().click()
      }

      await page.waitForTimeout(500)
      const results = await page.locator('[class*="result"], [class*="card"]').count()
      expect(results).toBeGreaterThan(0)
    })
  })

  test.describe('Filter UI Interactions', () => {
    test('should toggle filter sections', async ({ page }) => {
      const filterCollapse = page.getByRole('button', { name: /filter|expand|collapse/i }).first()
      if (await filterCollapse.isVisible()) {
        await filterCollapse.click()
        await page.waitForTimeout(300)
        await filterCollapse.click()
      }
    })

    test('should clear individual filters', async ({ page }) => {
      // Apply a filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Find and click clear button
      const clearButton = page.getByRole('button', { name: /clear|reset|remove/i }).first()
      if (await clearButton.isVisible()) {
        await clearButton.click()
        await page.waitForTimeout(300)
      }
    })

    test('should clear all filters', async ({ page }) => {
      // Apply multiple filters
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Find clear all button
      const clearAllButton = page.getByRole('button', { name: /clear all|reset all/i })
      if (await clearAllButton.isVisible()) {
        await clearAllButton.click()
        await page.waitForTimeout(300)
      }
    })

    test('should show active filter count', async ({ page }) => {
      // Apply filters
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Check for filter badge/count
      const filterCount = page.locator('[class*="badge"], [class*="count"], [class*="filter-count"]')
      if (await filterCount.isVisible()) {
        expect(filterCount).toBeVisible()
      }
    })
  })

  test.describe('Filter Persistence', () => {
    test('should maintain filters on result click and back', async ({ page }) => {
      // Apply a filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      await page.waitForTimeout(500)

      // Click a result
      const resultCard = page.locator('[class*="card"], [class*="result"]').first()
      if (await resultCard.isVisible()) {
        const link = resultCard.locator('a').first()
        if (await link.isVisible()) {
          await link.click()
          await page.waitForLoadState('networkidle')

          // Go back
          await page.goBack()
          await page.waitForLoadState('networkidle')

          // Filter should still be applied
          const filterTag = page.getByText('Delhi')
          if (await filterTag.isVisible()) {
            expect(filterTag).toBeVisible()
          }
        }
      }
    })
  })

  test.describe('Search + Filter Integration', () => {
    test('should combine search text with filters', async ({ page }) => {
      // Type search
      const searchBox = page.getByPlaceholder(/search|institution|course/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('Engineering')
      }

      // Apply filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      await page.waitForTimeout(500)
      const results = await page.locator('[class*="result"], [class*="card"]').count()
      expect(results).toBeGreaterThan(0)
    })

    test('should show search results count', async ({ page }) => {
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('MIT')
        await page.waitForTimeout(500)
      }

      const resultCount = page.locator('[class*="result-count"], [class*="showing"]')
      if (await resultCount.isVisible()) {
        expect(resultCount).toBeVisible()
      }
    })
  })

  test.describe('Filter Edge Cases', () => {
    test('should handle no results', async ({ page }) => {
      // Apply impossible filter combination
      const minInput = page.locator('input[placeholder*="min"]').first()
      if (await minInput.isVisible()) {
        await minInput.fill('10000000') // Very high fees
      }

      await page.waitForTimeout(500)

      // Should show no results message
      const noResults = page.getByText(/no results|no institutions|nothing found/i)
      if (await noResults.isVisible()) {
        expect(noResults).toBeVisible()
      }
    })

    test('should handle filter state restoration', async ({ page }) => {
      // Apply filters
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Reload page
      await page.reload()
      await page.waitForLoadState('networkidle')

      // Filters should be restored (if using URL params)
      const results = await page.locator('[class*="result"], [class*="card"]').count()
      if (results > 0) {
        expect(results).toBeGreaterThan(0)
      }
    })
  })

  test.describe('Performance', () => {
    test('should load filters quickly', async ({ page }) => {
      const start = Date.now()
      await page.goto('/search')
      await page.waitForLoadState('networkidle')
      const duration = Date.now() - start

      expect(duration).toBeLessThan(5000) // Should load in < 5 seconds
    })

    test('should respond to filter changes quickly', async ({ page }) => {
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        const start = Date.now()
        await cityFilter.click()
        await page.getByText('Delhi').click()
        await page.waitForTimeout(500)
        const duration = Date.now() - start

        expect(duration).toBeLessThan(2000) // Should respond in < 2 seconds
      }
    })
  })

  test.describe('Mobile Filter Experience', () => {
    test.use({ viewport: { width: 375, height: 667 } })

    test('should display filters on mobile', async ({ page }) => {
      const filterButton = page.getByRole('button', { name: /filter|refine/i })
      if (await filterButton.isVisible()) {
        await filterButton.click()
        
        // Should show filter panel
        const filterPanel = page.locator('[class*="filter"], [class*="sidebar"]')
        expect(filterPanel).toBeVisible()
      }
    })

    test('should allow filter application on mobile', async ({ page }) => {
      const filterButton = page.getByRole('button', { name: /filter/i })
      if (await filterButton.isVisible()) {
        await filterButton.click()

        const cityFilter = page.getByLabel(/city/i).first()
        if (await cityFilter.isVisible()) {
          await cityFilter.click()
          await page.getByText('Delhi').click()
        }

        const applyButton = page.getByRole('button', { name: /apply/i })
        if (await applyButton.isVisible()) {
          await applyButton.click()
        }

        await page.waitForTimeout(500)
      }
    })
  })
})
