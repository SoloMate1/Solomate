import { describe, expect, it } from 'vitest';
import { SAFETY_PLACES } from '../data/reviews';
import {
  buildDeviceGpsReading,
  formatGpsCoords,
  parseDistanceMeters,
  pickNearestSafetyPlace,
} from './sosDispatch';

describe('sosDispatch helpers', () => {
  it('parses meters and kilometers accurately', () => {
    expect(parseDistanceMeters('450 m')).toBe(450);
    expect(parseDistanceMeters('1.2 km')).toBe(1200);
    expect(parseDistanceMeters('650 m')).toBe(650);
  });

  it('picks the nearest safety rescue facility from SAFETY_PLACES', () => {
    const nearest = pickNearestSafetyPlace(SAFETY_PLACES);
    expect(nearest?.id).toBe('sp-1');
    expect(nearest?.distance).toBe('450 m');
  });

  it('formats device GPS coordinates clearly', () => {
    expect(formatGpsCoords(21.02851, 105.85417)).toBe('21.02851° B, 105.85417° Đ');
  });

  it('builds a device GPS reading with default network fallback when coords omitted', () => {
    const reading = buildDeviceGpsReading();
    expect(reading.lat).toBeGreaterThan(0);
    expect(reading.lng).toBeGreaterThan(0);
    expect(reading.accuracyMeters).toBeGreaterThan(0);
    expect(reading.source).toBe('network');
  });
});
