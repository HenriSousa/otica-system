import { formatDateOnly, parseDateOnly } from './date-only.util';

describe('date-only utilities', () => {
  it('formats calendar dates without shifting their day', () => {
    expect(formatDateOnly('1995-12-25')).toBe('25/12/1995');
    expect(formatDateOnly('1990-01-01')).toBe('01/01/1990');
    expect(formatDateOnly('1988-02-29')).toBe('29/02/1988');
    expect(formatDateOnly('2000-12-31')).toBe('31/12/2000');
  });

  it('parses valid leap days as calendar components', () => {
    expect(parseDateOnly('1988-02-29')).toEqual({ year: 1988, month: 2, day: 29 });
  });

  it('rejects invalid calendar dates', () => {
    expect(parseDateOnly('1990-02-29')).toBeNull();
    expect(formatDateOnly('')).toBe('—');
  });
});