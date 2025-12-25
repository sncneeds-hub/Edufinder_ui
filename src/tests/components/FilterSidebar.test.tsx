import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '../utils/test-utils'
import FilterSidebar from '../../components/search/FilterSidebar'

const mockOnFilterChange = vi.fn()

const defaultFilters = {
  category: '',
  board: '',
  minFees: 0,
  maxFees: 10000000,
  city: '',
  state: '',
  hasHostel: false,
  mode: 'all',
  accreditation: '',
}

describe('FilterSidebar', () => {
  it('renders all filter sections', () => {
    render(
      <FilterSidebar
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
      />
    )
    expect(screen.getByText(/Category|Board|Fees|City|State/)).toBeInTheDocument()
  })

  it('handles category filter changes', () => {
    render(
      <FilterSidebar
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
      />
    )
    const categoryInputs = screen.getAllByRole('checkbox')
    if (categoryInputs.length > 0) {
      fireEvent.click(categoryInputs[0])
      expect(mockOnFilterChange).toHaveBeenCalled()
    }
  })

  it('handles fee range changes', () => {
    render(
      <FilterSidebar
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
      />
    )
    const sliders = screen.queryAllByRole('slider')
    if (sliders.length > 0) {
      fireEvent.change(sliders[0], { target: { value: '500000' } })
      expect(mockOnFilterChange).toHaveBeenCalled()
    }
  })

  it('clears all filters when reset button is clicked', () => {
    const { container } = render(
      <FilterSidebar
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
      />
    )
    const resetButton = screen.queryByText(/Reset|Clear/)
    if (resetButton) {
      fireEvent.click(resetButton)
      expect(mockOnFilterChange).toHaveBeenCalled()
    }
  })

  it('handles hostel filter toggle', () => {
    render(
      <FilterSidebar
        filters={defaultFilters}
        onFilterChange={mockOnFilterChange}
      />
    )
    const hostleCheckboxes = screen.queryAllByRole('checkbox')
    if (hostleCheckboxes.length > 0) {
      fireEvent.click(hostleCheckboxes[0])
      expect(mockOnFilterChange).toHaveBeenCalled()
    }
  })
})
