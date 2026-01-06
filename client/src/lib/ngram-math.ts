/**
 * N-Gram Mathematical Utilities
 * 
 * This module provides functions for calculating repeating decimal patterns
 * in various number bases, which form the foundation of N-Gram visualizations.
 */

export interface RepeatingPattern {
  numerator: number;
  denominator: number;
  digits: number[];
  length: number;
  color: string;
}

export interface NGramData {
  base: number;
  divisor: number;
  vertices: number;
  patterns: RepeatingPattern[];
  grayedOut: boolean;
}

export interface SGramData {
  index: number; // S1, S2, S3, etc.
  base: number;
  vertices: number;
  divisorPair: [number, number];
  patterns: RepeatingPattern[];
}

// Color palette for different pattern types
export const PATTERN_COLORS = {
  primary: '#d4af37',      // Gold
  secondary: '#c0c0c0',    // Silver
  ruby: '#c41e3a',         // Ruby red
  emerald: '#2e8b57',      // Emerald green
  sapphire: '#0f52ba',     // Sapphire blue
  amber: '#ffbf00',        // Amber
  violet: '#8b008b',       // Violet
  cyan: '#00ced1',         // Cyan
  coral: '#ff6b6b',        // Coral
  teal: '#008080',         // Teal
};

const COLOR_SEQUENCE = [
  PATTERN_COLORS.ruby,
  PATTERN_COLORS.amber,
  PATTERN_COLORS.emerald,
  PATTERN_COLORS.sapphire,
  PATTERN_COLORS.violet,
  PATTERN_COLORS.cyan,
  PATTERN_COLORS.coral,
  PATTERN_COLORS.teal,
];

/**
 * Calculate the Greatest Common Divisor using Euclidean algorithm
 */
export function gcd(a: number, b: number): number {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Check if two numbers share any prime factors
 */
export function sharesPrimeFactors(a: number, b: number): boolean {
  return gcd(a, b) > 1;
}

/**
 * Get the repeating decimal pattern for a fraction in a given base
 * Returns the sequence of digits that repeat
 */
export function getRepeatingPattern(numerator: number, denominator: number, base: number): number[] {
  if (numerator === 0) return [0];
  if (numerator >= denominator) {
    numerator = numerator % denominator;
    if (numerator === 0) return [0];
  }
  
  const seen = new Map<number, number>();
  const digits: number[] = [];
  let remainder = numerator;
  let position = 0;
  
  while (remainder !== 0 && !seen.has(remainder)) {
    seen.set(remainder, position);
    remainder *= base;
    const digit = Math.floor(remainder / denominator);
    digits.push(digit);
    remainder = remainder % denominator;
    position++;
    
    // Safety limit
    if (position > 1000) break;
  }
  
  if (remainder === 0) {
    // Non-repeating (terminates)
    return [];
  }
  
  // Extract just the repeating part
  const repeatStart = seen.get(remainder) || 0;
  return digits.slice(repeatStart);
}

/**
 * Get all unique repeating patterns for division by a number in a given base
 */
export function getAllPatterns(base: number, divisor: number): RepeatingPattern[] {
  if (divisor >= base) return [];
  
  const patterns: RepeatingPattern[] = [];
  const seenPatterns = new Set<string>();
  let colorIndex = 0;
  
  for (let num = 1; num < divisor; num++) {
    if (gcd(num, divisor) > 1) continue; // Skip reducible fractions
    
    const digits = getRepeatingPattern(num, divisor, base);
    if (digits.length === 0) continue; // Skip terminating decimals
    
    // Normalize pattern to find duplicates (cyclic equivalents)
    const normalized = normalizePattern(digits);
    const key = normalized.join(',');
    
    if (!seenPatterns.has(key)) {
      seenPatterns.add(key);
      patterns.push({
        numerator: num,
        denominator: divisor,
        digits,
        length: digits.length,
        color: COLOR_SEQUENCE[colorIndex % COLOR_SEQUENCE.length],
      });
      colorIndex++;
    }
  }
  
  return patterns;
}

/**
 * Normalize a cyclic pattern to its lexicographically smallest rotation
 */
function normalizePattern(digits: number[]): number[] {
  if (digits.length === 0) return digits;
  
  let minRotation = [...digits];
  for (let i = 1; i < digits.length; i++) {
    const rotation = [...digits.slice(i), ...digits.slice(0, i)];
    if (compareArrays(rotation, minRotation) < 0) {
      minRotation = rotation;
    }
  }
  return minRotation;
}

function compareArrays(a: number[], b: number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return a.length - b.length;
}

/**
 * Calculate N-Gram data for a given base and divisor
 */
export function calculateNGram(base: number, divisor: number): NGramData {
  const grayedOut = sharesPrimeFactors(base, divisor);
  const patterns = grayedOut ? [] : getAllPatterns(base, divisor);
  
  return {
    base,
    divisor,
    vertices: base - 1, // Number of points around the circle
    patterns,
    grayedOut,
  };
}

/**
 * Calculate S-Gram (Second Power N-Gram) data
 * S-Grams follow the sequence: S1 (base 2), S2 (base 5), S3 (base 10), S4 (base 17), S5 (base 26), ...
 * With divisor pairs: (1,1), (2,3), (3,7), (4,13), (5,21), ...
 */
export function calculateSGram(index: number): SGramData {
  // S_n uses base = n^2 + 1
  // Divisor pair is (n, n^2 - n + 1) for the main pattern
  const base = index * index + 1;
  const vertices = base - 1; // n^2 points
  
  // The divisor pairs follow: (n, (n-1)*n + 1) = (n, n^2 - n + 1)
  const divisor1 = index;
  const divisor2 = index * index - index + 1;
  
  const patterns1 = getAllPatterns(base, divisor1);
  const patterns2 = getAllPatterns(base, divisor2);
  
  // Color the patterns differently
  patterns1.forEach((p, i) => {
    p.color = COLOR_SEQUENCE[i % COLOR_SEQUENCE.length];
  });
  patterns2.forEach((p, i) => {
    p.color = PATTERN_COLORS.primary; // Gold for complementary
  });
  
  return {
    index,
    base,
    vertices,
    divisorPair: [divisor1, divisor2],
    patterns: [...patterns1, ...patterns2],
  };
}

/**
 * Get vertex position on a circle
 */
export function getVertexPosition(
  index: number,
  totalVertices: number,
  centerX: number,
  centerY: number,
  radius: number
): { x: number; y: number } {
  // Start from top (12 o'clock position) and go clockwise
  const angle = (index / totalVertices) * 2 * Math.PI - Math.PI / 2;
  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
  };
}

/**
 * Generate connection lines for a pattern
 */
export function getPatternConnections(
  pattern: RepeatingPattern,
  totalVertices: number,
  centerX: number,
  centerY: number,
  radius: number
): Array<{ x1: number; y1: number; x2: number; y2: number }> {
  const connections: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const { digits } = pattern;
  
  if (digits.length < 2) return connections;
  
  for (let i = 0; i < digits.length; i++) {
    const fromDigit = digits[i];
    const toDigit = digits[(i + 1) % digits.length];
    
    const from = getVertexPosition(fromDigit, totalVertices, centerX, centerY, radius);
    const to = getVertexPosition(toDigit, totalVertices, centerX, centerY, radius);
    
    connections.push({
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
    });
  }
  
  return connections;
}

/**
 * Pre-calculated S-Gram sequence data
 */
export const SGRAM_SEQUENCE = [
  { index: 1, base: 2, vertices: 1, divisorPair: [1, 1] as [number, number] },
  { index: 2, base: 5, vertices: 4, divisorPair: [2, 3] as [number, number] },
  { index: 3, base: 10, vertices: 9, divisorPair: [3, 7] as [number, number] },
  { index: 4, base: 17, vertices: 16, divisorPair: [4, 13] as [number, number] },
  { index: 5, base: 26, vertices: 25, divisorPair: [5, 21] as [number, number] },
  { index: 6, base: 37, vertices: 36, divisorPair: [6, 31] as [number, number] },
  { index: 7, base: 50, vertices: 49, divisorPair: [7, 43] as [number, number] },
  { index: 8, base: 65, vertices: 64, divisorPair: [8, 57] as [number, number] },
  { index: 9, base: 82, vertices: 81, divisorPair: [9, 73] as [number, number] },
  { index: 10, base: 101, vertices: 100, divisorPair: [10, 91] as [number, number] },
  { index: 11, base: 122, vertices: 121, divisorPair: [11, 111] as [number, number] },
];

/**
 * Get base information for display
 */
export function getBaseInfo(base: number): string {
  if (base === 10) return 'Decimal (Base 10)';
  if (base === 2) return 'Binary (Base 2)';
  if (base === 16) return 'Hexadecimal (Base 16)';
  return `Base ${base}`;
}
