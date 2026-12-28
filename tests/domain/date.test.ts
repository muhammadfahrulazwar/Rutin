import { describe, expect, it } from 'vitest';
import {
  addDays,
  formatIndonesianDate,
  formatLocalDate,
  getMonthGrid,
  getWeekStrip,
  parseLocalDate,
} from '../../src/domain/date';

describe('date domain helpers (local-time safe)', () => {
  it('formats local date without UTC shift near midnight', () => {
    const localLate = new Date(2026, 6, 14, 23, 59, 59);
    const localEarly = new Date(2026, 6, 14, 0, 0, 1);
    expect(formatLocalDate(localLate)).toBe('2026-07-14');
    expect(formatLocalDate(localEarly)).toBe('2026-07-14');
  });

  it('parses valid YYYY-MM-DD and rejects non-existent calendar dates', () => {
    const parsed = parseLocalDate('2026-07-14');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(6);
    expect(parsed.getDate()).toBe(14);
    expect(() => parseLocalDate('2026-02-30')).toThrow();
    expect(() => parseLocalDate('invalid')).toThrow();
  });

  it('adds and subtracts days across month and leap-year boundaries', () => {
    expect(addDays('2026-07-31', 1)).toBe('2026-08-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('builds a Mon-Sun Indonesian 7-day week strip containing anchor date', () => {
    // 2026-07-14 is Tuesday (Selasa)
    const strip = getWeekStrip('2026-07-14');
    expect(strip).toHaveLength(7);
    expect(strip[0]?.date).toBe('2026-07-13');
    expect(strip[0]?.dayName).toBe('Sen');
    expect(strip[1]?.date).toBe('2026-07-14');
    expect(strip[1]?.dayName).toBe('Sel');
    expect(strip[6]?.date).toBe('2026-07-19');
    expect(strip[6]?.dayName).toBe('Min');
  });

  it('builds Mon-Sun aligned monthly grid and formats Indonesian display date', () => {
    const grid = getMonthGrid(2026, 11); // December 2026
    expect(grid.length % 7).toBe(0);
    const inMonth = grid.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(31);
    expect(formatIndonesianDate('2026-07-14')).toBe('Selasa, 14 Juli');
  });
});
