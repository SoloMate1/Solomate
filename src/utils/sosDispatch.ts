import type { SafetyPlace } from '../types';

export interface DeviceGpsReading {
  lat: number;
  lng: number;
  accuracyMeters: number;
  source: 'gps' | 'network';
  capturedAt: string;
}

export interface SosDispatchRecord {
  id: string;
  timestamp: string;
  gps: DeviceGpsReading;
  contactName: string;
  contactRelation: string;
  contactPhone: string;
  rescuePlace: SafetyPlace;
  stage: 'dispatching' | 'connected';
}

export const FALLBACK_DEVICE_GPS: Omit<DeviceGpsReading, 'capturedAt'> = {
  lat: 10.77689,
  lng: 106.70098,
  accuracyMeters: 28,
  source: 'network',
};

export function formatGpsCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'B' : 'N';
  const lngDir = lng >= 0 ? 'Đ' : 'T';
  return `${Math.abs(lat).toFixed(5)}° ${latDir}, ${Math.abs(lng).toFixed(5)}° ${lngDir}`;
}

export function parseDistanceMeters(distanceLabel: string): number {
  const normalized = distanceLabel.trim().toLowerCase();
  const numeric = parseFloat(normalized.replace(',', '.'));
  if (Number.isNaN(numeric)) return Number.MAX_SAFE_INTEGER;
  if (normalized.includes('km')) return Math.round(numeric * 1000);
  return Math.round(numeric);
}

export function pickNearestSafetyPlace(
  places: SafetyPlace[],
): SafetyPlace | undefined {
  if (places.length === 0) return undefined;
  return [...places].sort(
    (a, b) =>
      parseDistanceMeters(a.distance) - parseDistanceMeters(b.distance),
  )[0];
}

export function buildDeviceGpsReading(
  coords?: Partial<Pick<DeviceGpsReading, 'lat' | 'lng' | 'accuracyMeters' | 'source'>>,
): DeviceGpsReading {
  const now = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  return {
    lat: coords?.lat ?? FALLBACK_DEVICE_GPS.lat,
    lng: coords?.lng ?? FALLBACK_DEVICE_GPS.lng,
    accuracyMeters: Math.round(
      coords?.accuracyMeters ?? FALLBACK_DEVICE_GPS.accuracyMeters,
    ),
    source: coords?.source ?? FALLBACK_DEVICE_GPS.source,
    capturedAt: now,
  };
}
