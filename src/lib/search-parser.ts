/**
 * Advanced Search Query Parser
 * Supports AND, OR, NOT operators and quoted phrases
 */

export interface ParsedSearchQuery {
  required: string[]; // AND terms
  optional: string[]; // OR terms
  excluded: string[]; // NOT terms
  phrases: string[]; // Quoted exact phrases
  simple: string; // Original query for display
}

/**
 * Parse advanced search query with operators
 * Examples:
 * - "MIT AND engineering" -> required: ["MIT", "engineering"]
 * - "school OR college" -> optional: ["school", "college"]
 * - "university NOT private" -> required: ["university"], excluded: ["private"]
 * - '"New Delhi" AND CBSE' -> phrases: ["New Delhi"], required: ["CBSE"]
 */
export function parseSearchQuery(query: string): ParsedSearchQuery {
  const result: ParsedSearchQuery = {
    required: [],
    optional: [],
    excluded: [],
    phrases: [],
    simple: query
  };

  if (!query || query.trim() === '') {
    return result;
  }

  let working = query;

  // Extract quoted phrases first
  const phraseRegex = /"([^"]+)"/g;
  let match;
  while ((match = phraseRegex.exec(query)) !== null) {
    result.phrases.push(match[1]);
    working = working.replace(match[0], ''); // Remove from working string
  }

  // Split by operators (case insensitive)
  const tokens = working.split(/\s+(AND|OR|NOT)\s+/i);

  let currentOperator: 'AND' | 'OR' | 'NOT' | null = 'AND'; // Default to AND

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].trim();
    
    if (!token) continue;

    // Check if token is an operator
    const upperToken = token.toUpperCase();
    if (upperToken === 'AND' || upperToken === 'OR' || upperToken === 'NOT') {
      currentOperator = upperToken as 'AND' | 'OR' | 'NOT';
      continue;
    }

    // Split token by spaces to get individual words
    const words = token.split(/\s+/).filter(w => w.length > 0);

    // Add words to appropriate array based on current operator
    words.forEach(word => {
      if (currentOperator === 'NOT') {
        result.excluded.push(word.toLowerCase());
      } else if (currentOperator === 'OR') {
        result.optional.push(word.toLowerCase());
      } else {
        result.required.push(word.toLowerCase());
      }
    });
  }

  return result;
}

/**
 * Check if a text matches the parsed query
 */
export function matchesSearchQuery(text: string, parsed: ParsedSearchQuery): boolean {
  const lowerText = text.toLowerCase();

  // Check excluded terms (must NOT contain any)
  if (parsed.excluded.some(term => lowerText.includes(term))) {
    return false;
  }

  // Check required terms (must contain ALL)
  if (parsed.required.length > 0) {
    if (!parsed.required.every(term => lowerText.includes(term))) {
      return false;
    }
  }

  // Check phrases (must contain ALL exact phrases)
  if (parsed.phrases.length > 0) {
    if (!parsed.phrases.every(phrase => lowerText.includes(phrase.toLowerCase()))) {
      return false;
    }
  }

  // Check optional terms (must contain at least ONE if specified)
  if (parsed.optional.length > 0) {
    if (!parsed.optional.some(term => lowerText.includes(term))) {
      return false;
    }
  }

  return true;
}

/**
 * Generate help text for search operators
 */
export function getSearchHelp(): string[] {
  return [
    'Use AND to require all terms: "MIT AND engineering"',
    'Use OR to match any term: "school OR college"',
    'Use NOT to exclude terms: "university NOT private"',
    'Use quotes for exact phrases: "New Delhi" AND CBSE',
    'Combine operators: "IIT AND (Delhi OR Mumbai) NOT hostel"'
  ];
}

/**
 * Build API query string from parsed search
 */
export function buildApiSearchString(parsed: ParsedSearchQuery): string {
  const parts: string[] = [];

  // Add phrases
  parts.push(...parsed.phrases.map(p => `"${p}"`));

  // Add required terms
  parts.push(...parsed.required);

  // Add optional terms with OR
  if (parsed.optional.length > 0) {
    parts.push(`(${parsed.optional.join(' OR ')})`);
  }

  // Add excluded terms
  parts.push(...parsed.excluded.map(t => `NOT ${t}`));

  return parts.join(' ');
}
