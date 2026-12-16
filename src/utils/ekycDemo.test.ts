import { describe, expect, it } from 'vitest';
import {
  buildMockQrMatrix,
  isValidDemoCccd,
  maskCccdNumber,
} from './ekycDemo';

describe('ekycDemo helpers', () => {
  it('masks entered ID strings without fabricating fallback digits', () => {
    expect(maskCccdNumber('079303001289')).toBe('0793••••1289');
    expect(maskCccdNumber('0012 0100 4567')).toBe('0012••••4567');
    expect(maskCccdNumber('abc123')).toBe('ab••3');
    expect(maskCccdNumber('')).toBe('');
  });

  it('accepts flexible user-entered CCCD strings', () => {
    expect(isValidDemoCccd('079303001289')).toBe(true);
    expect(isValidDemoCccd('abc')).toBe(true);
    expect(isValidDemoCccd('   ')).toBe(false);
  });

  it('builds a deterministic 9x9 QR matrix with finder corners', () => {
    const m1 = buildMockQrMatrix('SM-VNEID-TEST');
    const m2 = buildMockQrMatrix('SM-VNEID-TEST');
    expect(m1).toEqual(m2);
    expect(m1).toHaveLength(9);
    expect(m1[0]).toHaveLength(9);
    expect(m1[1][1]).toBe(true);
  });
});
