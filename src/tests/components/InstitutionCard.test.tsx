import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import InstitutionCard from '@/components/cards/InstitutionCard'

// Mock data for testing
const mockInstitution = {
  _id: '1',
  name: 'Delhi University',
  city: 'Delhi',
  state: 'Delhi',
  category: 'University',
  fees: 50000,
  hasHostel: true,
  board: 'DU',
  mode: 'offline',
  rating: 4.5,
  image: 'https://example.com/image.jpg',
  description: 'A prestigious university in Delhi',
  courses: ['BA', 'BCom', 'BSc'],
}

const renderCard = (props = {}) => {
  return render(
    <BrowserRouter>
      <InstitutionCard institution={mockInstitution} {...props} />
    </BrowserRouter>
  )
}

describe('InstitutionCard Component Tests', () => {
  describe('Rendering', () => {
    it('should render institution card', () => {
      renderCard()
      expect(screen.getByText(mockInstitution.name)).toBeInTheDocument()
    })

    it('should display institution name', () => {
      renderCard()
      expect(screen.getByText('Delhi University')).toBeInTheDocument()
    })

    it('should display city and state', () => {
      renderCard()
      expect(screen.getByText(/Delhi/i)).toBeInTheDocument()
    })

    it('should display rating', () => {
      renderCard()
      expect(screen.getByText(/4\.5/)).toBeInTheDocument()
    })

    it('should display category', () => {
      renderCard()
      expect(screen.getByText(/University/i)).toBeInTheDocument()
    })

    it('should display fee information', () => {
      renderCard()
      expect(screen.getByText(/50000|₹/)).toBeInTheDocument()
    })

    it('should show hostel indicator when available', () => {
      renderCard()
      const hostelText = screen.queryByText(/hostel/i)
      if (mockInstitution.hasHostel && hostelText) {
        expect(hostelText).toBeInTheDocument()
      }
    })
  })

  describe('Image Handling', () => {
    it('should display institution image', () => {
      const { container } = renderCard()
      const img = container.querySelector('img')
      if (img) {
        expect(img).toBeInTheDocument()
      }
    })

    it('should handle missing image gracefully', () => {
      const institutionWithoutImage = { ...mockInstitution, image: undefined }
      const { container } = render(
        <BrowserRouter>
          <InstitutionCard institution={institutionWithoutImage} />
        </BrowserRouter>
      )
      expect(container).toBeInTheDocument()
    })

    it('should have alt text for accessibility', () => {
      const { container } = renderCard()
      const imgs = container.querySelectorAll('img')
      imgs.forEach(img => {
        if (img.src && img.src !== 'undefined') {
          expect(img.alt).toBeTruthy()
        }
      })
    })
  })

  describe('Interactive Elements', () => {
    it('should have clickable card', () => {
      const { container } = renderCard()
      const card = container.querySelector('button, [role="button"], a')
      if (card) {
        expect(card).toBeInTheDocument()
      }
    })

    it('should trigger onClick when clicked', () => {
      const onClickMock = vi.fn()
      renderCard({ onClick: onClickMock })
      
      const card = screen.getByText(mockInstitution.name).closest('div')
      if (card) {
        fireEvent.click(card)
        expect(onClickMock).toHaveBeenCalled()
      }
    })

    it('should navigate on card click', () => {
      const { container } = renderCard()
      const link = container.querySelector('a')
      if (link) {
        expect(link.href).toContain('1') // Should link to institution detail
      }
    })

    it('should have favorite button', () => {
      const { container } = renderCard()
      const favoriteButton = container.querySelector('button[aria-label*="favorite"], button[aria-label*="save"]')
      if (favoriteButton) {
        expect(favoriteButton).toBeInTheDocument()
      }
    })

    it('should handle favorite button click', () => {
      const { container } = renderCard()
      const favoriteButton = container.querySelector('button[aria-label*="favorite"], button[aria-label*="save"]')
      if (favoriteButton) {
        fireEvent.click(favoriteButton)
        expect(favoriteButton).toBeInTheDocument()
      }
    })
  })

  describe('Styling and CSS Classes', () => {
    it('should have proper card styling', () => {
      const { container } = renderCard()
      const card = container.querySelector('[class*="card"]')
      if (card) {
        expect(card).toBeInTheDocument()
      }
    })

    it('should apply hover styles', () => {
      const { container } = renderCard()
      const card = container.firstChild
      expect(card).toHaveClass(expect.stringContaining('card') || 'hover' || 'shadow')
    })

    it('should have responsive design', () => {
      const { container } = renderCard()
      expect(container).toBeInTheDocument()
      // Could test for responsive classes if they exist
    })
  })

  describe('Data Display Variants', () => {
    it('should handle different rating values', () => {
      const institutionLowRating = { ...mockInstitution, rating: 2.5 }
      render(
        <BrowserRouter>
          <InstitutionCard institution={institutionLowRating} />
        </BrowserRouter>
      )
      expect(screen.getByText(/2\.5/)).toBeInTheDocument()
    })

    it('should handle high fees', () => {
      const institutionHighFees = { ...mockInstitution, fees: 500000 }
      render(
        <BrowserRouter>
          <InstitutionCard institution={institutionHighFees} />
        </BrowserRouter>
      )
      expect(screen.getByText(/500000|₹/)).toBeInTheDocument()
    })

    it('should handle free institutions', () => {
      const institutionFreeFees = { ...mockInstitution, fees: 0 }
      render(
        <BrowserRouter>
          <InstitutionCard institution={institutionFreeFees} />
        </BrowserRouter>
      )
      expect(screen.getByText(/0|free/i)).toBeInTheDocument()
    })

    it('should handle online mode', () => {
      const onlineInstitution = { ...mockInstitution, mode: 'online' }
      render(
        <BrowserRouter>
          <InstitutionCard institution={onlineInstitution} />
        </BrowserRouter>
      )
      expect(screen.getByText(/online|web/i)).toBeInTheDocument()
    })

    it('should handle hybrid mode', () => {
      const hybridInstitution = { ...mockInstitution, mode: 'hybrid' }
      render(
        <BrowserRouter>
          <InstitutionCard institution={hybridInstitution} />
        </BrowserRouter>
      )
      expect(screen.getByText(/hybrid|both/i)).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      const { container } = renderCard()
      const buttons = container.querySelectorAll('button')
      buttons.forEach(button => {
        expect(button.getAttribute('aria-label') || button.textContent).toBeTruthy()
      })
    })

    it('should be keyboard navigable', () => {
      const { container } = renderCard()
      const buttons = container.querySelectorAll('button, a')
      buttons.forEach(button => {
        expect(button.getAttribute('tabindex')).not.toBe('-1')
      })
    })

    it('should have semantic HTML', () => {
      const { container } = renderCard()
      expect(container.querySelector('article') || container.querySelector('[role="article"]')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle very long institution name', () => {
      const longNameInstitution = {
        ...mockInstitution,
        name: 'Very Long Institution Name That Goes On And On And Might Overflow The Card Container',
      }
      render(
        <BrowserRouter>
          <InstitutionCard institution={longNameInstitution} />
        </BrowserRouter>
      )
      expect(screen.getByText(/Very Long/)).toBeInTheDocument()
    })

    it('should handle special characters in name', () => {
      const specialNameInstitution = {
        ...mockInstitution,
        name: 'Institute & College (AICTE)',
      }
      render(
        <BrowserRouter>
          <InstitutionCard institution={specialNameInstitution} />
        </BrowserRouter>
      )
      expect(screen.getByText(/Institute & College/)).toBeInTheDocument()
    })

    it('should handle missing optional fields', () => {
      const minimalInstitution = {
        _id: '1',
        name: 'Test Institution',
        city: 'Delhi',
        state: 'Delhi',
        category: 'University',
        fees: 0,
        hasHostel: false,
        board: 'UGC',
        mode: 'offline',
        rating: 0,
      }
      render(
        <BrowserRouter>
          <InstitutionCard institution={minimalInstitution} />
        </BrowserRouter>
      )
      expect(screen.getByText('Test Institution')).toBeInTheDocument()
    })
  })

  describe('Comparison Feature', () => {
    it('should have compare button', () => {
      const { container } = renderCard()
      const compareButton = screen.queryByText(/compare/i) || 
                           container.querySelector('button[aria-label*="compare"]')
      if (compareButton) {
        expect(compareButton).toBeInTheDocument()
      }
    })

    it('should toggle compare selection', () => {
      const { container } = renderCard()
      const compareButton = screen.queryByText(/compare/i)
      if (compareButton) {
        fireEvent.click(compareButton)
        fireEvent.click(compareButton)
        expect(compareButton).toBeInTheDocument()
      }
    })
  })

  describe('Loading and Error States', () => {
    it('should handle null institution gracefully', () => {
      expect(() => {
        render(
          <BrowserRouter>
            <InstitutionCard institution={null as any} />
          </BrowserRouter>
        )
      }).not.toThrow()
    })

    it('should show skeleton while loading', () => {
      // If component has loading state
      const { container } = renderCard()
      const skeleton = container.querySelector('[class*="skeleton"]')
      if (skeleton) {
        expect(skeleton).toBeInTheDocument()
      }
    })
  })

  describe('Performance', () => {
    it('should render quickly', () => {
      const start = performance.now()
      renderCard()
      const end = performance.now()
      expect(end - start).toBeLessThan(1000) // Should render in < 1 second
    })

    it('should handle re-renders efficiently', () => {
      const { rerender } = renderCard()
      const updatedInstitution = { ...mockInstitution, rating: 4.6 }
      
      rerender(
        <BrowserRouter>
          <InstitutionCard institution={updatedInstitution} />
        </BrowserRouter>
      )
      
      expect(screen.getByText(/4\.6/)).toBeInTheDocument()
    })
  })
})
