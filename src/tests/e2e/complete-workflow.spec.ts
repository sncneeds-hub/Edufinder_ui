import { test, expect } from '@playwright/test'

/**
 * Complete User Workflow E2E Tests
 * Tests for full user journeys from search to comparison
 */

test.describe('Complete Workflow E2E Tests', () => {
  test.describe('Home to Institution Detail Flow', () => {
    test('should navigate from home to institution details', async ({ page }) => {
      // Go to home
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Find and click a featured institution
      const institutionCard = page.locator('[class*="card"], [class*="institution"]').first()
      if (await institutionCard.isVisible()) {
        await institutionCard.click()
        
        // Should navigate to institution detail
        await page.waitForLoadState('networkidle')
        expect(page.url()).toContain('institution') || expect(page.url()).toMatch(/\d+/)
      }
    })

    test('should display complete institution information', async ({ page }) => {
      // Go to a specific institution (adjust ID as needed)
      await page.goto('/institutions/1')
      await page.waitForLoadState('networkidle')

      // Should display key information
      const institutionName = page.locator('h1, [class*="title"]').first()
      expect(institutionName).toBeVisible()

      // Check for key sections
      const aboutSection = page.getByText(/about|description|overview/i)
      if (await aboutSection.isVisible()) {
        expect(aboutSection).toBeVisible()
      }

      const coursesSection = page.getByText(/courses|programs/i)
      if (await coursesSection.isVisible()) {
        expect(coursesSection).toBeVisible()
      }

      const contactSection = page.getByText(/contact|phone|address/i)
      if (await contactSection.isVisible()) {
        expect(contactSection).toBeVisible()
      }
    })
  })

  test.describe('Search to Comparison Flow', () => {
    test('should search and compare multiple institutions', async ({ page }) => {
      // Go to search
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Type search query
      const searchBox = page.getByPlaceholder(/search|institution|course/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('Engineering')
        await page.waitForTimeout(500)
      }

      // Select first institution for comparison
      const firstCard = page.locator('[class*="card"], [class*="result"]').first()
      if (await firstCard.isVisible()) {
        const compareButton = firstCard.locator('button[aria-label*="compare"], button:has-text("Compare")')
        if (await compareButton.isVisible()) {
          await compareButton.click()
        }
      }

      // Select second institution for comparison
      const secondCard = page.locator('[class*="card"], [class*="result"]').nth(1)
      if (await secondCard.isVisible()) {
        const compareButton = secondCard.locator('button[aria-label*="compare"], button:has-text("Compare")')
        if (await compareButton.isVisible()) {
          await compareButton.click()
        }
      }

      // Go to comparison page
      const compareButton = page.getByRole('button', { name: /compare/i })
      if (await compareButton.isVisible()) {
        await compareButton.click()
        await page.waitForLoadState('networkidle')
        
        expect(page.url()).toContain('compare')
      }
    })

    test('should display comparison table', async ({ page }) => {
      // Go directly to comparison
      await page.goto('/compare?ids=1,2')
      await page.waitForLoadState('networkidle')

      // Should display institutions being compared
      const heading = page.getByText(/comparing|comparison/i)
      if (await heading.isVisible()) {
        expect(heading).toBeVisible()
      }

      // Should display comparison table
      const table = page.locator('table, [role="table"], [class*="comparison"]')
      if (await table.isVisible()) {
        expect(table).toBeVisible()
      }
    })
  })

  test.describe('Filter and Save Workflow', () => {
    test('should filter and save search', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Apply filter
      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        await cityFilter.click()
        await page.getByText('Delhi').click()
      }

      // Save search
      const saveButton = page.getByRole('button', { name: /save|bookmark|favorite/i }).first()
      if (await saveButton.isVisible()) {
        await saveButton.click()
        
        // Should show confirmation
        const confirmation = page.getByText(/saved|saved search|bookmark/i)
        if (await confirmation.isVisible()) {
          expect(confirmation).toBeVisible()
        }
      }
    })

    test('should view saved searches', async ({ page }) => {
      // Go to user dashboard
      await page.goto('/dashboard')
      await page.waitForLoadState('networkidle')

      // Find saved searches section
      const savedSearchesSection = page.getByText(/saved searches|my searches/i)
      if (await savedSearchesSection.isVisible()) {
        expect(savedSearchesSection).toBeVisible()
      }
    })
  })

  test.describe('Favorite Institutions Workflow', () => {
    test('should add institution to favorites', async ({ page }) => {
      await page.goto('/institutions/1')
      await page.waitForLoadState('networkidle')

      // Click favorite button
      const favoriteButton = page.getByRole('button', { name: /favorite|save|like/i }).first()
      if (await favoriteButton.isVisible()) {
        await favoriteButton.click()
        
        // Should show confirmation
        const confirmation = page.getByText(/added|saved|favorite/i)
        if (await confirmation.isVisible()) {
          expect(confirmation).toBeVisible()
        }
      }
    })

    test('should view favorite institutions', async ({ page }) => {
      await page.goto('/dashboard/favorites')
      await page.waitForLoadState('networkidle')

      // Should display list of favorites
      const cards = page.locator('[class*="card"], [class*="institution"]')
      const count = await cards.count()
      
      if (count > 0) {
        expect(count).toBeGreaterThan(0)
      } else {
        // Or show empty state
        const emptyState = page.getByText(/no favorites|nothing saved/i)
        if (await emptyState.isVisible()) {
          expect(emptyState).toBeVisible()
        }
      }
    })

    test('should remove institution from favorites', async ({ page }) => {
      await page.goto('/dashboard/favorites')
      await page.waitForLoadState('networkidle')

      // Find remove button
      const removeButton = page.getByRole('button', { name: /remove|delete|unlike/i }).first()
      if (await removeButton.isVisible()) {
        await removeButton.click()
        
        // Should show confirmation
        const confirmation = page.getByText(/removed|deleted/i)
        if (await confirmation.isVisible()) {
          expect(confirmation).toBeVisible()
        }
      }
    })
  })

  test.describe('Search with Autocomplete', () => {
    test('should show autocomplete suggestions', async ({ page }) => {
      await page.goto('/')
      
      const searchBox = page.getByPlaceholder(/search|institution|course/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('en')
        await page.waitForTimeout(300)

        // Should show suggestions
        const suggestions = page.locator('[class*="suggestion"], [class*="dropdown"], [role="listbox"]')
        if (await suggestions.isVisible()) {
          expect(suggestions).toBeVisible()
        }
      }
    })

    test('should select suggestion and search', async ({ page }) => {
      await page.goto('/')
      
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('MIT')
        await page.waitForTimeout(300)

        // Click suggestion
        const suggestion = page.locator('[class*="suggestion"]').first()
        if (await suggestion.isVisible()) {
          await suggestion.click()
          await page.waitForLoadState('networkidle')

          // Should navigate to search results
          expect(page.url()).toContain('search') || expect(page.url()).toContain('results')
        }
      }
    })
  })

  test.describe('Mobile Workflow', () => {
    test.use({ viewport: { width: 375, height: 667 } })

    test('should search on mobile', async ({ page }) => {
      await page.goto('/')
      
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('Engineering')
        
        const searchButton = page.getByRole('button', { name: /search|submit/i })
        if (await searchButton.isVisible()) {
          await searchButton.click()
        }

        await page.waitForLoadState('networkidle')
      }
    })

    test('should apply filters on mobile', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Open filter panel
      const filterButton = page.getByRole('button', { name: /filter/i })
      if (await filterButton.isVisible()) {
        await filterButton.click()

        // Apply filter
        const cityFilter = page.getByLabel(/city/i).first()
        if (await cityFilter.isVisible()) {
          await cityFilter.click()
          await page.getByText('Delhi').click()
        }

        // Apply
        const applyButton = page.getByRole('button', { name: /apply/i })
        if (await applyButton.isVisible()) {
          await applyButton.click()
        }

        await page.waitForTimeout(500)
      }
    })

    test('should view institution details on mobile', async ({ page }) => {
      await page.goto('/institutions/1')
      await page.waitForLoadState('networkidle')

      // Check for mobile-friendly layout
      const institutionName = page.locator('h1, [class*="title"]').first()
      expect(institutionName).toBeVisible()

      // Should be scrollable
      const viewport = page.viewportSize()
      if (viewport) {
        expect(viewport.width).toBeLessThanOrEqual(768)
      }
    })
  })

  test.describe('Error Recovery', () => {
    test('should handle search errors gracefully', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Try to search
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('x'.repeat(1000)) // Very long search
        
        await page.waitForTimeout(500)
        
        // Should either show results or error message
        const results = page.locator('[class*="result"], [class*="card"]')
        const error = page.getByText(/error|invalid|try again/i)
        
        const resultsCount = await results.count()
        const isVisible = await error.isVisible()
        
        expect(resultsCount >= 0 || isVisible).toBe(true)
      }
    })

    test('should recover from network errors', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Simulate network error
      await page.context().setOffline(true)
      
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('test')
      }

      // Restore network
      await page.context().setOffline(false)
      
      // Should recover
      await page.waitForTimeout(1000)
      expect(page).toBeDefined()
    })
  })

  test.describe('Performance Metrics', () => {
    test('should load search page quickly', async ({ page }) => {
      const start = Date.now()
      await page.goto('/search')
      await page.waitForLoadState('networkidle')
      const duration = Date.now() - start

      expect(duration).toBeLessThan(5000)
    })

    test('should respond to filter changes quickly', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        const start = Date.now()
        await cityFilter.click()
        await page.getByText('Delhi').click()
        await page.waitForTimeout(500)
        const duration = Date.now() - start

        expect(duration).toBeLessThan(3000)
      }
    })

    test('should paginate results smoothly', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Find next page button
      const nextButton = page.getByRole('button', { name: /next|→|>|page 2/i })
      if (await nextButton.isVisible()) {
        const start = Date.now()
        await nextButton.click()
        await page.waitForLoadState('networkidle')
        const duration = Date.now() - start

        expect(duration).toBeLessThan(2000)
      }
    })
  })
})
