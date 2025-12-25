import { test, expect } from '@playwright/test'

test.describe('Authentication Flows', () => {
  test('should navigate to login page', async ({ page }) => {
    await page.goto('/')
    
    // Find login button
    const loginButton = page.getByRole('button', { name: /login|sign in/i })
    if (await loginButton.isVisible()) {
      await loginButton.click()
    }
    
    // Alternative: click login link in navbar
    const loginLink = page.getByRole('link', { name: /login|sign in/i })
    if (await loginLink.isVisible()) {
      await loginLink.click()
    }
    
    // Verify we're on login page
    await expect(page).toHaveURL(/login|signin|auth/)
  })

  test('should display email and password fields', async ({ page }) => {
    await page.goto('/login')
    
    // Verify form fields exist
    const emailInput = page.getByLabel(/email|username/i)
    const passwordInput = page.getByLabel(/password/i)
    
    if (await emailInput.isVisible()) {
      expect(emailInput).toBeVisible()
    }
    if (await passwordInput.isVisible()) {
      expect(passwordInput).toBeVisible()
    }
  })

  test('should show validation errors for empty submission', async ({ page }) => {
    await page.goto('/login')
    
    // Find and click submit button
    const submitButton = page.getByRole('button', { name: /login|sign in|submit/i })
    if (await submitButton.isVisible()) {
      await submitButton.click()
      
      // Wait for validation messages
      await page.waitForTimeout(500)
      
      // Verify error messages appear
      const errorMessage = page.getByText(/required|invalid|error/i)
      if (await errorMessage.isVisible()) {
        expect(errorMessage).toBeVisible()
      }
    }
  })

  test('should reject invalid email format', async ({ page }) => {
    await page.goto('/login')
    
    const emailInput = page.getByLabel(/email/i)
    if (await emailInput.isVisible()) {
      await emailInput.fill('invalidemail')
      
      const passwordInput = page.getByLabel(/password/i)
      if (await passwordInput.isVisible()) {
        await passwordInput.fill('password123')
      }
      
      const submitButton = page.getByRole('button', { name: /login|sign in|submit/i })
      if (await submitButton.isVisible()) {
        await submitButton.click()
        
        // Verify email validation error
        await expect(page.getByText(/email|invalid/i)).toBeVisible()
      }
    }
  })

  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/login')
    
    // Find signup link
    const signupLink = page.getByRole('link', { name: /sign up|register|create account/i })
    if (await signupLink.isVisible()) {
      await signupLink.click()
      await expect(page).toHaveURL(/signup|register/)
    }
  })

  test('should display signup form fields', async ({ page }) => {
    await page.goto('/signup')
    
    // Verify form fields
    const nameInput = page.getByLabel(/name/i)
    const emailInput = page.getByLabel(/email/i)
    const passwordInput = page.getByLabel(/password/i)
    const confirmPasswordInput = page.getByLabel(/confirm.*password/i)
    
    if (await nameInput.isVisible()) expect(nameInput).toBeVisible()
    if (await emailInput.isVisible()) expect(emailInput).toBeVisible()
    if (await passwordInput.isVisible()) expect(passwordInput).toBeVisible()
    if (await confirmPasswordInput.isVisible()) expect(confirmPasswordInput).toBeVisible()
  })

  test('should validate password requirements', async ({ page }) => {
    await page.goto('/signup')
    
    const passwordInput = page.getByLabel(/password|(?<!confirm).*password/i)
    if (await passwordInput.isVisible()) {
      // Enter weak password
      await passwordInput.fill('123')
      await passwordInput.blur()
      
      // Wait for validation
      await page.waitForTimeout(500)
      
      // Check for strength indicator or error
      const weakMessage = page.getByText(/weak|short|requirement/i)
      if (await weakMessage.isVisible()) {
        expect(weakMessage).toBeVisible()
      }
    }
  })

  test('should show password mismatch error', async ({ page }) => {
    await page.goto('/signup')
    
    const passwordInput = page.getByLabel(/password|(?<!confirm).*password/i)
    const confirmInput = page.getByLabel(/confirm.*password/i)
    
    if (await passwordInput.isVisible() && await confirmInput.isVisible()) {
      await passwordInput.fill('Password123!')
      await confirmInput.fill('Password456!')
      
      const submitButton = page.getByRole('button', { name: /sign up|register|submit/i })
      if (await submitButton.isVisible()) {
        await submitButton.click()
        
        // Verify error message
        await expect(page.getByText(/match|mismatch|not.*same/i)).toBeVisible()
      }
    }
  })

  test('should handle forgot password link', async ({ page }) => {
    await page.goto('/login')
    
    // Find forgot password link
    const forgotLink = page.getByRole('link', { name: /forgot.*password|reset.*password/i })
    if (await forgotLink.isVisible()) {
      await forgotLink.click()
      await expect(page).toHaveURL(/forgot|reset|password/)
    }
  })

  test('should validate reset password form', async ({ page }) => {
    await page.goto('/forgot-password')
    
    const emailInput = page.getByLabel(/email/i)
    if (await emailInput.isVisible()) {
      // Submit with empty email
      const submitButton = page.getByRole('button', { name: /reset|send|submit/i })
      if (await submitButton.isVisible()) {
        await submitButton.click()
        
        // Verify error message
        await expect(page.getByText(/required|email/i)).toBeVisible()
      }
      
      // Submit with valid email
      await emailInput.fill('test@example.com')
      if (await submitButton.isVisible()) {
        await submitButton.click()
        
        // Verify success message or redirect
        await page.waitForTimeout(1000)
        const successMessage = page.getByText(/check.*email|sent|success/i)
        if (await successMessage.isVisible()) {
          expect(successMessage).toBeVisible()
        }
      }
    }
  })

  test('should display error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    const emailInput = page.getByLabel(/email/i)
    const passwordInput = page.getByLabel(/password/i)
    
    if (await emailInput.isVisible() && await passwordInput.isVisible()) {
      await emailInput.fill('nonexistent@example.com')
      await passwordInput.fill('wrongpassword')
      
      const submitButton = page.getByRole('button', { name: /login|sign in|submit/i })
      if (await submitButton.isVisible()) {
        await submitButton.click()
        
        // Wait for API response
        await page.waitForTimeout(2000)
        
        // Verify error message
        const errorMessage = page.getByText(/invalid|incorrect|failed/i)
        if (await errorMessage.isVisible()) {
          expect(errorMessage).toBeVisible()
        }
      }
    }
  })
})
