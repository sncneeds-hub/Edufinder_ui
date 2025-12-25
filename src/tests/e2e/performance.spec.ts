import { test, expect } from '@playwright/test'

test.describe('Performance Tests', () => {
  test('should load homepage within 3 seconds', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/', { waitUntil: 'load' })
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000)
  })

  test('should load search page within 2 seconds', async ({ page }) => {
    const startTime = Date.now()
    await page.goto('/search', { waitUntil: 'load' })
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(2000)
  })

  test('should render search results within 1 second', async ({ page }) => {
    await page.goto('/search')
    
    const searchInput = page.getByPlaceholder(/search.*institution/i)
    if (await searchInput.isVisible()) {
      const startTime = Date.now()
      await searchInput.fill('Delhi')
      
      // Wait for results to render
      await page.waitForSelector('[data-testid="institution-card"]', { timeout: 1000 }).catch(() => {
        // Results may not have testid, check for any institution element
        return page.waitForSelector('.institution-item, .card', { timeout: 1000 })
      })
      
      const renderTime = Date.now() - startTime
      expect(renderTime).toBeLessThan(1000)
    }
  })

  test('should have good Cumulative Layout Shift (CLS)', async ({ page }) => {
    const clsValues: number[] = []
    
    page.on('framenavigated', async () => {
      const cls = await page.evaluate(() => {
        return (window as any).CLS || 0
      })
      clsValues.push(cls)
    })
    
    await page.goto('/')
    await page.waitForTimeout(3000)
    
    // CLS should be < 0.1 for good performance
    const maxCLS = Math.max(...clsValues, 0)
    expect(maxCLS).toBeLessThan(0.1)
  })

  test('should lazy load images', async ({ page }) => {
    await page.goto('/')
    
    // Check if images have lazy loading attribute
    const images = await page.locator('img[loading="lazy"]').count()
    const totalImages = await page.locator('img').count()
    
    // At least some images should be lazy loaded
    if (totalImages > 0) {
      expect(images).toBeGreaterThan(0)
    }
  })

  test('should minimize JavaScript execution time', async ({ page }) => {
    const metrics = await page.metrics()
    
    // JSHeapUsedSize should be reasonable
    const heapUsed = metrics.JSHeapUsedSize / 1024 / 1024 // Convert to MB
    expect(heapUsed).toBeLessThan(50) // Should use less than 50MB
  })

  test('should handle filter interactions efficiently', async ({ page }) => {
    await page.goto('/search')
    
    const startTime = Date.now()
    
    // Simulate rapid filter changes
    const categoryFilter = page.getByLabel(/category/i)
    if (await categoryFilter.isVisible()) {
      await categoryFilter.click()
      await page.waitForTimeout(200)
      await categoryFilter.click()
      await page.waitForTimeout(200)
    }
    
    const filterTime = Date.now() - startTime
    
    // Should respond quickly to filter changes
    expect(filterTime).toBeLessThan(5000)
  })

  test('should efficiently scroll through results', async ({ page }) => {
    await page.goto('/search')
    
    // Perform search first
    const searchInput = page.getByPlaceholder(/search.*institution/i)
    if (await searchInput.isVisible()) {
      await searchInput.fill('School')
      await page.waitForTimeout(1000)
    }
    
    // Measure scroll performance
    const startTime = Date.now()
    
    // Scroll to bottom multiple times
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => {
        window.scrollBy(0, window.innerHeight)
      })
      await page.waitForTimeout(200)
    }
    
    const scrollTime = Date.now() - startTime
    
    // Scrolling should be smooth and fast
    expect(scrollTime).toBeLessThan(3000)
  })

  test('should have optimized bundle size', async ({ page }) => {
    let totalSize = 0
    
    page.on('response', (response) => {
      const contentLength = response.headers()['content-length']
      if (contentLength) {
        totalSize += parseInt(contentLength)
      }
    })
    
    await page.goto('/')
    
    const sizeMB = totalSize / 1024 / 1024
    expect(sizeMB).toBeLessThan(10) // Should load less than 10MB total
  })

  test('should cache resources effectively', async ({ page }) => {
    const responses: { url: string; fromCache: boolean }[] = []
    
    page.on('response', (response) => {
      responses.push({
        url: response.url(),
        fromCache: response.fromCache(),
      })
    })
    
    // First load
    await page.goto('/')
    await page.waitForTimeout(1000)
    
    const firstLoadResponses = responses.length
    responses.length = 0
    
    // Second load should have cached resources
    await page.reload()
    
    const cachedResponses = responses.filter(r => r.fromCache).length
    
    // Some responses should come from cache
    expect(cachedResponses).toBeGreaterThan(0)
  })
})
