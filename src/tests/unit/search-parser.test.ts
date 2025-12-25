import { describe, it, expect } from 'vitest'
import { parseSearchQuery, ParsedSearchQuery } from '@/lib/search-parser'

describe('Search Parser Unit Tests', () => {
  describe('Basic Query Parsing', () => {
    it('should parse simple single-word queries', () => {
      const result = parseSearchQuery('MIT')
      expect(result.required).toContain('MIT')
      expect(result.optional).toHaveLength(0)
      expect(result.excluded).toHaveLength(0)
    })

    it('should handle empty queries', () => {
      const result = parseSearchQuery('')
      expect(result.required).toHaveLength(0)
      expect(result.optional).toHaveLength(0)
      expect(result.excluded).toHaveLength(0)
      expect(result.phrases).toHaveLength(0)
    })

    it('should handle whitespace-only queries', () => {
      const result = parseSearchQuery('   ')
      expect(result.required).toHaveLength(0)
    })

    it('should preserve original query in simple field', () => {
      const query = 'Engineering School Delhi'
      const result = parseSearchQuery(query)
      expect(result.simple).toBe(query)
    })
  })

  describe('AND Operator Parsing', () => {
    it('should parse AND operator (uppercase)', () => {
      const result = parseSearchQuery('MIT AND Engineering')
      expect(result.required).toContain('MIT')
      expect(result.required).toContain('Engineering')
      expect(result.optional).toHaveLength(0)
    })

    it('should parse AND operator (lowercase)', () => {
      const result = parseSearchQuery('school and delhi')
      expect(result.required).toContain('school')
      expect(result.required).toContain('delhi')
    })

    it('should parse multiple AND operators', () => {
      const result = parseSearchQuery('Engineering AND Delhi AND AICTE')
      expect(result.required).toHaveLength(3)
      expect(result.required).toContain('Engineering')
      expect(result.required).toContain('Delhi')
      expect(result.required).toContain('AICTE')
    })

    it('should handle default AND when no operator specified', () => {
      const result = parseSearchQuery('Engineering College Delhi')
      // Default behavior should treat as AND if no explicit operators
      expect(result.required.length).toBeGreaterThan(0)
    })
  })

  describe('OR Operator Parsing', () => {
    it('should parse OR operator (uppercase)', () => {
      const result = parseSearchQuery('School OR College')
      expect(result.optional).toContain('School')
      expect(result.optional).toContain('College')
    })

    it('should parse OR operator (lowercase)', () => {
      const result = parseSearchQuery('university or institute')
      expect(result.optional).toContain('university')
      expect(result.optional).toContain('institute')
    })

    it('should parse multiple OR operators', () => {
      const result = parseSearchQuery('School OR College OR University')
      expect(result.optional).toHaveLength(3)
    })

    it('should distinguish between AND and OR', () => {
      const result = parseSearchQuery('Engineering AND (School OR College)')
      expect(result.required.length).toBeGreaterThan(0)
      expect(result.optional.length).toBeGreaterThan(0)
    })
  })

  describe('NOT Operator Parsing', () => {
    it('should parse NOT operator (uppercase)', () => {
      const result = parseSearchQuery('University NOT Private')
      expect(result.excluded).toContain('Private')
    })

    it('should parse NOT operator (lowercase)', () => {
      const result = parseSearchQuery('college not online')
      expect(result.excluded).toContain('online')
    })

    it('should parse multiple NOT operators', () => {
      const result = parseSearchQuery('School NOT Online NOT Expensive')
      expect(result.excluded).toHaveLength(2)
    })

    it('should handle NOT with other operators', () => {
      const result = parseSearchQuery('Engineering AND Delhi NOT Private')
      expect(result.required).toContain('Engineering')
      expect(result.required).toContain('Delhi')
      expect(result.excluded).toContain('Private')
    })
  })

  describe('Quoted Phrase Parsing', () => {
    it('should extract quoted phrases', () => {
      const result = parseSearchQuery('"Indian Institute of Technology"')
      expect(result.phrases).toContain('Indian Institute of Technology')
    })

    it('should handle multiple quoted phrases', () => {
      const result = parseSearchQuery('"New Delhi" AND "Engineering College"')
      expect(result.phrases).toHaveLength(2)
      expect(result.phrases).toContain('New Delhi')
      expect(result.phrases).toContain('Engineering College')
    })

    it('should handle quoted phrases with operators', () => {
      const result = parseSearchQuery('"IIT Delhi" AND Engineering')
      expect(result.phrases).toContain('IIT Delhi')
      expect(result.required).toContain('Engineering')
    })

    it('should handle quotes with special characters', () => {
      const result = parseSearchQuery('"School (CBSE)" AND Mathematics')
      expect(result.phrases).toContain('School (CBSE)')
    })

    it('should handle empty quotes gracefully', () => {
      const result = parseSearchQuery('School "" College')
      // Should not crash
      expect(result).toBeDefined()
    })
  })

  describe('Complex Query Parsing', () => {
    it('should parse complex multi-operator queries', () => {
      const result = parseSearchQuery('"IIT Delhi" AND Engineering AND Delhi NOT Online OR "University Hostel"')
      expect(result.phrases.length).toBeGreaterThan(0)
      expect(result.required.length).toBeGreaterThan(0)
      expect(result.excluded.length).toBeGreaterThan(0)
    })

    it('should handle mixed case operators', () => {
      const result = parseSearchQuery('MIT And Engineering oR Computer Science nOt Expensive')
      expect(result).toBeDefined()
    })

    it('should trim whitespace from terms', () => {
      const result = parseSearchQuery('  Engineering   AND   Delhi  ')
      expect(result.required.every(term => !term.startsWith(' ') && !term.endsWith(' '))).toBe(true)
    })

    it('should handle consecutive operators', () => {
      const result = parseSearchQuery('School AND AND College')
      // Should handle gracefully without crashing
      expect(result).toBeDefined()
    })
  })

  describe('Edge Cases', () => {
    it('should handle single quotes as regular text', () => {
      const result = parseSearchQuery("St. John's College")
      expect(result).toBeDefined()
    })

    it('should handle special characters in queries', () => {
      const result = parseSearchQuery('IIT-Delhi (AICTE) & "Prime Institute"')
      expect(result).toBeDefined()
    })

    it('should handle numbers in queries', () => {
      const result = parseSearchQuery('Rank 100 AND IIT-2024')
      expect(result).toBeDefined()
    })

    it('should handle very long queries', () => {
      const longQuery = 'Engineering AND Delhi AND AICTE AND ' + 'test '.repeat(100)
      const result = parseSearchQuery(longQuery)
      expect(result).toBeDefined()
    })

    it('should handle Unicode characters', () => {
      const result = parseSearchQuery('Institute AND Delhi AND हिंदी')
      expect(result).toBeDefined()
    })

    it('should not modify original query in simple field', () => {
      const original = 'ORIGINAL QUERY'
      const result = parseSearchQuery(original)
      expect(result.simple).toBe(original)
    })
  })

  describe('Performance', () => {
    it('should parse simple queries quickly', () => {
      const start = performance.now()
      parseSearchQuery('Engineering AND Delhi')
      const end = performance.now()
      expect(end - start).toBeLessThan(10) // Should take less than 10ms
    })

    it('should parse complex queries efficiently', () => {
      const start = performance.now()
      parseSearchQuery('"IIT Delhi" AND Engineering AND Delhi NOT Online OR "University" AND AICTE')
      const end = performance.now()
      expect(end - start).toBeLessThan(50) // Should take less than 50ms
    })
  })

  describe('Backward Compatibility', () => {
    it('should maintain backward compatibility with simple queries', () => {
      const result = parseSearchQuery('MIT')
      expect(result.simple).toBe('MIT')
      expect(result).toHaveProperty('required')
      expect(result).toHaveProperty('optional')
      expect(result).toHaveProperty('excluded')
      expect(result).toHaveProperty('phrases')
    })
  })
})
