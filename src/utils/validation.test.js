import { describe, expect, it } from 'vitest';
import { normalizeEnrollmentNo, validateEnrollmentNo } from './validation';

describe('validateEnrollmentNo', () => {
  it('accepts valid 2-digit + 4-letter + 4-digit enrollment numbers', () => {
    expect(validateEnrollmentNo('24BCON0210')).toBeNull();
    expect(validateEnrollmentNo('24bcon0787')).toBeNull();
    expect(validateEnrollmentNo(' 23csai1234 ')).toBeNull();
    expect(normalizeEnrollmentNo(' 24bcon0210 ')).toBe('24BCON0210');
  });

  it('rejects invalid enrollment formats', () => {
    expect(validateEnrollmentNo('')).toBeTruthy();
    expect(validateEnrollmentNo('24BCO0210')).toBeTruthy(); // only 3 letters
    expect(validateEnrollmentNo('24BCON021')).toBeTruthy(); // only 3 trailing digits
    expect(validateEnrollmentNo('2BCON0210')).toBeTruthy(); // only 1 leading digit
    expect(validateEnrollmentNo('24BC1N0210')).toBeTruthy(); // digit inside middle 4
    expect(validateEnrollmentNo('24BCONN0210')).toBeTruthy(); // 5 middle letters
  });
});
