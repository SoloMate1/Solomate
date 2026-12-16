import { describe, expect, it } from 'vitest';
import {
  DEMO_IDENTITY_PRESETS,
  buildMockQrMatrix,
  isValidDemoCccd,
  maskCccdNumber,
} from './ekycDemo';

describe('ekycDemo helpers', () => {
  it('masks 12-digit CCCD numbers preserving prefix and suffix', () => {
    expect(maskCccdNumber('079303001289')).toBe('0793••••1289');
    expect(maskCccdNumber('0012 0100 4567')).toBe('0012••••4567');
  });

  it('validates 9-digit and 12-digit CCCD formats', () => {
    expect(isValidDemoCccd('079303001289')).toBe(true);
    expect(isValidDemoCccd('024567891')).toBe(true);
    expect(isValidDemoCccd('12345')).toBe(false);
  });

  it('builds a deterministic 9x9 QR matrix with finder corners', () => {
    const m1 = buildMockQrMatrix('SM-VNEID-TEST');
    const m2 = buildMockQrMatrix('SM-VNEID-TEST');
    expect(m1).toEqual(m2);
    expect(m1).toHaveLength(9);
    expect(m1[0]).toHaveLength(9);
    expect(m1[1][1]).toBe(true);
  });

  it('provides non-empty demo identity presets', () => {
    expect(DEMO_IDENTITY_PRESETS.length).toBeGreaterThanOrEqual(2);
    expect(isValidDemoCccd(DEMO_IDENTITY_PRESETS[0].demoCccd)).toBe(true);
  });
});
