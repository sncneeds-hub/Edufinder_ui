import { describe, it, expect } from 'vitest'

interface Institution {
  _id: string
  name: string
  city: string
  state: string
  category: string
  fees: number
  hasHostel: boolean
  board: string
  mode: 'online' | 'offline' | 'hybrid'
  rating: number
}

const mockInstitutions: Institution[] = [
  {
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
  },
  {
    _id: '2',
    name: 'IIT Delhi',
    city: 'Delhi',
    state: 'Delhi',
    category: 'Engineering',
    fees: 200000,
    hasHostel: true,
    board: 'AICTE',
    mode: 'offline',
    rating: 4.8,
  },
  {
    _id: '3',
    name: 'Online University',
    city: 'Mumbai',
    state: 'Maharashtra',
    category: 'University',
    fees: 30000,
    hasHostel: false,
    board: 'UGC',
    mode: 'online',
    rating: 3.5,
  },
]

const filterByCity = (institutions: Institution[], city: string) => {
  return institutions.filter(i => i.city === city)
}

const filterByFeeRange = (institutions: Institution[], minFees: number, maxFees: number) => {
  return institutions.filter(i => i.fees >= minFees && i.fees <= maxFees)
}

const filterByCategory = (institutions: Institution[], category: string) => {
  return institutions.filter(i => i.category === category)
}

const filterByHostel = (institutions: Institution[], requiresHostel: boolean) => {
  if (!requiresHostel) return institutions
  return institutions.filter(i => i.hasHostel)
}

describe('Filter Logic', () => {
  it('filters institutions by city', () => {
    const result = filterByCity(mockInstitutions, 'Delhi')
    expect(result).toHaveLength(2)
    expect(result.every(i => i.city === 'Delhi')).toBe(true)
  })

  it('filters institutions by fee range', () => {
    const result = filterByFeeRange(mockInstitutions, 30000, 100000)
    expect(result.length).toBeGreaterThan(0)
    expect(result.every(i => i.fees >= 30000 && i.fees <= 100000)).toBe(true)
  })

  it('filters institutions by category', () => {
    const result = filterByCategory(mockInstitutions, 'University')
    expect(result.length).toBeGreaterThan(0)
    expect(result.every(i => i.category === 'University')).toBe(true)
  })

  it('filters institutions with hostel', () => {
    const result = filterByHostel(mockInstitutions, true)
    expect(result.every(i => i.hasHostel)).toBe(true)
  })

  it('applies multiple filters', () => {
    let result = mockInstitutions
    result = filterByCity(result, 'Delhi')
    result = filterByFeeRange(result, 30000, 150000)
    result = filterByHostel(result, true)
    
    expect(result.every(i => i.city === 'Delhi')).toBe(true)
    expect(result.every(i => i.hasHostel)).toBe(true)
  })

  it('returns empty array for non-matching filters', () => {
    const result = filterByCity(mockInstitutions, 'NonExistentCity')
    expect(result).toHaveLength(0)
  })

  it('handles case-sensitive city names', () => {
    const lowerCaseResult = filterByCity(mockInstitutions, 'delhi')
    const upperCaseResult = filterByCity(mockInstitutions, 'Delhi')
    
    expect(lowerCaseResult).toHaveLength(0)
    expect(upperCaseResult).toHaveLength(2)
  })

  it('preserves institution data after filtering', () => {
    const original = mockInstitutions[0]
    const result = filterByCity(mockInstitutions, 'Delhi')
    const found = result.find(i => i._id === original._id)
    
    expect(found).toEqual(original)
  })
})
