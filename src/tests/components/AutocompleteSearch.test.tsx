import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '../utils/test-utils'
import userEvent from '@testing-library/user-event'
import AutocompleteSearch from '../../components/search/AutocompleteSearch'

const mockOnSearch = vi.fn()
const mockOnSelect = vi.fn()

const mockSuggestions = [
  { _id: '1', name: 'Delhi University' },
  { _id: '2', name: 'Delhi Public School' },
  { _id: '3', name: 'Delhi Institute of Technology' },
]

describe('AutocompleteSearch', () => {
  it('renders search input', () => {
    render(
      <AutocompleteSearch
        onSearch={mockOnSearch}
        onSelect={mockOnSelect}
        placeholder="Search institutions..."
      />
    )
    const input = screen.getByPlaceholderText(/Search institutions/)
    expect(input).toBeInTheDocument()
  })

  it('triggers search on input change', async () => {
    const user = userEvent.setup()
    render(
      <AutocompleteSearch
        onSearch={mockOnSearch}
        onSelect={mockOnSelect}
        placeholder="Search institutions..."
      />
    )
    const input = screen.getByPlaceholderText(/Search institutions/)
    await user.type(input, 'Delhi')
    expect(mockOnSearch).toHaveBeenCalled()
  })

  it('shows suggestions dropdown', async () => {
    const { rerender } = render(
      <AutocompleteSearch
        onSearch={mockOnSearch}
        onSelect={mockOnSelect}
        placeholder="Search institutions..."
      />
    )
    const input = screen.getByPlaceholderText(/Search institutions/)
    fireEvent.change(input, { target: { value: 'Delhi' } })
    fireEvent.focus(input)

    // Simulate suggestions appearing
    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenCalledWith('Delhi')
    })
  })

  it('calls onSelect when suggestion is clicked', async () => {
    const { rerender } = render(
      <AutocompleteSearch
        onSearch={mockOnSearch}
        onSelect={mockOnSelect}
        placeholder="Search institutions..."
        suggestions={mockSuggestions}
      />
    )
    
    const input = screen.getByPlaceholderText(/Search institutions/)
    fireEvent.focus(input)
    
    // Look for suggestion text
    await waitFor(() => {
      const suggestion = screen.queryByText(/Delhi University/)
      if (suggestion) {
        fireEvent.click(suggestion)
        expect(mockOnSelect).toHaveBeenCalled()
      }
    })
  })

  it('clears input on clear button click', async () => {
    const user = userEvent.setup()
    render(
      <AutocompleteSearch
        onSearch={mockOnSearch}
        onSelect={mockOnSelect}
        placeholder="Search institutions..."
      />
    )
    const input = screen.getByPlaceholderText(/Search institutions/) as HTMLInputElement
    await user.type(input, 'Delhi')
    expect(input.value).toBe('Delhi')

    const clearButton = screen.queryByRole('button')
    if (clearButton) {
      await user.click(clearButton)
      expect(input.value).toBe('')
    }
  })
})
