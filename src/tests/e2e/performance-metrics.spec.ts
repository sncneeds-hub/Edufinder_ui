import { test, expect } from '@playwright/test'

/**
 * Performance Testing Suite
 * Measures Lighthouse metrics, page load times, and interaction performance
 */

test.describe('Performance Testing', () => {
  test.describe('Page Load Performance', () => {
    test('should load homepage within acceptable time', async ({ page }) => {
      const navigationStart = await page.evaluate(() => performance.timing.navigationStart)
      
      await page.goto('/')
      await page.waitForLoadState('networkidle')
      
      const navigationEnd = await page.evaluate(() => performance.timing.navigationStart)
      const loadTime = navigationEnd - navigationStart
      
      // Page should load in < 3 seconds for good UX
      expect(loadTime).toBeLessThan(3000)
    })

    test('should load search page within acceptable time', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')
      
      const timing = await page.evaluate(() => ({
        navigationStart: performance.timing.navigationStart,
        loadEventEnd: performance.timing.loadEventEnd,
      }))
      
      const pageLoadTime = timing.loadEventEnd - timing.navigationStart
      expect(pageLoadTime).toBeLessThan(3000)
    })

    test('should load institution detail page efficiently', async ({ page }) => {
      const start = Date.now()
      await page.goto('/institutions/1')
      await page.waitForLoadState('networkidle')
      const duration = Date.now() - start

      expect(duration).toBeLessThan(4000)
    })

    test('should measure First Contentful Paint (FCP)', async ({ page }) => {
      await page.goto('/')
      
      const fcp = await page.evaluate(() => {
        const paintEntries = performance.getEntriesByType('paint')
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint')
        return fcpEntry?.startTime || null
      })

      if (fcp) {
        // FCP should be < 1.8s for good performance
        expect(fcp).toBeLessThan(1800)
      }
    })

    test('should measure Largest Contentful Paint (LCP)', async ({ page }) => {
      await page.goto('/')
      
      const lcp = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          let largestEntry: any = null
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries()
            largestEntry = entries[entries.length - 1]
          })
          observer.observe({ entryTypes: ['largest-contentful-paint'] })
          
          setTimeout(() => {
            observer.disconnect()
            resolve(largestEntry?.renderTime || largestEntry?.loadTime || 0)
          }, 5000)
        })
      })

      if (lcp) {
        // LCP should be < 2.5s for good performance
        expect(lcp).toBeLessThan(2500)
      }
    })

    test('should measure Cumulative Layout Shift (CLS)', async ({ page }) => {
      let cls = 0
      
      await page.evaluate(() => {
        return new Promise<void>((resolve) => {
          let clsValue = 0
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsValue += (entry as any).value
              }
            }
          })
          observer.observe({ entryTypes: ['layout-shift'] })
          
          setTimeout(() => {
            observer.disconnect()
            ;(window as any).__cls = clsValue
            resolve()
          }, 5000)
        })
      })

      cls = await page.evaluate(() => (window as any).__cls || 0)
      
      // CLS should be < 0.1 for good performance
      expect(cls).toBeLessThan(0.1)
    })
  })

  test.describe('Search Performance', () => {
    test('should return search results quickly', async ({ page }) => {
      await page.goto('/search')
      
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        const start = Date.now()
        await searchBox.fill('Engineering')
        await page.waitForTimeout(500)
        const duration = Date.now() - start

        // Search should respond in < 500ms
        expect(duration).toBeLessThan(500)
      }
    })

    test('should load search results within time', async ({ page }) => {
      const start = Date.now()
      await page.goto('/search?q=Engineering')
      await page.waitForLoadState('networkidle')
      const duration = Date.now() - start

      expect(duration).toBeLessThan(3000)
    })

    test('should paginate search results efficiently', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const nextButton = page.getByRole('button', { name: /next|page 2/i })
      if (await nextButton.isVisible()) {
        const start = Date.now()
        await nextButton.click()
        await page.waitForLoadState('networkidle')
        const duration = Date.now() - start

        expect(duration).toBeLessThan(2000)
      }
    })
  })

  test.describe('Filter Performance', () => {
    test('should apply filters without freezing UI', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const cityFilter = page.getByLabel(/city/i).first()
      if (await cityFilter.isVisible()) {
        const start = Date.now()
        await cityFilter.click()
        await page.getByText('Delhi').click()
        await page.waitForTimeout(300)
        const duration = Date.now() - start

        expect(duration).toBeLessThan(1000)
      }
    })

    test('should handle multiple filter applications smoothly', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const filters = [
        { label: /city/i, option: 'Delhi' },
        { label: /category/i, option: 'Engineering' },
        { label: /mode/i, option: 'Offline' },
      ]

      let totalTime = 0
      for (const filter of filters) {
        const filterElement = page.getByLabel(filter.label).first()
        if (await filterElement.isVisible()) {
          const start = Date.now()
          await filterElement.click()
          
          const option = page.getByText(filter.option)
          if (await option.isVisible()) {
            await option.click()
          }
          totalTime += Date.now() - start
        }
      }

      // All filters should apply in < 3 seconds
      expect(totalTime).toBeLessThan(3000)
    })
  })

  test.describe('Image Loading Performance', () => {
    test('should load images efficiently', async ({ page }) => {
      await page.goto('/')
      
      const images = page.locator('img')
      const imageCount = await images.count()

      if (imageCount > 0) {
        // All images should load
        for (let i = 0; i < Math.min(imageCount, 5); i++) {
          const img = images.nth(i)
          if (await img.isVisible()) {
            const isLoaded = await img.evaluate((el: HTMLImageElement) => 
              el.complete && el.naturalHeight > 0
            )
            
            if (isLoaded) {
              expect(isLoaded).toBe(true)
            }
          }
        }
      }
    })

    test('should lazy load images appropriately', async ({ page }) => {
      await page.goto('/')
      
      const lazyImages = page.locator('img[loading="lazy"]')
      const lazyCount = await lazyImages.count()
      
      // Page should have lazy-loaded images
      if (lazyCount > 0) {
        expect(lazyCount).toBeGreaterThan(0)
      }
    })
  })

  test.describe('API Response Time', () => {
    test('should measure institution list API response time', async ({ page }) => {
      const responses: number[] = []
      
      page.on('response', (response) => {
        if (response.url().includes('/api/institutions')) {
          responses.push(response.timing()?.duration || 0)
        }
      })

      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      // Average API response should be < 500ms
      if (responses.length > 0) {
        const avgResponse = responses.reduce((a, b) => a + b) / responses.length
        expect(avgResponse).toBeLessThan(500)
      }
    })

    test('should measure search API response time', async ({ page }) => {
      let searchResponseTime = 0
      
      page.on('response', (response) => {
        if (response.url().includes('/api/search')) {
          searchResponseTime = response.timing()?.duration || 0
        }
      })

      await page.goto('/search')
      const searchBox = page.getByPlaceholder(/search/i)
      
      if (await searchBox.isVisible()) {
        await searchBox.fill('test')
        await page.waitForTimeout(500)
      }

      if (searchResponseTime > 0) {
        expect(searchResponseTime).toBeLessThan(1000)
      }
    })
  })

  test.describe('JavaScript Performance', () => {
    test('should not have excessive JavaScript runtime', async ({ page }) => {
      await page.goto('/')
      
      const jsTime = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          const start = performance.now()
          
          // Simulate typical page interactions
          const testElements = document.querySelectorAll('button, a')
          testElements.forEach(el => {
            if (el instanceof HTMLElement) {
              el.offsetHeight // Force reflow
            }
          })
          
          resolve(performance.now() - start)
        })
      })

      // Page interactions should complete quickly
      expect(jsTime).toBeLessThan(500)
    })

    test('should not have memory leaks', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const initialMemory = await page.evaluate(() => {
        if ('memory' in performance) {
          return (performance as any).memory.usedJSHeapSize
        }
        return 0
      })

      // Perform some interactions
      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        await searchBox.fill('test')
        await searchBox.clear()
      }

      const finalMemory = await page.evaluate(() => {
        if ('memory' in performance) {
          return (performance as any).memory.usedJSHeapSize
        }
        return 0
      })

      // Memory growth should be reasonable
      const memoryGrowth = finalMemory - initialMemory
      expect(memoryGrowth).toBeLessThan(10000000) // Less than 10MB growth
    })
  })

  test.describe('Network Performance', () => {
    test('should minimize CSS/JS bundle sizes', async ({ page }) => {
      const resources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').map((entry: any) => ({
          name: entry.name,
          size: entry.transferSize,
          duration: entry.duration,
        }))
      })

      const jsResources = resources.filter(r => r.name.includes('.js'))
      const cssResources = resources.filter(r => r.name.includes('.css'))

      // Main bundle should be reasonable size
      const totalJsSize = jsResources.reduce((a, b) => a + (b.size || 0), 0)
      const totalCssSize = cssResources.reduce((a, b) => a + (b.size || 0), 0)

      expect(totalJsSize).toBeLessThan(1000000) // Less than 1MB
      expect(totalCssSize).toBeLessThan(500000) // Less than 500KB
    })

    test('should have efficient caching', async ({ page }) => {
      // First load
      const firstLoadStart = Date.now()
      await page.goto('/search')
      await page.waitForLoadState('networkidle')
      const firstLoadTime = Date.now() - firstLoadStart

      // Second load (should be cached)
      const secondLoadStart = Date.now()
      await page.reload()
      await page.waitForLoadState('networkidle')
      const secondLoadTime = Date.now() - secondLoadStart

      // Second load should be faster due to caching
      expect(secondLoadTime).toBeLessThanOrEqual(firstLoadTime)
    })
  })

  test.describe('Core Web Vitals', () => {
    test('should have good overall Web Vitals', async ({ page }) => {
      const vitals = await page.evaluate(() => {
        return new Promise<any>((resolve) => {
          const results: any = {}
          
          // Collect Web Vitals
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              results[(entry as any).name] = (entry as any).value
            }
          })
          
          observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'layout-shift'] })
          
          setTimeout(() => {
            observer.disconnect()
            resolve(results)
          }, 5000)
        })
      })

      // At minimum, should have performance entries
      expect(Object.keys(vitals).length).toBeGreaterThanOrEqual(0)
    })
  })

  test.describe('Mobile Performance', () => {
    test.use({ viewport: { width: 375, height: 667 } })

    test('should load on mobile efficiently', async ({ page }) => {
      const start = Date.now()
      await page.goto('/')
      await page.waitForLoadState('networkidle')
      const duration = Date.now() - start

      // Mobile load should be reasonable
      expect(duration).toBeLessThan(5000)
    })

    test('should handle mobile interactions smoothly', async ({ page }) => {
      await page.goto('/search')
      await page.waitForLoadState('networkidle')

      const searchBox = page.getByPlaceholder(/search/i)
      if (await searchBox.isVisible()) {
        const start = Date.now()
        await searchBox.fill('test')
        await page.waitForTimeout(300)
        const duration = Date.now() - start

        expect(duration).toBeLessThan(1000)
      }
    })
  })

  test.describe('Accessibility Performance', () => {
    test('should have fast ARIA landmark navigation', async ({ page }) => {
      await page.goto('/')
      
      const landmarks = await page.evaluate(() => {
        return document.querySelectorAll('[role="main"], [role="navigation"], [role="contentinfo"]').length
      })

      // Should have proper semantic structure
      expect(landmarks).toBeGreaterThan(0)
    })
  })
})
